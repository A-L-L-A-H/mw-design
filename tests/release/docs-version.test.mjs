import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const doc = readFileSync("docs/PACKAGE_COMPATIBILITY.md", "utf8");
const root = JSON.parse(readFileSync("package.json", "utf8"));

describe("PACKAGE_COMPATIBILITY.md", () => {
  test("documents the current manifest version, not rc placeholders", () => {
    expect(doc).toContain(root.version);
    expect(doc).not.toContain("1.0.0-rc.1");
    expect(doc).not.toContain("7.1.4");
  });
});
