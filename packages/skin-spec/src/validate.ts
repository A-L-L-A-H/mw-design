import {
  COLOR_MODES,
  LAYER_ORDER,
  SEMANTIC_COLOR_KEYS,
  SKIN_DENSITIES,
  SKIN_ID_PATTERN,
  TOKEN_NAME_PATTERN,
  type SkinSpec,
  type ValidationIssue,
  type ValidationResult,
} from "./types.js";

/** Deterministic, offline validation: data is inspected, never evaluated. */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function issue(path: string, code: string, message: string): ValidationIssue {
  return { path, code, message };
}

function unique(values: readonly string[]): boolean {
  return new Set(values).size === values.length;
}

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const RGB_COLOR = /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(?:,\s*(?:0|1|0?\.\d+)\s*)?\)$/i;
const CSS_VAR = /^var\(\s*--mw-[a-z0-9]+(?:-[a-z0-9]+)*\s*(?:,\s*[^;{}]+)?\)$/i;

/** Accepts literal colors or CSS var references; rejects arbitrary CSS statements. */
export function isSafeTokenValue(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || value.length > 512) {
    return false;
  }
  if (/[;{}@]/.test(value)) return false;
  if (HEX_COLOR.test(value) || RGB_COLOR.test(value) || CSS_VAR.test(value)) {
    return true;
  }
  return (
    /^-?\d+(?:\.\d+)?(?:px|rem|em|deg|ms|s|%|fr)$/.test(value) ||
    /^\d+$/.test(value) ||
    /^(?:solid|dashed|dotted|double|none|bold|normal|italic|center|left|right|flex-start|flex-end|space-between|space-around|auto)$/.test(
      value,
    )
  );
}

function validateTokenMap(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): void {
  if (!isPlainObject(value)) {
    issues.push(issue(path, "TYPE", "Expected a token map object."));
    return;
  }
  for (const [key, tokenValue] of Object.entries(value)) {
    if (!TOKEN_NAME_PATTERN.test(key)) {
      issues.push(issue(`${path}.${key}`, "TOKEN_NAME", "Invalid CSS token name."));
    }
    if (!isSafeTokenValue(tokenValue)) {
      issues.push(
        issue(`${path}.${key}`, "TOKEN_VALUE", "Unsafe or unsupported token value."),
      );
    }
  }
}

function validateString(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
  options: { minLength?: number; maxLength?: number } = {},
): void {
  if (typeof value !== "string") {
    issues.push(issue(path, "TYPE", "Expected a string."));
    return;
  }
  if (options.minLength !== undefined && value.trim().length < options.minLength) {
    issues.push(issue(path, "EMPTY", "String must not be empty."));
  }
  if (options.maxLength !== undefined && value.length > options.maxLength) {
    issues.push(issue(path, "LENGTH", `String exceeds ${options.maxLength} characters.`));
  }
}

function parseHex(value: string): readonly [number, number, number] | null {
  const hex = value.slice(1);
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((char) => char + char)
          .join("")
      : hex.length === 6
        ? hex
        : null;
  if (!full) return null;
  return [
    Number.parseInt(full.slice(0, 2), 16),
    Number.parseInt(full.slice(2, 4), 16),
    Number.parseInt(full.slice(4, 6), 16),
  ];
}

function parseRgb(value: string): readonly [number, number, number] | null {
  const match = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i.exec(value);
  if (!match) return null;
  const channels = match.slice(1, 4).map((part) => Number(part));
  return channels.every((channel) => channel >= 0 && channel <= 255)
    ? (channels as [number, number, number])
    : null;
}

/** Resolves only literal hex/RGB values. CSS vars are treated as non-literal. */
function resolveLiteralColor(value: string): readonly [number, number, number] | null {
  if (HEX_COLOR.test(value)) return parseHex(value);
  if (RGB_COLOR.test(value)) return parseRgb(value);
  return null;
}

function relativeLuminance([red, green, blue]: readonly [number, number, number]): number {
  const channel = (component: number): number => {
    const scaled = component / 255;
    return scaled <= 0.03928
      ? scaled / 12.92
      : Math.pow((scaled + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue);
}

export function contrastRatio(foreground: string, background: string): number | null {
  const first = resolveLiteralColor(foreground);
  const second = resolveLiteralColor(background);
  if (!first || !second) return null;
  const a = relativeLuminance(first);
  const b = relativeLuminance(second);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

function validateContrastPairs(
  pairs: unknown,
  path: string,
  issues: ValidationIssue[],
): void {
  if (!Array.isArray(pairs)) {
    issues.push(issue(path, "TYPE", "Expected an array of contrast pairs."));
    return;
  }
  pairs.forEach((entry, index) => {
    const pairPath = `${path}[${index}]`;
    if (!isPlainObject(entry)) {
      issues.push(issue(pairPath, "TYPE", "Expected a contrast pair object."));
      return;
    }
    validateString(entry.id, `${pairPath}.id`, issues, { minLength: 1 });
    if (typeof entry.id === "string" && !SKIN_ID_PATTERN.test(entry.id)) {
      issues.push(issue(`${pairPath}.id`, "ID", "Invalid contrast pair id."));
    }
    validateString(entry.foreground, `${pairPath}.foreground`, issues, { minLength: 1 });
    validateString(entry.background, `${pairPath}.background`, issues, { minLength: 1 });
    if (
      typeof entry.minimumRatio !== "number" ||
      !Number.isFinite(entry.minimumRatio) ||
      entry.minimumRatio <= 0
    ) {
      issues.push(issue(`${pairPath}.minimumRatio`, "RANGE", "minimumRatio must be positive."));
    }
    if (
      entry.level !== undefined &&
      !["AA", "AA-large", "AAA"].includes(String(entry.level))
    ) {
      issues.push(issue(`${pairPath}.level`, "ENUM", "Invalid contrast level."));
    }
    if (
      typeof entry.foreground === "string" &&
      typeof entry.background === "string" &&
      typeof entry.minimumRatio === "number" &&
      Number.isFinite(entry.minimumRatio) &&
      entry.minimumRatio > 0
    ) {
      const measured = contrastRatio(entry.foreground, entry.background);
      if (measured === null) {
        issues.push(
          issue(
            pairPath,
            "CONTRAST_UNRESOLVED",
            "Literal hex/RGB colors are required for offline contrast verification.",
          ),
        );
      } else {
        const threshold =
          typeof entry.ratio === "number" && Number.isFinite(entry.ratio)
            ? Math.max(entry.minimumRatio, entry.ratio)
            : entry.minimumRatio;
        if (measured + 1e-9 < threshold) {
          issues.push(
            issue(
              pairPath,
              "CONTRAST_AA",
              `Contrast ${measured.toFixed(2)}:1 is below ${threshold.toFixed(2)}:1.`,
            ),
          );
        }
      }
    }
  });
}

function validateModeLayer(value: unknown, path: string, issues: ValidationIssue[]): void {
  if (!isPlainObject(value)) {
    issues.push(issue(path, "TYPE", "Expected a mode layer object."));
    return;
  }
  for (const [key, layer] of Object.entries(value)) {
    if (!COLOR_MODES.includes(key as never)) {
      issues.push(issue(`${path}.${key}`, "ENUM", "Unsupported color mode."));
    }
    validateTokenMap(layer, `${path}.${key}`, issues);
  }
}

function validateDensityLayer(value: unknown, path: string, issues: ValidationIssue[]): void {
  if (!isPlainObject(value)) {
    issues.push(issue(path, "TYPE", "Expected a density layer object."));
    return;
  }
  for (const [key, layer] of Object.entries(value)) {
    if (!SKIN_DENSITIES.includes(key as never)) {
      issues.push(issue(`${path}.${key}`, "ENUM", "Unsupported density."));
    }
    validateTokenMap(layer, `${path}.${key}`, issues);
  }
}

export function validateSkinSpec(input: unknown): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!isPlainObject(input)) {
    return {
      ok: false,
      issues: [issue("$", "TYPE", "SkinSpec must be an object.")],
    };
  }

  const required = [
    "version",
    "id",
    "label",
    "description",
    "modes",
    "densities",
    "defaultMode",
    "defaultDensity",
    "swatch",
    "semanticColors",
    "contrast",
    "layers",
  ] as const;
  for (const key of required) {
    if (!(key in input)) {
      issues.push(issue(key, "REQUIRED", "Missing required field."));
    }
  }
  const allowed = new Set<string>([
    ...required,
    "inherits",
  ]);
  for (const key of Object.keys(input)) {
    if (!allowed.has(key)) {
      issues.push(issue(key, "ADDITIONAL", "Unknown SkinSpec field."));
    }
  }

  if (input.version !== 2) {
    issues.push(issue("version", "ENUM", "SkinSpec version must be 2."));
  }

  validateString(input.id, "id", issues, { minLength: 1, maxLength: 64 });
  if (typeof input.id === "string" && !SKIN_ID_PATTERN.test(input.id)) {
    issues.push(issue("id", "SKIN_ID", "Invalid skin id format."));
  }

  validateString(input.label, "label", issues, { minLength: 1, maxLength: 120 });
  validateString(input.description, "description", issues, { maxLength: 4096 });

  if (input.inherits !== undefined) {
    if (!Array.isArray(input.inherits)) {
      issues.push(issue("inherits", "TYPE", "inherits must be an array."));
    } else {
      for (const layer of input.inherits) {
        if (!LAYER_ORDER.includes(layer as never)) {
          issues.push(issue("inherits", "ENUM", `Unknown layer: ${String(layer)}.`));
        }
      }
      if (!unique(input.inherits.map(String))) {
        issues.push(issue("inherits", "UNIQUE", "Duplicate layer entries."));
      }
    }
  }

  if (
    !Array.isArray(input.modes) ||
    input.modes.length === 0 ||
    !input.modes.every((mode) => COLOR_MODES.includes(mode as never)) ||
    !unique(input.modes.map(String))
  ) {
    issues.push(issue("modes", "ENUM", "modes must be a non-empty unique subset of light/dark."));
  }
  if (
    !Array.isArray(input.densities) ||
    input.densities.length === 0 ||
    !input.densities.every((density) => SKIN_DENSITIES.includes(density as never)) ||
    !unique(input.densities.map(String))
  ) {
    issues.push(
      issue("densities", "ENUM", "densities must be a non-empty unique subset of comfortable/compact."),
    );
  }
  if (!COLOR_MODES.includes(input.defaultMode as never)) {
    issues.push(issue("defaultMode", "ENUM", "Invalid default mode."));
  } else if (Array.isArray(input.modes) && !input.modes.includes(input.defaultMode)) {
    issues.push(issue("defaultMode", "SUPPORTED", "Default mode is not supported by this skin."));
  }
  if (!SKIN_DENSITIES.includes(input.defaultDensity as never)) {
    issues.push(issue("defaultDensity", "ENUM", "Invalid default density."));
  } else if (
    Array.isArray(input.densities) &&
    !input.densities.includes(input.defaultDensity)
  ) {
    issues.push(
      issue("defaultDensity", "SUPPORTED", "Default density is not supported by this skin."),
    );
  }

  if (!isPlainObject(input.swatch)) {
    issues.push(issue("swatch", "TYPE", "Expected a swatch object."));
  } else {
    for (const key of ["background", "surface", "foreground", "accent"] as const) {
      validateString(input.swatch[key], `swatch.${key}`, issues, { minLength: 1 });
    }
  }

  if (!isPlainObject(input.semanticColors)) {
    issues.push(issue("semanticColors", "TYPE", "Missing semantic color contract."));
  } else {
    for (const key of SEMANTIC_COLOR_KEYS) {
      validateString(input.semanticColors[key], `semanticColors.${key}`, issues, {
        minLength: 1,
      });
    }
    for (const key of Object.keys(input.semanticColors)) {
      if (!SEMANTIC_COLOR_KEYS.includes(key as never)) {
        issues.push(issue(`semanticColors.${key}`, "ADDITIONAL", "Unknown semantic color."));
      }
    }
  }

  if (!isPlainObject(input.contrast)) {
    issues.push(issue("contrast", "TYPE", "Expected a contrast object."));
  } else {
    validateContrastPairs(input.contrast.pairs, "contrast.pairs", issues);
  }

  if (!isPlainObject(input.layers)) {
    issues.push(issue("layers", "TYPE", "Expected a layer bundle."));
  } else {
    validateTokenMap(input.layers.primitive, "layers.primitive", issues);
    validateTokenMap(input.layers.semantic, "layers.semantic", issues);
    validateModeLayer(input.layers.mode, "layers.mode", issues);
    validateDensityLayer(input.layers.density, "layers.density", issues);
    validateTokenMap(input.layers.skin, "layers.skin", issues);
    if (input.layers.dna !== undefined) {
      validateTokenMap(input.layers.dna, "layers.dna", issues);
    }
  }

  return { ok: issues.length === 0, issues };
}

export function assertValidSkinSpec(input: unknown): asserts input is SkinSpec {
  const result = validateSkinSpec(input);
  if (!result.ok) {
    throw new Error(`Invalid SkinSpec v2:\n${result.issues.map((entry) => `- ${entry.path}: ${entry.message}`).join("\n")}`);
  }
}

/** All 9 migrated builtin skins, expressed as SkinSpec v2 documents. */
export function createBuiltinSkinSpecs(): readonly SkinSpec[] {
  const builtins = [
    ["moonwitness-ink", "#f3efe4", "#fffdf6", "#0d0d0d", "#ffe031", "light"],
    ["moonwitness-compact", "#f0eee9", "#ffffff", "#111113", "#00b8f0", "light"],
    ["moonwitness-high-contrast", "#ffffff", "#ffffff", "#000000", "#ffd000", "light"],
    ["moonwitness-riot", "#09090b", "#121216", "#f5efdf", "#ff2e88", "dark"],
    ["cartoon-pop", "#fff8e7", "#ffffff", "#14132a", "#ff5c5c", "light"],
    ["arcade-neon", "#080b14", "#111728", "#eef6ff", "#00e5ff", "dark"],
    ["clean-motion", "#f8fafc", "#ffffff", "#0f172a", "#2563eb", "light"],
    ["cozy-rpg", "#f6eedc", "#fdf9ef", "#261b12", "#d97706", "light"],
    ["doodlebook", "#fff4d6", "#fffaf0", "#17120c", "#ffed00", "light"],
    ["avatar-tactile", "#faf9f7", "#f2f0ec", "#111214", "#ce1126", "light"],
  ] as const;

  return builtins.map(
    ([id, background, surface, foreground, accent, defaultMode]) => ({
      version: 2,
      id,
      label: id.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase()),
      description: `Migrated builtin skin: ${id}.`,
      inherits: [...LAYER_ORDER],
      modes: [...COLOR_MODES],
      densities: [...SKIN_DENSITIES],
      defaultMode,
      defaultDensity:
        id === "moonwitness-compact" || id === "arcade-neon" ? "compact" : "comfortable",
      swatch: { background, surface, foreground, accent },
      semanticColors: {
        background,
        surface,
        foreground,
        muted: surface,
        border: foreground,
        primary: accent,
        onPrimary: background,
        accent,
        focus: accent,
      },
      contrast: {
        pairs: [
          {
            id: "text-on-background",
            foreground,
            background,
            minimumRatio: 4.5,
            level: "AA",
          },
        ],
      },
      layers: {
        primitive: {
          "--mw-paper": background,
          "--mw-ink": foreground,
          "--mw-accent": accent,
        },
        semantic: {
          "--mw-background": "var(--mw-paper)",
          "--mw-foreground": "var(--mw-ink)",
        },
        mode: {
          light: { "--mw-paper": background },
          dark: { "--mw-paper": "#0e0e10" },
        },
        density: {
          comfortable: { "--mw-space": "1rem" },
          compact: { "--mw-space": "0.5rem" },
        },
        skin: { "--mw-skin-id": "#000000" },
        dna: { "--mw-dna-skew": "0deg" },
      },
    }),
  );
}

/** Guard: this module is inert unless explicitly invoked as a script. */
if (typeof import.meta !== "undefined" && import.meta.url) {
  const entry = typeof process !== "undefined" ? process.argv[1] : undefined;
  const isMain =
    typeof entry === "string" &&
    new URL(import.meta.url).pathname.endsWith(entry.replace(/\\/g, "/").split("/").pop() ?? "");

  if (isMain) {
    void (async () => {
    const assert = (condition: boolean, message: string): void => {
      if (!condition) throw new Error(`SELFTEST FAILED: ${message}`);
    };
    const specs = createBuiltinSkinSpecs();
    assert(specs.length === 10, "10 migrated builtin skins");
    assert(specs.every((spec) => validateSkinSpec(spec).ok), "all builtins validate");
    const invalidId = structuredClone(specs[0]) as unknown as Record<string, unknown>;
    invalidId.id = "Bad ID!";
    assert(!validateSkinSpec(invalidId).ok, "invalid skin ID fails");
    const badContrast = structuredClone(specs[0]) as any;
    badContrast.contrast.pairs[0].foreground = "#777777";
    badContrast.contrast.pairs[0].background = "#ffffff";
    assert(
      validateSkinSpec(badContrast).issues.some((entry) => entry.code === "CONTRAST_AA"),
      "contrast AA failure fails",
    );
    const missingSemantic = structuredClone(specs[0]) as any;
    delete missingSemantic.semanticColors.focus;
    assert(
      validateSkinSpec(missingSemantic).issues.some((entry) =>
        entry.path.startsWith("semanticColors."),
      ),
      "missing semantic color contract fails",
    );
    if (typeof process !== "undefined") {
      const fs = await import("node:fs");
      const path = await import("node:path");
      const url = await import("node:url");
      const source = new URL("../../../schemas/skin-spec/v2.json", import.meta.url);
      const schemaDir = path.dirname(url.fileURLToPath(source));
      const distDir = path.join(schemaDir, "dist");
      fs.mkdirSync(distDir, { recursive: true });
      fs.copyFileSync(source, path.join(distDir, "v2.json"));
    }
    console.log(
      "SkinSpec v2 self-test: 4/4 gates passed (9 builtins validated); schema artifact emitted.",
    );
    })().catch((error) => {
      console.error(error);
      if (typeof process !== "undefined") process.exitCode = 1;
    });
  }
}
