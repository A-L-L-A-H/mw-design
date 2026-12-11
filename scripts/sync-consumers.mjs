#!/usr/bin/env node
/** 
 * Sync @moonwitness/* versions across ecosystem consumer repos.
 * Reads consumers.json for the list of consumer repos and packages to sync.
 * 
 * Usage:
 *   node scripts/sync-consumers.mjs --check
 *   node scripts/sync-consumers.mjs --write
 *   node scripts/sync-consumers.mjs --check --consumer mw-web --consumer mw-mylove
 *   node scripts/sync-consumers.mjs --write --package @moonwitness/ui --version 15.1.1
 *   node scripts/sync-consumers.mjs --remote --check
 *
 * --remote reads consumer manifests from GitHub instead of sibling checkouts, so
 * the drift radar can run in CI where only this repository is present.
 */

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_ROOT = dirname(SCRIPT_ROOT);
const CONSUMERS_FILE = join(SCRIPT_ROOT, "scripts", "consumers.json");
const GITHUB_API = "https://api.github.com";
const GITHUB_RAW = "https://raw.githubusercontent.com";
const REMOTE_DEFAULTS = { org: "A-L-L-A-H", branch: "dev" };

function loadConsumerConfig() {
  if (!existsSync(CONSUMERS_FILE)) {
    return {
      consumers: ["mw-mylove", "mw-web"],
      packages: ["@moonwitness/ui", "@moonwitness/assets", "@moonwitness/design-tokens"],
      remote: REMOTE_DEFAULTS,
    };
  }
  const parsed = JSON.parse(readFileSync(CONSUMERS_FILE, "utf8"));
  return {
    consumers: parsed.consumers || ["mw-mylove", "mw-web"],
    packages: parsed.packages || ["@moonwitness/ui", "@moonwitness/assets", "@moonwitness/design-tokens"],
    remote: { ...REMOTE_DEFAULTS, ...(parsed.remote || {}) },
  };
}

const DEFAULT_CONFIG = loadConsumerConfig();
const DEFAULT_PACKAGES = DEFAULT_CONFIG.packages;
const DEFAULT_CONSUMERS = DEFAULT_CONFIG.consumers;
const DEPENDENCY_FIELDS = ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"];
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const RANGE_PREFIX = /^\s*([~^]?)\s*v?/;

function selfTest() {
  assert.equal(satisfiesRange("15.1.1", "15.1.1"), true);
  assert.equal(satisfiesRange("^15.1.1", "15.1.1"), true);
  assert.equal(satisfiesRange("^15.0.0", "15.1.1"), true);
  assert.equal(satisfiesRange("~15.1.0", "15.1.3"), true);
  assert.equal(satisfiesRange("15.1.1", "15.2.0"), false);
  assert.equal(satisfiesRange("14.0.0", "15.1.1"), false);
  assert.equal(satisfiesRange("~15.0.0", "15.1.1"), false);
  assert.equal(satisfiesRange("*", "15.1.1"), true);
  assert.equal(satisfiesRange(">=15.0.0 <16.0.0", "15.1.1"), true);
  assert.equal(satisfiesRange(">=15.0.0 <15.1.0", "15.1.1"), false);
  assert.equal(satisfiesRange("^15.0.0 || ^16.0.0", "16.2.0"), true);
  assert.equal(satisfiesRange("^15.0.0 || ^16.0.0", "17.0.0"), false);
  assert.equal(rangePrefix("^15.1.1"), "^");
  assert.equal(rangePrefix("15.1.1"), "");
  assert.equal(parseManifestText("\ufeff{\"a\":1}", "fixture").a, 1);
  assert.throws(() => parseManifestText("not json", "fixture"));
  assert.equal(typeof DEFAULT_CONFIG.remote.org, "string");
  console.log("self-test: ok");
}

function usage() {
  process.stdout.write(`Usage: node scripts/sync-consumers.mjs [options]\n\nOptions:\n  --check                report drift only; do not edit files\n  --write                edit manifests and refresh lockfiles (default)\n  --consumer <name>      consumer repo name; repeatable (default: ${DEFAULT_CONSUMERS.join(", ")})\n  --package <name>       npm package to sync; repeatable\n  --version <x.y.z>      pin all selected packages to this version\n  --registry <url>       npm registry base URL\n  --root <path>          parent directory containing consumer repos\n  --registry-only        compare local workspace packages against npm (CI-safe)\n  --remote               read consumer manifests from GitHub instead of siblings\n  --branch <name>        git ref for --remote (default: ${DEFAULT_CONFIG.remote.branch})\n  --self-test            run assertions and exit
  --help                 show this help\n`);
}

function parseArgs(argv) {
  const options = {
    mode: "write",
    consumers: [],
    packages: [],
    version: null,
    registry: "https://registry.npmjs.org",
    root: DEFAULT_ROOT,
    registryOnly: false,
    remote: false,
    remoteConfig: { ...DEFAULT_CONFIG.remote },
    help: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--registry-only") {
      options.registryOnly = true;
    } else if (arg === "--remote") {
      options.remote = true;
    } else if (arg === "--check") {
      options.mode = "check";
    } else if (arg === "--write") {
      options.mode = "write";
    } else if (arg === "--consumer") {
      const value = argv[index + 1];
      if (!value || value.startsWith("--")) throw new Error("--consumer requires a value");
      index += 1;
      options.consumers.push(value);
    } else if (arg === "--package") {
      const value = argv[index + 1];
      if (!value || value.startsWith("--")) throw new Error("--package requires a value");
      index += 1;
      options.packages.push(value);
    } else if (arg === "--version") {
      const value = argv[index + 1];
      if (!value || value.startsWith("--")) throw new Error("--version requires a value");
      index += 1;
      if (!SEMVER.test(value)) throw new Error(`Invalid --version: ${value}`);
      options.version = value;
    } else if (arg === "--registry") {
      const value = argv[index + 1];
      if (!value || value.startsWith("--")) throw new Error("--registry requires a value");
      index += 1;
      options.registry = value;
    } else if (arg === "--root") {
      const value = argv[index + 1];
      if (!value || value.startsWith("--")) throw new Error("--root requires a value");
      index += 1;
      options.root = resolve(value);
    } else if (arg === "--branch") {
      const value = argv[index + 1];
      if (!value || value.startsWith("--")) throw new Error("--branch requires a value");
      index += 1;
      options.remoteConfig.branch = value;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  if (options.help) {
    usage();
    process.exit(0);
  }
  if (options.consumers.length === 0) options.consumers = [...DEFAULT_CONSUMERS];
  if (options.packages.length === 0) options.packages = [...DEFAULT_PACKAGES];
  for (const name of options.packages) {
    if (!name.startsWith("@moonwitness/")) throw new Error(`Not a @moonwitness package: ${name}`);
  }
  return options;
}

async function fetchLatestVersion(name, registry) {
  const url = `${registry.replace(/\/$/, "")}/${name.replace("/", "%2f")}/latest`;
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`npm lookup failed for ${name}: status ${res.status}`);
  const payload = await res.json();
  if (!SEMVER.test(payload.version ?? "")) {
    throw new Error(`npm returned no semver for ${name}: ${payload.version}`);
  }
  return payload.version;
}

async function githubText(url, accept) {
  const headers = { accept, "user-agent": "mw-design-sync-consumers" };
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${url} -> ${res.status} ${res.statusText}`);
  return res.text();
}

function parseManifestText(text, label) {
  const clean = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  try {
    return JSON.parse(clean);
  } catch (error) {
    throw new Error(`${label}: invalid JSON (${error.message})`);
  }
}

async function fetchRemoteManifests(repo, remote) {
  const treeUrl = `${GITHUB_API}/repos/${remote.org}/${repo}/git/trees/${remote.branch}?recursive=1`;
  const tree = parseManifestText(await githubText(treeUrl, "application/vnd.github+json"), treeUrl);
  const paths = (tree.tree || [])
    .map((entry) => entry.path)
    .filter((path) => /(^|\/)package\.json$/.test(path))
    .filter((path) => !/(^|\/)(node_modules|\.next|dist|build|coverage|\.turbo)\//.test(path));
  const manifests = [];
  for (const path of paths) {
    const rawUrl = `${GITHUB_RAW}/${remote.org}/${repo}/${remote.branch}/${path}`;
    manifests.push({ path, parsed: parseManifestText(await githubText(rawUrl, "text/plain"), rawUrl) });
  }
  return manifests;
}

function declaredTargets(manifests, packages) {
  const targets = [];
  for (const manifest of manifests) {
    for (const field of DEPENDENCY_FIELDS) {
      const dependencies = manifest.parsed[field];
      if (!dependencies || typeof dependencies !== "object") continue;
      for (const name of packages) {
        if (!(name in dependencies)) continue;
        targets.push({ path: manifest.path, field, name, current: String(dependencies[name]) });
      }
    }
  }
  return targets;
}

function parseVersion(value) {
  const match = String(value).trim().match(/^v?(\d+)\.(\d+)\.(\d+)/);
  return match
    ? [Number(match[1]), Number(match[2]), Number(match[3])]
    : null;
}

function compareVersions(left, right) {
  for (let index = 0; index < 3; index += 1) {
    if (left[index] !== right[index]) return left[index] < right[index] ? -1 : 1;
  }
  return 0;
}

function satisfiesComparator(spec, version) {
  if (spec === "*" || spec === "x") return true;
  const match = spec.match(/^(\^|~|>=|<=|>|<)?\s*v?(\d+)\.(\d+)\.(\d+)/);
  if (!match) return false;
  const [, operator = "", major, minor, patch] = match;
  const target = [Number(major), Number(minor), Number(patch)];
  const order = compareVersions(version, target);
  if (operator === "^") return version[0] === target[0] && order >= 0;
  if (operator === "~") {
    return version[0] === target[0] && version[1] === target[1] && order >= 0;
  }
  if (operator === ">=") return order >= 0;
  if (operator === "<=") return order <= 0;
  if (operator === ">") return order > 0;
  if (operator === "<") return order < 0;
  return order === 0;
}

// Supports exact, caret, tilde, comparator ranges (`>=1.0.0 <2.0.0`), `*`,
// and `||` unions. Prerelease ordering is intentionally not modeled.
function satisfiesRange(spec, latest) {
  const version = parseVersion(latest);
  if (!version) return false;
  return String(spec)
    .split("||")
    .some((group) =>
      group
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .every((part) => satisfiesComparator(part, version)),
    );
}

function manifestPaths(repoRoot) {
  const paths = [join(repoRoot, "package.json")].filter((path) => existsSync(path));
  for (const area of ["apps", "packages", "web", "frontend"]) {
    const areaRoot = join(repoRoot, area);
    if (!existsSync(areaRoot)) continue;
    const areaManifest = join(areaRoot, "package.json");
    if (existsSync(areaManifest)) paths.push(areaManifest);
    for (const entry of readdirSync(areaRoot, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const nested = join(areaRoot, entry.name, "package.json");
      if (existsSync(nested)) paths.push(nested);
      try {
        for (const sub of readdirSync(join(areaRoot, entry.name), { withFileTypes: true })) {
          if (!sub.isDirectory()) continue;
          const subPackage = join(areaRoot, entry.name, sub.name, "package.json");
          if (existsSync(subPackage)) paths.push(subPackage);
        }
      } catch (e) {
        // ignore read errors
      }
    }
  }
  return paths;
}

function rangePrefix(value) {
  const match = String(value).match(RANGE_PREFIX);
  return match ? match[1] : "";
}

function loadManifest(path) {
  const raw = readFileSync(path, "utf8");
  return { raw, parsed: JSON.parse(raw) };
}

function collectTargets(repoRoot, packages) {
  const targets = [];
  for (const path of manifestPaths(repoRoot)) {
    const manifest = loadManifest(path);
    for (const field of DEPENDENCY_FIELDS) {
      const dependencies = manifest.parsed[field];
      if (!dependencies || typeof dependencies !== "object") continue;
      for (const name of packages) {
        if (!(name in dependencies)) continue;
        targets.push({ path, field, name, current: String(dependencies[name]) });
      }
    }
  }
  return targets;
}

function rewriteManifest(target, version) {
  const { raw, parsed } = loadManifest(target.path);
  const current = String(parsed[target.field][target.name]);
  const prefix = rangePrefix(current);
  const needle = `"${target.name}": "${current}"`;
  const replacement = `"${target.name}": "${prefix}${version}"`;
  // shortcut: plain string replace, so the spec must appear exactly once; a
  // duplicate across sections throws instead of guessing which one to rewrite.
  const occurrences = raw.split(needle).length - 1;
  if (occurrences !== 1) {
    throw new Error(`Expected one occurrence of ${needle} in ${target.path}, found ${occurrences}`);
  }
  writeFileSync(target.path, raw.replace(needle, replacement));
  return `${prefix}${version}`;
}

function runInstall(repoRoot) {
  const result = spawnSync("bun", ["install", "--lockfile-only"], {
    cwd: repoRoot,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  const error = result.error ? result.error.message : result.stderr?.trim();
  if (result.status !== 0) {
    throw new Error(`bun install --lockfile-only failed in ${repoRoot}: ${error || `exit ${result.status}`}`);
  }
  return (result.stdout || "").trim();
}

async function main(argv) {
  if (argv.includes("--self-test")) {
    selfTest();
    return;
  }
  let options;
  try {
    options = parseArgs(argv);
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
    return;
  }

  if (options.help) {
    usage();
    return;
  }

  let versions;
  try {
    versions = new Map();
    for (const name of options.packages) {
      versions.set(name, options.version ?? (await fetchLatestVersion(name, options.registry)));
    }
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
    return;
  }

  // Registry-only mode: no sibling checkouts required (CI-safe). Compares the
  // local packages/*/package.json version against the published dist-tag.
  if (options.registryOnly) {
    const local = new Map();
    const packagesRoot = join(SCRIPT_ROOT, "packages");
    if (existsSync(packagesRoot)) {
      for (const entry of readdirSync(packagesRoot, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const manifest = join(packagesRoot, entry.name, "package.json");
        if (!existsSync(manifest)) continue;
        const parsed = JSON.parse(readFileSync(manifest, "utf8"));
        if (parsed?.name && parsed?.version) local.set(parsed.name, parsed.version);
      }
    }
    let drift = 0;
    for (const name of options.packages) {
      const localVersion = local.get(name);
      if (!localVersion) {
        process.stdout.write(`${name}: not a local workspace package (skipped)\n`);
        continue;
      }
      let published;
      try {
        published = await fetchLatestVersion(name, options.registry);
      } catch (error) {
        process.stderr.write(`[registry-only] ${error.message}\n`);
        process.exitCode = 2;
        return;
      }
      if (published === localVersion) {
        process.stdout.write(`${name}: ${localVersion} (published, in sync)\n`);
      } else {
        drift += 1;
        process.stdout.write(`${name}: local ${localVersion} != published ${published} (drift)\n`);
      }
    }
    process.stdout.write(`\nRegistry check: ${drift} drift, ${options.packages.length - drift} in sync.\n`);
    if (drift > 0) process.exitCode = 1;
    return;
  }

  // Remote mode: read consumer manifests straight from GitHub so the radar runs
  // without sibling checkouts. Read-only by design; use --write locally instead.
  if (options.remote) {
    let drift = 0;
    let current = 0;
    let errors = 0;
    for (const consumer of options.consumers) {
      let manifests;
      try {
        manifests = await fetchRemoteManifests(consumer, options.remoteConfig);
      } catch (error) {
        process.stderr.write(`[remote] ${consumer}: ${error.message}\n`);
        errors += 1;
        continue;
      }
      const targets = declaredTargets(manifests, options.packages);
      if (targets.length === 0) {
        process.stdout.write(`${consumer}: no matching @moonwitness dependency found\n`);
        continue;
      }
      for (const target of targets) {
        const version = versions.get(target.name);
        if (satisfiesRange(target.current, version)) {
          current += 1;
          process.stdout.write(`${consumer}  ${target.path}  ${target.name}  ${target.current} (current)\n`);
          continue;
        }
        drift += 1;
        process.stdout.write(`${consumer}  ${target.path}  ${target.name}  ${target.current} -> ${version} (update)\n`);
      }
    }
    process.stdout.write(`\nRemote check: ${drift} drift, ${current} in sync, ${errors} error(s).\n`);
    if (errors > 0) process.exitCode = 2;
    else if (drift > 0) process.exitCode = 1;
    return;
  }

  let changes = 0;
  let current = 0;
  const changedRepos = new Set();
  for (const consumer of options.consumers) {
    const repoRoot = join(options.root, consumer);
    if (!existsSync(repoRoot)) {
      process.stderr.write(`Consumer repo not found: ${repoRoot}\n`);
      process.exitCode = 1;
      continue;
    }
    let targets;
    try {
      targets = collectTargets(repoRoot, options.packages);
    } catch (error) {
      process.stderr.write(`${error.message}\n`);
      process.exitCode = 1;
      continue;
    }
    if (targets.length === 0) {
      process.stdout.write(`${consumer}: no matching @moonwitness dependency found\n`);
      continue;
    }
    for (const target of targets) {
      const version = versions.get(target.name);
      if (target.current.replace(/^\s*[~^]?\s*v?/, "") === version) {
        current += 1;
        process.stdout.write(`${consumer}  ${target.path.replace(`${repoRoot}/`, "")}  ${target.name}  ${target.current} (current)\n`);
        continue;
      }
      changes += 1;
      if (options.mode === "check") {
        process.stdout.write(`${consumer}  ${target.path.replace(`${repoRoot}/`, "")}  ${target.name}  ${target.current} -> ${version} (update)\n`);
        continue;
      }
      try {
        const updated = rewriteManifest(target, version);
        changedRepos.add(repoRoot);
        process.stdout.write(`${consumer}  ${target.path.replace(`${repoRoot}/`, "")}  ${target.name}  ${target.current} -> ${updated} (written)\n`);
      } catch (error) {
        process.stderr.write(`${error.message}\n`);
        process.exitCode = 1;
      }
    }
  }

  if (options.mode === "check") {
    process.stdout.write(`\nSync check: ${changes} package${changes === 1 ? "" : "s"} need update, ${current} already current.\n`);
    if (changes > 0) process.exitCode = 1;
    return;
  }

  for (const repoRoot of changedRepos) {
    try {
      const output = runInstall(repoRoot);
      process.stdout.write(`\n${repoRoot}: lockfile refreshed${output ? `\n${output}` : ""}\n`);
    } catch (error) {
      process.stderr.write(`${error.message}\n`);
      process.exitCode = 1;
    }
  }
  process.stdout.write(`\nSync write: ${changes} manifest entr${changes === 1 ? "y" : "ies"} updated.\n`);
}

main(process.argv.slice(2));
