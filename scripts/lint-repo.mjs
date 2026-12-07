import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));

// On Windows the `bunx`/`bun` shims may be `.cmd` files, which `execFileSync`
// cannot resolve without a shell. Invoke them through cmd.exe explicitly so
// `bun run lint` works on every developer platform, not only on Linux CI.
// Not every Bun install ships a `.cmd` shim (standalone `bun.exe` installs do
// not), so fall back to the extension-less binary when the shim is absent.
function run(cmd, args) {
  const options = { cwd: root, stdio: "inherit" };
  if (process.platform === "win32") {
    const cmdShim = `${cmd}.cmd`;
    const shimExists = (process.env.PATH ?? "")
      .split(path.delimiter)
      .filter(Boolean)
      .some((dir) => fs.existsSync(path.join(dir, cmdShim)));
    if (shimExists) {
      execFileSync("cmd.exe", ["/d", "/s", "/c", cmdShim, ...args], options);
      return;
    }
    execFileSync(cmd, args, options);
    return;
  }
  execFileSync(cmd, args, options);
}

function readUtf8(relPath) {
  return fs.readFileSync(path.join(root, relPath), "utf8");
}

function stripCssComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, "");
}

function collectFilesRecursive(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFilesRecursive(full, results);
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

/**
 * MoonWitness Design System Constitution Guard
 * Enforces strict single-source-of-truth rules across tokens, components, assets, and catalog.
 */
function runConstitutionAudit() {
  const failures = [];

  const tokensCss = stripCssComments(readUtf8("packages/ui/src/styles/tokens.css"));
  const componentsCss = stripCssComments(readUtf8("packages/ui/src/styles/components.css"));
  const xvPrimitivesCss = stripCssComments(readUtf8("packages/ui/src/styles/xv-primitives.css"));
  const catalogCss = stripCssComments(readUtf8("apps/ui-catalog/src/styles.css"));

  // LAW 1 — Token Purity: zero raw hex, %23hex, functional color literals, or named colors in CSS
  const rawHexRe = /(?:#|%23)[0-9a-fA-F]{3,8}\b/g;
  const functionalColorRe = /\b(?:rgba?|hsla?|hwb|oklab|oklch|lab|lch)\s*\([^)]+\)/gi;
  const namedColorPropRe =
    /(?:^|[;{\n])\s*(?:color|background|background-color|border-color|outline-color|fill|stroke|caret-color|accent-color)\s*:\s*(?:white|black|red|blue|green|yellow|cyan|magenta|pink|purple|orange|gold|gray|grey|silver)\b/gi;

  for (const [label, css] of [
    ["packages/ui/src/styles/components.css", componentsCss],
    ["packages/ui/src/styles/xv-primitives.css", xvPrimitivesCss],
    ["apps/ui-catalog/src/styles.css", catalogCss],
  ]) {
    const hexes = css.match(rawHexRe) ?? [];
    if (hexes.length > 0) {
      failures.push(`[LAW 1] Raw hex literals in ${label}: ${[...new Set(hexes)].join(", ")}`);
    }
    const funcs = css.match(functionalColorRe) ?? [];
    if (funcs.length > 0) {
      failures.push(`[LAW 1] Raw functional colors in ${label}: ${[...new Set(funcs)].join(", ")}`);
    }
    const named = css.match(namedColorPropRe) ?? [];
    if (named.length > 0) {
      failures.push(`[LAW 1] Hardcoded CSS named colors in ${label}: ${named.length} match(es)`);
    }
  }

  const tokensFuncs = tokensCss.match(functionalColorRe) ?? [];
  if (tokensFuncs.length > 0) {
    failures.push(`[LAW 1] Raw functional colors in packages/ui/src/styles/tokens.css: ${tokensFuncs.join(", ")}`);
  }

  // LAW 2 — Zero Undefined --mw-* CSS Variables
  const definedTokens = new Set();
  for (const m of tokensCss.matchAll(/(--mw-[a-zA-Z0-9-]+)\s*:/g)) {
    definedTokens.add(m[1]);
  }
  // Component-scoped hooks are legitimate definitions: custom properties declared inside
  // the shipped component stylesheet, or set inline by components at runtime
  // (style={{ "--mw-*": ... }} / style.setProperty("--mw-*", ...)).
  for (const m of componentsCss.matchAll(/(--mw-[a-zA-Z0-9-]+)\s*:/g)) {
    definedTokens.add(m[1]);
  }
  for (const m of xvPrimitivesCss.matchAll(/(--mw-[a-zA-Z0-9-]+)\s*:/g)) {
    definedTokens.add(m[1]);
  }
  const addInlineDefinitions = (dir, into) => {
    for (const file of collectFilesRecursive(path.join(root, dir))) {
      if (!file.endsWith(".ts") && !file.endsWith(".tsx")) continue;
      const source = fs.readFileSync(file, "utf8");
      for (const m of source.matchAll(/["'`](--mw-[a-zA-Z0-9-]+)["'`]\s*:/g)) {
        into.add(m[1]);
      }
      for (const m of source.matchAll(/setProperty\(\s*["'`](--mw-[a-zA-Z0-9-]+)["'`]/g)) {
        into.add(m[1]);
      }
    }
  };
  addInlineDefinitions("packages/ui/src", definedTokens);
  const catalogDefinedTokens = new Set(definedTokens);
  for (const m of catalogCss.matchAll(/(--mw-[a-zA-Z0-9-]+)\s*:/g)) {
    catalogDefinedTokens.add(m[1]);
  }
  addInlineDefinitions("apps/ui-catalog/src", catalogDefinedTokens);
  for (const [label, css, defined] of [
    ["packages/ui/src/styles/components.css", componentsCss, definedTokens],
    ["packages/ui/src/styles/xv-primitives.css", xvPrimitivesCss, definedTokens],
    ["apps/ui-catalog/src/styles.css", catalogCss, catalogDefinedTokens],
  ]) {
    const missing = new Set();
    for (const m of css.matchAll(/var\((--mw-[a-zA-Z0-9-]+)(?:\s*,[^)]+)?\)/g)) {
      if (!defined.has(m[1])) missing.add(m[1]);
    }
    if (missing.size > 0) {
      failures.push(`[LAW 2] Undefined --mw-* variables in ${label}: ${[...missing].join(", ")}`);
    }
  }

  // LAW 3 — Zero Deprecated --catalog-* Color Shim Usages
  const legacyCatalogUsage =
    catalogCss.match(/var\(--catalog-(?:ink|paper|magenta|cyan|yellow|hot-pink|grid-a|grid-b)\b/g) ?? [];
  if (legacyCatalogUsage.length > 0) {
    failures.push(`[LAW 3] Legacy --catalog-* color shims used in styles.css: ${[...new Set(legacyCatalogUsage)].join(", ")}`);
  }

  // LAW 4 — 100% Barrel Export Parity in packages/ui/src/index.ts
  const uiIndex = readUtf8("packages/ui/src/index.ts");
  const componentsDir = path.join(root, "packages/ui/src/components");
  const componentFiles = fs
    .readdirSync(componentsDir)
    .filter((file) => file.endsWith(".tsx"))
    .sort();
  const missingExports = [];
  const unwiredPixelFx = [];
  const hexInUiComponents = [];

  for (const file of componentFiles) {
    const stem = file.replace(/\.tsx$/, "");
    if (!uiIndex.includes(`./components/${stem}.js`)) {
      missingExports.push(file);
    }
    const content = fs.readFileSync(path.join(componentsDir, file), "utf8");
    // ISS-0054: delegate components may count the Button primitive they
    // import as their FX carrier — but only a real `./button.js` import, not
    // an incidental "Button" substring such as `HTMLButtonElement`.
    const isWired =
      /useComponentPixelFx|PixelFxCanvas|PixelFxComponentLayer|PixelFxTransitionCurtain|data-pixelfx|from "\.\/button\.js"/.test(
        content,
      );
    if (!isWired) unwiredPixelFx.push(file);
    if (/#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\s*\(/.test(content)) {
      hexInUiComponents.push(file);
    }
  }
  if (missingExports.length > 0) {
    failures.push(`[LAW 4] Component files missing from packages/ui/src/index.ts: ${missingExports.join(", ")}`);
  }

  // LAW 5 — 100% PixelFX Coverage & Zero Raw Hex in UI Components and Empire Hero/Worlds
  if (unwiredPixelFx.length > 0) {
    failures.push(`[LAW 5] Components missing PixelFX wiring: ${unwiredPixelFx.join(", ")}`);
  }
  if (hexInUiComponents.length > 0) {
    failures.push(`[LAW 5] Hardcoded color literals in UI component TSX: ${hexInUiComponents.join(", ")}`);
  }
  for (const appFile of [
    "apps/ui-catalog/src/EmpireOfLightHero.tsx",
    "apps/ui-catalog/src/empireWorldsData.ts",
    "apps/ui-catalog/src/empireDb.ts",
    "apps/ui-catalog/src/empireI18n.ts",
    "apps/ui-catalog/src/empireCrayonIdb.ts",
    "apps/ui-catalog/src/EmpireAiClient.ts",
    "apps/ui-catalog/src/EmpireAiAssistPanel.tsx",
    "apps/ui-catalog/src/EmpireStoreContext.tsx",
    "apps/ui-catalog/src/EmpireAuthDialog.tsx",
    "apps/ui-catalog/src/EmpireShellHeader.tsx",
    "apps/ui-catalog/src/EmpireCommandPalette.tsx",
    "apps/ui-catalog/src/EmpireNotificationsDrawer.tsx",
    "apps/ui-catalog/src/EmpireMobileBottomNav.tsx",
    "apps/ui-catalog/src/EmpireWorldWorkspace.tsx",
    "apps/ui-catalog/src/EmpireWorldStudios.tsx",
    "apps/ui-catalog/src/EmpireCommunityApp.tsx",
    "apps/ui-catalog/src/EmpireAdminDashboard.tsx",
    "apps/ui-catalog/src/SdkQuickstartSection.tsx",
    "apps/ui-catalog/src/usePwaInstall.tsx",
  ]) {
    const src = readUtf8(appFile);
    const hits = src.match(/#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\s*\([^)]+\)/g) ?? [];
    if (hits.length > 0) {
      failures.push(`[LAW 5] Hardcoded color literals in ${appFile}: ${[...new Set(hits)].join(", ")}`);
    }
  }

  // LAW 6 — Single Zero-Config Entrypoints (styles.css, MoonWitnessProvider+TooltipProvider, empire-pack.json)
  const uiPkg = JSON.parse(readUtf8("packages/ui/package.json"));
  if (!fs.existsSync(path.join(root, "packages/ui/styles.css")) || !uiPkg.exports?.["./styles.css"]) {
    failures.push("[LAW 6] Missing single zero-config CSS entry @moonwitness/ui/styles.css");
  }
  const providerSrc = readUtf8("packages/ui/src/provider.tsx");
  for (const required of ["ThemeProvider", "PixelFxProvider", "SoundProvider", "TooltipProvider"]) {
    if (!providerSrc.includes(required)) {
      failures.push(`[LAW 6] MoonWitnessProvider missing ${required}`);
    }
  }
  const assetsPkg = JSON.parse(readUtf8("packages/assets/package.json"));
  if (
    !fs.existsSync(path.join(root, "packages/assets/empire-pack.json")) ||
    !assetsPkg.exports?.["./empire-pack.json"]
  ) {
    failures.push("[LAW 6] Missing centralized @moonwitness/assets/empire-pack.json export");
  }

  // LAW 7 — 100% Asset Manifest Integrity & Zero Stray Asset Folders
  if (fs.existsSync(path.join(root, "src/assets/images"))) {
    failures.push("[LAW 7] Stray src/assets/images directory detected; all brand artwork belongs in packages/assets");
  }
  const manifest = JSON.parse(readUtf8("packages/assets/manifest.json"));
  const manifestPaths = new Set((manifest.assets ?? []).map((a) => a.path));
  const missingAssetsOnDisk = [];
  for (const rel of manifestPaths) {
    if (!fs.existsSync(path.join(root, "packages/assets", rel))) {
      missingAssetsOnDisk.push(rel);
    }
  }
  if (missingAssetsOnDisk.length > 0) {
    failures.push(`[LAW 7] Manifest entries missing on disk (${missingAssetsOnDisk.length}): ${missingAssetsOnDisk.slice(0, 5).join(", ")}`);
  }

  const empirePack = JSON.parse(readUtf8("packages/assets/empire-pack.json"));
  for (const item of [...(empirePack.stickers ?? []), ...(empirePack.illustrations ?? [])]) {
    if (!manifestPaths.has(item.path)) {
      failures.push(`[LAW 7] empire-pack.json entry missing from manifest.json: ${item.path}`);
    }
    if (!fs.existsSync(path.join(root, "packages/assets", item.path))) {
      failures.push(`[LAW 7] empire-pack.json file missing on disk: ${item.path}`);
    }
  }

  // Verify no unmanifested media files exist inside curated empire asset directories
  for (const curatedDir of [
    "packages/assets/illustrations/empire",
    "packages/assets/illustrations/empire-pack",
  ]) {
    for (const fullPath of collectFilesRecursive(path.join(root, curatedDir))) {
      const rel = path.relative(path.join(root, "packages/assets"), fullPath).replaceAll("\\", "/");
      if (!manifestPaths.has(rel)) {
        failures.push(`[LAW 7] Unmanifested orphan asset in ${curatedDir}: ${rel}`);
      }
    }
  }

  // LAW 8 — 100% Bilingual EN/ID i18n Key Parity
  const i18nSrc = readUtf8("apps/ui-catalog/src/empireI18n.ts");
  const enBlockMatch = i18nSrc.match(/\ben\s*:\s*\{([\s\S]*?)\n  \},/);
  const idBlockMatch = i18nSrc.match(/\bid\s*:\s*\{([\s\S]*?)\n  \},/);
  if (!enBlockMatch || !idBlockMatch) {
    failures.push("[LAW 8] Could not locate en/id dictionaries in apps/ui-catalog/src/empireI18n.ts");
  } else {
    const extractKeys = (block) =>
      new Set([...block.matchAll(/"([a-zA-Z0-9_.-]+)"\s*:/g)].map((m) => m[1]));
    const enKeys = extractKeys(enBlockMatch[1]);
    const idKeys = extractKeys(idBlockMatch[1]);
    const missingInId = [...enKeys].filter((k) => !idKeys.has(k));
    const missingInEn = [...idKeys].filter((k) => !enKeys.has(k));
    if (missingInId.length > 0) {
      failures.push(`[LAW 8] EN keys missing in ID dictionary: ${missingInId.slice(0, 6).join(", ")}`);
    }
    if (missingInEn.length > 0) {
      failures.push(`[LAW 8] ID keys missing in EN dictionary: ${missingInEn.slice(0, 6).join(", ")}`);
    }
    if (enKeys.size < 40) {
      failures.push(`[LAW 8] Bilingual dictionary too small (${enKeys.size} keys)`);
    }
  }

  // LAW 9 — Security Boundary Guard (Zero Client Gemini SDK/Keys & Zero Unsafe HTML Injection in Empire Modules)
  for (const clientDir of ["apps/ui-catalog/src", "packages/ui/src"]) {
    for (const fullPath of collectFilesRecursive(path.join(root, clientDir))) {
      if (!/\.(?:ts|tsx|js|jsx)$/.test(fullPath)) continue;
      if (fullPath.endsWith(".test.ts") || fullPath.endsWith(".test.tsx")) continue;
      const content = fs.readFileSync(fullPath, "utf8");
      const rel = path.relative(root, fullPath).replaceAll("\\", "/");
      if (/@google\/genai/.test(content)) {
        failures.push(`[LAW 9] Client file imports @google/genai (must stay server-side): ${rel}`);
      }
      if (/GEMINI_API_KEY/.test(content)) {
        failures.push(`[LAW 9] Client file references GEMINI_API_KEY: ${rel}`);
      }
      if (/^apps\/ui-catalog\/src\/(?:Empire|SdkQuickstart)/.test(rel) && /dangerouslySetInnerHTML/.test(content)) {
        failures.push(`[LAW 9] Unsafe dangerouslySetInnerHTML in Empire component: ${rel}`);
      }
    }
  }

  // LAW 10 — External SDK Consumer Readiness & PWA Installable Icon Set
  for (const exportKey of [".", "./styles.css", "./styles/tokens.css", "./pixelfx"]) {
    if (!uiPkg.exports?.[exportKey]) {
      failures.push(`[LAW 10] @moonwitness/ui package.json missing public export "${exportKey}"`);
    }
  }
  for (const builtArtifact of [
    "packages/ui/dist/index.js",
    "packages/ui/dist/index.d.ts",
    "packages/ui/styles.css",
    "packages/ui/src/styles/tokens.css",
    "packages/ui/src/styles/xv-primitives.css",
  ]) {
    if (!fs.existsSync(path.join(root, builtArtifact))) {
      failures.push(`[LAW 10] Missing @moonwitness/ui distributable artifact: ${builtArtifact}`);
    }
  }
  for (const iconFile of [
    "apps/ui-catalog/public/pwa-192x192.png",
    "apps/ui-catalog/public/pwa-512x512.png",
    "apps/ui-catalog/public/pwa-maskable-512x512.png",
    "apps/ui-catalog/public/apple-touch-icon.png",
  ]) {
    if (!fs.existsSync(path.join(root, iconFile))) {
      failures.push(`[LAW 10] Missing PWA icon asset: ${iconFile}`);
    }
  }

  if (failures.length > 0) {
    console.error("\nMoonWitness Design System Constitution Audit FAILED:\n");
    for (const msg of failures) {
      console.error(`  ✗ ${msg}`);
    }
    process.exit(1);
  }

  console.log(
    `MoonWitness Constitution Audit passed (10/10 laws · ${componentFiles.length}/${componentFiles.length} components exported & PixelFX-wired · ${manifestPaths.size} manifest assets verified).`,
  );
}

run("bunx", ["tsc", "-p", "packages/ui/tsconfig.json", "--noEmit"]);
run("bunx", ["tsc", "-p", "apps/ui-catalog/tsconfig.json", "--noEmit"]);
runConstitutionAudit();

console.log("MoonWitness workspace lint and typecheck passed.");
