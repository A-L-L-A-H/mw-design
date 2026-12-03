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

import { appendFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const FEATURE = /^feat(?:\([^)]*\))?!?:/;
const PATCH =
  /^(?:fix|perf|refactor|revert|security|deps|build)(?:\([^)]*\))?!?:/;
const BREAKING_SUBJECT = /^[a-z]+(?:\([^)]*\))?!:/;
const RELEASE_NOISE = /^chore\(release\):/;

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
    const body = commit.body ?? "";
    if (BREAKING_SUBJECT.test(subject) || /BREAKING[ -]CHANGE:/.test(body)) {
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

function main(argv) {
  const args = new Map();
  for (let index = 0; index < argv.length; index += 2) {
    args.set(argv[index].replace(/^--/, ""), argv[index + 1]);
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
  const lines = [
    `bump=${release.bump}`,
    `version=${release.version ?? ""}`,
    `release=${release.release}`,
    `commits=${commits.length}`,
    `current=${current}`,
  ];
  for (const line of lines) process.stdout.write(`${line}\n`);
  const outputPath = process.env.GITHUB_OUTPUT;
  if (outputPath) {
    appendFileSync(outputPath, `${lines.join("\n")}\n`);
  }
}

if (process.argv[1] && process.argv[1].endsWith("next-version.mjs")) {
  main(process.argv.slice(2));
}
