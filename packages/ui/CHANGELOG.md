# Changelog

All notable changes to `@moonwitness/ui` are documented in this file.

## 15.1.1 (Production Release)

### W1–W3 Production Fixes

- Imported `visual-universe.css` from `styles.css` and added scoped `.mw-ui-*` overlay rules for jagged SVG, button FX, PixelFX layer, and jagged frame without layout shift.
- Restored disabled `asChild` button tab semantics (`aria-disabled="true"`, no `tabindex="-1"` on slotted children) with `data-slot="button"` preserved on every branch; added `button.test.mjs` coverage.
- Aligned `Checkbox` `fx` prop to `PixelFxProp`, added `fxPlacement`, added Table horizontal-scroll keyboard navigation, reused a single `AudioContext` with persisted sound-enabled state, unified Theme/MoonWitness provider defaults with safe skin fallback, and added `high-contrast` to SSR `VALID_MODES`.

### Breaking / Default Changes

- Root `package.json` version is now a mirror of the release tag (`v15.1.1`); release-please and changeset configs are inert. `version-drift-check.mjs` and `sync-versions.mjs --check` enforce the train at 15.1.1.
- `files` allowlist is `["dist", "src/styles", "styles.css", "README.md", "CHANGELOG.md", "TOKENS.md", "LICENSE"]`; `./styles/visual-universe.css` is exported; `pixelfx` stays an optional peer dependency.
- `export-contract.mjs` now uses the Windows-safe `npm pack` timeout/fallback so the export contract check does not hang on large trees; Linux CI remains the tarball authority.

## 11.0.0 (Published Release)

### Production CSS, Overlays & SSR

- Shipped the W1–W3 production fixes in the published `@moonwitness/ui@11.0.0` tarball: scoped `.mw-ui-*` overlay styles (jagged SVG, button FX, PixelFX layer, jagged frame), `styles.css` import order, and the `visual-universe` stylesheet.
- Restored the disabled `asChild` button tab semantics (`aria-disabled="true"`, no `tabindex="-1"` for slotted children) and kept `data-slot="button"` on every branch.
- Replaced an undefined grunge-radius custom property with the defined `--mw-grunge-radius-hand` token so the repository lint gate stays green.

### Packaging & Release Gates

- Published tarball contains zero `.ts`/`.tsx` sources and zero `scripts/` entries: 516 files, with `styles.css`, `src/styles/components.css`, and `src/styles/visual-universe.css` present and exported.
- `verify-publishable.mjs`, `css-consumer-smoke.mjs`, and `export-contract.mjs` enforce the tarball boundary, required CSS exports, overlay selectors, and `@moonwitness/assets` export parity.

## 1.0.0-rc.1

### Security & SSR

- Added `sanitizeUrl()` helper (`@moonwitness/ui` and `@moonwitness/ui/lib/sanitize-url`) blocking unsafe URL schemes (`javascript:`, `data:`, `vbscript:`, control characters, and protocol-relative URLs) in `Breadcrumbs` and `UpdateBanner`.
- Added SSR document guard in `ToastHost` so server rendering never throws when `document` is undefined.
- Synchronized `ThemeProvider` and `createSkinInitScript()` around `DEFAULT_THEME_STORAGE_KEY` (`'mw-ui-theme'`), supporting `light`, `dark`, and `high-contrast` modes, `data-theme`, `data-skin`, `data-density`, `.dark`, `.high-contrast`, and legacy key fallback.

### Standalone CSS & React Compatibility

- Migrated all remaining Tailwind-dependent overlays and controls (`Dialog`, `Sheet`, `Popover`, `Tooltip`, `Select`, `DropdownMenu`, `Command`, `Label`, `MetricTile`, `ModePicker`, `LogConsole`, `UpdateBanner`, `SoundToggle`) to pure scoped `.mw-ui-*` rules in `@moonwitness/ui/components.css`. Consumers no longer need Tailwind CSS to render any component.
- Added `'use client'` directives across all interactive and Radix-backed components for seamless React Server Components (Next.js App Router) adoption.
- Added `forwardRef` and `displayName` support across migrated controls and overlays.
- Expanded root barrel (`@moonwitness/ui`) to export all core primitives, overlays, form controls, theme utilities, and `sanitizeUrl`, while keeping optional peer-dependency modules (`Command` / `cmdk` and `ToastHost` / `sonner`) isolated to dedicated subpaths.

## 1.0.0 (Production Release)

### Packaging & Tarball Hygiene

- Tightened `package.json` `files` allowlist: replaced `"src"` with `"src/styles"` and removed `"scripts"` so published tarballs contain zero `.ts`/`.tsx` source files and zero `scripts/` files.
- Added `./styles/visual-universe.css` export while preserving `./styles.css`, `./components.css`, and `./styles/tokens.css`.
- `pixelfx` remains an optional `peerDependency` with `peerDependenciesMeta.pixelfx.optional = true`.
- `verify-publishable.mjs`, `css-consumer-smoke.mjs`, and `export-contract.mjs` now enforce tarball boundary, overlay CSS presence, visual-universe import, and `@moonwitness/assets` export parity.

### Build & Verification Gates

- All `@moonwitness/design-tokens` and `@moonwitness/ui` builds exit 0.
- `verify-token-purity.mjs` confirms both token dists stay React-free (18 modules walked).
- Unit tests (`themes.test.mjs`, `tokens.test.mjs`, `button.test.mjs`): 21 pass, 0 fail.

