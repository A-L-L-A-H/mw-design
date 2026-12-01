# Artifact 8 — Design System Specification

**Date:** 2026-12-02 · **Depends on:** Artifacts 2 (research), 3 (creative direction), 4 (brand). **Scope:** tokens, typography, color, space/elevation, motion, theming, governance. Component contracts are Artifact 9.
**Rule:** this spec formalizes what the repo *has* (verified values cited) and marks what is *target* (roadmap-gated). Nothing here is implemented in this artifact.

---

## 1. Token architecture

### 1.1 Three tiers

| Tier | What | Examples (verified in `packages/ui/src/styles/tokens.css`) |
|---|---|---|
| **T1 Primitives** | Raw palette hues and scales; never used directly by components | `yellow`, `violet`, `magenta`, `cyan` families; `--mw-space-{1,2,3,4,5,6,8}`; `--mw-radius-{sm,md,lg,full}` |
| **T2 Semantic** | Meaning-bearing roles consumed by components | `--mw-surface`, `--mw-surface-foreground`, `--mw-surface-muted`, `--mw-surface-elevated`, `--mw-border{,-strong,-subtle}`, `--mw-focus`, `--mw-primary`, `--mw-accent`, `--mw-color-ink-muted`, `--mw-paper`/`--mw-ink`/`--mw-muted` |
| **T3 Edition/effect** | Per-edition overrides and DNA/motion effect tokens | `[data-skin="…"]` blocks; `--mw-dna-{border-heavy,halftone-size,halftone-opacity,skew,speedline-opacity,cel-highlight,chromatic-x}`; `--mw-motion-*`; `--mw-shadow-{ink,ink-sm,ink-lg,comic,anime-impact}` |

**Law:** components consume T2/T3 only. Any literal color in a component is a lint failure (existing constitution law). Any new T2 token requires a recorded decision (rule I).

### 1.2 Distribution and format

- **Single source:** CSS custom properties in `packages/ui/src/styles/tokens.css` (25 KB; the file the export map ships — *not* the stale 11 KB copy, ISS-0020).
- **Interop:** `token-exporter.ts` emits DTCG-shaped JSON (`$value`/`$type`/`$description`) → `tokens.w3c.json`, with CSS-parity checks. Conformance target: **DTCG 2025.10 Final Community Group Report** — never cite it as a W3C Standard (Artifact 2 §4).
- **Target boundary (ISS-0033 fix):** Primer-style authored-`src` → generated-`dist` split; `packages/tokens` consumes the generated contract, not another package's build output; `lint:tokens` in CI (Artifact 2 §4).
- **Formats shipped:** CSS variables (primary), TS token map, DTCG JSON. No fourth format without a decision.

### 1.3 Naming

`--mw-{category}-{role}-{variant?}` (kebab-case). State and edition selection via data attributes (`[data-skin]`, `[data-theme]`, `[data-density]`, `[data-state]`), never via ad-hoc classes. Component-scoped variables may be introduced only when they alias T2/T3 tokens.

---

## 2. Typography

### 2.1 Voices (measured; full evidence Artifact 3 §4)

| Voice | Family | Cap / x (em) | Role | Hard rules |
|---|---|---|---|---|
| V1 Display | Anton | 0.86 / 0.73 | Page titles, covers, folios | Never body/labels; cap-height sizing intent; `clamp()` bounds |
| V2 Reading | Space Grotesk | 0.70 / 0.49 | **Default voice** — UI text, docs, body | Body ≥ 1 rem; docs measure 60–75 ch |
| V3 Technical | JetBrains Mono | 0.73 / 0.55 | Code, tokens, IDs, numeric tables, kbd | Fixed 0.60 advance; never prose |
| V4 Loud | Road Rage / Grunge | 0.61 / 0.71 | Expressive-edition headlines only | Cap compensation 1.41× / 1.21× vs Anton |

### 2.2 Size scale

**Current (verified):** `2xs 0.75rem` · `xs 0.75rem` *(duplicate — to merge)* · `sm 0.875` · `base/md 1.0` · `lg 1.125` · `xl 1.25` · `2xl 1.5` (+ larger steps beyond 2xl in the file).

**Target:**
- Merge `2xs`/`xs` into one step (0.75 rem). Keep step names stable; no consumer breakage (alias the removed name for one minor).
- Documentation body = `base` (1 rem) minimum; captions ≥ `sm`; nothing below 0.75 rem except non-text decoration.
- Display sizes become `clamp()` families with per-edition bounds (e.g. `clamp(2rem, 4vw + 1rem, 4rem)` as the pattern, values "conceptual, not universal" — Artifact 2 §5). Every display style ships with a 200 %-zoom and long-string test.
- **No new literal font sizes.** The 193 literals / 54 values (audit T1) are consolidated in roadmap 2.5; a grep-gate enforces the freeze in review meanwhile.

### 2.3 Line height, tracking, measure

- Body line-height 1.5–1.6; display 0.95–1.1 (Anton tolerates tight leading because of its 0.86 cap).
- Measure: 60–75 ch for documentation; 45–65 ch for World-register prose.
- Tracking: display voices may use slight negative tracking ≥ −0.02 em; never on body.

### 2.4 Fallback pairs (size-adjust)

All five families are Latin-only. Each voice declares a metric-matched fallback: `local()` source + `size-adjust` computed as fallback x-height ÷ web-font x-height, measured with the Artifact 3 harness. Reference values: fallback sans x 0.45 em; Space Grotesk 0.49 → ≈ 108.9 % size-adjust; Anton 0.73 → ≈ 162 % against the same reference (display fallback should instead match its declared stack — Impact/Arial Narrow — at build time). Non-Latin content routes to V2 + fallback.

---

## 3. Color

### 3.1 Semantics

- Grounds: `--mw-paper` (warm) / `--mw-surface*`; text: `--mw-ink`, `--mw-color-ink-muted`, `--mw-surface-foreground`; lines: `--mw-border{,-strong,-subtle}`; decisions: `--mw-primary`, `--mw-accent`, `--mw-focus`.
- **One accent per edition** (Artifact 3 L5). Accent usage: active state, primary action, focus companion, stamp. Never a background wash, never gradients (Artifact 4 §5).

### 3.2 Edition overrides

Each of the 8 editions overrides T2 values inside `[data-skin="…"]` (light) and `[data-skin="…"][data-theme="dark"]` blocks, and declares its own `color-scheme`. **Rule:** `defaultMode` in `themes/index.ts` must match the declared `color-scheme` (current riot mismatch — tracked, Wave 2).

### 3.3 Contrast gates

- 4.5:1 body / 3:1 large text (≥ 18 pt, or ≥ 14 pt bold) per edition; no ratio rounding (4.499:1 fails). Automated in CI per edition (target; today only spot-checked).
- Exempt only incidental text and logotypes (W3C Understanding SC 1.4.3). Labels, values, controls are never exempt.
- High-contrast edition is mandatory and overlays every register.

---

## 4. Space, density, radius, border, elevation

- **Spacing:** `--mw-space-{1,2,3,4,5,6,8}` (T1). Components use the scale; no arbitrary margins in review.
- **Density:** `comfortable` (default) and `compact`, applied via `[data-density]`; density changes spacing, never target size below 24×24 CSS px (SC 2.5.8).
- **Radius:** `sm/md/lg/full`; edition may remap values (cartoon rounds, riot squares) but not the token names.
- **Border:** `--mw-comic-border-width` 2 px base, 3 px per-edition override; borders are drawn (L2), never faked with shadows.
- **Elevation = print:** `--mw-shadow-{ink,ink-sm,ink-lg,comic,anime-impact}` are hard offset shadows. **No blur shadows** as elevation; glass/blur is out of system (Artifact 3 L1; performance evidence Artifact 2 §7).
- **Z-index:** layered surfaces (dialog, popover, toast, command palette) use a documented stacking scale; new layers must declare a slot, not a magic number.

---

## 5. Motion

### 5.1 Duration and easing tokens (verified current values)

| Token | Value | Semantic use |
|---|---|---|
| `--mw-motion-fast` | 120 ms | Micro-feedback (press, toggle, badge) |
| `--mw-motion-normal` | 160 ms | State change (menus, popovers, hover) |
| `--mw-motion-slow` | 220 ms | Larger transitions (dialogs, panels) |
| `--mw-motion-delay` | 200 ms | Stagger base |
| `--mw-motion-ease` | `cubic-bezier(0.2, 0.8, 0.2, 1)` (ease-out character) | Enter transitions |
| `--mw-motion-ease-standard` / `-emphasis` | edition-tunable | Standard / emphasized moves |

**Evidence mapping (NN/g, Artifact 2 §7):** all current durations sit inside the 100–400 ms window; `fast` ≈ micro-feedback; `normal`/`slow` cover state-change; nothing exceeds 400 ms. **Target additions:** an explicit `exit` duration per surface (exits 25–35 % shorter than enters, per NN/g's 300/200–250 popup example) and an `enter` alias for clarity — additive, no value breakage.

### 5.2 Named effect tokens

`--mw-motion-{draw,pop,pulse,spin,progress,scale,effect,anime-burst,anime-slash,anime-snap,grunge-jitter}` exist as edition/effect tokens. **Rule:** every effect token declares a purpose (feedback / state change / orientation / signifier); decoration is not a purpose (Artifact 3 L6). Frequency ↔ subtlety: frequent effects use `fast`, rare large moves may use `slow`.

### 5.3 Reduced-motion contract (three layers — normative)

1. **CSS layer:** media query zeroes `fast/normal/slow` (verified: 0 ms overrides exist). Note: use ~1 ms rather than 0 ms if any `animationend`-dependent code proves flaky (web.dev caveat; verify in QA).
2. **JS layer:** `use-reduced-motion.ts` gates all scripted motion; legacy `motion.tsx` consumers are migrated (ISS-0025).
3. **Canvas layer:** PixelFX stops loops and renders a static frame (`scene-playback.ts`, `pixelfx.tsx`).
**Never:** blanket `animation: none !important`; slow-motion as a substitute for stillness; motion as the sole state signal.

### 5.4 Motion budget (experimental — not a commitment)

Per-profile caps (subtle 0–1, expressive ≤ 3, cartoon ≤ 5 simultaneous animated layers), measured in dev via a PixelFX debug assertion. Status: experiment only.

---

## 6. Theming contract

- **Editions:** the 8 frozen skins (`themes/index.ts:42-170`) are the complete edition set. No ninth edition before the 8 are contrast-gated and statused.
- **Genre DNA presets:** 5 presets (`dna-presets.ts`) bundle skin + mode + density + motion profile + `data-dna` attribute. Presets are shortcuts, not editions.
- **Adding an edition (checklist):** tokens only (no component forks) → both modes → `color-scheme` declared → contrast gate green → swatch + metadata in `themes/index.ts` → docs edition gallery → changelog entry.
- **Edition may override:** color roles, radius values, border widths, shadow character, motion values, DNA effect tokens. **Edition may not:** change semantics (border means border), remove focus visibility, alter type voice roles, or bypass reduced motion.

---

## 7. Governance

| Gate | Mechanism | Status |
|---|---|---|
| Token-only colors | Constitution lint (law) | ✅ enforced |
| PixelFX wiring | Constitution lint law 5 | ✅ enforced (75/75) |
| Manifest verification | Lint (939 assets) | ✅ enforced |
| DTCG parity | `token-exporter` parity checks | ✅ exists; extend to alias-resolution smoke test |
| Per-edition contrast | Automated CI check | ⏳ target (Wave 2–3) |
| No literal font sizes | Grep-gate | ⏳ target (Wave 2.5) |
| Lint reads shipped CSS | Fix ISS-0020 | ⏳ target (Wave 1) |

**Change process:** token change → lint + parity + contrast → changelog entry with evidence → version bump per release tooling (single tool — ISS-0034).

---

## 8. Provenance

Token names/values verified by direct grep of `packages/ui/src/styles/tokens.css` (2026-12-02); theme metadata `themes/index.ts:42-170`; DNA presets `dna-presets.ts:24-85`; research mapping Artifact 2 (§2 status roles, §3 motion, §4 DTCG/Primer, §5 typography, §7 editorial/motion physics); measured type constants Artifact 3 §4.
