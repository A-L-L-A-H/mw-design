# AVATAR brand DNA — canonical extraction for MoonWitness consumers

This document is the canonical, framework-agnostic record of the AVATAR visual identity for the MoonWitness design system. It was extracted from the `AVATAR 06°S Tactile Press & Telemetry Bench` token source (v3.0.0) in `mw-moonwitness/packages/avatar-ui` so that `mw-design` owns the identity and every consumer app resolves the same values from `@moonwitness/ui` / `@moonwitness/design-tokens` instead of duplicating hex literals or drawing the mark locally.

## 1. Identity / provenance

| Field | Value |
|---|---|
| System | `AVATAR 06°S Tactile Press & Telemetry Bench` |
| Token schema version | `3.0.0` (W3C DTCG 2025.10) |
| Direction | `Direction A — Tactile Press & Telemetry Bench (06°S Editorial Hardware Instrument)` |
| Coordinate | `06°S · WIB` |
| Motto | `Agak Nakal, Kerja Kelar` |
| Signature | `A-L-L-A-H.COM X AVATAR.NET.ID` |
| DNA phrase | `Sang Saka Merah, Perak Kapur, Obsidian Ink, Archival Paper, 22° Split-A` |
| Upstream source | `mw-moonwitness/packages/avatar-ui/src/tokens.ts` + `tokens.json` (generated from `packages/ui/tokens.json`) |
| Extraction date | 2026-12-06 |

## 2. Primitive color DNA

These are the immutable brand primitives. Names and casing are preserved from the source (`camelCase` in JSON, kebab-case CSS custom properties below).

| Token | Hex | Role |
|---|---|---|
| `merah` | `#CE1126` | Sang Saka Merah primary signal (light) |
| `merahDark` | `#E51932` | Sang Saka Merah primary signal (dark / reversed mark) |
| `merahDeep` | `#9E0B1C` | Pressed / hover Sang Saka Merah (light) |
| `merahDeepDark` | `#B80D22` | Pressed / hover Sang Saka Merah (dark) |
| `merahOnDark` | `#FF5A6A` | APCA/WCAG AA lifted crimson on obsidian |
| `putih` | `#FFFFFF` | Ink knockout white |
| `perak` | `#E6E2D8` | Canonical Perak Kapur risograph chalk highlight |
| `perakBright` | `#ECE8DF` | Lifted Perak Kapur on dark surfaces |
| `perakDeep` | `#D5D0C6` | Pressed Perak Kapur divider / plate |
| `paper` | `#FAF9F7` | Warm archival press paper canvas |
| `surface` | `#F2F0EC` | Archival press secondary surface |
| `obsidian` | `#111214` | Obsidian instrument chassis |
| `obsidianDeep` | `#0C0D0F` | Deep obsidian |
| `obsidianPaper` | `#0F1012` | Obsidian paper |
| `obsidianElevated` | `#18191D` | Raised obsidian |

### Neutral ramp

`0` `#FFFFFF` · `50` `#FAF9F7` · `100` `#F2F0EC` · `150` `#ECE8DF` · `200` `#E6E2D8` · `300` `#D5D0C6` · `400` `#A5A7AD` · `500` `#66686E` · `600` `#4A4C52` · `800` `#18191D` · `850` `#141518` · `900` `#111214` · `950` `#0F1012` · `980` `#0C0D0F`.

### Crimson ramp

`400` `#FF5A6A` · `500` `#E51932` · `600` `#CE1126` · `700` `#B80D22` · `800` `#9E0B1C`.

### Operational signal colors

| Tone | Light | Dark |
|---|---|---|
| ok | `#166534` | `#4ADE80` |
| warn | `#9A5800` | `#F5B942` |
| alert | `#CE1126` | `#FF5A6A` |
| info | `#1E3A5F` | `#7DD3FC` |

Operational accents must always be paired with an explicit text label and the `22°` bar — color alone is not a status signal.

## 3. Geometry DNA — 22° Split-A

- Split angle: `-22deg` (signature skew on highlights, kicker bars, nav underlines).
- Slash angle: `-68deg` (structural slash symbol).
- Radius: `0px` everywhere (strict editorial hardware, no rounded corners).
- Border widths: hairline `1px`, structural `2px`, horizon `4px`.
- Shadow: press `2px 2px 0 currentColor`, press-md `4px 4px 0 #111214`, press-merah `4px 4px 0 #CE1126`, press-light `4px 4px 0 #FFFFFF`.

## 4. Typography DNA

| Role | Family |
|---|---|
| display | `var(--font-barlow), 'Barlow Condensed', 'Arial Narrow', sans-serif` |
| sans | `var(--font-ibm-sans), 'IBM Plex Sans', Arial, sans-serif` |
| mono | `var(--font-ibm-mono), 'IBM Plex Mono', monospace` |

Scale: micro `10px`, caption `11px`, label `12px`, body-sm `14px`, body `16px`, lead `19px`, h3 `26px`, h2 `42px`, h1 `64px`, hero `clamp(54px, 7.6vw, 112px)`.

Line heights: display `0.92`, heading `1.02`, snug `1.35`, body `1.62`, mono `1.45`.

Spacing ramp: `0`, `4`, `8`, `12`, `16`, `20`, `24`, `32`, `40`, `48`, `64`, `80`, `96` px.

Touch minimum `44px`, header height `76px`, content max `1360px`, measure max `64ch`.

## 5. Skin registration

AVATAR is registered as a built-in skin and DNA preset in `mw-design`:

- Skin id: `avatar-tactile` (canonical `data-skin` value).
- Skin contract: SkinSpec v2 (layer order `primitive → semantic → mode → density → skin → dna`).
- DNA preset id: `avatar-tactile-bench` (canonical `data-dna` value).
- Modes: `light`, `dark`. Densities: `comfortable`, `compact`.
- Default mode `light`, default density `comfortable`.
- The skin extends the existing 9 built-in skins as the 10th built-in; it does not replace `doodlebook` or any other skin.
- Declaration style: `--mw-*` custom properties only. No raw hex outside the primitive layer, no executable CSS/JS in the registry.

## 6. Component primitives (semantic mapping)

The identity's semantic components are expressed as `@moonwitness/ui` primitives, not as bespoke duplicated components:

| AVATAR primitive | Canonical mw-design equivalent | Notes |
|---|---|---|
| `AvatarSectionKicker` | `PageHeader` / `SectionRibbon` composition | Kicker text + right metadata, `mono` face, hairline divider. |
| `AvatarStatusLabel` | `StatusPill` | `neutral / ok / warn / alert / info / accent` tones map 1:1. |
| `AvatarMetricCell` | `MetricTile` | Label, value, note, tone. |
| `AvatarEmptyState` | `EmptyState` | Kicker, title, description, optional action. |
| `AvatarButton` | `Button` | tones: dark, merah (primary), ghost. Loading spinner uses `Spinner`. |
| `AvatarMarkGlyph` | `BrandMark` (`@moonwitness/ui/components/brand-mark`) with `avatar-split-a` variant | Single source of truth for the 22° Split-A emblem. |
| `SplitSlashGlyph` | `Doodle` / CSS `::before` skew | 22°/68° slash motif. |

## 7. Asset registration

The AVATAR emblem is registered in `@moonwitness/assets` under `brand/avatar/` as `kind: "symbol"` manifest entries (provenance: AVATAR brand system, ISC-compatible). Consumers render it through the `AvatarSplitAMark` / `BrandMark` component in `@moonwitness/ui/components/brand-mark` or import the SVG through `@moonwitness/assets/brand/avatar/*` — never by copying a second editable source into a consumer app.

## 8. Consumer contract

```tsx
import '@moonwitness/ui/styles/tokens.css';
import '@moonwitness/ui/components.css';
import { ThemeProvider, createSkinInitScriptSsr } from '@moonwitness/ui/themes';
import { Button } from '@moonwitness/ui/components/button';
import { StatusPill } from '@moonwitness/ui/components/status-pill';

// SSR: inline createSkinInitScriptSsr() in <head> to prevent theme flash.
// Set data-skin="avatar-tactile" data-dna="avatar-tactile-bench" on the root.
```

CSS-first consumers that do not use React can import `@moonwitness/design-tokens/css` and apply the same `--mw-*` variables with the `avatar-tactile` skin selectors.

## 9. Non-goals

- Do not duplicate the 22° Split-A emblem as inline SVG in consumer apps.
- Do not hardcode `#CE1126`, `#E51932`, `#E6E2D8`, `#ECE8DF`, or `#111214` in component TSX/CSS outside the primitive token layer.
- Do not treat AVATAR as a competing design system. It is a skin/DNA preset of `mw-design`.
- Do not publish new DNA/skin npm packages until `skin-spec`, `component-dna`, `dna-runtime`, and `cli` pass the publishability gate. Use the built-in exports from `@moonwitness/ui/themes` in the meantime.
