import { BUILTIN_SKINS, DEFAULT_SKIN_ID } from "./skin-catalog.js";
import type { BuiltinSkinId, SkinMetadata } from "./themes/types.js";

export type DesignTokenCategory =
  | "color"
  | "typography"
  | "spacing"
  | "radius"
  | "shadow"
  | "motion"
  | "layer"
  | "effect";

export interface DesignTokenEntry {
  readonly name: string;
  readonly cssVariable: `--mw-${string}`;
  readonly value: string;
  readonly darkValue?: string;
  readonly category: DesignTokenCategory;
}

export interface W3cDesignTokenNode {
  readonly $value: string;
  readonly $type: string;
  readonly $description?: string;
}

export interface SkinModeTokens {
  readonly light: Readonly<Record<`--mw-${string}`, string>>;
  readonly dark: Readonly<Record<`--mw-${string}`, string>>;
}

export interface DesignTokenBundle {
  readonly schemaVersion: "moonwitness-design-tokens/v1";
  readonly defaultSkinId: BuiltinSkinId;
  readonly skins: readonly SkinMetadata[];
  readonly tokens: readonly DesignTokenEntry[];
  readonly skinTokens?: Readonly<Record<BuiltinSkinId, SkinModeTokens>>;
}

export interface TokenParityReport {
  readonly valid: boolean;
  readonly missingLightVariables: readonly string[];
  readonly missingDarkVariables: readonly string[];
  readonly hasExternalCdnFonts: boolean;
}

type TokenSeed = readonly [
  name: string,
  value: string,
  category: DesignTokenCategory,
  darkValue?: string,
];

const CORE_TOKEN_SEEDS: readonly TokenSeed[] = [
  ["paper-cream", "#f3efe4", "color"],
  ["ink-black", "#0d0d0d", "color"],
  ["ink-panel", "#17171a", "color"],
  ["paper", "#f3efe4", "color", "#0e0e10"],
  ["paper-raised", "#fffdf6", "color", "#17171a"],
  ["ink", "#0d0d0d", "color", "#f3efe4"],
  ["ink-soft", "#3a3a36", "color", "#c9c5b8"],
  ["ink-faint", "#59574e", "color", "#9b988f"],
  ["color-ink-muted", "#59574e", "color", "#9b988f"],
  ["signal-blue", "#00b8f0", "color"],
  ["cyan", "#00b8f0", "color"],
  ["night", "#0d0d0d", "color"],
  ["night-soft", "#121216", "color"],
  ["night-raised", "#17171a", "color"],
  ["night-blue", "#092c49", "color"],
  ["night-magenta", "#421027", "color"],
  [
    "night-outline",
    "color-mix(in srgb, var(--mw-paper-cream) 22%, transparent)",
    "color",
  ],
  ["paper-highlight", "#e3dfd4", "color"],
  ["paper-muted", "#cbc7bd", "color"],
  ["moon", "#b6cad7", "color"],
  ["yellow", "#ffe031", "color"],
  ["magenta", "#ff2e88", "color"],
  ["violet", "#c084fc", "color"],
  ["yellow-readable", "#705900", "color", "#ffe031"],
  ["magenta-readable", "#b20f55", "color", "#ff2e88"],
  ["cyan-readable", "#00749a", "color", "#00b8f0"],
  ["violet-readable", "#6d28d9", "color", "#c084fc"],
  ["on-accent", "#0d0d0d", "color"],
  ["on-magenta", "#0d0d0d", "color"],
  ["on-violet", "#0d0d0d", "color"],
  ["halftone-dot", "color-mix(in srgb, #0d0d0d 13%, transparent)", "color", "color-mix(in srgb, #f3efe4 9%, transparent)"],
  ["highlight", "#ffffff", "color"],
  ["background", "#f3efe4", "color", "#0e0e10"],
  ["foreground", "#0d0d0d", "color", "#f3efe4"],
  ["surface", "#fffdf6", "color", "#17171a"],
  ["surface-foreground", "#0d0d0d", "color", "#f3efe4"],
  ["popover", "#fffdf6", "color", "#17171a"],
  ["popover-foreground", "#0d0d0d", "color", "#f3efe4"],
  ["primary", "#ffe031", "color", "#ffe031"],
  ["primary-foreground", "#0d0d0d", "color"],
  ["secondary", "#f3efe4", "color", "#0e0e10"],
  ["secondary-foreground", "#0d0d0d", "color", "#f3efe4"],
  ["muted", "#e7e2d4", "color", "#232327"],
  ["muted-foreground", "#3a3a36", "color", "#c9c5b8"],
  ["accent", "#ffe031", "color"],
  ["accent-foreground", "#0d0d0d", "color"],
  ["interactive-accent", "var(--mw-magenta)", "color"],
  ["error", "#b42318", "color", "#fda29b"],
  ["on-error", "#fffdf6", "color", "#0d0d0d"],
  ["destructive", "#b42318", "color", "#fda29b"],
  ["destructive-foreground", "#fffdf6", "color", "#0d0d0d"],
  ["border", "#0d0d0d", "color", "#f3efe4"],
  ["border-strong", "#0d0d0d", "color", "#f3efe4"],
  [
    "border-subtle",
    "color-mix(in srgb, var(--mw-ink) 45%, var(--mw-paper))",
    "color",
  ],
  ["input", "#0d0d0d", "color", "#f3efe4"],
  ["focus", "#0d0d0d", "color", "#f3efe4"],
  ["backdrop", "color-mix(in srgb, #0d0d0d 50%, transparent)", "color"],
  ["success", "#166534", "color"],
  ["on-success", "#fffdf6", "color"],
  ["warning", "#facc15", "color"],
  ["on-warning", "#0d0d0d", "color"],
  ["warning-readable", "#705900", "color", "#facc15"],
  ["success-readable", "#166534", "color", "#86efac"],
  ["info", "#175cd3", "color"],
  ["on-info", "#fffdf6", "color"],
  ["chart-1", "#476a2a", "color"],
  ["chart-2", "#ff2e88", "color"],
  ["chart-3", "#176b87", "color"],
  ["chart-4", "#936a22", "color"],
  ["chart-5", "#76519b", "color"],
  ["brand-crimson", "#D1132A", "color"],
  ["signal-crimson", "#9F1022", "color"],
  [
    "font-display",
    "'Anton', 'MoonWitness Grunge', Impact, 'Arial Narrow', sans-serif",
    "typography",
  ],
  [
    "font-grunge",
    "'MoonWitness Grunge', 'Road Rage', Impact, 'Arial Narrow', sans-serif",
    "typography",
  ],
  [
    "font-condensed",
    "'MoonWitness Grunge', 'Road Rage', Impact, 'Arial Narrow', sans-serif",
    "typography",
  ],
  [
    "font-brush",
    "'Road Rage', 'MoonWitness Grunge', Impact, 'Arial Narrow', sans-serif",
    "typography",
  ],
  [
    "font-sans",
    "'Space Grotesk', ui-sans-serif, system-ui, sans-serif",
    "typography",
  ],
  [
    "font-mono",
    "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
    "typography",
  ],
  ["font-size-2xs", "0.75rem", "typography"],
  ["font-size-xs", "0.75rem", "typography"],
  ["font-size-sm", "0.875rem", "typography"],
  ["font-size-md", "1rem", "typography"],
  ["font-size-lg", "1.125rem", "typography"],
  ["font-size-xl", "1.25rem", "typography"],
  ["font-size-2xl", "1.5rem", "typography"],
  ["line-height-tight", "1.2", "typography"],
  ["line-height-normal", "1.5", "typography"],
  ["avatar-size", "2.5rem", "spacing"],
  ["space-1", "0.25rem", "spacing"],
  ["space-2", "0.5rem", "spacing"],
  ["space-3", "0.75rem", "spacing"],
  ["space-4", "1rem", "spacing"],
  ["space-6", "1.5rem", "spacing"],
  ["space-8", "2rem", "spacing"],
  ["panel-gap-compact", "0.375rem", "spacing"],
  ["panel-gap-comfortable", "0.75rem", "spacing"],
  ["panel-padding-compact", "0.625rem", "spacing"],
  ["panel-padding-comfortable", "1rem", "spacing"],
  ["frame-width", "2px", "spacing"],
  ["torn-safe-inset", "0.75rem", "spacing"],
  ["decorative-rotation", "1.5deg", "effect"],
  ["radius-xs", "2px", "radius"],
  ["radius-sm", "0.125rem", "radius"],
  ["radius-md", "0.25rem", "radius"],
  ["radius-lg", "0.5rem", "radius"],
  ["radius-full", "9999px", "radius"],
  ["shadow-ink", "3px 3px 0 0 var(--mw-ink)", "shadow"],
  ["shadow-ink-lg", "6px 6px 0 0 var(--mw-ink)", "shadow"],
  ["shadow-accent-cyan", "4px 4px 0 var(--mw-cyan)", "shadow"],
  ["shadow-accent-magenta", "4px 4px 0 var(--mw-magenta)", "shadow"],
  ["comic-border-width", "2px", "spacing"],
  ["comic-gutter", "0.75rem", "spacing"],
  ["shadow-comic", "4px 4px 0 0 var(--mw-ink)", "shadow"],
  ["dna-skew", "-8deg", "effect"],
  ["dna-halftone-size", "7px", "effect"],
  ["dna-halftone-opacity", "0.16", "effect"],
  ["dna-cel-highlight", "color-mix(in srgb, #ffffff 38%, transparent)", "color"],
  ["dna-border-heavy", "3px", "spacing"],
  ["dna-speedline-opacity", "0.22", "effect"],
  ["dna-chromatic-x", "3px", "effect"],
  ["anime-skin", "#fad7bf", "color"],
  ["anime-skin-shade", "#deb094", "color"],
  ["anime-skin-highlight", "#fff0e5", "color"],
  ["motion-pop", "180ms", "motion"],
  ["motion-fast", "120ms", "motion"],
  ["motion-normal", "160ms", "motion"],
  ["motion-slow", "220ms", "motion"],
  ["motion-delay", "200ms", "motion"],
  ["motion-draw", "700ms", "motion"],
  ["motion-effect", "1200ms", "motion"],
  ["motion-pulse", "1600ms", "motion"],
  ["motion-progress", "1400ms", "motion"],
  ["motion-spin", "800ms", "motion"],
  ["motion-anime-snap", "180ms", "motion"],
  ["motion-anime-slash", "360ms", "motion"],
  ["motion-anime-burst", "480ms", "motion"],
  ["motion-grunge-jitter", "900ms", "motion"],
  [
    "shadow-anime-impact",
    "4px 4px 0 0 var(--mw-ink), 7px 7px 0 0 var(--mw-magenta)",
    "shadow",
  ],
  ["grunge-grain-opacity", "0.14", "effect"],
  [
    "grunge-clip-rough",
    "polygon(0.5% 1.8%, 9% 0%, 21% 1.6%, 35% 0.2%, 49% 1.5%, 64% 0%, 79% 1.4%, 92% 0.2%, 99.6% 1.2%, 100% 19%, 98.8% 38%, 100% 59%, 99% 81%, 99.7% 99%, 84% 100%, 67% 98.6%, 48% 100%, 31% 98.8%, 14% 100%, 0.4% 98.7%, 1% 77%, 0% 54%, 1.1% 29%)",
    "effect",
  ],
  [
    "grunge-clip-jagged",
    "polygon(0% 8%, 7% 0%, 16% 6%, 28% 0%, 42% 5%, 56% 0%, 71% 6%, 85% 0%, 96% 4%, 100% 14%, 98% 35%, 100% 58%, 97% 84%, 100% 96%, 89% 100%, 74% 95%, 58% 100%, 41% 96%, 23% 100%, 8% 95%, 0% 99%, 2% 72%, 0% 45%)",
    "effect",
  ],
  [
    "grunge-clip-tape",
    "polygon(1.2% 6%, 14% 0%, 31% 4%, 52% 0%, 73% 5%, 90% 0%, 99.2% 7%, 98.4% 48%, 100% 92%, 86% 100%, 66% 95%, 44% 100%, 22% 96%, 0.8% 99%, 1.6% 54%)",
    "effect",
  ],
  [
    "grunge-clip-torn-card",
    "polygon(0.8% 1.4%, 11% 0%, 24% 1.1%, 39% 0%, 56% 1.2%, 72% 0%, 87% 1%, 99.3% 0.4%, 100% 17%, 99.1% 39%, 100% 62%, 99.2% 83%, 99.6% 99%, 85% 100%, 68% 98.8%, 49% 100%, 29% 98.9%, 12% 100%, 0.5% 98.8%, 1% 76%, 0% 51%, 0.9% 25%)",
    "effect",
  ],
  [
    "grunge-clip-brush-btn",
    "polygon(0.4% 14%, 9% 2%, 22% 10%, 37% 0%, 54% 8%, 71% 1%, 87% 7%, 100% 0%, 96% 32%, 100% 60%, 94% 96%, 76% 89%, 57% 100%, 35% 91%, 15% 100%, 0% 95%, 4% 62%, 0% 36%)",
    "effect",
  ],
  [
    "chalk-mask",
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 100' preserveAspectRatio='none'%3E%3Cpath d='M0.5 0.5L28 0.2 58 0.8 92 0.2 128 0.8 166 0.2 199.5 0.5 199.2 26 199.8 54 199.2 80 199.5 99.5 164 99.2 126 99.8 88 99.2 48 99.8 14 99.2 0.5 99.5 0.8 70 0.2 40 0.8 14Z' fill='none' stroke='%23000' stroke-width='2.2' vector-effect='non-scaling-stroke' stroke-dasharray='26 3 10 2 34 4'/%3E%3Cpath d='M2 1.2L52 0.8M78 0.8L128 1.2M154 0.8L196 1.2M4 98.8L62 99.2M100 98.8L148 99.2M172 99.2L198 98.6M1.2 22L0.8 56M198.8 28L199.2 66' fill='none' stroke='%23000' stroke-width='2.2' vector-effect='non-scaling-stroke' stroke-dasharray='9 4 4 5'/%3E%3C/svg%3E\")",
    "effect",
  ],
  [
    "grunge-clip-notched",
    "polygon(0.6% 0%, 99.4% 0%, 100% 4%, 99.6% 96%, 99% 100%, 0.8% 100%, 0% 95%, 0.4% 5%)",
    "effect",
  ],
  ["grunge-radius-hand", "3px 1px 4px 1px / 1px 4px 2px 3px", "radius"],
  ["surface-muted", "#e7e2d4", "color", "#232327"],
  ["surface-elevated", "#fffdf6", "color", "#17171a"],
  ["error-readable", "#b42318", "color", "#fda29b"],
  ["font-size-base", "1rem", "typography"],
  ["space-5", "1.25rem", "spacing"],
  ["shadow-ink-sm", "2px 2px 0 0 var(--mw-ink)", "shadow", "2px 2px 0 0 var(--mw-ink)"],
  ["motion-ease-standard", "cubic-bezier(0.2, 0.8, 0.2, 1)", "motion"],
  ["anime-ink", "#111116", "color"],
  ["anime-face", "#f8ece0", "color"],
  ["anime-highlight", "#ffffff", "color"],
  ["fx-flash", "color-mix(in srgb, #ffffff 35%, transparent)", "color"],
  ["fx-chromatic-pulse", "linear-gradient( 90deg, color-mix(in srgb, #ff2e88 22%, transparent), transparent 45%, color-mix(in srgb, #00d4ff 22%, transparent))", "effect"],
  ["fx-speedlines-burst", "radial-gradient( circle, transparent 42%, color-mix(in srgb, #ff2e88 28%, transparent) 100%)", "effect"],
  ["fx-vignette", "radial-gradient( circle, transparent 50%, color-mix(in srgb, #0a0a10 45%, transparent) 100%)", "effect"],
  ["motion-ease", "cubic-bezier(0.2, 0.8, 0.2, 1)", "motion"],
  ["motion-ease-emphasis", "cubic-bezier(0.34, 1.56, 0.64, 1)", "motion"],
  ["layer-base", "0", "layer"],
  ["layer-raised", "10", "layer"],
  ["layer-sticky", "20", "layer"],
  ["layer-overlay", "40", "layer"],
  ["layer-dialog", "50", "layer"],
  ["layer-popover", "55", "layer"],
  ["layer-toast", "60", "layer"],
  ["motion-scale", "1", "motion"],
];

/** Canonical MoonWitness design tokens aligned with `tokens.css` plus ROCKSOUL crimson accents. */
export const CORE_DESIGN_TOKENS: readonly DesignTokenEntry[] = Object.freeze(
  CORE_TOKEN_SEEDS.map(([name, value, category, darkValue]) =>
    Object.freeze({
      name,
      cssVariable: `--mw-${name}` as const,
      value,
      ...(darkValue !== undefined ? { darkValue } : {}),
      category,
    }),
  ),
);

export { BUILTIN_SKINS, DEFAULT_SKIN_ID };
export type { BuiltinSkinId, SkinMetadata } from "./themes/types.js";

export function resolveW3cType(
  entry: Pick<DesignTokenEntry, "name" | "value" | "category">,
): string {
  switch (entry.category) {
    case "color":
      return "color";
    case "spacing":
      return "dimension";
    case "radius":
      return entry.name === "grunge-radius-hand" ? "string" : "dimension";
    case "motion":
      if (entry.value.endsWith("ms") || entry.value.endsWith("s"))
        return "duration";
      if (entry.value.startsWith("cubic-bezier(")) return "cubicBezier";
      return "number";
    case "typography":
      if (entry.name.startsWith("font-size-")) return "dimension";
      if (entry.name.startsWith("line-height-")) return "number";
      return "fontFamily";
    default:
      return "string";
  }
}

export const TOKEN_BY_VAR: ReadonlyMap<string, DesignTokenEntry> = new Map(
  CORE_DESIGN_TOKENS.map((entry) => [entry.cssVariable, entry]),
);
