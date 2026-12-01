# Phase 2B — Verified Research: HCI, Accessibility, Design Tokens & Web Platform

**Research date:** 2026-12-02. Every URL below was fetched (WebFetch) during this research session; quotes are from the fetched content. Items that could not be fetched are listed under "Gaps," not cited. Repo references verified against: `use-reduced-motion.ts`, `tokens.css`, `scene-playback.ts`, `pixelfx.tsx`, `a11yAudit.ts`, `token-exporter.ts`, `fonts.css`, `vite.config.ts`, `catalog.spec.ts`.

---

## A. WCAG 2.2 and W3C/WAI primary sources

### [1] Web Content Accessibility Guidelines (WCAG) 2.2 — W3C Recommendation
- **URL:** https://www.w3.org/TR/WCAG22/ (current version) — header: "W3C Recommendation 12 December 2024". First Recommendation: https://www.w3.org/TR/2023/REC-WCAG22-20231005/ — header: "W3C Recommendation 05 October 2023"; "WCAG 2.2 builds on and is backwards compatible with WCAG 2.1."
- **FACT:** New criteria vs 2.1 (per the TR): 2.4.11 Focus Not Obscured (Minimum) (AA), 2.4.12 Focus Not Obscured (Enhanced) (AAA), 2.4.13 Focus Appearance (AAA), 2.5.7 Dragging Movements (AA), 2.5.8 Target Size (Minimum) (AA), 3.2.6 Consistent Help (A), 3.3.7 Redundant Entry (A), 3.3.8 Accessible Authentication (Minimum) (AA), 3.3.9 Accessible Authentication (Enhanced) (AAA). Note 4.1.1 Parsing was removed (2.2 obsoletes it), and the removed criterion is not in the fetched text — treat that specific claim as unverified here.
- **FACT (quoted):** SC 2.5.7: "All functionality that uses a dragging movement for operation can be achieved by a single pointer without dragging," "unless dragging is essential." SC 2.5.8: targets for pointer inputs are "at least 24 by 24 CSS pixels," with exceptions Spacing / Equivalent / Inline / User Agent Control / Essential. SC 2.4.13: indicator area "at least as large as the area of a 2 CSS pixel thick perimeter of the unfocused component" with "a contrast ratio of at least 3:1 between the same pixels in the focused and unfocused states."
- **Relevance to MoonWitness (INTERPRETATION):** WCAG 2.2 AA is the sensible conformance target for `packages/ui/src/components/*` (buttons, mode-picker, pagination, kanban). 2.5.8's 24×24 floor and 2.4.13's focus-indicator area/contrast are directly testable — `a11yAudit.ts` could add target-size and focus-ring-area checks.
- **EXPERIMENTAL IDEA:** Extend `auditElementAccessibility()` in `apps/ui-catalog/src/a11yAudit.ts` with a 2.5.8 target-size pass (24×24 bounding check + spacing-exception heuristic).

### [2] WAI Understanding: SC 2.4.11 Focus Not Obscured (Minimum) & SC 2.4.13 Focus Appearance
- **URLs:** https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html (updated 15 June 2026); https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html (updated 04 October 2026)
- **FACT:** 2.4.11 intent: "ensure that the item receiving keyboard focus is always partially visible in the user's viewport"; AA "allows for the component receiving focus to be partially obscured by other author-created content" — full unobscured visibility is the AAA criterion (2.4.12). 2.4.13 intent: "ensure a keyboard focus indicator is clearly visible and discernible"; the 2 CSS px perimeter sets a *minimum area*, not a required outline style; the 3:1 is a change-of-contrast *between states*, unlike adjacent-pixel contrast in other criteria; only indicator pixels meeting the 3:1 change count toward the area.
- **Relevance to MoonWitness (INTERPRETATION):** Sticky/overlay surfaces — `update-banner.tsx`, `inbox-popover.tsx`, `log-console.tsx`, command palette — are exactly the "author-created content" that can obscure focus; 2.4.13's state-change contrast requirement is checkable against the focus-ring tokens in `packages/ui/src/styles/tokens.css`.

### [3] WAI Understanding: SC 2.5.7 Dragging Movements & SC 2.5.8 Target Size (Minimum)
- **URLs:** https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html (updated 10 August 2026); https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html (updated 02 November 2026)
- **FACT:** 2.5.7 intent: any drag operation needs a single-pointer alternative; the Understanding doc explicitly lists acceptable alternatives: tap-to-position sliders plus a text field, arrow buttons (maps, carousels, moving list items), "Pop-up or context menus for drag-and-drop targets (e.g., a task board or kanban)," and two-step click modes. A keyboard-only equivalent does **not** satisfy 2.5.7, and a path-gesture (swipe/flick) alternative conflicts with SC 2.5.1. 2.5.8: five exceptions (Spacing — 24px-diameter circles centered on undersized targets must not intersect other targets/circles; Equivalent; Inline; User Agent Control; Essential); zoom does not change CSS-pixel measurements; sliders/color pickers count as a single target.
- **Relevance to MoonWitness (INTERPRETATION):** `packages/ui/src/components/kanban-board.tsx` is a named 2.5.7 case (drag-to-move cards) — it needs a click/tap alternative (context menu or two-step select-then-place), and its card handles should meet 24×24.
- **EXPERIMENTAL IDEA:** Kanban "move to lane" pop-up menu per card as the 2.5.7 single-pointer path, tested alongside existing drag behavior.

### [4] WAI-ARIA Authoring Practices Guide — Dialog (Modal) pattern
- **URL:** https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ (date not stated)
- **FACT (quoted):** "When a dialog opens, focus moves to an element inside the dialog"; "Generally, focus is initially set on the first focusable element"; "Tab and Shift + Tab do not move focus outside the dialog" (with wraparound at the ends); on close "focus returns to the element that invoked the dialog" unless it no longer exists; "Escape: Closes the dialog."
- **Relevance to MoonWitness (INTERPRETATION):** `dialog.tsx` and `confirm-dialog.tsx` wrap Radix (radix-ui 1.6.7), which implements this behavior; the value here is as a test oracle — `apps/ui-catalog/tests/catalog.spec.ts` can assert initial focus, wraparound, Escape, and focus-return directly against these APG statements.

### [5] WAI-ARIA APG — Combobox pattern
- **URL:** https://www.w3.org/WAI/ARIA/apg/patterns/combobox/ (date not stated; footer shows a 2026 copyright)
- **FACT (quoted):** the input has "role combobox"; the popup has "role listbox, tree, grid, or dialog"; "aria-controls" references the popup; when hidden, "aria-expanded set to false"; with focus inside the popup, "aria-activedescendant" refers to the focused option; keyboard: Tab (combobox stays in page tab sequence), Down Arrow enters the popup, "Escape: Dismisses the popup," Enter accepts the focused option.
- **Relevance to MoonWitness (INTERPRETATION):** Direct oracle for `select.tsx` and `command.tsx` (command palette); APG permits both focus-in-listbox and `aria-activedescendant` models, which matters for how custom listbox focus is asserted in tests.

### [6] WAI-ARIA APG — Tabs pattern
- **URL:** https://www.w3.org/WAI/ARIA/apg/patterns/tabs/ (date not stated)
- **FACT (quoted):** Tab enters the tab list on the active tab and leaves to the next page element; Left/Right arrows move focus with wraparound ("If focus is on the first tab, moves focus to the last tab"); "It is recommended that tabs activate automatically when they receive focus as long as their associated tab panels are displayed without noticeable latency" — otherwise Space/Enter activates; vertical tablists use Up/Down arrows, and a horizontal tablist "does not listen for Down Arrow or Up Arrow"; default `aria-orientation` is horizontal.
- **Relevance to MoonWitness (INTERPRETATION):** The auto-activation caveat ("without noticeable latency") is the component-library-facing tie-in to INP (see [18]): deferred/lazy tab panels that flash empty on activation argue for manual activation in heavy panels.

### [7] WAI-ARIA APG — Keyboard Interface practices (focus order)
- **URL:** https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/ (date not stated; © 2026 W3C)
- **FACT (quoted):** "The default order of elements in the tab sequence is the order of elements in the DOM"; on positive tabindex values (1–32767): "Authors are strongly advised NOT to use these values"; use `tabindex="0"` / `tabindex="-1"`; composite widgets keep exactly one tab stop with roving tabindex or `aria-activedescendant`; focus must never be lost — "there is always a component within the user interface that is active"; focus and selection are distinct states and must look distinct.
- **Relevance to MoonWitness (INTERPRETATION):** Primary-source corroboration of `apps/ui-catalog/src/a11yAudit.ts`, which already warns on positive tabindex — the audit tool's rule set matches the APG normative guidance word-for-word in intent; DOM order (not visual order) is the repo's ground truth for component composition.

## B. Live regions and status messaging

### [8] WAI Understanding: SC 4.1.3 Status Messages (AA, WCAG 2.1)
- **URL:** https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html (updated 04 October 2026)
- **FACT:** Status updates must be announced through role or properties "without receiving focus" and "without changing the user's context"; success/state messages → technique ARIA22 (`role=status`); error/warning suggestions → ARIA19 (`role=alert` / live regions); progress → live region; do not use `aria-live="assertive"` on content that is not important and time-sensitive; "A role of 'alert' is only necessary where a change of context does not take place."
- **Relevance to MoonWitness (INTERPRETATION):** `update-banner.tsx`, `inbox-popover.tsx`, and copy-button feedback are the repo's status-message surfaces; per this source they must announce politely without stealing focus.

### [9] MDN: `role=status` and `role=alert`
- **URLs:** https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/status_role (last modified Jun 23, 2025); https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/alert_role (last modified Sep 28, 2026)
- **FACT (quoted):** `status` is "advisory information for the user that is not important enough to be an alert"; "Elements with the role status have an implicit `aria-live` value of `polite` and an implicit `aria-atomic` value of `true`"; `<output>` maps to `status`. `role=alert` is "equivalent to setting `aria-live='assertive'` and `aria-atomic='true'`"; alert containers should exist in markup and be updated dynamically (priming); use `alertdialog` if the user must close it; don't put interactive elements in an alert.
- **Relevance to MoonWitness (INTERPRETATION):** Gives the repo a precise polite-vs-assertive split: transient toasts/status → `status`/`<output>` (or aria-live polite); destructive-action failures → `alert` or the existing `confirm-dialog.tsx` (`alertdialog`) when a decision is required.

## C. Design tokens

### [10] W3C Design Tokens Community Group — Design Tokens Format Module 2025.10
- **URLs:** https://www.designtokens.org/TR/2025.10/format/ — "Final Community Group Report 28 October 2025", "This specification is considered stable", published by the DTCG as a Candidate Recommendation. A newer preview exists at https://www.designtokens.org/TR/drafts/format/ ("Draft Community Group Report 08 September 2026") which states "Do not attempt to implement this version."
- **FACT (quoted):** "It is not a W3C Standard nor is it on the W3C Standards Track." "An object with a `$value` property is a token"; "`$type`" is optional per token ("A token's type can be specified by the optional `$type` property"); "`$description`" is an optional "plain text description explaining the token's purpose"; alias syntax `"{colors.blue}"` is "specifically designed for referencing complete token values"; groups organize tokens but tools "SHOULD NOT use them to infer the type or purpose" of tokens.
- **Relevance to MoonWitness (INTERPRETATION):** `packages/ui/src/token-exporter.ts` already emits `$value`/`$type`/`$description` DTCG JSON via `generate-token-artifacts.mjs` (writing `tokens.w3c.json` with a CSS/exporter parity check) — the repo conforms to the *stable* Final CG Report shape; per this source, the correct citation for MoonWitness tokens is "DTCG Final Community Group Report," not "W3C standard."
- **EXPERIMENTAL IDEA:** Add a DTCG-conformance smoke test that aliases in `token-seeds.ts` always resolve to complete token values (curly-brace syntax constraint) and that no group node carries a `$value`.

## D. Reduced motion and vestibular accessibility

### [11] MDN: `prefers-reduced-motion`
- **URL:** https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion (last modified Jun 10, 2026)
- **FACT (quoted):** The feature "is used to detect if a user has enabled a setting on their device to minimize the amount of non-essential motion"; such animations "can trigger discomfort for those with vestibular motion disorders"; "Animations such as scaling or panning large objects can be vestibular motion triggers"; bare `@media (prefers-reduced-motion)` is equivalent to `: reduce`.
- **Relevance:** CSS layer of the repo's three-layer motion architecture.

### [12] WAI Understanding: SC 2.3.3 Animation from Interactions (AAA)
- **URL:** https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html (updated 16 September 2025)
- **FACT:** Motion triggered by interaction "can be disabled," with a carve-out for movement vital to the content or task; vestibular reactions "may include 'dizziness, nausea and headaches'"; technique C39 uses the `prefers-reduced-motion` query to prevent motion.
- **Relevance to MoonWitness (INTERPRETATION):** 2.3.3 is AAA, but the repo's hover/entrance effects in `scene-transitions.tsx` and `scene-particles.tsx` fall squarely in its scope; the three-layer architecture makes compliance nearly free.

### [13] web.dev: "prefers-reduced-motion: Sometimes less movement is more"
- **URL:** https://web.dev/prefers-reduced-motion/ (date not stated; content references Chrome/Edge 76-era support)
- **FACT (quoted):** "Vestibular (inner ear) disorder reactions include dizziness, nausea, and migraine headaches, and sometimes require bed rest to recover" — for affected users reduced animation is "a *medical necessity*." JS guidance: use `window.matchMedia('(prefers-reduced-motion: reduce)')` with `change` events, and stop/restart in-flight animations manually, because JS animations are not handled automatically like CSS. Caution against blanket `animation: none !important` (breaks `animationend` listeners); gentler force: `animation-duration: 1ms !important` + `animation-iteration-count: 1 !important`. Also: conditionally load animation CSS via `<link media="(prefers-reduced-motion: no-preference)">` and serve static images via `<picture media>` variants.
- **Relevance to MoonWitness (INTERPRETATION):** This is the strongest validation of the repo's three-layer design: `tokens.css` zeroing `--mw-motion-*` covers CSS; `packages/ui/src/lib/use-reduced-motion.ts` (matchMedia subscription resolving `explicit ?? harness?.reducedMotion ?? systemReduced`) covers JS; `packages/ui/src/lib/scene-playback.ts` (static fallback time / paused loop) and `pixelfx.tsx` (`effectiveEnabled = enabled && !reducedMotion`) cover the canvas layer that CSS media queries cannot reach — exactly the "JS animations aren't handled automatically" gap this source names. The `animationend` caution is also why `scene-playback.ts` pauses rather than kills loops.

### [14] Practitioner evidence on vestibular triggers
- **URLs:** https://a11yproject.com/posts/understanding-vestibular-disorders/ ("A primer to vestibular disorders," Dennis Gaebel, published May 5, 2013); http://www.webaxe.org/vestibular-issues-parallax-design/ ("Vestibular Issues in Parallax Design," September 21, 2014)
- **FACT (with attribution chains, not independently verified):** The A11y Project primer, citing vestibular.org, states "up to 35% of U.S. adults aged 40 and older have experienced some form of vestibular dysfunction" — that figure is the article's citation of an external organization, not verified against the primary study here. It lists web triggers (autoplaying animations, parallax, sliders, videos, rapid movement) and recommends: avoid autoplay, indicate motion in advance, let users turn motion off; and `animation-duration: 0.001s !important` to preserve `animationend`-dependent code. Web Axe (2014) cites an iMore poll finding roughly 28% of users reported mild or serious motion sickness from iOS 7's visual effects, and mentions a Purdue study finding parallax "enhanced certain aspects of the user experience" without improving overall UX — both secondhand reports within the article.
- **Relevance to MoonWitness (INTERPRETATION):** Use as motivation, not hard numbers — the actionable, verifiable rules (media query + JS gate + static fallback) are already implemented in the repo's motion layers. No peer-reviewed HCI/ASSETS study on web-motion-induced vestibular discomfort was retrievable in this session (see Gaps).

## E. Typography and font loading

### [15] MDN: `clamp()`
- **URL:** https://developer.mozilla.org/en-US/docs/Web/CSS/clamp() (last modified Nov 12, 2026)
- **FACT (quoted):** clamp() "clamps a value within a range" and "resolves as `max(MIN, min(VAL, MAX))`"; documented fluid-typography use: `font-size: clamp(1rem, 2.5vw, 2rem);` — viewport-scaling type with a floor and ceiling, no media queries.
- **Relevance to MoonWitness (INTERPRETATION):** The DTCG font-size tokens exported by `token-exporter.ts` are fixed values today; clamp() is the standard mechanism if the type scale should fluidly scale between breakpoints.
- **EXPERIMENTAL IDEA:** Derive a `mw-font-size-fluid` token family (`clamp()` expressions) alongside the existing fixed sizes, gated behind the existing exporter parity check.

### [16] Font loading: MDN `font-display` + web.dev font best practices
- **URLs:** https://developer.mozilla.org/en-US/docs/Web/CSS/@font-face/font-display (last modified Sep 10, 2026); https://web.dev/articles/font-best-practices (date not stated)
- **FACT (quoted):** MDN: `block` = short block period + infinite swap; `swap` = extremely small block + infinite swap; `fallback` = extremely small block + short swap; `optional` = extremely small block + no swap; during the block period elements render an "invisible" fallback font (FOIT behavior), during swap a visible fallback (FOUT). web.dev: "Be cautious when using `preload`" for fonts; prefer `font-display: optional` for zero-layout-shift loading, or `swap`/`block` only if the font arrives early; "Removing unused glyphs can significantly reduce the filesize of a font"; a font file downloads when "the page contains one or more characters matching the unicode range"; "using a self-hosted font should deliver better performance as it eliminates a third-party connection setup" (given WOFF2 + subsetting).
- **Relevance to MoonWitness (INTERPRETATION):** `packages/assets/fonts.css` already implements the recommended stack — 19 `@font-face` rules with `unicode-range` subsets over 8 local WOFF2 files, with CDN font imports rejected by `hasExternalCdnFontImport()` in `token-exporter.ts`; the PWA layer additionally caches woff2 so swap periods stay short.

### [17] MDN: `size-adjust` descriptor
- **URL:** https://developer.mozilla.org/en-US/docs/Web/CSS/@font-face/size-adjust (last modified Apr 20, 2026)
- **FACT (quoted):** "defines a multiplier for glyph outlines and metrics associated with this font"; "makes it easier to harmonize the designs of various fonts when rendered at the same font size"; "can help when overriding the metrics of a fallback font to better match those of a primary web font"; accepts a percentage (initial `100%`), scaling advances and baselines.
- **Relevance to MoonWitness (INTERPRETATION):** MoonWitness self-hosts decorative display faces (Anton, RoadRage, MoonWitnessGrunge) whose metrics differ sharply from system fallbacks — `size-adjust` on the fallback `@font-face` would cut layout shift when display fonts load late. Nothing in the mapped repo files currently sets `size-adjust`, so this is a gap, not a claim about existing behavior.
- **EXPERIMENTAL IDEA:** Add metric-matched fallback declarations (`local()` + `size-adjust`, optionally with `ascent-override`-family descriptors) in `fonts.css` per typeface family.

## F. Performance

### [18] web.dev: Interaction to Next Paint (INP) and Core Web Vitals
- **URLs:** https://web.dev/articles/inp (published May 06, 2022; last updated Sep 02, 2025); https://web.dev/articles/vitals (published May 04, 2020; last updated Oct 31, 2024)
- **FACT (quoted):** INP measures latency "from the time the user begins the interaction to the moment the browser is next ableôpaint a frame," observed across clicks, taps, and keyboard interactions over the page lifespan; "good responsiveness" at or under "200 milliseconds," poor beyond "500 milliseconds." Core Web Vitals: LCP within "2.5 seconds" (loading), INP "200 milliseconds or less" (interactivity), CLS "0.1. or less" (visual stability); evaluate at "the 75th percentile of page loads, segmented across mobile and desktop."
- **Relevance to MoonWitness (INTERPRETATION):** `packages/ui/src/pixelfx.tsx` uses one shared RAF ticker and shared IntersectionObserver across effects — avoiding per-effect RAF loops is the right INP posture for a canvas-effects library; the tabs guidance in [6] ("without noticeable latency") quantifies to the same 200 ms INP bar for auto-activating tabs.

### [19] MDN: Optimizing canvas
- **URL:** https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas (last modified Aug 25, 2026)
- **FACT (quoted):** Pre-render repeating drawing to an offscreen canvas and "render the offscreen image to your primary canvas as often as needed"; sub-pixel coordinates "forces the browser to do extra calculations to create the anti-aliasing effect" — "round all co-ordinates used in calls to `drawImage()` using `Math.floor()`"; cache scaled image sizes on an offscreen canvas rather than scaling in `drawImage()`; "use `Window.requestAnimationFrame()` instead of `setInterval()`."
- **Relevance to MoonWitness (INTERPRETATION):** Direct playbook for `pixelfx.tsx` (2D canvas compositing) and `sprite-player.tsx`: shared rAF is already right; integer-coordinate snapping and sprite pre-scale caching are concrete next checks.
- **EXPERIMENTAL IDEA:** Audit `pixelfx` effect implementations for fractional draw positions and per-frame scaling; snap to integers and pre-render scaled sprites once.

### [20] Workbox caching strategies (Chrome Developers)
- **URL:** https://developer.chrome.com/docs/workbox/caching-strategies-overview (date not stated)
- **FACT (quoted):** Cache-first: "a great strategy to apply to all static assets," "especially hash-versioned ones," and cached assets "will be available offline." Network-first: "great for HTML or API requests" when the newest version is wanted with offline fallback. Stale-while-revalidate: serves from cache and updates in the background; suits resources that should be "sort of important to keep up to date."
- **Relevance to MoonWitness (INTERPRETATION):** `apps/ui-catalog/vite.config.ts` (vite-plugin-pwa, `registerType: "autoUpdate"`) uses Workbox caching for html/svg/woff2 and CacheFirst rules for Google Fonts — this matches the "static/hash-versioned → cache-first" doctrine; note the repo both self-hosts fonts (no CDN imports allowed in the UI package) and configures Google Fonts caching, which reads as leftover belt-and-suspenders for any legacy/3rd-party font requests.
- **EXPERIMENTAL IDEA:** If no runtime Google Fonts requests remain (all fonts come from `packages/assets`), drop the Google Fonts CacheFirst runtime rule from the Workbox config in `vite.config.ts` to shrink the service worker.

## G. Testing methodology

### [21] axe-core (Deque) — README/GitHub
- **URL:** https://github.com/dequelabs/axe-core (date not stated)
- **FACT:** "axe-core has different types of rules, for WCAG 2.0, 2.1, 2.2 on level A, AA and AAA as well as a number of best practices"; "It returns zero false positives (bugs notwithstanding)"; vendor-stated claim: "you can find on average 57% of WCAG issues automatically"; results marked "incomplete" require manual review.
- **Relevance to MoonWitness (INTERPRETATION):** The 57% figure is Deque's own marketing-adjacent claim, but the structural point is sound and is the reason the repo pairs axe (in `apps/ui-catalog/tests/catalog.spec.ts`) with the custom `a11yAudit.ts` runtime audit — automated rules cover naming/roles; the custom tool covers the interactive checks (focus order, positive tabindex, contrast with alpha compositing) that axe flags as incomplete or needs a rendered, composed DOM.

### [22] Contrast: WAI Understanding SC 1.4.3 + WebAIM Contrast Checker
- **URLs:** https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html (updated 04 October 2026); https://webaim.org/resources/contrastchecker/ (no date stated; © 2026 footer)
- **FACT (quoted):** 1.4.3 (AA): text has "a contrast ratio of at least 4.5:1," large-scale text "at least 3:1," where large-scale means "at least 18 point or 14 point bold"; rationale covers "people with moderately low vision or impaired contrast perception." WebAIM's checker reports AA/AAA for normal text, large text, and graphical objects/UI components (3:1), supports alpha transparency, and exposes its permalink as "a basic API" returning JSON; the page does not mention APCA.
- **Relevance to MoonWitness (INTERPRETATION):** `a11yAudit.ts` computes WCAG contrast ratios "with alpha compositing and AA/AAA levels" — the same model as WebAIM's checker (including alpha handling); SC 1.4.3's 4.5:1/3:1 anchors the audit's thresholds. See [24] for why not to chase APCA yet.

## H. Dark mode and color

### [23] web.dev: `prefers-color-scheme` and `color-scheme`
- **URLs:** https://web.dev/articles/prefers-color-scheme (date not stated); https://web.dev/articles/color-scheme (date not stated)
- **FACT (quoted):** `:root { color-scheme: light dark; }` "tells the browser which color themes my app supports," switching user-agent styles for form fields, scrollbars, and highlights; avoid pure-white text on dark backgrounds (the author picks near-white like `rgb(250, 250, 250)` to stop it "glowing and bleeding"); most users "prefer slightly less vibrant and brilliant images when dark mode is active" (grayscale filter on photos); the `color-scheme` property affects "the default colors of form controls and scroll bars" and on `:root` "must affect the surface color of the canvas"; the `<meta name="color-scheme">` tag lets the browser apply the scheme "faster," before CSS loads; don't force users to download both mode CSS files in the critical path.
- **Relevance to MoonWitness (INTERPRETATION):** The repo themes via `:root`/`.dark` CSS variables from `token-exporter.ts`; the mapped files don't show a `color-scheme` declaration, meaning native form controls/scrollbars may not follow the dark skin — a known gap class the web.dev article exists to fix. (Note: a later direct check of `tokens.css` found per-skin `color-scheme` declarations at lines 3, 321, 412, etc.; the agent's mapped-file scope missed them. Gap downgraded.)
- **EXPERIMENTAL IDEA:** Emit per-skin `color-scheme` values consistently into `tokens.generated.css` and add the meta tag in the catalog app so UA-provided surfaces track the MoonWitness dark skin.

### [24] WCAG 3.0 Working Draft — contrast method status (APCA context)
- **URL:** https://www.w3.org/TR/wcag-3.0/ — "W3C Working Draft 10 September 2026"; "Publication as a Working Draft does not imply endorsement of W3C and its Members."
- **FACT (quoted):** "The contrast algorithm used in WCAG 3 is yet to be determined"; the draft may "include a size/weight factor." APCA is not named anywhere in the fetched portion of the draft.
- **Relevance to MoonWitness (INTERPRETATION):** Decisive for tooling direction: with WCAG 3's contrast method explicitly undetermined, `a11yAudit.ts` is correct to anchor on WCAG 2.x ratios; adding an APCA mode now would target a moving, non-standard algorithm. A dedicated APCA primary source was not retrievable this session (see Gaps).

---

## FACT / INTERPRETATION / EXPERIMENTAL summary

**FACT (all from fetched primary sources):**
- WCAG 2.2 is a W3C Recommendation — first published 05 October 2023, current version dated 12 December 2024 — backwards compatible with 2.1; component-relevant additions: Focus Not Obscured (AA/AAA), Focus Appearance (AAA: ≥ area of 2 CSS px perimeter, 3:1 focus-state contrast change), Dragging Movements (AA: single-pointer alternative required, kanban named in the Understanding doc), Target Size (AA: 24×24 CSS px with five exceptions).
- APG specifies: dialogs trap focus, open with focus inside, restore focus to the invoker, close on Escape; comboboxes use role/aria-expanded/aria-activedescendant with Down/Enter/Escape keys; tabs use wrapping arrows, orientation-aware keys, and auto-activation only without noticeable latency; positive tabindex values are strongly discouraged; DOM order is the tab order; live regions announce without focus — `status` implicitly polite/atomic, `alert` implicitly assertive/atomic.
- The DTCG format is a "Final Community Group Report" (2025.10, 28 October 2025), considered stable, explicitly "not a W3C Standard nor … on the W3C Standards Track"; a 2026 preview draft says "do not attempt to implement."
- Reduced motion: `prefers-reduced-motion` detects the OS preference; vestibular reactions include dizziness, nausea, migraines; SC 2.3.3 requires interaction-triggered motion be disabled unless essential; JS animations are not automatically covered by CSS media queries; blanket `animation: none` breaks `animationend` (prefer ~1 ms durations).
- Typography/perf: `clamp()` = `max(MIN, min(VAL, MAX))` for fluid type; `font-display` block/swap/fallback/optional define FOIT/FOUT windows; `size-adjust` multiplies glyph metrics for fallback matching; self-hosting + WOFF2 + unicode-range subsetting is web.dev's recommended font stack; INP "good" ≤ 200 ms (poor > 500), LCP ≤ 2.5 s, CLS ≤ 0.1 at the 75th percentile; canvas guidance: offscreen pre-rendering, integer coordinates, rAF over setInterval; Workbox: cache-first for hashed static assets, network-first for HTML/API.
- Contrast: WCAG 2.x AA is 4.5:1 (3:1 large text ≥18pt/14pt bold); WCAG 3.0's contrast algorithm is "yet to be determined."
- Vendor-stated (Deque README): axe-core finds "on average 57% of WCAG issues automatically" and returns zero false positives; WebAIM's checker covers AA/AAA + UI components with alpha, and mentions no APCA.

**INTERPRETATION:**
- MoonWitness's three-layer reduced-motion architecture (CSS token zeroing in `tokens.css`, JS `matchMedia` gating in `use-reduced-motion.ts`, canvas/playback fallbacks in `scene-playback.ts`/`pixelfx.tsx`) maps one-to-one onto the union of MDN/WAI/web.dev guidance and specifically closes the "JS/canvas animations aren't handled by the CSS media query" gap web.dev calls out.
- The repo's DTCG exporter parity-checking against the Final CG Report is the right target given the format is not a W3C Standard; `a11yAudit.ts`'s positive-tabindex and focus-order warnings are directly corroborated by APG; its alpha-composited WCAG AA/AAA contrast matches the WebAIM model; anchoring on WCAG 2.x ratios (not APCA) is correct while WCAG 3's algorithm is undetermined.
- Kanban drag needs a single-pointer alternative for 2.5.7 AA; sticky surfaces (update banner, inbox popover, log console) are the 2.4.11 obscuring risk; missing per-skin `color-scheme` coverage would leave UA controls/scrollbars unthemed in dark mode.

**EXPERIMENTAL IDEAS:**
1. Add SC 2.5.8 target-size (24×24) and SC 2.4.13 focus-ring area/contrast checks to `a11yAudit.ts`.
2. Kanban "move to lane" pop-up as the 2.5.7 single-pointer path.
3. DTCG conformance smoke test: aliases resolve to complete token values; no `$value` on group nodes.
4. Fluid type token family using `clamp()` beside fixed sizes.
5. `size-adjust`-matched fallbacks for the decorative display fonts in `fonts.css`.
6. Integer-coordinate snapping and pre-scaled sprite caching in `pixelfx` effects.
7. Emit per-skin `color-scheme` values consistently + meta tag in the catalog; consider dropping the Google Fonts CacheFirst runtime rule if no third-party font requests remain.

**Gaps (not cited, honestly):** Apple HIG Color page body was not retrievable (JS-rendered; only the title returned). Material's dark-theme pages returned no body text (M3 URL 404; M2 URL title-only), so no Material dark-mode claims are made — web.dev's dark-mode articles stand in as the verified color-guidance source. No dedicated APCA primary source was successfully fetched (colorjs.io docs 404; the WCAG 3 WD fetched does not name APCA). No peer-reviewed HCI/ASSETS study on web-motion-induced vestibular discomfort was found via search — only practitioner articles (A11y Project, Web Axe) and W3C guidance; the 35% (vestibular.org, as cited by the A11y Project) and 28% (iMore poll, as cited by Web Axe) figures are secondhand within those articles and should not be quoted as independent statistics.
