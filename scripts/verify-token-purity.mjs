#!/usr/bin/env node
/**
 * Asserts that no token entry point of either published token surface reaches
 * a UI runtime (React, react-dom, radix-ui, sonner, cmdk).
 *
 * `@moonwitness/design-tokens` is framework-agnostic. If a token module
 * transitively imports React — directly, or through the `./themes/index.js`
 * barrel that re-exports the ThemeProvider — then every Node/CLI/design-tool
 * consumer of the tokens drags the component runtime in. This walks the real
 * compiled import graph of both packages, so a regression fails the moment the
 * build emits it.
 *
 * Covers:
 *   - packages/ui/dist        (source of truth, token subpaths only)
 *   - packages/tokens/dist    (the published standalone package, all modules)
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));

/** @type {{label: string, distRoot: string, entries: string[]}[]} */
const TARGETS = [];

const uiDist = join(root, "packages/ui/dist");
if (existsSync(uiDist)) {
  TARGETS.push({
    label: "packages/ui/dist",
    distRoot: uiDist,
    entries: [
      "token-exporter.js",
      "token-seeds.js",
      "skin-catalog.js",
      "token-exporters.js",
      "token-snapshot.js",
      "skin-tokens.js",
    ],
  });
}

const tokensDist = join(root, "packages/tokens/dist");
if (existsSync(tokensDist)) {
  const entries = readdirSync(tokensDist, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".js"))
    .map((entry) => entry.name)
    .sort();
  TARGETS.push({
    label: "packages/tokens/dist",
    distRoot: tokensDist,
    entries,
  });
}

if (TARGETS.length === 0) {
  console.error(
    "Token purity check FAILED: neither packages/ui/dist nor packages/tokens/dist exists. Build first.",
  );
  process.exit(1);
}

const FORBIDDEN = [/^react$/, /^react-dom/, /^radix-ui/, /^sonner/, /^cmdk/];

const IMPORT_RE =
  /(?:^|[\s;])(?:import|export)\s+(?:[^'"`;]*?\s+from\s+)?["']([^"']+)["']/gu;

function walk(entry, distRoot, seen, external, stack = []) {
  if (seen.has(entry)) return;
  seen.add(entry);
  if (!existsSync(entry)) return;
  const nextStack = [...stack, entry];
  const source = readFileSync(entry, "utf8");
  for (const match of source.matchAll(IMPORT_RE)) {
    const specifier = match[1];
    if (FORBIDDEN.some((re) => re.test(specifier))) {
      external.add(
        `${specifier} (from ${relative(root, entry).replaceAll("\\", "/")})`,
      );
      continue;
    }
    if (!specifier.startsWith(".")) continue;
    const target = resolve(dirname(entry), specifier);
    if (nextStack.includes(target)) continue;
    walk(target, distRoot, seen, external, nextStack);
  }
}

const failures = [];
let totalModules = 0;

for (const target of TARGETS) {
  const visited = new Set();
  for (const entryName of target.entries) {
    const entry = join(target.distRoot, entryName);
    if (!existsSync(entry)) {
      failures.push(`Missing compiled token module: ${target.label}/${entryName}`);
      continue;
    }
    const external = new Set();
    walk(entry, target.distRoot, visited, external);
    for (const hit of external) {
      failures.push(`UI runtime reached from ${target.label}/${entryName}: ${hit}`);
    }
  }
  totalModules += visited.size;
}

if (failures.length > 0) {
  console.error("Token purity check FAILED:");
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(
  `Token purity check passed: ${TARGETS.length} token dist(s) stay React-free (${totalModules} modules walked).`,
);
