/**
 * T29 - UG-029 Figma sync experiment tests.
 * Verify: bun test tests/figma/roundtrip.test.ts
 */

import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import {
  APPROVAL_TOKEN,
  FigmaSyncReviewError,
  assertReviewable,
  diffTokens,
  figmaVariablesToTokens,
  mergeFigmaVariablesToCode,
  renderDiffHtml,
  roundtripTokens,
  tokensToFigmaVariables,
} from "../../packages/figma-sync/src/roundtrip.ts";

const fixture = JSON.parse(
  readFileSync(new URL("../../design/tokens/figma-fixture.json", import.meta.url), "utf8"),
) as {
  readonly skinId: string;
  readonly label: string;
  readonly tokens: Readonly<Record<string, string>>;
  readonly driftTokens: Readonly<Record<string, string>>;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

describe("T29 - UG-029 Figma sync experiment", () => {
  it("completes one skin code to Figma to code roundtrip", () => {
    const result = roundtripTokens(fixture.skinId, fixture.tokens);
    expect(result.skinId).toBe("moonwitness-ink");
    expect(result.clean).toBe(true);
    expect(result.sourceHash).toBe(result.restoredHash);
    expect(result.restored).toEqual(fixture.tokens);
  });

  it("emits deterministic Figma Variables payload", () => {
    const first = tokensToFigmaVariables(fixture.tokens);
    const second = tokensToFigmaVariables(fixture.tokens);
    expect(first).toEqual(second);
    expect(first.variables.length).toBe(Object.keys(fixture.tokens).length);
    expect(first.variables.every((variable) => variable.remote === false)).toBe(true);
  });

  it("generates diff HTML for review", () => {
    const result = roundtripTokens(fixture.skinId, fixture.tokens);
    expect(result.html).toContain("<!doctype html>");
    expect(result.html).toContain("PASS - no drift");
    expect(result.html).toContain(escapeHtml(fixture.skinId));
  });

  it("rejects drift through the manual review gate", () => {
    const drifted = { ...fixture.tokens, ...fixture.driftTokens };
    const result = roundtripTokens(fixture.skinId, drifted);
    expect(result.clean).toBe(true); // roundtrip itself is lossless

    const incoming = tokensToFigmaVariables(fixture.tokens);
    const diff = diffTokens(drifted, figmaVariablesToTokens(incoming));
    expect(diff.changed).toEqual(["--mw-color-accent"]);
    expect(() =>
      assertReviewable({
        ...result,
        clean: false,
        diff,
      }),
    ).toThrow(FigmaSyncReviewError);
  });

  it("never auto-merges Figma variables without explicit approval", () => {
    const collection = tokensToFigmaVariables(fixture.tokens);
    expect(() => mergeFigmaVariablesToCode(collection, "")).toThrow(FigmaSyncReviewError);
    expect(() => mergeFigmaVariablesToCode(collection, "auto")).toThrow(FigmaSyncReviewError);
    expect(mergeFigmaVariablesToCode(collection, APPROVAL_TOKEN)).toEqual(fixture.tokens);
  });
});
