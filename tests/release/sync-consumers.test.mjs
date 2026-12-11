import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";

describe("sync-consumers semver handling", () => {
  test("self-test covers exact, caret, tilde, compound, and union ranges", () => {
    const result = spawnSync(
      process.execPath,
      ["scripts/sync-consumers.mjs", "--self-test"],
      { encoding: "utf8" },
    );
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("self-test: ok");
  });
});
