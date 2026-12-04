/**
 * Framework-agnostic entry point for the MoonWitness design tokens.
 *
 * This package owns no token values. The single source of truth is
 * `packages/ui` (`src/styles/tokens.css` and `src/token-exporter.ts`, checked
 * for parity at build time). `scripts/sync-token-sources.mjs` copies the
 * React-free token modules into `src/generated/` before every build, so this
 * package publishes as a self-contained tarball with no path escaping its
 * directory and no dependency on `@moonwitness/ui` (and therefore no React).
 */
export {
  BUILTIN_SKINS,
  BUILTIN_SKIN_TOKENS,
  CORE_DESIGN_TOKENS,
  DEFAULT_SKIN_ID,
  exportDesignTokenBundle,
  exportSkinTokensToW3cJson,
  exportSkinsToCssVariables,
  exportTailwindThemeExtend,
  exportTokensToCssVariables,
  exportTokensToW3cJson,
  getCssVariableRef,
  hasExternalCdnFontImport,
  parseTokensFromCss,
  verifyTokenParity,
  type BuiltinSkinId,
  type ColorMode,
  type DesignTokenBundle,
  type DesignTokenEntry,
  type SkinDensity,
  type SkinId,
  type SkinMetadata,
  type SkinModeTokens,
  type SkinSwatchPreview,
  type TokenCategory,
  type TokenParityReport,
  type W3cDesignTokenNode,
} from "./generated/index.js";

export { RIOT_PALETTE, type RiotPalette } from "./riot-palette.js";

/**
 * CSS-first exports — pure CSS/JSON, no React runtime required.
 * Import from `@moonwitness/design-tokens/css` for CSS custom properties,
 * skin overrides, Tailwind v4 preset, and W3C JSON bundles.
 */
export {
  COMPLETE_TOKENS_CSS,
  CORE_TOKENS_CSS,
  CSS_EXPORT_PATHS,
  SKIN_OVERRIDES_CSS,
  TAILWIND_PRESET_CSS,
  type CssExportPaths,
} from "./css.js";
