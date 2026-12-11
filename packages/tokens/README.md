# @moonwitness/design-tokens

Canonical, **framework-agnostic** MoonWitness design tokens — colour, spacing,
typography, radii, elevation, motion — plus exporters for CSS custom properties,
W3C Design Tokens JSON, and Tailwind `theme.extend`.

**Zero React.** No component runtime, no peer dependency on
`@moonwitness/ui`. Safe in Node scripts, build tools, design tooling, CLIs, and
any framework (Vue, Svelte, Astro, plain HTML).

```bash
bun add @moonwitness/design-tokens
```

## Quick start

```ts
import {
  CORE_DESIGN_TOKENS,
  exportTokensToCssVariables,
  exportTokensToW3cJson,
  exportTailwindThemeExtend,
} from "@moonwitness/design-tokens";

// CSS custom properties
console.log(exportTokensToCssVariables());

// W3C Design Tokens Community Group format
console.log(JSON.stringify(exportTokensToW3cJson(), null, 2));

// Tailwind theme.extend object
console.log(exportTailwindThemeExtend());
```

## Skins

Ten built-in skins ship with tokens for both light and dark modes:

`moonwitness-ink` (default), `moonwitness-compact`,
`moonwitness-high-contrast`, `moonwitness-riot`, `cartoon-pop`, `arcade-neon`,
`clean-motion`, `cozy-rpg`, `doodlebook`, `avatar-tactile`.

```ts
import {
  BUILTIN_SKINS,
  BUILTIN_SKIN_TOKENS,
  DEFAULT_SKIN_ID,
  exportSkinsToCssVariables,
  exportSkinTokensToW3cJson,
} from "@moonwitness/design-tokens";

console.log(DEFAULT_SKIN_ID);              // "moonwitness-ink"
console.log(BUILTIN_SKINS.map((s) => s.id));
console.log(exportSkinsToCssVariables());  // one CSS block per skin + mode
```

## API

| Export | Purpose |
| --- | --- |
| `CORE_DESIGN_TOKENS` | Flat list of every core token entry |
| `TOKEN_BY_VAR` | `Map` from `--mw-*` custom property to its token entry |
| `BUILTIN_SKINS` | Frozen skin metadata (id, label, modes, densities, swatch) |
| `BUILTIN_SKIN_TOKENS` | Per-skin, per-mode token values |
| `DEFAULT_SKIN_ID` | `"moonwitness-ink"` |
| `exportDesignTokenBundle()` | One object with everything, versioned by schema |
| `exportTokensToCssVariables()` | `:root { --mw-*: … }` |
| `exportSkinsToCssVariables()` | `[data-skin="…"]` blocks for every skin |
| `exportTokensToW3cJson()` | W3C DTCG JSON |
| `exportSkinTokensToW3cJson()` | Per-skin W3C DTCG JSON |
| `exportTailwindThemeExtend()` | Tailwind v4 `theme.extend` object |
| `parseTokensFromCss()` | Parse `--mw-*` declarations back out of CSS |
| `verifyTokenParity()` | Compare CSS source against the TS token seeds |
| `getCssVariableRef()` | `--mw-color-ink` → `var(--mw-color-ink)` |
| `hasExternalCdnFontImport()` | Detect remote font imports in CSS |
| `resolveW3cType()` | Map a token category to its DTCG `$type` |

Riot palette lives on its own subpath:

```ts
import { RIOT_PALETTE } from "@moonwitness/design-tokens/riot-palette";
```

## Single source of truth

This package **owns no token values**. `packages/ui` in the
[A-L-L-A-H/mw-design](https://github.com/A-L-L-A-H/mw-design) monorepo is
authoritative — `packages/ui/src/styles/tokens.css` and the token seed modules
are the only places a human edits a value, and `scripts/lint-repo.mjs` enforces
that no other file reintroduces raw colour literals.

At build time `scripts/sync-token-sources.mjs` copies the React-free token
modules into `src/generated/` (git-ignored), and `tsc` compiles them into
`dist/`. That is why the published tarball is self-contained: nothing in `dist`
imports outside the package directory, and nothing reaches React.

The build fails if either invariant breaks:

```bash
bun run scripts/verify-token-purity.mjs   # no React anywhere in the token graph
bun run scripts/verify-publishable.mjs    # tarball is installable from npm
```

## Licence

MIT © A-L-L-A-H
