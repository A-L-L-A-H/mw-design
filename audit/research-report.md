# Artifact 2 — Research & Reference Report

**Date:** 2026-12-02 · **Status:** ✅ COMPLETE — all three research tracks landed: 2A (visual/editorial/game-UI), 2B (HCI/a11y/tokens/web platform), 2C (open-source design-system architecture).
**Evidence rule:** every reference carries a real URL that was fetched during research, its publication/update date as stated on the fetched page, and research date 2026-12-02. Unfetchable sources were dropped or listed as gaps — never cited. Facts, interpretations, and experimental ideas are separately labeled.
**Raw reports:** `audit/research/phase-2a-visual-editorial-trends.md`, `audit/research/phase-2b-hci-a11y-tokens.md`, `audit/research/phase-2c-design-system-architecture.md`. The three load-bearing 2A sources (NN/g durations, Smashing ambient animations, Lynxflow award counts) were independently re-fetched by the synthesizing pass and their quoted figures verified before entering this document.

---

## 1. What this research is for

The audit (Artifact 1) established the current state and its weaknesses. This report establishes the **external ground truth** the transformation will stand on — not to copy trends, but to know (a) what is normatively required, (b) what is empirically supported, (c) what mature systems have already proven, and (d) what we deliberately reject.

Each finding below carries a verdict: **ADOPT** (verified, fixes an audited issue), **ADAPT** (verified, but needs product-specific judgment), or **REJECT** (popular but not supported / actively harmful).

---

## 2. Verified normative baseline — what "accessible" actually means

### WCAG 2.2 (W3C Recommendation, first published 2023-10-05, current version 2024-12-12) [FACT]

Component-relevant additions over 2.1:

| SC | Level | Requirement | Verdict for MoonWitness |
|---|---|---|---|
| 2.5.7 Dragging Movements | AA | "All functionality that uses a dragging movement for operation can be achieved by a single pointer without dragging" unless dragging is essential. The WAI Understanding doc names **kanban boards** as a named case and lists context menus as an acceptable alternative. | **ADOPT — concrete gap.** `kanban-board.tsx` implements drag-to-move. Add a "move to lane" pop-up menu per card (ISS-0050). |
| 2.5.8 Target Size (Minimum) | AA | Pointer targets ≥ 24×24 CSS px, with Spacing/Equivalent/Inline/User Agent Control/Equivalent exceptions. | **ADAPT** — add a target-size pass to `a11yAudit.ts`; not every inline link needs enlargement. |
| 2.4.11 Focus Not Obscured | AA | Focused element must be at least partially visible; sticky/overlay author content is the named risk class. | **ADOPT — audit finding meets norm.** `update-banner.tsx`, `inbox-popover.tsx`, `log-console.tsx`, command palette are exactly those surfaces. Test with keyboard scroll. |
| 2.4.13 Focus Appearance | AAA | Indicator area ≥ 2px perimeter of the unfocused component, ≥ 3:1 contrast change between states. | **ADAPT** — use as the design bar for the focus-ring token family, don't claim AAA globally. |
| 3.3.8 Accessible Authentication | AA | No cognitive-function tests (e.g. puzzle captchas) for login. | **ADOPT** — the demo auth dialog must not add puzzle-style interruptions; note for future real auth. |

The APG (WAI-ARIA Authoring Practices Guide) provides **test oracles** the repo can assert against directly, verified in fetch:

- Dialog pattern: focus moves into the dialog on open; Tab/Shift+Tab wrap; Escape closes; focus returns to the invoker on close.
- Combobox pattern: `aria-expanded`, `aria-controls`, `aria-activedescendant` when the popup owns focus; Down Arrow into popup; Enter accepts; Escape dismisses.
- Tabs pattern: arrow keys wrap; horizontal tablists listen only to Left/Right arrows; auto-activation is recommended only "without noticeable latency" — otherwise manual activation.
- Keyboard interface practice: "The default order of elements in the tab sequence is the order of elements in the DOM"; positive tabindex is "strongly advised NOT to use"; composite widgets keep exactly one tab stop (roving tabindex or `aria-activedescendant`); focus and selection are distinct states and must look distinct.

**Mapping to the repo:** the existing `a11yAudit.ts` positive-tabindex and focus-order warnings are *directly corroborated* by APG (FACT). The dialog/combobox implementations ride Radix 1.6.7, so these oracles apply to integration tests rather than reimplementation (INTERPRETATION).

### Status messages — role=status vs role=alert [FACT]

- `status` is implicitly `aria-live="polite"` + `aria-atomic="true"`; `<output>` maps to it; it announces "advisory information … not important enough to be an alert."
- `alert` is "equivalent to setting `aria-live='assertive'` and `aria-atomic='true'`"; use it only when a change of context does not take place and the user must know now; prime the container (it should exist in markup, updated dynamically); no interactive elements inside.
- WCAG SC 4.1.3 requires status changes be announced "without receiving focus" and "without changing the user's context."

**Verdict:** ADOPT as the repo's announcement policy: toasts/status → `status` (polite); destructive-action failures and blocking errors → `alert` or the existing `confirm-dialog` (`alertdialog`); never assertive for decoration (this includes FX/audio commentary).

---

## 3. Motion & reduced motion — evidence that the current architecture is right

### [FACT] `prefers-reduced-motion`

MDN: the feature "is used to detect if a user has enabled a setting on their device to minimize the amount of non-essential motion"; such animations "can trigger discomfort for those with vestibular motion disorders"; "Animations such as scaling or panning large objects can be vestibular motion triggers"; a bare `@media (prefers-reduced-motion)` equals `: reduce`.

### [FACT] SC 2.3.3 Animation from Interactions (AAA)

Interaction-triggered motion must be disableable unless essential to content/function; vestibular reactions "may include 'dizziness, nausea and headaches'"; technique C39 is precisely `prefers-reduced-motion`.

### [FACT] web.dev reduced-motion guidance

Vestibular reactions "include dizziness, nausea, and migraine headaches, and sometimes require bed rest to recover" — reduced motion for affected users is "a *medical necessity*." Crucial engineering fact: **CSS media queries do not stop JavaScript-driven animations** — JS must subscribe to the media query itself and stop/restart in-flight animation. Also: never blanket `animation: none !important` (breaks `animationend` listeners); use ~1 ms durations if motion must technically remain. (Recorded here in substance; exact quotes in the raw 2B report.)

Two figures circulate in practitioner articles — "up to 35% of U.S. adults aged 40+ have experienced vestibular dysfunction" (A11y Project citing vestibular.org) and "~28% reported motion sickness from iOS 7" (Web Axe citing an iMore poll). Both are **secondhand attribution-chained numbers, not independently verified**; this report does not use them as design evidence. What they justify responsibly is direction, not magnitude: OS-level reduced-motion is common enough to be a first-class path.

**Verdict on MoonWitness's three-layer motion architecture (tokens.css zeroing, `use-reduced-motion.ts` matchMedia gating, `scene-playback.ts`/`pixelfx.tsx` canvas fallbacks): ADOPT AS FOUNDATION.** It is the *documented correct pattern*: CSS covers CSS; the JS layer closes the "JS animations aren't handled automatically" gap; canvas persists with a static fallback rather than dying items saying `animationend`. The audit's K1 finding (legacy `motion.tsx` without reduced motion) is therefore not cosmetic — any consumer entering through the legacy module bypasses the documented-correct architecture. Priority P1 stands.

**EXPERIMENTAL:** add a "motion budget" per scene profile analogous to the bundle budget: count of simultaneously active animated layers allowed by profile (subtle 0–1, expressive ≤3, cartoon ≤5), enforced in dev/test via a PixelFX debug assertion.

---

## 4. Design tokens — the standard we already conform to

### [FACT] DTCG Design Tokens Format Module 2025.10 — Final Community Group Report, 28 Oct 2025

- "Final Community Group Report" = stable; explicitly **"not a W3C Standard nor … the W3C Standards Track."**
- Token shape: object with `$value`; optional `$type` ("A token's type can be specified by the optional `$type` property"); optional `$description`; aliases `"{colors.blue}"` "specifically designed for referencing complete token values"; groups organize tokens and tools "SHOULD NOT use them to infer the type or purpose."
- A newer 2026-09-08 preview draft carries an explicit "Do not attempt to implement this version" banner — the repo must not chase it.

**Repo check (FACT):** `packages/ui/src/token-exporter.ts` emits `$value`/`$type`/`$description` JSON through `generate-token-artifacts.mjs` → `tokens.w3c.json`, with parity checks against the CSS variables. **Verdict: the token pipeline is standards-mature; keep it, cite it correctly** ("DTCG Final Community Group Report," never "W3C standard"). This upgrades the token SSOT from a strength in the audit to a verifiable interop claim.

**EXPERIMENTAL:** DTCG-conformance smoke test — every alias resolves to a complete token value; no group node carries `$value`.

### Token distribution pattern — verified precedent (Primer) [FACT]

GitHub Primer Primitives: "Design token data is stored in the `src/tokens` directory"; "Data is served from the `dist/` folder"; `dist/css` "contains CSS files with values available as CSS variables"; compiled "with style dictionary"; has a `lint:tokens` check; ships `functional/themes/light.css` and `functional/themes/dark-high-contrast.css`.

**Verdict (INTERPRETATION): ADOPT the boundary.** Authored tokens in `src/`, generated artifacts in `dist/`, consumers import `dist/`, and a token lint runs in CI. This is the demonstrated cure for our A1 fragility (`packages/tokens` importing from `ui/dist/token-exporter.js`): today the package's public API depends on another package's build artifact existing; the Primer boundary makes generated output the *published contract* with a lint gate. Material Tokens (archived 2024-10-17) is the same shape — cite as historical corroboration, not as current toolchain advice.

---

## 5. Typography & font loading — evidence

### [FACT] clamp() for fluid type (MDN)

"clamps a value within a range"; resolves as `max(MIN, min(VAL, MAX))`; documented fluid-typography idiom `font-size: clamp(1rem, 2.5vw, 2rem)` — viewport-scaling with a floor and ceiling, no media queries required. **Verdict: ADAPT** — audit found 193 literal font-size declarations (54 distinct values) and a duplicate size token step; a fluid token family is a candidate remedy, but only after the literals are consolidated, otherwise it multiplies variants.

### [FACT] `font-display` semantics (MDN)

block/swap/fallback/optional define FOIT/FOUT windows: `block` = short block + infinite swap; `swap` = extremely small block + infinite swap; `fallback` = extremely small block + short swap; `optional` = extremely small block + no swap.

### [FACT] Font best practices (web.dev)

- "Be cautious when using `preload`" for fonts.
- `font-display: optional` is the zero-layout-shift route; `swap`/`block` only defensible when the font arrives early.
- "Removing unused glyphs can significantly reduce the filesize of a font."
- A font file downloads when "the page contains one or more characters matching the unicode range."
- Self-hosting "should deliver better performance as it eliminates a third-party connection setup" (with WOFF2 + subsetting).

**Repo check:** `packages/assets/fonts.css` — 19 `@font-face` rules with `unicode-range`, 8 local WOFF2 files; CDN font imports rejected by `hasExternalCdnFontImport()` in `token-exporter.ts`. The repo's font stack matches the verified recommended pattern (FACT about repo; INTERPRETATION about quality). Gap: no `size-adjust` (verified by grep) — decorative display faces will shift layout against system fallbacks. **ADOPT** metric-matched fallbacks (`local()` + `size-adjust`) as a follow-up; **NOTE:** PWA caches woff2, so swap windows stay short.

Workbox [FACT/FETCHED]: cache-first is "a great strategy to apply to all static assets," "especially hash-versioned ones"; network-first is "great for HTML or API requests." The catalog config matches the doctrine, **except** a leftover Google Fonts CacheFirst runtime rule — self-hosted fonts make it dead weight (EXPERIMENTAL: remove after confirming no runtime requests; it shrinks the service worker and removes a third-party runtime branch).

---

## 6. Performance bar — what counts as good

### [FACT] Core Web Vitals thresholds (web.dev articles `vitals`, updated 2024-10-31; `inp`, updated 2025-09-02)

- INP "good" ≤ **200 ms**; "poor" > 500 ms. Measures from interaction start to when the browser is next able to paint.
- LCP "good" ≤ **2.5 s**; CLS "good" ≤ **0.1**.
- Evaluate at the **75th percentile** of page loads, segmented mobile/desktop.

**Repo mapping:** `pixelfx.tsx` runs one shared RAF ticker + shared IntersectionObserver — the correct INP posture (no per-effect loops). Audit gap PF3 (no frame-time measurement) is now precisely actionable: add an INP/long-task Playwright measurement for the scene-heavy routes, with 200 ms as the reference bar.

### [FACT] Canvas optimization (MDN, updated 2026-08-25)

- Pre-render repeating drawing to an offscreen canvas; blit the offscreen image.
- Sub-pixel coordinates "forces the browser to do extra calculations to create the anti-aliasing effect" — round via `Math.floor()`.
- Cache scaled image sizes offscreen; don't scale in `drawImage()`.
- "use `Window.requestAnimationFrame()` instead of `setInterval()`."

**Verdict: ADOPT as a PixelFX code-review checklist** — integer snapping, pre-scaled sprite cache, rAF-only (the shared ticker already satisfies the last).

---

## 7. Visual, editorial & game-UI evidence — what the craft stands on (Phase 2A)

### [FACT] Typography is the dominant identity/award signal — and asymmetric grids are overrated

Lynxflow's analysis of 16 design competitions (2026-09-11, re-fetched in verification) codes 25 features across 8 award groups: **"Bold/Experimental Typography" appears 24 times in 6/8 groups; "Asymmetric/Destructive Grid Layout" only 3 times in 2/8; "Accessibility (WCAG)" only 8 mentions in 2/8.** The strongest recurring traits: brand consistency (61, 8/8), micro-interactions (59, 8/8), responsive/mobile-first (53, 8/8), storytelling (41, 8/8), scroll-driven storytelling (38, 8/8). Awwwards' homepage (fetched 2026-12-02) states typography is "currently playing a central role in web design."

**Verdict: ADOPT the implication.** Invest the design system's expressive budget in a typographic identity — scale, rhythm, a display voice, kinetic treatment — not in exotic grid systems. Meta-caution: award juries barely weight accessibility (8 mentions), so jury aesthetics must never set our a11y bar; usability (30% at Awwwards) and mobile-first ("the bottom line") are the non-negotiables.

### [FACT] Motion physics — durations, easing, purpose

NN/g "Executing UX Animations" (2020-02-09, re-verified in fetch): most animations belong in 100–500 ms; "a range of 100–400 ms is appropriate"; simple feedback ~100 ms; modals/substantial screen changes 200–300 ms; 400 ms is "a very slow animation"; at 500 ms animations "start to feel like a real drag"; entering is slower than leaving ("a popup window may take 300ms to appear, but only 200 or 250ms to disappear"); "Most frequently, you'll want to use an ease-out animation, that starts quickly but slows down"; "ease-in on exit"; linear motion "looks weird and unnatural"; "an arc path often looks more natural than a diagonal path"; "the more frequent the animation, the more subtle and shorter you'll want it to be."

NN/g "The Role of Animation and Motion in UX" (2020-01-12): four legitimate purposes — feedback (overcoming change blindness), communicating state change, preventing disorientation, strengthening signifiers; cautions: "unobtrusive, brief, and subtle", "light touch", too many simultaneous animations are "overwhelming", and using motion to exploit loss aversion is a dark pattern.

**Verdict: ADOPT as the transition-token specification.** Named duration steps derived from this evidence (micro ~100 ms; standard enter 200–300 ms, exit 150–250 ms; ceiling 400 ms), ease-out-enter / ease-in-exit defaults, and a **declared purpose** on every PixelFX preset (feedback / state change / orientation / signifier). This is the evidence basis for the motion spec in Artifacts 8–9.

### [FACT] Ambient animation — the "slow and soft" doctrine

Smashing Magazine, Andy Clarke (2025-09-22, re-verified in fetch): ambient animation is "the kind of passive movements you might not notice at first" — "a background element and not a call to action"; animate only what "would move if this were real"; "Make it slow and soft"; loop smoothly ("Hard resets or sudden jumps can ruin the mood… match start/end keyframes or `alternate`"); "I often use `ease-in-out`"; "wrap your animations in an @media prefers-reduced-motion query so they only run when they're welcome"; consider `aria-hidden="true"` for decorative motion; "blur filters and drop shadows, and complex CSS animations can still tax lower-powered devices"; CSS/SVG keyframes need no framework.

Apple guidance via UseYourLoaf (2025-01-20): "Don't add motion for the sake of adding motion"; avoid large/3D fly-in effects; slow oscillations near **0.2 Hz** and head-locked camera motion are named risk patterns; prefer a *gentler replacement* over removal.

**Verdict: ADAPT.** This is the doctrine for idle states of scene-particles/effects: CSS-first ambient loops where the effect allows, canvas only when it needs it, decorative layers `aria-hidden`, reduced-motion = still frame (not slow-motion). The 0.2 Hz warning is a concrete review-checklist item for idle loops.

### [FACT] Game-UI discipline for a creative-tool product

Justinmind (2025-02-07): diegetic UI ("a health bar might resemble a mystical amulet"), legibility first (high contrast, clear fonts, avoid overly decorative fonts in functional UI text), hierarchy via size/color/position, consistency across every surface, contextual feedback, input-adaptive prompts; browser/cloud UIs should be "lightweight." UXPin (2026-04-20): menus must be "navigable with every supported input method"; onboarding should "teach mechanics through play" and be "progressive," "interactive," "skippable," "revisitable"; accessibility features include colorblind modes, remappable controls, subtitle options, motor-accessibility toggles.

**Verdict: ADAPT.** The catalog is a creative tool — adopt game-menu discipline: every composite keyboard-complete, one declared visual hierarchy per view, first-run onboarding as skippable progressive disclosure, and a settings surface that includes motion/audio (ties into §3). Diegetic framing belongs to the showcase (comic-panel, speech-bubble), never to documentation chrome.

### [FACT] Editorial layout — art direction with structural integrity

iTechGuides (2026-08-18): editorial/art-directed pages (oversized headlines, offset columns, intentional asymmetry, print-like vertical rhythm) suit "portfolios, publications, cultural organizations, campaigns, and premium brand storytelling"; large type must "help visitors understand what the page offers"; fluid sizing via `clamp()` — values "conceptual, not universal"; "A 'broken grid' should be visually unconventional, not structurally broken"; desktop must collapse cleanly; preserve heading-to-copy order; test oversized type at narrow widths, zoom, and localization ("a headline that fits in English may overflow in German"); decorative shapes must never obscure headings/controls/labels/reading order; translucent/overlapping surfaces risk contrast loss and confusing focus/screen-reader order.

Brutalism/neo-brutalism (Elementor 2022-05-24; UISDC 2025-06-27): raw, exposed-structure, function-over-form aesthetics with real 2025 momentum — but "less readable for extended reading", harsh/cold, and explicitly "anti-UX" at the extreme.

**Verdict: ADAPT with a hard boundary.** Editorial composition is the right register for brand and showcase surfaces; brutalist devices are allowed in chrome, headlines, and decorative frames — never in documentation body copy. Structural-integrity rules (real text, `clamp()`, clean collapse, contrast) become acceptance criteria for every editorial component in Artifact 9.

### [FACT] Retro/pixel aesthetics — validated demand, performance is the price

PixelOS (SAL Studio, 2025) sells a Windows-98-metaphor portfolio template; "Pixelated Scorecade" (2025) shows pixel-art UI fused with modern UX patterns and self-reported learnability (90% "easy to learn" — self-presented, unvalidated); "Eskiwi" (2024–2025) is retro-game-styled but its own page flags slow load times.

**Verdict: ADOPT the direction, with the performance gate.** The crayon/pixel identity has market evidence; the documented failure mode of retro sites is weight. Our bundle budget and asset-provenance gate are the countermeasures — treat the budget as a design constraint, not just a build metric.

### [FACT] Contrast — the per-skin gate

W3C Understanding SC 1.4.3 (updated 2026-10-04): 4.5:1 standard text; 3:1 large text ("at least 18 point if not bold and at least 14 point if bold"); incidental text and logotypes exempt; don't round ratios (4.499:1 fails).

**Verdict: ADOPT as an automated per-skin check** — all 8 skins must pass 4.5:1 body / 3:1 large text in CI, not just the default skin.

---

## 8. Architecture precedents — verified facts from mature systems

All from fetched repo/readme pages (details and quotes in Phase 2C raw file):

| System | Verified fact | Our use |
|---|---|---|
| React 19 (react.dev, 2024-12-05) | `ref` is a prop; `forwardRef` deprecated future; codemod promised | Invalidates the old "forwardRef everywhere" convention; Panel fix belongs to this migration, plus "no new forwardRef" rule. |
| Radix Primitives (radix-ui.com, intro + dialog) | Unstyled, WAI-ARIA-patterned primitives; compound parts; `asChild`; `data-state` attributes; focus trap; Escape closes | Already our peer dependency; documented pattern for styling contracts via data attributes. |
| shadcn/ui (docs + README) | "code distribution system", CLI + schema; consumers own source | Alternative packaging experiment; not a replacement. |
| Adobe React Spectrum (GitHub) | Layered monorepo: styled components → React Aria (behavior) → React Stately; `rfcs/`, `specs/` in-repo | Precedent for recording the 10-law constitution and future decisions as in-repo specs. |
| Ark UI (GitHub) | Unstyled accessible components, framework-prefixed packages, zero styling opinions | Precedent for framework-agnostic core. |
| Chakra UI (docs) | Emotion runtime → committed future "zero-runtime styling model"; Node 20 floor | Corroborates zero-runtime as direction, not fad. |
| Primer tokens (GitHub) | JSON → Style Dictionary → `dist/css` CSS vars; light + dark-high-contrast; `lint:tokens` | Direct model for the A1 fix and TS token lint. |
| Primer Octicons (GitHub) | `aliasOf` canonical names + `deprecated: true`; compat names keep exports/CSS/symbols/paths; catalogues can filter aliases while legacy lookups remain | Mechanism for retiring the duplicate icon system without breaking consumers. |
| Material Tokens (GitHub) | Generated `variables.css` in `dist`; **repo archived 2024-10-17** | Historical corroboration only. |
| ESLint (docs) | Flat config (`eslint.config.js`) is the documented current setup | Path for adding the missing standard lint layer alongside the constitution script. |
| eslint-plugin-jsx-a11y (GitHub) | Static AST a11y checker; `recommended`/`strict` presets; explicitly "one step of a larger a11y testing process"; pair with runtime DOM testing | Fills the static-a11y gap; does not replace `a11yAudit.ts`/axe. |
| axe-core (GitHub) | Rules across WCAG 2.0–2.2 A/AA/AAA; vendor claim "on average 57% of WCAG issues automatically"; incomplete results need manual review | Confirms why runtime audit tooling stays custom; 57% is a vendor claim, labeled. |
| Changesets (README) | Declares releases, updates versions/changelogs; monorepo focus, keeps dependent packages in sync | Candidate release tool (depends on dependents). |
| release-please (README + manifest releaser docs) | Release PRs from Conventional Commits; monorepo via `release-please-config.json` + manifest; commit prefixes map fix/feat/breaking → patch/minor/major | Candidate (our history is already conventional). Decision is D-product, not forced by sources. |
| pnpm CONTRIBUTING | Changeset files committed with the PR become release notes; rationale belongs in the commit, not the changeset | Contributor convention if changesets wins. |
| Fluent UI (GitHub) | Three parallel generations (v8, v9 React Components, Web Components), per-package changelogs, beachball | Precedent for explicit multi-generation coexistence during migration. |
| PatternFly (GitHub) | Base/full/per-utility CSS entry points | Precedent framing for consolidating stale duplicate CSS. |

---

## 9. Status of research tracks

| Track | Scope | Status |
|---|---|---|
| 2A | Visual/UI/UX & editorial design trends, creative tools, game UI, art direction | ✅ complete — 22 fetched references; 3 load-bearing sources re-verified in synthesis |
| 2B | HCI, accessibility, design tokens, typography, performance, testing methodology | ✅ complete — 24 fetched references; gaps declared |
| 2C | Open-source design-system architecture | ✅ complete — 24 fetched references; 8 unfetchable sources dropped |

## 10. What we already reject (challenging trends — evidence-based)

1. **"APCA now"** — WCAG 3's contrast algorithm is explicitly "yet to be determined" (W3C WD, 2026-09-10, fetched). Retooling contrast tooling around a moving, non-standard algorithm is churn. Keep WCAG 2.x ratios (REJECT a premature APCA migration).
2. **Adopting the 2026 DTCG preview draft syntax** — the draft itself says "Do not attempt to implement this version"; we conform to the stable 2025.10 Final CG Report (REJECT draft-chasing).
3. **Blanket `animation: none !important`** as the reduced-motion technique — documented to break `animationend`-dependent code; use ~1ms durations or JS gating instead (REJECT the common shortcut).
4. **Replacing the bespoke 10-law constitution lint with generic ESLint** — the verified prescription is *layering*: flat-config ESLint + jsx-a11y + axe for standard rules, constitution script stays for repo-specific laws (PixelFX wiring, token purity). Neither source suggests replacing a custom architectural gate (REJECT replacement).
5. **Killing reduced-motion variants to "simplify" the design** — motion preference is a *medical necessity* path, not a taste setting (REJECT any design that assumes motion-on).
6. **Assuming axe-core equals accessibility compliance** — vendor-stated 57% detection of WCAG issues, zero false positives claim notwithstanding, "incomplete" findings require manual review (REJECT "axe is green so a11y is done").
7. **Copying shadcn's code-distribution model wholesale** — it's a distribution philosophy, not evolved from our peer-only contract; keep as an optional published experiment (REJECT lock-step adoption).

Phase 2A adds six craft-level rejections and one meta-rejection:

8. **Immersive 3D / game-engine navigation as the primary navigation** — award portfolios do it (Bruno Simon, fetched via Spinx Digital 2026-10-21), but NN/g's disorientation-prevention argument holds only when motion *clarifies* hierarchy; spatial navigation replaces known patterns with unfamiliar physics. Keep spatial experiments opt-in (character-stage, layered-scene) with conventional fallbacks (REJECT spatial-as-default).
9. **Glitch/distortion as the default aesthetic** — WP Engine (2025-01-14) lists it as a trend and simultaneously warns "glitchy sites are generally not fun for users"; reduced-motion evidence classifies rapid/glitch motion as a vestibular trigger. Opt-in only, never the sole carrier of state (REJECT glitch-default).
10. **Neo-brutalism for documentation body copy** — Elementor states it is "less readable for extended reading"; UISDC concedes "chaos" and "anti-UX". Brutalist devices stay in chrome, headlines, decorative frames (REJECT brutalism-for-content).
11. **Oversized kinetic typography without `clamp()`, zoom, and localization tests** — iTechGuides' overflow evidence (English→German). Every display style ships with clamp bounds and a 200%-zoom + long-string test (REJECT unconstrained display type).
12. **Sound design without a mute default** — WP Engine lists audio as a trend; autoplay audio beyond 3 s without a pause/stop/volume mechanism fails WCAG SC 1.4.2 (A). Default mute, user-gesture enable (REJECT autoplay audio).
13. **Asymmetric/broken grids as the organizing system** — only 3 mentions in 2/8 award groups (Lynxflow, re-verified); the award evidence favors typography (24 mentions, 6/8). Grid eccentricity is a garnish, not a system (REJECT grid-gimmick-first).
14. **Designing to the jury** — award criteria barely count accessibility (8 mentions in 2/8 groups); Awwwards weights usability at 30%. Optimizing for jury novelty while shipping inaccessible surfaces is exactly the failure this project exists to avoid (REJECT jury-mimicry).

## 11. Implications carried into Phase 3 (creative direction)

- Any original visual DNA must be expressible through the existing verified architecture (tokens → CSS vars; data-attribute styling; canvas FX with static fallbacks) — not through a new styling runtime.
- **Typography is the strategic axis** — the award evidence (24 mentions, 6/8 groups) and the audit's T1 finding (193 literal font-size declarations) point the same way: Phase 3 must deliver a typographic identity system (display voice, reading voice, fluid scale, per-skin mapping), not a grid gimmick.
- Motion identity: the three-layer reduced-motion pattern is a *feature to design with*, not around; the transition-token scale gets evidence-based steps (NN/g durations, ease-out-enter/ease-in-exit); every FX declares a purpose; ambient doctrine (Clarke) governs idle states; the "motion budget" idea gives the cartoon profile a craft-tightening constraint.
- Editorial register with structural integrity: art-directed composition on brand/showcase surfaces; brutalist devices confined to chrome; documentation body copy stays a reading surface (≥16px-equivalent, generous leading, contrast-gated).
- Game-UI discipline: input-complete composites, one declared hierarchy per view, progressive/skippable onboarding, diegetic showcase vs conventional docs.
- Retro/pixel identity is validated by market evidence — the bundle budget is its price of entry, not an obstacle to argue with.
- A11y baseline for all new surfaces: WCAG 2.2 AA oracles above; kanban drag alternative is a hard gate; status-message roles policy applies to every new feedback surface; per-skin contrast gate in CI.
- Component API: React 19 ref-as-prop direction is official; the icon-system retirement has a verified alias/deprecation mechanism (Octicons).

## 12. Open gaps

- Trend/visual sources are predominantly commercial agency blogs and community analyses (Awwwards, WP Engine, VistaPrint, iTechGuides, Lynxflow, Elementor, UISDC); they are labeled industry observation, not science. NN/g's motion articles are from 2020 — still the standard practitioner reference, but no newer peer-reviewed motion-timing study was retrieved.
- No peer-reviewed study on web-motion-induced vestibular discomfort retrievable; use practitioner sources only as motivation, never as statistics.
- Apple HIG / Material dark-theme body text not fetchable in research session; no claims made from them. Apple motion guidance is represented only secondhand via UseYourLoaf's summary.
