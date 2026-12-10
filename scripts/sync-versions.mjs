#!/usr/bin/env node
/**
 * Keeps every manifest in the release train on one version.
 *
 * The release source of truth is the semver tag: release.yml derives the next
 * version from conventional commits and stamps it at publish time. Before this
 * script the stamped version lived only inside the runner, so the committed
 * manifests drifted to 1.0.0-rc.1 / 1.0.0 / 1.0.0-rc.2 while npm served
 * 15.1.1 for all three packages.
 *
 *   node scripts/sync-versions.mjs --check                 # fail when the train disagrees
 *   node scripts/sync-versions.mjs --check --version 15.1.1 # ...and must equal this version
 *   node scripts/sync-versions.mjs --from-tag              # rewrite the train to the latest v-tag
 *   node scripts/sync-versions.mjs --set 15.2.0            # rewrite the train to an explicit version
 *
 * Internal workspace tooling (cli, mcp, skin-*, ...) is not published with the
 * design system, so it is reported and never enforced.
 */

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const ROOT = process.argv.includes("--root")
  ? process.argv[process.argv.indexOf("--root") + 1]
  : ".";

/** Manifests published or shipped as part of one design-system release. */
const RELEASE_TRAIN = [
  "package.json", // mirror of the tag, read by next-version.mjs --check
  "apps/ui-catalog/package.json",
  "packages/tokens/package.json",
  "packages/ui/package.json",
  "packages/assets/package.json",
];

/** Legacy configs that still carry pre-15 version numbers. Inert, but noisy. */
const LEGACY_VERSION_FILES = [
  ".release-please-manifest.json",
  ".release-please-manifest-multi.json",
];

const SEMVER =
  /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

export function isValidVersion(value) {
  return typeof value === "string" && SEMVER.test(value.trim());
}

export function readVersion(path) {
  const pkg = JSON.parse(readFileSync(join(ROOT, path), "utf8"));
  return { name: pkg.name, version: pkg.version };
}

/**
 * Rewrites only the top-level "version" string, so formatting and key order of
 * the manifest survive untouched.
 */
export function writeVersion(path, version) {
  const full = join(ROOT, path);
  const raw = readFileSync(full, "utf8");
  const current = JSON.parse(raw).version;
  const pattern = new RegExp(`("version"\\s*:\\s*")${escapeRegExp(current)}(")`);
  if (!pattern.test(raw)) throw new Error(`No top-level version to replace in ${path}`);
  writeFileSync(full, raw.replace(pattern, `$1${version}$2`));
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Internal workspaces: everything under packages/ that is not in the train. */
export function internalPackages() {
  return readdirSync(join(ROOT, "packages"))
    .map((name) => `packages/${name}/package.json`)
    .filter((path) => !RELEASE_TRAIN.includes(path))
    .filter((path) => {
      try {
        readVersion(path);
        return true;
      } catch {
        return false;
      }
    });
}

/**
 * @returns {{file: string, name: string, version: string}[]}
 */
export function collect(paths) {
  return paths.map((file) => ({ file, ...readVersion(file) }));
}

/**
 * @param {{file: string, name: string, version: string}[]} entries
 * @param {string} [expected] version the whole train must equal
 * @returns {{ok: boolean, target: string, drift: string[]}}
 */
export function evaluate(entries, expected) {
  const versions = [...new Set(entries.map((entry) => entry.version))];
  const target = expected ?? versions[0];
  const drift = entries
    .filter((entry) => entry.version !== target)
    .map((entry) => `${entry.file} declares ${entry.version}`);
  return { ok: drift.length === 0, target, drift };
}

function latestTag() {
  const result = spawnSync("git", ["tag", "--list", "v*", "--sort=-v:refname"], {
    encoding: "utf8",
  });
  if (result.status !== 0) throw new Error(`git tag failed: ${result.stderr}`);
  const tag = result.stdout.split("\n").map((line) => line.trim()).find(Boolean);
  if (!tag) throw new Error("No semver tag found; pass --set <version>");
  return tag.replace(/^v/, "");
}

function print(entries, expected) {
  const { ok, target, drift } = evaluate(entries, expected);
  for (const entry of entries) {
    const mark = entry.version === target ? "ok  " : "DRIFT";
    process.stdout.write(`${mark} ${entry.file.padEnd(32)} ${entry.version} (${entry.name})\n`);
  }
  for (const path of LEGACY_VERSION_FILES) {
    try {
      const { version } = readVersion(path);
      // These are pin maps, not manifests: they carry no top-level "version".
      const detail = version ? version : "pinned map";
      if (version !== target) {
        process.stdout.write(`warn ${path.padEnd(32)} ${detail} (legacy, not a version source; delete)\n`);
      }
    } catch {
      /* absent is fine */
    }
  }
  return { ok, target, drift };
}

function main(argv) {
  const flag = (name) => {
    const index = argv.indexOf(`--${name}`);
    return index === -1 ? null : argv[index + 1] ?? "";
  };
  const wantCheck = argv.includes("--check");
  const wantFromTag = argv.includes("--from-tag");
  const wanted = argv.includes("--set") ? flag("set") : null;
  const expected = flag("version");

  let version = wanted;
  if (wantFromTag && !version) version = latestTag();
  if (expected && !isValidVersion(expected)) {
    process.stderr.write(`Invalid version: ${expected}\n`);
    process.exitCode = 1;
    return;
  }

  const train = collect(RELEASE_TRAIN);

  if (version) {
    if (!isValidVersion(version)) {
      process.stderr.write(`Invalid version: ${version}\n`);
      process.exitCode = 1;
      return;
    }
    for (const entry of train) {
      if (entry.version !== version) writeVersion(entry.file, version);
    }
    const updated = collect(RELEASE_TRAIN);
    const result = print(updated, version);
    process.stdout.write(`\nrelease train set to ${version} (${train.length} manifests)\n`);
    process.exitCode = result.ok ? 0 : 1;
    return;
  }

  const result = print(train, expected ?? undefined);
  const internal = collect(internalPackages());
  if (internal.length > 0) {
    process.stdout.write(
      `\ninternal (not enforced): ${internal.map((entry) => `${entry.name}@${entry.version}`).join(", ")}\n`,
    );
  }

  if (!result.ok) {
    process.stderr.write(
      `\nRelease train drift: ${result.drift.join("; ")}. Expected ${result.target}.\n` +
        `Fix with: node scripts/sync-versions.mjs --from-tag\n`,
    );
    process.exitCode = 1;
    return;
  }
  if (wantCheck) {
    process.stdout.write(`\nrelease train consistent at ${result.target}\n`);
  }
}

if (process.argv[1] && process.argv[1].endsWith("sync-versions.mjs")) {
  main(process.argv.slice(2));
}
