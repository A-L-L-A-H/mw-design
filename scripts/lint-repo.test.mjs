import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  auditLaw1,
  buildColorBaseline,
  countColorLiterals,
  evaluateColorRatchet,
  isScannableCss,
  scanConsumerCss,
} from "./color-ratchet.mjs";

const designRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const baselinePath = path.join(designRoot, "scripts", "color-baseline.json");
const at = (key, hex, functional = 0, named = 0) => ({ key, hex, functional, named });

test("countColorLiterals counts each colour kind and ignores comments", () => {
  const css = [
    "/* #ff0000 and rgb(1, 2, 3) are documentation, not colour */",
    ".a { color: #00ff00; }",
    ".b { background: rgba(0, 0, 0, 0.5); }",
    ".c { border-color: red; }",
  ].join("\n");
  assert.deepEqual(countColorLiterals(css), { hex: 1, functional: 1, named: 1 });
});

test("isScannableCss applies the #222 scope rule", () => {
  // in scope: authored, tracked, non-token CSS
  assert.equal(isScannableCss("mw-design/apps/ui-catalog/src/styles.css"), true);
  assert.equal(isScannableCss("mw-platform/apps/avatar/packages/web/app/globals.css"), true);
  assert.equal(isScannableCss("mw-design/packages/ui/src/styles/components/010-imports.css"), true);
  // excluded: token source, its verbatim copy, vendored, generated, build output, non-CSS
  assert.equal(isScannableCss("mw-design/packages/ui/src/styles/tokens.css"), false);
  assert.equal(isScannableCss("mw-platform/apps/ops-web/docs/assets/moonwitness/styles/tokens.css"), false);
  assert.equal(isScannableCss("mw-subject/.repos/alchemy-effect/website/src/styles/tokens.css"), false);
  assert.equal(isScannableCss("mw-subject/apps/mobile/generated-uniwind-themes.css"), false);
  assert.equal(isScannableCss("allah-com/apps/corpus/apps/web/out/_next/static/chunks/303_x.css"), false);
  assert.equal(isScannableCss("mw-design/node_modules/pkg/style.css"), false);
  assert.equal(isScannableCss("mw-design/packages/ui/dist/style.css"), false);
  assert.equal(isScannableCss("mw-design/README.md"), false);
});

test("scanConsumerCss reads only tracked, in-scope files, sorted, with repos skipped when absent", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "color-ratchet-"));
  try {
    const write = (rel, body) => {
      const file = path.join(tmp, rel);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, body);
    };
    write("mw-design/src/clean.css", ".a { color: var(--mw-x); }");
    write("mw-design/src/debt.css", ".b { color: #ff0000; }");
    write("mw-design/dist/bundle.css", ".c { color: #00ff00; }");
    write("mw-platform/app/globals.css", ".d { background: rgb(0 0 0); }");
    write("mw-platform/node_modules/pkg/x.css", ".e { color: #123456; }");
    write("mw-platform/out/chunk.css", ".f { color: #654321; }");
    const fakeGit = (dir) =>
      dir === path.join(tmp, "mw-design")
        ? ["src/clean.css", "src/debt.css", "dist/bundle.css"]
        : ["app/globals.css", "node_modules/pkg/x.css", "out/chunk.css"];
    const scan = scanConsumerCss({ workspaceRoot: tmp, designRoot: path.join(tmp, "mw-design"), listTracked: fakeGit });
    assert.deepEqual(
      scan.entries.map((entry) => entry.key),
      ["mw-design/src/clean.css", "mw-design/src/debt.css", "mw-platform/app/globals.css"],
    );
    assert.deepEqual(scan.errors, []);
    assert.deepEqual(scan.skippedRepos, ["allah-com", "mw-subject"]);
    assert.deepEqual(scan.entries[1], { key: "mw-design/src/debt.css", hex: 1, functional: 0, named: 0 });
    assert.deepEqual(scan.entries[2], { key: "mw-platform/app/globals.css", hex: 0, functional: 1, named: 0 });
    const platform = scan.byRepo.find((stats) => stats.repo === "mw-platform");
    assert.deepEqual(
      { present: platform.present, files: platform.files, hex: platform.hex },
      { present: true, files: 1, hex: 0 },
    );
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("ratchet: equal passes, increase fails, new literal fails, shrink passes, output sorted", () => {
  const baseline = {
    "mw-design/a.css": { hex: 2, functional: 0, named: 0 },
    "mw-platform/b.css": { hex: 0, functional: 1, named: 0 },
  };
  // at-or-below baseline passes; a clean new file passes; debt may shrink
  const ok = evaluateColorRatchet(
    [at("mw-design/a.css", 1), at("mw-platform/b.css", 0, 1), at("mw-design/fresh.css", 0)],
    baseline,
  );
  assert.deepEqual(ok.failures, []);
  assert.equal(ok.totals.debtFiles, 2);
  // one more functional colour than the baseline allows fails
  const grew = evaluateColorRatchet([at("mw-platform/b.css", 0, 2)], baseline);
  assert.equal(grew.failures.length, 1);
  assert.match(grew.failures[0], /mw-platform\/b\.css: functional ratchet violated — 2 > baseline 1/);
  // a file absent from the baseline may not introduce a single literal
  const fresh = evaluateColorRatchet([at("mw-design/fresh.css", 1)], baseline);
  assert.equal(fresh.failures.length, 1);
  assert.match(fresh.failures[0], /mw-design\/fresh\.css: not in color-baseline\.json/);
  // failures come out sorted by key no matter the input order
  const messy = evaluateColorRatchet([at("z.css", 1), at("a.css", 9)], {});
  assert.equal(messy.failures.length, 2);
  assert.match(messy.failures[0], /^.*a\.css/);
  assert.match(messy.failures[1], /^.*z\.css/);
});

test("buildColorBaseline records debt files only, sorted, schema 1.0.0", () => {
  const now = new Date("2026-12-10T00:00:00.000Z");
  const baseline = buildColorBaseline(
    [at("mw-platform/z.css", 3), at("mw-design/clean.css", 0), at("mw-design/a.css", 1, 2, 3)],
    now,
  );
  assert.equal(baseline.schemaVersion, "1.0.0");
  assert.equal(baseline.generatedAt, "2026-12-10T00:00:00.000Z");
  assert.deepEqual(Object.keys(baseline.entries), ["mw-design/a.css", "mw-platform/z.css"]);
  assert.deepEqual(baseline.entries["mw-design/a.css"], { hex: 1, functional: 2, named: 3 });
});

test("--write-baseline without --allow-rebaseline refuses and leaves the baseline untouched", () => {
  assert.ok(fs.existsSync(baselinePath), "committed color-baseline.json must exist");
  const before = fs.readFileSync(baselinePath, "utf8");
  const script = path.join(designRoot, "scripts", "lint-repo.mjs");
  const result = spawnSync(process.execPath, [script, "--write-baseline"], {
    cwd: designRoot,
    encoding: "utf8",
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /allow-rebaseline/);
  assert.equal(fs.readFileSync(baselinePath, "utf8"), before);
});

test("current tree is within the committed colour baseline", () => {
  const { failures, report } = auditLaw1();
  assert.deepEqual(failures, []);
  assert.match(report, /consumer colour debt/);
  assert.match(report, /baseline: \d+ entr\(ies\)/);
});
