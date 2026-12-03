import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { validateSvg } from "../scripts/validate.mjs";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const packPath = resolve(packageRoot, "doodlebook-pack.json");
const doodlebookDir = resolve(
  packageRoot,
  "illustrations",
  "doodlebook",
);

const expectedIds = [
  "doodlebook-logo-mark",
  "crayon-mascot-cyan",
  "crayon-mascot-yellow",
  "crayon-mascot-magenta",
  "crayon-mascot-green",
  "crayon-mascot-purple",
  "crayon-mascot-king",
  "teacher-desk-mascot",
  "star-stamp-verified",
  "sticker-ready-to-color",
  "sticker-on-the-easel",
  "sticker-needs-help",
  "empty-classroom",
  "empty-star-wall",
];

const pack = JSON.parse(await readFile(packPath, "utf8"));

function assertSafeRelativePath(relativePath) {
  assert.equal(
    isSafeRelativePath(relativePath),
    true,
    `${relativePath} must be a safe relative path inside packages/assets`,
  );
}

function isSafeRelativePath(relativePath) {
  return (
    typeof relativePath === "string" &&
    relativePath.length > 0 &&
    !relativePath.startsWith("/") &&
    !relativePath.includes("\\") &&
    !relativePath.split("/").includes("..")
  );
}

test("doodlebook pack lists exactly the 14 expected assets", () => {
  assert.equal(pack.pack, "doodlebook-pack");
  assert.ok(Array.isArray(pack.items));
  assert.equal(pack.items.length, 14);
  assert.deepEqual(
    pack.items.map((item) => item.id),
    expectedIds,
  );
  assert.equal(
    new Set(pack.items.map((item) => item.id)).size,
    pack.items.length,
  );
  assert.equal(
    new Set(pack.items.map((item) => item.path)).size,
    pack.items.length,
  );
  for (const item of pack.items) {
    assertSafeRelativePath(item.path);
    assert.equal(item.path.startsWith("illustrations/doodlebook/"), true);
    assert.equal(item.path.endsWith(".svg"), true);
    assert.equal(typeof item.category, "string");
    assert.ok(item.category.length > 0);
    assert.equal(typeof item.alt, "string");
    assert.ok(item.alt.length > 0);
    assert.ok(Array.isArray(item.tags));
    assert.ok(item.tags.length > 0);
    assert.ok(item.tags.every((tag) => typeof tag === "string"));
  }
});

test("every doodlebook pack item exists and matches a real SVG file", async () => {
  for (const item of pack.items) {
    const path = resolve(packageRoot, item.path.split("/").join(sep));
    const file = await stat(path);
    assert.equal(file.isFile(), true, `${item.path} exists`);
    const source = await readFile(path, "utf8");
    const parsed = validateSvg(source, item.path);
    assert.equal(parsed.viewBox, "0 0 256 256");
    assert.equal(parsed.width, "256");
    assert.equal(parsed.height, "256");
    assert.equal(parsed.ids.size, 0);
    assert.equal(/<tspan\b/iu.test(source), false);
    assert.equal(/<script\b/iu.test(source), false);
    assert.equal(/\bon[a-z]+\s*=/iu.test(source), false);
    assert.equal(/<(?!\/?(?:svg|title|desc|path|rect|circle|ellipse|line|polyline|polygon|g|text|defs|pattern|linearGradient|radialGradient|stop|mask|clipPath|use)\b)/u.test(source), false);
  }
});

test("doodlebook directory contains no SVG outside the pack", async () => {
  const { readdir } = await import("node:fs/promises");
  const entries = await readdir(doodlebookDir, { withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .sort();
  assert.deepEqual(
    files,
    pack.items.map((item) => item.path.split("/").at(-1)).sort(),
  );
});

test("package publishes the doodlebook pack and its illustrations", async () => {
  const packageJson = JSON.parse(
    await readFile(resolve(packageRoot, "package.json"), "utf8"),
  );
  assert.equal(
    packageJson.exports["./doodlebook-pack.json"],
    "./doodlebook-pack.json",
  );
  assert.equal(
    packageJson.exports["./illustrations/doodlebook/*"],
    "./illustrations/doodlebook/*",
  );
  assert.equal(
    packageJson.exports["./illustrations/*"],
    "./illustrations/*",
  );
  assert.ok(packageJson.files.includes("doodlebook-pack.json"));
  assert.ok(packageJson.files.includes("illustrations"));
});
