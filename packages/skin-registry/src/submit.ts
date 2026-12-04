/**
 * T31 — public skin submission pipeline.
 *
 * This module keeps third-party skins as declarative data only. It never
 * evaluates submitted CSS/JS, imports submitted modules, or calls functions
 * supplied by a submission. Validation is structural and fail-closed.
 */

import {
  SkinRegistryError,
  canonicalizeJson,
  hashSkin,
  validateSkinRegistryIndex,
} from "./index.ts";
import { CSS_PROPERTY_ALLOWLIST } from "./index.ts";
import type {
  SkinRegistryEntry,
  SkinRegistryIndex,
  ValidationIssue,
  ValidationResult,
} from "./index.ts";

/** Hard supply gate: never accept a 20th pending public submission. */
export const SubmissionThreshold = 20 as const;
export const SUBMISSION_THRESHOLD = SubmissionThreshold;

export interface SkinSubmission extends Omit<SkinRegistryEntry, "reviewState"> {
  readonly license: string;
  readonly author: string;
  readonly reviewState: "unverified";
}

export interface SubmissionValidationOptions {
  /** Current pending count, or the pending submission objects themselves. */
  readonly pendingSubmissions?: number | readonly SkinSubmission[];
}

const SHA256_HEX = /^[a-f0-9]{64}$/i;
const SKIN_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;
const CUSTOM_PROPERTY = /^--mw-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;
const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const RGB_COLOR =
  /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(?:,\s*(?:0|1|0?\.\d+)\s*)?\)$/i;
const CSS_VAR = /^var\(\s*--mw-[a-z0-9]+(?:-[a-z0-9]+)*\s*\)$/i;
const NUMBER_WITH_UNIT = String.raw`-?(?:\d+(?:\.\d+)?)(?:px|rem|em|vh|vw|deg|ms|s|%|fr)`;
const DIMENSION_LIST = new RegExp(
  `^${NUMBER_WITH_UNIT}(?:\\s+${NUMBER_WITH_UNIT}){0,3}$`,
);
const PLAIN_NUMBER = /^-?\d+(?:\.\d+)?$/;
const FONT_FAMILY = /^[A-Za-z][A-Za-z0-9 -]*(?:\s*,\s*[A-Za-z][A-Za-z0-9 -]*)*$/;

const FORBIDDEN_CSS_TOKENS = [
  "@",
  "{",
  "}",
  "<",
  ">",
  "\\",
  "/*",
  "*/",
  "url(",
  "expression(",
  "javascript:",
  "data:",
  "behavior:",
  "-moz-binding",
  "attr(",
  "counter(",
  "counters(",
] as const;

const SAFE_KEYWORDS = new Set([
  "auto",
  "block",
  "bold",
  "center",
  "column",
  "crosshair",
  "currentcolor",
  "dashed",
  "default",
  "dotted",
  "double",
  "end",
  "flex",
  "flex-end",
  "flex-start",
  "grid",
  "hidden",
  "inherit",
  "initial",
  "inline-block",
  "italic",
  "large",
  "left",
  "line-through",
  "medium",
  "none",
  "normal",
  "nowrap",
  "pointer",
  "relative",
  "right",
  "row",
  "small",
  "solid",
  "space-around",
  "space-between",
  "space-evenly",
  "start",
  "text",
  "transparent",
  "underline",
  "unset",
  "uppercase",
  "visible",
  "wrap",
  "x-large",
  "x-small",
]);

// Common SPDX identifiers accepted by the public submission gate. Unknown or
// malformed identifiers are rejected rather than silently trusted.
const SPDX_LICENSE_IDS = new Set([
  "0BSD",
  "AFL-3.0",
  "AGPL-3.0-only",
  "AGPL-3.0-or-later",
  "Apache-2.0",
  "Artistic-2.0",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "BSD-4-Clause",
  "BlueOak-1.0.0",
  "BSL-1.0",
  "CC-BY-4.0",
  "CC-BY-SA-4.0",
  "CC0-1.0",
  "CDDL-1.0",
  "EPL-1.0",
  "EPL-2.0",
  "GPL-2.0-only",
  "GPL-2.0-or-later",
  "GPL-3.0-only",
  "GPL-3.0-or-later",
  "ISC",
  "LGPL-2.1-only",
  "LGPL-2.1-or-later",
  "LGPL-3.0-only",
  "LGPL-3.0-or-later",
  "MIT",
  "MPL-2.0",
  "MS-PL",
  "OFL-1.1",
  "Python-2.0",
  "Unlicense",
  "Zlib",
]);

const SPDX_EXCEPTIONS = new Set([
  "Autoconf-exception-3.0",
  "Bison-exception-2.2",
  "Classpath-exception-2.0",
  "GCC-exception-3.1",
  "LLVM-exception",
]);

function issue(path: string, code: string, message: string): ValidationIssue {
  return { path, code, message };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function isSpdxLicenseToken(token: string): boolean {
  if (/^LicenseRef-[A-Za-z0-9.-]+$/.test(token)) return true;
  if (/^DocumentRef-[A-Za-z0-9.-]+:LicenseRef-[A-Za-z0-9.-]+$/.test(token)) return true;
  const base = token.endsWith("+") ? token.slice(0, -1) : token;
  return SPDX_LICENSE_IDS.has(base);
}

/** SPDX expression syntax with validated identifiers and WITH exceptions. */
export function isSpdxLicenseExpression(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || value.length > 200) return false;
  const tokens = value.trim().match(/\(|\)|[^\s()]+/g);
  if (!tokens || tokens.length === 0) return false;

  let expectOperand: boolean | "exception" = true;
  let depth = 0;
  for (const token of tokens) {
    if (token === "(") {
      if (expectOperand !== true) return false;
      depth += 1;
      continue;
    }
    if (token === ")") {
      if (expectOperand !== false || depth === 0) return false;
      depth -= 1;
      continue;
    }
    if (token === "AND" || token === "OR") {
      if (expectOperand !== false) return false;
      expectOperand = true;
      continue;
    }
    if (token === "WITH") {
      if (expectOperand !== false) return false;
      expectOperand = "exception";
      continue;
    }
    if (expectOperand === "exception") {
      if (!SPDX_EXCEPTIONS.has(token)) return false;
      expectOperand = false;
      continue;
    }
    if (!isSpdxLicenseToken(token)) return false;
    expectOperand = false;
  }
  return depth === 0 && expectOperand === false;
}

function isValidAuthor(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= 120 && !CONTROL_CHARS.test(trimmed);
}

function isAllowedCssProperty(property: string): boolean {
  const normalized = property.trim().toLowerCase();
  if (CUSTOM_PROPERTY.test(normalized)) return true;
  return (CSS_PROPERTY_ALLOWLIST as readonly string[]).includes(normalized);
}

function isSafeCssValue(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || value.length > 256) return false;
  const trimmed = value.trim();
  if (trimmed.length === 0) return false;
  for (const token of FORBIDDEN_CSS_TOKENS) {
    if (trimmed.toLowerCase().includes(token)) return false;
  }
  return (
    HEX_COLOR.test(trimmed) ||
    RGB_COLOR.test(trimmed) ||
    CSS_VAR.test(trimmed) ||
    DIMENSION_LIST.test(trimmed) ||
    PLAIN_NUMBER.test(trimmed) ||
    FONT_FAMILY.test(trimmed) ||
    SAFE_KEYWORDS.has(trimmed.toLowerCase())
  );
}

function validateDeclaration(
  property: unknown,
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): void {
  if (typeof property !== "string" || property.trim().length === 0) {
    issues.push(issue(path, "CSS_DECLARATION_FORMAT", "A CSS property is required."));
    return;
  }
  if (!isAllowedCssProperty(property)) {
    issues.push(
      issue(path, "CSS_PROPERTY_NOT_ALLOWED", `CSS property ${property} is outside the allowlist.`),
    );
  }
  if (!isSafeCssValue(value)) {
    issues.push(
      issue(`${path}.value`, "CSS_VALUE_NOT_ALLOWED", "CSS value is outside the safe value allowlist."),
    );
  }
}

function collectDeclarations(source: unknown, path: string, issues: ValidationIssue[]): void {
  if (source === undefined) return;

  if (typeof source === "string") {
    if (source.length > 4096) {
      issues.push(issue(path, "CSS_TOO_LARGE", "Raw CSS declaration text is too large."));
      return;
    }
    for (const chunk of source.split(";")) {
      const declaration = chunk.trim();
      if (!declaration) continue;
      const separator = declaration.indexOf(":");
      if (separator < 1) {
        issues.push(issue(path, "CSS_DECLARATION_FORMAT", "Expected `property: value`."));
        continue;
      }
      validateDeclaration(
        declaration.slice(0, separator),
        declaration.slice(separator + 1).trim(),
        path,
        issues,
      );
    }
    return;
  }

  if (Array.isArray(source)) {
    source.forEach((item, index) => {
      const itemPath = `${path}[${index}]`;
      if (isRecord(item)) {
        if (!("property" in item) || !("value" in item)) {
          issues.push(issue(itemPath, "CSS_DECLARATION_FORMAT", "Expected { property, value }."));
          return;
        }
        validateDeclaration(item.property, item.value, itemPath, issues);
        return;
      }
      if (typeof item === "string") {
        const separator = item.indexOf(":");
        if (separator < 1) {
          issues.push(issue(itemPath, "CSS_DECLARATION_FORMAT", "Expected `property: value`."));
          return;
        }
        validateDeclaration(
          item.slice(0, separator),
          item.slice(separator + 1).trim(),
          itemPath,
          issues,
        );
        return;
      }
      issues.push(issue(itemPath, "CSS_DECLARATION_FORMAT", "Unsupported declaration entry."));
    });
    return;
  }

  if (isRecord(source)) {
    for (const [property, value] of Object.entries(source)) {
      validateDeclaration(property, value, `${path}.${property}`, issues);
    }
    return;
  }

  issues.push(
    issue(path, "CSS_DECLARATION_FORMAT", "Declarations must be an object, array, or string."),
  );
}

function pendingCount(options: SubmissionValidationOptions): number {
  const pending = options.pendingSubmissions;
  if (typeof pending === "number") {
    return Number.isFinite(pending) ? Math.max(0, Math.floor(pending)) : 0;
  }
  if (Array.isArray(pending)) {
    return pending.filter(
      (entry) => isRecord(entry) && entry.reviewState === "unverified",
    ).length;
  }
  return 0;
}

/**
 * Validate one public submission. The second argument carries the current
 * pending queue so the hard supply threshold can be enforced at intake.
 */
export function validateSubmission(
  entry: unknown,
  options: SubmissionValidationOptions = {},
): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!isRecord(entry)) {
    issues.push(issue("submission", "TYPE", "Submission must be a declarative object."));
    return { ok: false, issues };
  }

  if (
    typeof entry.id !== "string" ||
    entry.id.length === 0 ||
    entry.id.length > 64 ||
    !SKIN_ID.test(entry.id)
  ) {
    issues.push(issue("submission.id", "ID_REQUIRED", "A valid skin id is required."));
  }

  const hash = entry.hash;
  const skin = entry.skin;
  if (typeof hash !== "string" || !SHA256_HEX.test(hash)) {
    issues.push(
      issue("submission.hash", "HASH_REQUIRED", "A hex SHA-256 skin hash is required."),
    );
  }
  if (!isRecord(skin)) {
    issues.push(issue("submission.skin", "SKIN_REQUIRED", "A declarative skin payload is required."));
  } else {
    try {
      canonicalizeJson(skin);
    } catch (error) {
      issues.push(
        issue(
          "submission.skin",
          "SKIN_NOT_JSON",
          `Skin payload is not safe registry data: ${(error as Error).message}`,
        ),
      );
    }
    if (typeof hash === "string" && SHA256_HEX.test(hash) && hash.toLowerCase() !== hashSkin(skin)) {
      issues.push(
        issue("submission.hash", "HASH_MISMATCH", "Hash does not match the declarative skin payload."),
      );
    }
  }

  if (!isSpdxLicenseExpression(entry.license)) {
    issues.push(
      issue("submission.license", "LICENSE_SPDX_REQUIRED", "A valid SPDX license expression is required."),
    );
  }

  if (!isValidAuthor(entry.author)) {
    issues.push(issue("submission.author", "AUTHOR_REQUIRED", "A non-empty author is required."));
  }

  if (entry.reviewState !== "unverified") {
    issues.push(
      issue(
        "submission.reviewState",
        "REVIEW_STATE_UNVERIFIED_REQUIRED",
        'New submissions must start with reviewState "unverified".',
      ),
    );
  }

  const timestamp = entry.deprecationTimestamp;
  if (
    typeof timestamp !== "string" ||
    !ISO_TIMESTAMP.test(timestamp) ||
    !Number.isFinite(Date.parse(timestamp))
  ) {
    issues.push(
      issue(
        "submission.deprecationTimestamp",
        "DEPRECATION_TIMESTAMP_REQUIRED",
        "An ISO-8601 deprecation timestamp is required.",
      ),
    );
  }

  if ("declarations" in entry) {
    collectDeclarations(entry.declarations, "submission.declarations", issues);
  }
  if (isRecord(skin) && "declarations" in skin) {
    collectDeclarations(skin.declarations, "submission.skin.declarations", issues);
  }
  if (isRecord(skin) && "css" in skin) {
    collectDeclarations(skin.css, "submission.skin.css", issues);
  }

  const pending = pendingCount(options);
  if (pending >= SubmissionThreshold) {
    issues.push(
      issue(
        "submission.pendingSubmissions",
        "SUBMISSION_THRESHOLD_REACHED",
        `Pending submission threshold reached (${SubmissionThreshold}).`,
      ),
    );
  }

  return { ok: issues.length === 0, issues };
}

/**
 * Remove a skin from a registry index fixture or live index.
 * The stale signature is dropped; callers must re-sign before publishing.
 */
export function takedownSkin(index: unknown, skinId: string): SkinRegistryIndex {
  if (typeof skinId !== "string" || !SKIN_ID.test(skinId)) {
    throw new TypeError("A valid skin id is required for takedown.");
  }
  const validation = validateSkinRegistryIndex(index, { requireSignature: false });
  if (!validation.ok) {
    throw new SkinRegistryError("Cannot takedown from an invalid skin registry index.", validation.issues);
  }

  const clone = JSON.parse(canonicalizeJson(index)) as SkinRegistryIndex;
  const entries = clone.entries.filter((entry) => entry.id !== skinId);
  const unsigned: Record<string, unknown> = { ...clone };
  delete unsigned.signature;
  unsigned.entries = entries;
  return unsigned as unknown as SkinRegistryIndex;
}
