# Changelog

All notable changes to `@moonwitness/design-tokens` are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and the package adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.0.0]

### Added

- First publishable release of the standalone, framework-agnostic token package.
- Core design tokens (colour, spacing, typography, radii, elevation, motion)
  exported as TypeScript constants, CSS custom properties, W3C DTCG JSON, and a
  Tailwind `theme.extend` object.
- Nine built-in skins with light and dark mode token sets:
  `moonwitness-ink`, `moonwitness-compact`, `moonwitness-high-contrast`,
  `moonwitness-riot`, `cartoon-pop`, `arcade-neon`, `clean-motion`, `cozy-rpg`,
  `doodlebook`.
- `RIOT_PALETTE` on the `@moonwitness/design-tokens/riot-palette` subpath.
- `verifyTokenParity()` and `parseTokensFromCss()` for auditing a CSS source
  against the token seeds.

### Changed

- Token sources are synced from `packages/ui` at build time into
  `src/generated/` instead of importing `../../ui/dist/…`. The previous
  relative path escaped the package directory, so a real `npm install` broke.

### Fixed

- Removed the transitive React dependency. The token graph previously reached
  `themes/index.ts`, which re-exports the `ThemeProvider` component; token-only
  consumers now stay React-free (enforced by `scripts/verify-token-purity.mjs`).
