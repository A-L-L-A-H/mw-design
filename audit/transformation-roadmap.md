# Artifact 12 — Transformation Roadmap

**Date:** 2026-12-02 · **Inputs:** Artifact 1 (audit), 10 (architecture), 11 (API/data), 15 (QA), 16 (perf/security), 17 (deployment). Research-dependent creative phases (3–5) are scoped but not yet scheduled — their effort estimates are provisional until Phase 2 findings land.

**Rules honored:** additive-first (no feature removal without impact analysis — rule H); every step has a validation gate (rule J); nothing below executes until the P0 commit is authorized.

---

## Wave 0 — Baseline lock (blocking everything)

| Step | Action | Gate | Effort |
|---|---|---|---|
| 0.1 | Commit the 49-file validated working tree (test-fix campaign + PixelFX restoration + Panel/BrandMark fixes) | full validation table green (Artifact 15 §1) | S |
| 0.2 | Tag/pre-release note documenting the baseline | changelog entry (Artifact 14 starts here) | S |

## Wave 1 — Honest gates (P1; before any redesign lands)

| Step | Action | Gate | Effort |
|---|---|---|---|
| 1.1 | Lint reads real CSS (`src/styles/*`); delete stale `packages/ui/components.css` + `styles/tokens.css` after consumer grep | lint green; zero import references | S |
| 1.2 | Un-guard CI steps; wire `verify:pack`, bundle-budget checker, Playwright E2E into CI | CI runs all suites; no silent skips | S–M |
| 1.3 | `/health` endpoint in `server.ts` | CI observability check becomes assertive | S |
| 1.4 | Demo-auth labeling in UI + README deployment-mode matrix | manual review + doc check | S |
| 1.5 | Legacy `motion.tsx` consumers migrated to `motion/index.tsx` (dna.tsx type import, templates.tsx `KineticText`); legacy module deprecated | tests + reduced-motion spec green | M |
| 1.6 | Section-level error boundary in catalog | error-state tests | S |
| 1.7 | `worlds.length === 9` persistence guard loosened (Artifact 11 DATA3) | empireDb tests incl. 10-world case | S |

## Wave 2 — System consolidation (P1–P2)

| Step | Action | Gate | Effort |
|---|---|---|---|
| 2.1 | Canonical icon system decision; other system deprecated with codemod note | icons tests; barrel unchanged for consumers | M |
| 2.2 | Generate `packages/ui` export map from source tree | token-exporter-style parity test for exports | M |
| 2.3 | Single release tooling; SHA-pin release.yml | release dry-run | S |
| 2.4 | Resolve tokens→dist coupling (prebuild wiring or generated package) | fresh-clone typecheck+build order | M |
| 2.5 | Typography scale: eliminate 193 literal font-size declarations via tokens; dedupe `2xs`/`xs` steps | lint law extension + visual spot-check | L |
| 2.6 | Asset review backlog burn-down (257 unstatused, 359 review) starting with icons (120) | manifest status coverage ≥ 95% | L |
| 2.7 | PixelFX performance measurement (Playwright long-task spec) | baseline numbers recorded in changelog | M |

## Wave 3 — Experience redesign (Phases 3–6; research-dependent, provisional)

| Step | Action | Depends on |
|---|---|---|
| 3.1 | Creative direction + final DNA (Artifacts 3–4) | Phase 2 research reports |
| 3.2 | Manifesto + narrative unification: resolve MoonWitness vs "Empire of Light" split as a deliberate product decision (Artifact 5) | 3.1 + user input |
| 3.3 | IA + user journey redesign incl. 404 state, mobile DOCS access, skip links everywhere, single search surface strategy (Artifacts 6–7) | 3.1 |
| 3.4 | Design-system spec + component/interaction spec (Artifacts 8–9) | 3.1–3.3 |
| 3.5 | Implementation (Phase 6) in vertical slices, each slice gated by the full validation table + budget check | 3.4 |

## Wave 4 — Production finalization (Phases 7–9)

Steps 6–10 of the go-live checklist (Artifact 17 §6), plus changelog/QA/final-readiness artifacts (14–18) updated continuously from Wave 1 onward — not written retroactively.

---

## Sequencing principles

1. **Nothing redesign-shaped until Waves 0–2.1–2.4 land** — redesigning on top of dual systems multiplies the work (the redesign would have to touch both icon systems, both motion systems).
2. **Every wave ends with the full validation table** (typecheck/lint/tests/build/budget) recorded in the changelog.
3. **Estimates:** S = hours, M = ≤1 day, L = multi-day. Waves 1–2 are roughly 1–2 weeks of focused work; Wave 3+ scheduling awaits research findings and the identity decision (3.2), which is a genuine user decision point.

## Decision points requiring the user

- **D1:** authorize the Wave-0 commit (nothing has been committed).
- **D2:** brand direction — MoonWitness as the single identity vs "Empire of Light" as a sanctioned in-product universe (affects Artifacts 3–5).
- **D3:** demo-app honesty model — label-only vs gated demo mode (affects Artifact 17 gate 5).
