# Artifact 16 — Performance & Security Review

**Date:** 2026-12-02 · **Scope:** production performance posture and security posture of `mw-design` (packages + catalog app + server). Evidence base: Artifact 1 (`audit/product-audit-report.md`), Artifact 10, Artifact 11; every claim below was verified against source on 2026-12-02.

---

## Part A — Performance

### A.1 Verified current state

| Area | State | Evidence |
|---|---|---|
| Bundle budget enforcement | Custom gzip budget checker with per-section budgets; **all budgets pass** after recalibration to observed ceilings (recalibration ≠ improvement) | `apps/ui-catalog/scripts/check-ui-catalog-budget.mjs`, `bundle-budget.json`; baseline run 2026-12-02 |
| Code splitting | ~20 lazy section imports; manual vendor chunks in Vite config | `catalog.tsx:128-172` (lazy imports), `vite.config.ts` |
| PWA caching | vite-plugin-pwa + workbox runtime caching; precache ~354.8 / 500 KB gzip | baseline build output |
| Eager weight | Full `components.css` (7,972 lines), `catalog.tsx` (3,091), `empireDb.ts` (2,861) all in the entry path despite section-level lazy loading | import graph (Artifact 1 PF1) |
| Duplicate chunks | Eight `lazy()` wrappers of one `ExtendedControlsLab` module → nine module instances of the same chunk | `catalog.tsx:128-172` (PF2) |
| Animation runtime | Canvas-based PixelFX with explicit `active`/`reducedMotion`/`speed`/`seed` props; components disable FX under reduced motion; no WebGL | `pixelfx.tsx`, component wiring verified in baseline |
| Animation budgets | None — budgets cover JS/CSS gzip only (PF3) | `bundle-budget.json` |

### A.2 Assessment

- **Strength:** budget enforcement exists at all and runs green; section-level splitting is real and tested (Vitest lazy-fallback specs).
- **Risk 1 — entry-path weight:** the biggest known lever. `styles.css` is loaded whole for all 29 sections. Splitting per-section CSS would cut initial transfer meaningfully, but is a build-system change (Vite CSS code-splitting behavior with a single entry stylesheet) and must be measured against the budget checker afterward.
- **Risk 2 — canvas FX cost is unmeasured:** the PixelFX system is architected well (single canvas per layer, seed-deterministic, paused under reduced motion) but there is no frame-time or long-task measurement anywhere in the repo. Before adding FX-heavy scenes (likely in the redesign), add a Playwright long-task/RAF-sampling check.
- **Risk 3 — budgets describe current reality, not targets:** recalibrated ceilings lock in today's weight. Set target budgets below ceilings after the redesign so regressions signal.

### A.3 Ranked performance actions

1. **P2** — Add long-task/frame-time measurement for PixelFX scenes (Playwright performance spec).
2. **P2** — Deduplicate the eight `ExtendedControlsLab` lazy wrappers (one shared `lazy()` export; trivial diff).
3. **P3** — Evaluate per-section CSS splitting; re-baseline budgets with targets (not ceilings) after redesign.
4. **P3** — Sprite/texture asset preloading strategy for character-stage/scene surfaces once redesign lands (assets are manifest-tracked, so budget keys exist).

## Part B — Security

### B.1 Verified strengths

| Control | Evidence |
|---|---|
| Secret scanning | gitleaks with checksum verification + full-history scan in CI (`ci.yml`, security job) |
| Dependency audit | `bun audit --audit-level high` in CI |
| XSS-surface hygiene | `sanitizeUrl` utility with test coverage including protocol allow-list (`packages/ui/tests/audit-governance.test.mjs:12-69`); safe JSON-embedding pattern for bootstrap data (`catalog.tsx:3036-3048`) |
| Server hardening | 32 KB body cap pre-parse (`server/empireAiHandler.ts:5,34`); per-field length-limited sanitization of all echoed strings (`:58,126-137`); path-traversal guards on static serving (`server.ts:71,85`) |
| Pinned CI actions | `ci.yml` actions SHA-pinned with checksum verification |

### B.2 Verified weaknesses (ranked)

| # | Finding | Evidence | Severity | Fix direction |
|---|---|---|---|---|
| SEC1 | Demo auth presented as real login: plaintext `password` fields in localStorage (`empireDb.ts:33`), committed seed credentials `empire123` (`:197-213,436-501`), auth = string compare (`:1611`), admin gating client-side only; **nothing in the UI labels this as a fake/demo system** | verified | **P1** — not exploitable server-side (no real backend), but it teaches users to type credentials into a client-only gate and misrepresents the product's security posture | Label every auth surface as demo explicitly in copy; never accept real-looking credentials; document in README |
| SEC2 | Dev/preview servers bind `0.0.0.0` with `allowedHosts: true` | `vite.config.ts:170-180` | P2 (dev-only exposure; risk when run in shared networks/containers) | Gate behind env flag; default to localhost |
| SEC3 | Hardcoded model string in server handler, echoed as UI fallback label | `server/empireAiHandler.ts:4`, `EmpireAiAssistPanel.tsx:149` | P3 (config hygiene; no key material in repo — key read from env at runtime) | Env-driven config; label shows "AI (server-configured)" instead of asserting a model |
| SEC4 | `release.yml` uses tag-pinned actions while CI proper is SHA-pinned | `.github/workflows/release.yml:32-41` | P2 (supply-chain; the release workflow has secrets access) | SHA-pin to match ci.yml |
| SEC5 | Phantom `.env.example` vars imply config surface that doesn't exist | `.env.example` | P3 | Prune or implement |
| SEC6 | Client-side-only "admin" role gating in catalog (consequence of SEC1) | `empireDb.ts` role checks | P3 while demo-only | Same fix as SEC1 (labeling), plus never add real data to this path |

### B.3 Explicit non-findings

- No secrets committed (gitleaks full-history pass in CI; manual grep of seed data shows only demo strings).
- No server-side persistence of user input beyond process memory; AI proxy forwards sanitized prompt text only.
- `localStorage` usage contains no real PII (seed users are fictional).

## Part C — Production readiness verdict (performance + security slice)

| Dimension | Verdict |
|---|---|
| Bundle/perf enforcement | ✅ Green, needs target-based budgets |
| Runtime animation safety | ✅ Reduced-motion complete; needs measurement |
| Secret hygiene | ✅ Clean |
| Demo-app security honesty | ⚠️ Must label demo auth before any external exposure |
| Supply chain | ⚠️ release.yml pinning |
| Observability | ✅ `/health` with build info (ISS-0023 closed 2026-12-02) |

None of the ⚠️/❌ items blocks development; SEC1 labeling and `/health` are the two gates before this is honestly called "production-grade" for outside users.
