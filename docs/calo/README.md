# CALO product documents

The CALO product documents, kept here because the application they describe
was retired.

## Files

| File | Role |
|---|---|
| `BRAND_MANIFESTO.md` | The canonical CALO brand manifesto: the name, the voice, the palette rules and the identity. This is the copy that `mw-platform/apps/calo/BRAND_MANIFESTO.md` points at. |
| `HEALTHCHECKS.md` | The runbook for the CALO health endpoints: what each one checks, what each failure means, and what to do about it. |
| `USER_GUIDE.md` | The product walkthrough and the known limitations. |

## Why they are here

`mw-calo` was the CALO application repository. Its source moved to
`mw-platform/apps/calo/` in the weeks before, but the documents stayed behind
in `mw-calo/docs/`. When that repository was retired on 2026-12-14, the
documents would have gone with it — and `mw-platform/apps/calo/BRAND_MANIFESTO.md`
was a pointer to the file inside it, so the pointer would have 404'd.

`mw-design` is where the CALO brand already lives: the artwork under
`packages/assets/brand/calo-*` and the palette under `design/tokens/calo-theme.css`.
The manifesto belongs next to them.

## What was not copied

`CALO_SAAS_SPEC.md`, `COPY.md` and `docs/calo-visual.html` are byte-identical
in `mw-platform/apps/calo/`, so they were left there. `docs/USER_GUIDE.md` exists
in both places: the copy here is the longer one, which documents the auth email
webhook (`CALO_AUTH_EMAIL_WEBHOOK_URL` / `CALO_AUTH_EMAIL_WEBHOOK_TOKEN`) and
the bearer-token usage endpoint. The shorter copy in `mw-platform` is the one
linked from that application's README.
