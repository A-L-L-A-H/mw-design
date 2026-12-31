#!/usr/bin/env node
/**
 * Derives the next release version from the conventional commits that are
 * about to land on main.
 *
 * Why this exists: the previous pipeline read the version from
 * .release-please-manifest.json, which only changes when a release PR is
 * merged. Release PRs are opened with GITHUB_TOKEN, so their CI never runs,
 * so their required checks never report, so they cannot merge — the version
 * was frozen at 2.0.2 and every later main push found "release already
 * exists" and stopped. Tags are now the source of truth and the bump is
 * computed from the commits themselves.
 */

import { appendFileSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const FEATURE = /^feat(?:\([^)]*\))?!?:/;
const PATCH =
  /^(?:fix|perf|refactor|revert|security|deps|build)(?:\([^)]*\))?!?:/;
const BREAKING_SUBJECT = /^[a-z]+(?:\([^)]*\))?!:/;
const RELEASE_NOISE =
  /^(?:chore\(release\)|ci(?:\([^)]*\))?:|docs(?:\([^)]*\))?:|test(?:\([^)]*\))?:|style(?:\([^)]*\))?:|chore(?:\([^)]*\))?:)/;
/**
 * Promotion squashes concatenate every squashed dev commit message into one
 * merge-commit body, so a BREAKING CHANGE footer from a long-merged commit
 * re-appears in every later promotion. The squash is an aggregate of history
 * the range already covers through other refs; it carries no semver weight.
 */
const PROMOTION_SQUASH =
  /^release:\s*promote\s+dev\s+to\s+main(?:\s*\(#\d+\))?$/;

const ROOT_PACKAGE_JSON = "package.json";

/**
 * Conventional Commits places footers (BREAKING CHANGE, Closes #x) in the
 * trailer block: the final paragraph of the body. Mid-body "BREAKING CHANGE:"
 * lines are narrative prose — commonly re-quoted from older commit messages
 * when tools concatenate histories — and must not trigger a major bump.
 */
export function trailerBlockOf(body) {
  const paragraphs = String(body ?? "").trimEnd().split(/\n\s*\n/);
  return paragraphs[paragraphs.length - 1] ?? "";
}
const DEAD_VERSION_CONFIGS = [
  ".release-please-manifest.json",
  ".release-please-manifest-multi.json",
  "release-please-config.json",
  "release-please-config-multi.json",
  ".changeset/config.json",
];

const RANK = { none: 0, patch: 1, minor: 2, major: 3 };

/** @param {string} tag */
export function parseTag(tag) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(String(tag).trim());
  if (!match) return null;
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
  };
}

/** @param {{major:number,minor:number,patch:number}} version */
export function formatVersion(version) {
  return `${version.major}.${version.minor}.${version.patch}`;
}

/**
 * @param {string} currentTag
 * @param {{major:number,minor:number,patch:number}} bump
 */
export function applyBump(currentTag, bump) {
  const current = parseTag(currentTag);
  if (!current) throw new Error(`Unparseable tag: ${currentTag}`);
  if (bump === "major") {
    return formatVersion({ major: current.major + 1, minor: 0, patch: 0 });
  }
  if (bump === "minor") {
    return formatVersion({
      major: current.major,
      minor: current.minor + 1,
      patch: 0,
    });
  }
  return formatVersion({
    major: current.major,
    minor: current.minor,
    patch: current.patch + 1,
  });
}

/**
 * @param {{subject: string, body?: string}[]} commits
 * @returns {"major"|"minor"|"patch"|"none"}
 */
export function classifyCommits(commits) {
  let bump = "none";
  for (const commit of commits) {
    const subject = (commit.subject ?? "").trim();
    if (!subject || RELEASE_NOISE.test(subject)) continue;
    if (PROMOTION_SQUASH.test(subject)) continue;
    const body = commit.body ?? "";
    if (
      BREAKING_SUBJECT.test(subject) ||
      /BREAKING[ -]CHANGE:/.test(trailerBlockOf(body))
    ) {
      return "major";
    }
    if (FEATURE.test(subject)) {
      bump = RANK[bump] > RANK.minor ? bump : "minor";
      continue;
    }
    if (PATCH.test(subject) && RANK[bump] < RANK.patch) bump = "patch";
  }
  return bump;
}

/**
 * @param {string} currentTag
 * @param {{subject: string, body?: string}[]} commits
 */
export function nextRelease(currentTag, commits) {
  const bump = classifyCommits(commits);
  if (bump === "none") {
    return { bump, version: parseTag(currentTag) ? formatVersion(parseTag(currentTag)) : null, release: false };
  }
  return { bump, version: applyBump(currentTag, bump), release: true };
}

/** Reads commits from git, newest first. */
function readCommits(range) {
  const result = spawnSync(
    "git",
    ["log", "--no-merges", "--format=%s%x00%b%x00", range],
    { encoding: "utf8" },
  );
  if (result.status !== 0) {
    throw new Error(`git log failed for ${range}: ${result.stderr}`);
  }
  const fields = result.stdout.split("\0");
  const commits = [];
  for (let index = 0; index + 1 < fields.length; index += 2) {
    commits.push({ subject: fields[index].trim(), body: fields[index + 1] ?? "" });
  }
  return commits;
}

/** Latest semver tag, or null when the repository has none. */
export function latestTag() {
  const result = spawnSync(
    "git",
    ["tag", "--list", "v*", "--sort=-v:refname"],
    { encoding: "utf8" },
  );
  if (result.status !== 0) return null;
  const tag = result.stdout.split("\n").map((line) => line.trim()).find(Boolean);
  return tag && parseTag(tag) ? tag : null;
}

/** Read the declared package version. The root package is only a mirror of the tag. */
export function readPackageVersion(path = ROOT_PACKAGE_JSON) {
  const pkg = JSON.parse(readFileSync(path, "utf8"));
  return typeof pkg.version === "string" ? pkg.version.trim() : null;
}

/**
 * Enforce the one active version source: the current semver tag.
 * The root package.json version must mirror it; release-please and changeset
 * configs are retained only as inert historical files and are never read.
 */
export function checkVersionDrift(options = {}) {
  const currentTag = options.currentTag ?? latestTag();
  if (!currentTag) {
    return { ok: false, tag: null, version: null, reason: "No semver tag found" };
  }
  const parsed = parseTag(currentTag);
  if (!parsed) {
    return { ok: false, tag: currentTag, version: null, reason: `Invalid semver tag: ${currentTag}` };
  }
  const tagVersion = formatVersion(parsed);
  const declared = readPackageVersion(options.packagePath ?? ROOT_PACKAGE_JSON);
  if (declared !== tagVersion) {
    return {
      ok: false,
      tag: currentTag,
      version: declared,
      reason: `Version drift: tag ${currentTag} declares ${tagVersion}, package.json declares ${declared ?? "no version"}`,
    };
  }
  return { ok: true, tag: currentTag, version: declared, reason: "OK" };
}

function printCheck(check, lines) {
  lines.push(`check=${check.ok ? "ok" : "failed"}`);
  lines.push(`tag=${check.tag ?? ""}`);
  lines.push(`version=${check.version ?? ""}`);
  lines.push(`reason=${check.reason}`);
  return check.ok;
}

function main(argv) {
  const args = new Map();
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token.startsWith("--")) continue;
    const key = token.slice(2);
    if (key === "check" || key === "dry-run") {
      args.set(key, "true");
      continue;
    }
    args.set(key, argv[index + 1]);
    index += 1;
  }

  if (args.has("check")) {
    const check = checkVersionDrift({
      currentTag: args.get("current") ?? undefined,
      packagePath: args.get("package") ?? undefined,
    });
    const lines = [];
    if (!printCheck(check, lines)) {
      for (const line of lines) process.stderr.write(`${line}\n`);
      process.exitCode = 1;
      return;
    }
    for (const line of lines) process.stdout.write(`${line}\n`);
    return;
  }

  const current = args.get("current") ?? latestTag();
  if (!current) {
    throw new Error(
      "No semver tag found; pass --current to bootstrap the first release.",
    );
  }
  const range = args.get("range") ?? `${current}..HEAD`;
  const commits = readCommits(range);
  const release = nextRelease(current, commits);
  const currentVersion = formatVersion(parseTag(current));
  const packageVersion = readPackageVersion();
  const lines = [
    `bump=${release.bump}`,
    `version=${release.version ?? ""}`,
    `release=${release.release}`,
    `commits=${commits.length}`,
    `current=${current}`,
  ];
  if (args.has("dry-run")) {
    const driftOK = packageVersion === currentVersion;
    lines.push(
      `dry_run=${driftOK ? "ok" : "failed"}`,
      `source=tag`,
      `declared_version=${packageVersion ?? ""}`,
      `expected_version=${currentVersion}`,
      `active_sources=tag`,
      `inactive_sources=${DEAD_VERSION_CONFIGS.join(",")}`,
    );
    if (!driftOK) {
      lines.push(
        `reason=Version drift: tag ${current} declares ${currentVersion}, package.json declares ${packageVersion ?? "no version"}`,
      );
    }
  }
  for (const line of lines) process.stdout.write(`${line}\n`);
  if (args.has("dry-run") && packageVersion !== currentVersion) {
    process.exitCode = 1;
  }
  const outputPath = process.env.GITHUB_OUTPUT;
  if (outputPath) {
    appendFileSync(outputPath, `${lines.join("\n")}\n`);
  }
}

if (process.argv[1] && process.argv[1].endsWith("next-version.mjs")) {
  main(process.argv.slice(2));
}
