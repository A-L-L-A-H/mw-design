#!/usr/bin/env node
/**
 * Assembles `packages/ui/src/styles/components.css` from the ordered partials in
 * `packages/ui/src/styles/components/`.
 *
 * Why assemble instead of `@import`: `packages/ui/package.json` exports
 * `"./components.css": "./src/styles/components.css"` and seven suites read that path and
 * assert on its contents (batch-audit, dna-anime-game-suite, effects, icons, imperium-ui,
 * signal-riot-a11y, tokens). The shipped file has to stay one real stylesheet, so the
 * partials are concatenated here and the result is committed.
 *
 * Ordering: every partial is `NNN-slug.css` with a unique 3-digit prefix; the number is
 * the assembly order. Renumbering changes the cascade — treat prefixes as load-bearing.
 *
 * No generated banner is prepended, on purpose. The assembled bytes must equal the
 * pre-split stylesheet: `tokens.test.mjs` anchors the file at
 * `^(?:@import "...";\s*)*@layer components {`, so any leading comment fails that suite,
 * and `components.css` is baselined in `.minimalism-baseline.json` with a ratchet that
 * forbids growth. The manifest therefore lives in the filenames and in `--list`.
 *
 * Usage:
 *   node scripts/build-components-css.mjs           write components.css
 *   node scripts/build-components-css.mjs --check   verify it is in sync (CI gate)
 *   node scripts/build-components-css.mjs --list    print the assembly manifest
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PARTIAL_DIR = join(ROOT, 'packages', 'ui', 'src', 'styles', 'components');
const TARGET = join(ROOT, 'packages', 'ui', 'src', 'styles', 'components.css');
const NAME_RE = /^(\d{3})-([a-z0-9]+(?:-[a-z0-9]+)*)\.css$/u;
const USAGE = 'usage: node scripts/build-components-css.mjs [--write | --check | --list]';

function die(message) {
  console.error(`build-components-css: ${message}`);
  process.exit(1);
}

function preview(line) {
  const text = String(line).replace(/\r$/u, '');
  return text.length > 120 ? `${text.slice(0, 117)}...` : text;
}

/** Every `NNN-slug.css` in the partial directory, sorted by numeric prefix. */
function listPartials() {
  if (!existsSync(PARTIAL_DIR)) die(`missing partial directory: ${relative(ROOT, PARTIAL_DIR)}`);
  const names = readdirSync(PARTIAL_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.css'))
    .map((entry) => entry.name);
  if (!names.length) die(`no partials in ${relative(ROOT, PARTIAL_DIR)}`);
  const unnamed = names.filter((name) => !NAME_RE.test(name)).sort();
  if (unnamed.length) die(`partial names must be NNN-slug.css: ${unnamed.join(', ')}`);
  const rows = names.map((name) => ({
    name,
    prefix: Number(NAME_RE.exec(name)[1]),
    path: join(PARTIAL_DIR, name),
  })).sort((a, b) => a.prefix - b.prefix);
  const seen = new Map();
  for (const row of rows) {
    if (seen.has(row.prefix)) die(`duplicate prefix ${row.prefix}: ${seen.get(row.prefix)} and ${row.name}`);
    seen.set(row.prefix, row.name);
  }
  return rows;
}

/** Reads the partials, rejecting bytes that would corrupt the assembly. */
function readPartials(rows) {
  return rows.map((row) => {
    const bytes = readFileSync(row.path);
    if (bytes.length === 0) die(`empty partial: ${row.name}`);
    if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) die(`BOM in partial: ${row.name}`);
    if (bytes[bytes.length - 1] !== 0x0a) die(`partial must end with a newline: ${row.name}`);
    return { name: row.name, bytes, lines: bytes.toString('utf8').split('\n').length - 1 };
  });
}

function assemble() {
  const parts = readPartials(listPartials());
  return { parts, output: Buffer.concat(parts.map((part) => part.bytes)) };
}

function firstDifference(expected, actual) {
  const limit = Math.min(expected.length, actual.length);
  for (let i = 0; i < limit; i += 1) if (expected[i] !== actual[i]) return i;
  return expected.length === actual.length ? -1 : limit;
}

function lineNumberAt(buffer, offset) {
  let line = 1;
  for (let i = 0; i < offset && i < buffer.length; i += 1) if (buffer[i] === 0x0a) line += 1;
  return line;
}

/** Human-readable mismatch report: where it diverges, then the first five line diffs. */
function describeDifference(expected, actual) {
  const at = firstDifference(expected, actual);
  if (at < 0) return ['files are identical'];
  const lines = [
    `generated ${expected.length} bytes, on disk ${actual.length} bytes,`,
    `first difference at byte ${at} (generated line ${lineNumberAt(expected, at)})`,
  ];
  const want = expected.toString('utf8').split('\n');
  const have = actual.toString('utf8').split('\n');
  let shown = 0;
  for (let i = 0; i < Math.max(want.length, have.length) && shown < 5; i += 1) {
    if (want[i] === have[i]) continue;
    lines.push(`  line ${i + 1}`);
    lines.push(`    generated: ${preview(want[i])}`);
    lines.push(`    on disk:   ${preview(have[i])}`);
    shown += 1;
  }
  if (want.length !== have.length) lines.push(`  line counts: generated ${want.length}, on disk ${have.length}`);
  return lines;
}

function printManifest(parts, output) {
  console.log(`${parts.length} partials -> ${relative(ROOT, TARGET)} (${output.length} bytes)`);
  for (const part of parts) console.log(`  ${part.name}  ${part.lines} lines  ${part.bytes.length} bytes`);
}

function main(argv) {
  const mode = argv.length ? argv[0] : '--write';
  if (mode !== '--write' && mode !== '--check' && mode !== '--list') die(`unknown option ${mode}\n${USAGE}`);
  const { parts, output } = assemble();
  if (mode === '--list') {
    printManifest(parts, output);
    return;
  }
  if (mode === '--write') {
    writeFileSync(TARGET, output);
    console.log(`wrote ${relative(ROOT, TARGET)} from ${parts.length} partials (${output.length} bytes)`);
    return;
  }
  const actual = existsSync(TARGET) ? readFileSync(TARGET) : Buffer.alloc(0);
  if (actual.equals(output)) {
    console.log(`components.css in sync with ${parts.length} partials (${output.length} bytes)`);
    return;
  }
  console.error(`components.css is out of sync with ${relative(ROOT, PARTIAL_DIR)}`);
  for (const line of describeDifference(output, actual)) console.error(line);
  console.error('run: node scripts/build-components-css.mjs');
  process.exit(1);
}

main(process.argv.slice(2));
