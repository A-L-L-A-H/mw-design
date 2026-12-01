# Artifact 4 — Brand Identity Guidelines: MoonWitness

**Date:** 2026-12-02 · **Depends on:** Artifact 3 (creative direction — The Press) · **Status:** guidelines proposed; §1 depends on decision D2 (recommendation included).

These guidelines are enforceable rules, not mood statements. Where a rule can be checked by lint, a test, or a design review, it says so.

---

## 1. Brand architecture — one publisher, three imprints

| Level | Name | Role | Status |
|---|---|---|---|
| **Publisher (master brand)** | **MoonWitness** | Owns the design system, the catalog, and every surface the company ships. One word, capital M and W. | Canonical |
| **Imprint A (narrative universe)** | **Empire of Light** | The catalog demo's serialized story-world; a sanctioned in-product universe with its own lockup derived from the MoonWitness symbol. Never used as a competing company brand. | Recommended under D2 |
| **Imprint B (classroom supplement)** | **The Crayon Pack** (working name) | Educational/onboarding narrative: Bu Guru, crayon kids, stamps. Expressed through assets, not a separate logo system. | Canonical as asset register |

**Naming rules:** "MoonWitness" is always one word, never "Moon Witness" or "MW" in running text (the symbol may stand alone). "Empire of Light" is always title-case with "of" lowercase. Indonesian and English are equal working languages (the catalog ships `locale: "en" | "id"` — `EmpireAiClient.ts:5`); product names are never translated, UI copy is.

**D2 recommendation:** adopt the architecture above and retire the legacy `allah-brand` assets from product chrome (archive with provenance; no deletion — rule H). Until D2 is signed, no surface introduces either imprint's branding beyond current usage.

---

## 2. The mark — crown and brush

The lockup is a **three-pointed crown seal + brush-script wordmark** (verified from `moonwitness-lockup-light.svg`: crown paths in accent yellow `#ffe031`, wordmark paths in ink `#0d0d0d`, skewed brush lettering; `aria-label` "MoonWitness crown and brush wordmark lockup").

### 2.1 Variants and tones

| Variant | Use | Files |
|---|---|---|
| **Symbol** (crown alone) | App icons, favicons, avatars, imprint seals, watermarks | `moonwitness-symbol-{dark,light}.svg`, `-mono-{dark,light}.svg` |
| **Lockup** (crown + wordmark) | Default header/navigation identity | `moonwitness-lockup-{dark,light}.svg` |
| **Wordmark** (script alone) | Wide-format footers, banners, social headers | `moonwitness-wordmark-{dark,light}.svg` |
| **Mono** (single-color) | Stamps, one-color print, embossing, any surface where the yellow cannot hold | `*-mono-*.svg` |

Tone means *ink color*, not theme: `light` files = light ink for dark grounds; `dark` files = dark ink for light grounds. The component API (`BrandMark variant/tone`) is the only sanctioned renderer in product UI.

### 2.2 Clear space and minimum size

- **Clear space:** the crown's height on all four sides; nothing enters it (no text, borders, texture edges).
- **Minimum sizes (product):** symbol ≥ 24 px; lockup ≥ 96 px wide; wordmark ≥ 120 px wide. Below these, use the symbol only.
- **Do not** stretch, rotate, outline, add shadows/glows, recolor outside the token palette, re-letter the wordmark, or place the lockup directly on halftone/sprite texture — the mark sits on a clean paper plate (a flat surface token) when the background is busy.

### 2.3 The crown as seal

The crown may act as an imprint seal — a small stamp on editions and artifacts (e.g., corner stamp on comic panels, provenance stamps in the Classroom register). Seal usage is decorative (`aria-hidden`), never a substitute for the lockup in navigation.

### 2.4 Known implementation gaps (tracked, not hidden)

- `BrandMark` hardcodes `alt="MoonWitness"` and ignores `decorative`/`alt` props (ISS-0030) — must be fixed before any decorative/seal usage ships.
- MoonWitness brand assets are **unstatused** in `manifest.json` while the legacy `allah-brand` assets are `approved` — a provenance inconsistency (joins ISS-0043). Brand assets get statused in the Wave 2 asset burn-down.
- The lockup SVGs carry `role="img"` + `aria-label` internally; when rendered via `<img>` (as `BrandMark` does) the internal ARIA is inert — the `alt` contract in ISS-0030 is the real accessibility surface.

---

## 3. Voice & tone — the witness

**Voice:** a witness records precisely and shows what it saw. Calm, factual, present tense; warmth without cheerleading; confidence without hype.

- **Labels** state what a control does ("Move to lane", "Copy token"), never internal jargon or invented names.
- **Errors** state what happened, what was preserved, and the next action; never blame the user; never fake urgency or countdown pressure (dark-pattern rejection, Artifact 2 §7 NN/g).
- **Empty states** are an invitation, not an apology; in the Classroom register they may be playful (crayon voice), in the Press register they stay plain.
- **Indonesian and English are peers.** Copy is written for both; no English-only idioms in user-facing strings. AI-assist output already branches on `locale === "id"` (`EmpireAiAssistPanel.tsx:102`) — keep that pattern.
- **Honesty about demos:** any demo credential or fake-data surface says so in its own copy (ISS-0024, decision D3). The witness does not pretend.

**Tone registers:** Press = plain, precise, editorial. World = story-voiced, second person allowed ("You arrive at…"). Classroom = encouraging, simple sentences, no sarcasm.

---

## 4. Typography — enforceable rules

Full measured evidence in Artifact 3 §4. The enforceable summary:

| Voice | Family | Role | Rules |
|---|---|---|---|
| V1 Display | **Anton** | Page titles, covers, folios | Never body/labels; sizes set by cap-height intent (cap = 0.86 em); `clamp()` bounds per edition; tested at 200 % zoom and long strings |
| V2 Reading | **Space Grotesk** | Default for all UI text, docs, body | Minimum body 1 rem; 60–75 ch measure for documentation; **this is the default voice** |
| V3 Technical | **JetBrains Mono** | Code, tokens, IDs, numeric tables, kbd hints | Fixed advance 0.60 em; never prose; current usage (78 of 132 font-token refs in `components.css`) is the exception, not the default — rebalance target |
| V4 Loud | **Road Rage / MoonWitness Grunge** | Expressive-edition headlines, stickers, SFX | Cap compensation vs Anton: **1.41× / 1.21×**; never functional labels; never outside riot/cartoon/arcade registers |

**Fallback pairs:** every voice declares a metric-matched system fallback with `size-adjust` (method in Artifact 3 §4; e.g. Space Grotesk fallback ≈ 108.9 % against the measured reference). All five families are Latin-only — non-Latin content routes to V2 with its fallback.

**Scale:** the 193 literals / 54 values are consolidated first (roadmap 2.5); the duplicate `2xs`/`xs` step (`tokens.css:98-99`, both `0.75rem`) is resolved to one step. Until then, no new literal font sizes are allowed in review (grep-gate candidate).

---

## 5. Color — edition rules

- **One highlighter accent per edition**, from the frozen swatches (`themes/index.ts:42-170`): Ink `#ffe031` · Compact `#00b8f0` · High Contrast `#ffd000` · Riot `#ff2e88` · Cartoon Pop `#ff5c5c` · Arcade Neon `#00e5ff` · Clean Motion `#2563eb` · Cozy RPG `#d97706`.
- The accent marks decisions: active state, primary action, focus companion, stamp. It is never a background wash and never multiplied into gradients.
- **Paper and ink are constants; editions change them only through their token set.** No component invents color; components consume `--mw-*` tokens only (constitution law).
- **Contrast gates:** 4.5:1 body / 3:1 large text per edition, automated in CI (W3C SC 1.4.3; no rounding — 4.499:1 fails). Incidental-text exemption applies to decoration only, never labels/values/controls. The high-contrast edition is mandatory and overlays every register.
- **Color-scheme honesty:** each skin declares its own `color-scheme` (verified present in `tokens.css`); `defaultMode` per skin must match its declared scheme (riot declares `color-scheme: light` while `defaultMode: "dark"` — tracked inconsistency to resolve in Wave 2).

---

## 6. Texture & impression

- **Allowed devices:** halftone/Ben-Day dots (30 CSS references exist), sticker badges (9 exist), stamps, registration marks, torn/offset edges, scanlines (arcade register only).
- **Rules:** decorative layers are `aria-hidden`, static under reduced-motion, CSS/SVG-first (no blur filters on loops — performance evidence). Texture never sits behind body copy without a paper plate (contrast gate).
- **Register assignment:** Press = halftone + registration marks. World = sprites, stickers, scanlines. Classroom = crayon strokes, stamps, doodles. A surface never mixes two registers' texture sets.
- **Provenance:** only manifest-verified assets (939 verified by lint) with statused entries; unstatused assets are review-blocked for wide use (ISS-0043).

---

## 7. Imagery & illustration

- **World register:** character sprites (180 in manifest), stickers (112), state illustrations (89), comic frames. Diegetic framing allowed (comic-panel, speech-bubble, artwork-frame).
- **Classroom register:** crayon-pack items — mascot `mascot-bu-guru`, `kid-crayon-{red,cyan,yellow}`, `boss-kertas-raksasa`, `stamp-bintang-100`, `state-empty-sketchbook` (14 items, `crayon-pack.json` v1.0.0). Indonesian naming is canonical; do not translate asset ids.
- **Press register:** no character illustration in documentation chrome; diagrams, halftone, and type only.
- **Alt text:** every content image has meaningful alt in the active locale; decorative images use empty alt; sprite-sheet animations declare a static fallback description.

---

## 8. Motion signature

Principles only (spec in Artifacts 8–9): optional / purposeful / enforced; 100–400 ms; ease-out enter, ease-in exit; arcs over diagonals; reduced-motion = still frame or gentler replacement. The brand never ships a surface whose only state signal is motion.

---

## 9. Applications

| Surface | Rule |
|---|---|
| **App icon / favicon** | Crown symbol on edition ground; existing `app-icon-{192,512}.png` + `favicon.svg` (unstatused — to be statused) |
| **Social cards** | Existing `social-card.{dark.}svg/png` + rendered set (`brand/rendered/*`) — regenerate only from source SVGs, never hand-edited PNGs |
| **YouTube kit** | `moonwitness-youtube-*` banners/logos/thumbnails exist; thumbnails use V1 display voice + one accent; no glitch-default covers (Artifact 2 §10) |
| **README banner** | `readme-banner.svg`; keep crown + wordmark clear space |
| **Docs headers** | Lockup via `BrandMark`; wordmark alone is not a header identity |

---

## 10. Accessibility commitments of the brand

1. Every edition passes the contrast gate; high-contrast edition is maintained, not best-effort.
2. Every motion respects the three-layer reduced-motion architecture; decorative motion is `aria-hidden`.
3. Focus visibility is a brand surface (focus ring tokens), never removed for aesthetics.
4. Status messages follow the roles policy (polite `status` / assertive only for blocking errors — Artifact 2 §2).
5. The mark is never the only carrier of identity: text names accompany it wherever space allows.

---

## 11. Enforcement

- **Lint laws (existing):** token-only colors, PixelFX wiring, manifest verification — unchanged.
- **New review gates proposed:** no literal font sizes in new code; no new colors outside tokens; register declaration required for new surfaces; brand asset status required before wide use.
- **Fix queue tied to these guidelines:** ISS-0030 (BrandMark alt/decorative), ISS-0036 (type scale), ISS-0043 (asset statuses incl. brand), riot `color-scheme` mismatch (Wave 2), legacy `allah-brand` retirement pending D2.

---

## 12. Provenance

- Mark anatomy and colors: `packages/assets/brand/moonwitness-lockup-light.svg` (fetched content, 2026-12-02).
- Variants/tone mapping and renderer contract: `packages/ui/src/components/brand-mark.tsx:5-44`.
- Edition swatches: `packages/ui/src/themes/index.ts:42-170`; DNA presets `dna-presets.ts:24-85`.
- Typography constants: Artifact 3 §4 (Playwright measurements, 2026-12-02).
- Asset counts: `packages/assets/manifest.json` (939), `crayon-pack.json` (14).
- Research basis: Artifact 2 (§2 status roles, §3 motion, §7 editorial/contrast).
