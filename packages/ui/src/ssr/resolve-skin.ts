/**
 * T13 — SSR skin resolution from request data.
 *
 * INV-013: Theme state is carried by request data.
 * No `localStorage`, `window`, or `document` access on this server path.
 */

import {
  DEFAULT_SKIN_ID,
  themeRegistry,
} from "../skin-catalog.js";
import type {
  ColorMode,
  SkinDensity,
  SkinId,
  SkinMetadata,
  ThemeRegistry,
  UserThemePreferences,
} from "../themes/types.js";

export const THEME_COOKIE_NAME = "mw-theme";
export const THEME_HEADER_NAME = "x-mw-theme";

export type ThemeSource = "cookie" | "header" | "default";

export interface ResolvedSkin extends UserThemePreferences {
  readonly source: ThemeSource;
  readonly valid: boolean;
}

export type CookieInput =
  | string
  | null
  | undefined
  | Headers
  | Record<string, string | string[] | undefined>
  | Map<string, string>;

export interface ResolveSkinOptions {
  readonly registry?: ThemeRegistry;
  readonly cookieName?: string;
}

const THEME_VALUE_KEYS = new Set(["skin", "mode", "theme", "density"]);
const VALID_MODES = new Set<string>(["light", "dark", "high-contrast"]);
const VALID_DENSITIES = new Set<string>(["comfortable", "compact"]);

function hasGet(input: CookieInput): input is Headers {
  return typeof (input as Headers | undefined)?.get === "function";
}

function headerValue(
  input: Headers | Record<string, string | string[] | undefined> | Map<string, string>,
  name: string,
): string | undefined {
  if (hasGet(input)) return input.get(name) ?? undefined;
  if (input instanceof Map) return input.get(name) ?? input.get(name.toLowerCase());
  const direct = input[name] ?? input[name.toLowerCase()];
  if (Array.isArray(direct)) return direct[0];
  return direct;
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** Parse a theme value: `skin=x;mode=dark;density=compact` or legacy `dark`. */
function parseThemeValue(rawValue: string | undefined): Record<string, string> {
  if (!rawValue) return {};
  let raw = rawValue.trim();
  if (/%3d/i.test(raw)) raw = safeDecode(raw);
  if (VALID_MODES.has(raw)) return { mode: raw };

  const result: Record<string, string> = {};
  for (const pair of raw.split(";")) {
    const separator = pair.indexOf("=");
    if (separator <= 0) {
      const bare = pair.trim();
      if (VALID_MODES.has(bare)) result.mode = bare;
      continue;
    }
    const key = pair.slice(0, separator).trim().toLowerCase();
    if (!THEME_VALUE_KEYS.has(key)) continue;
    result[key] = safeDecode(pair.slice(separator + 1).trim());
  }
  return result;
}

/** Read a cookie value from a Cookie header, including semicolon-delimited theme pairs. */
function rawCookieFromHeader(cookieHeader: string, name: string): string | undefined {
  let active = false;
  let value: string | undefined;
  for (const segment of cookieHeader.split(";")) {
    const part = segment.trim();
    if (!part) continue;
    const separator = part.indexOf("=");
    const key = (separator >= 0 ? part.slice(0, separator) : part).trim();
    if (separator < 0 && active) {
      value += `;${part}`;
      continue;
    }
    if (THEME_VALUE_KEYS.has(key.toLowerCase()) && active) {
      value += `;${part}`;
      continue;
    }
    active = key === name;
    if (active) value = separator >= 0 ? part.slice(separator + 1).trim() : "";
  }
  return value;
}

function readThemeRaw(input: CookieInput, cookieName: string): string | undefined {
  if (typeof input === "string") {
    if (!input.includes("=")) return VALID_MODES.has(input.trim()) ? input.trim() : undefined;
    return rawCookieFromHeader(input, cookieName);
  }
  if (input === null || input === undefined) return undefined;

  const direct = headerValue(input as Headers | Record<string, string | string[] | undefined> | Map<string, string>, cookieName);
  if (direct !== undefined) return direct;
  const cookieHeader = headerValue(input as Headers | Record<string, string | string[] | undefined> | Map<string, string>, "cookie");
  return cookieHeader ? rawCookieFromHeader(cookieHeader, cookieName) : undefined;
}

function readHeaderRaw(input: CookieInput): string | undefined {
  if (typeof input === "string" || input === null || input === undefined) return undefined;
  return headerValue(input as Headers | Record<string, string | string[] | undefined> | Map<string, string>, THEME_HEADER_NAME);
}

function hasUsableTheme(value: Record<string, string>, registry: ThemeRegistry): boolean {
  if (typeof value.skin === "string" && registry.has(value.skin)) return true;
  // legacy bare mode (e.g., "dark" without skin) — treat as unusable so default applies
  return false;
}

function normalize(
  value: Record<string, string>,
  registry: ThemeRegistry,
): UserThemePreferences {
  const skinId: SkinId =
    typeof value.skin === "string" && registry.has(value.skin)
      ? value.skin
      : registry.defaultSkinId;
  const metadata: SkinMetadata = registry.resolve(skinId);
  const rawMode = value.mode ?? value.theme;
  const mode: ColorMode = typeof rawMode === "string" && VALID_MODES.has(rawMode)
    ? (rawMode as ColorMode)
    : metadata.defaultMode;
  const density: SkinDensity =
    typeof value.density === "string" && VALID_DENSITIES.has(value.density)
      ? (value.density as SkinDensity)
      : metadata.defaultDensity;

  return { skin: metadata.id, theme_mode: mode, density };
}

function defaultState(registry: ThemeRegistry): ResolvedSkin {
  const fallback = registry.resolve(DEFAULT_SKIN_ID);
  return {
    skin: fallback.id,
    theme_mode: fallback.defaultMode,
    density: fallback.defaultDensity,
    source: "default",
    valid: false,
  };
}

/**
 * Resolve theme state from a cookie raw value, Cookie header, `Headers`,
 * `x-mw-theme` header, or a plain header/cookie map.
 *
 * Precedence: mw-theme request data > x-mw-theme fallback > defaults.
 */
export function resolveSkin(
  input: CookieInput,
  options: ResolveSkinOptions = {},
): ResolvedSkin {
  const registry = options.registry ?? themeRegistry;
  const cookieName = options.cookieName ?? THEME_COOKIE_NAME;
  const fromCookie = parseThemeValue(readThemeRaw(input, cookieName));
  if (hasUsableTheme(fromCookie, registry)) {
    return { ...normalize(fromCookie, registry), source: "cookie", valid: true };
  }

  const fromHeader = parseThemeValue(readHeaderRaw(input));
  if (hasUsableTheme(fromHeader, registry)) {
    return { ...normalize(fromHeader, registry), source: "header", valid: true };
  }
  return defaultState(registry);
}

/** Serialize resolved state into the URL-safe mw-theme cookie value. */
export function serializeSkinCookie(state: UserThemePreferences): string {
  return `skin=${encodeURIComponent(state.skin)};mode=${encodeURIComponent(state.theme_mode)};density=${encodeURIComponent(state.density)}`;
}

type MutableUserThemePreferences = { -readonly [K in keyof UserThemePreferences]: UserThemePreferences[K] };

/** Parse a raw mw-theme cookie value without registry normalization. */
export function parseSkinCookie(
  value: string | undefined | null,
  registry?: ThemeRegistry,
): Partial<MutableUserThemePreferences> {
  const parsed = parseThemeValue(value ?? undefined);
  const result: Partial<MutableUserThemePreferences> = {};
  if (parsed.skin && (!registry || registry.has(parsed.skin))) result.skin = parsed.skin;
  const rawMode = parsed.mode ?? parsed.theme;
  if (
    rawMode === "light" ||
    rawMode === "dark" ||
    rawMode === "high-contrast"
  ) {
    result.theme_mode = rawMode as ColorMode;
  }
  if (parsed.density === "compact" || parsed.density === "comfortable") {
    result.density = parsed.density;
  }
  return result;
}
