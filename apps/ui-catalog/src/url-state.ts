/** T27 URL-backed showcase state. */
import * as themes from "@moonwitness/ui/themes";

export const SKIN_QUERY_KEY = "skin";
export const DNA_QUERY_KEY = "dna";
export const MODE_QUERY_KEY = "mode";
export const DENSITY_QUERY_KEY = "density";

export type ShowcaseMode = "light" | "dark" | "high-contrast";
export type ShowcaseDensity = "comfortable" | "compact";
export type PresetId = themes.GenreDnaPresetId;

export interface ShowcaseSelection {
  readonly skin: string;
  readonly dna: PresetId | null;
  readonly mode: ShowcaseMode;
  readonly density: ShowcaseDensity;
}

const SKINS: readonly themes.SkinMetadata[] = themes.BUILTIN_SKINS;
const PRESETS: readonly themes.GenreDnaPreset[] = themes.GENRE_DNA_PRESETS;
const PRESET_BY_ID: ReadonlyMap<string, themes.GenreDnaPreset> = new Map(
  PRESETS.map((preset) => [preset.id, preset]),
);

export const DEFAULT_SHOWCASE_SELECTION: ShowcaseSelection = Object.freeze({
  skin: SKINS[0]!.id,
  dna: null,
  mode: "light",
  density: "comfortable",
});
const SKIN_IDS: ReadonlySet<string> = new Set(SKINS.map((skin) => skin.id));
const PRESET_IDS: ReadonlySet<string> = new Set(PRESETS.map((preset) => preset.id));
const MODES: ReadonlySet<string> = new Set(["light", "dark", "high-contrast"]);
const DENSITIES: ReadonlySet<string> = new Set(["comfortable", "compact"]);

export function isRegisteredSkinId(value: string): boolean {
  return SKIN_IDS.has(value);
}

export function isRegisteredPresetId(value: string): value is PresetId {
  return PRESET_IDS.has(value);
}

export function getRegisteredSkin(id: string): themes.SkinMetadata | undefined {
  return SKINS.find((skin) => skin.id === id);
}

export function getRegisteredPreset(id: string | null): themes.GenreDnaPreset | undefined {
  return id ? PRESET_BY_ID.get(id) : undefined;
}

function normalizeMode(value: string | null): ShowcaseMode {
  return value && MODES.has(value)
    ? (value as ShowcaseMode)
    : DEFAULT_SHOWCASE_SELECTION.mode;
}

function normalizeDensity(value: string | null): ShowcaseDensity {
  return value && DENSITIES.has(value)
    ? (value as ShowcaseDensity)
    : DEFAULT_SHOWCASE_SELECTION.density;
}

/** Parses query state; every unregistered or malformed value is dropped. */
export function parseShowcaseQuery(search: string): ShowcaseSelection {
  const params = new URLSearchParams(search);
  let rawPreset = params.get(DNA_QUERY_KEY) ?? "";
  const presetId = isRegisteredPresetId(rawPreset) ? rawPreset : null;
  let preset = getRegisteredPreset(presetId);
  const rawSkin = params.get(SKIN_QUERY_KEY) ?? "";
  const skin = isRegisteredSkinId(rawSkin)
    ? rawSkin
    : (preset?.skin ?? DEFAULT_SHOWCASE_SELECTION.skin);
  return {
    skin,
    dna: preset?.id ?? null,
    mode: normalizeMode(params.get(MODE_QUERY_KEY)),
    density: normalizeDensity(params.get(DENSITY_QUERY_KEY)),
  };
}

export function buildShowcaseQuery(selection: ShowcaseSelection): string {
  let params = new URLSearchParams();
  params.set(SKIN_QUERY_KEY, isRegisteredSkinId(selection.skin) ? selection.skin : SKINS[0]!.id);
  params.set(DNA_QUERY_KEY, getRegisteredPreset(selection.dna)?.id ?? "");
  params.set(MODE_QUERY_KEY, normalizeMode(selection.mode));
  params.set(DENSITY_QUERY_KEY, normalizeDensity(selection.density));
  return `?${params.toString()}`;
}

export function readShowcaseSelection(locationSearch = ""): ShowcaseSelection {
  return parseShowcaseQuery(locationSearch);
}

export function writeShowcaseSelection(
  selection: ShowcaseSelection,
  locationLike?: Pick<Location, "href" | "replace">,
): void {
  let target = locationLike ?? (typeof window === "undefined" ? undefined : window.location);
  if (!target) return;
  let nextUrl = new URL(target.href);
  nextUrl.search = buildShowcaseQuery(selection).slice(1);
  target.replace(nextUrl.href);
}

export function applyShowcaseSelection(
  selection: ShowcaseSelection,
  rootElement?: HTMLElement,
): void {
  if (typeof document === "undefined") return;
  let root = rootElement ?? document.documentElement;
  root.dataset.skin = selection.skin;
  root.dataset.theme = selection.mode;
  root.dataset.density = selection.density;
  root.classList.toggle("dark", selection.mode === "dark");
  root.classList.toggle("high-contrast", selection.mode === "high-contrast");
  let preset = getRegisteredPreset(selection.dna);
  if (preset) {
    root.dataset.dna = preset.id;
  } else {
    delete root.dataset.dna;
  }
}

/** Offline URL-state self-test: `bun apps/ui-catalog/src/url-state.ts --self-test` */
export function runUrlStateSelfTest(): readonly string[] {
  let checks: string[] = [];
  let assert = (name: string, condition: boolean): void => {
    if (!condition) throw new Error(`URL state self-test failed: ${name}`);
    checks.push(name);
  };
  let firstSkin = SKINS[0]!;
  let firstPreset = PRESETS[0]!;
  let parsed = parseShowcaseQuery(
    `?skin=${firstSkin.id}&dna=${firstPreset.id}&mode=dark&density=compact`,
  );
  assert("registered skin parses", parsed.skin === firstSkin.id);
  assert("registered preset parses", parsed.dna === firstPreset.id);
  assert("mode parses", parsed.mode === "dark");
  assert("density parses", parsed.density === "compact");
  let rebuilt = parseShowcaseQuery(buildShowcaseQuery(parsed));
  assert("URL round-trip is stable", JSON.stringify(rebuilt) === JSON.stringify(parsed));
  let rejected = parseShowcaseQuery("?skin=not-registered&dna=not-registered");
  assert("unregistered skin rejected", isRegisteredSkinId(rejected.skin));
  assert("unregistered preset rejected", rejected.dna === null);
  let presetOnly = parseShowcaseQuery(`?dna=${firstPreset.id}`);
  assert("preset selects its registered skin", presetOnly.skin === firstPreset.skin);
  assert("all 10 skins registered", SKINS.length === 10);
  assert("all 7 DNA presets registered", PRESETS.length === 7);
  return checks;
}

const invokedPath = typeof process !== "undefined"
  ? process.argv[1]?.replace(/\\/g, "/") ?? ""
  : "";
if (invokedPath.endsWith("/apps/ui-catalog/src/url-state.ts") &&
    typeof process !== "undefined" &&
    process.argv.includes("--self-test")) {
  let checks = runUrlStateSelfTest();
  console.log(`URL state self-test PASS (${checks.length} checks)`);
}
