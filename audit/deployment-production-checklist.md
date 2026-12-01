# Artifact 17 — Deployment & Production Checklist

**Date:** 2026-12-02 · **Status:** current-state assessment + gates. ☐ = not yet satisfied, ☑ = verified satisfied.

---

## 1. Build & artifact pipeline

| Item | Status | Evidence / gate to close |
|---|---|---|
| Reproducible install (lockfile) | ☑ | `bun install --frozen-lockfile` in CI; bun.lock present |
| Typecheck in CI | ☑ | `ci.yml` typecheck step (grep-guarded — see §4 risk) |
| Constitution lint in CI | ☑ | `ci.yml` lint step |
| Production build in CI | ☑ | `ci.yml` build step |
| Bundle budget gate | ☑ locally / ☐ CI | checker exists and passes locally; not a CI step yet |
| `verify:pack` in CI | ☐ | script exists (`package.json:20`), unwired |
| PWA precache within budget | ☑ | ~354.8/500 KB gzip (2026-12-02 build) |
| `dev-dist/` out of git | ☐ | committed artifact causes diff noise; add to `.gitignore` |

## 2. Runtime environments

| Item | Status | Notes |
|---|---|---|
| Static hosting path (nginx/Docker) | ☑ works | AI endpoints absent by design in this path — **must be documented** (☐) |
| Node server path (`server.ts`, :8080) | ☑ works | AI proxy with body cap + sanitization |
| `/health` endpoint | ☑ works | `GET /health` → JSON build info (version/commit/uptime); CI probes it end-to-end (ISS-0023 closed 2026-12-02) |
| `/metrics` endpoint | ☐ | none (acceptable for demo; block for "production-grade" claim) |
| Env var surface | ⚠️ | `.env.example` lists 3 phantom vars (prune/implement); AI key read from env at runtime (good) |
| Bind config | ⚠️ | `0.0.0.0` + `allowedHosts: true` defaults (`vite.config.ts:170-180`) — gate behind env flag |

## 3. Security gates (from Artifact 16 Part B)

| Gate | Status |
|---|---|
| Secret scanning (gitleaks, full history) in CI | ☑ |
| Dependency audit in CI | ☑ |
| `sanitizeUrl` + static-serve traversal guards | ☑ |
| release.yml actions SHA-pinned | ☐ (tag-pinned today) |
| Demo auth clearly labeled as demo in UI | ☐ — **hard gate before external exposure** |
| No real credentials/PII in seed data | ☑ (fictional seeds only) |

## 4. CI hardening gates (from Artifacts 10/15)

| Gate | Status |
|---|---|
| CI steps fail loudly (no grep-guards) | ☐ |
| Playwright E2E in CI | ☐ |
| Single release tooling (release-please vs changesets) | ☐ both configured |
| CI claims in SDK docs match reality | ☐ (`SdkQuickstartSection.tsx:59-66` overstates) |

## 5. Documentation gates

| Gate | Status |
|---|---|
| README matches reality (bun vs npm, script list, sitemap, demo accounts, shortcuts) | ☐ (Artifact 1 §12 D1/D5) |
| Assets README links resolve | ☐ (`docs/design/assets/*` missing) |
| TOKENS.md covers all 8 skins | ☐ (4 of 8) |
| Deployment mode matrix (nginx vs node server) documented | ☐ |

## 6. Ordered go-live checklist (minimal honest path)

1. ☐ Commit the validated working tree (user authorization pending) — P0.
2. ☐ Lint reads real CSS; delete stale duplicates — P1 (prevents false-green gates).
3. ☐ Un-guard CI steps; wire `verify:pack`, bundle-budget, and Playwright into CI — P1.
4. ☑ Add `/health` to `server.ts` — done 2026-12-02 (ISS-0023); CI now asserts it.
5. ☐ Label demo auth in UI; add deployment-mode note to README — P1 (external-exposure gate).
6. ☐ SHA-pin release.yml; pick one release tool — P2.
7. ☐ Fix `worlds.length === 9` persistence guard — P2 (before any world additions).
8. ☐ Prune phantom env vars; bind-config env flag; `dev-dist/` gitignore — P2/P3.
9. ☐ README/TOKENS.md/assets-docs refresh — P2.
10. ☐ Full §1 validation table re-run + changelog entry — final gate.

Items 1–5 are the difference between "runs" and "production-grade"; items 6–10 close the honesty gaps found in the audit. No item requires destructive changes to running contracts.
