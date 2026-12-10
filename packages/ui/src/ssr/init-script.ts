/**
 * T13 — Client pre-hydration init script for SSR skin parity.
 *
 * INV-013: Theme state is carried by request data.
 * Generates a dependency-free IIFE that runs before React hydration.
 * Precedence: explicit inline state > server data-* attrs > mw-theme cookie > legacy localStorage > defaults.
 * Dev mismatch warning integrates T09 theme-mismatch-dev.ts when `dev: true`.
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

export interface SkinInitScriptOptionsSsr {
  /** Explicit server-rendered state (inline data-* attributes win) */
  serverState?: Partial<UserThemePreferences>;
  /** Raw cookie value from the client (cookie wins over defaults) */
  cookieValue?: string | null;
  /** Development mode: emit console warning when server/client disagree */
  dev?: boolean;
  /** Theme registry to validate against */
  registry?: ThemeRegistry;
  /** Default mode when no valid preference is found */
  defaultMode?: "light" | "dark" | "high-contrast";
  /** Storage key for legacy localStorage fallback */
  storageKey?: string;
}

const VALID_MODES = new Set<string>(["light", "dark", "high-contrast"]);
const VALID_DENSITIES = new Set<SkinDensity>(["comfortable", "compact"]);

function isValidMode(value: unknown): value is ColorMode {
  return typeof value === "string" && VALID_MODES.has(value as ColorMode);
}

function isValidDensity(value: unknown): value is SkinDensity {
  return typeof value === "string" && VALID_DENSITIES.has(value as SkinDensity);
}

function isValidSkinId(value: unknown, registry: ThemeRegistry): value is SkinId {
  return typeof value === "string" && registry.has(value);
}

function resolveFromCookie(
  cookieValue: string | undefined | null,
  registry: ThemeRegistry,
): Partial<UserThemePreferences> {
  if (!cookieValue) return {};
  let raw = cookieValue.trim();
  try {
    raw = decodeURIComponent(raw);
  } catch {
    // keep raw
  }

  // Handle legacy bare mode like "dark"
  if (isValidMode(raw)) return { theme_mode: raw };

  const result: { skin?: SkinId; theme_mode?: ColorMode; density?: SkinDensity } = {};
  for (const pair of raw.split(";")) {
    const idx = pair.indexOf("=");
    if (idx <= 0) continue;
    const key = pair.slice(0, idx).trim().toLowerCase();
    const val = decodeURIComponent(pair.slice(idx + 1).trim());
    if (key === "skin" && isValidSkinId(val, registry)) {
      result.skin = val;
    } else if ((key === "mode" || key === "theme") && isValidMode(val)) {
      result.theme_mode = val;
    } else if (key === "density" && isValidDensity(val)) {
      result.density = val;
    }
  }
  return result;
}

function normalizeState(
  partial: Partial<UserThemePreferences>,
  registry: ThemeRegistry,
): UserThemePreferences {
  const skinId: SkinId =
    isValidSkinId(partial.skin, registry) ? partial.skin : registry.defaultSkinId;
  const metadata: SkinMetadata = registry.resolve(skinId);
  const mode: ColorMode =
    isValidMode(partial.theme_mode) ? partial.theme_mode : metadata.defaultMode;
  const density: SkinDensity =
    isValidDensity(partial.density) ? partial.density : metadata.defaultDensity;
  return { skin: metadata.id, theme_mode: mode, density };
}

/**
 * Create a pre-hydration init script that applies theme state to documentElement
 * before React hydrates. The generated IIFE has zero dependencies and runs
 * synchronously in the <head> or at the top of <body>.
 *
 * Precedence (highest first):
 *   1. `serverState` passed explicitly (inline data-* attrs from server render)
 *   2. `cookieValue` from mw-theme cookie (passed from server, or read at runtime)
 *   3. Legacy localStorage keys (mw-ui-theme, mw-board-preferences, mw-theme)
 *   4. Registry defaults
 *
 * When `dev: true`, emits a console.warn if the resolved skin differs from what
 * the server would have resolved from the same cookie (T09 parity check).
 */
export function createSkinInitScript(
  options: SkinInitScriptOptionsSsr = {},
): string {
  const {
    serverState,
    cookieValue,
    dev = false,
    registry = themeRegistry,
    defaultMode = "dark",
    storageKey = "mw-ui-theme",
  } = options;

  // Build the explicit server state if provided
  const serverStatePayload = serverState
    ? normalizeState(serverState, registry)
    : null;

  // Resolve what the cookie would produce (for dev parity check)
  const cookieState = cookieValue
    ? normalizeState(resolveFromCookie(cookieValue, registry), registry)
    : null;

  // Serialize registry skin IDs for client-side validation
  const skinIdsJson = JSON.stringify(registry.list().map((s) => s.id));
  const defaultSkinIdJson = JSON.stringify(DEFAULT_SKIN_ID);
  const defaultModeJson = JSON.stringify(defaultMode);
  const storageKeyJson = JSON.stringify(storageKey);

  // Build the IIFE body as a template
  const parts: string[] = [];
  parts.push("(function(){");
  parts.push("try{");

  // 1. Apply explicit server state if provided (inline data-* wins)
  if (serverStatePayload) {
    parts.push(
      `var s=${JSON.stringify(serverStatePayload)};`,
      `document.documentElement.dataset.skin=s.skin;`,
      `document.documentElement.dataset.density=s.density;`,
      `document.documentElement.dataset.theme=s.theme_mode;`,
      `document.documentElement.classList.toggle('dark',s.theme_mode==='dark');`,
      `document.documentElement.classList.toggle('high-contrast',s.theme_mode==='high-contrast');`,
    );
  } else if (cookieValue !== undefined && cookieValue !== null) {
    // 2a. Explicit cookieValue passed from server - use it directly if valid
    const cookieParsed = resolveFromCookie(cookieValue, registry);
    if (Object.keys(cookieParsed).length > 0) {
      parts.push(
        `var c=${JSON.stringify(normalizeState(cookieParsed, registry))};`,
        `document.documentElement.dataset.skin=c.skin;`,
        `document.documentElement.dataset.density=c.density;`,
        `document.documentElement.dataset.theme=c.theme_mode;`,
        `document.documentElement.classList.toggle('dark',c.theme_mode==='dark');`,
        `document.documentElement.classList.toggle('high-contrast',c.theme_mode==='high-contrast');`,
      );
    } else {
      // 2b. Explicit cookieValue but invalid - fall through to runtime cookie + localStorage
      parts.push(
        `var cookieVal=null;`,
        `var cookieHeader=document.cookie||'';`,
        `for(var i=0;i<cookieHeader.split(';').length;i++){`,
        `  var part=cookieHeader.split(';')[i].trim();`,
        `  var eq=part.indexOf('=');`,
        `  var key=eq>=0?part.slice(0,eq):part;`,
        `  if(key==='mw-theme'){ cookieVal=eq>=0?decodeURIComponent(part.slice(eq+1)):''; break; }`,
        `}`,
        `if(cookieVal){`,
        `  var parsed={};`,
        `  try{ cookieVal=decodeURIComponent(cookieVal); }catch(e){}`,
        `  if(cookieVal==='dark'||cookieVal==='light'||cookieVal==='high-contrast'){ parsed.theme_mode=cookieVal; }`,
        `  else{ for(var j=0;j<cookieVal.split(';').length;j++){ var p=cookieVal.split(';')[j].trim(); var ei=p.indexOf('='); if(ei<=0) continue; var pk=p.slice(0,ei).trim().toLowerCase(); var pv=decodeURIComponent(p.slice(ei+1).trim()); if(pk==='skin') parsed.skin=pv; else if(pk==='mode'||pk==='theme') parsed.theme_mode=pv; else if(pk==='density') parsed.density=pv; } }`,
        `  var allowed=${skinIdsJson};`,
        `  var skin=(parsed.skin&&allowed.indexOf(parsed.skin)!==-1)?parsed.skin:${defaultSkinIdJson};`,
        `  var mode=(parsed.theme_mode==='dark'||parsed.theme_mode==='light'||parsed.theme_mode==='high-contrast')?parsed.theme_mode:'dark';`,
        `  var density=(parsed.density==='compact')?'compact':'comfortable';`,
        `  document.documentElement.dataset.skin=skin;`,
        `  document.documentElement.dataset.density=density;`,
        `  document.documentElement.dataset.theme=mode;`,
        `  document.documentElement.classList.toggle('dark',mode==='dark');`,
        `  document.documentElement.classList.toggle('high-contrast',mode==='high-contrast');`,
        `} else {`,
        // 3. Legacy localStorage fallback
        `var raw=localStorage.getItem(${storageKeyJson})||localStorage.getItem('mw-board-preferences')||localStorage.getItem('mw-theme');`,
        `var p=raw?JSON.parse(raw):null;`,
        `var allowed=${skinIdsJson};`,
        `var k=p&&typeof p.skin==='string'&&allowed.indexOf(p.skin)!==-1?p.skin:${defaultSkinIdJson};`,
        `var d=p&&p.density==='compact'?'compact':'comfortable';`,
        `var rawMode=p&&(p.mode||p.theme);`,
        `var m=(rawMode==='dark'||rawMode==='light'||rawMode==='high-contrast')?rawMode:${defaultModeJson};`,
        `document.documentElement.dataset.skin=k;`,
        `document.documentElement.dataset.density=d;`,
        `document.documentElement.dataset.theme=m;`,
        `document.documentElement.classList.toggle('dark',m==='dark');`,
        `document.documentElement.classList.toggle('high-contrast',m==='high-contrast');`,
        `}`,
      );
    }
  } else {
    // 2c. No explicit cookieValue - read mw-theme cookie at runtime, then localStorage
    parts.push(
      `var cookieVal=null;`,
      `var cookieHeader=document.cookie||'';`,
      `for(var i=0;i<cookieHeader.split(';').length;i++){`,
      `  var part=cookieHeader.split(';')[i].trim();`,
      `  var eq=part.indexOf('=');`,
      `  var key=eq>=0?part.slice(0,eq):part;`,
      `  if(key==='mw-theme'){ cookieVal=eq>=0?decodeURIComponent(part.slice(eq+1)):''; break; }`,
      `}`,
      `if(cookieVal){`,
      `  var parsed={};`,
      `  try{ cookieVal=decodeURIComponent(cookieVal); }catch(e){}`,
      `  if(cookieVal==='dark'||cookieVal==='light'||cookieVal==='high-contrast'){ parsed.theme_mode=cookieVal; }`,
      `  else{ for(var j=0;j<cookieVal.split(';').length;j++){ var p=cookieVal.split(';')[j].trim(); var ei=p.indexOf('='); if(ei<=0) continue; var pk=p.slice(0,ei).trim().toLowerCase(); var pv=decodeURIComponent(p.slice(ei+1).trim()); if(pk==='skin') parsed.skin=pv; else if(pk==='mode'||pk==='theme') parsed.theme_mode=pv; else if(pk==='density') parsed.density=pv; } }`,
      `  var allowed=${skinIdsJson};`,
      `  var skin=(parsed.skin&&allowed.indexOf(parsed.skin)!==-1)?parsed.skin:${defaultSkinIdJson};`,
      `  var mode=(parsed.theme_mode==='dark'||parsed.theme_mode==='light'||parsed.theme_mode==='high-contrast')?parsed.theme_mode:'dark';`,
      `  var density=(parsed.density==='compact')?'compact':'comfortable';`,
      `  document.documentElement.dataset.skin=skin;`,
      `  document.documentElement.dataset.density=density;`,
      `  document.documentElement.dataset.theme=mode;`,
      `  document.documentElement.classList.toggle('dark',mode==='dark');`,
      `  document.documentElement.classList.toggle('high-contrast',mode==='high-contrast');`,
      `} else {`,
      // 3. Legacy localStorage fallback
      `var raw=localStorage.getItem(${storageKeyJson})||localStorage.getItem('mw-board-preferences')||localStorage.getItem('mw-theme');`,
      `var p=raw?JSON.parse(raw):null;`,
      `var allowed=${skinIdsJson};`,
      `var k=p&&typeof p.skin==='string'&&allowed.indexOf(p.skin)!==-1?p.skin:${defaultSkinIdJson};`,
      `var d=p&&p.density==='compact'?'compact':'comfortable';`,
      `var rawMode=p&&(p.mode||p.theme);`,
      `var m=(rawMode==='dark'||rawMode==='light'||rawMode==='high-contrast')?rawMode:${defaultModeJson};`,
      `document.documentElement.dataset.skin=k;`,
      `document.documentElement.dataset.density=d;`,
      `document.documentElement.dataset.theme=m;`,
      `document.documentElement.classList.toggle('dark',m==='dark');`,
      `document.documentElement.classList.toggle('high-contrast',m==='high-contrast');`,
      `}`,
    );
  }

  // Dev mismatch warning (T09 integration)
  if (dev && serverStatePayload && cookieState) {
    const serverSkin = serverStatePayload.skin;
    const serverMode = serverStatePayload.theme_mode;
    const serverDensity = serverStatePayload.density;
    const cookieSkin = cookieState.skin;
    const cookieMode = cookieState.theme_mode;
    const cookieDensity = cookieState.density;

    if (
      serverSkin !== cookieSkin ||
      serverMode !== cookieMode ||
      serverDensity !== cookieDensity
    ) {
      parts.push(
        `console.warn('[MoonWitness SSR] Theme mismatch: server={skin:"${serverSkin}",mode:"${serverMode}",density:"${serverDensity}"} cookie={skin:"${cookieSkin}",mode:"${cookieMode}",density:"${cookieDensity}"}. Inline state wins.');`,
      );
    }
  }

  parts.push("}catch(e){");
  // Final safety net: apply defaults on any error
  parts.push(
    `document.documentElement.dataset.skin=${defaultSkinIdJson};`,
    `document.documentElement.dataset.density='comfortable';`,
    `document.documentElement.dataset.theme='dark';`,
    `document.documentElement.classList.remove('high-contrast');`,
    `document.documentElement.classList.add('dark');`,
  );
  parts.push("}");
  parts.push("})();");

  return parts.join("");
}