---
id: mw-design-audit-design
title: mw-design comprehensive audit and remediation design
status: approved-for-implementation-planning
date: 2026-12-11
owner: design-team
scope: mw-design repository
---

# mw-design Comprehensive Audit and Remediation Design

## 1. Objective and scope

Produce an audit-backed remediation design for `mw-design` covering four areas selected by the repo owner:

1. Comprehensive health check
2. Design token system
3. Component library
4. Consumer experience

The final deliverable is an audit report plus a phased fix plan. This document is the design artifact; implementation code is intentionally out of scope.

## 2. Audit method and evidence

### 2.1 Delegation

Four read-only Explore agents were dispatched in parallel for token, component, consumer, and visual/UX audits. The consumer agent failed due to a context error and was redone in the main agent. All four streams contributed findings.

### 2.2 Commands executed

Run from `mw-design`:

```bash
bun run typecheck
bun run verify:purity
bun run verify:publishable
bun run test:ui
```

All four commands completed with exit code 0. This is important: the defects below are latent drift, broken contracts, and coverage gaps that current gates do not catch — not failures of the existing green checks.

### 2.3 Measured stats

| Signal | Value |
|---|---|
| Component source files | 82 |
| Components exported via root barrel | 81 |
| Explicit subpath exports in `package.json` | ~80 plus wildcard |
| Components using inline `style={{}}` | 40/82 |
| Components with zero direct tests | 6 confirmed |
| Generated built-in skins | 10 |
| Skins with CSS overrides in `packages/tokens/src/css.ts` | 8 |
| Infinite animations in `components.css` | ~30, of which ~10 use hardcoded durations |
| Current verification gates passing | 4/4 |

### 2.4 Weighted scoring

| Approach | Evidence coverage | Scope focus | Fix safety | Consumer value | Effort efficiency | Total |
|---|---|---|---|---|---|---|
| A. One integrated spec + phased fix plan | 9 | 6 | 7 | 8 | 9 | **39/50** |
| B. Four area-specific specs | 7 | 9 | 9 | 7 | 5 | 37/50 |
| C. Critical bugs only | 8 | 8 | 9 | 6 | 8 | 39/50 |

Approach A was selected because it preserves a single review gate and matches the requested "report + fix plan" deliverable while still covering all four audit areas.

## 3. Architecture of the remediation

The fix plan is organized around four boundaries. Each boundary has a clear input, output, and verification contract.

### 3.1 Token source-of-truth boundary

**Current state.** `packages/tokens/scripts/sync-token-sources.mjs:25-52` deterministically copies seven UI modules into `packages/tokens/src/generated`. Those generated files match their UI sources byte-for-byte after header/import rewriting. However, `packages/tokens/src/css.ts:47-238,244-646,659-831` hand-maintains additional CSS and Tailwind copies, and `packages/ui/src/styles/tokens.css:2-299` is another separate representation. Four representations can drift.

**Target design.** Establish one canonical token source and make every other representation generated or verified against it.

- Keep `packages/ui/src/styles/tokens.css` as the CSS canonical source for CSS variables.
- Keep `packages/ui/src/token-seeds.ts` as the semantic seed source for exporters.
- Add `packages/tokens/src/css.ts` to the generation/verification pipeline, or regenerate its `CORE_TOKENS_CSS`, `SKIN_OVERRIDES_CSS`, and `TAILWIND_PRESET_CSS` strings from the same seed/CSS sources.
- Make parity checks bidirectional: CSS-to-exporter and exporter-to-CSS, including `:root`, `.dark`, skin blocks, and Tailwind preset coverage.
- Every token present in seeds must exist in every public CSS representation; every CSS variable in public stylesheets must have an exporter entry.

**Interface.** `sync-token-sources.mjs` becomes the single command that writes generated token modules and CSS export strings. `verify:tokens` and `verify:purity` become the read-only gates.

**Error handling.** Any missing token, extra token without exporter metadata, skin count mismatch, or value mismatch after alias resolution fails verification with the first offending variable name.

### 3.2 Component API boundary

**Current state.** Components are exported through a root barrel and ~80 explicit subpaths, but API conventions vary:

- `size` values differ across `input.tsx:9` (`sm|md|lg`), `select.tsx:19` (`sm|default`), `button.tsx:32-40` (`xs|sm|default|lg|icon*`), `metric-tile.tsx:16` (`default|compact|hero`), and numeric scales in `radial-gauge.tsx:14` and `avatar-glyphs.tsx:20`.
- Defaults differ: `input.tsx:13` and `textarea.tsx:14` use `sm`; `select-field.tsx:16` uses `lg`; `badge.tsx:34` and `avatar.tsx:27` use `md`; `button.tsx:70` uses `default`.
- `cn()` is used in 57/82 components; `dialog.tsx:81-85`, `tabs.tsx:17,29,57,96`, and `table.tsx:111,126,135,151,172,189` use template-literal class merging.
- `forwardRef` appears in 27/82 files; dialog, select, tabs, dropdown-menu, table, and toast do not forward refs.
- Boolean `data-*` attributes inconsistently use `"true"/"false"` or omit-when-false.
- `index.ts:68` places two exports on one line; `command` and `toast` are intentionally subpath-only; ~80 explicit subpath entries duplicate the wildcard.

**Target design.** Define a written component contract:

- Root barrel remains for stable controls; subpath-only entries remain only when a peer dependency or side effect requires isolation.
- `cn()` is the only className merge helper.
- Boolean `data-*` attributes use omit-when-false unless an explicit CSS selector requires `false`.
- `forwardRef` is used for DOM-facing primitives.
- `size` scales are normalized per component family, not globally: form controls, buttons, avatars, and data-viz components may have different scales, but each family must document its values and default.
- Inline `style` props must be merged after component defaults using a helper, never spread in a position that discards defaults.

**Interface.** A shared utility for conditional classes and style merging, plus a documented component contract in `packages/ui/README.md`.

**Error handling.** Lint/test rules detect direct string concatenation of `className`, style spreads that overwrite defaults, and root-barrel formatting drift.

### 3.3 Visual and motion boundary

**Current state.** `components.css` is layered (`@layer components` at lines 2-2646 and 2648-2780, `@layer mw-ui` at 2782-8989) but has no explicit layer order declaration. The same `.mw-ui-button` rule appears in both layers (lines 130 and 8325), so later-layer rules silently win. There are 39 `!important` declarations, mostly justified for Sonner and reduced motion. Tokens are heavily used for colors, but geometry is often hardcoded. Reduced-motion coverage is fragmented across roughly eight blocks, and ~10 infinite animations use hardcoded durations that bypass token zeroing.

**Target design.**

- Declare explicit layer order at the top of the CSS entrypoint.
- Remove duplicate rules or make the layering intentional and documented.
- Prefer `var(--mw-space-*)`, `var(--mw-radius-*)`, and `var(--mw-shadow-*)` for geometry.
- Consolidate reduced-motion handling into one shared block plus narrowly documented third-party exceptions.
- Ensure all infinite animations either use motion tokens or are covered by the reduced-motion override.
- Align card, alert, and dialog surface treatment with panel/input radius and shadow patterns where the visual language intends consistency.
- Treat `high-contrast` as a theme-space mode distinct from light/dark skin modes, with explicit mapping in both CSS and types.

**Interface.** `components.css` partials plus token CSS define the visual contract; `visual-matrix.mjs` and `a11y-gates.mjs` are the verification surfaces.

**Error handling.** Visual regression and CSS contract checks fail on unlayered selectors, duplicate high-specificity rules, hardcoded colors, and animations that bypass reduced motion.

### 3.4 Consumer experience boundary

**Current state.** Published package versions are aligned at `15.1.1` across `package.json`, `packages/ui/package.json`, `packages/tokens/package.json`, and `packages/assets/package.json`. Export paths exist for UI, tokens, and assets. Peer dependencies are documented, and `radix-ui`/`sonner` ship as dependencies. However:

- `docs/PACKAGE_COMPATIBILITY.md:11-13` documents obsolete `1.0.0-rc.1` / `7.1.4` version behavior.
- `scripts/sync-consumers.mjs:216-232` uses a semver shortcut that reports compound ranges as out of range.
- `packages/ui/package.json:42-49` omits `default` conditions on icon exports while most other exports include them.
- `@moonwitness/ui` peer dependency on `pixelfx` is optional while root `package.json` lists `pixelfx` as a dependency; consumers may be confused about who installs it.

**Target design.**

- Keep all published package versions synchronized and make stale version documentation impossible by generating version examples from the root manifest.
- Replace the semver shortcut with a full range satisfier or explicitly document and test the supported subset.
- Add `default` conditions to all `exports` entries for consistency.
- Clarify PixelfX ownership: either make it a required peer with rationale, or document that the root dependency is build-time only and consumers do not install it.
- Preserve the remote drift radar and registry-only mode as CI-safe consumer checks.

**Interface.** `scripts/sync-consumers.mjs`, package manifests, and consumer documentation.

**Error handling.** Manifest validation fails on version drift, missing export conditions, and unsupported semver specs.

## 4. Component and file inventory

### 4.1 Token files

- `packages/tokens/scripts/sync-token-sources.mjs` — generation control point.
- `packages/tokens/src/css.ts` — hand-maintained CSS/Tailwind strings requiring generation or verification.
- `packages/tokens/src/generated/token-seeds.ts` — seed mirror.
- `packages/tokens/src/generated/skin-catalog.ts` — 10-skin catalog.
- `packages/tokens/src/generated/skin-tokens.ts` — skin token data; stale "8" comment at line 14.
- `packages/tokens/src/generated/token-exporters.ts` — exporter logic; stale counts at lines 159 and 189.
- `packages/ui/src/styles/tokens.css` — CSS canonical source.
- `packages/ui/src/token-seeds.ts` — seed source.

### 4.2 Component files

- `packages/ui/src/index.ts` — root barrel.
- `packages/ui/src/components/table.tsx` — style spread bug at lines 90-198.
- `packages/ui/src/components/dialog.tsx` — inline styles at lines 127, 138, 156, 168; template-literal class merging at 81-85.
- `packages/ui/src/components/dropdown-menu.tsx` — class name mismatch at line 39.
- `packages/ui/src/components/toast.tsx` — a11y gaps at lines 8-12.
- `packages/ui/src/components/slider.tsx`, `progress.tsx`, `quest-card.tsx`, `select.tsx`, `card.tsx` — inconsistent boolean `data-*` encoding.
- `packages/ui/src/styles/components.css` — layered visual contract.

### 4.3 Consumer files

- `packages/ui/package.json`, `packages/tokens/package.json`, `packages/assets/package.json`.
- `scripts/sync-consumers.mjs`, `scripts/consumers.json`, `scripts/sync-versions.mjs`.
- `docs/PACKAGE_COMPATIBILITY.md`, `docs/strategy/continuous-upgrade.md`, `docs/strategy/versioning.md`.
- `scripts/verify-consumer-pack.mjs`, `scripts/verify-publishable.mjs`, `scripts/export-contract.mjs`.

### 4.4 Catalog files

- `apps/ui-catalog/src/catalog.tsx` — disabled link bug at lines 1711-1720.
- `apps/ui-catalog/src/a11yAudit.ts` — existing audit checks.
- `apps/ui-catalog/src/styles.css` — universal reduced-motion override at lines 7928-7940.

## 5. Findings and remediation requirements

### 5.1 P0 — confirmed bugs and broken contracts

| ID | Finding | Evidence | Required fix |
|---|---|---|---|
| P0-1 | `packages/tokens/src/css.ts` emits only 8 skin override blocks and omits `avatar-tactile`, although the generated catalog and `tokens.css` define 10 skins. | `css.ts:244-646`; `skin-catalog.ts:26-187`; `tokens.css:828-963` | Generate or update `SKIN_OVERRIDES_CSS` to cover all non-default skins; correct stale "8" comments. |
| P0-2 | `--mw-brand-crimson` and `--mw-signal-crimson` exist in seeds and tests but are absent from `tokens.css`, `css.ts`, and the Tailwind preset. | `token-seeds.ts:135-136`; `tokens.test.mjs:665-666` | Add the tokens to every public CSS representation or remove them from seeds/tests with an explicit deprecation note. |
| P0-3 | Avatar skin CSS references undefined font variables. | `tokens.css:859-861` | Define `--font-barlow`, `--font-ibm-sans`, and `--font-ibm-mono` in the token layer or replace them with existing `--mw-font-*` variables. |
| P0-4 | Consumer `style` silently discards component defaults in Table. | `table.tsx:90-198` | Merge consumer styles after defaults rather than spreading over them. |
| P0-5 | Dropdown emits `.mw-ui-dropdown-content` but focus CSS targets `.mw-ui-menu-content`. | `dropdown-menu.tsx:39`; `components.css:2579` | Align the emitted class and CSS selector; add a focus assertion test. |
| P0-6 | Toast lacks `aria-label`/role, discards `theme`, and close/action buttons lack `:focus-visible`. | `toast.tsx:8-12`; `components.css:50-62` | Add accessible labels/roles, preserve or explicitly document `theme`, and add focus styles. |
| P0-7 | Catalog "disabled" link remains actionable, keeps `href`, and lacks `aria-disabled`. | `catalog.tsx:1711-1720` | Remove `href`/`onClick` when disabled and add `aria-disabled`. |

### 5.2 P1 — consistency, DX, and coverage gaps

| ID | Finding | Evidence | Required fix |
|---|---|---|---|
| P1-1 | Four token representations can drift; parity tests are one-directional. | `css.ts:47-238,244-646,659-831`; `tokens.css:2-299`; `tokens.test.ts:18-30` | Implement bidirectional parity including skins and Tailwind. |
| P1-2 | Stale skin counts remain in code and docs. | `css.ts:241`; `skin-tokens.ts:14`; `token-exporters.ts:159,189`; `tokens/README.md:37-41` | Replace with generated counts or a single constant. |
| P1-3 | Animation suite claims "all 10" skins but loops 6. | `animation-suite.test.mjs:176-217` | Loop over `BUILTIN_SKINS` or assert the exact supported subset. |
| P1-4 | Component API conventions vary across size, defaults, class merging, refs, and boolean data attributes. | `input.tsx:9,13`; `select.tsx:19`; `button.tsx:32-40,70`; `index.ts:68` | Document family-level scales and normalize mechanical patterns. |
| P1-5 | Inline styles in 40/82 components bypass token-driven CSS. | `dialog.tsx:127,138,156,168`; `table.tsx:79,90,112,136,152,173,190`; `log-console.tsx:102-253` | Move style logic to CSS custom properties or merge safely where dynamic values are required. |
| P1-6 | Implicit layer order and duplicate `.mw-ui-button` rules create fragile precedence. | `components.css:2,130,2782,8325` | Declare layer order and remove intentional duplication or document it. |
| P1-7 | Consumer docs are stale. | `PACKAGE_COMPATIBILITY.md:11-13` | Generate version examples from the root manifest. |
| P1-8 | Semver shortcut mishandles compound ranges. | `sync-consumers.mjs:216-232` | Use a full satisfier or add explicit unsupported-range diagnostics. |
| P1-9 | Icon exports lack `default` conditions. | `packages/ui/package.json:42-49` | Add consistent conditions to all exports. |

### 5.3 P2 — polish and hardening

| ID | Finding | Evidence | Required fix |
|---|---|---|---|
| P2-1 | Naming convention violations and unprefixed avatar custom properties. | `tokens.css:833-899`; `AGENTS.md:37-44` | Normalize public names to `mw-*` and `category-property-value`. |
| P2-2 | Reduced-motion coverage is fragmented; ~10 infinite animations bypass token zeroing. | `components.css:1765,3310,3313,4433,6117,7009,7077,7160,7768,7884,8188` | Consolidate overrides and tokenize durations. |
| P2-3 | `--mw-motion-scale` is declared but rarely consumed. | `tokens.css:977,981,995,999,1003`; `components.css:5352-5452` | Apply consistently or remove if unused. |
| P2-4 | Card, alert, and dialog surface treatment differs from panel/input. | `components.css:3905-3917,3961-3971,4191-4199` | Align radius/shadow where intended. |
| P2-5 | Six components have zero direct tests; several others have only string-regex tests. | UI test directory audit | Add behavior tests for `avatar-glyphs`, `avatar-primitives`, `link`, `scroll-area`, `status-pill`, `xv-primitives`. |
| P2-6 | Build-time Google font source remains in asset preparation. | `packages/assets/scripts/prepare-fonts.mjs` and `prepare-fonts` references | Document as build-time only or remove if local assets are canonical. |

## 6. Data flow

### 6.1 Token flow

```text
UI token sources (tokens.css + token-seeds.ts + skin-catalog.ts)
  -> sync-token-sources.mjs
  -> packages/tokens/src/generated/*
  -> token exporters (W3C, CSS, Tailwind, bundle)
  -> packages/tokens/src/css.ts public strings
  -> published @moonwitness/design-tokens/css and Tailwind preset
  -> consumers
```

Verification must check every arrow. Current checks mostly validate generated-to-generated consistency and miss hand-maintained CSS strings.

### 6.2 Component flow

```text
component source -> root barrel / subpath export -> published dist -> consumer app
                 -> components.css partials -> published CSS -> consumer app
```

Verification must cover both runtime exports and CSS selectors/classes used by those exports.

### 6.3 Consumer version flow

```text
root package version
  -> workspace package versions
  -> npm registry latest
  -> sync-consumers.mjs (local / remote / registry-only)
  -> consumer manifests
  -> lockfiles
```

Verification must detect drift in both local sibling checkouts and remote GitHub manifests.

## 7. Testing strategy

### 7.1 Gates to preserve

- `bun run typecheck`
- `bun run test:ui`
- `bun run verify:purity`
- `bun run verify:publishable`

All currently pass and must remain green.

### 7.2 New or strengthened gates

1. **Token parity gate**
   - Seeds to CSS: every seed token appears in `:root`, `.dark`, skins, Tailwind preset.
   - CSS to seeds: no CSS variable lacks exporter metadata.
   - Skin count equals `BUILTIN_SKINS.length` minus the default skin where appropriate.
   - Alias resolution is applied before value comparison.

2. **Component contract gate**
   - Root barrel exports are one-per-line and sorted.
   - All `exports` entries include `types`, `import`, and `default` where applicable.
   - DOM-facing primitives forward refs.
   - Class merging uses `cn()`.
   - Style merging cannot overwrite component defaults.
   - Boolean `data-*` encoding follows the documented rule.

3. **Accessibility gate**
   - Focus-visible rules exist for every interactive control and overlay.
   - Toast close/action buttons have accessible names and focus styles.
   - Dropdown trigger/content selectors match rendered class names.
   - Catalog disabled controls use `aria-disabled` and are non-actionable.

4. **Motion gate**
   - All animation durations use tokens or are included in the reduced-motion override.
   - Layer order is declared.
   - No duplicate unresolved high-specificity rules remain.

5. **Consumer gate**
   - Package versions are aligned.
   - Export targets exist in packed tarballs.
   - Documentation version examples match the root manifest.
   - Semver handling is covered by compound-range tests.

6. **Coverage gate**
   - Zero-test component list is emptied or each omission has an explicit waiver with rationale.

## 8. Phased fix plan

### Phase 0 — lock the current green baseline

- Add characterization tests for the seven P0 findings before changing behavior where practical.
- Keep existing gates green.
- Record baseline command output in the implementation proof.

### Phase 1 — P0 bug fixes

- Fix skin CSS export coverage and stale counts.
- Add missing crimson and avatar font tokens.
- Fix Table style merging.
- Align dropdown focus selector.
- Fix toast accessibility.
- Fix catalog disabled link.

**Exit criteria:** P0 table items have tests or explicit verification evidence; `typecheck`, `test:ui`, `verify:purity`, `verify:publishable` pass.

### Phase 2 — token source-of-truth hardening

- Make `css.ts` generated or verified from canonical sources.
- Implement bidirectional parity.
- Add skin/Tailwind coverage checks.
- Remove stale counts.

**Exit criteria:** Introducing a seed token without CSS/Tailwind/skin coverage fails a verification command.

### Phase 3 — component API and style consistency

- Document component family contracts.
- Normalize class/style/ref/data-attribute patterns.
- Move inline styles to CSS variables where possible.
- Resolve layer order and duplicate rules.

**Exit criteria:** Contract gate passes; no undocumented API drift remains.

### Phase 4 — visual, motion, and a11y hardening

- Consolidate reduced motion.
- Tokenize remaining animation durations.
- Align surface treatment.
- Fill a11y gaps and zero-test components.

**Exit criteria:** Motion and a11y gates pass; zero-test list is resolved or explicitly waived.

### Phase 5 — consumer experience

- Refresh stale docs.
- Normalize export conditions.
- Harden semver handling.
- Clarify PixelfX ownership.

**Exit criteria:** Consumer gate passes and documentation matches published package behavior.

## 9. Risks and tradeoffs

- **Changing token generation could alter published CSS.** Mitigate by generating first, diffing string output, and requiring explicit approval for any visual value change.
- **Standardizing component APIs may break consumers.** Mitigate by limiting normalization to mechanical patterns in this phase and treating prop renames as a separate breaking-change proposal.
- **Moving inline styles to CSS may change dynamic behavior.** Mitigate by using CSS custom properties for dynamic values rather than removing dynamic styling.
- **Reduced-motion consolidation may alter animation behavior.** Mitigate with characterization tests and by preserving existing opt-outs.
- **Semver replacement may change drift reports.** Mitigate with fixture tests for exact, caret, tilde, compound, prerelease, and wildcard specs.

## 10. Non-goals

- No implementation code is written by this design phase.
- No package version bumps or npm publishing.
- No breaking component prop renames.
- No changes to consumer repositories outside `mw-design`.
- No deployment or CI/CD pipeline changes unless required by a new verification gate.

## 11. Self-review

- Placeholder scan: no `TBD`, `TODO`, or incomplete sections.
- Internal consistency: findings, architecture boundaries, data flows, tests, and phases all reference the same P0/P1/P2 set.
- Scope check: one integrated spec is small enough for one implementation plan; phases keep the work bounded.
- Ambiguity check: `size` normalization is explicitly family-level rather than global; token canonical sources are explicitly assigned; inline styles may become CSS custom properties rather than being removed.

## 12. Approval and next step

This design is approved for transition to implementation planning. The next step is `superpowers-writing-plans`, using this document as the specification.
