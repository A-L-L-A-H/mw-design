#!/usr/bin/env node
/**
 * watch-npm.mjs — monitor @moonwitness/* dependencies in sibling consumer repos.
 * Default mode only reports newer npm dist-tags. --apply rewrites simple semver specs.
 */

import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DEP_SECTIONS = ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"];
const SKIP_DIRS = new Set([".git", "node_modules", ".next", "dist", "build", "coverage", ".turbo"]);
const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(SCRIPT_DIR, "..");

function arg(name) {
  const at = process.argv.indexOf(name);
  return at >= 0 ? process.argv[at + 1] : undefined;
}

function has(name) {
  return process.argv.includes(name);
}

function parseSemver(value) {
  const match = String(value).match(/(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?/);
  if (!match) return null;
  return { major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3]), pre: match[4] ?? "" };
}

function compareSemver(a, b) {
  const left = parseSemver(a);
  const right = parseSemver(b);
  if (!left || !right) return null;
  for (const key of ["major", "minor", "patch"]) {
    if (left[key] !== right[key]) return left[key] < right[key] ? -1 : 1;
  }
  if (left.pre === right.pre) return 0;
  if (!left.pre) return 1;
  if (!right.pre) return -1;
  const lparts = left.pre.split(".");
  const rparts = right.pre.split(".");
  for (let i = 0; i < Math.max(lparts.length, rparts.length); i += 1) {
    const l = lparts[i];
    const r = rparts[i];
    if (l === undefined) return -1;
    if (r === undefined) return 1;
    if (l === r) continue;
    const ln = /^\d+$/.test(l);
    const rn = /^\d+$/.test(r);
    if (ln && rn) return Number(l) < Number(r) ? -1 : 1;
    if (ln !== rn) return ln ? -1 : 1;
    return l < r ? -1 : 1;
  }
  return 0;
}

function baseVersion(spec) {
  return String(spec).match(/(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)/)?.[1] ?? null;
}

function specPrefix(spec) {
  return String(spec).match(/^[\^~><=\s]*/)?.[0] ?? "";
}

function isSimpleSpec(spec) {
  return /^(?:\^|~|>=|<=|>|<|=)?v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(String(spec).trim());
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function listPackageJsonFiles(root) {
  const found = [];
  function walk(dir, depth) {
    if (depth > 10) return;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (SKIP_DIRS.has(entry.name)) continue;
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full, depth + 1);
      else if (entry.name === "package.json") found.push(full);
    }
  }
  walk(root, 0);
  return found;
}

function collectDeps(file, errors) {
  let json;
  try {
    json = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    errors.push({ file, message: `JSON parse failed: ${error.message}` });
    return [];
  }
  const rows = [];
  for (const section of DEP_SECTIONS) {
    const deps = json[section];
    if (!deps || typeof deps !== "object") continue;
    for (const [name, spec] of Object.entries(deps)) {
      if (!name.startsWith("@moonwitness/") || typeof spec !== "string") continue;
      rows.push({ file, section, name, spec });
    }
  }
  return rows;
}

function applySpec(file, name, oldSpec, latest) {
  if (!isSimpleSpec(oldSpec)) return { applied: false, nextSpec: null, manual: true };
  const nextSpec = `${specPrefix(oldSpec)}${latest}`;
  const pattern = new RegExp(`("${escapeRegExp(name)}"\\s*:\\s*)"${escapeRegExp(oldSpec)}"`, "g");
  const before = readFileSync(file, "utf8");
  const after = before.replace(pattern, `$1"${nextSpec}"`);
  if (after === before) return { applied: false, nextSpec, manual: false };
  writeFileSync(file, after, "utf8");
  return { applied: true, nextSpec, manual: false };
}

function loadState(path) {
  if (!existsSync(path)) return {};
  try {
    const parsed = JSON.parse(readFileSync(path, "utf8"));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function saveState(path, state) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(state, null, 2)}\n`, "utf8");
}

function timeoutSignal() {
  return typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function"
    ? AbortSignal.timeout(10_000)
    : undefined;
}

async function latestVersion(name, cache) {
  if (cache.has(name)) return cache.get(name);
  const url = `https://registry.npmjs.org/${encodeURIComponent(name)}/latest`;
  const response = await fetch(url, { headers: { accept: "application/json" }, signal: timeoutSignal() });
  if (!response.ok) throw new Error(`npm ${response.status} ${response.statusText}`);
  const payload = await response.json();
  if (typeof payload?.version !== "string") throw new Error("npm response has no version");
  cache.set(name, payload.version);
  return payload.version;
}

async function postWebhook(url, payload) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
    signal: timeoutSignal(),
  });
  if (!response.ok) throw new Error(`webhook ${response.status} ${response.statusText}`);
}

function selfTest() {
  assert.equal(compareSemver("15.1.0", "15.1.1"), -1);
  assert.equal(compareSemver("1.2.3", "1.2.3"), 0);
  assert.equal(compareSemver("1.0.0-beta.2", "1.0.0-beta.10"), -1);
  assert.equal(compareSemver("^1.0.0", "1.0.1"), -1);
  assert.equal(specPrefix("^1.0.0"), "^");
  assert.equal(specPrefix("15.1.1"), "");
  assert.equal(isSimpleSpec(">=1.2.3"), true);
  assert.equal(isSimpleSpec("^1 || ^2"), false);
  assert.equal(SKIP_DIRS.has("node_modules"), true);
  console.log("self-test: ok");
}

async function main() {
  if (has("--self-test")) {
    selfTest();
    return;
  }
  if (has("--help")) {
    console.log(`Usage: node scripts/watch-npm.mjs [options]

Options:
  --root <path>        Ecosystem root; default: parent of mw-design
  --repos <csv>        Repo names or paths; default: mw-mylove,mw-web
  --apply              Rewrite package.json specs to latest npm dist-tag
  --webhook <url>      POST JSON report; env WATCH_NPM_WEBHOOK_URL also works
  --state <path>       Dedupe state; default: node_modules/.cache/watch-npm-state.json
  --json               Machine-readable report
  --self-test          Run built-in assertions

Exit codes: 0 no pending updates, 2 updates pending, 1 error`);
    return;
  }

  const root = resolve(arg("--root") ?? process.env.MW_ECOSYSTEM_ROOT ?? resolve(REPO_ROOT, ".."));
  const repos = (arg("--repos") ?? "mw-mylove,mw-web")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value) => (value.includes("/") || value.includes("\\") ? resolve(value) : join(root, value)));
  const statePath = resolve(arg("--state") ?? join(REPO_ROOT, "node_modules", ".cache", "watch-npm-state.json"));
  const webhook = arg("--webhook") ?? process.env.WATCH_NPM_WEBHOOK_URL;
  const apply = has("--apply");
  const asJson = has("--json");

  const errors = [];
  const updates = [];
  const cache = new Map();
  const state = loadState(statePath);

  for (const repo of repos) {
    if (!existsSync(repo)) {
      errors.push({ file: repo, message: "repo path does not exist" });
      continue;
    }
    const files = listPackageJsonFiles(repo);
    for (const file of files) {
      for (const dep of collectDeps(file, errors)) {
        const current = baseVersion(dep.spec);
        if (!current) continue;
        let latest;
        try {
          latest = await latestVersion(dep.name, cache);
        } catch (error) {
          errors.push({ file, package: dep.name, message: error.message });
          continue;
        }
        if (compareSemver(current, latest) !== -1) continue;
        const result = apply ? applySpec(file, dep.name, dep.spec, latest) : { applied: false, nextSpec: null, manual: false };
        updates.push({
          repo,
          file,
          package: dep.name,
          section: dep.section,
          declared: dep.spec,
          latest,
          nextSpec: result.nextSpec,
          applied: result.applied,
          manual: result.manual,
          notified: state[dep.name] !== latest,
        });
      }
    }
  }

  const fresh = updates.filter((item) => item.notified);
  if (webhook && fresh.length > 0) {
    try {
      await postWebhook(webhook, { source: "watch-npm.mjs", checkedAt: new Date().toISOString(), updates: fresh });
    } catch (error) {
      errors.push({ file: webhook, message: `webhook failed: ${error.message}` });
    }
  }
  if (fresh.length > 0 || apply) {
    for (const item of updates) state[item.package] = item.latest;
    saveState(statePath, state);
  }

  const report = { checkedAt: new Date().toISOString(), mode: apply ? "apply" : "notify", repos, updates, errors };
  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    if (updates.length === 0) console.log("watch-npm: no newer @moonwitness/* versions");
    for (const item of updates) {
      const status = item.applied ? "APPLIED" : item.manual ? "MANUAL" : "FOUND";
      console.log(`${status} ${item.package} ${item.declared} -> ${item.latest} (${item.file})`);
    }
    for (const error of errors) console.error(`ERROR ${error.file}: ${error.message}`);
  }

  if (errors.length === 0 && updates.length === 0) process.exitCode = 0;
  else if (errors.length === 0 && updates.every((item) => item.applied)) process.exitCode = 0;
  else if (errors.length > 0 && updates.length === 0) process.exitCode = 1;
  else process.exitCode = 2;
}

await main();
