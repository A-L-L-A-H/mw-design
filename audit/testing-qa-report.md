# Artifact 15 — Testing & QA Report

**Date:** 2026-12-02 · **Scope:** test architecture and the QA validation of the current working-tree state (post test-fix campaign + PixelFX restoration). Companion to Artifact 1 (§13).

---

## 1. Validation results (executed 2026-12-02, all commands run for real)

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | ✅ exit 0 (all 4 workspaces) |
| Constitution lint | `npm run lint` (`scripts/lint-repo.mjs`) | ✅ 10/10 laws · 75/75 components exported & PixelFX-wired · 939 manifest assets verified |
| UI unit/integration | `npm test --workspace=@moonwitness/ui` (node --test, 31 test files) | ✅ 185/185 |
| Tokens | root `npm test` (tokens workspace) | ✅ 130/130 |
| Assets | root `npm test` (assets package, 19 test files on disk) | ✅ 4/4 run by the root glob |
| Catalog unit (Vitest) | root `npm test` | ✅ 47/47 |
| Social preview | root `npm test` | ✅ pass |
| Production build | `npm run build` | ✅ exit 0, PWA generated |
| Bundle budget | `node apps/ui-catalog/scripts/check-ui-catalog-budget.mjs` | ✅ all sections under budget (precache ~354.8/500 KB gzip) |
| forwardRef warning | targeted run + log grep | ✅ 0 occurrences (was persistent before Panel fix) |

## 2. Test architecture inventory

| Layer | Framework | Files | Notes |
|---|---|---|---|
| UI components | node:test + JSDOM/RTL + `renderToStaticMarkup` SSR assertions + React.act | 31 test files in `packages/ui/tests/` | data-attribute contract style (`data-slot/-state/-tone/-variant/-frame/-sprite-*`); dedupe tests pin deprecated components' existence |
| Tokens | node:test (parity/contrast/exporters) | within UI suite family | build-time parity + W3C DTCG + Tailwind preset verification |
| Assets | node:test via root glob | 19 files, 4 exercised by `test:assets` glob | manifest/hash/duplicate/provenance checks; coverage depth uneven (Artifact 1 TS4) |
| Catalog unit | Vitest + JSDOM | 6 `.test.mjs` + 2 `.test.tsx` + bundle-budget test | lazy fallbacks, budget, comic lab, scene harness |
| E2E | Playwright | 6 spec files (`catalog`, `catalog-phase5`, `components-integration`, `components-primitives`→Vitest actually, `fx-lab`, `scene-harness`, `asset-review-status`) | keyboard/a11y/lazy-loading journeys; **not wired into CI** |
| Lint as QA | 10-law constitution script | 1 file | acts as an architectural regression gate (PixelFX wiring, token purity, exports) |

## 3. QA findings on the test suite itself

| # | Finding | Evidence | Priority |
|---|---|---|---|
| QA1 | Playwright E2E never runs in CI — the deepest behavioral specs (routing, keyboard, a11y journeys) are manual-only gates | `ci.yml` has no Playwright step | P1 |
| QA2 | CI steps silently skip when scripts are renamed (grep-guard pattern) | `ci.yml:64-86` | P1 |
| QA3 | `test:assets` glob runs 4 tests while 19 test files exist — 15 files provide no CI signal | `package.json:15` glob vs `packages/assets/tests/` | P2 |
| QA4 | Deprecated components pinned by *existence* tests only (no behavior coverage) | `dedupe-components.test.mjs:8-35` | P3 |
| QA5 | `TEST_FIX_PLAN.md` documents 61 historical failures; the fix campaign's 49-file diff is validated green but uncommitted — regression risk until committed | working tree | P0 (process) |
| QA6 | No coverage measurement configured anywhere | no c8/istanbul config in repo | P3 |

## 4. Fixed-in-this-campaign verification record

Each fix below was verified by a real test run, not asserted (rule G):

1. **PixelFX restoration (7 components)** — character-stage, layered-scene, sprite-player, speech-bubble, scene-particles, scene-transitions, effects: wiring restored using real registry APIs (verified against `pixelfx-registry.ts` / `pixelfx.tsx` signatures and the historical `8b846db` implementation); LAW 5 lint green; `scene-components`/`scene-fx-audio`/`effects` suites pass.
2. **Panel forwardRef** — render function now takes `(props, ref)`; arity probe `Panel.render.length === 2`; warning count 0 in full UI suite log.
3. **BrandMark asset paths** — lockup/wordmark fileMap corrected to existing `moonwitness-*.svg` assets; full green re-run after change.

## 5. Acceptance criteria going forward (for all future phases)

- Every implemented phase re-runs the full validation table (§1) and records results in the changelog (Artifact 14).
- Any budget change states whether it is a target or a recalibrated ceiling.
- No "fixed" claim without a command + result pair in the changelog.
- E2E specs must run in CI before any redesign work is declared integrated (Phase 7 gate).
