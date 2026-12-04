/**
 * React-aware theme barrel.
 *
 * The skin catalogue itself lives in `../skin-catalog.ts` so that token-only
 * consumers can import it without pulling React in. Everything below re-exports
 * that catalogue unchanged, so `@moonwitness/ui/themes` keeps its public surface.
 */
export {
  BUILTIN_SKINS,
  DEFAULT_SKIN_ID,
  createSkinInitScript,
  createThemeRegistry,
  themeRegistry,
  validateSkinId,
  resolveValidSkin,
  type SkinInitScriptOptions,
} from "../skin-catalog.js";
export {
  THEME_COOKIE_NAME,
  THEME_HEADER_NAME,
  resolveSkin,
  parseSkinCookie,
  serializeSkinCookie,
  type ResolvedSkin,
  type ResolveSkinOptions,
  type CookieInput,
} from "../ssr/resolve-skin.js";
export { createSkinInitScript as createSkinInitScriptSsr, type SkinInitScriptOptionsSsr as SkinInitScriptOptionsSsr } from "../ssr/init-script.js";

export type {
  BuiltinSkinId,
  ColorMode,
  SkinDensity,
  SkinId,
  SkinMetadata,
  SkinSwatchPreview,
  ThemeRegistry,
  UserThemePreferences,
} from "./types.js";
export {
  DEFAULT_THEME_STORAGE_KEY,
  ThemeProvider,
  useTheme,
  applyThemeState,
  type ThemeContextValue,
  type ThemeMode,
  type ThemeProviderProps,
  type ThemeState,
} from "./provider.js";
export {
  GENRE_DNA_PRESETS,
  getGenreDnaPresetById,
  applyGenreDnaAttribute,
  type GenreDnaPreset,
  type GenreDnaPresetId,
} from "./dna-presets.js";
