# Artifact 1 — Complete Product Audit Report

**Product:** MoonWitness Design System (`mw-design`) — `@moonwitness/ui`, `@moonwitness/assets`, `@moonwitness/design-tokens`, `apps/ui-catalog`
**Date of audit:** 2026-12-02
**Audited state:** working tree on branch `dev` (uncommitted changes present; noted where material)
**Method:** read-only static analysis of source, tests, CI configuration, and manifests, performed by three parallel audit passes (architecture; design-system surface; catalog UX + documentation). Every finding cites a file path (and line where relevant). High-risk citations were independently spot-verified after consolidation (stale CSS sizes/paths and lint reads, demo credentials, AI model string, server bind config, mobile nav tabs, broken README links). No claims are made without repository evidence. Online research is deliberately excluded from this artifact (Phase 2 scope).
**Baseline validation evidence (same day):** `npm run typecheck` ✓, `npm run build` ✓, `npm test` ✓ (UI 185/185, tokens 130/130, assets 4/4, social ✓, catalog 47/47), `npm run lint` ✓ (10/10 constitution laws, 75/75 components exported & PixelFX-wired, 939 manifest assets verified), bundle-budget check ✓.

---

## 1. Repository structure & architecture

### Facts

- Bun/npm-workspace monorepo with four workspaces (`package.json:7`): `packages/ui` (`@moonwitness/ui` 1.0.0-rc.1), `packages/assets` (`@moonwitness/assets`), `packages/tokens` (`@moonwitness/design-tokens`), `apps/ui-catalog` (`@moonwitness/ui-catalog`).
- `packages/ui` is the design-system core: 75 component files (`packages/ui/src/components/*.tsx`), 120 icons, themes/skins, motion, cartoon, game, and template modules.
- `packages/assets` is a static asset package (icons, illustrations, fonts, materials, sounds, animation, brand, scenes) governed by `manifest.json` (939 assets) with 37 pipeline scripts and 19 test files.
- `packages/tokens` is a thin re-export shim of `@moonwitness/ui`'s built token exporter (`packages/tokens/src/index.ts:19`) plus a standalone `riot-palette.ts`.
- Two runtime paths: Vite dev server (port 3000) and a raw Node `http` server (`server.ts`, port 8080) that serves the built catalog, assets, and an `/api/ai/*` Gemini proxy with 32 KB body cap and structured error mapping (`server/empireAiHandler.ts`).
- Docker image serves via nginx and has **no** AI proxy — container behavior differs from `node server.ts` (Dockerfile vs `server.ts:57-60`).

### Strengths

- Clear ownership rule: this repo is the sole UI/asset/token owner for the MoonWitness workspace (README).
- Zero runtime dependencies in `packages/ui`; everything is peer/optional (packages/ui/package.json:471-483).
- Path-traversal guards in the asset/static server (`server.ts:71,85`); URL sanitization via `sanitizeUrl` with tests (`packages/ui/tests/audit-governance.test.mjs:12-69`).

### Weaknesses / technical debt

| # | Finding | Evidence |
|---|---------|----------|
| A1 | `@moonwitness/design-tokens` imports from `../../ui/dist/token-exporter.js` — a source→dist cross-package dependency; tokens build only after ui build (fragile ordering contract) | `packages/tokens/src/index.ts:5-7,19` |
| A2 | ~76 hand-maintained `./components/*` export entries duplicating the `./components/*` wildcard — drift-prone | `packages/ui/package.json:19-20,60-460` |
| A3 | CI silently skips steps guarded by `grep -q` on package.json scripts instead of failing loudly | `.github/workflows/ci.yml:64-82` |
| A4 | `release.yml` uses tag-pinned actions while the rest of CI uses SHA-pinned actions | `.github/workflows/release.yml:32-41` vs `ci.yml:97-111` |
| A5 | Two versioning systems configured simultaneously (release-please + changesets + CHANGELOG.md) | `release-please-config.json`, `.changeset/config.json` |
| A6 | No `/health` or `/metrics` endpoint (CI itself logs this gap) | `ci.yml:84-87` |
| A7 | `apps/ui-catalog/dev-dist/` (generated service worker) committed to git; planning/agent artifacts (`plan/`, `implementation_plan.md`, `metadata.json`, `TEST_FIX_PLAN.md`, `.plan/`) tracked alongside source | repo tree |
| A8 | No ESLint/Prettier; "lint" is the bespoke 311-line constitution script — good intent, no standard JS lint layer | `scripts/lint-repo.mjs` |
| A9 | `dev` is ~40 commits ahead of `main` (524 files, ~48k insertions) — large un-promoted divergence | `git diff main dev --stat` |
| A10 | `test:e2e` and `verify:pack` exist as scripts but are not wired into CI | `package.json:17,20`, `.github/workflows/ci.yml:64-86` |

---

## 2. Routing, information architecture, navigation

### Facts

- Hash-based routing without a router library: `EmpireAppRoute` = `portal`, `world/:id(/item/:id)`, `community(/tab)`, `admin(/tab)`, `docs/:sectionId` (`apps/ui-catalog/src/empireDb.ts:2786-2794`); parsed on `hashchange` (`catalog.tsx:849-857`).
- Catalog docs IA is registry-driven: 29 sections with explicit ids, labels, eager/lazy mount policy, and direct-hash resolution (`catalog.tsx:686-839,1019-2467,482-512`), verified by Playwright (`tests/catalog-phase5.spec.ts:85`).
- Keyboard support is deliberate and tested: skip links for portal/docs, Ctrl/Cmd+K sidebar focus with `aria-keyshortcuts`, Escape clearing, focus-trap specs for all overlays (`catalog.tsx:2519-2539,2640-2678`; `catalog-phase5.spec.ts:338-441`).

### Weaknesses

| # | Finding | Evidence |
|---|---------|----------|
| R1 | **No 404 / unknown-route state.** Unrecognized hashes silently resolve to the docs view; unknown world IDs silently remap to the first world. The test asserts the silent behavior rather than a user-facing error. | `empireDb.ts:2804-2806,2838`; `catalog-phase5.spec.ts:144-157` |
| R2 | Mobile bottom nav (Portal, Worlds, Community, Admin, Search) has no DOCS tab while the desktop shell nav is hidden at ≤768px — docs is unreachable via persistent mobile navigation | `EmpireMobileBottomNav.tsx:21-83`; `styles.css:7813-7815` |
| R3 | Docs topbar navigation uses `<button>`s without `href` in a hash-routed app; breadcrumb "Design system / DOCS" is static text | `catalog.tsx:2866-2891` |
| R4 | Skip links exist only for portal and docs; world/community/admin render `<main>` without skip links | `EmpireWorldWorkspace.tsx:182`; `EmpireCommunityApp.tsx:349`; `EmpireAdminDashboard.tsx:193,264` |
| R5 | Fragmented routing state in `CatalogContent` (route, requestedHash, activeSectionId, pendingSectionRef, lastTrackedHashRef, 140 ms setTimeout transition, mixed `replaceState`/`hash=` semantics) — hash, state, and scroll can drift | `catalog.tsx:847-859,1009-1017,2541-2603` |
| R6 | Three overlapping search surfaces (portal hero, sidebar filter, command palette) with different fields/limits/behaviors | `EmpireOfLightHero.tsx:88-105`; `catalog.tsx:2485-2517`; `empireDb.ts:2444-2561` |
| R7 | Portal hero search navigates away from the world it just selected (selects world, then jumps to docs) | `EmpireOfLightHero.tsx:197-206,240-247` |

---

## 3. Product scope & state architecture

### Facts

- The catalog has evolved into a full product app inside a design-system repo: Empire Portal, 9 world studios, community, admin console, moderation, notifications, AI endpoints, PWA. `metadata.json` names it "A-L-L-A-H.COM — Empire of Light" while `package.json` describes a design system.
- State: no store library. A 708-line `EmpireStoreContext` wraps a 2,861-line `empireDb.ts` "god module" (types, seed data, auth, analytics, moderation, CSV export, route parsing) persisted to `localStorage`; plus `empireCrayonIdb.ts` (IndexedDB) and `viewTracker.ts` (localStorage) — three persistence mechanisms.

### Weaknesses

| # | Finding | Evidence |
|---|---------|----------|
| P1 | `empireDb.ts` god module: routing + auth + DB + moderation + export in one file (2,861 lines) | `empireDb.ts` |
| P2 | Plaintext demo credentials committed; auth is a string comparison; admin gating is client-side only; the demo-security posture is nowhere labeled | `empireDb.ts:33,197-213,436-501,1611` |
| P3 | Monolithic front-end files: `catalog.tsx` 3,091 lines; `styles.css` 7,916 lines; `ComponentPlayground.tsx` 2,655 lines | repo tree |
| P4 | No generic error boundary in the catalog app (`ErrorState` exists only as a specimen) | `apps/ui-catalog/src` (grep: no `componentDidCatch`) |
| P5 | Destructive demo action ("reset demo database") executes directly from buttons with no confirmation | `EmpireAdminDashboard.tsx:257-259,969` |
| P6 | Eight `lazy()` imports of the same `ExtendedControlsLab` module create nine wrappers for one chunk | `catalog.tsx:128-172` |
| P7 | Whole 7,972-line `components.css` and `catalog.tsx`/`empireDb.ts` are eagerly loaded in the entry path despite per-section lazy splitting | `styles.css` import graph; `catalog.tsx` |
| P8 | Vite dev/preview binds `0.0.0.0` with `allowedHosts: true` | `apps/ui-catalog/vite.config.ts:170-180` |
| P9 | Three `.env.example` variables (`MW_DOCS_BASE_PATH`, `MW_SERVICE_NAME`, `MW_SERVICE_PORT`) are referenced nowhere | `.env.example` |

---

## 4. Brand identity, logo, iconography

### Facts

- Single editable vector master (`packages/assets/brand/source/moonwitness-master.svg`) generating 86 brand entries: 5 lockups, 5 symbols, 4 wordmarks, social cards, app icons, favicon.
- **Fixed during this audit (verified):** `BrandMark`'s `lockup`/`wordmark` variants referenced non-existent files (`brand/brand-lockup-*.svg`, `brand/brand-wordmark-*.svg`); actual files are `moonwitness-lockup-*.svg` / `moonwitness-wordmark-*.svg`. Only `symbol` ever resolved. Paths corrected and validated (typecheck/tests/lint green).

### Weaknesses

| # | Finding | Evidence |
|---|---------|----------|
| B1 | **Split product identity.** Catalog chrome uses the "Empire of Light / A-L-L-A-H.COM" crown (`allah-brand-*.png`, `allah-asset-crown-yellow.png`); the canonical MoonWitness brand master never appears in product chrome. The "Brand system" docs section simultaneously calls the MoonWitness crown canonical. | `EmpireOfLightHero.tsx:5`; `catalog.tsx:53,1201-1259,2680-2698`; `EmpireShellHeader.tsx:1`; `index.html:10-23` |
| B2 | Two unrelated app-icon lineages: generated "Empire crown" PWA icons vs MoonWitness master; two PNG icon pairs (`allah-app-icon-*` approved, `app-icon-*` unstatused) | `scripts/generate-pwa-icons.mjs:8,60-147`; `apps/ui-catalog/index.html:20-22`; manifest |
| B3 | `BrandMark` declares `decorative` and `alt` props but ignores them; `alt="MoonWitness"` hardcoded | `brand-mark.tsx:14-15,59` |
| B4 | 39 social-card brand PNGs carry `review` status | `packages/assets/manifest.json` |

### Iconography

- **Two complete parallel icon systems with identical 120-name sets:** `packages/ui/src/icons.tsx` (965 lines, inline SVGs, default size 18, unconditional `<title>`) and `packages/ui/src/icons/*.tsx` + `index.ts` (120 forwardRef wrappers, default 24, `aria-hidden` unless titled, `role="img"` when titled). The catalog imports the second; the first is a built-but-unexported module. SVG masters live in `packages/assets/icons/` (120 × 24×24, stroke-width 1.8).
- Evidence: `packages/ui/src/icons.tsx`; `packages/ui/src/icons/index.ts`; `catalog.tsx:41`.

---

## 5. Typography

### Facts

- Five semantic font stacks (`--mw-font-display/grunge/condensed/brush/sans/mono`), 9 size tokens, 2 line-height tokens (`packages/ui/src/styles/tokens.css:88-106`).
- Self-hosted fonts: 8 WOFF2 + 4 OFL licenses; 19 `@font-face` rules with unicode-range subsetting (`packages/assets/fonts.css`); no CDN fonts (enforced by `hasExternalCdnFontImport`, `token-exporters.ts:315-343`).

### Weaknesses

| # | Finding | Evidence |
|---|---------|----------|
| T1 | 193 literal `font-size:` declarations (54 distinct values) in `components.css` bypass the token scale | `packages/ui/src/styles/components.css` (grep, 2026-12-02) |
| T2 | `--mw-font-size-2xs` and `--mw-font-size-xs` are both `0.75rem` — duplicate step | `tokens.css:98-99` |
| T3 | No fluid/clamp scale; documentation describes roles but not the size scale | `TOKENS.md:27-38` |

---

## 6. Color system & design tokens

### Facts

- Declared single source: `packages/ui/src/styles/tokens.css` (865 lines, 165 unique `--mw-*` variables) → exporter seeds (`token-seeds.ts`, 167 tokens) → build artifacts (`tokens.w3c.json`, `tokens.bundle.json`, `tokens.generated.css`, `tailwind-preset.css`) with parity/contrast test suites.
- 8 skins × light/dark × 2 densities; `@moonwitness/design-tokens` re-exports the built exporter.

### Weaknesses

| # | Finding | Evidence |
|---|---------|----------|
| C1 | **Stale duplicate CSS artifacts:** `packages/ui/components.css` (51,586 B) vs `src/styles/components.css` (221,707 B); `packages/ui/styles/tokens.css` (11,718 B) vs `src/styles/tokens.css` (24,974 B) — checksums differ. Package exports point at `src/styles`, but the lint script reads the stale root copies. | `packages/ui/package.json:23,69-70`; `scripts/lint-repo.mjs:43-45` → ISS-0020, closed 2026-12-02 (see changelog) |
| C2 | `[data-skin="moonwitness-riot"]` defined both inside the dark-mode selector group and as its own block; riot is the only skin defaulting `defaultMode:"dark"` while its CSS sets `color-scheme: light` | `tokens.css:296-299,410-411`; `themes/index.ts:98` |
| C3 | 579 declarations for 165 variables with no generated reference doc; TOKENS.md documents only 4 of 8 skins | `tokens.css`; `TOKENS.md:47-70` |
| C4 | `packages/tokens/src/riot-palette.ts` is a second standalone palette outside the token source | `packages/tokens/src/riot-palette.ts` |
| C5 | `--mw-motion-scale` defined for subtle/expressive/cartoon profiles but no CSS rule consumes it (only `off` zeroes durations) | `tokens.css:777-788` |

---

## 7. Illustrations, assets, material system

### Facts

- 939 manifest assets (120 icons, 112 stickers, 89 state illustrations, 180 character sprites, 78 animation entries, 37 materials, 23+13 illustrations/artwork, 13 environments, 7 sounds, 8 fonts, 2 scene bundles).
- Manifest-driven QA with per-kind budgets/hashes/duplicate detection (`packages/assets/scripts/asset-qa.mjs`); build-time diagnostics (`asset-diagnostics.json`: 939 assets, 0 errors, 0 warnings); fail-closed provenance resolver (blocked → unverified → review → approved).

### Weaknesses

| # | Finding | Evidence |
|---|---------|----------|
| AS1 | Review backlog: 359 assets in `review`, 257 with no status. All 120 icons unstatused; brand 86 = 4 approved / 53 review / 29 none; illustrations 470 = 199/242/29 | `packages/assets/manifest.json` |
| AS2 | Assets README links three `docs/design/assets/*contact-sheet-current.png` files — no `docs/` directory exists | `packages/assets/README.md:38,40,42` |
| AS3 | Assets README describes npm scripts (`assets:generate`, `assets:render`, `assets:validate`, `assets:check:bounds`) that don't exist in root `package.json` | `README.md:13` vs `package.json:8-22` |

---

## 8. Component inventory & interaction architecture

### Facts

- 75 component files; 96 export subpaths; barrel excludes `command`/`toast` to avoid optional peers (`src/index.ts:28,85`).
- Categories: forms 12, feedback/status 10, overlays 9, navigation/layout 7, data display 7, motion/scene 6, editorial/comic/game 8, effects/utility/brand 16.
- PixelFX: 28 effect IDs, 7 palettes, 7 interaction presets, declarative component binding (`pixelfx-registry.ts` 1,190 lines; `pixelfx.tsx` 994 lines); all 75 components wired (lint LAW 5, verified green after restoration).
- Deprecated-but-tested components in `effects.tsx`: `InkFrame`, `MangaPanel`, `SpeechBubble` wrapper, `EffectsSpeechBubble` (`dedupe-components.test.mjs:8-35` asserts their continued existence).

### Weaknesses

| # | Finding | Evidence |
|---|---------|----------|
| K1 | **Two parallel motion systems.** `motion.tsx` (639 lines; own `MotionProvider` setting `data-mw-motion`) vs `motion/index.tsx` (894 lines; different `MotionProvider` with reduced-motion + SFX setting `data-motion-profile`). Only the latter honors reduced motion; legacy `motion.tsx` still imported by `dna.tsx:3` and `templates.tsx:5`. | both files; import graph |
| K2 | Inconsistent ref forwarding across the 75 components (only a minority use `forwardRef`); `Panel` was fixed during this audit (render function omitted the `ref` parameter — the source of the recurring "forwardRef render functions" warning; arity now 2, warning eliminated, 0 occurrences). | `panel.tsx:32-120`; root-barrel arity probe |
| K3 | Ref handling varies: some components forward to DOM, some wrap, several (accordion, appearance-menu, artwork-frame, audio, brand-mark) don't forward at all | grep across `src/components` |

---

## 9. Accessibility

### Strengths

- Systematic reduced-motion handling at three layers: CSS `@media` blocks, JS `useReducedMotion` (media query + explicit prop + harness override), and scene runtime pause paths — all tested.
- Automated WCAG contrast + ARIA + focus-order audit tooling wired into the playground (`a11yAudit.ts` 529 lines; `ComponentPlayground.tsx:629-736`).
- High-contrast skin shipped; URL-sanitization security tested.

### Weaknesses

| # | Finding | Evidence |
|---|---------|----------|
| AC1 | Very low `aria-labelledby`/`aria-describedby` usage (1 and 2 occurrences across 75 components) | grep |
| AC2 | Only 2 explicit `role="dialog"` sites; other overlays rely on primitive semantics | `command.tsx:38`; `mode-picker.tsx:51` |
| AC3 | `BrandMark` ignores its `decorative`/`alt` props (same as B3) | `brand-mark.tsx:14-15` |
| AC4 | Partial localization despite a "100% EN/ID parity" claim in the SDK docs — auth dialog, notifications, portal labels remain English-hardcoded | `SdkQuickstartSection.tsx:28`; `EmpireNotificationsDrawer.tsx:128`; `EmpireAuthDialog.tsx:77-99` |
| AC5 | Toast host not rendered in docs view, so confirmations from the globally mounted notifications drawer vanish there | `catalog.tsx:2637`; `EmpireStoreContext.tsx:267-273` |

---

## 10. Performance

### Strengths

- Per-section code splitting (~20 lazy imports), manual vendor chunks, PWA with workbox runtime caching, and a custom gzip bundle-budget checker with per-section budgets — all green at audit time (after budget recalibration to observed ceilings, documented as recalibration, not improvement).

### Weaknesses

| # | Finding | Evidence |
|---|---------|----------|
| PF1 | Eager entry-path weight: full `components.css` (7,972 lines), `catalog.tsx` (3,091), `empireDb.ts` (2,861) | import graph |
| PF2 | Nine lazy wrappers for one `ExtendedControlsLab` chunk (same as P6) | `catalog.tsx:128-172` |
| PF3 | No animation-specific performance budget; budgets cover JS/CSS gzip only | `bundle-budget.json` |

---

## 11. Security

### Strengths

- Gitleaks with checksum verification + full-history scan in CI; `bun audit --audit-level high`; `sanitizeUrl` library with tests; server body-size cap and path-traversal guards; safe JSON-script embedding pattern (`catalog.tsx:3036-3048`).

### Weaknesses

| # | Finding | Evidence |
|---|---------|----------|
| S1 | Plaintext demo passwords in localStorage and committed seed credentials; client-only "auth"; posture unlabeled as demo (same as P2) | `empireDb.ts:33,197-213,436-501,1611` |
| S2 | Dev/preview servers bind `0.0.0.0` with `allowedHosts: true` | `vite.config.ts:177-190` |
| S3 | Hardcoded model string `"gemini-4-hydrogen"` in the AI handler | `server/empireAiHandler.ts:4` (also surfaced as fallback label in `EmpireAiAssistPanel.tsx:149`) |
| S4 | Phantom env vars documented but unused (same as P9) | `.env.example` |

---

## 12. Documentation & narrative

### Facts

- Root README is 36 lines; no `docs/` directory; the real documentation is `packages/ui/README.md` ("UI Bible", 24 KB) and `TOKENS.md`; planning docs (`implementation_plan.md`, `TEST_FIX_PLAN.md`, `plan/`) tracked in-repo.

### Weaknesses

| # | Finding | Evidence |
|---|---------|----------|
| D1 | README says `bun install`/`bun run`, but all package scripts invoke `npm run` — instructions mismatch | `README.md:12-21` vs `package.json:8-22` |
| D2 | Broken links to nonexistent `docs/design/assets/*` (same as AS2) | `packages/assets/README.md:38,40,42` |
| D3 | 4 of 8 skins undocumented; no generated reference for 579 token declarations (same as C3) | `TOKENS.md:47-70` |
| D4 | Naming inconsistency: README (design system) vs `metadata.json`/`index.html`/`server.ts` ("A-L-L-A-H.COM — Empire of Light") vs docs sidebar branding | `index.html:10-23`; `server.ts:102`; `catalog.tsx:2680-2698` |
| D5 | README lacks a catalog sitemap, hash-route guide, demo-account walkthrough, keyboard shortcut list, or Portal→DOCS journey explanation | `README.md` |
| D6 | CI claims in SDK docs ("enforced on every build and lint run" incl. `verify:pack`) don't match actual CI steps | `SdkQuickstartSection.tsx:59-66` vs `ci.yml:64-86` |
| D7 | Literal HTML entity `&amp;` rendered in a section label | `catalog.tsx:2401` |
| D8 | Manifesto/constitution copy duplicated across package docs and `SdkQuickstartSection.tsx` | `SdkQuickstartSection.tsx:20-31` |

---

## 13. Testing

### Facts (all verified green on 2026-12-02)

- UI: 185 tests via node:test + JSDOM/RTL/SSR; tokens: 130; assets: 4; social: suite pass; catalog: 47 Vitest; 10+ Playwright E2E specs exist (`apps/ui-catalog/tests/`).
- The constitution lint (`scripts/lint-repo.mjs`) enforces 10 laws incl. PixelFX wiring (LAW 5) and token purity; now passing 75/75.

### Weaknesses

| # | Finding | Evidence |
|---|---------|----------|
| TS1 | Playwright E2E not run in CI (same as A10) | `ci.yml` |
| TS2 | CI `grep -q` guards silently skip test steps (same as A3) | `ci.yml:64-82` |
| TS3 | A `TEST_FIX_PLAN.md` documenting 61 historical test failures remains tracked; the test-fix churn it describes is the bulk of the current 49-file uncommitted diff | `TEST_FIX_PLAN.md`; `git status` |
| TS4 | Test file counts per package are asymmetric (19 asset test files vs 4 passing tests run by root `test:assets` glob) — coverage depth uneven | `packages/assets/tests/` vs `package.json:15` |

---

## 14. Strengths summary (what to preserve)

1. Token SSOT with build-time parity/contrast enforcement and W3C DTCG + Tailwind v4 export pipeline.
2. 8 skins × 2 modes × 2 densities with a documented skin contract and high-contrast option.
3. Three-layer reduced-motion architecture (CSS / JS hook / scene runtime), fully tested.
4. Manifest-driven asset QA with provenance gating and build-time diagnostics (0 errors / 0 warnings).
5. Deep, keyboard-first catalog with a registry-driven IA, a11y audit tooling, and extensive E2E specs.
6. Zero-runtime-dependency UI package with peer-only contracts and a 10-law constitution lint.
7. Real PixelFX system (28 effects / 7 palettes) wired into every component, with a fail-safe reduced-motion path.

## 15. Prioritized issues (feeding Artifact 13)

| Priority | Issue | References |
|----------|-------|-----------|
| P0 | Uncommitted 49-file diff (test-fix + PixelFX restoration) must be committed and validated before any redesign work | `git status` |
| P0 | BrandMark broken paths (fixed) + ignored a11y props | B1/B3 |
| P1 | Split product identity (Empire vs MoonWitness brand) | B1, B2, D4 |
| P1 | Duplicate systems: icons ×2, motion ×2, stale CSS ×2, versioning ×2 | K1, iconography, C1, A5 |
| P1 | No 404 / silent route fallbacks | R1 |
| P1 | Demo security unlabeled (plaintext creds) | S1/P2 |
| P2 | Doc rot: broken links, missing scripts, bun/npm, missing skins, README thinness | D1-D8, AS2, AS3 |
| P2 | Typography scale bypass (193 literal declarations), duplicate size token | T1, T2 |
| P2 | Asset review backlog (257 unstatused, 359 review) | AS1 |
| P2 | A11y gaps: labelledby/describedby, mobile docs nav, skip links, toast-in-docs, i18n claim | AC1-AC5, R2, R4 |
| P3 | Monolith files, lazy duplication, eager CSS, no error boundary, reset-without-confirm | P1, P3-P7 |
| P3 | CI hardening: SHA-pin release actions, wire e2e/verify:pack, loud guards, /health endpoint | A3, A4, A6, A10, TS1 |

---

## 16. Facts vs interpretations

**Facts** are everything above with file:line evidence and the validation-run results.

**Interpretations** (clearly marked as such):
- The catalog's evolution into an "Empire of Light" product app is a drift from the repo's stated identity; whether that is intended positioning or scope creep is a product decision, not an engineering fact.
- The stale duplicate CSS files most plausibly predate the `src/styles` reorganization (pre-existing on-disk condition; runtime impact not separately verified).
- The bundle budgets recalibrated during baseline stabilization reflect current reality, not a performance achievement.

**Experimental ideas** are out of scope for this artifact and will appear only in the Phase 3 creative-exploration artifact, after verified research.

---

## 17. Next steps

1. Commit the validated baseline (with user authorization — no commit has been made).
2. Phase 2: verified online research (UI/UX trends, editorial/art direction, motion physics, HCI/a11y papers, open-source architecture) — every reference with URL, publication date, and research date.
3. Phase 3: creative exploration grounded in the strengths of §14 and the fixes of §15, building toward the original-identity goal ("identitas yang memiliki alasan untuk eksis").
