#!/usr/bin/env node
/**
 * Export contract verification for @moonwitness/ui
 * Verifies that built CSS and token artifact exports resolve correctly.
 */
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const pkgPath = resolve(root, "packages", "ui", "package.json");
const pkg = JSON.parse(require("node:fs").readFileSync(pkgPath, "utf8"));

const requiredExports = [
  "./tailwind-preset.css",
  "./tokens.generated.css",
  "./skin-tokens.js",
];

const errors = [];

for (const exp of requiredExports) {
  const target = pkg.exports?.[exp];
  if (!target) {
    errors.push(`Missing export: ${exp}`);
    continue;
  }

  // Resolve the target path
  let resolvedPath;
  if (typeof target === "string") {
    resolvedPath = resolve(root, "packages", "ui", target);
  } else if (target.import) {
    resolvedPath = resolve(root, "packages", "ui", target.import);
  } else if (target.default) {
    resolvedPath = resolve(root, "packages", "ui", target.default);
  } else {
    errors.push(`Export ${exp} has no resolvable target`);
    continue;
  }

  // Check if file exists
  if (!require("node:fs").existsSync(resolvedPath)) {
    errors.push(`Export ${exp} -> ${resolvedPath} does not exist`);
  } else {
    console.log(`  ✓ ${exp} -> ${target.import || target.default || target}`);
  }
}

if (errors.length > 0) {
  console.error("\nExport contract FAILED:");
  for (const err of errors) console.error(`  ✗ ${err}`);
  process.exit(1);
}

console.log("\nExport contract PASSED: all required exports resolve");
process.exit(0);