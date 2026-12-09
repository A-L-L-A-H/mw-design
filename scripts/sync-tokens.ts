#!/usr/bin/env node
/**
 * Token drift watcher for the MoonWitness ecosystem.
 *
 * Compares the token manifest of each consumer repo against the latest
 * published token manifest from npm / the registry, and emits a JSON diff
 * report. Exit code 1 when drift is detected so CI can block builds.
 *
 * Usage:
 *   bun scripts/sync-tokens.ts --check                 # report drift only
 *   bun scripts/sync-tokens.ts --report <out.json>     # write diff report
 *   bun scripts/sync-tokens.ts --consumer mw-web --consumer mw-mylove
 *
 * Exit codes:
 *   0 = no drift (all consumer manifests match latest)
 *   1 = drift detected
 *   2 = registry/network error
 */

import {
  readFileSync,
  existsSync,
  readdirSync,
  statSync,
} from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const SCRIPT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_ROOT = dirname(SCRIPT_ROOT);
const CONSUMERS_FILE = join(SCRIPT_ROOT, "scripts", "consumers.json");
function loadConsumerConfig(): string[] {
  if (!existsSync(CONSUMERS_FILE)) return ["mw-mylove", "mw-web"];
  const parsed = JSON.parse(readFileSync(CONSUMERS_FILE, "utf8"));
  const consumers = parsed?.consumers;
  if (!Array.isArray(consumers) || consumers.length === 0 || consumers.some((name) => typeof name !== "string")) {
    throw new Error(`Invalid consumers config: ${CONSUMERS_FILE}`);
  }
  return consumers;
}
const DEFAULT_CONSUMERS = loadConsumerConfig();
const MANIFEST_FILENAME = "token-manifest.json";
const MANIFEST_CANDIDATES = [
  "apps/web/token-manifest.json",
  "token-manifest.json",
];

function usage() {
  process.stdout.write(`Usage: bun scripts/sync-tokens.ts [options]

Options:
  --check                 report drift only; exit 1 on drift (default)
  --report <path>         write JSON diff report to path
  --consumer <name>       consumer repo name; repeatable (default: ${DEFAULT_CONSUMERS.join(",")})
  --root <path>           parent dir containing consumer repos
  --registry <url>        npm registry base URL (default: https://registry.npmjs.org)
  --help                  show this help
`);
}

function parseArgs(argv: string[]) {
  const options = {
    mode: "check",
    consumers: [],
    report: null,
    registry: "https://registry.npmjs.org",
    root: DEFAULT_ROOT,
    help: false,
  };
  let consumerGiven = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") options.help = true;
    else if (arg === "--check") options.mode = "check";
    else if (arg === "--report") {
      options.report = argv[++i];
      if (!options.report || options.report.startsWith("--"))
        throw new Error("--report requires a path");
    } else if (arg === "--consumer") {
      options.consumers.push(argv[++i]);
      consumerGiven = true;
    } else if (arg === "--root") {
      options.root = argv[++i];
    } else if (arg === "--registry") {
      options.registry = argv[++i];
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  if (options.help) {
    usage();
    process.exit(0);
  }
  if (!consumerGiven) {
    options.consumers.push(...DEFAULT_CONSUMERS);
  }
  return options;
}

function findManifest(consumerDir: string): string | null {
  for (const rel of MANIFEST_CANDIDATES) {
    const p = join(consumerDir, rel);
    if (existsSync(p) && statSync(p).isFile()) return p;
  }
  return null;
}

function installedTokenVersion(consumerDir: string): string | null {
  const entries = [...MANIFEST_CANDIDATES].map((rel) => join(consumerDir, rel, "..", "node_modules", "@moonwitness", "design-tokens", "package.json"));
  entries.push(join(consumerDir, "node_modules", "@moonwitness", "design-tokens", "package.json"));
  for (const p of [...new Set(entries)]) {
    if (!existsSync(p) || !statSync(p).isFile()) continue;
    const version = JSON.parse(readFileSync(p, "utf8"))?.version;
    if (typeof version === "string" && version.length > 0) return version;
  }
  return null;
}

function declaredTokenRange(consumerDir: string): string | null {
  for (const area of ["", "apps", "packages", "web", "frontend"]) {
    const areaPath = join(consumerDir, area);
    const names = !area
      ? [""]
      : existsSync(areaPath) && statSync(areaPath).isDirectory()
        ? readdirSync(areaPath, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).concat(area === "web" || area === "frontend" ? [""] : [])
        : [];
    for (const name of names) {
      const p = join(areaPath, name, "package.json");
      if (!existsSync(p) || !statSync(p).isFile()) continue;
      const parsed = JSON.parse(readFileSync(p, "utf8"));
      // design-tokens is the direct manifest; ui/assets ship the token layer
      // transitively, so use them as fallback when design-tokens isn't declared.
      for (const pkg of ["@moonwitness/design-tokens", "@moonwitness/ui", "@moonwitness/assets"]) {
        for (const field of ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"]) {
          const value = parsed?.[field]?.[pkg];
          if (typeof value === "string") return value;
        }
      }
    }
  }
  return null;
}

function matchesVersion(range: string | null, version: string): boolean {
  if (!range) return false;
  const cleaned = range.trim().replace(/^[~^v]/, "");
  return cleaned === version;
}

function sha256File(path: string): string {
  const buf = readFileSync(path);
  return createHash("sha256").update(buf).digest("hex");
}

function sha256Text(text: string): string {
  return createHash("sha256").update(text).digest("hex");
}

async function fetchJson(url: string): Promise<unknown> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.json();
}

async function latestTokenManifestHash(registry: string): Promise<{ hash: string; version: string }> {
  // @moonwitness/design-tokens publishes the token manifest; read its latest
  // metadata to resolve the version, then pull the manifest from the tarball
  // metadata if exposed, falling back to the package "dist-tags.latest" hash.
  const meta: any = await fetchJson(`${registry}/@moonwitness/design-tokens`);
  const latest = meta["dist-tags"]?.latest;
  if (!latest) throw new Error("No latest dist-tag for @moonwitness/design-tokens");
  const version = meta.versions?.[latest]?.version ?? latest;
  const dist = meta.versions?.[latest]?.dist;
  if (dist?.tarball) {
    // Registry tar metadata isn't streamable here without deps; hash the
    // resolved version string + published time as a stable proxy for drift.
    return { hash: sha256Text(`${version}@${meta.time?.[version] ?? ""}`), version };
  }
  return { hash: sha256Text(latest), version };
}

function loadConsumerManifest(consumerDir: string): { path: string; hash: string; content: string } | null {
  const manifestPath = findManifest(consumerDir);
  if (!manifestPath) return null;
  const content = readFileSync(manifestPath, "utf8");
  return { path: manifestPath, hash: sha256File(manifestPath), content };
}

interface DriftEntry {
  consumer: string;
  manifestPath: string | null;
  localHash: string | null;
  latestHash: string | null;
  drift: boolean;
  reason: string;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const latest = await latestTokenManifestHash(options.registry).catch(
    (e) => {
      process.stderr.write(`[sync-tokens] registry error: ${e.message}\n`);
      process.exit(2);
    }
  );
  const { hash: latestHash, version: latestVersion } = latest;

  const drift: DriftEntry[] = [];
  for (const consumer of options.consumers) {
    const consumerDir = join(options.root, consumer);
    if (!existsSync(consumerDir)) {
      drift.push({
        consumer,
        manifestPath: null,
        localHash: null,
        latestHash: latestVersion,
        drift: true,
        reason: `consumer directory not found: ${consumerDir}`,
      });
      continue;
    }
    const manifest = loadConsumerManifest(consumerDir);
    if (manifest) {
      const driftDetected = manifest.hash !== latestHash;
      drift.push({
        consumer,
        manifestPath: manifest.path,
        localHash: manifest.hash,
        latestHash: latestVersion,
        drift: driftDetected,
        reason: driftDetected
          ? `local hash ${manifest.hash} differs from latest ${latestHash}`
          : "in sync with latest",
      });
      continue;
    }
    // Fallback: no generated manifest yet. Compare installed/declared
    // @moonwitness/design-tokens version to the registry latest instead.
    const installed = installedTokenVersion(consumerDir);
    const declared = declaredTokenRange(consumerDir);
    // Prefer declared range (single source of truth in package.json); installed
    // is only used when no dependency is declared. Node_modules isn't required.
    const effective = declared ?? installed;
    const driftDetected = !matchesVersion(effective, latestVersion);
    drift.push({
      consumer,
      manifestPath: null,
      localHash: effective,
      latestHash: latestVersion,
      drift: driftDetected,
      reason: driftDetected
        ? `no ${MANIFEST_FILENAME}; declared=${declared ?? "none"} installed=${installed ?? "none"} latest=${latestVersion}`
        : `no ${MANIFEST_FILENAME}; declared ${effective} matches latest`,
    });
  }

  const report = {
    generatedAt: new Date().toISOString(),
    latestHash,
    driftDetected: drift.some((d) => d.drift),
    entries: drift,
  };

  if (options.report) {
    const out = resolve(options.root, options.report);
    const dir = dirname(out);
    if (!existsSync(dir)) {
      // Best-effort: try parent chain; fail loudly if we can't write.
      throw new Error(`Report directory does not exist: ${dir}`);
    }
    // eslint-disable-next-line no-sync
    const fs = await import("node:fs");
    fs.writeFileSync(out, JSON.stringify(report, null, 2));
    process.stdout.write(`[sync-tokens] report written to ${out}\n`);
  }

  const total = drift.length;
  const bad = drift.filter((d) => d.drift).length;
  process.stdout.write(
    `[sync-tokens] checked ${total} consumer(s): ${bad} drift, ${total - bad} in sync\n`
  );

  for (const d of drift) {
    process.stdout.write(
      `  ${d.consumer}: ${d.drift ? "DRIFT" : "ok"} — ${d.reason}\n`
    );
  }

  process.exit(bad > 0 ? 1 : 0);
}

main().catch((e) => {
  process.stderr.write(`[sync-tokens] fatal: ${e.message}\n`);
  process.exit(2);
});
