import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(ts|tsx)$/u.test(entry.name)) out.push(full);
  }
  return out;
}

function bareSpecifiers(source) {
  const specs = new Set();
  // Only real static imports count: from "x" / import "x". Dynamic strings,
  // template literals and function arguments are not module specifiers.
  const patterns = [/(?:\bfrom\s*|\bimport\s*)(['"])([^'"\n]+)\1/g, /^\s*import\s+(['"])([^'"\n]+)\1/gm];
  for (const re of patterns) {
    for (const match of source.matchAll(re)) {
      const spec = match[2];
      if (spec.startsWith(".") || spec.startsWith("node:") || spec.startsWith("$") || spec.includes("${")) continue;
      const name = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
      if (!name || !/^[A-Za-z@]/.test(name)) continue;
      specs.add(name);
    }
  }
  return specs;
}

test("every runtime import is declared as a dependency or peer", () => {
  const declared = new Set([
    ...Object.keys(pkg.dependencies ?? {}),
    ...Object.keys(pkg.peerDependencies ?? {}),
  ]);
  const undeclared = new Set();
  for (const file of walk(join(root, "src"))) {
    for (const spec of bareSpecifiers(readFileSync(file, "utf8"))) {
      if (!declared.has(spec)) undeclared.add(`${spec} (${file.replace(root, ".")})`);
    }
  }
  assert.deepEqual([...undeclared].sort(), []);
});

test("Radix and Sonner ship as dependencies, not consumer peers", () => {
  assert.equal(pkg.dependencies["radix-ui"], "1.8.1");
  assert.equal(pkg.dependencies.sonner, "2.0.8");
  assert.equal(pkg.peerDependencies["radix-ui"], undefined);
  assert.equal(pkg.peerDependencies.sonner, undefined);
  assert.equal(pkg.peerDependencies.cmdk, undefined, "cmdk is no longer imported");
});

test("React remains a required peer", () => {
  assert.equal(pkg.peerDependencies.react, ">=18");
  assert.equal(pkg.peerDependenciesMeta.react.optional, false);
  assert.equal(pkg.peerDependencies["react-dom"], ">=18");
  assert.equal(pkg.peerDependenciesMeta["react-dom"].optional, false);
});
