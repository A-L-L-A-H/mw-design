# mw-design — Design system packages and static catalog for MoonWitness interfaces.

**Repository:** [`A-L-L-A-H/mw-design`](https://github.com/A-L-L-A-H/mw-design) · **Stack:** TypeScript · Bun · React

## What it does

Contains `@moonwitness/ui`, `@moonwitness/assets`, `@moonwitness/design-tokens`, and the static `ui-catalog` application. `mw-design` is the only UI, visual asset, and design-token owner across the MoonWitness workspace; consumer repositories must import packages from `mw-design` rather than duplicating UI packages or hex tokens locally.

## Quick start

```bash
bun install
bun run build
```

## Verify

```bash
bun run test
bun run typecheck
```

## Configuration

- **Port:** 8080
- **Key configuration:** UI catalog container

```bash
docker build -t mw-design .
docker run -p 8080:8080 mw-design
```

## Deployment modes

| Mode | Authentication & data | Intended use |
| --- | --- | --- |
| Static demo (default) | Simulated auth and a seeded database in the browser's `localStorage`; demo accounts and the shared demo password are shown in the sign-in dialog. | Design reviews, internal demos, visual QA. |
| Hosted catalog (`server.ts`) | The same client-side demo auth, plus static hosting of `apps/ui-catalog/dist`, workspace assets, `/health`, and the optional `/api/ai/*` proxy. | Preview and staging deployments of the catalog. |
| Production integration (not included) | Must replace `EmpireStoreContext`/`empireDb` with a real backend and remove the demo presets. | Real users — requires real authentication, server-side storage, and secrets management. |

> Demo mode is not a security boundary: credentials are stored in plaintext in `localStorage`, the demo accounts are intentionally public, and no request leaves the browser for authentication.

## Consumer npm sync (`mw-mylove`, `mw-web`, `mw-corpus`, `mw-echo`, `mw-moonwitness`, `mw-web-avatar`)

`scripts/sync-consumers.mjs` menyamakan versi `@moonwitness/ui`, `@moonwitness/assets`, dan `@moonwitness/design-tokens` di semua repo consumer dengan versi `latest` yang terpublikasi di npm. Daftar consumer dibaca dari `scripts/consumers.json`; skrip hanya mengubah dependency yang sudah ada, rentang `^`/`~` dipertahankan.

```bash
# Satu command: update package.json consumer + refresh bun.lock
node scripts/sync-consumers.mjs --write

# Periksa drift tanpa menulis file (exit 1 bila ada yang outdated)
node scripts/sync-consumers.mjs --check

# Batasi consumer / paket / versi
node scripts/sync-consumers.mjs --write --consumer mw-web
node scripts/sync-consumers.mjs --write --package @moonwitness/ui
node scripts/sync-consumers.mjs --write --version 15.1.1
```

Defaultnya `--write`. `--root <path>` mengganti lokasi parent repo consumer; `--registry <url>` mengganti registry npm. Setelah `package.json` berubah, skrip menjalankan `bun install --lockfile-only` di repo consumer yang terdampak. Perubahan tidak di-commit oleh skrip.

## Notes

The catalog is served at `/`; workspace assets are served from `/brand/`, `/illustrations/`, `/animation/`, `/environments/`, `/materials/`, `/scenes/`, and `/sounds/`.
