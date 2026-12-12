import {
  BUILTIN_SKINS,
  CORE_DESIGN_TOKENS,
  DEFAULT_SKIN_ID,
  TOKEN_BY_VAR,
  resolveW3cType,
  type BuiltinSkinId,
  type DesignTokenBundle,
  type DesignTokenEntry,
  type SkinModeTokens,
  type TokenParityReport,
  type W3cDesignTokenNode,
} from "./token-seeds.js";
import { BUILTIN_SKIN_TOKENS } from "./skin-tokens.js";

export { BUILTIN_SKIN_TOKENS } from "./skin-tokens.js";
export {
  BUILTIN_SKINS,
  DEFAULT_SKIN_ID,
} from "./token-seeds.js";
export type {
  BuiltinSkinId,
  DesignTokenBundle,
  DesignTokenCategory,
  DesignTokenEntry,
  SkinMetadata,
  SkinModeTokens,
  TokenParityReport,
  W3cDesignTokenNode,
} from "./token-seeds.js";

function freezeSkinMode(
  light: Record<`--mw-${string}`, string>,
  dark: Record<`--mw-${string}`, string>,
): SkinModeTokens {
  return Object.freeze({
    light: Object.freeze(light),
    dark: Object.freeze(dark),
  });
}

interface CssRuleBlock {
  readonly selectors: readonly string[];
  readonly body: string;
}

function splitTopLevelSelectors(prelude: string): readonly string[] {
  return prelude
    .split(",")
    .map((part) => part.replace(/\s+/g, " ").trim())
    .filter((part) => part.length > 0 && !part.startsWith("@"));
}
function extractCssRuleBlocks(cssSourceInput: string): readonly CssRuleBlock[] {
  const cssSource = cssSourceInput.replace(/\/\*[\s\S]*?\*\//gu, "");
  const blocks: CssRuleBlock[] = [];
  let index = 0;
  let depth = 0;
  let prelude = "";
  let bodyStart = -1;
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let skipAtRuleBlock = false;

  while (index < cssSource.length) {
    const ch = cssSource[index];
    const next = cssSource[index + 1];

    if (!inDoubleQuote && ch === "'" && cssSource[index - 1] !== "\\") {
      inSingleQuote = !inSingleQuote;
      if (depth === 0) prelude += ch;
      index += 1;
      continue;
    }

    if (!inSingleQuote && ch === '"' && cssSource[index - 1] !== "\\") {
      inDoubleQuote = !inDoubleQuote;
      if (depth === 0) prelude += ch;
      index += 1;
      continue;
    }

    if (!inSingleQuote && !inDoubleQuote) {
      if (ch === "{") {
        if (depth === 0) {
          skipAtRuleBlock = prelude.replace(/\s+/g, " ").trim().startsWith("@");
          bodyStart = index + 1;
        }
        depth += 1;
        index += 1;
        continue;
      }

      if (ch === "}") {
        depth -= 1;
        if (depth === 0 && bodyStart >= 0) {
          if (!skipAtRuleBlock) {
            blocks.push({
              selectors: splitTopLevelSelectors(prelude),
              body: cssSource.slice(bodyStart, index),
            });
          }
          prelude = "";
          skipAtRuleBlock = false;
          bodyStart = -1;
        } else if (depth < 0) {
          depth = 0;
        }
        index += 1;
        continue;
      }

      if (depth === 0 && ch === ";") {
        prelude = "";
        index += 1;
        continue;
      }
    }

    if (depth === 0) {
      prelude += ch;
    }
    index += 1;
  }

  return blocks;
}

function normalizeCssValue(raw: string): string {
  return raw
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^polygon\(\s+/, "polygon(")
    .replace(/\s+\)$/, ")");
}

/** Extract `--mw-*` custom property declarations from all matching top-level CSS rule blocks. */
export function parseTokensFromCss(
  sanitizedSource: string,
  selector = ":root",
): Record<string, string> {
  const normalizedTarget = selector.replace(/\s+/g, " ").trim();
  const result: Record<string, string> = {};

  for (const block of extractCssRuleBlocks(sanitizedSource)) {
    if (!block.selectors.includes(normalizedTarget)) continue;
    for (const match of block.body.matchAll(/(--mw-[\w-]+)\s*:\s*([^;]+);/gu)) {
      const varName = match[1]?.trim();
      const varValue = match[2] ? normalizeCssValue(match[2]) : "";
      if (varName && varValue) {
        result[varName] = varValue;
      }
    }
  }

  return result;
}

/** Export the complete MoonWitness design token bundle covering all 10 built-in skins. */
export function exportDesignTokenBundle(
  tokens: readonly DesignTokenEntry[] = CORE_DESIGN_TOKENS,
): DesignTokenBundle {
  return {
    schemaVersion: "moonwitness-design-tokens/v1",
    defaultSkinId: DEFAULT_SKIN_ID,
    skins: BUILTIN_SKINS,
    tokens,
    skinTokens: BUILTIN_SKIN_TOKENS,
  };
}

/** Export tokens grouped by category in W3C DTCG format (`$value`, `$type`, `$description`). */
export function exportTokensToW3cJson(
  tokens: readonly DesignTokenEntry[] = CORE_DESIGN_TOKENS,
): Record<string, Record<string, W3cDesignTokenNode>> {
  const grouped: Record<string, Record<string, W3cDesignTokenNode>> = {};
  for (const entry of tokens) {
    const group = grouped[entry.category] ?? {};
    grouped[entry.category] = group;
    group[entry.name] = {
      $value: entry.value,
      $type: resolveW3cType(entry),
      ...(entry.darkValue ? { $description: `dark: ${entry.darkValue}` } : {}),
    };
  }
  return grouped;
}

/** Export per-skin overrides for all 10 built-in skins in W3C DTCG format. */
export function exportSkinTokensToW3cJson(): Record<
  BuiltinSkinId,
  Record<string, W3cDesignTokenNode>
> {
  const out = {} as Record<BuiltinSkinId, Record<string, W3cDesignTokenNode>>;

  for (const skin of BUILTIN_SKINS) {
    const id = skin.id as BuiltinSkinId;
    const overrides = BUILTIN_SKIN_TOKENS[id];
    const group: Record<string, W3cDesignTokenNode> = {
      "swatch-background": { $value: skin.swatch.background, $type: "color" },
      "swatch-surface": { $value: skin.swatch.surface, $type: "color" },
      "swatch-foreground": { $value: skin.swatch.foreground, $type: "color" },
      "swatch-accent": { $value: skin.swatch.accent, $type: "color" },
    };

    const overrideVars = new Set<`--mw-${string}`>([
      ...(Object.keys(overrides.light) as `--mw-${string}`[]),
      ...(Object.keys(overrides.dark) as `--mw-${string}`[]),
    ]);

    for (const cssVar of overrideVars) {
      const baseToken = TOKEN_BY_VAR.get(cssVar);
      const name = baseToken?.name ?? cssVar.slice(5);
      const lightValue = overrides.light[cssVar] ?? baseToken?.value;
      const darkValue = overrides.dark[cssVar];
      if (!lightValue) continue;
      group[name] = {
        $value: lightValue,
        $type: resolveW3cType({
          name,
          value: lightValue,
          category: baseToken?.category ?? "color",
        }),
        ...(darkValue ? { $description: `dark: ${darkValue}` } : {}),
      };
    }

    out[id] = group;
  }

  return out;
}

/** Emit deterministic `:root` and `.dark` CSS custom property declarations. */
export function exportTokensToCssVariables(
  tokens: readonly DesignTokenEntry[] = CORE_DESIGN_TOKENS,
): string {
  const lightLines: string[] = [":root {"];
  const darkLines: string[] = [".dark {"];
  for (const entry of tokens) {
    lightLines.push(`  ${entry.cssVariable}: ${entry.value};`);
    if (entry.darkValue) {
      darkLines.push(`  ${entry.cssVariable}: ${entry.darkValue};`);
    }
  }
  lightLines.push("}");
  darkLines.push("}");
  return `${lightLines.join("\n")}\n\n${darkLines.join("\n")}\n`;
}

/** Emit `[data-skin]` and `[data-skin].dark` CSS override blocks for all built-in skins. */
export function exportSkinsToCssVariables(): string {
  const blocks: string[] = [];
  for (const skin of BUILTIN_SKINS) {
    const id = skin.id as BuiltinSkinId;
    if (id === DEFAULT_SKIN_ID) continue;
    const { light, dark } = BUILTIN_SKIN_TOKENS[id];
    const lightEntries = Object.entries(light);
    if (lightEntries.length > 0) {
      blocks.push(
        `[data-skin='${id}'] {\n${lightEntries.map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}`,
      );
    }
    const darkEntries = Object.entries(dark);
    if (darkEntries.length > 0) {
      blocks.push(
        `[data-skin='${id}'].dark {\n${darkEntries.map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}`,
      );
    }
  }
  return `${blocks.join("\n\n")}\n`;
}

/** Emit Tailwind theme extension maps referencing `--mw-*` custom properties. */
export function exportTailwindThemeExtend(
  tokens: readonly DesignTokenEntry[] = CORE_DESIGN_TOKENS,
): {
  colors: Record<string, string>;
  spacing: Record<string, string>;
  borderRadius: Record<string, string>;
} {
  const colors: Record<string, string> = {};
  const spacing: Record<string, string> = {};
  const borderRadius: Record<string, string> = {};

  for (const entry of tokens) {
    const varRef = `var(${entry.cssVariable})`;
    if (entry.category === "color") {
      colors[`mw-${entry.name}`] = varRef;
    } else if (entry.category === "spacing") {
      spacing[`mw-${entry.name}`] = varRef;
    } else if (entry.category === "radius") {
      borderRadius[`mw-${entry.name}`] = varRef;
    }
  }

  return { colors, spacing, borderRadius };
}

const EXTERNAL_FONT_CDN_PATTERN =
  /https?:\/\/(?:fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net|cdn\.jsdelivr\.net\/.*font)/iu;

/** Return true if a stylesheet references an external font CDN URL. */
export function hasExternalCdnFontImport(sanitizedSource: string): boolean {
  return EXTERNAL_FONT_CDN_PATTERN.test(sanitizedSource);
}

/** Return a `var(--mw-...)` CSS custom property reference for a token name. */
export function getCssVariableRef(tokenName: string): string {
  return tokenName.startsWith("--mw-")
    ? `var(${tokenName})`
    : `var(--mw-${tokenName})`;
}

/** Verify `:root` and `.dark` token parity and absence of external CDN font imports. */
export function verifyTokenParity(
  sanitizedSource: string,
  tokens: readonly DesignTokenEntry[] = CORE_DESIGN_TOKENS,
): TokenParityReport {
  const lightVars = parseTokensFromCss(sanitizedSource, ":root");
  const darkVars = parseTokensFromCss(sanitizedSource, ".dark");
  const missingLightVariables: string[] = [];
  const missingDarkVariables: string[] = [];

  for (const entry of tokens) {
    if (lightVars[entry.cssVariable] !== entry.value) {
      missingLightVariables.push(entry.cssVariable);
    }
    if (entry.darkValue && darkVars[entry.cssVariable] !== entry.darkValue) {
      missingDarkVariables.push(entry.cssVariable);
    }
  }

  const hasExternalCdnFonts = hasExternalCdnFontImport(sanitizedSource);
  return {
    valid:
      missingLightVariables.length === 0 &&
      missingDarkVariables.length === 0 &&
      !hasExternalCdnFonts,
    missingLightVariables,
    missingDarkVariables,
    hasExternalCdnFonts,
  };
}
