/**
 * T29 - UG-029 Figma sync experiment.
 *
 * Invariant INV-029: design-tool sync is review gated. This module is a pure,
 * offline, deterministic prototype of a Figma Variables roundtrip. It never
 * calls the Figma API, never mutates source tokens, and never auto-merges
 * incoming design-tool data. Every merge requires an explicit approval token.
 */

import { createHash } from "node:crypto";

export const FIGMA_SYNC_SCHEMA_VERSION = 1 as const;
export const FIGMA_COLLECTION_NAME = "MoonWitness Semantic Tokens" as const;
export const APPROVAL_TOKEN = "manual-review-approved" as const;

export type TokenMap = Readonly<Record<string, string>>;

export interface FigmaVariable {
  readonly name: string;
  readonly type: "COLOR" | "STRING" | "FLOAT";
  readonly value: string;
  readonly collection: string;
  readonly remote: false;
}

export interface FigmaVariableCollection {
  readonly schema: typeof FIGMA_SYNC_SCHEMA_VERSION;
  readonly name: string;
  readonly variables: readonly FigmaVariable[];
}

export interface TokenDiff {
  readonly added: readonly string[];
  readonly removed: readonly string[];
  readonly changed: readonly string[];
  readonly unchanged: readonly string[];
}

export interface RoundtripResult {
  readonly schema: typeof FIGMA_SYNC_SCHEMA_VERSION;
  readonly skinId: string;
  readonly sourceHash: string;
  readonly restoredHash: string;
  readonly restored: TokenMap;
  readonly diff: TokenDiff;
  readonly clean: boolean;
  readonly html: string;
}

export class FigmaSyncReviewError extends Error {
  readonly diff: TokenDiff;

  constructor(message: string, diff: TokenDiff) {
    super(message);
    this.name = "FigmaSyncReviewError";
    this.diff = diff;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sortedKeys(tokens: TokenMap): readonly string[] {
  return Object.keys(tokens).sort((a, b) => a.localeCompare(b));
}

function hashTokens(tokens: TokenMap): string {
  const canonical = sortedKeys(tokens)
    .map((key) => `${key}=${tokens[key]}`)
    .join("\n");
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function inferType(value: string): FigmaVariable["type"] {
  if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value) || /^rgba?\(/i.test(value)) {
    return "COLOR";
  }
  if (/^-?\d+(?:\.\d+)?(?:px|rem|em|deg|ms|s|%|fr)$/.test(value) || /^\d+$/.test(value)) {
    return "FLOAT";
  }
  return "STRING";
}

/** Code tokens -> deterministic Figma Variables payload. */
export function tokensToFigmaVariables(tokens: TokenMap): FigmaVariableCollection {
  const variables = sortedKeys(tokens).map((name) => ({
    name,
    type: inferType(tokens[name]),
    value: tokens[name],
    collection: FIGMA_COLLECTION_NAME,
    remote: false as const,
  }));
  return Object.freeze({
    schema: FIGMA_SYNC_SCHEMA_VERSION,
    name: FIGMA_COLLECTION_NAME,
    variables: Object.freeze(variables),
  });
}

/** Figma Variables payload -> code tokens. Values are copied, never evaluated. */
export function figmaVariablesToTokens(collection: FigmaVariableCollection): TokenMap {
  if (!isPlainObject(collection) || collection.schema !== FIGMA_SYNC_SCHEMA_VERSION) {
    throw new TypeError("Unsupported Figma Variables schema.");
  }
  if (!Array.isArray(collection.variables)) {
    throw new TypeError("Figma Variables payload must contain a variables array.");
  }
  const tokens: Record<string, string> = {};
  for (const variable of collection.variables) {
    if (!isPlainObject(variable)) throw new TypeError("Invalid Figma variable.");
    if (typeof variable.name !== "string" || variable.name.length === 0) {
      throw new TypeError("Figma variable name is required.");
    }
    if (typeof variable.value !== "string" || variable.value.length === 0) {
      throw new TypeError(`Figma variable ${variable.name} must have a string value.`);
    }
    if (variable.collection !== FIGMA_COLLECTION_NAME) {
      throw new TypeError(`Figma variable ${variable.name} belongs to an unknown collection.`);
    }
    if (variable.remote !== false) {
      throw new TypeError(`Figma variable ${variable.name} must be local to this fixture.`);
    }
    tokens[variable.name] = variable.value;
  }
  return Object.freeze(tokens);
}

/** Deterministic diff between code tokens and restored design-tool tokens. */
export function diffTokens(source: TokenMap, restored: TokenMap): TokenDiff {
  const sourceKeys = sortedKeys(source);
  const restoredKeys = sortedKeys(restored);
  const sourceSet = new Set(sourceKeys);
  const restoredSet = new Set(restoredKeys);
  const added = restoredKeys.filter((key) => !sourceSet.has(key));
  const removed = sourceKeys.filter((key) => !restoredSet.has(key));
  const changed = sourceKeys.filter(
    (key) => restoredSet.has(key) && source[key] !== restored[key],
  );
  const unchanged = sourceKeys.filter(
    (key) => restoredSet.has(key) && source[key] === restored[key],
  );
  return Object.freeze({ added, removed, changed, unchanged });
}

/** Emit a human-readable, self-contained diff report. */
export function renderDiffHtml(skinId: string, diff: TokenDiff): string {
  const rows = [
    ...diff.added.map((key) => `<tr class="added"><td>+</td><td>${escapeHtml(key)}</td><td>added in Figma</td></tr>`),
    ...diff.removed.map((key) => `<tr class="removed"><td>-</td><td>${escapeHtml(key)}</td><td>missing in Figma</td></tr>`),
    ...diff.changed.map((key) => `<tr class="changed"><td>~</td><td>${escapeHtml(key)}</td><td>value drift</td></tr>`),
  ].join("\n");
  const clean = diff.added.length === 0 && diff.removed.length === 0 && diff.changed.length === 0;
  return [
    "<!doctype html>",
    '<html lang="en"><head><meta charset="utf-8">',
    `<title>Figma sync review - ${escapeHtml(skinId)}</title>`,
    "<style>body{font:14px system-ui,sans-serif;padding:2rem;background:#111;color:#eee}",
    "table{border-collapse:collapse;width:100%}td,th{border:1px solid #444;padding:.4rem;text-align:left}",
    ".added{background:#173b22}.removed{background:#3b1717}.changed{background:#3b3217}</style>",
    "</head><body>",
    `<h1>Figma sync review: ${escapeHtml(skinId)}</h1>`,
    `<p data-status="${clean ? "clean" : "drift"}">${clean ? "PASS - no drift" : "REVIEW REQUIRED - drift detected"}</p>`,
    "<table><thead><tr><th>Kind</th><th>Token</th><th>Note</th></tr></thead><tbody>",
    rows || '<tr><td colspan="3">No differences</td></tr>',
    "</tbody></table></body></html>",
    "",
  ].join("\n");
}

/** Full deterministic roundtrip: code -> Figma -> code + review artifacts. */
export function roundtripTokens(skinId: string, tokens: TokenMap): RoundtripResult {
  const collection = tokensToFigmaVariables(tokens);
  const restored = figmaVariablesToTokens(collection);
  const diff = diffTokens(tokens, restored);
  return Object.freeze({
    schema: FIGMA_SYNC_SCHEMA_VERSION,
    skinId,
    sourceHash: hashTokens(tokens),
    restoredHash: hashTokens(restored),
    restored,
    diff,
    clean: diff.added.length === 0 && diff.removed.length === 0 && diff.changed.length === 0,
    html: renderDiffHtml(skinId, diff),
  });
}

/** Review gate: drift can never be accepted automatically. */
export function assertReviewable(result: RoundtripResult): void {
  if (!result.clean) {
    throw new FigmaSyncReviewError(
      `Figma roundtrip for ${result.skinId} contains drift and requires manual review.`,
      result.diff,
    );
  }
}

/**
 * Explicit, gated Figma -> code merge. This is the only path that returns
 * tokens from the design tool, and it refuses to run without an approval token.
 */
export function mergeFigmaVariablesToCode(
  collection: FigmaVariableCollection,
  approvalToken: string,
): TokenMap {
  if (approvalToken !== APPROVAL_TOKEN) {
    throw new FigmaSyncReviewError("Figma to code merge requires explicit manual approval.", {
      added: [],
      removed: [],
      changed: [],
      unchanged: [],
    });
  }
  return figmaVariablesToTokens(collection);
}
