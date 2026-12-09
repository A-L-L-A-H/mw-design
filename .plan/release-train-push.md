# release-train-push

Commit dan push release train 15.1.1 ke `origin/dev`.

| Wave | Task | Status | Owner |
|---|---|---|---|
| W1 | T01 | todo | `apps/ui-catalog/package.json`, `packages/{assets,tokens,ui}` |
| W1 | T02 | todo | `.github/workflows`, `scripts`, `docs`, `tests`, `.plan`, manifest consumer |

Verifikasi: `git diff --quiet origin/dev HEAD` untuk setiap area, plus `git -C <consumer> diff --quiet origin/dev HEAD`.
