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

import { CORE_DESIGN_TOKENS } from "./token-seeds.js";

const tokenNames = (...categories: string[]) =>
  CORE_DESIGN_TOKENS.filter((entry) => categories.includes(entry.category)).map(
    (entry) => entry.cssVariable,
  );

export const COLOR_TOKENS: readonly string[] = tokenNames("color");
export const SPACING_TOKENS: readonly string[] = tokenNames(
  "spacing",
  "radius",
  "shadow",
);
export const TYPOGRAPHY_TOKENS: readonly string[] = tokenNames("typography");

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
