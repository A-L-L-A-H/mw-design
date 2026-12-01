# Artifact 10 — Technical Architecture Review

**Date:** 2026-12-02 · **Scope:** `mw-design` monorepo as audited (see `audit/product-audit-report.md`; findings referenced below as A*, P*, C*, etc.).
**Status:** review document — no code changes proposed are executed here; they feed Artifact 12 (roadmap) and Artifact 13 (prioritized issues).

---

## 1. Current architecture (verified)

```
mw-design/
├─ packages/ui          @moonwitness/ui          75 components · 120 icons · zero runtime deps
│                                                src/styles/tokens.css = token SSOT (865 lines, 165 vars)
│                                                pixelfx.tsx + pixelfx-registry.ts (canvas FX runtime)
├─ packages/assets      @moonwitness/assets      939 manifest assets · 37 pipeline scripts · provenance gate
├─ packages/tokens      @moonwitness/design-tokens thin re-export of ui/dist/token-exporter.js (A1)
└─ apps/ui-catalog      @moonwitness/ui-catalog  Vite/React 19 PWA · hash-routed Empire app · node server.ts
```

Verified green baseline (2026-12-02): typecheck ✓ · lint 10/10 laws (75/75 PixelFX-wired, 939 assets) · tests 185+130+4+47 ✓ · build ✓ · bundle budget ✓.

## 2. Layering assessment

**Sound:** `ui` has no runtime deps; peer contracts for Radix; tokens flow one way (ui → tokens package → consumers); assets are manifest-governed and fail-closed on provenance. This layering is the core strength to preserve.

**Broken/fragile seams (each verified):**

| Seam | Problem | Fix direction |
|---|---|---|
| tokens → ui/dist (A1) | Source package imports build output; build-order coupling; typecheck of `packages/tokens` alone can fail on fresh clone | Make `packages/tokens` build-time-generated or merge into `ui`'s exports; at minimum add prebuild dependency wiring in workspaces |
| lint → stale root CSS (C1) | `scripts/lint-repo.mjs:43-45` reads `packages/ui/components.css` (51 KB, stale) and `packages/ui/styles/tokens.css` (11 KB, stale) while package exports ship `src/styles/*` (221 KB / 25 KB) — lint validates artifacts nobody consumes | Point lint at `src/styles/*` or the export-map targets; delete stale copies after grep-verifying no consumers — **done, ISS-0020 closed 2026-12-02 (see changelog)** |
| ui package exports (A2) | ~76 explicit subpath entries duplicating a `./components/*` wildcard — drift-prone and audited only by eye | Generate the export map from the source tree at build time (the repo already generates tokens the same way) |
| catalog ↔ ui | Catalog is simultaneously the component showroom *and* a full product app (29 sections, portal/community/admin) — changes to ui ripple through product surfaces and vice versa | Long-term: separate the demo/product shell from the catalog docs surface; short-term: enforce import direction (catalog may import ui, never the reverse — already true, but make it lint-checked) |

## 3. Module-level debt (evidence in Artifact 1)

1. **Dual motion systems (K1):** `src/motion.tsx` (639 lines, sets `data-mw-motion`, **no reduced-motion handling**) still imported by `dna.tsx:3` (type import) and `templates.tsx:5` (`KineticText`) alongside `motion/index.tsx` (894 lines, reduced-motion aware). Any consumer using the legacy `MotionProvider` silently loses reduced-motion support. *Priority: P1 — a11y-relevant, small diff.*
2. **Dual icon systems:** `src/icons.tsx` (965 lines, inline) vs `src/icons/*.tsx` (120 forwardRef wrappers). Only one is exported via the barrel's chosen path; the other is dead weight in builds that import it. *P2 — decide canonical, deprecate the other with a codemod note.*
3. **God modules:** `empireDb.ts` (2,861 lines: types+seed+auth+moderation+CSV+routing), `catalog.tsx` (3,091), `ComponentPlayground.tsx` (2,655), `styles.css` (7,916). *P3 — split incrementally along existing seams (routing already extractable: `empireDb.ts:2786-2839`).*
4. **No error boundary (P4):** any lazy-section render error blanks the app. *P2 — one boundary at the section-router level covers all 29 sections.*

## 4. Build, CI/CD, release

- **CI guards fail silently (A3):** `if grep -q '"typecheck"' package.json; then ...` pattern in `ci.yml:64-86` means a renamed script disables its check without signal. Replace with explicit required steps.
- **Observability endpoint check is advisory only:** `ci.yml:84-87` echoes "No /health or /metrics endpoint found" and passes. Either add a `/health` route to `server.ts` or drop the step.
- **release.yml actions tag-pinned (A4)** while `ci.yml` is SHA-pinned + checksummed; **two release systems (A5)** (release-please + changesets). Pick one; the monorepo's historical flow should decide based on which generated the existing CHANGELOG.md.
- **`verify:pack` and Playwright E2E exist but are not wired into CI (A10/TS1)** — the highest-leverage CI change available: catalog UX tests are currently the only guard for the app's routing/state logic, and they don't run on PRs.
- **`dev-dist/` committed (A7):** generated service worker in git causes spurious diffs; add to `.gitignore` alongside the already-gitignored build outputs.

## 5. Runtime & deployment posture

- Two server runtimes diverge (Docker nginx has no `/api/ai/*` proxy — Artifact 1 §1). Document or unify; the AI panel degrades differently per deployment.
- `vite.config.ts:170-180` binds `0.0.0.0` with `allowedHosts: true` in dev *and* preview (P8/S2) — acceptable for local containers, unsafe as default; gate behind an env flag.
- No `/health` (A6) — needed by any orchestrator/uptime check before this is "production-grade".

## 6. Recommendations ranked (feed Artifact 12)

| Rank | Action | Effort | Risk if skipped |
|---|---|---|---|
| 1 | Point constitution lint at real CSS; delete stale duplicates | S | Lint keeps validating the wrong files |
| 2 | Wire `test:e2e` + `verify:pack` into CI; un-guard script steps | S | Silent coverage loss |
| 3 | Legacy `motion.tsx` consumers migrated to `motion/index.tsx`; legacy module deprecated | M | Reduced-motion blind spot in DNA/templates surfaces |
| 4 | Section-level error boundary in catalog | S | Full-app blank on one bad section |
| 5 | Single release tooling; SHA-pin release.yml | S | Supply-chain + versioning drift |
| 6 | Generate ui export map from source | M | Subpath drift continues |
| 7 | Resolve tokens-package build-order coupling | M | Fresh-clone breakage |
| 8 | Incremental split of `empireDb.ts` (routing first) | L | Maintainability ceiling |

All eight are additive or config-level — none violate rule H (no unnecessary destruction); each touches a running contract only with a clear reason recorded above.
