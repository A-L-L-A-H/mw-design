import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * LAW 1 colour law, split out of lint-repo.mjs so that file stays under its
 * minimalism baseline (361 lines, ratcheted). lint-repo.mjs — the entry point
 * the repo already calls — imports this; running this file directly executes
 * the same functions, so the two paths cannot disagree. The ratchet ledger is
 * scripts/color-baseline.json, read here by both paths.
 */
const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));

// Scanned repos in fixed order (deterministic output). mw-core is hard-coded
// out: another AI owns that repo right now (coordinator directive #213,
// "ZONA TERLARANG") — re-add it only when the coordinator says its work landed.
const CONSUMER_REPOS = ["mw-design", "mw-platform", "allah-com", "mw-subject"];

// Directory segments that are never authored source: build output and vendored
// third-party trees, mirroring the minimalism policy's skip list (#222).
const CSS_SKIP_SEGMENTS = ["node_modules", "dist", ".next", "out", "build", ".repos", "vendor"];

// Excluded token files: hex lives in the canonical token source by design (its
// functional colours still face the strict check below); the ops-web file is a
// byte-identical verbatim copy of it (CRLF vs LF only), per coordinator #222.
const CANONICAL_TOKENS_CSS = "mw-design/packages/ui/src/styles/tokens.css";
const VERBATIM_TOKENS_COPY_RE = /^mw-platform\/apps\/ops-web\/.*docs\/assets\/.*styles\/tokens\.css$/;

const COLOR_KINDS = ["hex", "functional", "named"];
const RAW_HEX_RE = /(?:#|%23)[0-9a-fA-F]{3,8}\b/g;
const FUNCTIONAL_COLOR_RE = /\b(?:rgba?|hsla?|hwb|oklab|oklch|lab|lch)\s*\([^)]+\)/gi;
const NAMED_COLOR_PROP_RE =
  /(?:^|[;{\n])\s*(?:color|background|background-color|border-color|outline-color|fill|stroke|caret-color|accent-color)\s*:\s*(?:white|black|red|blue|green|yellow|cyan|magenta|pink|purple|orange|gold|gray|grey|silver)\b/gi;

const BASELINE_PATH = path.join(root, "scripts", "color-baseline.json");
const byKey = (a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
const normalizeCase = (p) => (process.platform === "win32" ? p.toLowerCase() : p);

export function stripCssComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, "");
}

/** Raw colour literals in one stylesheet, comments excluded — the regexes LAW 1 always used. */
export function countColorLiterals(css) {
  const src = stripCssComments(css);
  return {
    hex: (src.match(RAW_HEX_RE) ?? []).length,
    functional: (src.match(FUNCTIONAL_COLOR_RE) ?? []).length,
    named: (src.match(NAMED_COLOR_PROP_RE) ?? []).length,
  };
}

/** Scope rule from coordinator #222: tracked, authored, in-scope paths only. */
export function isScannableCss(key) {
  const p = key.replaceAll("\\", "/");
  if (!p.endsWith(".css")) return false;
  const segments = p.split("/");
  for (const skip of CSS_SKIP_SEGMENTS) {
    if (segments.some((segment) => segment.toLowerCase() === skip)) return false;
  }
  if (p.toLowerCase().includes("generated")) return false;
  if (p === CANONICAL_TOKENS_CSS) return false;
  if (VERBATIM_TOKENS_COPY_RE.test(p)) return false;
  return true;
}

/** git ls-files, never a filesystem walk: gitignored build output and untracked files can never enter the baseline. */
function listTrackedCssFiles(repoDir) {
  const out = execFileSync("git", ["-C", repoDir, "ls-files", "-z"], { encoding: "utf8", maxBuffer: 64 << 20 });
  return out.split("\0").filter((file) => file.endsWith(".css"));
}

/** Scan every in-scope tracked .css across the consumer repos. Sorted keys; absent repos are skipped, not failed. */
export function scanConsumerCss({ workspaceRoot, designRoot = root, listTracked = listTrackedCssFiles }) {
  const entries = [];
  const errors = [];
  const skippedRepos = [];
  const byRepo = new Map(
    CONSUMER_REPOS.map((repo) => [repo, { repo, present: false, files: 0, hex: 0, functional: 0, named: 0 }]),
  );
  for (const repo of CONSUMER_REPOS) {
    const dir = repo === "mw-design" ? designRoot : path.join(workspaceRoot, repo);
    if (!fs.existsSync(dir)) { skippedRepos.push(repo); continue; }
    const stats = byRepo.get(repo);
    stats.present = true;
    let tracked;
    try {
      tracked = listTracked(dir);
    } catch (err) {
      errors.push(`[LAW 1] git ls-files failed for ${repo}: ${String(err.message).split("\n")[0]}`);
      continue;
    }
    for (const rel of tracked) {
      const key = `${repo}/${rel}`;
      if (!isScannableCss(key)) continue;
      let source;
      try {
        source = fs.readFileSync(path.join(dir, rel), "utf8");
      } catch (err) {
        if (err.code === "ENOENT") continue; // deleted but still in the index: not this run's business
        errors.push(`[LAW 1] unreadable CSS ${key}: ${err.message}`);
        continue;
      }
      const counts = countColorLiterals(source);
      entries.push({ key, ...counts });
      stats.files += 1;
      for (const kind of COLOR_KINDS) stats[kind] += counts[kind];
    }
  }
  entries.sort(byKey);
  return { entries, errors, skippedRepos, byRepo: CONSUMER_REPOS.map((repo) => byRepo.get(repo)) };
}

/**
 * The ratchet: a baselined file may never grow in any colour kind; a file that
 * is not in the baseline may not introduce a literal at all. Debt may shrink.
 */
export function evaluateColorRatchet(entries, baselineEntries = {}) {
  const sorted = [...entries].sort(byKey);
  const failures = [];
  const totals = { files: sorted.length, debtFiles: 0, hex: 0, functional: 0, named: 0 };
  for (const entry of sorted) {
    for (const kind of COLOR_KINDS) totals[kind] += entry[kind];
    const debt = COLOR_KINDS.some((kind) => entry[kind] > 0);
    if (debt) totals.debtFiles += 1;
    const base = baselineEntries[entry.key];
    if (base) {
      for (const kind of COLOR_KINDS) {
        if (entry[kind] > (base[kind] ?? 0))
          failures.push(`[LAW 1] ${entry.key}: ${kind} ratchet violated — ${entry[kind]} > baseline ${base[kind] ?? 0}`);
      }
    } else if (debt) {
      failures.push(`[LAW 1] ${entry.key}: not in color-baseline.json — ${entry.hex} hex / ${entry.functional} functional / ${entry.named} named literal(s)`);
    }
  }
  return { failures, totals };
}

/** Baseline = every file that would fail with no allowance at all, frozen today. Debt files only. */
export function buildColorBaseline(entries, now = new Date()) {
  const out = {};
  for (const entry of [...entries].sort(byKey)) {
    if (COLOR_KINDS.every((kind) => entry[kind] === 0)) continue;
    out[entry.key] = { hex: entry.hex, functional: entry.functional, named: entry.named };
  }
  return { schemaVersion: "1.0.0", generatedAt: now.toISOString(), entries: out };
}

/** A missing baseline earns no allowance at all. */
export function loadColorBaseline() {
  if (!fs.existsSync(BASELINE_PATH)) return {};
  return JSON.parse(fs.readFileSync(BASELINE_PATH, "utf8")).entries ?? {};
}

function formatColorReport(scan, totals, baselineEntries, ratchetViolations) {
  const lines = [
    `[LAW 1] consumer colour debt: ${totals.hex} hex · ${totals.functional} functional · ${totals.named} named in ${totals.debtFiles}/${totals.files} tracked authored CSS file(s) · baseline: ${baselineEntries} entr(ies)`,
  ];
  for (const stats of scan.byRepo) {
    if (stats.present)
      lines.push(`[LAW 1]   ${stats.repo}: ${stats.hex} hex · ${stats.functional} functional · ${stats.named} named · ${stats.files} file(s)`);
  }
  if (scan.skippedRepos.length > 0) lines.push(`[LAW 1]   not present, skipped: ${scan.skippedRepos.join(", ")}`);
  if (ratchetViolations > 0)
    lines.push(`[LAW 1] ${ratchetViolations} ratchet violation(s) — fix the literal(s), or accept the debt deliberately: node scripts/lint-repo.mjs --write-baseline --allow-rebaseline`);
  return lines.join("\n");
}

/**
 * LAW 1 — Token Purity: zero raw hex, %23hex, functional colors, or named
 * colors in the shipped stylesheets (hard fail), plus the ratcheted scan of
 * tracked consumer CSS. Returns { failures, report }.
 */
export function auditLaw1(designRoot = root) {
  const read = (rel) => stripCssComments(fs.readFileSync(path.join(designRoot, rel), "utf8"));
  const strictFiles = [
    ["packages/ui/src/styles/components.css", read("packages/ui/src/styles/components.css")],
    ["packages/ui/src/styles/xv-primitives.css", read("packages/ui/src/styles/xv-primitives.css")],
    ["apps/ui-catalog/src/styles.css", read("apps/ui-catalog/src/styles.css")],
  ];
  const tokensCss = read("packages/ui/src/styles/tokens.css");
  const failures = [];
  for (const [label, css] of strictFiles) {
    const hexes = css.match(RAW_HEX_RE) ?? [];
    if (hexes.length > 0) failures.push(`[LAW 1] Raw hex literals in ${label}: ${[...new Set(hexes)].join(", ")}`);
    const funcs = css.match(FUNCTIONAL_COLOR_RE) ?? [];
    if (funcs.length > 0) failures.push(`[LAW 1] Raw functional colors in ${label}: ${[...new Set(funcs)].join(", ")}`);
    const named = css.match(NAMED_COLOR_PROP_RE) ?? [];
    if (named.length > 0) failures.push(`[LAW 1] Hardcoded CSS named colors in ${label}: ${named.length} match(es)`);
  }
  const tokensFuncs = tokensCss.match(FUNCTIONAL_COLOR_RE) ?? [];
  if (tokensFuncs.length > 0)
    failures.push(`[LAW 1] Raw functional colors in packages/ui/src/styles/tokens.css: ${tokensFuncs.join(", ")}`);
  const scan = scanConsumerCss({ workspaceRoot: path.resolve(designRoot, ".."), designRoot });
  const baseline = loadColorBaseline();
  const ratchet = evaluateColorRatchet(scan.entries, baseline);
  failures.push(...scan.errors, ...ratchet.failures);
  const report = formatColorReport(scan, ratchet.totals, Object.keys(baseline).length, ratchet.failures.length);
  return { failures, report };
}

/** `--write-baseline` regenerates the ledger; refuses without `--allow-rebaseline` (same safety as the minimalism gate). */
export function writeColorBaselineCli(argv = []) {
  if (!argv.includes("--allow-rebaseline")) {
    console.error("refusing to rewrite scripts/color-baseline.json: pass --allow-rebaseline to accept today's debt as the new ceiling (a silent rebaseline hides new colour literals)");
    process.exit(1);
  }
  const scan = scanConsumerCss({ workspaceRoot: path.resolve(root, ".."), designRoot: root });
  if (scan.errors.length > 0) {
    for (const message of scan.errors) console.error(`  ✗ ${message}`);
    process.exit(1);
  }
  const baseline = buildColorBaseline(scan.entries);
  fs.writeFileSync(BASELINE_PATH, `${JSON.stringify(baseline, null, 2)}\n`);
  const ratchet = evaluateColorRatchet(scan.entries, baseline.entries);
  console.log(`color baseline written: ${Object.keys(baseline.entries).length} entr(ies) → scripts/color-baseline.json`);
  console.log(formatColorReport(scan, ratchet.totals, Object.keys(baseline.entries).length, 0));
  process.exit(0);
}

// Direct execution runs the same colour law through the same functions and the
// same baseline — never a second gate with its own opinion.
const invokedDirectly =
  process.argv[1] !== undefined &&
  normalizeCase(path.resolve(process.argv[1])) === normalizeCase(fileURLToPath(import.meta.url));
if (invokedDirectly) {
  if (process.argv.includes("--write-baseline")) writeColorBaselineCli(process.argv.slice(2));
  const { failures, report } = auditLaw1(root);
  console.log(report);
  if (failures.length > 0) {
    console.error("\nColour law FAILED:");
    for (const message of failures) console.error(`  ✗ ${message}`);
    process.exit(1);
  }
  console.log("Colour law passed.");
}
