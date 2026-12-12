// packages/tokens/tests/token-surface-parity.test.ts
import { describe, it, expect } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url));

import {
  CORE_TOKENS_CSS,
  SKIN_OVERRIDES_CSS,
  TAILWIND_PRESET_CSS,
  CORE_DESIGN_TOKENS,
  BUILTIN_SKINS,
  DEFAULT_SKIN_ID,
} from "../src/css.js";

const uiTokensCss = readFileSync(
  resolve(HERE, "../../ui/src/styles/tokens.css"),
  "utf8",
);

describe("Token surface parity", () => {
  it("tokens.css :root contains crimson tokens", () => {
    expect(uiTokensCss).toContain("--mw-brand-crimson:");
    expect(uiTokensCss).toContain("--mw-signal-crimson:");
  });

  it("CORE_TOKENS_CSS contains every CORE_DESIGN_TOKENS cssVariable in :root", () => {
    const rootBodies = [
      ...CORE_TOKENS_CSS.matchAll(/:root\s*\{([\s\S]*?)\}/gu),
    ].map((match) => match[1]);
    expect(rootBodies.length).toBeGreaterThan(0);
    for (const entry of CORE_DESIGN_TOKENS) {
      expect(
        rootBodies.some((body) => body.includes(`${entry.cssVariable}:`)),
      ).toBe(true);
    }
  });

  it("CORE_TOKENS_CSS and TAILWIND_PRESET_CSS contain brand-crimson & signal-crimson", () => {
    expect(CORE_TOKENS_CSS).toContain("--mw-brand-crimson:");
    expect(CORE_TOKENS_CSS).toContain("--mw-signal-crimson:");
    expect(TAILWIND_PRESET_CSS).toContain("--color-mw-brand-crimson: var(--mw-brand-crimson);");
    expect(TAILWIND_PRESET_CSS).toContain("--color-mw-signal-crimson: var(--mw-signal-crimson);");
  });

  it("SKIN_OVERRIDES_CSS includes every non-default skin", () => {
    const nonDefault = BUILTIN_SKINS.filter((s) => s.id !== DEFAULT_SKIN_ID);
    for (const skin of nonDefault) {
      const re = new RegExp(`\\[data-skin=["']${skin.id}["']\\]`);
      expect(SKIN_OVERRIDES_CSS).toMatch(re);
    }
    const ids = new Set(
      [...SKIN_OVERRIDES_CSS.matchAll(/\[data-skin=["']([^"']+)["']\]/gu)].map(
        (m) => m[1],
      ),
    );
    expect(ids.size).toBe(nonDefault.length);
  });

  it("TAILWIND_PRESET_CSS references every core token via var(--mw-<name>)", () => {
    for (const entry of CORE_DESIGN_TOKENS) {
      expect(TAILWIND_PRESET_CSS).toContain(`var(--mw-${entry.name})`);
    }
  });
});
