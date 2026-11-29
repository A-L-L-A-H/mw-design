export type TokenCategory = "colors" | "spacing" | "typography";
export type TokenExportFormat = "css" | "json" | "tailwind";

export interface ActiveDesignTokenSnapshot {
  readonly meta: {
    readonly theme: string;
    readonly skin: string;
    readonly density: string;
  };
  readonly colors: Readonly<Record<string, string>>;
  readonly spacing: Readonly<Record<string, string>>;
  readonly typography: Readonly<Record<string, string>>;
}

const TOKEN_SNAPSHOT_VARS = {
  colors: [
    "--mw-paper-cream",
    "--mw-ink-black",
    "--mw-paper",
    "--mw-paper-raised",
    "--mw-ink",
    "--mw-ink-soft",
    "--mw-ink-faint",
    "--mw-signal-blue",
    "--mw-magenta",
    "--mw-yellow",
    "--mw-violet",
    "--mw-background",
    "--mw-foreground",
    "--mw-surface",
    "--mw-primary",
    "--mw-primary-foreground",
    "--mw-secondary",
    "--mw-secondary-foreground",
    "--mw-muted",
    "--mw-muted-foreground",
    "--mw-accent",
    "--mw-accent-foreground",
    "--mw-border",
    "--mw-focus",
  ] as const,
  spacing: [
    "--mw-space-1",
    "--mw-space-2",
    "--mw-space-3",
    "--mw-space-4",
    "--mw-space-6",
    "--mw-space-8",
    "--mw-radius-sm",
    "--mw-radius-md",
    "--mw-radius-lg",
    "--mw-radius-full",
    "--mw-shadow-ink",
    "--mw-shadow-ink-lg",
  ] as const,
  typography: [
    "--mw-font-display",
    "--mw-font-grunge",
    "--mw-font-brush",
    "--mw-font-sans",
    "--mw-font-mono",
    "--mw-font-size-2xs",
    "--mw-font-size-sm",
    "--mw-font-size-md",
    "--mw-font-size-lg",
    "--mw-font-size-xl",
    "--mw-font-size-2xl",
    "--mw-line-height-tight",
    "--mw-line-height-normal",
  ] as const,
} as const;

export const COLOR_TOKENS: readonly string[] = TOKEN_SNAPSHOT_VARS.colors;
export const SPACING_TOKENS: readonly string[] = TOKEN_SNAPSHOT_VARS.spacing;
export const TYPOGRAPHY_TOKENS: readonly string[] = TOKEN_SNAPSHOT_VARS.typography;

function readTokenGroup(
  tokens: readonly string[],
  computed: CSSStyleDeclaration | null,
): Record<string, string> {
  const entries: Record<string, string> = {};
  for (const token of tokens) {
    entries[token] = computed?.getPropertyValue(token).trim() || `var(${token})`;
  }
  return entries;
}

export function collectActiveDesignTokens(
  root: HTMLElement | null = typeof document === "undefined"
    ? null
    : document.documentElement,
): ActiveDesignTokenSnapshot {
  const computed =
    root && typeof window !== "undefined" ? window.getComputedStyle(root) : null;
  const theme =
    root?.dataset.theme ||
    (root?.classList.contains("high-contrast")
      ? "high-contrast"
      : root?.classList.contains("dark")
        ? "dark"
        : "light");
  const skin = root?.dataset.skin || "moonwitness-ink";
  const density = root?.dataset.density || "comfortable";

  return {
    meta: { theme, skin, density },
    colors: readTokenGroup(COLOR_TOKENS, computed),
    spacing: readTokenGroup(SPACING_TOKENS, computed),
    typography: readTokenGroup(TYPOGRAPHY_TOKENS, computed),
  };
}

function snapshotGroups(
  snapshot: ActiveDesignTokenSnapshot,
  categories: readonly TokenCategory[],
): readonly (readonly [string, Readonly<Record<string, string>>])[] {
  const active = new Set<string>(categories);
  const groups: (readonly [string, Readonly<Record<string, string>>])[] = [];
  if (active.has("colors")) groups.push(["Colors", snapshot.colors]);
  if (active.has("spacing"))
    groups.push(["Spacing, Radii & Shadows", snapshot.spacing]);
  if (active.has("typography")) groups.push(["Typography", snapshot.typography]);
  return groups;
}

export function formatTokensAsCss(
  snapshot: ActiveDesignTokenSnapshot,
  categories: readonly TokenCategory[] = ["colors", "spacing", "typography"],
): string {
  const lines = [
    `/* MoonWitness Design Tokens — theme: ${snapshot.meta.theme}, skin: ${snapshot.meta.skin}, density: ${snapshot.meta.density} */`,
    ":root {",
  ];
  for (const [heading, tokens] of snapshotGroups(snapshot, categories)) {
    lines.push(`  /* ${heading} */`);
    for (const [name, value] of Object.entries(tokens)) {
      lines.push(`  ${name}: ${value};`);
    }
    lines.push("");
  }
  if (lines[lines.length - 1] === "") lines.pop();
  lines.push("}");
  return `${lines.join("\n")}\n`;
}

export function formatTokensAsJson(
  snapshot: ActiveDesignTokenSnapshot,
  categories: readonly TokenCategory[] = ["colors", "spacing", "typography"],
): string {
  const active = new Set<string>(categories);
  const payload: Record<string, unknown> = { meta: { ...snapshot.meta } };
  if (active.has("colors")) payload.colors = snapshot.colors;
  if (active.has("spacing")) payload.spacing = snapshot.spacing;
  if (active.has("typography")) payload.typography = snapshot.typography;
  return `${JSON.stringify(payload, null, 2)}\n`;
}

export function formatTokensAsTailwindTheme(
  snapshot: ActiveDesignTokenSnapshot,
  categories: readonly TokenCategory[] = ["colors", "spacing", "typography"],
): string {
  const lines = [
    `/* MoonWitness Tailwind v4 @theme — theme: ${snapshot.meta.theme}, skin: ${snapshot.meta.skin}, density: ${snapshot.meta.density} */`,
    "@theme {",
  ];
  const active = new Set<string>(categories);
  if (active.has("colors")) {
    for (const [name, value] of Object.entries(snapshot.colors)) {
      lines.push(`  --color-mw-${name.replace(/^--mw-/, "")}: ${value};`);
    }
  }
  if (active.has("spacing")) {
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
  if (active.has("typography")) {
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
