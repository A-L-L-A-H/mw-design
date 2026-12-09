#!/usr/bin/env node
/**
 * Publishability gate for the three npm packages in this monorepo.
 *
 * For each package it asserts the things that silently break a real install but
 * never break a workspace build:
 *
 *   1. Manifest  — no `private`, a license, repository/homepage/bugs, and a
 *                  `files` allowlist that ships the licence.
 *   2. Exports   — every concrete `exports` / `main` / `types` target exists on
 *                  disk (after build), and every wildcard target has at least
 *                  one matching file.
 *   3. Containment — no relative import inside the built `dist/` escapes the
 *                  package directory (`../../`). A workspace symlink hides that;
 *                  a published tarball does not.
 *   4. Tarball   — `npm pack --dry-run --json` includes dist, README, LICENSE,
 *                  and contains nothing from outside the package.
 *
 * Run after building. Exits 1 with a per-package list of failures.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));

/** @type {{dir: string, name: string, requireDist: boolean, requireTarball: string[]}[]} */
const PACKAGES = [
  {
    dir: "packages/tokens",
    name: "@moonwitness/design-tokens",
    requireDist: true,
    requireTarball: ["dist/index.js", "dist/index.d.ts", "README.md", "LICENSE"],
  },
  {
    dir: "packages/assets",
    name: "@moonwitness/assets",
    requireDist: false,
    requireTarball: ["README.md", "LICENSE", "manifest.json"],
  },
  {
    dir: "packages/ui",
    name: "@moonwitness/ui",
    requireDist: true,
    requireTarball: [
      "dist/index.js",
      "dist/index.d.ts",
      "styles.css",
      "src/styles/tokens.css",
      "src/styles/components.css",
      "src/styles/visual-universe.css",
      "README.md",
      "LICENSE",
    ],
  },
];

const failures = [];
function fail(pkg, message) {
  failures.push(`${pkg}: ${message}`);
}

/** npm's own tar implementation crashes on large trees under Windows
 *  (`Exit handler never called!`, npm/cli#8035). When that happens we cannot
 *  trust an empty answer, but we also must not silently pass: we predict the
 *  tarball from the `files` allowlist and record that the strict npm check was
 *  skipped so CI (Linux, where npm pack works) remains the authority. */
function predictPackedFiles(pkgRoot, manifest) {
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
    const stat = statSync(abs);
    if (stat.isFile()) {
      included.add(relDir);
      return;
    }
    for (const entry of readdirSync(abs, { withFileTypes: true })) {
      const rel = `${relDir}/${entry.name}`;
      if (entry.isDirectory()) walkInto(rel);
      else if (entry.isFile()) included.add(rel);
    }
  };

  if (allow.length === 0) {
    walkInto("");
  } else {
    for (const pattern of allow) {
      if (pattern.startsWith("!")) continue; // negations handled below
      walkInto(pattern.replace(/^\.\//u, "").replace(/\/\*\*$/u, ""));
    }
    // Apply negations.
    for (const pattern of allow) {
      if (!pattern.startsWith("!")) continue;
      const target = pattern.slice(1).replace(/^\.\//u, "").replace(/\/\*\*$/u, "");
      for (const file of [...included]) {
        if (file === target || file.startsWith(`${target}/`)) included.delete(file);
      }
    }
  }
  for (const name of alwaysIncluded) {
    if (existsSync(join(pkgRoot, name))) included.add(name);
  }
  // node_modules is never packed from the allowlist walk.
  for (const file of [...included]) {
    if (file.includes("node_modules/")) included.delete(file);
  }
  return { files: included, predicted: true };
}

function runPack(pkgRoot, manifest) {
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
  const unreliable = (error) => {
    const detail = `${error.stderr ?? ""}${error.message ?? ""}`;
    // ETIMEDOUT is our own guard. The other patterns are known npm.cmd/tar
    // failures on Windows; Linux CI must fail instead of trusting a prediction.
    return /ETIMEDOUT|Exit handler never called|ENOENT|tar|not recognized|Tool 'npm' not found/iu.test(detail);
  };
  try {
    // Node cannot execFile a .cmd shim without a shell; use cmd.exe directly so
    // no argument is ever string-concatenated into a shell command.
    const stdout = isWindows
      ? execFileSync("cmd.exe", ["/d", "/s", "/c", "npm.cmd", ...args], opts)
      : execFileSync("npm", args, opts);
    // npm may emit lifecycle noise before the JSON payload.
    const start = stdout.indexOf("[");
    if (start < 0) throw new Error(`npm pack produced no JSON: ${stdout.slice(0, 400)}`);
    const [entry] = JSON.parse(stdout.slice(start));
    return {
      files: new Set((entry?.files ?? []).map((item) => item.path)),
      predicted: false,
    };
  } catch (error) {
    if (isWindows && unreliable(error)) return predictPackedFiles(pkgRoot, manifest);
    throw error;
  }
}

function collectFiles(dir, results = []) {
  if (!existsSync(dir)) return results;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) collectFiles(full, results);
    else if (entry.isFile()) results.push(full);
  }
  return results;
}

const IMPORT_RE =
  /(?:^|[\s;])(?:import|export)\s+(?:[^'"`;]*?\s+from\s+)?["']([^"']+)["']/gu;

for (const pkg of PACKAGES) {
  const pkgRoot = join(root, pkg.dir);
  const manifestPath = join(pkgRoot, "package.json");
  if (!existsSync(manifestPath)) {
    fail(pkg.name, `missing package.json at ${pkg.dir}`);
    continue;
  }
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));

  // --- 1. manifest ------------------------------------------------------
  if (manifest.private === true) {
    fail(pkg.name, "package.json is still `private: true`");
  }
  if (!manifest.license) fail(pkg.name, "package.json has no `license`");
  if (!manifest.repository?.url) fail(pkg.name, "package.json has no `repository.url`");
  if (!manifest.homepage) fail(pkg.name, "package.json has no `homepage`");
  if (!manifest.bugs?.url) fail(pkg.name, "package.json has no `bugs.url`");
  if (manifest.publishConfig?.access !== "public") {
    fail(pkg.name, "publishConfig.access must be \"public\" for a scoped package");
  }
  const files = manifest.files ?? [];
  if (files.length === 0) {
    fail(pkg.name, "package.json has no `files` allowlist");
  } else if (!files.includes("LICENSE")) {
    fail(pkg.name, "`files` does not include LICENSE");
  }
  if (!existsSync(join(pkgRoot, "LICENSE"))) {
    fail(pkg.name, "LICENSE file is missing on disk");
  }
  if (!existsSync(join(pkgRoot, "README.md"))) {
    fail(pkg.name, "README.md is missing on disk");
  }

  const normalizedAllow = files.map((entry) =>
    String(entry).replace(/^\.\//u, "").replace(/\/\*\*$/u, "").replaceAll("\\", "/"),
  );
  if (pkg.name === "@moonwitness/ui") {
    if (!normalizedAllow.includes("src/styles")) {
      fail(pkg.name, "`files` allowlist must include \"src/styles\" (CSS only)");
    }
    if (normalizedAllow.includes("src")) {
      fail(pkg.name, "`files` allowlist must not include broad \"src\"");
    }
    if (normalizedAllow.includes("scripts")) {
      fail(pkg.name, "`files` allowlist must not include \"scripts\"");
    }
    const visualExport = manifest.exports?.["./styles/visual-universe.css"];
    if (visualExport !== "./src/styles/visual-universe.css") {
      fail(
        pkg.name,
        "export \"./styles/visual-universe.css\" must point to \"./src/styles/visual-universe.css\"",
      );
    }
    const stylesPath = join(pkgRoot, "styles.css");
    if (!existsSync(stylesPath)) {
      fail(pkg.name, "styles.css is missing on disk");
    } else {
      const stylesCss = readFileSync(stylesPath, "utf8");
      const tokensIdx = stylesCss.indexOf('./src/styles/tokens.css');
      const componentsIdx = stylesCss.indexOf('./src/styles/components.css');
      const visualIdx = stylesCss.indexOf('./src/styles/visual-universe.css');
      if (tokensIdx < 0 || componentsIdx < 0 || visualIdx < 0) {
        fail(pkg.name, "styles.css must import tokens.css, components.css, and visual-universe.css");
      } else if (!(tokensIdx < componentsIdx && componentsIdx < visualIdx)) {
        fail(pkg.name, "styles.css import order must be tokens.css -> components.css -> visual-universe.css");
      }
    }
    const componentsCssPath = join(pkgRoot, "src/styles/components.css");
    if (!existsSync(componentsCssPath)) {
      fail(pkg.name, "src/styles/components.css is missing on disk");
    } else {
      const componentsCss = readFileSync(componentsCssPath, "utf8");
      const requiredSelectors = [
        ".mw-ui-jagged-svg",
        ".mw-ui-button-fx-ambient",
        ".mw-ui-button-fx-hover",
        ".mw-ui-button-fx-loading",
        ".mw-ui-button-fx",
        ".mw-ui-pixelfx-layer",
        ".mw-ui-jagged-frame-top",
      ];
      for (const selector of requiredSelectors) {
        if (!componentsCss.includes(selector)) {
          fail(pkg.name, `src/styles/components.css missing overlay selector ${selector}`);
        }
      }
    }
  }
  if (pkg.name === "@moonwitness/assets") {
    const requiredAssetExports = [
      ["./fonts.css", "./fonts.css"],
      ["./brand/*", "./brand/*"],
      ["./illustrations/*", "./illustrations/*"],
      ["./icons/*", "./icons/*"],
      ["./sounds/*", "./sounds/*"],
    ];
    for (const [subpath, target] of requiredAssetExports) {
      if (manifest.exports?.[subpath] !== target) {
        fail(pkg.name, `export "${subpath}" must equal "${target}"`);
      }
    }
  }
  // --- 2. export targets ------------------------------------------------
  const targets = [];
  if (manifest.main) targets.push([".", manifest.main]);
  if (manifest.types) targets.push([". (types)", manifest.types]);
  for (const [subpath, target] of Object.entries(manifest.exports ?? {})) {
    if (typeof target === "string") {
      targets.push([subpath, target]);
      continue;
    }
    for (const [condition, value] of Object.entries(target)) {
      if (typeof value === "string") targets.push([`${subpath} (${condition})`, value]);
    }
  }
  for (const [subpath, rel] of targets) {
    const normalized = rel.replace(/^\.\//u, "");
    if (normalized.includes("*")) {
      // "./components/*.js" -> prefix "components/", suffix ".js"
      const starIndex = normalized.indexOf("*");
      const prefix = normalized.slice(0, starIndex);
      const suffix = normalized.slice(starIndex + 1);
      const baseDir = join(pkgRoot, prefix.replace(/[^/]*$/u, "") || ".");
      const matched = collectFiles(baseDir).filter((file) => {
        const relFile = relative(pkgRoot, file).replaceAll("\\", "/");
        return relFile.startsWith(prefix) && relFile.endsWith(suffix);
      });
      if (matched.length === 0) {
        fail(pkg.name, `wildcard export "${subpath}" -> ${rel} matches no file`);
      }
      continue;
    }
    if (!existsSync(join(pkgRoot, normalized))) {
      fail(pkg.name, `export "${subpath}" -> ${rel} does not exist (build first?)`);
    }
  }
  if (pkg.requireDist && !existsSync(join(pkgRoot, "dist"))) {
    fail(pkg.name, "dist/ does not exist (build first)");
  }

  // --- 3. dist containment ----------------------------------------------
  const distDir = join(pkgRoot, "dist");
  for (const file of collectFiles(distDir)) {
    if (!file.endsWith(".js") && !file.endsWith(".d.ts")) continue;
    const source = readFileSync(file, "utf8");
    const relFile = relative(pkgRoot, file).replaceAll("\\", "/");
    for (const match of source.matchAll(IMPORT_RE)) {
      const specifier = match[1];
      if (!specifier.startsWith(".")) continue;
      const resolved = resolve(join(file, ".."), specifier);
      if (relative(pkgRoot, resolved).startsWith("..")) {
        fail(pkg.name, `${relFile} imports outside the package: ${specifier}`);
      }
    }
  }

  // --- 4. tarball contents ---------------------------------------------
  let packed;
  let predicted = false;
  try {
    const result = runPack(pkgRoot, manifest);
    packed = result.files;
    predicted = result.predicted;
  } catch (error) {
    fail(pkg.name, `npm pack --dry-run failed: ${String(error.message).split("\n")[0]}`);
    continue;
  }
  if (packed.size === 0) {
    fail(pkg.name, "npm pack reported zero files");
  }
  for (const required of pkg.requireTarball) {
    if (!packed.has(required)) {
      fail(pkg.name, `tarball is missing required file: ${required}`);
    }
  }
  for (const rawPath of packed) {
    const path = String(rawPath).replaceAll("\\", "/");
    if (path.startsWith("..") || path.includes("node_modules/")) {
      fail(pkg.name, `tarball includes a file from outside the package: ${path}`);
    }
    if (path.startsWith("src/generated/")) {
      fail(pkg.name, `tarball leaks the generated token sources: ${path}`);
    }
    if (pkg.name === "@moonwitness/ui") {
      if (/\.(?:ts|tsx)$/iu.test(path) && !path.endsWith(".d.ts")) {
        fail(pkg.name, `tarball leaks raw TypeScript source: ${path}`);
      }
      if (path === "scripts" || path.startsWith("scripts/")) {
        fail(pkg.name, `tarball leaks scripts/ path: ${path}`);
      }
      if (path.startsWith("src/") && (!path.startsWith("src/styles/") || !path.endsWith(".css"))) {
        fail(pkg.name, `tarball leaks non-CSS src/ path: ${path}`);
      }
    }
  }
  const note = predicted
    ? " (predicted from `files`; npm pack unavailable/hung locally — CI verifies for real)"
    : "";
  console.log(
    `  ✓ ${pkg.name} — ${packed.size} files, ${targets.length} export targets resolved${note}`,
  );
}

if (failures.length > 0) {
  console.error(`\nPublishability check FAILED (${failures.length} issue(s)):\n`);
  for (const failure of failures) console.error(`  ✗ ${failure}`);
  process.exit(1);
}

console.log(
  `\nPublishability check passed: ${PACKAGES.length} packages are installable from npm.`,
);
