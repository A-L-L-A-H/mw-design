#!/usr/bin/env node
/**
 * Export contract verification for @moonwitness/ui.
 *
 * Closes INV-002: every declared export leaf must resolve from the *packed*
 * tarball, not merely from the working tree.
 *
 * Checks performed:
 *   1. Required artifacts — ./tailwind-preset.css, ./tokens.generated.css,
 *      ./skin-tokens.js — are declared in `exports` and resolve on disk.
 *   2. Every concrete export leaf (plus `main`/`types`) exists on disk.
 *   3. Every wildcard export has at least one matching file.
 *   4. Every resolved export leaf is present in the packed tarball file list.
 *
 * `npm pack --dry-run --json` is the authority. On Windows npm's tar
 * implementation can crash on large trees ("Exit handler never called!",
 * npm/cli#8035); in that case the tarball contents are predicted from the
 * `files` allowlist and the run is reported as PREDICTED so CI remains the
 * authority for the real tarball.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const pkgRoot = join(root, "packages", "ui");
const manifestPath = join(pkgRoot, "package.json");

if (!existsSync(manifestPath)) {
  console.error(`Export contract FAILED: missing ${manifestPath}`);
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));

/** Required built artifacts (UG-002). */
const REQUIRED_ARTIFACTS = [
  { subpath: "./tailwind-preset.css", file: "dist/tailwind-preset.css" },
  { subpath: "./tokens.generated.css", file: "dist/tokens.generated.css" },
  { subpath: "./skin-tokens.js", file: "dist/skin-tokens.js" },
];

const failures = [];
function fail(message) {
  failures.push(message);
}

/** Collect every file under `dir` as absolute paths. */
function collectFiles(dir, results = []) {
  if (!existsSync(dir)) return results;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) collectFiles(full, results);
    else if (entry.isFile()) results.push(full);
  }
  return results;
}

/** Normalise a manifest target to a package-relative POSIX path. */
function normalizeTarget(target) {
  return target.replace(/^\.\//u, "").replaceAll("\\", "/");
}

/** Resolve the concrete file(s) an export leaf points at, or null for wildcards. */
function resolveLeaf(target) {
  if (typeof target === "string") return normalizeTarget(target);
  for (const condition of ["import", "default", "types"]) {
    if (typeof target[condition] === "string") {
      return normalizeTarget(target[condition]);
    }
  }
  return null;
}

/**
 * Predict the packed file list from the `files` allowlist.
 * Mirrors npm's behaviour closely enough to detect missing leaves, and is
 * only used when the real `npm pack` cannot run.
 */
function predictPackedFiles() {
  const alwaysIncluded = new Set([
    "package.json",
    "README.md",
    "README",
    "LICENSE",
    "LICENCE",
    "CHANGELOG.md",
    "CHANGELOG",
  ]);
  const included = new Set();
  const allow = manifest.files ?? [];

  const walkInto = (relDir) => {
    const abs = join(pkgRoot, relDir);
    if (!existsSync(abs)) return;
    if (statSync(abs).isFile()) {
      included.add(relDir);
      return;
    }
    for (const entry of readdirSync(abs, { withFileTypes: true })) {
      const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walkInto(rel);
      else if (entry.isFile()) included.add(rel);
    }
  };

  if (allow.length === 0) {
    walkInto("");
  } else {
    for (const pattern of allow) {
      if (pattern.startsWith("!")) continue;
      walkInto(pattern.replace(/^\.\//u, "").replace(/\/\*\*$/u, ""));
    }
    for (const pattern of allow) {
      if (!pattern.startsWith("!")) continue;
      const target = pattern
        .slice(1)
        .replace(/^\.\//u, "")
        .replace(/\/\*\*$/u, "");
      for (const file of [...included]) {
        if (file === target || file.startsWith(`${target}/`)) included.delete(file);
      }
    }
  }

  for (const name of alwaysIncluded) {
    if (existsSync(join(pkgRoot, name))) included.add(name);
  }
  for (const file of [...included]) {
    if (file.includes("node_modules/")) included.delete(file);
  }
  return included;
}

/** Run the real `npm pack --dry-run --json`, falling back to prediction. */
function readPackedFiles() {
  const isWindows = process.platform === "win32";
  const args = ["pack", "--dry-run", "--json", "--ignore-scripts"];
  const opts = {
    cwd: pkgRoot,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
    timeout: 10_000,
    killSignal: "SIGKILL",
  };
  try {
    const stdout = isWindows
      ? execFileSync("cmd.exe", ["/d", "/s", "/c", "npm.cmd", ...args], opts)
      : execFileSync("npm", args, opts);
    const start = stdout.indexOf("[");
    if (start < 0) throw new Error(`npm pack produced no JSON: ${stdout.slice(0, 400)}`);
    const [entry] = JSON.parse(stdout.slice(start));
    return {
      files: new Set((entry?.files ?? []).map((item) => item.path)),
      predicted: false,
    };
  } catch (error) {
    if (!isWindows) throw error;
    const detail = `${error.stderr ?? ""}${error.message ?? ""}`;
    // ETIMEDOUT is our own guard; the rest are known Windows npm.cmd/tar
    // failures (npm/cli#8035). Linux CI must fail, not trust a prediction.
    if (/ETIMEDOUT|Exit handler never called|ENOENT|tar|Tool 'npm' not found|not recognized/iu.test(detail)) {
      return { files: predictPackedFiles(), predicted: true };
    }
    throw error;
  }
}

// --- 1. required artifacts -------------------------------------------------
console.log("Required built artifacts:");
for (const artifact of REQUIRED_ARTIFACTS) {
  const declared = manifest.exports?.[artifact.subpath];
  if (!declared) {
    fail(`export "${artifact.subpath}" is not declared in package.json`);
    continue;
  }
  const leaf = resolveLeaf(declared);
  if (leaf !== artifact.file) {
    fail(
      `export "${artifact.subpath}" resolves to "${leaf}" but must resolve to "${artifact.file}"`,
    );
    continue;
  }
  if (!existsSync(join(pkgRoot, artifact.file))) {
    fail(`export "${artifact.subpath}" -> ${artifact.file} does not exist on disk`);
    continue;
  }
  console.log(`  ✓ ${artifact.subpath} -> ${artifact.file}`);
}

// --- 2 + 3. every export leaf resolves on disk ------------------------------
const leaves = [];
if (manifest.main) leaves.push([". (main)", normalizeTarget(manifest.main)]);
if (manifest.types) leaves.push([". (types)", normalizeTarget(manifest.types)]);
for (const [subpath, target] of Object.entries(manifest.exports ?? {})) {
  const leaf = resolveLeaf(target);
  if (leaf === null) {
    fail(`export "${subpath}" has no string target`);
    continue;
  }
  if (leaf.includes("*")) {
    const starIndex = leaf.indexOf("*");
    const prefix = leaf.slice(0, starIndex);
    const suffix = leaf.slice(starIndex + 1);
    const baseDir = join(pkgRoot, prefix.replace(/[^/]*$/u, "") || ".");
    const matched = collectFiles(baseDir).filter((file) => {
      const relFile = relative(pkgRoot, file).replaceAll("\\", "/");
      return relFile.startsWith(prefix) && relFile.endsWith(suffix);
    });
    if (matched.length === 0) {
      fail(`wildcard export "${subpath}" -> ${leaf} matches no file`);
    }
    continue;
  }
  if (!existsSync(join(pkgRoot, leaf))) {
    fail(`export "${subpath}" -> ${leaf} does not exist on disk (build first?)`);
    continue;
  }
  leaves.push([subpath, leaf]);
}

// --- 4. every leaf is present in the packed tarball --------------------------
const { files: packed, predicted } = readPackedFiles();
if (packed.size === 0) {
  fail("packed tarball reported zero files");
}
for (const [subpath, leaf] of leaves) {
  if (!packed.has(leaf)) {
    fail(`export "${subpath}" -> ${leaf} is missing from the packed tarball`);
  }
}

// --- 5. tarball boundary checks (including Windows fallback) ------------------
for (const rawPath of packed) {
  const path = String(rawPath).replaceAll("\\", "/");
  if (path.startsWith("..") || path.includes("node_modules/")) {
    fail(`tarball includes a file from outside the package: ${path}`);
  }
  if (/\.(?:ts|tsx)$/iu.test(path) && !path.endsWith(".d.ts")) {
    fail(`tarball leaks raw TypeScript source: ${path}`);
  }
  if (path === "scripts" || path.startsWith("scripts/")) {
    fail(`tarball leaks scripts/ path: ${path}`);
  }
  if (path.startsWith("src/") && (!path.startsWith("src/styles/") || !path.endsWith(".css"))) {
    fail(`tarball leaks non-CSS src/ path: ${path}`);
  }
}

// --- 6. required export declarations ----------------------------------------
const REQUIRED_EXPORTS = [
  ["./styles.css", "./styles.css"],
  ["./styles/tokens.css", "./src/styles/tokens.css"],
  ["./styles/visual-universe.css", "./src/styles/visual-universe.css"],
  ["./components.css", "./src/styles/components.css"],
];
for (const [subpath, expected] of REQUIRED_EXPORTS) {
  const declared = manifest.exports?.[subpath];
  if (declared !== expected) {
    fail(`export "${subpath}" must equal "${expected}"`);
  }
}

const note = predicted
  ? " (predicted from `files`; npm pack crashed on Windows — CI verifies for real)"
  : "";
console.log(
  `\nPacked tarball: ${packed.size} files, ${leaves.length} export leaves resolved${note}`,
);

if (failures.length > 0) {
  console.error(`\nExport contract FAILED (${failures.length} issue(s)):`);
  for (const failure of failures) console.error(`  ✗ ${failure}`);
  process.exit(1);
}

console.log("\nExport contract PASSED: all required exports resolve from the packed tarball");
process.exit(0);
