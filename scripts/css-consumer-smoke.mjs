#!/usr/bin/env node
/**
 * CSS Consumer Smoke Test
 *
 * Verifies that CSS-first token exports work without React runtime.
 * Tests:
 * 1. CSS import resolves (simulated Vite/Next import)
 * 2. Token JS export is typed
 * 3. Consumer does not require full src directory
 * 4. No React dependency in CSS entry points
 */

import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, "..");
const tokensDist = join(projectRoot, "packages/tokens/dist");
const uiDist = join(projectRoot, "packages/ui/dist");

console.log("🧪 CSS Consumer Smoke Test");
console.log("============================\n");

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✅ ${name}`);
    passed++;
  } catch (e) {
    console.log(`  ❌ ${name}: ${e instanceof Error ? e.message : String(e)}`);
    failed++;
  }
}

async function run() {
  // --- 1. Verify tokens package CSS exports exist ---
  test("tokens/dist/index.js exists", () => {
    assert.ok(existsSync(join(tokensDist, "index.js")), "Missing tokens/dist/index.js");
  });

  test("tokens/dist/css.js exists", () => {
    assert.ok(existsSync(join(tokensDist, "css.js")), "Missing tokens/dist/css.js");
  });

  test("tokens/dist/riot-palette.js exists", () => {
    assert.ok(existsSync(join(tokensDist, "riot-palette.js")), "Missing tokens/dist/riot-palette.js");
  });

  test("tokens/dist/index.d.ts exists (types)", () => {
    assert.ok(existsSync(join(tokensDist, "index.d.ts")), "Missing tokens/dist/index.d.ts");
  });

  test("tokens/dist/css.d.ts exists (types)", () => {
    assert.ok(existsSync(join(tokensDist, "css.d.ts")), "Missing tokens/dist/css.d.ts");
  });

  // --- 2. Verify CSS artifacts exist ---
  test("ui/dist/tokens.generated.css exists", () => {
    assert.ok(existsSync(join(uiDist, "tokens.generated.css")), "Missing ui/dist/tokens.generated.css");
  });

  test("ui/dist/tailwind-preset.css exists", () => {
    assert.ok(existsSync(join(uiDist, "tailwind-preset.css")), "Missing ui/dist/tailwind-preset.css");
  });

  test("ui/dist/tokens.w3c.json exists", () => {
    assert.ok(existsSync(join(uiDist, "tokens.w3c.json")), "Missing ui/dist/tokens.w3c.json");
  });

  test("ui/dist/tokens.bundle.json exists", () => {
    assert.ok(existsSync(join(uiDist, "tokens.bundle.json")), "Missing ui/dist/tokens.bundle.json");
  });

  // --- 3. Verify CSS content structure ---
  test("tokens.generated.css contains :root block", () => {
    const css = readFileSync(join(uiDist, "tokens.generated.css"), "utf8");
    assert.ok(css.includes(":root {"), "Missing :root block");
    assert.ok(css.includes(".dark {"), "Missing .dark block");
  });

  test("tokens.generated.css contains skin overrides", () => {
    const css = readFileSync(join(uiDist, "tokens.generated.css"), "utf8");
    assert.ok(css.includes("[data-skin="), "Missing [data-skin] overrides");
  });

  test("tailwind-preset.css contains @theme block", () => {
    const css = readFileSync(join(uiDist, "tailwind-preset.css"), "utf8");
    assert.ok(css.includes("@theme {"), "Missing @theme block");
    assert.ok(css.includes("--color-"), "Missing color variables");
    assert.ok(css.includes("--space-") || css.includes("--spacing-"), "Missing spacing variables");
  });

  test("W3C JSON has required structure", () => {
    const json = JSON.parse(readFileSync(join(uiDist, "tokens.w3c.json"), "utf8"));
    assert.ok(json.color || json.spacing || json.typography, "Missing token categories");
    assert.ok(json.skins, "Missing skins object");
  });

  test("Bundle JSON has required structure", () => {
    const json = JSON.parse(readFileSync(join(uiDist, "tokens.bundle.json"), "utf8"));
    assert.ok(json.schemaVersion === "moonwitness-design-tokens/v1", "Wrong schema version");
    assert.ok(Array.isArray(json.skins), "Missing skins array");
    assert.ok(Array.isArray(json.tokens), "Missing tokens array");
    assert.ok(json.skinTokens, "Missing skinTokens object");
  });

  // --- 4. Verify no React in CSS entry points ---
  test("tokens/css.js has no React import", () => {
    const content = readFileSync(join(tokensDist, "css.js"), "utf8");
    // Check for actual React imports/usage, not just the word in comments
    assert.ok(!content.includes("from 'react'"), "css.js should not import React");
    assert.ok(!content.includes('from "react"'), "css.js should not import React");
    assert.ok(!content.includes("from 'react-dom'"), "css.js should not import React DOM");
    assert.ok(!content.includes('from "react-dom"'), "css.js should not import React DOM");
    assert.ok(!content.includes("React."), "css.js should not reference React");
  });

  test("tokens/index.js has no React import", () => {
    const content = readFileSync(join(tokensDist, "index.js"), "utf8");
    // Check for actual React imports/usage, not just the word in comments
    assert.ok(!content.includes("from 'react'"), "index.js should not import React");
    assert.ok(!content.includes('from "react"'), "index.js should not import React");
    assert.ok(!content.includes("from 'react-dom'"), "index.js should not import React DOM");
    assert.ok(!content.includes('from "react-dom"'), "index.js should not import React DOM");
    assert.ok(!content.includes("React."), "index.js should not reference React");
  });

  // --- 5. Simulate Vite-style CSS import ---
  test("Simulated Vite import: tokens CSS string loads", async () => {
    const cssModule = await import("../packages/tokens/dist/css.js");

    assert.ok(typeof cssModule.CORE_TOKENS_CSS === "string", "CORE_TOKENS_CSS should be string");
    assert.ok(cssModule.CORE_TOKENS_CSS.length > 1000, "CORE_TOKENS_CSS should be substantial");
    assert.ok(cssModule.CORE_TOKENS_CSS.includes(":root {"), "CORE_TOKENS_CSS should have :root");
    assert.ok(cssModule.CORE_TOKENS_CSS.includes(".dark {"), "CORE_TOKENS_CSS should have .dark");

    assert.ok(typeof cssModule.SKIN_OVERRIDES_CSS === "string", "SKIN_OVERRIDES_CSS should be string");
    assert.ok(cssModule.SKIN_OVERRIDES_CSS.includes("[data-skin="), "SKIN_OVERRIDES_CSS should have skins");

    assert.ok(typeof cssModule.COMPLETE_TOKENS_CSS === "string", "COMPLETE_TOKENS_CSS should be string");
    assert.ok(cssModule.COMPLETE_TOKENS_CSS.length > cssModule.CORE_TOKENS_CSS.length, "Complete should be larger");

    assert.ok(typeof cssModule.TAILWIND_PRESET_CSS === "string", "TAILWIND_PRESET_CSS should be string");
    assert.ok(cssModule.TAILWIND_PRESET_CSS.includes("@theme {"), "TAILWIND_PRESET_CSS should have @theme");
  });

  // --- 6. Simulated Next.js-style CSS import (via ui package) ---
  test("Simulated Next import: ui CSS artifacts readable", async () => {
    const uiCssModule = await import("../packages/ui/dist/css-exports.js");

    assert.ok(typeof uiCssModule.coreTokensCss === "string", "coreTokensCss should be string");
    assert.ok(uiCssModule.coreTokensCss.includes(":root {"), "coreTokensCss should have :root");

    assert.ok(typeof uiCssModule.tailwindPresetCss === "string", "tailwindPresetCss should be string");
    assert.ok(uiCssModule.tailwindPresetCss.includes("@theme {"), "tailwindPresetCss should have @theme");

    const w3c = uiCssModule.readW3cTokens();
    assert.ok(w3c && typeof w3c === "object", "W3C tokens should be object");

    const bundle = uiCssModule.readTokenBundle();
    assert.ok(bundle && typeof bundle === "object", "Bundle should be object");

    const verification = uiCssModule.verifyCssArtifacts();
    assert.ok(verification.ok, `All CSS artifacts present: ${verification.missing.join(", ")}`);
  });

  // --- 7. Token JS exports are typed (TypeScript types exist) ---
  test("TypeScript types export token types", () => {
    const types = readFileSync(join(tokensDist, "index.d.ts"), "utf8");
    assert.ok(types.includes("export"), "Should have exports");
    assert.ok(
      types.includes("DesignTokenEntry") || types.includes("DesignTokenBundle"),
      "Should export token types"
    );
  });

  test("CSS types export CSS-specific types", () => {
    const types = readFileSync(join(tokensDist, "css.d.ts"), "utf8");
    assert.ok(types.includes("export"), "Should have exports");
    assert.ok(
      types.includes("CORE_TOKENS_CSS") || types.includes("CssExportPaths"),
      "Should export CSS constants/types"
    );
  });

  // --- 8. Consumer does not require full src directory ---
  test("Published dist/ has no src/ directory", () => {
    const tokensSrcInDist = join(tokensDist, "src");
    const uiSrcInDist = join(uiDist, "src");
    assert.ok(!existsSync(tokensSrcInDist), "tokens/dist/src should not exist");
    assert.ok(!existsSync(uiSrcInDist), "ui/dist/src should not exist");
  });

  test("CSS exports work without ../../ui paths", () => {
    const cssContent = readFileSync(join(tokensDist, "css.js"), "utf8");
    // Should not have paths escaping the package
    assert.ok(!cssContent.includes("../ui"), "Should not reference ../ui");
    assert.ok(!cssContent.includes("../../"), "Should not have ../../ paths");
  });

  // --- 9. Package.json exports are correct ---
  test("tokens package.json exports css entry", () => {
    const pkg = JSON.parse(readFileSync(join(projectRoot, "packages/tokens/package.json"), "utf8"));
    assert.ok(pkg.exports["./css"], "Missing ./css export");
    assert.ok(pkg.exports["./css"].import?.endsWith(".js"), "CSS export should point to .js");
  });

  test("ui package.json exports CSS artifacts", () => {
    const pkg = JSON.parse(readFileSync(join(projectRoot, "packages/ui/package.json"), "utf8"));
    assert.ok(pkg.exports["./tokens.generated.css"], "Missing tokens.generated.css export");
    assert.ok(pkg.exports["./tailwind-preset.css"], "Missing tailwind-preset.css export");
    assert.ok(pkg.exports["./skin-tokens.js"], "Missing skin-tokens.js export");
  });

  // --- 10. Verify CSS import paths documented ---
  test("CSS_EXPORT_PATHS documented in tokens/css.js", async () => {
    const cssModule = await import("../packages/tokens/dist/css.js");
    assert.ok(cssModule.CSS_EXPORT_PATHS.core, "Should have core path");
    assert.ok(cssModule.CSS_EXPORT_PATHS.skins, "Should have skins path");
    assert.ok(cssModule.CSS_EXPORT_PATHS.complete, "Should have complete path");
    assert.ok(cssModule.CSS_EXPORT_PATHS.tailwind, "Should have tailwind path");
    assert.ok(cssModule.CSS_EXPORT_PATHS.w3c, "Should have w3c path");
    assert.ok(cssModule.CSS_EXPORT_PATHS.bundle, "Should have bundle path");
  });

  test("CSS_EXPORT_PATHS documented in ui/css-exports.js", async () => {
    const uiCssModule = await import("../packages/ui/dist/css-exports.js");
    assert.ok(uiCssModule.CSS_EXPORT_PATHS.tokens, "Should have tokens path");
    assert.ok(uiCssModule.CSS_EXPORT_PATHS.tailwind, "Should have tailwind path");
    assert.ok(uiCssModule.CSS_EXPORT_PATHS.source, "Should have source path");
    assert.ok(uiCssModule.CSS_EXPORT_PATHS.w3c, "Should have w3c path");
    assert.ok(uiCssModule.CSS_EXPORT_PATHS.bundle, "Should have bundle path");
    assert.ok(uiCssModule.CSS_EXPORT_PATHS.skinTokens, "Should have skinTokens path");
  });

  // --- 11. CSS Consumer checks for styles.css import order and overlay selectors ---
  test("styles.css import order is correct", () => {
    const stylesPath = join(projectRoot, "packages/ui/styles.css");
    assert.ok(existsSync(stylesPath), "styles.css exists");
    const content = readFileSync(stylesPath, "utf8");
    const tokensIdx = content.indexOf("./src/styles/tokens.css");
    const compIdx = content.indexOf("./src/styles/components.css");
    const visualIdx = content.indexOf("./src/styles/visual-universe.css");
    assert.ok(tokensIdx >= 0 && compIdx >= 0 && visualIdx >= 0, "All 3 imports present");
    assert.ok(tokensIdx < compIdx && compIdx < visualIdx, "Import order: tokens -> components -> visual-universe");
  });

  test("components.css contains required overlay selectors", () => {
    const compPath = join(projectRoot, "packages/ui/src/styles/components.css");
    assert.ok(existsSync(compPath), "components.css exists");
    const content = readFileSync(compPath, "utf8");
    const selectors = [
      ".mw-ui-jagged-svg",
      ".mw-ui-button-fx-ambient",
      ".mw-ui-button-fx-hover",
      ".mw-ui-button-fx-loading",
      ".mw-ui-button-fx",
      ".mw-ui-pixelfx-layer",
      ".mw-ui-jagged-frame-top",
    ];
    for (const sel of selectors) {
      assert.ok(content.includes(sel), `Contains selector ${sel}`);
    }
  });

  // Summary
  console.log("\n============================");
  console.log(`Results: ${passed} passed, ${failed} failed`);
  if (failed > 0) {
    process.exit(1);
  }
  console.log("🎉 All CSS consumer smoke tests passed!");
}

run().catch((e) => {
  console.error("Test runner failed:", e);
  process.exit(1);
});