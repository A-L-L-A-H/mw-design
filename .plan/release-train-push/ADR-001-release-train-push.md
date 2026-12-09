# ADR-001 — Commit dan push release train 15.1.1

Status: accepted
Tanggal: 2026-12-09

## Konteks

Perubahan 15.1.1 (paket UI, ikon, gate CI, upgrade radar, normalisasi consumer) sudah lolos gate lokal tetapi belum di-commit dan belum di-push. Working tree mw-design berisi 52 entri dan enam repo consumer berisi perubahan manifest/lockfile, plus dirty files lain di luar scope.

## Keputusan

1. Tiga commit terpisah di mw-design mengikuti `oneLogicalChange`: paket UI, tooling/gate, lalu plan state.
2. Stage eksplisit per path, bukan `git add .`, supaya dirty files lain tidak ikut.
3. Repo consumer di-commit terpisah per repo dengan stage hanya `package.json` + lockfile yang berubah.
4. CI diverifikasi dari `gh run list`/`gh run view`, bukan dari asumsi gate lokal.
5. `.plan/` ikut di-commit karena `.gitignore` hanya mengecualikan state runtime (`.brain/`, `memory/`, `*.leases.local.json`).

## Konsekuensi

- Push hanya ke `dev`; promosi `dev -> main` tetap lewat PR.
- `sync-consumers.mjs --remote --check` baru bisa exit 0 setelah keenam repo consumer ter-push.
