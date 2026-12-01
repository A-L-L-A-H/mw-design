# Artifact 7 — User Journeys

**Date:** 2026-12-02 · **Depends on:** Artifact 6 (IA), Artifact 3 (registers), Artifact 1 (audit evidence). **Status:** proposed; every "current friction" row cites the audited issue it comes from.

---

## 1. Personas

| Persona | Role | Primary register | What they need |
|---|---|---|---|
| **Dewi — the integrator** | Design engineer adopting `@moonwitness/ui` | Press | Accurate docs, copyable code, edition previews, a11y notes, fast search |
| **Rangga — the maintainer** | Internal design-system engineer | Press (workshop) | Honest lint, token pipeline, asset workflow, release discipline |
| **Sari — the curious visitor** | Prospective user of the product/demo | World | A clear "what is this", a story worth exploring, no dead ends |
| **Budi — the demo admin** | Evaluator exploring the admin demo | World | Understand what is demo vs real, no fake completeness |
| **"The witness we cannot see"** | Reader using keyboard, screen reader, reduced motion, or high contrast | All | Every journey below must be completable by them — this persona is cross-cutting, not a niche |

---

## 2. Journey J1 — First contact: "What is this?"

**Trigger:** link shared (README, social card, community post). **Entry:** portal or docs deep link.

| Step | Current experience | Evidence | Target experience |
|---|---|---|---|
| 1. Land | Portal hero imports legacy `allah-brand` identity alongside MoonWitness marks | Audit B1/B2; `EmpireOfLightHero.tsx:5-6` | Press-register landing: manifesto line, what the press is, three registers explained in one screen |
| 2. Orient | No explicit "demo" framing; auth asks for credentials | ISS-0024 | Visible demo label + "explore without an account" path; auth marked demo |
| 3. Choose a path | Desktop-only docs link | ISS-0041 | Two clear doors: "Use the system" (Docs) and "Enter the story" (World), both reachable on mobile |

**Success signal:** ≥ 1 navigation event to Docs or World within 60 s; zero auth dialogs forced.

---

## 3. Journey J2 — Component lookup & adoption (Dewi)

**Trigger:** "Does MoonWitness have a `<x>`?" **Entry:** command palette or docs.

| Step | Current experience | Evidence | Target experience |
|---|---|---|---|
| 1. Search | Palette exists; search tab on mobile opens it | `EmpireMobileBottomNav.tsx:82` | Palette groups results by section/component; combobox oracles (Artifact 2 §2) |
| 2. Read docs | Component pages exist for 75 components; docs voice is mono-heavy | Artifact 3 §4 (78 mono refs) | Reading voice default; page template: purpose → examples → API → a11y → editions → code (Artifact 6 §5) |
| 3. Verify behavior | Live examples render; toast host missing in docs view | ISS-0039 | Global toast host; every example interactive |
| 4. Check editions | Skin switcher exists (8 skins) | `themes/index.ts` | Edition gallery per component page (how it renders in all 8 editions) |
| 5. Copy code | Copy buttons exist (`copy-button.tsx`) | — | Copy includes import path + minimal props; code shown in V3 mono |
| 6. Integrate | Package is peer-only, zero runtime deps; export map hand-maintained | ISS-0032 | Generated export map with parity test; quickstart matches reality (ISS-0040) |

**Success signal:** time-to-first-copied-snippet < 90 s from palette open; docs page has zero broken examples.

---

## 4. Journey J3 — Edition exploration (Sari / Dewi)

**Trigger:** curiosity about theming. **Entry:** skin switcher or Genre DNA presets.

| Step | Current experience | Evidence | Target experience |
|---|---|---|---|
| 1. Switch | 8 skins switch live; Genre DNA presets apply skin+mode+density+motion profile | `dna-presets.ts` | Same, but each edition is explained as an edition (Artifact 3 §9), not a "theme" |
| 2. Persist | Theme stored in localStorage; cross-tab drift possible | ISS-0048 | Storage-event sync; no silent drift |
| 3. Judge contrast | High-contrast edition exists; per-skin contrast not automated | ISS-0044 area; Artifact 2 §7 | Per-edition contrast gate visible in docs ("this edition passes 4.5:1") |
| 4. Respect motion | Motion profiles exist; legacy `motion.tsx` bypasses reduced motion | ISS-0025 | All editions honor the three-layer reduced-motion path |

**Success signal:** switching editions never changes reading order or focus behavior; contrast gate green for all 8.

---

## 5. Journey J4 — The story: World exploration (Sari)

**Trigger:** "Enter the story." **Entry:** portal → world → item; community.

| Step | Current experience | Evidence | Target experience |
|---|---|---|---|
| 1. Enter world | World pages with diegetic UI; unknown world silently falls back to first seed | ISS-0028; `empireDb.ts:2801-2810` | Invalid world → explicit 404 with suggestions |
| 2. Browse items | Item detail exists; provenance chips for assets | — | Diegetic framing per Artifact 3 Register W; provenance visible |
| 3. Community | Feed/discussions/profile; posting flows exist | — | Status announcements per roles policy (Artifact 2 §2) |
| 4. Leave a trace | Fake DB persists locally | `mw.empire.fake-db.v2` | Demo label explains local-only persistence (D3) |

**Success signal:** zero silent route substitutions; demo state explained at every persistence point.

---

## 6. Journey J5 — First run: the Classroom (all personas)

**Trigger:** first visit (no localStorage state). **Entry:** `#start` overlay or automatic first-run invitation.

| Step | Current experience | Evidence | Target experience |
|---|---|---|---|
| 1. Invitation | None — first-run is the raw portal | — | Skippable invitation in Classroom register (crayon assets, Bu Guru) |
| 2. Learn by doing | — | — | 3–5 progressive, interactive steps (UXPin: progressive/interactive/skippable/revisitable) |
| 3. Exit & return | — | — | `#start` deep link; never blocks the product |

**Success signal:** onboarding completion or explicit skip recorded; no step requires motion to understand (reduced-motion parity).

---

## 7. Journey J6 — The maintenance loop (Rangga)

**Trigger:** token/component/asset change. **Entry:** local dev + CI.

| Step | Current experience | Evidence | Target experience |
|---|---|---|---|
| 1. Lint | Constitution lint reads **stale CSS copies** | ISS-0020 | Lint reads exported `src/styles/*`; stale files deleted |
| 2. Test | 185 UI + 130 tokens + 47 catalog tests pass; E2E not in CI | ISS-0021 | E2E in CI; no grep-guard skips (ISS-0022) |
| 3. Tokens | `packages/tokens` imports `ui/dist` (order-fragile) | ISS-0033 | Primer-style src→dist boundary with `lint:tokens` (Artifact 2 §4) |
| 4. Assets | 257 unstatused / 359 in review | ISS-0043 | Status workflow; brand assets statused first |
| 5. Release | Two release toolings; tag-pinned actions | ISS-0034/0035 | One tool; SHA-pinned workflows |
| 6. Health | No `/health`; CI check advisory | ISS-0023 | `/health` asserted by CI |

**Success signal:** a token change reaches consumers through one documented pipeline with green gates at every step.

---

## 8. Journey J7 — The witness we cannot see (cross-cutting)

**Path:** keyboard-only, screen reader, reduced motion, high contrast, 200 % zoom.

| Step | Current experience | Evidence | Target experience |
|---|---|---|---|
| 1. Skip into content | Skip links missing in world/community/admin | ISS-0042 | Skip link on every view |
| 2. Navigate | APG oracles partially met via Radix; ARIA coverage thin (1 labelledby / 2 describedby) | ISS-0044 | Composite widgets assert APG oracles in tests |
| 3. Operate kanban | Drag-only lane changes | **ISS-0050 (SC 2.5.7 AA)** | Per-card "move to lane" menu |
| 4. Reduce motion | Three-layer architecture exists; legacy motion bypasses it | ISS-0025 | No bypass remains |
| 5. Read status | Roles policy not yet codified | Artifact 2 §2 | `status` polite / `alert` blocking-only |
| 6. Zoom & localize | Oversized type overflow risk | Artifact 2 §7 | `clamp()` + 200 % zoom + long-string tests |

**Success signal:** every journey J1–J6 is completable in this path, verified by E2E with keyboard and reduced-motion emulation.

---

## 9. Journey-to-register map

| Journey | Press [P] | World [W] | Classroom [C] |
|---|---|---|---|
| J1 First contact | manifesto, docs door | story door | invitation |
| J2 Adoption | docs, playground | — | — |
| J3 Editions | edition docs | world skins | — |
| J4 Story | — | portal/world/community | — |
| J5 First run | — | — | onboarding overlay |
| J6 Maintenance | workshop, CI | admin demo | — |
| J7 Accessibility | all surfaces | all surfaces | all surfaces |

## 10. Open decisions affecting journeys

- **D2** changes J1 step 1 and J4 framing (identity architecture).
- **D3** changes J1 step 2 and J4 step 4 (demo honesty depth).
- Both are recorded in the roadmap; no journey above depends on a decision being made to *design* — only to *ship copy*.
