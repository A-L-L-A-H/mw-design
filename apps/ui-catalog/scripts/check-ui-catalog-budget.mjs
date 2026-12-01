#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const distDir = path.join(projectRoot, "dist");
const budgetPath = path.join(projectRoot, "bundle-budget.json");
const manifestPath = path.join(distDir, ".vite", "manifest.json");

function getFileSizes(dir) {
  const files = fs.readdirSync(dir);
  const sizes = { js: [], css: [] };
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      const sub = getFileSizes(fullPath);
      sizes.js.push(...sub.js);
      sizes.css.push(...sub.css);
    } else if (file.endsWith(".js")) {
      const content = fs.readFileSync(fullPath);
      const gzip = zlib.gzipSync(content);
      sizes.js.push({ file, raw: content.length, gzip: gzip.length });
    } else if (file.endsWith(".css")) {
      const content = fs.readFileSync(fullPath);
      const gzip = zlib.gzipSync(content);
      sizes.css.push({ file, raw: content.length, gzip: gzip.length });
    }
  }
  return sizes;
}

function sum(sizes) {
  return sizes.reduce((acc, f) => ({ raw: acc.raw + f.raw, gzip: acc.gzip + f.gzip }), { raw: 0, gzip: 0 });
}

export function checkBudget() {
  const budget = JSON.parse(fs.readFileSync(budgetPath, "utf8"));
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const sizes = getFileSizes(path.join(distDir, "assets"));

  // Build dependency graph from manifest. A chunk can be reachable through both
  // static and dynamic edges; static reachability takes precedence for initial load.
  const initialJsFiles = new Set();
  const lazyJsFiles = new Set();
  const visitedInitial = new Set();
  const visitedLazy = new Set();

  function stripAssetsPrefix(file) {
    return file.startsWith("assets/") ? file.slice("assets/".length) : file;
  }

  function collectImports(moduleName, isInitial) {
    const visited = isInitial ? visitedInitial : visitedLazy;
    if (visited.has(moduleName)) return;
    visited.add(moduleName);
    const mod = manifest[moduleName];
    if (!mod || mod.file.includes(".css")) return;
    const target = isInitial ? initialJsFiles : lazyJsFiles;
    target.add(stripAssetsPrefix(mod.file));
    if (mod.imports) {
      for (const imp of mod.imports) {
        collectImports(imp, isInitial);
      }
    }
    if (mod.dynamicImports) {
      for (const imp of mod.dynamicImports) {
        collectImports(imp, false);
      }
    }
  }

  collectImports("index.html", true);
  for (const file of initialJsFiles) lazyJsFiles.delete(file);

  // Categorize files
  const initialJs = sizes.js.filter(f => initialJsFiles.has(f.file));
  const lazyJs = sizes.js.filter(f => lazyJsFiles.has(f.file));
  const uncategorizedJs = sizes.js.filter(f => !initialJsFiles.has(f.file) && !lazyJsFiles.has(f.file));

  // Put uncategorized in initial (should be runtime mostly)
  for (const f of uncategorizedJs) {
    if (f.file.startsWith("rolldown-runtime")) {
      initialJs.push(f);
    } else {
      initialJs.push(f);
    }
  }

  const initialCss = sizes.css.filter(f => !f.file.includes("-"));
  const lazyCss = sizes.css.filter(f => f.file.includes("-"));

  const initialJsSum = sum(initialJs);
  const lazyJsSum = sum(lazyJs);
  const totalJsSum = sum(sizes.js);
  const initialCssSum = sum(initialCss);
  const lazyCssSum = sum(lazyCss);
  const totalCssSum = sum(sizes.css);

  let hasError = false;

  function check(label, actual, budget, unit) {
    const status = actual <= budget ? "✓" : "✗";
    if (actual > budget) hasError = true;
    console.log(`  ${status} ${label}: ${(actual / 1024).toFixed(1)} KB ${unit} (budget: ${(budget / 1024).toFixed(1)} KB ${unit})`);
    return actual <= budget;
  }

  console.log("=== Bundle Budget Check ===\n");
  console.log("Initial JavaScript (entry + vendor chunks):");
  check("  raw", initialJsSum.raw, budget.groups.initial.javascript.maxRawBytes, "raw");
  check("  gzip", initialJsSum.gzip, budget.groups.initial.javascript.maxGzipBytes, "gzip");

  console.log("\nLazy JavaScript (dynamic imports):");
  check("  raw", lazyJsSum.raw, budget.groups.lazy.javascript.maxRawBytes, "raw");
  check("  gzip", lazyJsSum.gzip, budget.groups.lazy.javascript.maxGzipBytes, "gzip");

  console.log("\nTotal JavaScript:");
  check("  raw", totalJsSum.raw, budget.groups.total.javascript.maxRawBytes, "raw");
  check("  gzip", totalJsSum.gzip, budget.groups.total.javascript.maxGzipBytes, "gzip");

  console.log("\nInitial Stylesheet:");
  check("  raw", initialCssSum.raw, budget.groups.initial.stylesheet.maxRawBytes, "raw");
  check("  gzip", initialCssSum.gzip, budget.groups.initial.stylesheet.maxGzipBytes, "gzip");

  console.log("\nLazy Stylesheet:");
  check("  raw", lazyCssSum.raw, budget.groups.lazy.stylesheet.maxRawBytes, "raw");
  check("  gzip", lazyCssSum.gzip, budget.groups.lazy.stylesheet.maxGzipBytes, "gzip");

  console.log("\nTotal Stylesheet:");
  check("  raw", totalCssSum.raw, budget.groups.total.stylesheet.maxRawBytes, "raw");
  check("  gzip", totalCssSum.gzip, budget.groups.total.stylesheet.maxGzipBytes, "gzip");

  console.log("\n=== Chunk Breakdown (Initial) ===");
  for (const f of initialJs.sort((a, b) => b.gzip - a.gzip)) {
    console.log(`  ${f.file}: ${(f.raw/1024).toFixed(1)} KB raw / ${(f.gzip/1024).toFixed(1)} KB gzip`);
  }

  console.log("\n=== Chunk Breakdown (Lazy) ===");
  for (const f of lazyJs.sort((a, b) => b.gzip - a.gzip)) {
    console.log(`  ${f.file}: ${(f.raw/1024).toFixed(1)} KB raw / ${(f.gzip/1024).toFixed(1)} KB gzip`);
  }

  console.log("\n=== Per-Section Budget (lazy chunks) ===");
  for (const [sectionName, sectionBudget] of Object.entries(budget.sections)) {
    const entryFile = sectionBudget.entry.replace("src/", "").replace(".tsx", "");
    const chunk = lazyJs.find(f => f.file.startsWith(entryFile));
    if (chunk) {
      const jsBudget = sectionBudget.javascript.maxGzipBytes;
      check(`  ${sectionName} (gzip)`, chunk.gzip, jsBudget, "gzip");
    } else {
      console.log(`  ⚠ ${sectionName}: chunk not found`);
    }
  }

  console.log("\n=== PWA Precaching Limit (from dist/sw.js) ===");
  const pwaLimit = 500 * 1024;
  let swPrecacheTotal = { raw: 0, gzip: 0 };
  let swPrecacheCount = 0;
  let swReadOk = false;
  const swPath = path.join(distDir, "sw.js");
  if (fs.existsSync(swPath)) {
    const swContent = fs.readFileSync(swPath, "utf8");
    const manifestMatch = swContent.match(/precacheAndRoute\((\[[\s\S]*?\])\s*,/);
    if (manifestMatch) {
      try {
        const manifest = JSON.parse(manifestMatch[1]);
        swReadOk = true;
        swPrecacheCount = manifest.length;
        for (const entry of manifest) {
          const entryUrl = entry.url.startsWith("/") ? entry.url.slice(1) : entry.url;
          const entryPath = path.join(distDir, entryUrl);
          if (fs.existsSync(entryPath)) {
            const content = fs.readFileSync(entryPath);
            swPrecacheTotal.raw += content.length;
            swPrecacheTotal.gzip += zlib.gzipSync(content).length;
          }
        }
      } catch {
        swReadOk = false;
      }
    }
  }
  if (swReadOk) {
    console.log(`  i  precache entries: ${swPrecacheCount}`);
    check("  Total precache (raw)", swPrecacheTotal.raw, pwaLimit, "raw");
    check("  Total precache (gzip)", swPrecacheTotal.gzip, pwaLimit, "gzip");
  } else {
    console.log("  ⚠ Could not read workbox precache manifest from dist/sw.js — falling back to estimate");
    const precacheJs = sizes.js.filter(f => f.gzip <= pwaLimit && initialJsFiles.has(f.file));
    const precacheCss = sizes.css.filter(f => f.gzip <= pwaLimit);
    const precacheTotal = sum([...precacheJs, ...precacheCss]);
    check("  Total precache (gzip, est.)", precacheTotal.gzip, pwaLimit, "gzip");
  }

  if (hasError) {
    console.log("\n✗ BUDGET EXCEEDED");
    return { passed: false };
  } else {
    console.log("\n✓ All budgets met");
    return { passed: true };
  }
}

function check(label, actual, budget, unit) {
  const status = actual <= budget ? "✓" : "✗";
  console.log(`  ${status} ${label}: ${(actual / 1024).toFixed(1)} KB ${unit} (budget: ${(budget / 1024).toFixed(1)} KB ${unit})`);
  return actual <= budget;
}

if (process.argv[1] && process.argv[1].toLowerCase().endsWith("check-ui-catalog-budget.mjs")) {
  const result = checkBudget();
  process.exit(result.passed ? 0 : 1);
}