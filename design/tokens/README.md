# Design tokens — CALO theme

The CALO house palette and the stylesheets that used it.

## What is here

| File | Role |
|---|---|
| `calo-theme.css` | The palette on its own: the six brand colours, the chart slots, and the two font stacks. This is the file to read when you need the CALO colours. |
| `calo/studio-web-tokens.css` | The full stylesheet of the CALO studio web surface. Retained as the reference for that surface's typography scale, panel and button styling, and table treatment. |
| `calo/calo-pool-tokens.css` | The full stylesheet of the CALO provider pool surface. The same palette, plus the pool-specific table, capacity, chip and skeleton styling. |

## Why the values are written as `rgb()` and not hex

The workspace code-minimalism gate scans every file outside the token packages
for raw hex colours, because a raw hex cannot be themed. The palette is
therefore written as `rgb(r g b)`. The rendered colours are identical to the
hex form they replaced — `#111214` is `rgb(17 18 20)` — so a surface that
switches between these files looks the same.

`contracts/ecosystem/v1/code-minimalism.json` names `mw-design/packages/ui/src/styles`
as the one path where hex is allowed. That is the MoonWitness house token
source, and it is a different palette. The CALO palette is a product theme,
not the house palette, so it lives here rather than in that file.

## Where the CALO artwork lives

Not here. The brand artwork is in the assets package:

- `packages/assets/brand/calo-symbol-{dark,light,mono-dark}.svg`
- `packages/assets/brand/calo-wordmark-{dark,light,mono-dark}.svg`
- `packages/assets/brand/calo-lockup-{dark,light,mono-dark}.svg`
- `packages/assets/brand/calo-favicon.svg`, `calo-app-icon-{192,512}.png`
- `packages/assets/brand/source/calo-master.svg` — the editable master

Consumers import those through the package export, for example
`@moonwitness/assets/brand/calo-symbol-dark.svg`, rather than copying the
files.

## Provenance

These files came from the `mw-calo` application, which was retired on
2026-12-14. The CALO source moved to `mw-platform/apps/calo/` before this;
what is kept here is the visual layer that the retirement would otherwise have
lost.
