#!/usr/bin/env node
/**
 * Token purity gate (T08)
 *
 * Detects forbidden `react` imports/requires in token source and raw hex
 * colours in CSS fixtures. Static imports, dynamic imports and require calls
 * are all checked. The embedded negative fixtures must exit 1; the embedded
 * positive fixtures must exit 0.
 *
 * Usage:
 *   node scripts/check-token-purity.mjs --self-test
 *   node scripts/check-token-purity.mjs [file ...]
 *
 * Exit codes: 0 = clean, 1 = violations found, 2 = self-test failure.
 */
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { resolve, relative, dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** Strip line and block comments so commented-out imports are not flagged. */
export function stripComments(source) {
  let out = "";
  let i = 0;
  const n = source.length;
  while (i < n) {
    if (source[i] === "/" && source[i + 1] === "/") {
      while (i < n && source[i] !== "\n") i++;
      continue;
    }
    if (source[i] === "/" && source[i + 1] === "*") {
      i += 2;
      while (i < n && !(source[i] === "*" && source[i + 1] === "/")) i++;
      i += 2;
      continue;
    }
    out += source[i];
    i++;
  }
  return out;
}

/** Check source text for any React import/require form. */
export function hasReactImport(source) {
  const s = stripComments(source);
  return (
    // static import / export-from
    /\b(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?["']react["']/m.test(s) ||
    // side-effect import
    /\bimport\s*["']react["']/m.test(s) ||
    // dynamic import
    /\bimport\s*\(\s*["']react["']\s*\)/m.test(s) ||
    // commonjs require
    /\brequire\s*\(\s*["']react["']\s*\)/m.test(s)
  );
}

/** Check source text for a raw hex colour (not a CSS custom property token). */
export function hasRawHex(source) {
  const lines = source.split(/\r?\n/);
  return lines.some((line) => {
    // Ignore comment lines and lines that are purely a custom-property definition
    const trimmed = line.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) return false;
    // Ignore lines inside a `var(--mw-...)` alias reference
    if (/var\(--mw-/.test(line)) return false;
    return /#[0-9a-fA-F]{3,8}\b/.test(line);
  });
}

/** Scan a single file and return a list of violation objects. */
export function scanFile(filePath) {
  const source = readFileSync(filePath, "utf8");
  const violations = [];
  if (hasReactImport(source)) {
    violations.push({ file: filePath, rule: "react-import", detail: "token source imports react" });
  }
  if (hasRawHex(source)) {
    violations.push({ file: filePath, rule: "raw-hex", detail: "CSS fixture contains raw hex colour" });
  }
  return violations;
}

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

export const FIXTURES = {
  staticImport: `import React from "react";\nexport const t = React.createContext(null);`,
  exportFrom: `export { useState } from "react";`,
  dynamicImport: `export const load = () => import("react");`,
  requireCall: `const react = require("react");`,
  rawHex: `:root { --mw-paper: #f3efe4; color: #0d0d0d; }`,
  rawHexShorthand: `.chip { color: #fff; background: #0a0a0a; }`,
  cleanToken: `:root { --mw-paper: var(--mw-paper-cream); }`,
  cleanNoReact: `export const TOKENS = Object.freeze({ color: "var(--mw-primary)" });`,
  commentedReact: `// import React from "react";\n/* const x = require("react"); */\nexport const ok = 1;`,
};

// ---------------------------------------------------------------------------
// Self-test
// ---------------------------------------------------------------------------

function runSelfTest() {
  const cases = [];
  const add = (name, fn, input, expected) => cases.push({ name, fn, input, expected });
  add("static import of react", hasReactImport, FIXTURES.staticImport, true);
  add("re-export from react", hasReactImport, FIXTURES.exportFrom, true);
  add("dynamic import of react", hasReactImport, FIXTURES.dynamicImport, true);
  add("require of react", hasReactImport, FIXTURES.requireCall, true);
  add("raw hex in CSS fixture", hasRawHex, FIXTURES.rawHex, true);
  add("raw hex shorthand in CSS fixture", hasRawHex, FIXTURES.rawHexShorthand, true);
  add("token alias CSS is clean", hasRawHex, FIXTURES.cleanToken, false);
  add("token source without react is clean", hasReactImport, FIXTURES.cleanNoReact, false);
  add("commented react import is not a violation", hasReactImport, FIXTURES.commentedReact, false);

  let failures = 0;
  console.log("Token purity gate self-test");
  for (const c of cases) {
    const actual = c.fn(c.input);
    const ok = actual === c.expected;
    if (!ok) failures++;
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${c.name} (expected=${c.expected}, actual=${actual})`);
  }

  // Acceptance criteria: the gate must exit 1 for each negative fixture.
  // Spin a child process per negative fixture to verify the real CLI exit code.
  const negativeFixtures = [
    ["static react import", FIXTURES.staticImport],
    ["dynamic react import", FIXTURES.dynamicImport],
    ["react require", FIXTURES.requireCall],
    ["raw hex CSS", FIXTURES.rawHex],
  ];
  for (const [label, source] of negativeFixtures) {
    const ok = gateCliExitsOne(source);
    if (!ok) failures++;
    console.log(`  ${ok ? "PASS" : "FAIL"}  gate CLI exits 1 for negative fixture: ${label}`);
  }

  console.log(`Self-test: ${cases.length + negativeFixtures.length - failures}/${cases.length + negativeFixtures.length} passed`);
  return failures === 0 ? 0 : 2;
}

/** Run the real CLI against a temporary negative fixture; true when exit code is 1. */
function gateCliExitsOne(source) {
  const tempDir = mkdtempSync(join(tmpdir(), "token-purity-"));
  const fixturePath = join(tempDir, "fixture.ts");
  try {
    writeFileSync(fixturePath, source, "utf8");
    const result = spawnSync(process.execPath, [fileURLToPath(import.meta.url), fixturePath], {
      encoding: "utf8",
    });
    return result.status === 1;
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function main() {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) {
    process.exit(runSelfTest());
  }

  const files = args.filter((a) => !a.startsWith("--"));
  if (files.length === 0) {
    console.error("Usage: check-token-purity.mjs --self-test | <file...>");
    process.exit(2);
  }

  let violations = [];
  for (const file of files) {
    const abs = resolve(process.cwd(), file);
    try {
      violations.push(...scanFile(abs));
    } catch (err) {
      violations.push({ file: abs, rule: "read-error", detail: String(err.message ?? err) });
    }
  }

  if (violations.length > 0) {
    console.error("Token purity gate FAILED:");
    for (const v of violations) {
      const rel = relative(ROOT, v.file).replaceAll("\\", "/");
      console.error(`  - ${rel}: ${v.rule}: ${v.detail}`);
    }
    process.exit(1);
  }

  console.log("Token purity gate PASSED");
  process.exit(0);
}

// ESM entrypoint detection
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
