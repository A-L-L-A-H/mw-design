# Artifact 6 — Information Architecture

**Date:** 2026-12-02 · **Depends on:** Artifacts 3 (registers), 4 (brand), 2 (research). **Status:** proposed; URL changes are additive only (rule H).

---

## 1. Current IA (verified 2026-12-02)

**App views** — hash-routed via `parseEmpireHash` (`empireDb.ts:2796-2839`):

| Route | View | Sub-structure |
|---|---|---|
| `#` / `#portal` / `#top` | Portal | — |
| `#world/<worldId>` | World | `#world/<worldId>/item/<itemId>`; unknown worldId silently falls back to first seed |
| `#community` | Community | tabs `feed` (default) · `discussions` · `profile` · `post/<id>` |
| `#admin` | Admin | tabs `overview` (default) · `analytics` · `users` · `worlds` · `moderation` · `audit` |
| `#docs` | Docs | sectionId `foundations` (default) |
| `#<anything-else>` | Docs | **silently treated as a docs section id** (ISS-0028) |

**Docs sections** (10, from the section registry, `catalog.tsx:1019-2439`): `foundations`, `playground`, `brand`, `typography`, `materials`, `actions`, `forms`, `overlays`, `assets`, `charts`.

**Navigation surfaces:** desktop shell header; mobile bottom nav with 5 tabs — Portal, Worlds, Community, Admin, Search (`EmpireMobileBottomNav.tsx:12-85`), where Search opens the command palette (not a route). **Docs is unreachable on mobile** (ISS-0041). No skip links in world/community/admin (ISS-0042). No 404 state anywhere (ISS-0028).

**Defects this IA fixes:** silent route fallbacks (ISS-0028), mobile docs gap (ISS-0041), missing skip links (ISS-0042), unlabeled demo admin (ISS-0024/D3), docs grouping that mixes foundations, workshop tools, and showcases in one flat list.

---

## 2. IA principles (evidence-linked)

1. **Register clarity:** every surface declares its register — Press (docs/chrome), World (demo universe), Classroom (onboarding). Users should always know which "imprint" they are reading (Artifact 3 §8).
2. **Every input method reaches every menu** (UXPin, Artifact 2 §7): no drag-only, hover-only, or gesture-only navigation.
3. **Known URL in, same page out:** deep links resolve deterministically; unknown URLs get an explicit not-found state (WCAG-friendly, honest).
4. **≤ 5 mobile tabs, ≤ 7 desktop top-level items**; everything else lives one level down (documented pattern; avoids a second navigation system).
5. **One search surface:** the command palette is the only search; it groups results by register and by docs section.
6. **Current location is always visible:** `aria-current` on nav, breadcrumbs on world/docs detail, document title reflects location.

---

## 3. Target sitemap

```
MoonWitness
├── Home (Portal)                    [W]  — landing, register explainer, entry points
├── Docs                             [P]  — first-class, mobile-reachable
│   ├── Foundations                  #foundations
│   │   └── (semantic color, identity, icons, editorial composition)
│   ├── Typography                   #typography
│   ├── Brand                        #brand
│   ├── Components
│   │   ├── Actions & feedback       #actions
│   │   ├── Forms                    #forms
│   │   ├── Overlays                 #overlays
│   │   ├── Materials & effects      #materials
│   │   └── Charts                   #charts
│   └── Workshop
│       ├── Playground               #playground
│       └── Assets                   #assets
├── World                            [W]
│   ├── World index → world/<id> → item/<id>
│   └── Community: feed · discussions · profile · post/<id>
├── Start                            [C]  — onboarding overlay, deep-linkable #start (skippable, revisitable)
├── Admin (Demo)                     [W]  — tabs unchanged; visibly labeled demo
├── Search (overlay)                      — command palette, ⌘K / Ctrl+K
└── Not found (404)                       — explicit state for unknown routes
```

**Grouping rationale:** the 10 docs sections keep their **hash ids unchanged** (no URL breakage). Only the navigation grouping changes: Foundations (foundations, typography, brand), Components (actions, forms, overlays, materials, charts), Workshop (playground, assets). `#docs` continues to resolve to foundations.

---

## 4. Navigation model

### 4.1 Desktop (Press register chrome)

Top-level: **Docs · Playground · Assets · World · Community**, plus utilities: Search (⌘K), skin/edition switcher, density, locale (en/id), auth. Maximum 7 top-level items; no dropdown-only destinations without keyboard equivalents.

### 4.2 Mobile bottom nav — fix ISS-0041 without a sixth tab

Current: Portal · Worlds · Community · Admin · Search. Target: **Home · Docs · World · Community · Search** — Docs replaces Admin in the bar; Admin moves into the account/portal menu (it is a demo surface, lower priority than documentation on a documentation product). Search keeps opening the palette.

### 4.3 Route contract

| URL | Resolves to | On unknown input |
|---|---|---|
| `#` `#portal` `#top` | Portal | — |
| `#docs` | Docs → foundations | — |
| `#<known-section-id>` | Docs → that section | — |
| `#<unknown>` | **404 view** (new) | Suggest nearest sections + link home; no silent docs fallback |
| `#world/<valid-id>[/item/<id>]` | World | **404** for invalid world ids (no silent seed fallback) |
| `#community/<valid-tab>` | Community | invalid tab → feed (documented default, not silence) |
| `#admin/<valid-tab>` | Admin | invalid tab → overview (documented default) |
| `#start` | Onboarding overlay over Portal | — |

**Test updates required:** `catalog-phase5.spec.ts:144-157` currently asserts the silent fallback; it is rewritten to assert the 404 state (deliberate behavior change, recorded in the changelog).

---

## 5. Page templates

- **Docs section:** title + one-line purpose → live examples (each with description) → props/API table → accessibility notes (oracles from Artifact 2 §2) → edition gallery (component across the 8 editions) → copyable code.
- **World page:** world header (diegetic) → items grid → item detail with provenance chip.
- **Community:** tab header → list → detail with breadcrumb back.
- **Admin (Demo):** persistent "Demo data" banner (D3) → tab content.
- **404:** witness-voiced copy ("This page was never printed.") + suggestions + search + home link.

---

## 6. Search (command palette)

- Single surface; opened by ⌘K / Ctrl+K, the mobile Search tab, and a header button.
- Result groups: **Docs sections · Components · Assets · Worlds · Community posts · Actions** (theme switch, density, locale).
- Keyboard contract: combobox pattern oracles (Artifact 2 §2) — `aria-expanded`, arrow navigation, Enter to open, Escape to dismiss.
- Recent items and empty state (Classroom voice allowed here).

---

## 7. Accessibility of navigation (hard requirements)

1. Skip link ("Skip to content") on **every** view, first focusable element (ISS-0042).
2. Route changes move focus to the new view's `<h1>`/main and update `document.title` (SPA focus management).
3. `aria-current="page"` on active nav item; mobile tabs expose pressed state.
4. Landmarks: one `<main>`, one `<nav>` per navigation region with distinct labels, footer `contentinfo`.
5. The bottom nav remains operable at 200 % zoom and with 24×24 px targets minimum (SC 2.5.8).

---

## 8. Register-to-surface map

| Register | Surfaces | Nav implication |
|---|---|---|
| Press [P] | Docs, chrome, marketing, README | Default entry for developers; docs is a top-level destination |
| World [W] | Portal, World, Community, Admin demo | Clearly a demo universe; demo labels persistent |
| Classroom [C] | Onboarding `#start`, empty states, educational content | Never blocks the product; skippable and revisitable |

---

## 9. Migration notes (additive-first)

- Hash ids unchanged; only unknown-hash behavior changes (404) — test updates listed in §4.3.
- Mobile tab change is a one-line composition change in `EmpireMobileBottomNav.tsx` + docs entry point.
- Admin relocation to account menu keeps `#admin` URLs working (deep links unaffected).
- No new routing library; the existing `parseEmpireHash`/`serializeEmpireRoute` contract is extended, not replaced.

## 10. Success criteria

- 100 % of nav destinations reachable by keyboard from any view (E2E).
- Docs reachable in ≤ 1 tap on mobile (E2E assertion).
- Unknown URL renders 404 with suggestions (E2E).
- Skip link present on all 5 views (E2E).
- No route silently falls back (unit tests on the parser).
