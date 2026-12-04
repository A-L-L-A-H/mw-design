#!/usr/bin/env node
/**
 * Link and completeness checker for generated mw-design docs (T26 / UG-026).
 *
 * Verifies:
 *  - 10 canonical component API pages exist
 *  - SkinSpec and DNA schema reference pages exist
 *  - version switcher advertises v7 and v8
 *  - all internal Markdown/HTML links in generated MDX resolve to a source file
 */

import { readFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const DOCS_ROOT = join(ROOT, "mw-docs", "apps", "docs", "src", "content", "docs");
const CONFIG_PATH = join(ROOT, "mw-docs", "apps", "docs", "astro.config.mjs");

const CANONICAL_COMPONENTS = [
  "button",
  "card",
  "input",
  "select",
  "checkbox",
  "switch",
  "dialog",
  "tabs",
  "table",
  "toast",
];

const errors = [];
const notes = [];

function fail(message) {
  errors.push(message);
}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else if (entry.name.endsWith(".mdx")) files.push(full);
  }
  return files;
}

function stripFencedCode(markdown) {
  return markdown.replace(/```[\s\S]*?```/g, "").replace(/~~~[\s\S]*?~~~/g, "");
}

function cleanTarget(target) {
  let clean = target.trim();
  const hashIndex = clean.indexOf("#");
  if (hashIndex >= 0) clean = clean.slice(0, hashIndex);
  const queryIndex = clean.indexOf("?");
  if (queryIndex >= 0) clean = clean.slice(0, queryIndex);
  return decodeURIComponent(clean);
}

function candidatesFor(basePath) {
  const normalized = basePath.endsWith(sep) ? basePath.slice(0, -1) : basePath;
  const withoutExt = normalized.endsWith(".mdx") ? normalized.slice(0, -4) : normalized;
  return [
    normalized,
    withoutExt,
    `${withoutExt}.mdx`,
    join(withoutExt, "index.mdx"),
    join(normalized, "index.mdx"),
  ];
}

function resolveInternalTarget(sourceFile, target) {
  if (!target) return null;
  if (target.startsWith("/")) {
    return join(DOCS_ROOT, cleanTarget(target).replace(/^\/+/, ""));
  }
  return resolve(dirname(sourceFile), cleanTarget(target));
}

function linkTargets(markdown) {
  const targets = [];
  const withoutCode = stripFencedCode(markdown);
  const markdownLink = /\[[^\]]*\]\(([^)]+)\)/g;
  for (const match of withoutCode.matchAll(markdownLink)) targets.push(match[1]);
  const htmlHref = /\bhref\s*=\s*["']([^"']+)["']/g;
  for (const match of withoutCode.matchAll(htmlHref)) targets.push(match[1]);
  return targets;
}

function isExternalOrSpecial(target) {
  return (
    target.startsWith("http://") ||
    target.startsWith("https://") ||
    target.startsWith("mailto:") ||
    target.startsWith("tel:") ||
    target.startsWith("#")
  );
}

async function main() {
  if (!existsSync(DOCS_ROOT)) {
    fail(`docs content directory missing: ${relative(ROOT, DOCS_ROOT)}`);
    console.error(report());
    process.exit(1);
  }

  const files = await walk(DOCS_ROOT);
  const fileSet = new Set(files);

  for (const id of CANONICAL_COMPONENTS) {
    const page = join(DOCS_ROOT, "api", `${id}.mdx`);
    if (!existsSync(page)) fail(`missing component API page: api/${id}.mdx`);
  }

  for (const required of [
    "schemas/skin-spec-v2.mdx",
    "schemas/component-dna-v1.mdx",
    "schemas/dna-v2.mdx",
  ]) {
    if (!existsSync(join(DOCS_ROOT, required))) fail(`missing schema page: ${required}`);
  }

  const config = await readFile(CONFIG_PATH, "utf8");
  const versionBlock = config.match(/versionSwitcher[\s\S]*?(?=export default|export \{|$)/);
  if (!versionBlock || !/"v7"/.test(versionBlock[0]) || !/"v8"/.test(versionBlock[0])) {
    fail("astro.config.mjs versionSwitcher must contain v7 and v8 entries");
  }

  const indexContent = await readFile(join(DOCS_ROOT, "index.mdx"), "utf8");
  if (!indexContent.includes("v7") || !indexContent.includes("v8")) {
    fail("index.mdx must show v7 and v8 version switcher entries");
  }

  let checkedLinks = 0;
  for (const file of files) {
    const markdown = await readFile(file, "utf8");
    for (const rawTarget of linkTargets(markdown)) {
      if (isExternalOrSpecial(rawTarget)) continue;
      checkedLinks += 1;
      const basePath = resolveInternalTarget(file, rawTarget);
      if (!basePath) {
        fail(`${relative(ROOT, file)}: empty link target`);
        continue;
      }
      const options = candidatesFor(basePath);
      const found = options.some((candidate) => fileSet.has(candidate));
      if (!found) {
        fail(`${relative(ROOT, file)}: broken internal link "${rawTarget}"`);
      }
    }
  }

  notes.push(`${files.length} MDX files scanned`);
  notes.push(`${checkedLinks} internal links checked`);
  notes.push(`${CANONICAL_COMPONENTS.length} canonical component pages required`);

  console.log(`check-links: ${notes.join("; ")}`);
  if (errors.length) {
    for (const error of errors) console.error(`check-links ERROR: ${error}`);
    process.exit(1);
  }
  console.log("check-links: PASS");
}

function report() {
  return errors.join("\n");
}

main().catch((error) => {
  console.error("check-links failed:", error);
  process.exit(1);
});
