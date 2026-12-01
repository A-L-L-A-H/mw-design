import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test, expect } from "vitest";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const catalogSrcDir = path.resolve(__dirname, "../src");

test("ComicLab uses public @moonwitness/ui comic exports and exposes ComicLab", () => {
  const comicLabPath = path.join(catalogSrcDir, "ComicLab.tsx");
  expect(fs.existsSync(comicLabPath)).toBe(true);

  const source = fs.readFileSync(comicLabPath, "utf8");
  expect(source).toMatch(/@moonwitness\/ui\/components\/comic-theater/);
  expect(source).toMatch(/@moonwitness\/ui\/components\/epistemic-branch-panel/);
  expect(source).toMatch(/export function ComicLab\(/);
});
