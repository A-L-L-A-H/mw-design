# Package export and version compatibility

## Status

This document explains why versions in this repository do not always match the version on npm or a GitHub release tag. It records the current release policy and the supported import surface for consumers.

## Version sources

- The current semver Git tag (`vX.Y.Z`) is the active release version.
- The root `package.json` version and every publishable workspace manifest are kept in lockstep at `15.1.1`. The release gate verifies this with `bun run scripts/version-drift-check.mjs`.
- The release workflow publishes `@moonwitness/design-tokens`, `@moonwitness/assets`, then `@moonwitness/ui` from that same version.
- Historical `v1.0.0`, `v2.0.2`, and `v7.x` tags describe repository releases, not the semver contract of every workspace manifest at that commit.
- `@moonwitness/design-tokens` builds TypeScript sources into `dist/` before packing. Its public entrypoints are `./`, `./css`, and `./riot-palette`.

## Published packages

The public design system is published as:

- `@moonwitness/design-tokens`
- `@moonwitness/assets`
- `@moonwitness/ui`

All three use `publishConfig.access: "public"` and a public license. The release workflow publishes them in dependency order: design-tokens, assets, then ui.

## Supported imports

Use only the `exports` declared in each package manifest:

```ts
import { Button } from "@moonwitness/ui";
import { GENRE_DNA_PRESETS } from "@moonwitness/ui/themes";
import "@moonwitness/ui/styles.css";
import "@moonwitness/design-tokens/css";
import doodlebookPack from "@moonwitness/assets/doodlebook-pack.json";
```

Never import from `dist/`, `src/`, or private internal files. `@moonwitness/ui` exposes public subpaths including `./themes`, `./skin-catalog`, `./components/*`, `./icons/*`, and CSS exports. `@moonwitness/assets` publishes static files and JSON packs through explicit wildcard and named exports.

## Compatibility gates

Run these after changing manifests, exports, or release scripts:

```bash
bun run test
bun run typecheck
bun run build
bun run verify:pack
bun run verify:publishable
bun run scripts/version-drift-check.mjs
```

`verify-publishable.mjs` checks manifests, public export targets, internal import containment, and tarball contents. CI on Linux is the authority for real `npm pack` behavior; the Windows fallback predicts tarball contents and reports that strict npm packing was skipped.

## Release authentication

The normal release workflow authenticates to npm with the organization-scoped `NPM_TOKEN` secret. The separate manual `publish.yml` workflow describes OIDC trusted publishing; do not assume it is configured until the `npm` environment and npm trusted publisher are verified.

## Peer compatibility

`@moonwitness/ui` declares React as a peer dependency and is verified against supported React versions by the package verification scripts. CSS-first consumers can use `@moonwitness/design-tokens/css` without a React runtime.
