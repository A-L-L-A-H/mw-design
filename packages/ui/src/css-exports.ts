/**
 * CSS export utilities for @moonwitness/ui.
 *
 * Provides CSS-first token artifacts generated at build time.
 * These exports are pure CSS/JSON — no React runtime required.
 * Consumers can import via:
 *   - @moonwitness/ui/styles.css (legacy, includes all tokens)
 *   - @moonwitness/ui/styles/tokens.css (source tokens.css)
 *   - @moonwitness/ui/tokens.generated.css (generated core + skin CSS)
 *   - @moonwitness/ui/tailwind-preset.css (Tailwind v4 @theme)
 *   - @moonwitness/ui/skin-tokens.js (skin token JS module)
 */

import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const uiRoot = resolve(fileURLToPath(new URL(".", import.meta.url)), "..");
const distDir = join(uiRoot, "dist");
const srcStylesDir = join(uiRoot, "src", "styles");

/**
 * Read a generated CSS artifact from dist/ or fall back to source.
 */
function readCssArtifact(filename: string, fallbackPath?: string): string {
  const distPath = join(distDir, filename);
  try {
    return readFileSync(distPath, "utf8");
  } catch {
    if (fallbackPath) {
      return readFileSync(fallbackPath, "utf8");
    }
    throw new Error(`CSS artifact not found: ${filename}. Run build first.`);
  }
}

/**
 * Core design tokens as CSS custom properties (:root + .dark).
 * Generated at build time from the token exporter.
 */
export const coreTokensCss = readCssArtifact(
  "tokens.generated.css",
  join(srcStylesDir, "tokens.css")
);

/**
 * All skin overrides as [data-skin] and [data-skin].dark CSS blocks.
 * Generated at build time from the token exporter.
 */
export const skinOverridesCss = readCssArtifact("tokens.generated.css");

/**
 * Complete token CSS bundle (core + skins).
 * This is the same as tokens.generated.css which includes both.
 */
export const completeTokensCss = readCssArtifact(
  "tokens.generated.css",
  join(srcStylesDir, "tokens.css")
);

/**
 * Tailwind v4 @theme preset using CSS variable references.
 * Generated at build time.
 */
export const tailwindPresetCss = readCssArtifact(
  "tailwind-preset.css",
  join(srcStylesDir, "tokens.css")
);

/**
 * Read W3C Design Tokens JSON bundle.
 */
export function readW3cTokens(): object {
  const path = join(distDir, "tokens.w3c.json");
  return JSON.parse(readFileSync(path, "utf8"));
}

/**
 * Read full design token bundle JSON.
 */
export function readTokenBundle(): object {
  const path = join(distDir, "tokens.bundle.json");
  return JSON.parse(readFileSync(path, "utf8"));
}

/**
 * All documented CSS export entry points for consumers.
 * These paths are available in package.json exports.
 */
export const CSS_EXPORT_PATHS = {
  /** Full design tokens including all skins — primary CSS entry */
  tokens: "./tokens.generated.css",
  /** Tailwind v4 @theme preset */
  tailwind: "./tailwind-preset.css",
  /** Skin token overrides (included in tokens.generated.css) */
  skins: "./tokens.generated.css",
  /** Source tokens.css (framework-agnostic, no skin overrides) */
  source: "./src/styles/tokens.css",
  /** W3C Design Tokens JSON */
  w3c: "./dist/tokens.w3c.json",
  /** Full design token bundle JSON */
  bundle: "./dist/tokens.bundle.json",
  /** Skin tokens JS module (for runtime skin switching) */
  skinTokens: "./skin-tokens.js",
} as const;

/**
 * Type for the CSS export paths.
 */
export type CssExportPaths = typeof CSS_EXPORT_PATHS;

/**
 * Verify that all CSS artifacts exist and are readable.
 * Useful for CI/build verification.
 */
export function verifyCssArtifacts(): { ok: boolean; missing: string[] } {
  const required = [
    "tokens.generated.css",
    "tailwind-preset.css",
    "tokens.w3c.json",
    "tokens.bundle.json",
  ];

  const missing: string[] = [];
  for (const file of required) {
    try {
      readFileSync(join(distDir, file), "utf8");
    } catch {
      missing.push(file);
    }
  }

  return { ok: missing.length === 0, missing };
}

/**
 * Get the import path for a CSS artifact.
 * Use this to document consumer import paths.
 */
export function getImportPath(artifact: keyof CssExportPaths): string {
  return CSS_EXPORT_PATHS[artifact];
}