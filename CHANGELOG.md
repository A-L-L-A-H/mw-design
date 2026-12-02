# Changelog

All notable changes to `mw-design` (`@moonwitness/ui`, `@moonwitness/assets`, `@moonwitness/design-tokens`, and `ui-catalog`) are documented in this file.

## [3.0.0](https://github.com/A-L-L-A-H/mw-design/compare/v2.0.0...v3.0.0) (2026-12-02)


### ⚠ BREAKING CHANGES

* Removed Google Fonts CDN dependency, replaced with local fonts.css
    - Removed preconnect and fonts.googleapis.com CSS from index.html
    - Added /brand/fonts.css reference in index.html
    - Added @moonwitness/assets/fonts.css import in main.tsx
* Removed Google Fonts CDN dependency, replaced with local fonts.css
    - Removed preconnect and fonts.googleapis.com CSS from index.html
    - Added /brand/fonts.css reference in index.html
    - Added @moonwitness/assets/fonts.css import in main.tsx
* Removed Google Fonts CDN dependency, replaced with local fonts.css
    - Removed preconnect and fonts.googleapis.com CSS from index.html
    - Added /brand/fonts.css reference in index.html
    - Added @moonwitness/assets/fonts.css import in main.tsx
* Removed Google Fonts CDN dependency, replaced with local fonts.css
    - Removed preconnect and fonts.googleapis.com CSS from index.html
    - Added /brand/fonts.css reference in index.html
    - Added @moonwitness/assets/fonts.css import in main.tsx
* Removed Google Fonts CDN dependency, replaced with local fonts.css
    - Removed preconnect and fonts.googleapis.com CSS from index.html
    - Added /brand/fonts.css reference in index.html
    - Added @moonwitness/assets/fonts.css import in main.tsx

### Features

* add component API documentation and CI pipeline ([e3ce5a4](https://github.com/A-L-L-A-H/mw-design/commit/e3ce5a43f6b974c8a3102d4b3c19d5bccbee73da))
* **design:** implement V64 parametric OG social card & PDF invoice header SVG/PNG compiler (CAN-0011..0014) ([ed9a8e7](https://github.com/A-L-L-A-H/mw-design/commit/ed9a8e71aebd22480313587c3e1c386a247fd255))
* initialize standalone MoonWitness Design System monorepo ([7b27ebb](https://github.com/A-L-L-A-H/mw-design/commit/7b27ebb8d3814197521c5893d66d622028fa4cbb))
* **tokens:** add @moonwitness/design-tokens package and parity helpers (C10) ([8b12620](https://github.com/A-L-L-A-H/mw-design/commit/8b1262025d268165a2536292abd28e8c8eb819b2))
* **ui:** add design token exporter for W3C JSON, CSS variables, and Tailwind theme extensions ([58152b0](https://github.com/A-L-L-A-H/mw-design/commit/58152b0becf3d9cebaa14b3edfa4aa5dea230c07))


### Bug Fixes

* Button variant type mismatch in AnimeFxLab ([974bd32](https://github.com/A-L-L-A-H/mw-design/commit/974bd32dfc170a08d853277bf3fdac03fe1e5df0))
* **ci:** replace unverified gh-release action with gh release upload ([#8](https://github.com/A-L-L-A-H/mw-design/issues/8)) ([2c7001a](https://github.com/A-L-L-A-H/mw-design/commit/2c7001a4beaeebedda787808ad02c56d8646e7a6))
* correct type values for CharacterMood and ProceduralSfxPreset in fx lab ([2ff2f00](https://github.com/A-L-L-A-H/mw-design/commit/2ff2f0088dd147d93969357de3277c71a7463e55))
* gitleaks config - remove empty regexes array ([931e450](https://github.com/A-L-L-A-H/mw-design/commit/931e4500cb66e9f1cfc859dc79b3adbc06b12255))
* Prevent stale hitstop timer from overwriting newer shake in AnimeFxLab ([dd616bf](https://github.com/A-L-L-A-H/mw-design/commit/dd616bfd51f717f6f34341f3a8213a818b1040a6))
* stabilize catalog e2e assertions and mobile layout ([878ac9f](https://github.com/A-L-L-A-H/mw-design/commit/878ac9ff3df67fe14d4984f928f3c659f2a9d683))
* Sync FX_LAB_CHARACTER_IDS with CHARACTER_REGISTRY ([97d32eb](https://github.com/A-L-L-A-H/mw-design/commit/97d32eb4b062aa228ba8af119799ac8adbc269b7))
* **ui-catalog:** add missing tw-animate-css devDependency ([208efb7](https://github.com/A-L-L-A-H/mw-design/commit/208efb7fe2e2c986d8e32c64dddd098903a80dbf))
* use supported gitleaks git flags in CI ([12138cf](https://github.com/A-L-L-A-H/mw-design/commit/12138cf1b84b270eda4b49925b89e3d108722427))


### Documentation

* standardize README format across MoonWitness repos ([#1](https://github.com/A-L-L-A-H/mw-design/issues/1)) ([1917422](https://github.com/A-L-L-A-H/mw-design/commit/1917422dd4737b04fd455653d19510f48f265387))


### Tests

* Fix expected character ID in integration test ([fce46b1](https://github.com/A-L-L-A-H/mw-design/commit/fce46b18c932b1f6c2bdefe71fcdb496fa82de40))


### Continuous Integration

* add pinned gitleaks CLI security scan ([a7be1ff](https://github.com/A-L-L-A-H/mw-design/commit/a7be1ff5219bfe7cd78250db528b4704086f7ef4))
* fix CI workflow to use Bun instead of npm (bun.lock is the lockfile) ([e2a1474](https://github.com/A-L-L-A-H/mw-design/commit/e2a14742682ada51f695659a6e9055188198f5e6))
* ignore merge commits in PR commitlint check ([1fd204c](https://github.com/A-L-L-A-H/mw-design/commit/1fd204c6501686a61aa575dee28645f6079529cd))
* match required branch check names ([ab1955d](https://github.com/A-L-L-A-H/mw-design/commit/ab1955d4ebce13007df7909935499fb6859ebabf))
* post status checks to pull request head sha ([#7](https://github.com/A-L-L-A-H/mw-design/issues/7)) ([691d5ff](https://github.com/A-L-L-A-H/mw-design/commit/691d5ff370ea9ee6087839a01630038492f65c6f))
* restore full quality checks with Node pack verification ([8f4edb6](https://github.com/A-L-L-A-H/mw-design/commit/8f4edb619c1409c1ad614785bae0bdf2cd44e646))
* share catalog base path between build and e2e ([14ab365](https://github.com/A-L-L-A-H/mw-design/commit/14ab3655162a952a871bf2797bb1337cb5e7fe28))
* update CI workflow from canonical stack template (.github/workflow-templates) ([b915c9a](https://github.com/A-L-L-A-H/mw-design/commit/b915c9af584572c5171eb582594f22e9bdfe4e7b))


### Miscellaneous Chores

* add design catalog assets and source updates ([455599a](https://github.com/A-L-L-A-H/mw-design/commit/455599ac5874a7b94bc7e08fa80ff7a56a8f5500))
* add repo hygiene (LICENSE, CONTRIBUTING, SECURITY, .env.example) and CI workflow ([2692125](https://github.com/A-L-L-A-H/mw-design/commit/26921255a01f5bbec2d625229b432105c8de58be))
* add repo hygiene (LICENSE, CONTRIBUTING, SECURITY, .env.example) and CI workflow ([#2](https://github.com/A-L-L-A-H/mw-design/issues/2)) ([b838405](https://github.com/A-L-L-A-H/mw-design/commit/b8384052abc18f4ed43e59331b9d97c41a2c4b5a))
* **ci:** standardize workflow and repo hygiene ([20e07ac](https://github.com/A-L-L-A-H/mw-design/commit/20e07ac331d11cd311d0c3a1440e3b43d184bdbc))
* **design:** verify and land walter-white assets, jsdom, and manifest validation ([dfdc8f4](https://github.com/A-L-L-A-H/mw-design/commit/dfdc8f4860e44cf2e43a029439ac218fe274fa7b))
* **docs:** relocate ui-catalog screenshots to canonical mw-docs ([9cfe4ab](https://github.com/A-L-L-A-H/mw-design/commit/9cfe4ab5cddf5b5ab9d761232d110eac04798782))
* fix maxLineLength violations in 33 icon files + add gitleaks CI job ([49a3136](https://github.com/A-L-L-A-H/mw-design/commit/49a3136f4cf8f7f6edff4b435b42f9008fd8afa2))
* fix maxLineLength violations in 33 icon files + add gitleaks CI job ([9dbd754](https://github.com/A-L-L-A-H/mw-design/commit/9dbd754f805b538a16fcef42039277f42c3bbcf4))
* **main:** release 1.0.0 ([#12](https://github.com/A-L-L-A-H/mw-design/issues/12)) ([f87c574](https://github.com/A-L-L-A-H/mw-design/commit/f87c57493de0ca96a4c14146314bb000e8adc1df))
* **main:** release 2.0.0 ([#17](https://github.com/A-L-L-A-H/mw-design/issues/17)) ([f6a5e33](https://github.com/A-L-L-A-H/mw-design/commit/f6a5e336d235ae32aa0a4f0da0741ce587ab04f5))
* merge upstream main into feature branch ([de55880](https://github.com/A-L-L-A-H/mw-design/commit/de558805bb9618552fb4dc7579349e33c2b5ce6c))
* regenerate bun.lock after dependency updates ([fd74900](https://github.com/A-L-L-A-H/mw-design/commit/fd7490004a77ae955bf1ecc611b949ffa930be84))
* sync dev into main for v1.0.0 asset pack release ([#4](https://github.com/A-L-L-A-H/mw-design/issues/4)) ([3c81a44](https://github.com/A-L-L-A-H/mw-design/commit/3c81a4442a4024b9498691c2f15b30d79d8bf4f8))
* trigger CI rerun ([d0d1a30](https://github.com/A-L-L-A-H/mw-design/commit/d0d1a30fa3d40582e9a46d358cda882a3b6861f0))
* **ui-catalog:** refactor build, testing, and component labs ([887c747](https://github.com/A-L-L-A-H/mw-design/commit/887c7474feedb0f5a783526252ddf15055a4cab3))


### Releases

* promote dev to main ([#11](https://github.com/A-L-L-A-H/mw-design/issues/11)) ([bfeee05](https://github.com/A-L-L-A-H/mw-design/commit/bfeee05fc5df5ef55cf0478998ce4496ec0ebcb0))
* promote dev to main ([#13](https://github.com/A-L-L-A-H/mw-design/issues/13)) ([c321037](https://github.com/A-L-L-A-H/mw-design/commit/c32103721fd940a72ce8c57b4c09981f9962029c))
* promote dev to main ([#14](https://github.com/A-L-L-A-H/mw-design/issues/14)) ([1cd7224](https://github.com/A-L-L-A-H/mw-design/commit/1cd7224aa857892f99e8fd7927ab95adeb440f90))
* promote dev to main ([#15](https://github.com/A-L-L-A-H/mw-design/issues/15)) ([0383c05](https://github.com/A-L-L-A-H/mw-design/commit/0383c053323e24c031b192337c7ff8ac6477d2cc))
* promote dev to main ([#9](https://github.com/A-L-L-A-H/mw-design/issues/9)) ([baf77cb](https://github.com/A-L-L-A-H/mw-design/commit/baf77cb6054d16811116562a47a3fd80ed77fa56))

## [2.0.0](https://github.com/A-L-L-A-H/mw-design/compare/v1.0.0...v2.0.0) (2026-12-01)


### ⚠ BREAKING CHANGES

* Removed Google Fonts CDN dependency, replaced with local fonts.css
    - Removed preconnect and fonts.googleapis.com CSS from index.html
    - Added /brand/fonts.css reference in index.html
    - Added @moonwitness/assets/fonts.css import in main.tsx
* Removed Google Fonts CDN dependency, replaced with local fonts.css
    - Removed preconnect and fonts.googleapis.com CSS from index.html
    - Added /brand/fonts.css reference in index.html
    - Added @moonwitness/assets/fonts.css import in main.tsx

### Releases

* promote dev to main ([#14](https://github.com/A-L-L-A-H/mw-design/issues/14)) ([1cd7224](https://github.com/A-L-L-A-H/mw-design/commit/1cd7224aa857892f99e8fd7927ab95adeb440f90))
* promote dev to main ([#15](https://github.com/A-L-L-A-H/mw-design/issues/15)) ([0383c05](https://github.com/A-L-L-A-H/mw-design/commit/0383c053323e24c031b192337c7ff8ac6477d2cc))

## 1.0.0 (2026-12-01)


### ⚠ BREAKING CHANGES

* Removed Google Fonts CDN dependency, replaced with local fonts.css
    - Removed preconnect and fonts.googleapis.com CSS from index.html
    - Added /brand/fonts.css reference in index.html
    - Added @moonwitness/assets/fonts.css import in main.tsx
* Removed Google Fonts CDN dependency, replaced with local fonts.css
    - Removed preconnect and fonts.googleapis.com CSS from index.html
    - Added /brand/fonts.css reference in index.html
    - Added @moonwitness/assets/fonts.css import in main.tsx
* Removed Google Fonts CDN dependency, replaced with local fonts.css
    - Removed preconnect and fonts.googleapis.com CSS from index.html
    - Added /brand/fonts.css reference in index.html
    - Added @moonwitness/assets/fonts.css import in main.tsx

### Features

* add component API documentation and CI pipeline ([e3ce5a4](https://github.com/A-L-L-A-H/mw-design/commit/e3ce5a43f6b974c8a3102d4b3c19d5bccbee73da))
* **design:** implement V64 parametric OG social card & PDF invoice header SVG/PNG compiler (CAN-0011..0014) ([ed9a8e7](https://github.com/A-L-L-A-H/mw-design/commit/ed9a8e71aebd22480313587c3e1c386a247fd255))
* initialize standalone MoonWitness Design System monorepo ([7b27ebb](https://github.com/A-L-L-A-H/mw-design/commit/7b27ebb8d3814197521c5893d66d622028fa4cbb))
* **tokens:** add @moonwitness/design-tokens package and parity helpers (C10) ([8b12620](https://github.com/A-L-L-A-H/mw-design/commit/8b1262025d268165a2536292abd28e8c8eb819b2))
* **ui:** add design token exporter for W3C JSON, CSS variables, and Tailwind theme extensions ([58152b0](https://github.com/A-L-L-A-H/mw-design/commit/58152b0becf3d9cebaa14b3edfa4aa5dea230c07))


### Bug Fixes

* Button variant type mismatch in AnimeFxLab ([974bd32](https://github.com/A-L-L-A-H/mw-design/commit/974bd32dfc170a08d853277bf3fdac03fe1e5df0))
* **ci:** replace unverified gh-release action with gh release upload ([#8](https://github.com/A-L-L-A-H/mw-design/issues/8)) ([2c7001a](https://github.com/A-L-L-A-H/mw-design/commit/2c7001a4beaeebedda787808ad02c56d8646e7a6))
* correct type values for CharacterMood and ProceduralSfxPreset in fx lab ([2ff2f00](https://github.com/A-L-L-A-H/mw-design/commit/2ff2f0088dd147d93969357de3277c71a7463e55))
* gitleaks config - remove empty regexes array ([931e450](https://github.com/A-L-L-A-H/mw-design/commit/931e4500cb66e9f1cfc859dc79b3adbc06b12255))
* Prevent stale hitstop timer from overwriting newer shake in AnimeFxLab ([dd616bf](https://github.com/A-L-L-A-H/mw-design/commit/dd616bfd51f717f6f34341f3a8213a818b1040a6))
* stabilize catalog e2e assertions and mobile layout ([878ac9f](https://github.com/A-L-L-A-H/mw-design/commit/878ac9ff3df67fe14d4984f928f3c659f2a9d683))
* Sync FX_LAB_CHARACTER_IDS with CHARACTER_REGISTRY ([97d32eb](https://github.com/A-L-L-A-H/mw-design/commit/97d32eb4b062aa228ba8af119799ac8adbc269b7))
* **ui-catalog:** add missing tw-animate-css devDependency ([208efb7](https://github.com/A-L-L-A-H/mw-design/commit/208efb7fe2e2c986d8e32c64dddd098903a80dbf))
* use supported gitleaks git flags in CI ([12138cf](https://github.com/A-L-L-A-H/mw-design/commit/12138cf1b84b270eda4b49925b89e3d108722427))


### Documentation

* standardize README format across MoonWitness repos ([#1](https://github.com/A-L-L-A-H/mw-design/issues/1)) ([1917422](https://github.com/A-L-L-A-H/mw-design/commit/1917422dd4737b04fd455653d19510f48f265387))


### Tests

* Fix expected character ID in integration test ([fce46b1](https://github.com/A-L-L-A-H/mw-design/commit/fce46b18c932b1f6c2bdefe71fcdb496fa82de40))


### Continuous Integration

* add pinned gitleaks CLI security scan ([a7be1ff](https://github.com/A-L-L-A-H/mw-design/commit/a7be1ff5219bfe7cd78250db528b4704086f7ef4))
* fix CI workflow to use Bun instead of npm (bun.lock is the lockfile) ([e2a1474](https://github.com/A-L-L-A-H/mw-design/commit/e2a14742682ada51f695659a6e9055188198f5e6))
* ignore merge commits in PR commitlint check ([1fd204c](https://github.com/A-L-L-A-H/mw-design/commit/1fd204c6501686a61aa575dee28645f6079529cd))
* match required branch check names ([ab1955d](https://github.com/A-L-L-A-H/mw-design/commit/ab1955d4ebce13007df7909935499fb6859ebabf))
* post status checks to pull request head sha ([#7](https://github.com/A-L-L-A-H/mw-design/issues/7)) ([691d5ff](https://github.com/A-L-L-A-H/mw-design/commit/691d5ff370ea9ee6087839a01630038492f65c6f))
* restore full quality checks with Node pack verification ([8f4edb6](https://github.com/A-L-L-A-H/mw-design/commit/8f4edb619c1409c1ad614785bae0bdf2cd44e646))
* share catalog base path between build and e2e ([14ab365](https://github.com/A-L-L-A-H/mw-design/commit/14ab3655162a952a871bf2797bb1337cb5e7fe28))
* update CI workflow from canonical stack template (.github/workflow-templates) ([b915c9a](https://github.com/A-L-L-A-H/mw-design/commit/b915c9af584572c5171eb582594f22e9bdfe4e7b))


### Miscellaneous Chores

* add design catalog assets and source updates ([455599a](https://github.com/A-L-L-A-H/mw-design/commit/455599ac5874a7b94bc7e08fa80ff7a56a8f5500))
* add repo hygiene (LICENSE, CONTRIBUTING, SECURITY, .env.example) and CI workflow ([2692125](https://github.com/A-L-L-A-H/mw-design/commit/26921255a01f5bbec2d625229b432105c8de58be))
* add repo hygiene (LICENSE, CONTRIBUTING, SECURITY, .env.example) and CI workflow ([#2](https://github.com/A-L-L-A-H/mw-design/issues/2)) ([b838405](https://github.com/A-L-L-A-H/mw-design/commit/b8384052abc18f4ed43e59331b9d97c41a2c4b5a))
* **ci:** standardize workflow and repo hygiene ([20e07ac](https://github.com/A-L-L-A-H/mw-design/commit/20e07ac331d11cd311d0c3a1440e3b43d184bdbc))
* **design:** verify and land walter-white assets, jsdom, and manifest validation ([dfdc8f4](https://github.com/A-L-L-A-H/mw-design/commit/dfdc8f4860e44cf2e43a029439ac218fe274fa7b))
* **docs:** relocate ui-catalog screenshots to canonical mw-docs ([9cfe4ab](https://github.com/A-L-L-A-H/mw-design/commit/9cfe4ab5cddf5b5ab9d761232d110eac04798782))
* fix maxLineLength violations in 33 icon files + add gitleaks CI job ([49a3136](https://github.com/A-L-L-A-H/mw-design/commit/49a3136f4cf8f7f6edff4b435b42f9008fd8afa2))
* fix maxLineLength violations in 33 icon files + add gitleaks CI job ([9dbd754](https://github.com/A-L-L-A-H/mw-design/commit/9dbd754f805b538a16fcef42039277f42c3bbcf4))
* merge upstream main into feature branch ([de55880](https://github.com/A-L-L-A-H/mw-design/commit/de558805bb9618552fb4dc7579349e33c2b5ce6c))
* regenerate bun.lock after dependency updates ([fd74900](https://github.com/A-L-L-A-H/mw-design/commit/fd7490004a77ae955bf1ecc611b949ffa930be84))
* sync dev into main for v1.0.0 asset pack release ([#4](https://github.com/A-L-L-A-H/mw-design/issues/4)) ([3c81a44](https://github.com/A-L-L-A-H/mw-design/commit/3c81a4442a4024b9498691c2f15b30d79d8bf4f8))
* trigger CI rerun ([d0d1a30](https://github.com/A-L-L-A-H/mw-design/commit/d0d1a30fa3d40582e9a46d358cda882a3b6861f0))
* **ui-catalog:** refactor build, testing, and component labs ([887c747](https://github.com/A-L-L-A-H/mw-design/commit/887c7474feedb0f5a783526252ddf15055a4cab3))


### Releases

* promote dev to main ([#11](https://github.com/A-L-L-A-H/mw-design/issues/11)) ([bfeee05](https://github.com/A-L-L-A-H/mw-design/commit/bfeee05fc5df5ef55cf0478998ce4496ec0ebcb0))
* promote dev to main ([#13](https://github.com/A-L-L-A-H/mw-design/issues/13)) ([c321037](https://github.com/A-L-L-A-H/mw-design/commit/c32103721fd940a72ce8c57b4c09981f9962029c))
* promote dev to main ([#9](https://github.com/A-L-L-A-H/mw-design/issues/9)) ([baf77cb](https://github.com/A-L-L-A-H/mw-design/commit/baf77cb6054d16811116562a47a3fd80ed77fa56))

## 1.0.0-rc.1 (v1.0.0 Release Candidate)

### Character & PNG Asset Packs (`@moonwitness/assets`)

- Shipped high-contrast Kuro Signal PNG masters, expression portraits, and sprite-sheet animation clips (`kuro-signal-*`).
- Added the RockSoul cast (`rocksoul-black-resolve`, `rocksoul-green-mercy`, `rocksoul-resonance-overdrive`) in cel and sketch variants plus Extended Lore cast assets and canon metadata.
- Added street zine stickers (`illustrations/stickers-pack/`), 24 feathered UI state vignette cutouts in PNG + WebP (`illustrations/ui-state-pack/`), and 16 telemetry PNG badges (`illustrations/telemetry-pack/`, `ink` and `rough-pencil` variants).
- Added generated PNG proof contact sheets (`brand/rendered/contact-sheet-*.png`) and manifest/license provenance validation.

### UI Components & Visual Universe (`@moonwitness/ui`)

- Added sprite-sheet atlas playback (`SpriteSheetAtlas`) to `SpritePlayer` and reduced-motion profile support to `LayeredScene`.
- Added `RiotSticker`, `SketchAnnotation`, `CharacterBadge`, and lore character registry exports (`CHARACTER_REGISTRY`, `MOONWITNESS_XII_CAST_IDS`, `ROCKSOUL_LORE_ROSTER`, `EXTENDED_LORE_CAST_IDS`, and canon guards) with dedicated scoped CSS in `@moonwitness/ui/styles/visual-universe.css`.
- Deduplicated `SpeechBubble` (canonical `speech-bubble.tsx`, deprecated `EffectsSpeechBubble` wrapper) and marked overlapping `MangaPanel`/`InkFrame` exports deprecated without breaking existing import paths.
- Ported shared console primitives (`MonoBadge`, `ComicSticker`, `StatTile`, `StageHeroBanner`, `SectionCard`, `CopyableSnippet`, `ToastStack`) under `@moonwitness/ui/components/xv-primitives` and `@moonwitness/ui/styles/xv-primitives.css`.

### Single-Source Tokens & Centralization (`@moonwitness/design-tokens`, `ui-catalog`)

- Consolidated `ui-catalog` token export onto `CORE_DESIGN_TOKENS` from `@moonwitness/ui/token-exporter`.
- Exported typed RIOT light/dark palettes and `RIOT_TAILWIND_THEME_PRESET` via `@moonwitness/design-tokens/riot-palette`.
- Built Character Universe Studio in `apps/ui-catalog` with live atlas playback, registry badges, stickers, and sketch annotations.
- Established `mw-design` as the sole UI, asset, and design-token owner across the MoonWitness workspace (`workspace.json` `uiOwner: "mw-design"` and `scripts/drift.py` enforcement).
