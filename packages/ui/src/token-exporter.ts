export type DesignTokenCategory =
  | "color"
  | "spacing"
  | "radius"
  | "shadow"
  | "typography";

export interface DesignTokenEntry {
  readonly name: string;
  readonly cssVariable: string;
  readonly category: DesignTokenCategory;
  readonly value: string;
  readonly darkValue?: string;
  readonly description?: string;
}

export const CORE_DESIGN_TOKENS: readonly DesignTokenEntry[] = [
  { name: "ink", cssVariable: "--mw-ink", category: "color", value: "#0a0b12", darkValue: "#f8f7f2", description: "Primary zine ink color (light/dark adaptive)" },
  { name: "paper", cssVariable: "--mw-paper", category: "color", value: "#f3efe4", darkValue: "#0b0d17", description: "Primary editorial paper canvas" },
  { name: "night", cssVariable: "--mw-night", category: "color", value: "#05060b", darkValue: "#05060b", description: "Deep obsidian sanctuary backdrop" },
  { name: "moon", cssVariable: "--mw-moon", category: "color", value: "#f7f5ee", darkValue: "#f7f5ee", description: "Warm lunar paper text on obsidian" },
  { name: "background", cssVariable: "--mw-background", category: "color", value: "#f3efe4", darkValue: "#0b0d17", description: "Primary page background" },
  { name: "foreground", cssVariable: "--mw-foreground", category: "color", value: "#0a0b12", darkValue: "#f8f7f2", description: "Primary text ink" },
  { name: "surface", cssVariable: "--mw-surface", category: "color", value: "#fbf8f0", darkValue: "#121524", description: "Card and panel surface" },
  { name: "surface-elevated", cssVariable: "--mw-surface-elevated", category: "color", value: "#ffffff", darkValue: "#191e32", description: "Raised popover/control surface" },
  { name: "surface-muted", cssVariable: "--mw-surface-muted", category: "color", value: "#e8e2d3", darkValue: "#171c2e", description: "Muted neutral surface alias" },
  { name: "muted", cssVariable: "--mw-muted", category: "color", value: "#e8e2d3", darkValue: "#171c2e", description: "Subtle neutral container" },
  { name: "muted-foreground", cssVariable: "--mw-muted-foreground", category: "color", value: "#4c5162", darkValue: "#a9afc3", description: "Secondary metadata text" },
  { name: "primary", cssVariable: "--mw-primary", category: "color", value: "#0a0b12", darkValue: "#ffe600", description: "Primary interactive fill" },
  { name: "primary-foreground", cssVariable: "--mw-primary-foreground", category: "color", value: "#fbf8f0", darkValue: "#0a0b12", description: "Text on primary fill" },
  { name: "magenta", cssVariable: "--mw-magenta", category: "color", value: "#ff148a", darkValue: "#ff148a", description: "Signature RockSoul riot magenta accent" },
  { name: "cyan", cssVariable: "--mw-cyan", category: "color", value: "#00e5ff", darkValue: "#00e5ff", description: "Tactical Sidra signal cyan" },
  { name: "yellow", cssVariable: "--mw-yellow", category: "color", value: "#ffe600", darkValue: "#ffe600", description: "Empire highlighter yellow" },
  { name: "success", cssVariable: "--mw-success", category: "color", value: "#15803d", darkValue: "#22c55e", description: "Positive confirmation state" },
  { name: "warning", cssVariable: "--mw-warning", category: "color", value: "#b45309", darkValue: "#f59e0b", description: "Caution state" },
  { name: "info", cssVariable: "--mw-info", category: "color", value: "#0369a1", darkValue: "#00e5ff", description: "Informational notice" },
  { name: "destructive", cssVariable: "--mw-destructive", category: "color", value: "#be123c", darkValue: "#f43f5e", description: "Destructive action and error state" },
  { name: "border", cssVariable: "--mw-border", category: "color", value: "#1e212b", darkValue: "#3a4054", description: "Default structural ink border" },
  { name: "focus", cssVariable: "--mw-focus", category: "color", value: "#00e5ff", darkValue: "#00e5ff", description: "Keyboard focus outline ring" },

  { name: "space-2", cssVariable: "--mw-space-2", category: "spacing", value: "0.5rem" },
  { name: "space-3", cssVariable: "--mw-space-3", category: "spacing", value: "0.75rem" },
  { name: "space-4", cssVariable: "--mw-space-4", category: "spacing", value: "1rem" },
  { name: "panel-padding-comfortable", cssVariable: "--mw-panel-padding-comfortable", category: "spacing", value: "1.15rem" },

  { name: "radius-xs", cssVariable: "--mw-radius-xs", category: "radius", value: "2px" },
  { name: "radius-sm", cssVariable: "--mw-radius-sm", category: "radius", value: "4px" },
  { name: "radius-md", cssVariable: "--mw-radius-md", category: "radius", value: "6px" },

  { name: "shadow-ink", cssVariable: "--mw-shadow-ink", category: "shadow", value: "3px 3px 0 #0a0b12", darkValue: "3px 3px 0 #05060b" },
  { name: "shadow-ink-lg", cssVariable: "--mw-shadow-ink-lg", category: "shadow", value: "6px 6px 0 #0a0b12", darkValue: "6px 6px 0 #05060b" },
  { name: "shadow-anime-impact", cssVariable: "--mw-shadow-anime-impact", category: "shadow", value: "5px 5px 0 #ff148a", darkValue: "5px 5px 0 #ff148a" },

  { name: "font-display", cssVariable: "--mw-font-display", category: "typography", value: '"Anton", "MoonWitness Grunge", Impact, sans-serif' },
  { name: "font-brush", cssVariable: "--mw-font-brush", category: "typography", value: '"Road Rage", "MoonWitness Grunge", Impact, cursive' },
  { name: "font-sans", cssVariable: "--mw-font-sans", category: "typography", value: '"Space Grotesk", system-ui, sans-serif' },
  { name: "font-mono", cssVariable: "--mw-font-mono", category: "typography", value: '"JetBrains Mono", ui-monospace, monospace' },
  { name: "font-size-2xl", cssVariable: "--mw-font-size-2xl", category: "typography", value: "1.875rem" },
  { name: "line-height-tight", cssVariable: "--mw-line-height-tight", category: "typography", value: "1.12" },
  { name: "line-height-normal", cssVariable: "--mw-line-height-normal", category: "typography", value: "1.5" },
];

export type TokenCategory = "colors" | "spacing" | "typography";
export type TokenExportFormat = "css" | "json" | "tailwind";

export interface ActiveDesignTokenSnapshot {
  meta: {
    theme: string;
    skin: string;
    density: string;
  };
  colors: Record<string, string>;
  spacing: Record<string, string>;
  typography: Record<string, string>;
}

const TOKENS_BY_CATEGORY = (
  ...categories: readonly DesignTokenEntry["category"][]
) => CORE_DESIGN_TOKENS.filter((entry) => categories.includes(entry.category));

export const COLOR_TOKENS: readonly string[] = TOKENS_BY_CATEGORY("color").map(
  (t) => t.cssVariable,
);
export const SPACING_TOKENS: readonly string[] = TOKENS_BY_CATEGORY(
  "spacing",
  "radius",
  "shadow",
).map((t) => t.cssVariable);
export const TYPOGRAPHY_TOKENS: readonly string[] = TOKENS_BY_CATEGORY(
  "typography",
).map((t) => t.cssVariable);

const CANONICAL_TOKENS: ReadonlyMap<string, DesignTokenEntry> = new Map(
  CORE_DESIGN_TOKENS.map((entry) => [entry.cssVariable, entry]),
);

function resolveCanonicalValue(token: string, isDark: boolean): string {
  const entry = CANONICAL_TOKENS.get(token);
  if (!entry) return `var(${token})`;
  return (isDark && entry.darkValue) || entry.value;
}

function readTokenGroup(
  tokens: readonly string[],
  computed: CSSStyleDeclaration | null,
  isDark: boolean,
): Record<string, string> {
  const entries: Record<string, string> = {};
  for (const token of tokens) {
    const raw = computed?.getPropertyValue(token).trim();
    entries[token] = raw || resolveCanonicalValue(token, isDark);
  }
  return entries;
}

export function collectActiveDesignTokens(
  root: HTMLElement | null = typeof document !== "undefined"
    ? document.documentElement
    : null,
): ActiveDesignTokenSnapshot {
  const computed =
    root && typeof window !== "undefined"
      ? window.getComputedStyle(root)
      : null;
  const theme =
    root?.dataset.theme ||
    (root?.classList.contains("high-contrast")
      ? "high-contrast"
      : root?.classList.contains("dark")
        ? "dark"
        : "light");
  const skin = root?.dataset.skin || "empire-of-light";
  const density = root?.dataset.density || "comfortable";

  const isDark = theme === "dark" || theme === "high-contrast";
  return {
    meta: { theme, skin, density },
    colors: readTokenGroup(COLOR_TOKENS, computed, isDark),
    spacing: readTokenGroup(SPACING_TOKENS, computed, isDark),
    typography: readTokenGroup(TYPOGRAPHY_TOKENS, computed, isDark),
  };
}

export function formatTokensAsCss(
  snapshot: ActiveDesignTokenSnapshot,
  categories: readonly TokenCategory[] = ["colors", "spacing", "typography"],
): string {
  const activeSet = new Set(categories);
  const blocks: string[] = [
    `/* MoonWitness Design Tokens — theme: ${snapshot.meta.theme}, skin: ${snapshot.meta.skin}, density: ${snapshot.meta.density} */`,
    ":root {",
  ];

  const appendGroup = (heading: string, tokens: Record<string, string>) => {
    blocks.push(`  /* ${heading} */`);
    for (const [name, value] of Object.entries(tokens)) {
      blocks.push(`  ${name}: ${value};`);
    }
    blocks.push("");
  };

  if (activeSet.has("colors")) appendGroup("Colors", snapshot.colors);
  if (activeSet.has("spacing"))
    appendGroup("Spacing, Radii & Shadows", snapshot.spacing);
  if (activeSet.has("typography"))
    appendGroup("Typography", snapshot.typography);

  if (blocks[blocks.length - 1] === "") {
    blocks.pop();
  }
  blocks.push("}");
  return `${blocks.join("\n")}\n`;
}

export function formatTokensAsJson(
  snapshot: ActiveDesignTokenSnapshot,
  categories: readonly TokenCategory[] = ["colors", "spacing", "typography"],
): string {
  const activeSet = new Set(categories);
  const payload: Record<string, unknown> = {
    meta: { ...snapshot.meta },
  };
  if (activeSet.has("colors")) payload.colors = snapshot.colors;
  if (activeSet.has("spacing")) payload.spacing = snapshot.spacing;
  if (activeSet.has("typography")) payload.typography = snapshot.typography;
  return `${JSON.stringify(payload, null, 2)}\n`;
}

export function formatTokensAsTailwindTheme(
  snapshot: ActiveDesignTokenSnapshot,
  categories: readonly TokenCategory[] = ["colors", "spacing", "typography"],
): string {
  const activeSet = new Set(categories);
  const lines: string[] = [
    `/* MoonWitness Tailwind v4 @theme — theme: ${snapshot.meta.theme}, skin: ${snapshot.meta.skin}, density: ${snapshot.meta.density} */`,
    "@theme {",
  ];
  if (activeSet.has("colors")) {
    for (const [name, value] of Object.entries(snapshot.colors)) {
      const key = name.replace(/^--mw-/, "");
      lines.push(`  --color-mw-${key}: ${value};`);
    }
  }
  if (activeSet.has("spacing")) {
    for (const [name, value] of Object.entries(snapshot.spacing)) {
      const key = name.replace(/^--mw-/, "");
      if (key.startsWith("radius-")) {
        lines.push(`  --radius-mw-${key.slice(7)}: ${value};`);
      } else if (key.startsWith("shadow-")) {
        lines.push(`  --shadow-mw-${key.slice(7)}: ${value};`);
      } else {
        lines.push(`  --spacing-mw-${key}: ${value};`);
      }
    }
  }
  if (activeSet.has("typography")) {
    for (const [name, value] of Object.entries(snapshot.typography)) {
      const key = name.replace(/^--mw-/, "");
      if (key.startsWith("font-size-")) {
        lines.push(`  --text-mw-${key.slice(10)}: ${value};`);
      } else if (key.startsWith("font-")) {
        lines.push(`  --font-mw-${key.slice(5)}: ${value};`);
      } else {
        lines.push(`  --leading-mw-${key}: ${value};`);
      }
    }
  }
  lines.push("}");
  return `${lines.join("\n")}\n`;
}

export function buildTokenExportFilename(
  snapshot: ActiveDesignTokenSnapshot,
  format: TokenExportFormat,
): string {
  const sanitize = (part: string) =>
    part.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  const ext = format === "tailwind" ? "tailwind.css" : format;
  return `moonwitness-tokens-${sanitize(snapshot.meta.skin)}-${sanitize(snapshot.meta.theme)}-${sanitize(snapshot.meta.density)}.${ext}`;
}

export function downloadTokenFile(
  content: string,
  filename: string,
  mimeType: string,
): void {
  if (typeof document === "undefined" || typeof URL === "undefined") return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
