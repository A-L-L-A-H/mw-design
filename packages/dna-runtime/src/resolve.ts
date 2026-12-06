// Headless DNA runtime core. No DOM globals, no framework imports.

export const DNA_SPEC_VERSION = 2 as const;

export const DNA_IDS = [
  "signal-riot-zine",
  "shonen-anime",
  "arcade-fighter",
  "cozy-jrpg",
  "saturday-cartoon",
  "doodlebook-funky-grunge",
  "avatar-tactile-bench",
] as const;
export type DnaId = (typeof DNA_IDS)[number];

export const DNA_MODES = ["light", "dark"] as const;
export type DnaMode = (typeof DNA_MODES)[number];

export const DNA_DENSITIES = ["comfortable", "compact"] as const;
export type DnaDensity = (typeof DNA_DENSITIES)[number];

export const DNA_MOTION_PROFILES = ["off", "subtle", "expressive", "cartoon"] as const;
export type DnaMotionProfile = (typeof DNA_MOTION_PROFILES)[number];

export type DnaTokenMap = Readonly<Record<string, string>>;

const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TOKEN_RE = /^--mw-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const UNSAFE_VALUE_RE = /[;{}@]/;

export interface DnaRequires {
  readonly skin: string;
  readonly mode: DnaMode;
  readonly density: DnaDensity;
}

export interface DnaOverrides {
  readonly effect: DnaTokenMap;
  readonly motion?: DnaTokenMap;
  readonly component?: DnaTokenMap;
}

export interface DnaSpec {
  readonly version: typeof DNA_SPEC_VERSION;
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly badge: string;
  readonly requires: DnaRequires;
  readonly motionProfile: DnaMotionProfile;
  readonly overrides: DnaOverrides;
  readonly css?: string;
}

export interface DnaValidationIssue {
  readonly path: string;
  readonly code: string;
  readonly message: string;
}

export interface DnaValidationResult {
  readonly ok: boolean;
  readonly issues: readonly DnaValidationIssue[];
}

export interface DnaContext {
  readonly skin: string;
  readonly mode: DnaMode;
  readonly density: DnaDensity;
  readonly dna: DnaSpec;
  readonly reducedMotion?: boolean;
}

export interface ResolvedDnaJsConfig {
  readonly motion: {
    readonly profile: DnaMotionProfile;
    readonly skin: string;
    readonly mode: DnaMode;
    readonly density: DnaDensity;
    readonly dnaId: string;
  };
}

export interface ResolvedDnaMetadata {
  readonly dnaId: string;
  readonly skinId: string;
  readonly mode: DnaMode;
  readonly density: DnaDensity;
  readonly contentHash: string;
}

export interface ResolvedDna {
  readonly cssVariables: DnaTokenMap;
  readonly jsConfig: ResolvedDnaJsConfig;
  readonly metadata: ResolvedDnaMetadata;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function issue(path: string, code: string, message: string): DnaValidationIssue {
  return { path, code, message };
}

function validateTokenMap(value: unknown, path: string, issues: DnaValidationIssue[]): void {
  if (!isRecord(value)) {
    issues.push(issue(path, "TYPE", "Expected a token map object."));
    return;
  }
  for (const [key, tokenValue] of Object.entries(value)) {
    if (!TOKEN_RE.test(key)) {
      issues.push(issue(`${path}.${key}`, "TOKEN_NAME", "Invalid CSS token name."));
    }
    if (
      typeof tokenValue !== "string" ||
      tokenValue.length === 0 ||
      tokenValue.length > 512 ||
      UNSAFE_VALUE_RE.test(tokenValue)
    ) {
      issues.push(issue(`${path}.${key}`, "TOKEN_VALUE", "Unsafe or unsupported token value."));
    }
  }
}

export function validateDnaSpec(input: unknown): DnaValidationResult {
  const issues: DnaValidationIssue[] = [];
  if (!isRecord(input)) {
    return { ok: false, issues: [issue("$", "TYPE", "DNA spec must be an object.")] };
  }

  const required = [
    "version",
    "id",
    "label",
    "description",
    "badge",
    "requires",
    "motionProfile",
    "overrides",
  ] as const;
  for (const key of required) {
    if (!(key in input)) issues.push(issue(key, "REQUIRED", "Missing required field."));
  }

  const allowed = new Set<string>([...required, "css"]);
  for (const key of Object.keys(input)) {
    if (!allowed.has(key)) issues.push(issue(key, "ADDITIONAL", "Unknown DNA spec field."));
  }

  if (input.version !== DNA_SPEC_VERSION) {
    issues.push(issue("version", "ENUM", "DNA spec version must be 2."));
  }
  if (
    typeof input.id !== "string" ||
    input.id.length === 0 ||
    input.id.length > 64 ||
    !ID_RE.test(input.id)
  ) {
    issues.push(issue("id", "ID", "Invalid DNA id format."));
  }
  if (
    typeof input.label !== "string" ||
    input.label.length === 0 ||
    input.label.length > 120
  ) {
    issues.push(issue("label", "TYPE", "Label must be a 1-120 character string."));
  }
  if (typeof input.description !== "string" || input.description.length > 4096) {
    issues.push(issue("description", "TYPE", "Description must be a string of at most 4096 characters."));
  }
  if (
    typeof input.badge !== "string" ||
    input.badge.length === 0 ||
    input.badge.length > 8
  ) {
    issues.push(issue("badge", "TYPE", "Badge must be a 1-8 character string."));
  }

  if (!isRecord(input.requires)) {
    issues.push(issue("requires", "TYPE", "Expected a requires object."));
  } else {
    const skin = input.requires.skin;
    if (typeof skin !== "string" || skin.length === 0 || skin.length > 64 || !ID_RE.test(skin)) {
      issues.push(issue("requires.skin", "ID", "Invalid required skin id."));
    }
    if (!DNA_MODES.includes(input.requires.mode as never)) {
      issues.push(issue("requires.mode", "ENUM", "Invalid required mode."));
    }
    if (!DNA_DENSITIES.includes(input.requires.density as never)) {
      issues.push(issue("requires.density", "ENUM", "Invalid required density."));
    }
  }

  if (!DNA_MOTION_PROFILES.includes(input.motionProfile as never)) {
    issues.push(issue("motionProfile", "ENUM", "Invalid motion profile."));
  }

  if (!isRecord(input.overrides)) {
    issues.push(issue("overrides", "TYPE", "Expected an overrides object."));
  } else {
    for (const key of Object.keys(input.overrides)) {
      if (key !== "effect" && key !== "motion" && key !== "component") {
        issues.push(issue(`overrides.${key}`, "ADDITIONAL", "Unknown overrides field."));
      }
    }
    validateTokenMap(input.overrides.effect, "overrides.effect", issues);
    if (input.overrides.motion !== undefined) {
      validateTokenMap(input.overrides.motion, "overrides.motion", issues);
    }
    if (input.overrides.component !== undefined) {
      validateTokenMap(input.overrides.component, "overrides.component", issues);
    }
  }

  if (input.css !== undefined && (typeof input.css !== "string" || input.css.length > 65536)) {
    issues.push(issue("css", "TYPE", "css must be a string of at most 65536 characters."));
  }

  return { ok: issues.length === 0, issues };
}

/** Throws when the spec is invalid; deterministic and offline. */
export function assertValidDnaSpec(input: unknown): asserts input is DnaSpec {
  const result = validateDnaSpec(input);
  if (!result.ok) {
    const first = result.issues[0];
    throw new Error(`Invalid DnaSpec: ${first ? `${first.path} (${first.code}) ${first.message}` : "unknown error"}`);
  }
}

/** FNV-1a over canonical data; stable across runtimes and invocations. */
function contentHash(value: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

/** Stable key order independent of insertion order in the source token maps. */
function sortedTokens(source: DnaTokenMap): Record<string, string> {
  const result: Record<string, string> = {};
  for (const key of Object.keys(source).sort()) result[key] = source[key]!;
  return result;
}

/**
 * The six canonical genre-DNA presets, mirrored from
 * packages/ui/src/themes/dna-presets.ts. Data only; no runtime imports.
 */
export function createBuiltinDnaSpecs(): readonly DnaSpec[] {
  const baseEffect: Record<string, string> = {
    "--mw-dna-skew": "0deg",
    "--mw-dna-halftone-opacity": "0",
    "--mw-dna-speedline-opacity": "0",
    "--mw-dna-chromatic-x": "0px",
  };
  const presets: readonly Omit<DnaSpec, "version" | "overrides">[] = [
    {
      id: "signal-riot-zine",
      label: "Signal Riot Zine",
      badge: "ZINE",
      description: "Razor ink borders, Ben-Day halftone, electric magenta & canary punch.",
      requires: { skin: "moonwitness-riot", mode: "dark", density: "comfortable" },
      motionProfile: "expressive",
    },
    {
      id: "shonen-anime",
      label: "Shonen Anime",
      badge: "ANIME",
      description: "Manga ink paper, kinetic diagonal cut-ins, speedlines, and 12fps snaps.",
      requires: { skin: "moonwitness-ink", mode: "light", density: "comfortable" },
      motionProfile: "cartoon",
    },
    {
      id: "arcade-fighter",
      label: "Arcade Fighter",
      badge: "ARCADE",
      description: "Obsidian cyber-cabinet HUD, skewed combo meters, scanlines, and chromatic hit.",
      requires: { skin: "arcade-neon", mode: "dark", density: "compact" },
      motionProfile: "expressive",
    },
    {
      id: "cozy-jrpg",
      label: "Cozy JRPG",
      badge: "JRPG",
      description: "Warm storybook parchment, gilded quest crests and gentle dialogue cadence.",
      requires: { skin: "cozy-rpg", mode: "light", density: "comfortable" },
      motionProfile: "subtle",
    },
    {
      id: "saturday-cartoon",
      label: "Saturday Cartoon",
      badge: "TOON",
      description: "Chunky cel-shaded ink outlines, squash-stretch springs and starburst SFX.",
      requires: { skin: "cartoon-pop", mode: "light", density: "comfortable" },
      motionProfile: "cartoon",
    },
    {
      id: "doodlebook-funky-grunge",
      label: "Doodlebook Funky Grunge",
      badge: "DOODLE",
      description: "Classroom activity-book energy with chunky ink, bright doodles, and playful zine motion.",
      requires: { skin: "doodlebook", mode: "light", density: "comfortable" },
      motionProfile: "cartoon",
    },
    {
      id: "avatar-tactile-bench",
      label: "AVATAR Tactile Bench",
      badge: "AVT",
      description:
        "06°S editorial hardware instrument: Sang Saka Merah signal, Perak Kapur chalk, obsidian ink, archival paper, 22° Split-A bar, strict 0px radii.",
      requires: { skin: "avatar-tactile", mode: "light", density: "comfortable" },
      motionProfile: "subtle",
    },
  ];
  return presets.map((preset) => ({
    ...preset,
    version: DNA_SPEC_VERSION,
    overrides: { effect: { ...baseEffect } },
  }));
}

export function resolveDna(context: DnaContext): ResolvedDna {
  assertValidDnaSpec(context.dna);
  const { dna, skin, mode, density, reducedMotion } = context;
  const layers = [
    sortedTokens(dna.overrides.effect),
    sortedTokens(dna.overrides.motion ?? {}),
    sortedTokens(dna.overrides.component ?? {}),
  ];
  const cssVariables: Record<string, string> = {};
  // Canonical precedence: effect -> motion -> component (later layers win).
  for (const layer of layers) {
    for (const key of Object.keys(layer)) cssVariables[key] = layer[key]!;
  }

  const profile: DnaMotionProfile = reducedMotion === true ? "off" : dna.motionProfile;
  const jsConfig: ResolvedDnaJsConfig = {
    motion: { profile, skin, mode, density, dnaId: dna.id },
  };
  const metadataWithoutHash = {
    dnaId: dna.id,
    density,
    mode,
    skinId: skin,
  };
  const sortedCssVariables = sortedTokens(cssVariables);
  const canonical = JSON.stringify({
    cssVariables: sortedCssVariables,
    jsConfig: {
      motion: {
        dnaId: jsConfig.motion.dnaId,
        density: jsConfig.motion.density,
        mode: jsConfig.motion.mode,
        profile: jsConfig.motion.profile,
        skin: jsConfig.motion.skin,
      },
    },
    metadata: metadataWithoutHash,
    version: DNA_SPEC_VERSION,
  });
  const metadata: ResolvedDnaMetadata = {
    ...metadataWithoutHash,
    contentHash: contentHash(canonical),
  };
  return { cssVariables: sortedCssVariables, jsConfig, metadata };
}

/** Server adapter: identical value contract, no platform globals. */
export function resolveDnaForServer(context: DnaContext): ResolvedDna {
  return resolveDna(context);
}

/** React adapter: identical value contract, intentionally no React import. */
export function resolveDnaForReact(context: DnaContext): ResolvedDna {
  return resolveDna(context);
}

