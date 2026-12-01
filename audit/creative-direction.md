# Artifact 3 — Creative Direction: **The Press**

**Date:** 2026-12-02 · **Subtitle:** One grammar, three registers, eight editions.
**Inputs:** Artifact 1 (audit), Artifact 2 (research: 2A visual/editorial, 2B HCI/a11y, 2C architecture), plus first-hand measurements taken for this document (font metrics via Playwright; token-usage counts via grep — provenance in §11).
**Status:** direction proposed; D2 (identity) recommendation included in §8, awaiting user sign-off. No implementation in this artifact.

---

## 1. Why this direction exists

The audit found a design system with genuine assets (939 manifest assets, 75 PixelFX-wired components, 8 skins, 5 font families, a crayon-pack with Indonesian roots) and three problems above the component level:

1. **No shared visual grammar.** The zine/manga skins, the game-world skins, and the crayon assets each have their own logic. Nothing states what unites them, so every new surface risks inventing a fourth dialect.
2. **Typography is under-used as identity.** The brand's most valuable asset is its editorial voice, but the component library speaks mostly in monospace (measured: 78 mono vs 11 sans token references in `components.css`), and sizes are fragmented (193 literal font-size declarations, 54 distinct values — audit T1).
3. **Identity is split** (audit B1/B2): MoonWitness (SVG lockups, zine aesthetic), "Empire of Light" (in-product universe using legacy `allah-brand` assets), and a crayon pack with classroom overtones — three registers with no stated relationship.

This direction does **not** import a new aesthetic. It names the grammar already latent in the repo's assets and disciplines it. That is what "original identity" means here: not novelty from trend lists, but an explicit, enforceable common language (master-prompt rule D — originality over imitation; rule E — consistency over decoration).

**Name:** *The Press.* MoonWitness is a witness that records and prints what it sees. Every surface is a printed sheet; every skin is an edition; the catalog's demo universe is the press's serialized story; the crayon pack is the press's classroom supplement.

---

## 2. Three candidate directions, one chosen

| Candidate | One-line thesis | Verdict |
|---|---|---|
| **A. The Press** | One print-workshop grammar (paper, ink, impression, registration, edition, cut) expressed through the three registers the repo already contains; skins become editions. | **CHOSEN** |
| B. Award-site maximalism | WebGL-first hero, glitch-default transitions, kinetic type everywhere, scroll-jacking. | **REJECTED — demonstrable harm** (below). |
| C. Clean SaaS neutrality | Strip the personality; converge on the `clean-motion` register; sell "professionalism." | **REJECTED — erases the only differentiator** (below). |

**Why B is rejected (rule F, function over appearance alone).** Each device in B has a named failure in fetched evidence: glitch/parallax/rapid motion are vestibular triggers (web.dev, Smashing, NN/g — Artifact 2 §3, §7); kinetic display type without clamp bounds breaks localization ("a headline that fits in English may overflow in German" — iTechGuides, Artifact 2 §7); award criteria barely count accessibility (8 mentions in 2/8 groups — Lynxflow, re-verified), so jury-mimicry optimizes the wrong metric. A direction whose signature move fails SC 2.3.3, `prefers-reduced-motion`, and reflow cannot be our identity.

**Why C is rejected.** The repo already contains a clean edition (`clean-motion`) — C is a vote to make the exception the rule. It would strand 939 assets (180 character sprites, 112 stickers, 89 state illustrations — measured from `manifest.json`) as decoration without a grammar, and the evidence says typographic identity — not neutrality — is what distinguishes award-winning work (24 mentions in 6/8 groups — Lynxflow). Neutrality is a finish, not an identity.

**Why A wins.** It satisfies rules D/E/F simultaneously: the grammar is derived from assets and names already in the repo (zine skins, halftone CSS, `riot-sticker.tsx`, `paper-note.tsx`, crayon pack); it unifies the three registers instead of adding a fourth; it is enforceable through tokens and lint; and every one of its laws has an evidence-based boundary that keeps it accessible.

---

## 3. The visual DNA — six laws

Each law states what it is, where it already exists in the repo, and its hard boundary.

**L1 — Paper before screen.** Grounds are warm paper, not sterile white; surfaces are sheets; elevation is print-like (border + hard offset shadow), never glass/blur.
*Already present:* `moonwitness-ink` swatch (`#f3efe4` ground, `#fffdf6` surface), cozy-rpg parchment, paper-note component.
*Boundary:* paper warmth must still pass per-edition contrast (L5 gate); no blur-heavy elevation (performance evidence, Artifact 2 §7 ambient guidance).

**L2 — Ink is the image.** Typography carries the identity; the ink line is heavy and confident; borders are drawn, not implied by shadows.
*Already present:* Anton/RoadRage/Grunge display voices; riot/ink skin border language; measured voice system in §4.
*Boundary:* display voices never carry functional labels or body text (measured legibility envelope in §4).

**L3 — Impression with intent.** Texture is printed: halftone/Ben-Day dots, stamps, registration marks, torn edges — used to mark *where* a surface belongs in the press, never as wallpaper.
*Already present:* 30 halftone + 9 sticker-badge CSS references; `riot-sticker.tsx`; crayon-pack stamps (`stamp-bintang-100`, `sticker-dalam-garis`).
*Boundary:* purely decorative texture is `aria-hidden`, static under reduced-motion, and cheap (CSS/SVG, no blur filters — performance evidence).

**L4 — Registration discipline.** Expressive type sits on a mechanical grid. Alignment is the press's precision; asymmetry is allowed only where it is *visually* unconventional but *structurally* sound ("a 'broken grid' should be visually unconventional, not structurally broken" — iTechGuides, Artifact 2 §7).
*Boundary:* reading order, heading-to-copy order, and tap targets survive every composition; mobile collapse is designed per surface, not left to auto-placement.

**L5 — Edition, not theme.** Color is edition identity: each edition carries exactly **one highlighter accent**; the accent behaves like a marker/stamp, never a rainbow. The eight existing skins are the eight editions (validation in §9).
*Already present:* the eight frozen swatches in `themes/index.ts` (Ink `#ffe031`, Compact `#00b8f0`, High Contrast `#ffd000`, Riot `#ff2e88`, Cartoon Pop `#ff5c5c`, Arcade Neon `#00e5ff`, Clean Motion `#2563eb`, Cozy RPG `#d97706`).
*Boundary:* every edition passes 4.5:1 body / 3:1 large-text contrast in CI (W3C SC 1.4.3 evidence, Artifact 2 §7); the high-contrast edition is mandatory across all registers.

**L6 — The cut.** Motion is an editorial act: a cut, a snap, a stamp — not ambient decoration by default. Motion is **optional** (three-layer reduced-motion architecture), **purposeful** (each effect declares feedback / state change / orientation / signifier — NN/g purposes, Artifact 2 §7), and **enforced** (constitution lint; future budget). Physics principles: 100–400 ms window, ease-out on enter, ease-in on exit, arcs over diagonals (NN/g, re-verified). The full motion spec lands in Artifacts 8–9 — this document promises principles only.
*Boundary:* reduced-motion = still frame or gentler replacement, never slow-motion; decorative loops `aria-hidden`; no effect is the sole carrier of state.

---

## 4. Typography — the measured voice system

Typography is the strategic axis (Artifact 2 §7: 24 mentions in 6/8 award groups vs 3 for asymmetric grids). The repo owns five families; until now nobody had measured them. Measured 2026-12-02 with a Playwright/canvas harness (method in §11), per 100 px em:

| Family | Cap height | x-height | H advance | 0 advance | Character | Role |
|---|---|---|---|---|---|---|
| **Anton** | 0.86 | 0.73 | 0.50 | 0.49 | Ultra-condensed poster; huge x/cap ratio (0.85) | **Display voice** |
| **Space Grotesk** | 0.70 | 0.49 | 0.66 | 0.64 | Normal-width grotesk; moderate x-height | **Reading voice** |
| **JetBrains Mono** | 0.73 | 0.55 | 0.60 | 0.60 | Fixed advance (0.60 em) | **Technical voice** |
| **Road Rage** | 0.61 | 0.46 | 0.37 | 0.34 | Very narrow brush; small cap for its size | **Loud voice A** |
| **MoonWitness Grunge** | 0.71 | 0.53 | 0.70 | 0.67 | Wide grunge display | **Loud voice B** |
| *(reference: default sans fallback)* | 0.67 | 0.45 | 0.72 | 0.50 | Headless-Chromium default (Arial-class) | Fallback reference |

**V1 — Display voice (Anton).** Page titles, covers, section openers, folio numerals. Its 0.86 em cap means it reads ~28 % larger than Space Grotesk at the same font-size; display sizes are set by cap-height intent, not by nominal px. Never body, never functional labels, never below reading sizes.

**V2 — Reading voice (Space Grotesk).** The default voice of the system: documentation, UI labels, body copy, navigation. Minimum body size 1 rem; documentation body targets a 60–75 character measure.

**V3 — Technical voice (JetBrains Mono).** Code, tokens, IDs, keys, numeric tables, keyboard hints. **Rebalance rule:** today mono is the *default* voice in components (measured: 78 mono vs 11 sans vs 36 display token references in `components.css`). The direction inverts this: reading voice becomes the default; mono becomes a deliberate accent for data. Migration is measured by a lint count target, not a big-bang rewrite.

**V4 — Loud voices (Road Rage, MoonWitness Grunge).** Sanctioned only in expressive editions (riot, cartoon, arcade) for headlines, stickers, and SFX typography. Because their cap heights differ, voice swaps need **cap compensation**: to match Anton's 0.86 em cap, Road Rage needs **1.41×** the size and Grunge **1.21×** (JetBrains Mono would need 1.18×). These ratios are craft constants, not suggestions.

**Scale discipline.** The 193 literals / 54 distinct values (audit T1) and the duplicate step (`--mw-font-size-2xs` and `--mw-font-size-xs` are both `0.75rem`, tokens.css:98-99) are consolidated *before* the scale lands (roadmap 2.5). Display sizes become `clamp()` families with per-edition bounds (MDN evidence, Artifact 2 §5), tested at 200 % zoom and against long localized strings.

**Fallback pairs.** All five families are Latin-only; content in any other script must route to the reading voice with a declared fallback. Each voice gets a metric-matched fallback pair with `size-adjust` (method: fallback x-height ÷ web-font x-height; e.g. against the measured reference, a Space Grotesk fallback needs ≈ 108.9 % size-adjust to match x-height). This closes the audit's size-adjust gap with numbers instead of intentions.

---

## 5. Color — editions, not gradients

- **One accent per edition** (L5), sourced from the frozen swatches. The accent appears at decision points only: active state, primary action, focus companion, stamp.
- **Ink and paper are the constant.** Grounds/surfaces/foregrounds stay within each edition's measured token set; no per-component color invention.
- **Gradients are not part of the DNA.** The award-track gradient trend (Awwwards homepage, Artifact 2 §7) is legitimate for other brands; our edition model requires a single flat accent with print character. Exceptions require a recorded decision (rule I).
- **Contrast is a gate, not a review note:** automated per-edition check (4.5:1 / 3:1; do not round ratios — 4.499:1 fails). Incidental-text exemption applies only to decoration, never to labels, values, or controls.

---

## 6. Texture & illustration — the impression layer

- **Asset sources:** crayon-pack (14 items: mascot `mascot-bu-guru`, characters, backgrounds, stickers), manifest stickers (112), state illustrations (89), and the existing halftone/sticker CSS utilities.
- **Register-bound usage:** the Classroom register (§8) owns crayon texture; the World register owns sprites/stickers/scanlines; the Press register uses halftone and registration marks only.
- **Provenance:** every impression asset goes through the manifest/provenance gate (existing `lint-repo` verification, 939 assets verified) and is statused before wide use (audit AS1 backlog).
- **Performance:** CSS/SVG first; no blur filters or heavy shadows on looping decorative layers (performance evidence, Artifact 2 §7).

---

## 7. Motion — principles only (spec deferred)

1. **Optional:** every effect has a reduced-motion path (still frame or gentler replacement); the three-layer architecture is the foundation (Artifact 2 §3).
2. **Purposeful:** every effect declares one of four purposes (feedback / state change / orientation / signifier); decoration is not a purpose.
3. **Enforced:** the constitution lint stays the gate; a future motion budget (experimental, Artifact 2 §3) is a candidate, not a promise.
4. **Physics:** 100–400 ms window; ease-out enter / ease-in exit; arcs over diagonals; frequency ↔ subtlety inverse relation. Detailed tokens and per-component contracts land in Artifacts 8–9.

---

## 8. The three registers — and the identity recommendation (D2)

| Register | Surfaces | Aesthetic logic | Evidence basis |
|---|---|---|---|
| **P — The Press** | Design-system brand, documentation, catalog chrome, marketing | Zine/editorial: paper, ink, halftone, registration, highlighter accent. Reading-first. | Editorial structural-integrity rules (Artifact 2 §7); brutalism confined to chrome |
| **W — The World** | Catalog demo universe ("Empire of Light"), component showcase, comic-theater, character-stage | Diegetic game-world UI: sprites, stickers, panel cuts, arcade/cartoon/riot editions | Game-UI discipline (Artifact 2 §7): diegetic showcase, input-complete menus, lightweight |
| **C — The Classroom** | Onboarding, empty states, educational content, crayon-pack narrative | Childhood-art: crayon texture, stamps, Bu Guru mascot, sticker rewards | Retro/pixel demand evidence + performance gate (Artifact 2 §7) |

**The relationship — one publisher, three imprints.** MoonWitness is the publisher (register P). "Empire of Light" is the press's serialized story (register W) — a sanctioned in-product universe, not a competing brand. The crayon pack is the press's classroom supplement (register C). All three share the six laws; they differ in voice, accent, and texture — not in grammar.

**Recommendation for D2 (single recommendation, not a menu):** unify the product identity under **MoonWitness**; sanction "Empire of Light" explicitly as the catalog's narrative universe with its own logo lockup derived from the MoonWitness symbol; **retire the legacy `allah-brand` assets** from product chrome (archive with provenance — rule H, no deletion). This resolves the audit's identity split without killing either narrative.

---

## 9. Validation against the eight existing skins — no ninth skin required

| Edition (skin) | Register | Edition identity | How the six laws express | Changes needed |
|---|---|---|---|---|
| `moonwitness-ink` (default) | P | Canonical zine edition | All six laws at full strength | Typographic rebalance (V2 default) |
| `moonwitness-compact` | P | Operational/trade edition | Paper, ink, registration; impression reduced | V2 default; mono diet |
| `moonwitness-high-contrast` | P (mandatory overlay) | Accessibility edition | Ink maximized, impression suppressed, contrast gate at maximum | Contrast re-audit under new type scale |
| `moonwitness-riot` | W | Punk-zine edition | Ink heavy, halftone, loud voices, magenta accent | Cap compensation for loud voices |
| `cartoon-pop` | W | Cel edition | Ink line, chunky offset shadows, rounded cuts | Motion purpose audit |
| `arcade-neon` | W | HUD edition | Scanline impression, cyan accent, cut-style transitions | Contrast gate on dark ground |
| `cozy-rpg` | W↔C bridge | Storybook edition | Paper, stamp, gold accent, gentle cadence | V2 default; stamp texture set |
| `clean-motion` | P | Neutral/mass-market edition | Paper, registration; impression minimal | Keep as the press's "paperback" — no stripping of other editions |

**Register C (Classroom) requires no skin.** It is expressed through crayon-pack assets, stickers, and state illustrations inside the W editions and onboarding surfaces. **If this direction needed a ninth skin to be coherent, it would be dishonest to the system as it exists; it does not.**

---

## 10. What this direction refuses

1. **A new aesthetic layer** — the grammar is discovered from existing assets, not added (rule D/H).
2. **Glitch/parallax/scroll-jacking as signature moves** — vestibular evidence; opt-in experiments only (Artifact 2 §10, items 8–9).
3. **Brutalist density for documentation body copy** — "less readable for extended reading" (Elementor, Artifact 2 §7).
4. **Multi-accent gradients and rainbow palettes** — one highlighter per edition.
5. **Jury-mimicry** — award criteria barely count accessibility; we do not optimize for juries (Artifact 2 §10, item 14).
6. **A fourth dialect for every new surface** — new surfaces must declare register + edition; anything else is out of system.
7. **Promise inflation** — motion budgets, new skins, or features named as experiments are not commitments; commitments live in Artifacts 8–9 and the roadmap.

---

## 11. Provenance & method (rule J — reproducible)

- **Font metrics:** Playwright/Chromium canvas harness, `measureText` at 100 px with explicit `document.fonts.load()` per family, woff2 sources from `packages/assets/fonts/*-latin.woff2`. Script: `C:\Users\bjo16\.t3\userdata\attachments\font-metrics\measure-fonts.cjs` (outside the repo). Raw output recorded 2026-12-02: Anton H.adv 49.90/cap 86/x 73; Space Grotesk 65.60/70/49; JetBrains Mono 60.00/73/55; Road Rage 36.80/61/46; MoonWitness Grunge 69.60/71/53; fallback reference 72.22/67/45.
- **Token-usage counts:** `grep -o "var(--mw-font-[a-z-]*" packages/ui/src/styles/components.css | sort | uniq -c` → mono 78, display 36, sans 11, brush 5, condensed 1 (font-size tokens filtered out of the ratio).
- **Asset counts:** `manifest.json` → 939 assets; kinds: character-sprite 180, icon 120, sticker 112, state-illustration 89, animation-frame 52, etc. `crayon-pack.json` → 14 items (brand 2, background 4, character 4, sticker 3, illustration 1).
- **Skin data:** `packages/ui/src/themes/index.ts:42-170` (8 frozen skins), `dna-presets.ts:24-85` (5 genre DNA presets).
- **Research evidence:** all citations resolve to Artifact 2 (§ references given inline), which carries URLs, dates, and verification status.

---

## 12. Handoff

- **Artifact 4 (brand identity guidelines)** — formalize the six laws into token rules, voice-and-tone, and lockup usage; codify V1–V4 with the measured constants.
- **Artifact 5 (manifesto)** — the press's narrative voice; "one publisher, three imprints" as public positioning (pending D2).
- **Artifacts 6–7 (IA, journey)** — map registers to navigation and flows; Classroom register owns onboarding/empty states.
- **Artifacts 8–9 (design system & interaction specs)** — type scale (post-consolidation), motion spec, per-edition contrast automation, component contracts (including ISS-0050 kanban alternative).
- **Roadmap touch-points** — the typographic rebalance joins Wave 2.5; register work begins Wave 3; no implementation before Waves 0–2 gates.
