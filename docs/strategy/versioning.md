# Versioning Strategy — mw-design

Status: implemented (2026-12-09)
Owner: design-team
Scope: release train `mw-design`, `@moonwitness/ui`, `@moonwitness/design-tokens`, `@moonwitness/assets`, `@moonwitness/ui-catalog`.

## Source of truth

There is exactly **one active version source: the latest `v*` git tag**. `release.yml` derives the next version from conventional commits via `.github/scripts/next-version.mjs`; the tag is created on `main` and npm packages are stamped to that exact version at publish time. `package.json` is a mirror of the tag, not a version source.

`release-please-*` and `.changeset/` files are inert historical leftovers: release PRs opened with `GITHUB_TOKEN` never run CI, so they can never satisfy required checks. Never treat them as a version source; delete them in a separate cleanup change.

## Audit — version drift before the fix

| Manifest | Before | npm published | Delta |
|---|---|---|---|
| `package.json` (root) | `15.1.1` | n/a (private) | matches tag `v15.1.1` on remote |
| `packages/ui/package.json` | `1.0.0-rc.1` | `15.1.1` | prerelease vs stable, 15 majors behind |
| `packages/tokens/package.json` | `1.0.0` | `15.1.1` | 15 majors behind |
| `packages/assets/package.json` | `1.0.0-rc.2` | `15.1.1` | prerelease vs stable, 15 majors behind |
| `apps/ui-catalog/package.json` | `1.0.0-rc.1` | not published | prerelease vs stable |

Root cause: `release.yml` stamped the version with `npm pkg set` **only inside the runner** (`RELEASE_VERSION` from the promotion PR / commit derivation). Nothing wrote the version back to the repository. Every subsequent run then hit an unsatisfiable gate:

- `node .github/scripts/next-version.mjs --check` compares root `package.json` to the **latest local tag**.
- On `dev` the latest tag is `v15.1.0` while `package.json` says `15.1.1` → gate fails.
- On `main` after promotion the tag is `v15.1.1` while `package.json` says `15.1.0` → gate fails.

Evidence from `gh run view 48172195446 --repo A-L-L-A-H/mw-design --log-failed`:

```
check=failed
tag=v15.1.1
version=15.1.0
reason=Version drift: tag v15.1.1 declares 15.1.1, package.json declares 15.1.0
```

Evidence from local `node .github/scripts/next-version.mjs --check` (HEAD `1f33a05`, latest local tag `v15.1.0`):

```
check=failed
tag=v15.1.0
version=15.1.1
reason=Version drift: tag v15.1.0 declares 15.1.0, package.json declares 15.1.1
```

Result: release runs 48222470078 and 48223871721 were **cancelled** after the version fix, and npm 15.1.1 was published from a runner-local `npm pkg set` with no repository trace. CI could not reproduce the published artifact.

## Fix applied

### 1. `scripts/sync-versions.mjs` — check and align the release train

| Command | Behavior |
|---|---|
| `node scripts/sync-versions.mjs --check` | fail if any train manifest differs from the first/root version |
| `node scripts/sync-versions.mjs --check --version 15.1.1` | fail if any train manifest differs from the given version |
| `node scripts/sync-versions.mjs --from-tag` | rewrite all train manifests to the latest `v*` tag |
| `node scripts/sync-versions.mjs --set 15.2.0` | rewrite all train manifests to an explicit version |

Only the top-level `version` value is rewritten; formatting and key order are preserved. Internal workspaces (`cli`, `mcp`, `skin-*`, `component-dna`, `dna-runtime`, `figma-sync`) are printed as informational and intentionally **not** enforced: they are private, not published with the design system, and carry their own independent versions (`0.1.0`, `1.0.0`).

### 2. Diff — manifest versions after alignment

```
diff --git a/apps/ui-catalog/package.json b/apps/ui-catalog/package.json
-  "version": "1.0.0-rc.1",
+  "version": "15.1.1",

diff --git a/packages/tokens/package.json b/packages/tokens/package.json
-  "version": "1.0.0",
+  "version": "15.1.1",

diff --git a/packages/ui/package.json b/packages/ui/package.json
-  "version": "1.0.0-rc.1",
+  "version": "15.1.1",

diff --git a/packages/assets/package.json b/packages/assets/package.json
-  "version": "1.0.0-rc.2",
+  "version": "15.1.1",
```

`package.json` (root) was already `15.1.1`, unchanged.

### 3. Gates wired in

- `.github/workflows/ci.yml` → `verify` job: `node scripts/sync-versions.mjs --check` runs on every push/PR. This prevents a new drift from landing.
- `.github/workflows/release.yml` → `prepare-release` job: same check runs before tag resolution. This prevents a release from starting with a divergent train.
- `package.json` scripts: `verify:versions` (check) and `release:sync` (align to latest tag).

### 4. Remaining gap — bump is still runner-local

`release.yml` keeps the `npm pkg set "version=$RELEASE_VERSION"` step because publish must work from the checked-out `main` commit whose manifest still reflects the **previous** tag. The tag is created *after* the drift gate and *before* the npm publish job. Therefore the committed manifests will always be one tag behind at the moment the gate runs on `main`.

Immediate consequence: the new `sync-versions --check` gate on `main` will fail on the next release unless the manifests are pre-bumped in the same commit that is promoted. The durable fix is **not** to weaken the gate, but to move the bump into the promotion commit:

1. `promote.yml` computes `Release-Version: X.Y.Z` from `.github/scripts/next-version.mjs --dry-run --current "$tag" --range "$tag..HEAD"` before opening the PR.
2. The promotion PR includes `node scripts/sync-versions.mjs --set X.Y.Z` as a commit on `dev` before merge, so `main` arrives with the intended version already committed.
3. `release.yml` drops the `npm pkg set` step entirely; `prepare-release` verifies tag == train == runner manifest.
4. `npm publish` then publishes exactly what CI verified — no runner-only mutation.

Until step 1–4 are implemented, `release.yml` must use the publish-time stamp as the single mutation point and the `--check` gate must compare the train for **internal consistency only** (which `scripts/sync-versions.mjs --check` does by default, no `--version` argument). Do not add `--version` to that gate: it would reintroduce the deadlock.

## Versioning policy

- **Unified release train.** All published packages and the catalog bump together. A consumer pins one version across `@moonwitness/ui`, `@moonwitness/design-tokens`, `@moonwitness/assets`.
- **Stable tags only.** Tags are `vMAJOR.MINOR.PATCH` (`v15.1.1`). `parseTag` rejects prereleases; in-repo manifests must use stable semver too.
- **Conventional commits decide the bump.** `feat!` / `BREAKING CHANGE:` → major; `feat` → minor; `fix|perf|refactor|revert|security|deps|build` → patch; `docs|ci|test|style|chore` → no release.
- **No manual `npm version` inside workspaces.** It fails with `Cannot read properties of null (reading 'matches')` in Bun workspaces and writes before failing.
- **Prereleases are an exception, not the default.** If a prerelease is needed, publish under its own dist-tag (already done in `release.yml` via `--tag <prerelease-id>`) and never let it steal `latest`.

## Operating procedure

After a promotion to `main`, before release:

```bash
node scripts/sync-versions.mjs --from-tag
node scripts/sync-versions.mjs --check
bun run verify:versions
```

If bumping explicitly for a planned release:

```bash
node scripts/sync-versions.mjs --set 15.2.0
git diff -- package.json apps/ui-catalog/package.json packages/*/package.json
```

## Verification

| Check | Result |
|---|---|
| `node scripts/sync-versions.mjs --check` (before alignment) | exit 1, reported 4 drifted manifests |
| `node scripts/sync-versions.mjs --set 15.1.1` | exit 0, 5/5 manifests at `15.1.1` |
| `node scripts/sync-versions.mjs --check` (after alignment) | exit 0 |
| `git diff --stat` on train manifests | 4 files changed, 4 insertions, 4 deletions |

Not checked: end-to-end release run on GitHub Actions after the gate change (release workflow is cancelled in this environment). Not checked: full `bun run test` after the manifest edits (only version strings changed; `tests/release/next-version.test.mjs` operates on pure functions and does not read manifests).
