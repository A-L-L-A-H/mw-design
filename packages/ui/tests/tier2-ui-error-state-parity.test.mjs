import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/components/error-state.tsx", import.meta.url), "utf8");

test("ErrorState exposes the board action and accessibility props", () => {
  for (const property of ["role", "stateSlug", "retrying", "primaryAction"]) {
    assert.match(source, new RegExp(`\\b${property}\\??:`));
  }
  assert.match(source, /role=\{role\}/);
  assert.match(source, /\{primaryAction\}/);
});
