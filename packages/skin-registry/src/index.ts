/**
 * T23 skin registry trust model.
 *
 * Invariant INV-023: third-party skins are declarative data, never executable
 * code. This module only parses, canonicalizes, hashes, and compares JSON-like
 * values. It never evaluates CSS/JS strings, imports modules, or calls
 * functions supplied by a registry entry.
 */

import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const SKIN_REGISTRY_SCHEMA_VERSION = 1 as const;
export const SKIN_HASH_ALGORITHM = "sha256" as const;
export const SIGNATURE_ALGORITHM = "hmac-sha256" as const;
export const DEFAULT_SIGNING_KEY_ID = "skin-registry-v1" as const;

export const REVIEW_STATES = [
  "approved",
  "review",
  "blocked",
  "unverified",
] as const;
export type ReviewState = (typeof REVIEW_STATES)[number];

/** Standard CSS properties accepted in skin declarations. Custom --mw-* vars are also accepted. */
export const CSS_PROPERTY_ALLOWLIST = Object.freeze([
  "--mw-*",
  "align-items",
  "background-color",
  "border-color",
  "border-radius",
  "border-style",
  "border-width",
  "color",
  "column-gap",
  "display",
  "flex-direction",
  "flex-wrap",
  "font-family",
  "font-size",
  "font-style",
  "font-weight",
  "gap",
  "height",
  "justify-content",
  "letter-spacing",
  "line-height",
  "margin",
  "margin-bottom",
  "margin-left",
  "margin-right",
  "margin-top",
  "max-height",
  "max-width",
  "min-height",
  "min-width",
  "opacity",
  "outline-color",
  "outline-style",
  "outline-width",
  "overflow",
  "padding",
  "padding-bottom",
  "padding-left",
  "padding-right",
  "padding-top",
  "row-gap",
  "text-align",
  "text-decoration",
  "width",
] as const);

export type CssDeclarationMap = Readonly<Record<string, string>>;
export type CssDeclarationEntry = Readonly<{ property: string; value: string }>;
export type CssDeclarationSource =
  | string
  | CssDeclarationMap
  | readonly CssDeclarationEntry[];

export interface SkinRegistrySignature {
  readonly algorithm: typeof SIGNATURE_ALGORITHM;
  readonly keyId: string;
  /** Lowercase hex HMAC-SHA-256 over the canonical index payload without `signature`. */
  readonly value: string;
}

export interface SkinRegistryEntry {
  readonly id: string;
  /** Lowercase hex SHA-256 of the canonical JSON representation of `skin`. */
  readonly hash: string;
  /** Explicit ISO-8601 timestamp; required even for active skins. */
  readonly deprecationTimestamp: string;
  readonly reviewState: ReviewState;
  readonly declarations?: CssDeclarationSource;
  readonly skin: Readonly<Record<string, unknown>>;
}

export interface SkinRegistryIndex {
  readonly version: typeof SKIN_REGISTRY_SCHEMA_VERSION;
  readonly signature?: SkinRegistrySignature;
  readonly entries: readonly SkinRegistryEntry[];
}

export interface SigningOptions {
  readonly secret: string | Uint8Array;
  readonly keyId?: string;
}

export interface ValidationIssue {
  readonly path: string;
  readonly code: string;
  readonly message: string;
}

export interface ValidationResult {
  readonly ok: boolean;
  readonly issues: readonly ValidationIssue[];
}

export class SkinRegistryError extends Error {
  readonly issues: readonly ValidationIssue[];

  constructor(message: string, issues: readonly ValidationIssue[]) {
    super(message);
    this.name = "SkinRegistryError";
    this.issues = issues;
  }
}

const SHA256_HEX = /^[a-f0-9]{64}$/i;
const SKIN_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;
const DANGEROUS_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const TOP_LEVEL_KEYS = new Set(["version", "signature", "entries"]);
const ENTRY_KEYS = new Set([
  "id",
  "hash",
  "deprecationTimestamp",
  "reviewState",
  "declarations",
  "skin",
]);
const SIGNATURE_KEYS = new Set(["algorithm", "keyId", "value"]);
const CUSTOM_PROPERTY = /^--mw-[a-z0-9]+(?:-[a-z0-9]+)*$/;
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

const FORBIDDEN_CSS_TOKENS = [
  "@",
  "{",
  "}",
  ";",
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
];

function issue(path: string, code: string, message: string): ValidationIssue {
  return { path, code, message };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function secretBytes(secret: string | Uint8Array): Buffer {
  const bytes = typeof secret === "string" ? Buffer.from(secret, "utf8") : Buffer.from(secret);
  if (bytes.length === 0) {
    throw new TypeError("Registry signing secret must not be empty.");
  }
  return bytes;
}

/** Canonical JSON: sorted object keys, arrays preserved, non-JSON values rejected. */
export function canonicalizeJson(value: unknown): string {
  const seen = new WeakSet<object>();

  function encode(current: unknown, path: string): string {
    if (current === null || typeof current === "boolean") return JSON.stringify(current);
    if (typeof current === "string") return JSON.stringify(current);
    if (typeof current === "number") {
      if (!Number.isFinite(current)) {
        throw new TypeError(`Non-finite number at ${path}.`);
      }
      return JSON.stringify(current);
    }
    if (Array.isArray(current)) {
      if (seen.has(current)) throw new TypeError(`Cycle detected at ${path}.`);
      seen.add(current);
      const encoded = `[${current.map((item, index) => encode(item, `${path}[${index}]`)).join(",")}]`;
      seen.delete(current);
      return encoded;
    }
    if (isPlainObject(current)) {
      if (seen.has(current)) throw new TypeError(`Cycle detected at ${path}.`);
      seen.add(current);
      const keys = Object.keys(current).sort();
      const pairs = keys.map((key) => {
        if (DANGEROUS_KEYS.has(key)) {
          throw new TypeError(`Dangerous key at ${path}.${key}.`);
        }
        return `${JSON.stringify(key)}:${encode(current[key], `${path}.${key}`)}`;
      });
      seen.delete(current);
      return `{${pairs.join(",")}}`;
    }
    throw new TypeError(`Non-JSON value at ${path}: ${typeof current}.`);
  }

  return encode(value, "value");
}

function cloneData<T>(value: T): T {
  return JSON.parse(canonicalizeJson(value)) as T;
}

/** SHA-256 over the canonical declarative skin payload. */
export function hashSkin(skin: unknown): string {
  return createHash("sha256").update(canonicalizeJson(skin), "utf8").digest("hex");
}

function collectDataIssues(value: unknown, path: string, issues: ValidationIssue[], seen = new WeakSet<object>()): void {
  if (value === null || typeof value === "boolean" || typeof value === "string") return;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) issues.push(issue(path, "NON_JSON", "Non-finite number is not registry data."));
    return;
  }
  if (typeof value === "function" || typeof value === "symbol" || typeof value === "bigint" || value === undefined) {
    issues.push(issue(path, "NON_JSON", `${typeof value} is not registry data.`));
    return;
  }
  if (Array.isArray(value)) {
    if (seen.has(value)) {
      issues.push(issue(path, "CYCLE", "Cyclic values are not registry data."));
      return;
    }
    seen.add(value);
    value.forEach((item, index) => collectDataIssues(item, `${path}[${index}]`, issues, seen));
    seen.delete(value);
    return;
  }
  if (!isPlainObject(value)) {
    issues.push(issue(path, "NON_JSON", "Class instances and built-ins are not registry data."));
    return;
  }
  if (seen.has(value)) {
    issues.push(issue(path, "CYCLE", "Cyclic values are not registry data."));
    return;
  }
  seen.add(value);
  for (const [key, item] of Object.entries(value)) {
    if (DANGEROUS_KEYS.has(key)) {
      issues.push(issue(`${path}.${key}`, "DANGEROUS_KEY", `Key ${key} is forbidden in registry data.`));
    }
    collectDataIssues(item, `${path}.${key}`, issues, seen);
  }
  seen.delete(value);
}

function checkAllowedKeys(value: Record<string, unknown>, allowed: ReadonlySet<string>, path: string, issues: ValidationIssue[]): void {
  for (const key of Object.keys(value)) {
    if (!allowed.has(key)) {
      issues.push(issue(`${path}.${key}`, "UNKNOWN_FIELD", `Unknown field ${key}.`));
    }
  }
}

function isAllowedCssProperty(property: string): boolean {
  const normalized = property.trim().toLowerCase();
  if (CUSTOM_PROPERTY.test(normalized)) return true;
  return (CSS_PROPERTY_ALLOWLIST as readonly string[]).includes(normalized);
}

export function isSafeCssValue(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || value.length > 256) return false;
  const trimmed = value.trim();
  if (trimmed.length === 0) return false;
  for (const token of FORBIDDEN_CSS_TOKENS) {
    if (trimmed.toLowerCase().includes(token)) return false;
  }
  if (
    HEX_COLOR.test(trimmed) ||
    RGB_COLOR.test(trimmed) ||
    CSS_VAR.test(trimmed) ||
    DIMENSION_LIST.test(trimmed) ||
    PLAIN_NUMBER.test(trimmed) ||
    FONT_FAMILY.test(trimmed)
  ) {
    return true;
  }
  return SAFE_KEYWORDS.has(trimmed.toLowerCase());
}

function validateDeclaration(property: string, value: unknown, path: string, issues: ValidationIssue[]): void {
  const normalizedProperty = property.trim().toLowerCase();
  if (!isAllowedCssProperty(normalizedProperty)) {
    issues.push(issue(path, "CSS_PROPERTY_NOT_ALLOWED", `CSS property ${property} is outside the allowlist.`));
  }
  if (!isSafeCssValue(value)) {
    issues.push(issue(`${path}.value`, "CSS_VALUE_NOT_ALLOWED", "CSS value is outside the safe value allowlist."));
  }
}

function collectDeclarations(source: unknown, path: string, issues: ValidationIssue[]): void {
  if (source === undefined) return;
  if (typeof source === "string") {
    for (const token of FORBIDDEN_CSS_TOKENS) {
      if (["@", "{", "}", "<", ">", "/*", "*/", "url(", "expression(", "javascript:", "data:", "behavior:", "-moz-binding"].includes(token) && source.includes(token)) {
        issues.push(issue(path, "CSS_UNSAFE_TEXT", "Raw CSS text contains a forbidden token."));
        return;
      }
    }
    for (const [index, chunk] of source.split(";").entries()) {
      const declaration = chunk.trim();
      if (!declaration) continue;
      const separator = declaration.indexOf(":");
      if (separator < 1) {
        issues.push(issue(`${path}[${index}]`, "CSS_DECLARATION_FORMAT", "Expected `property: value`."));
        continue;
      }
      validateDeclaration(
        declaration.slice(0, separator),
        declaration.slice(separator + 1).trim(),
        `${path}[${index}]`,
        issues,
      );
    }
    return;
  }
  if (Array.isArray(source)) {
    source.forEach((item, index) => {
      const itemPath = `${path}[${index}]`;
      if (isPlainObject(item)) {
        if (typeof item.property !== "string" || !("value" in item)) {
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
        validateDeclaration(item.slice(0, separator), item.slice(separator + 1).trim(), itemPath, issues);
        return;
      }
      issues.push(issue(itemPath, "CSS_DECLARATION_FORMAT", "Unsupported declaration entry."));
    });
    return;
  }
  if (isPlainObject(source)) {
    for (const [property, value] of Object.entries(source)) {
      validateDeclaration(property, value, `${path}.${property}`, issues);
    }
    return;
  }
  issues.push(issue(path, "CSS_DECLARATION_FORMAT", "Declarations must be an object, array, or string."));
}

export function validateSkinRegistryIndex(
  index: unknown,
  options: { requireSignature?: boolean } = {},
): ValidationResult {
  const issues: ValidationIssue[] = [];
  collectDataIssues(index, "index", issues);
  if (issues.length > 0) return { ok: false, issues };

  if (!isPlainObject(index)) {
    return { ok: false, issues: [issue("index", "TYPE", "Registry index must be an object.")] };
  }
  checkAllowedKeys(index, TOP_LEVEL_KEYS, "index", issues);

  if (index.version !== SKIN_REGISTRY_SCHEMA_VERSION) {
    issues.push(issue("index.version", "VERSION", `Expected version ${SKIN_REGISTRY_SCHEMA_VERSION}.`));
  }
  if (!Array.isArray(index.entries)) {
    issues.push(issue("index.entries", "TYPE", "Entries must be an array."));
  } else {
    index.entries.forEach((rawEntry, entryIndex) => {
      const base = `index.entries[${entryIndex}]`;
      if (!isPlainObject(rawEntry)) {
        issues.push(issue(base, "TYPE", "Entry must be an object."));
        return;
      }
      checkAllowedKeys(rawEntry, ENTRY_KEYS, base, issues);

      if (typeof rawEntry.id !== "string" || rawEntry.id.length === 0 || rawEntry.id.length > 64 || !SKIN_ID.test(rawEntry.id)) {
        issues.push(issue(`${base}.id`, "ID", "Invalid skin id."));
      }
      if (typeof rawEntry.hash !== "string" || !SHA256_HEX.test(rawEntry.hash)) {
        issues.push(issue(`${base}.hash`, "HASH_REQUIRED", "A lowercase or uppercase hex SHA-256 hash is required."));
      }
      if (typeof rawEntry.deprecationTimestamp !== "string" || !ISO_TIMESTAMP.test(rawEntry.deprecationTimestamp) || !Number.isFinite(Date.parse(rawEntry.deprecationTimestamp))) {
        issues.push(issue(`${base}.deprecationTimestamp`, "DEPRECATION_TIMESTAMP_REQUIRED", "An ISO-8601 deprecation timestamp is required."));
      }
      if (typeof rawEntry.reviewState !== "string" || !(REVIEW_STATES as readonly string[]).includes(rawEntry.reviewState)) {
        issues.push(issue(`${base}.reviewState`, "REVIEW_STATE_REQUIRED", `Review state must be one of: ${REVIEW_STATES.join(", ")}.`));
      }

      if (!isPlainObject(rawEntry.skin)) {
        issues.push(issue(`${base}.skin`, "TYPE", "Skin payload must be a declarative object."));
      } else {
        const actualHash = hashSkin(rawEntry.skin);
        if (typeof rawEntry.hash === "string" && SHA256_HEX.test(rawEntry.hash) && rawEntry.hash.toLowerCase() !== actualHash) {
          issues.push(issue(`${base}.hash`, "HASH_MISMATCH", "Hash does not match the declarative skin payload."));
        }
        if ("css" in rawEntry.skin) collectDeclarations(rawEntry.skin.css, `${base}.skin.css`, issues);
        if ("declarations" in rawEntry.skin) collectDeclarations(rawEntry.skin.declarations, `${base}.skin.declarations`, issues);
      }
      if ("declarations" in rawEntry) collectDeclarations(rawEntry.declarations, `${base}.declarations`, issues);
    });
  }

  const requireSignature = options.requireSignature !== false;
  if (requireSignature) {
    const signature = index.signature;
    if (signature === undefined) {
      issues.push(issue("index.signature", "SIGNATURE_REQUIRED", "A registry signature is required."));
    } else if (!isPlainObject(signature)) {
      issues.push(issue("index.signature", "TYPE", "Signature must be an object."));
    } else {
      checkAllowedKeys(signature, SIGNATURE_KEYS, "index.signature", issues);
      if (signature.algorithm !== SIGNATURE_ALGORITHM) {
        issues.push(issue("index.signature.algorithm", "ALGORITHM", `Expected ${SIGNATURE_ALGORITHM}.`));
      }
      if (typeof signature.keyId !== "string" || signature.keyId.length === 0 || signature.keyId.length > 120) {
        issues.push(issue("index.signature.keyId", "KEY_ID", "A signing key id is required."));
      }
      if (typeof signature.value !== "string" || !SHA256_HEX.test(signature.value)) {
        issues.push(issue("index.signature.value", "SIGNATURE_FORMAT", "Signature must be hex HMAC-SHA-256."));
      }
    }
  }

  return { ok: issues.length === 0, issues };
}

/** Create a signature over an unsigned registry payload. No skin code is executed. */
export function createRegistrySignature(indexWithoutSignature: unknown, options: SigningOptions): SkinRegistrySignature {
  const secret = secretBytes(options.secret);
  const payload = canonicalizeJson(indexWithoutSignature);
  const value = createHmac("sha256", secret).update(payload, "utf8").digest("hex");
  return Object.freeze({
    algorithm: SIGNATURE_ALGORITHM,
    keyId: options.keyId ?? DEFAULT_SIGNING_KEY_ID,
    value,
  });
}

/** Convenience signer: recomputes every entry hash from its declarative skin payload. */
export function signSkinRegistryIndex(index: unknown, options: SigningOptions): SkinRegistryIndex {
  if (!isPlainObject(index)) throw new TypeError("Registry index must be an object.");
  const unsigned = cloneData(index);
  delete unsigned.signature;
  const entries = unsigned.entries;
  if (Array.isArray(entries)) {
    for (const rawEntry of entries) {
      if (isPlainObject(rawEntry) && isPlainObject(rawEntry.skin)) {
        rawEntry.hash = hashSkin(rawEntry.skin);
      }
    }
  }
  const signature = createRegistrySignature(unsigned, options);
  return cloneData({ ...unsigned, signature }) as SkinRegistryIndex;
}

/** Fail-closed verification: structural trust checks first, then HMAC comparison. */
export function verifySkinRegistryIndex(index: unknown, options: SigningOptions): SkinRegistryIndex {
  secretBytes(options.secret);
  const validation = validateSkinRegistryIndex(index);
  if (!validation.ok) {
    throw new SkinRegistryError("Skin registry validation failed.", validation.issues);
  }

  const signed = index as SkinRegistryIndex;
  const { signature, ...payload } = signed;
  const expected = createRegistrySignature(payload, {
    secret: options.secret,
    keyId: options.keyId ?? signature?.keyId ?? DEFAULT_SIGNING_KEY_ID,
  });
  const actual = Buffer.from(signature!.value, "hex");
  const expectedBuffer = Buffer.from(expected.value, "hex");
  if (actual.length !== expectedBuffer.length || !timingSafeEqual(actual, expectedBuffer)) {
    throw new SkinRegistryError("Skin registry signature is invalid.", [
      issue("index.signature.value", "SIGNATURE_INVALID", "HMAC-SHA-256 signature does not match the canonical payload."),
    ]);
  }
  return cloneData(signed);
}

/** True when a verified entry's deprecation timestamp has passed. */
export function isSkinDeprecated(entry: SkinRegistryEntry, now: Date = new Date()): boolean {
  return Date.parse(entry.deprecationTimestamp) <= now.getTime();
}

/** Only approved, non-deprecated verified entries are loadable. */
export function getLoadableSkins(index: SkinRegistryIndex, now: Date = new Date()): readonly SkinRegistryEntry[] {
  return index.entries.filter((entry) => entry.reviewState === "approved" && !isSkinDeprecated(entry, now));
}

// Compatibility aliases for consumers that use shorter names.
export const validateSkinRegistry = validateSkinRegistryIndex;
export const verifySkinRegistry = verifySkinRegistryIndex;

export * from "./submit.ts";
