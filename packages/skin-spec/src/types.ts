export const SKIN_SPEC_VERSION = 2 as const;

/** Canonical inheritance order: primitive -> semantic -> mode -> density -> skin -> DNA. */
export const LAYER_ORDER = [
  "primitive",
  "semantic",
  "mode",
  "density",
  "skin",
  "dna",
] as const;
export type LayerName = (typeof LAYER_ORDER)[number];

export const COLOR_MODES = ["light", "dark"] as const;
export type ColorMode = (typeof COLOR_MODES)[number];

export const SKIN_DENSITIES = ["comfortable", "compact"] as const;
export type SkinDensity = (typeof SKIN_DENSITIES)[number];

export const BUILTIN_SKIN_IDS = [
  "moonwitness-ink",
  "moonwitness-compact",
  "moonwitness-high-contrast",
  "moonwitness-riot",
  "cartoon-pop",
  "arcade-neon",
  "clean-motion",
  "cozy-rpg",
  "doodlebook",
  "avatar-tactile",
] as const;
export type BuiltinSkinId = (typeof BUILTIN_SKIN_IDS)[number];
export type SkinId = BuiltinSkinId | (string & {});

export const SKIN_ID_PATTERN_SOURCE = "^[a-z0-9]+(?:-[a-z0-9]+)*$";
export const SKIN_ID_PATTERN = new RegExp(SKIN_ID_PATTERN_SOURCE);

export const TOKEN_NAME_PATTERN_SOURCE = "^--mw-[a-z0-9]+(?:-[a-z0-9]+)*$";
export const TOKEN_NAME_PATTERN = new RegExp(TOKEN_NAME_PATTERN_SOURCE);

/** The semantic color contract that every SkinSpec v2 must provide. */
export const SEMANTIC_COLOR_KEYS = [
  "background",
  "surface",
  "foreground",
  "muted",
  "border",
  "primary",
  "onPrimary",
  "accent",
  "focus",
] as const;
export type SemanticColorKey = (typeof SEMANTIC_COLOR_KEYS)[number];

export const CONTRAST_LEVELS = ["AA", "AA-large", "AAA"] as const;
export type ContrastLevel = (typeof CONTRAST_LEVELS)[number];

export type TokenValue = string;
export type TokenLayer = Readonly<Record<string, TokenValue>>;
export type PrimitiveLayer = TokenLayer;
export type SemanticLayer = TokenLayer;
export type SkinLayer = TokenLayer;
export type DnaLayer = TokenLayer;
export type ModeLayer = Readonly<Partial<Record<ColorMode, TokenLayer>>>;
export type DensityLayer = Readonly<Partial<Record<SkinDensity, TokenLayer>>>;

export interface SkinLayerBundle {
  readonly primitive: PrimitiveLayer;
  readonly semantic: SemanticLayer;
  readonly mode: ModeLayer;
  readonly density: DensityLayer;
  readonly skin: SkinLayer;
  readonly dna?: DnaLayer;
}

export interface SkinSwatch {
  readonly background: string;
  readonly surface: string;
  readonly foreground: string;
  readonly accent: string;
}

export interface ContrastPair {
  readonly id: string;
  readonly foreground: string;
  readonly background: string;
  readonly minimumRatio: number;
  readonly level?: ContrastLevel;
  readonly ratio?: number;
}

export interface SkinSpec {
  readonly version: typeof SKIN_SPEC_VERSION;
  readonly id: SkinId;
  readonly label: string;
  readonly description: string;
  readonly inherits?: readonly LayerName[];
  readonly modes: readonly ColorMode[];
  readonly densities: readonly SkinDensity[];
  readonly defaultMode: ColorMode;
  readonly defaultDensity: SkinDensity;
  readonly swatch: SkinSwatch;
  readonly semanticColors: Readonly<Record<SemanticColorKey, string>>;
  readonly contrast: Readonly<{ readonly pairs: readonly ContrastPair[] }>;
  readonly layers: SkinLayerBundle;
}

export type SkinSpecV2 = SkinSpec;

export interface ValidationIssue {
  readonly path: string;
  readonly code: string;
  readonly message: string;
}

export interface ValidationResult {
  readonly ok: boolean;
  readonly issues: readonly ValidationIssue[];
}

export function isBuiltinSkinId(value: string): value is BuiltinSkinId {
  return (BUILTIN_SKIN_IDS as readonly string[]).includes(value);
}
