/**
 * MCP Contract Tests - T25
 * Tests all 8 read-only MCP tools with deterministic fixtures.
 */

import { describe, it, expect, beforeAll } from "bun:test";
import {
  skinResolve,
  dnaResolve,
  skinCatalog,
  dnaCatalog,
  componentDna,
  tokenPurity,
  skinValidate,
  dnaValidate,
  dispatchTool,
  TOOLS,
} from "../../packages/mcp/src/tools.js";
import {
  ErrorCode,
  type McpResponse,
  createTokenBudget,
} from "../../packages/mcp/src/envelope.js";
import {
  validateSkinSpec,
  createBuiltinSkinSpecs,
} from "../../packages/skin-spec/src/index.js";
import {
  validateDnaSpec,
  createBuiltinDnaSpecs,
} from "../../packages/dna-runtime/src/index.js";
import {
  validateComponentDna,
  createAdditionalCanonicalComponentDna,
} from "../../packages/component-dna/src/index.js";

describe("MCP Contract v1 - T25", () => {
  // ============================================================================
  // Helpers
  // ============================================================================

  function expectSuccess<T>(response: McpResponse<T>): T {
    expect(response.ok).toBe(true);
    expect(response.error).toBeUndefined();
    expect(response.data).toBeDefined();
    expect(response.tokenBudget).toBeDefined();
    expect(response.tokenBudget.used).toBeGreaterThan(0);
    expect(response.tokenBudget.limit).toBeGreaterThan(0);
    expect(response.tokenBudget.remaining).toBeGreaterThanOrEqual(0);
    expect(response.timestamp).toBeDefined();
    expect(response.protocolVersion).toBe("1");
    return response.data!;
  }

  function expectError(
    response: McpResponse<unknown>,
    code: ErrorCode,
    path?: string,
  ) {
    expect(response.ok).toBe(false);
    expect(response.data).toBeUndefined();
    expect(response.error).toBeDefined();
    expect(response.error!.code).toBe(code);
    if (path) {
      expect(response.error!.path).toBe(path);
    }
    expect(response.tokenBudget).toBeDefined();
    expect(response.timestamp).toBeDefined();
    expect(response.protocolVersion).toBe("1");
  }

  // ============================================================================
  // skin.resolve
  // ============================================================================

  describe("skin.resolve", () => {
    it("resolves a valid skin ID deterministically", async () => {
      const response = await skinResolve({ skinId: "moonwitness-riot" });
      const data = expectSuccess(response);

      expect(data.skinId).toBe("moonwitness-riot");
      expect(data.metadata.label).toBe("Moonwitness Riot");
      expect(data.metadata.modes).toEqual(["light", "dark"]);
      expect(data.metadata.densities).toEqual(["comfortable", "compact"]);
      expect(data.metadata.defaultMode).toBe("dark");
      expect(data.metadata.defaultDensity).toBe("comfortable");
      expect(data.metadata.swatch).toEqual({
        background: "#09090b",
        surface: "#121216",
        foreground: "#f5efdf",
        accent: "#ff2e88",
      });
    });

    it("returns same output for repeated calls (deterministic)", async () => {
      const r1 = await skinResolve({ skinId: "moonwitness-ink" });
      const r2 = await skinResolve({ skinId: "moonwitness-ink" });
      expect(r1.data).toEqual(r2.data);
    });

    it("accepts mode and density overrides", async () => {
      const response = await skinResolve({
        skinId: "moonwitness-ink",
        mode: "dark",
        density: "compact",
      });
      const data = expectSuccess(response);
      expect(data.metadata.defaultMode).toBe("light"); // metadata reflects spec defaults
    });

    it("rejects invalid skin ID with NOT_FOUND", async () => {
      const response = await skinResolve({ skinId: "nonexistent-skin" });
      expectError(response, ErrorCode.NOT_FOUND, "skinId");
    });

    it("rejects missing skinId with VALIDATION_ERROR", async () => {
      const response = await skinResolve({ skinId: "" as any });
      expectError(response, ErrorCode.VALIDATION_ERROR, "skinId");
    });

    it("rejects invalid mode with VALIDATION_ERROR", async () => {
      const response = await skinResolve({ skinId: "moonwitness-ink", mode: "invalid" as any });
      expectError(response, ErrorCode.VALIDATION_ERROR, "mode");
    });

    it("rejects invalid density with VALIDATION_ERROR", async () => {
      const response = await skinResolve({ skinId: "moonwitness-ink", density: "invalid" as any });
      expectError(response, ErrorCode.VALIDATION_ERROR, "density");
    });

    it("includes tokenBudget in response", async () => {
      const response = await skinResolve({ skinId: "moonwitness-riot" });
      expect(response.tokenBudget).toBeDefined();
      expect(response.tokenBudget.used).toBeGreaterThan(0);
    });
  });

  // ============================================================================
  // dna.resolve
  // ============================================================================

  describe("dna.resolve", () => {
    it("resolves a valid DNA preset deterministically", async () => {
      const response = await dnaResolve({
        dnaId: "signal-riot-zine",
        skinId: "moonwitness-riot",
        mode: "dark",
        density: "comfortable",
      });
      const data = expectSuccess(response);

      expect(data.cssVariables).toBeDefined();
      expect(data.jsConfig).toBeDefined();
      expect(data.jsConfig.motion.profile).toBe("expressive");
      expect(data.jsConfig.motion.skin).toBe("moonwitness-riot");
      expect(data.jsConfig.motion.mode).toBe("dark");
      expect(data.jsConfig.motion.density).toBe("comfortable");
      expect(data.jsConfig.motion.dnaId).toBe("signal-riot-zine");
      expect(data.metadata.contentHash).toBeDefined();
      expect(data.metadata.dnaId).toBe("signal-riot-zine");
      expect(data.metadata.skinId).toBe("moonwitness-riot");
    });

    it("returns same output for repeated calls (deterministic)", async () => {
      const r1 = await dnaResolve({
        dnaId: "shonen-anime",
        skinId: "moonwitness-ink",
        mode: "light",
        density: "comfortable",
      });
      const r2 = await dnaResolve({
        dnaId: "shonen-anime",
        skinId: "moonwitness-ink",
        mode: "light",
        density: "comfortable",
      });
      expect(r1.data).toEqual(r2.data);
    });

    it("respects reducedMotion flag", async () => {
      const response = await dnaResolve({
        dnaId: "signal-riot-zine",
        skinId: "moonwitness-riot",
        mode: "dark",
        density: "comfortable",
        reducedMotion: true,
      });
      const data = expectSuccess(response);
      expect(data.jsConfig.motion.profile).toBe("off");
    });

    it("rejects invalid DNA ID with NOT_FOUND", async () => {
      const response = await dnaResolve({
        dnaId: "nonexistent-dna",
        skinId: "moonwitness-riot",
        mode: "dark",
        density: "comfortable",
      });
      expectError(response, ErrorCode.NOT_FOUND, "dnaId");
    });

    it("rejects mismatched skin with VALIDATION_ERROR", async () => {
      const response = await dnaResolve({
        dnaId: "signal-riot-zine",
        skinId: "moonwitness-ink", // wrong skin
        mode: "dark",
        density: "comfortable",
      });
      expectError(response, ErrorCode.VALIDATION_ERROR, "skinId");
    });

    it("rejects mismatched mode with VALIDATION_ERROR", async () => {
      const response = await dnaResolve({
        dnaId: "signal-riot-zine",
        skinId: "moonwitness-riot",
        mode: "light", // wrong mode
        density: "comfortable",
      });
      expectError(response, ErrorCode.VALIDATION_ERROR, "mode");
    });

    it("rejects mismatched density with VALIDATION_ERROR", async () => {
      const response = await dnaResolve({
        dnaId: "signal-riot-zine",
        skinId: "moonwitness-riot",
        mode: "dark",
        density: "compact", // wrong density
      });
      expectError(response, ErrorCode.VALIDATION_ERROR, "density");
    });

    it("rejects missing required fields with VALIDATION_ERROR", async () => {
      const response = await dnaResolve({
        dnaId: "signal-riot-zine",
        skinId: "moonwitness-riot",
        mode: "dark",
        // missing density
      } as any);
      expectError(response, ErrorCode.VALIDATION_ERROR);
    });

    it("includes tokenBudget in response", async () => {
      const response = await dnaResolve({
        dnaId: "signal-riot-zine",
        skinId: "moonwitness-riot",
        mode: "dark",
        density: "comfortable",
      });
      expect(response.tokenBudget).toBeDefined();
    });
  });

  // ============================================================================
  // skin.catalog
  // ============================================================================

  describe("skin.catalog", () => {
    it("returns all 9 built-in skins", async () => {
      const response = await skinCatalog();
      const data = expectSuccess(response);

      expect(data.skins).toHaveLength(9);
      const ids = data.skins.map((s) => s.id).sort();
      expect(ids).toEqual([
        "arcade-neon",
        "cartoon-pop",
        "clean-motion",
        "cozy-rpg",
        "doodlebook",
        "moonwitness-compact",
        "moonwitness-high-contrast",
        "moonwitness-ink",
        "moonwitness-riot",
      ]);
    });

    it("returns deterministic output", async () => {
      const r1 = await skinCatalog();
      const r2 = await skinCatalog();
      expect(r1.data).toEqual(r2.data);
    });

    it("includes reviewState for each skin", async () => {
      const response = await skinCatalog();
      const data = expectSuccess(response);
      for (const skin of data.skins) {
        expect(skin.reviewState).toBe("approved");
      }
    });

    it("includes tokenBudget in response", async () => {
      const response = await skinCatalog();
      expect(response.tokenBudget).toBeDefined();
    });
  });

  // ============================================================================
  // dna.catalog
  // ============================================================================

  describe("dna.catalog", () => {
    it("returns all 7 DNA presets", async () => {
      const response = await dnaCatalog();
      const data = expectSuccess(response);

      expect(data.dnaPresets).toHaveLength(7);
      const ids = data.dnaPresets.map((d) => d.id).sort();
      expect(ids).toEqual([
        "arcade-fighter",
        "avatar-tactile-bench",
        "cozy-jrpg",
        "doodlebook-funky-grunge",
        "saturday-cartoon",
        "shonen-anime",
        "signal-riot-zine",
      ]);
    });

    it("returns deterministic output", async () => {
      const r1 = await dnaCatalog();
      const r2 = await dnaCatalog();
      expect(r1.data).toEqual(r2.data);
    });

    it("includes required fields for each preset", async () => {
      const response = await dnaCatalog();
      const data = expectSuccess(response);
      for (const preset of data.dnaPresets) {
        expect(preset.id).toBeDefined();
        expect(preset.label).toBeDefined();
        expect(preset.description).toBeDefined();
        expect(preset.badge).toBeDefined();
        expect(preset.requires).toBeDefined();
        expect(preset.motionProfile).toBeDefined();
      }
    });

    it("includes tokenBudget in response", async () => {
      const response = await dnaCatalog();
      expect(response.tokenBudget).toBeDefined();
    });
  });

  // ============================================================================
  // component.dna
  // ============================================================================

  describe("component.dna", () => {
    it("returns component DNA for canonical components", async () => {
      // Note: "button" is excluded from AdditionalCanonicalComponentId, so we test the other 9
      for (const componentId of [
        "card",
        "input",
        "select",
        "checkbox",
        "switch",
        "dialog",
        "tabs",
        "table",
        "toast",
      ]) {
        const response = await componentDna({ componentId });
        const data = expectSuccess(response);

        expect(data.dna.id).toBe(componentId);
        expect(data.dna.version).toBe(1);
        expect(data.dna.label).toBeDefined();
        expect(data.dna.category).toBeDefined();
        expect(data.dna.slots).toBeDefined();
        expect(data.dna.slots.root).toBeDefined();
        expect(data.dna.slots.root.required).toBe(true);
        expect(data.dna.states.length).toBeGreaterThan(0);
        expect(data.dna.tokens).toBeDefined();
        expect(data.dna.a11y).toBeDefined();
        expect(data.dna.generator).toBeDefined();
      }
    });

    it("returns deterministic output", async () => {
      const r1 = await componentDna({ componentId: "card" });
      const r2 = await componentDna({ componentId: "card" });
      expect(r1.data).toEqual(r2.data);
    });

    it("rejects unknown component with NOT_FOUND", async () => {
      const response = await componentDna({ componentId: "unknown-component" });
      expectError(response, ErrorCode.NOT_FOUND, "componentId");
    });

    it("rejects missing componentId with VALIDATION_ERROR", async () => {
      const response = await componentDna({ componentId: "" as any });
      expectError(response, ErrorCode.VALIDATION_ERROR, "componentId");
    });

    it("includes tokenBudget in response", async () => {
      const response = await componentDna({ componentId: "card" });
      expect(response.tokenBudget).toBeDefined();
    });
  });

  // ============================================================================
  // token.purity
  // ============================================================================

  describe("token.purity", () => {
    it("checks token purity for valid content", async () => {
      const validCss = `
        :root {
          --mw-background: var(--mw-paper);
          --mw-foreground: var(--mw-ink);
          --mw-primary: var(--mw-yellow);
        }
        .dark {
          --mw-background: var(--mw-night);
          --mw-foreground: var(--mw-paper-cream);
        }
      `;
      const response = await tokenPurity({ content: validCss });
      const data = expectSuccess(response);

      expect(data.ok).toBe(true);
      expect(data.report.totalTokens).toBeGreaterThan(0);
      expect(data.report.allowedTokens).toBeGreaterThan(0);
      expect(data.report.disallowedTokens).toEqual([]);
    });

    it("detects disallowed tokens (raw hex colors)", async () => {
      const invalidCss = `
        :root {
          --mw-background: var(--mw-paper);
          color: #f3efe4;
          --mw-primary: var(--mw-yellow);
        }
      `;
      const response = await tokenPurity({ content: invalidCss });
      const data = expectSuccess(response);

      expect(data.ok).toBe(false);
      expect(data.report.disallowedTokens.length).toBeGreaterThan(0);
      // Should detect the raw hex color #f3efe4
      const hexToken = data.report.disallowedTokens.find(t => t.token.startsWith("#"));
      expect(hexToken).toBeDefined();
    });

    it("returns deterministic output", async () => {
      const css = ":root { --mw-background: #f3efe4; }";
      const r1 = await tokenPurity({ content: css });
      const r2 = await tokenPurity({ content: css });
      expect(r1.data).toEqual(r2.data);
    });

    it("rejects missing file and content with VALIDATION_ERROR", async () => {
      const response = await tokenPurity({} as any);
      expectError(response, ErrorCode.VALIDATION_ERROR, "input");
    });

    it("includes tokenBudget in response", async () => {
      const response = await tokenPurity({ content: ":root { --mw-bg: red; }" });
      expect(response.tokenBudget).toBeDefined();
    });
  });

  // ============================================================================
  // skin.validate
  // ============================================================================

  describe("skin.validate", () => {
    it("validates a correct SkinSpec v2", async () => {
      const specs = createBuiltinSkinSpecs();
      const validSpec = specs[0];
      const response = await skinValidate({ skinSpec: validSpec });
      const data = expectSuccess(response);

      expect(data.validation.ok).toBe(true);
      expect(data.validation.issues).toEqual([]);
    });

    it("returns deterministic validation result", async () => {
      const specs = createBuiltinSkinSpecs();
      const r1 = await skinValidate({ skinSpec: specs[0] });
      const r2 = await skinValidate({ skinSpec: specs[0] });
      expect(r1.data).toEqual(r2.data);
    });

    it("detects missing required fields", async () => {
      const response = await skinValidate({ skinSpec: { version: 2 } });
      const data = expectSuccess(response);

      expect(data.validation.ok).toBe(false);
      expect(data.validation.issues.length).toBeGreaterThan(0);
      expect(data.validation.issues.some((i) => i.code === "REQUIRED")).toBe(true);
    });

    it("detects invalid version", async () => {
      const specs = createBuiltinSkinSpecs();
      const invalidSpec = { ...specs[0], version: 999 };
      const response = await skinValidate({ skinSpec: invalidSpec });
      const data = expectSuccess(response);

      expect(data.validation.ok).toBe(false);
      expect(data.validation.issues.some((i) => i.code === "ENUM" && i.path === "version")).toBe(true);
    });

    it("detects invalid skin ID format", async () => {
      const specs = createBuiltinSkinSpecs();
      const invalidSpec = { ...specs[0], id: "Bad ID!" };
      const response = await skinValidate({ skinSpec: invalidSpec });
      const data = expectSuccess(response);

      expect(data.validation.ok).toBe(false);
      expect(data.validation.issues.some((i) => i.code === "SKIN_ID")).toBe(true);
    });

    it("rejects missing skinSpec with VALIDATION_ERROR", async () => {
      const response = await skinValidate({ skinSpec: undefined as any });
      expectError(response, ErrorCode.VALIDATION_ERROR, "skinSpec");
    });

    it("includes tokenBudget in response", async () => {
      const specs = createBuiltinSkinSpecs();
      const response = await skinValidate({ skinSpec: specs[0] });
      expect(response.tokenBudget).toBeDefined();
    });
  });

  // ============================================================================
  // dna.validate
  // ============================================================================

  describe("dna.validate", () => {
    it("validates a correct DNA v2 spec", async () => {
      const specs = createBuiltinDnaSpecs();
      const validSpec = specs[0];
      const response = await dnaValidate({ dnaSpec: validSpec });
      const data = expectSuccess(response);

      expect(data.validation.ok).toBe(true);
      expect(data.validation.issues).toEqual([]);
    });

    it("returns deterministic validation result", async () => {
      const specs = createBuiltinDnaSpecs();
      const r1 = await dnaValidate({ dnaSpec: specs[0] });
      const r2 = await dnaValidate({ dnaSpec: specs[0] });
      expect(r1.data).toEqual(r2.data);
    });

    it("detects missing required fields", async () => {
      const response = await dnaValidate({ dnaSpec: { version: 2 } });
      const data = expectSuccess(response);

      expect(data.validation.ok).toBe(false);
      expect(data.validation.issues.length).toBeGreaterThan(0);
    });

    it("detects invalid version", async () => {
      const specs = createBuiltinDnaSpecs();
      const invalidSpec = { ...specs[0], version: 999 };
      const response = await dnaValidate({ dnaSpec: invalidSpec });
      const data = expectSuccess(response);

      expect(data.validation.ok).toBe(false);
      expect(data.validation.issues.some((i) => i.code === "ENUM" && i.path === "version")).toBe(true);
    });

    it("detects invalid DNA ID format", async () => {
      const specs = createBuiltinDnaSpecs();
      const invalidSpec = { ...specs[0], id: "Bad ID!" };
      const response = await dnaValidate({ dnaSpec: invalidSpec });
      const data = expectSuccess(response);

      expect(data.validation.ok).toBe(false);
      expect(data.validation.issues.some((i) => i.code === "ID")).toBe(true);
    });

    it("rejects missing dnaSpec with VALIDATION_ERROR", async () => {
      const response = await dnaValidate({ dnaSpec: undefined as any });
      expectError(response, ErrorCode.VALIDATION_ERROR, "dnaSpec");
    });

    it("includes tokenBudget in response", async () => {
      const specs = createBuiltinDnaSpecs();
      const response = await dnaValidate({ dnaSpec: specs[0] });
      expect(response.tokenBudget).toBeDefined();
    });
  });

  // ============================================================================
  // Tool Registry & Dispatch
  // ============================================================================

  describe("Tool Registry", () => {
    it("exposes exactly 8 read-only tools", () => {
      const toolNames = Object.keys(TOOLS).sort();
      expect(toolNames).toEqual([
        "component.dna",
        "dna.catalog",
        "dna.resolve",
        "dna.validate",
        "skin.catalog",
        "skin.resolve",
        "skin.validate",
        "token.purity",
      ]);
    });

    it("has no write or publish tools", () => {
      const toolNames = Object.keys(TOOLS);
      for (const name of toolNames) {
        expect(name).not.toMatch(/^(write|publish|create|update|delete|set)/);
      }
    });

    it("each tool has inputSchema and outputSchema", () => {
      for (const tool of Object.values(TOOLS)) {
        expect(tool.inputSchema).toBeDefined();
        expect(tool.outputSchema).toBeDefined();
        expect(tool.handler).toBeDefined();
      }
    });

    it("dispatchTool routes to correct handler", async () => {
      const response = await dispatchTool("skin.catalog", {});
      expect(response.ok).toBe(true);
      expect(response.data?.skins).toHaveLength(9);
    });

    it("dispatchTool returns NOT_FOUND for unknown tool", async () => {
      const response = await dispatchTool("unknown.tool", {});
      expectError(response, ErrorCode.NOT_FOUND, "toolName");
    });
  });

  // ============================================================================
  // Error Codes Stability
  // ============================================================================

  describe("Error Code Stability", () => {
    it("uses stable ErrorCode enum values", () => {
      expect(ErrorCode.VALIDATION_ERROR).toBe("VALIDATION_ERROR");
      expect(ErrorCode.NOT_FOUND).toBe("NOT_FOUND");
      expect(ErrorCode.INTERNAL_ERROR).toBe("INTERNAL_ERROR");
      expect(ErrorCode.PERMISSION_DENIED).toBe("PERMISSION_DENIED");
      expect(ErrorCode.BUDGET_EXCEEDED).toBe("BUDGET_EXCEEDED");
    });

    it("all error responses use enum values", async () => {
      const responses = await Promise.all([
        skinResolve({ skinId: "" as any }),
        dnaResolve({ dnaId: "", skinId: "", mode: "light", density: "comfortable" } as any),
        componentDna({ componentId: "" as any }),
        tokenPurity({} as any),
        skinValidate({ skinSpec: undefined as any }),
        dnaValidate({ dnaSpec: undefined as any }),
      ]);

      for (const response of responses) {
        expect(response.ok).toBe(false);
        expect(Object.values(ErrorCode)).toContain(response.error!.code);
      }
    });
  });

  // ============================================================================
  // Token Budget Field
  // ============================================================================

  describe("Token Budget Field", () => {
    it("is present in all successful responses", async () => {
      const responses = await Promise.all([
        skinResolve({ skinId: "moonwitness-riot" }),
        dnaResolve({ dnaId: "signal-riot-zine", skinId: "moonwitness-riot", mode: "dark", density: "comfortable" }),
        skinCatalog(),
        dnaCatalog(),
        componentDna({ componentId: "card" }),
        tokenPurity({ content: ":root { --mw-bg: red; }" }),
        skinValidate({ skinSpec: createBuiltinSkinSpecs()[0] }),
        dnaValidate({ dnaSpec: createBuiltinDnaSpecs()[0] }),
      ]);

      for (const response of responses) {
        expect(response.ok).toBe(true);
        expect(response.tokenBudget).toBeDefined();
        expect(typeof response.tokenBudget.used).toBe("number");
        expect(typeof response.tokenBudget.limit).toBe("number");
        expect(typeof response.tokenBudget.remaining).toBe("number");
        expect(response.tokenBudget.used).toBeGreaterThan(0);
      }
    });

    it("is present in all error responses", async () => {
      const responses = await Promise.all([
        skinResolve({ skinId: "nonexistent" }),
        dnaResolve({ dnaId: "nonexistent", skinId: "moonwitness-riot", mode: "dark", density: "comfortable" }),
        componentDna({ componentId: "nonexistent" }),
        tokenPurity({} as any),
        skinValidate({ skinSpec: undefined as any }),
        dnaValidate({ dnaSpec: undefined as any }),
      ]);

      for (const response of responses) {
        expect(response.ok).toBe(false);
        expect(response.tokenBudget).toBeDefined();
        expect(typeof response.tokenBudget.used).toBe("number");
        expect(typeof response.tokenBudget.limit).toBe("number");
        expect(typeof response.tokenBudget.remaining).toBe("number");
      }
    });
  });
});