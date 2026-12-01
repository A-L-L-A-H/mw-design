import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  COMPONENT_PIXELFX_MAP,
  EMPIRE_PIXELFX_PALETTES,
  PIXELFX_STUDIO_CATALOG,
  SCENE_PARTICLE_PIXELFX_MAP,
  SCENE_TRANSITION_PIXELFX_MAP,
  UI_INTERACTION_PIXELFX_PRESETS,
  WORLD_PIXELFX_MAP,
  buildPixelFxSnippet,
  resolveButtonPixelFxLifecycle,
  resolveComponentFxProp,
  resolveComponentPixelFx,
  resolveEmpirePalette,
  resolveInteractionFx,
  resolveSceneParticleFx,
  resolveSceneTransitionFx,
  searchEmpireRegistry,
  type ButtonFxMode,
  type ComponentFxKind,
  type PixelFxInteractionPreset,
} from "../src/pixelfx-registry";
import { cn } from "../src/utils";
import {
  CORE_DESIGN_TOKENS,
  collectActiveDesignTokens,
  formatTokensAsCss,
  formatTokensAsJson,
  formatTokensAsTailwindTheme,
} from "../src/token-exporter";

const knownPaletteIds = new Set(EMPIRE_PIXELFX_PALETTES.map((p) => p.id));

test("centralized Empire palettes expose valid hex stops when non-default", () => {
  assert.ok(EMPIRE_PIXELFX_PALETTES.length >= 6);

  for (const preset of EMPIRE_PIXELFX_PALETTES) {
    const resolved = resolveEmpirePalette(preset.id);
    if (preset.id === "default") {
      assert.equal(resolved, undefined);
    } else {
      assert.ok(Array.isArray(resolved) && resolved.length >= 4);
      for (const hex of resolved) {
        assert.match(hex, /^#[0-9a-f]{6}$/i);
      }
    }
  }
});

test("all 9 worlds map to valid PixelFX effects and registered Empire palettes", () => {
  const worlds = Object.values(WORLD_PIXELFX_MAP);
  assert.equal(worlds.length, 9);

  for (const world of worlds) {
    assert.match(world.effectId, /^[a-z0-9-]+\/[a-z0-9-]+$/);
    assert.ok(knownPaletteIds.has(world.paletteId));
    assert.ok(world.speed > 0);
  }
});

test("UI interaction presets map raw Button/Card bursts to valid effects and palettes", () => {
  const presetKeys = Object.keys(
    UI_INTERACTION_PIXELFX_PRESETS,
  ) as PixelFxInteractionPreset[];
  assert.equal(presetKeys.length, 7);

  for (const key of presetKeys) {
    const resolved = resolveInteractionFx(key);
    assert.equal(resolved.id, key);
    assert.match(resolved.effectId, /^[a-z0-9-]+\/[a-z0-9-]+$/);
    assert.ok(knownPaletteIds.has(resolved.paletteId));
    assert.ok(resolved.speed > 0);
    assert.ok(resolved.lightK >= 1);
  }
});

test("all 82 component kinds in COMPONENT_PIXELFX_MAP resolve valid PixelFX effects and variant overrides", () => {
  const kinds = Object.keys(COMPONENT_PIXELFX_MAP) as ComponentFxKind[];
  assert.equal(kinds.length, 82);

  for (const kind of kinds) {
    const cfg = resolveComponentPixelFx(kind);
    assert.equal(cfg.kind, kind);
    assert.match(cfg.effectId, /^[a-z0-9-]+\/[a-z0-9-]+$/);
    assert.ok(knownPaletteIds.has(cfg.paletteId));
    assert.ok(["burst", "hover", "ambient"].includes(cfg.mode));
    assert.ok(cfg.speed > 0);
    assert.ok(cfg.lightK >= 1);
  }

  assert.equal(resolveComponentPixelFx("button", "destructive").effectId, "scifi/glitch");
  assert.equal(resolveComponentPixelFx("button", "magenta").paletteId, "neon-magenta");
  assert.equal(resolveComponentPixelFx("button", "outline").paletteId, "cyber-cyan");
  assert.equal(resolveComponentPixelFx("alert", "success").effectId, "nature/healing-bloom");
  assert.equal(resolveComponentPixelFx("alert", "destructive").effectId, "scifi/glitch");
  assert.equal(resolveComponentPixelFx("badge", "warning").effectId, "holy/sunburst");
  assert.equal(resolveComponentPixelFx("card", "ink").effectId, "shadow/eclipse");
  assert.equal(resolveComponentPixelFx("quest-card", "completed").effectId, "ui/confetti");
  assert.equal(resolveComponentPixelFx("loot-reveal-card", "mythic").paletteId, "neon-magenta");
  assert.equal(resolveComponentPixelFx("stat-gauge", "mp").paletteId, "cyber-cyan");
  assert.equal(resolveComponentPixelFx("onomatopoeia", "electric").effectId, "lightning/tesla-coil");
  assert.equal(resolveComponentPixelFx("cartoon-rig", "shock").mode, "ambient");

  // Spot-check newly registered Wave 1/2 overlay, form, data, and media kinds
  for (const requiredKind of [
    "accordion",
    "confirm-dialog",
    "dropdown-menu",
    "sheet",
    "toast",
    "tooltip",
    "date-picker",
    "tag-input",
    "kanban-board",
    "table",
    "comic-theater",
    "sprite-player",
    "effects",
  ] as ComponentFxKind[]) {
    assert.ok(kinds.includes(requiredKind), `Missing ComponentFxKind: ${requiredKind}`);
  }
});

test("resolveComponentFxProp handles false, auto, interaction presets, and direct effect IDs", () => {
  assert.equal(resolveComponentFxProp("button", "default", false), null);

  const autoRes = resolveComponentFxProp("button", "destructive", "auto");
  assert.ok(autoRes);
  assert.equal(autoRes.effectId, "scifi/glitch");

  const presetRes = resolveComponentFxProp("card", "default", "cta-pow");
  assert.ok(presetRes);
  assert.equal(presetRes.effectId, "explosions/cartoon-pow");
  assert.equal(presetRes.paletteId, "neon-magenta");

  const directRes = resolveComponentFxProp("badge", "default", "holy/sunburst");
  assert.ok(directRes);
  assert.equal(directRes.effectId, "holy/sunburst");
});

test("resolveButtonPixelFxLifecycle resolves distinct ambient, hover, burst, and loading PixelFX stages per variant", () => {
  assert.equal(resolveButtonPixelFxLifecycle("default", false, "living"), null);

  const variants = [
    "default",
    "magenta",
    "destructive",
    "outline",
    "secondary",
    "ghost",
    "link",
  ] as const;
  const modes: readonly ButtonFxMode[] = ["living", "reactive", "burst"];

  for (const variant of variants) {
    for (const mode of modes) {
      const lifecycle = resolveButtonPixelFxLifecycle(variant, "auto", mode);
      assert.ok(lifecycle, `Expected lifecycle for ${variant}/${mode}`);
      assert.equal(lifecycle.mode, mode);
      assert.equal(lifecycle.ambient.mode, "ambient");
      assert.equal(lifecycle.hover.mode, "hover");
      assert.equal(lifecycle.burst.mode, "burst");
      assert.equal(lifecycle.loading.mode, "ambient");
      assert.ok(knownPaletteIds.has(lifecycle.ambient.paletteId));
      assert.ok(knownPaletteIds.has(lifecycle.hover.paletteId));
      assert.ok(knownPaletteIds.has(lifecycle.burst.paletteId));
      assert.ok(knownPaletteIds.has(lifecycle.loading.paletteId));
    }
  }

  const def = resolveButtonPixelFxLifecycle("default", "auto", "living")!;
  assert.equal(def.ambient.effectId, "weather/fireflies");
  assert.equal(def.hover.effectId, "lightning/spark-arc");
  assert.equal(def.burst.effectId, "explosions/cartoon-pow");
  assert.equal(def.loading.effectId, "arcane/magic-circle-cast");

  const mag = resolveButtonPixelFxLifecycle("magenta", "auto", "living")!;
  assert.equal(mag.ambient.effectId, "weather/aurora");
  assert.equal(mag.hover.effectId, "holy/sunburst");
  assert.equal(mag.burst.paletteId, "neon-magenta");

  const dest = resolveButtonPixelFxLifecycle("destructive", "auto", "living")!;
  assert.equal(dest.ambient.effectId, "scifi/glitch");
  assert.equal(dest.hover.effectId, "lightning/zap-hit");
  assert.equal(dest.loading.effectId, "scifi/glitch");

  const outline = resolveButtonPixelFxLifecycle("outline", "auto", "living")!;
  assert.equal(outline.ambient.effectId, "scifi/hologram");
  assert.equal(outline.hover.effectId, "lightning/tesla-coil");
  assert.equal(outline.ambient.paletteId, "cyber-cyan");

  const custom = resolveButtonPixelFxLifecycle("default", "holy-blessing", "living")!;
  assert.equal(custom.burst.effectId, "holy/blessing");
  assert.equal(custom.ambient.paletteId, "gold-scripture");
});

test("centralized cn() utility and token-exporter maintain canonical Empire token parity", () => {
  assert.equal(cn("mw-btn", false, undefined, null, "is-active", ""), "mw-btn is-active");

  const magentaToken = CORE_DESIGN_TOKENS.find((t) => t.cssVariable === "--mw-magenta");
  const cyanToken = CORE_DESIGN_TOKENS.find((t) => t.cssVariable === "--mw-cyan");
  const yellowToken = CORE_DESIGN_TOKENS.find((t) => t.cssVariable === "--mw-yellow");
  assert.equal(magentaToken?.value.toLowerCase(), "#ff2e88");
  assert.equal(cyanToken?.value.toLowerCase(), "#00b8f0");
  assert.equal(yellowToken?.value.toLowerCase(), "#ffe031");

  const snapshot = collectActiveDesignTokens(null);
  const cssOut = formatTokensAsCss(snapshot);
  // Headless (no DOM): readTokenGroup falls back to self-referential var() output.
  // Literal resolution happens in-browser via getComputedStyle; the canonical
  // literals are asserted on CORE_DESIGN_TOKENS above.
  assert.match(cssOut, /--mw-magenta:\s*var\(--mw-magenta\);/i);
  assert.match(cssOut, /--mw-cyan:\s*var\(--mw-cyan\);/i);

  const jsonOut = JSON.parse(formatTokensAsJson(snapshot));
  assert.equal(jsonOut.colors["--mw-magenta"].toLowerCase(), "var(--mw-magenta)");

  const tailwindOut = formatTokensAsTailwindTheme(snapshot);
  assert.match(tailwindOut, /@theme/);
  assert.match(tailwindOut, /--color-mw-magenta:\s*var\(--mw-magenta\);/i);
});

test("SceneParticles resolver scales speed and opacity consistently across intensities", () => {
  const presets = Object.keys(SCENE_PARTICLE_PIXELFX_MAP) as Array<
    keyof typeof SCENE_PARTICLE_PIXELFX_MAP
  >;
  assert.deepEqual(presets.sort(), ["dust", "rain", "sparks", "stars"]);

  for (const preset of presets) {
    const subtle = resolveSceneParticleFx(preset, "subtle");
    const medium = resolveSceneParticleFx(preset, "medium");
    const intense = resolveSceneParticleFx(preset, "intense");

    assert.equal(subtle.effectId, medium.effectId);
    assert.equal(medium.effectId, intense.effectId);
    assert.ok(subtle.speed < medium.speed);
    assert.ok(medium.speed < intense.speed);
    assert.ok(subtle.opacity < medium.opacity);
    assert.ok(medium.opacity < intense.opacity);
  }
});

test("ComicSceneTransition resolver maps every comic transition variant to a PixelFX wipe", () => {
  const variants = Object.keys(SCENE_TRANSITION_PIXELFX_MAP) as Array<
    keyof typeof SCENE_TRANSITION_PIXELFX_MAP
  >;
  assert.deepEqual(variants.sort(), [
    "cut-impact",
    "ink-wipe",
    "panel-reveal",
    "soft",
  ]);

  for (const variant of variants) {
    const config = resolveSceneTransitionFx(variant);
    assert.ok(
      config.effectId.startsWith("transitions/"),
      `Expected transitions/* for ${variant}, got ${config.effectId}`,
    );
    assert.ok(knownPaletteIds.has(config.paletteId));
    assert.ok(config.speed > 0);
  }
});

test("studio catalog includes all weather, interaction, and transition modules without duplicates", () => {
  const ids = PIXELFX_STUDIO_CATALOG.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.includes("weather/rain"));
  assert.ok(ids.includes("weather/fireflies"));
  assert.ok(ids.includes("transitions/diamond-wipe"));
  assert.ok(ids.length >= 20);
});

test("buildPixelFxSnippet generates valid ES module code with palette and flip", () => {
  const snippet = buildPixelFxSnippet(
    "weather/shooting-stars",
    "empire-yellow",
    42,
    true,
  );

  assert.match(snippet, /import \{ createFrame, clearFrame, createFx, composite \} from "pixelfx";/);
  assert.match(snippet, /import \* as effect from "pixelfx\/fx\/weather\/shooting-stars";/);
  assert.match(snippet, /seed: 42/);
  assert.match(snippet, /flip: true/);
  assert.match(snippet, /palette:/);
});

test("searchEmpireRegistry matches both Nine Worlds and DOCS sections", () => {
  const hits = searchEmpireRegistry(
    "moon",
    [
      {
        id: "moonwitness",
        num: "01",
        name: "MoonWitness",
        summary: "Stories and archive",
        sectionId: "playground",
        sectionLabel: "Playground",
        lines: ["Stories", "Archive"],
      },
    ],
    [
      {
        id: "tokens",
        label: "Moon Tokens",
        description: "Empire color palette",
      },
    ],
  );

  assert.equal(hits.length, 2);
  assert.ok(hits.some((hit) => hit.kind === "world" && hit.worldId === "moonwitness"));
  assert.ok(hits.some((hit) => hit.kind === "docs" && hit.targetSectionId === "tokens"));
});

test("100% of component files in packages/ui/src/components are PixelFX-wired", () => {
  const repoRoot = path.resolve(import.meta.dirname, "../../..");
  const componentsDir = path.join(repoRoot, "packages/ui/src/components");
  const files = fs
    .readdirSync(componentsDir)
    .filter((file) => file.endsWith(".tsx"))
    .sort();

  assert.ok(files.length >= 70, `Expected >= 70 component files, got ${files.length}`);

  const unwired: string[] = [];
  for (const file of files) {
    const content = fs.readFileSync(path.join(componentsDir, file), "utf8");
    const isWired =
      /useComponentPixelFx|PixelFxCanvas|PixelFxComponentLayer|PixelFxTransitionCurtain|data-pixelfx|Button/.test(
        content,
      );
    if (!isWired) unwired.push(file);
  }

  assert.deepEqual(
    unwired,
    [],
    `Found component files not wired with PixelFX: ${unwired.join(", ")}`,
  );
});

test(":root CSS tokens and .mw-ui-* classes enforce zero raw hex/rgba/hsla drift and full CSS variable parity", () => {
  const repoRoot = path.resolve(import.meta.dirname, "../../..");
  const tokensCss = fs.readFileSync(
    path.join(repoRoot, "packages/ui/src/styles/tokens.css"),
    "utf8",
  );
  const componentsCss = fs.readFileSync(
    path.join(repoRoot, "packages/ui/src/styles/components.css"),
    "utf8",
  );
  const catalogCss = fs.readFileSync(
    path.join(repoRoot, "apps/ui-catalog/src/styles.css"),
    "utf8",
  );
  const xvPrimitivesCss = fs.readFileSync(
    path.join(repoRoot, "packages/ui/src/styles/xv-primitives.css"),
    "utf8",
  );

  // Central palette anchors & derived aliases in tokens.css (re-verified against src/styles 2026-12-02)
  assert.match(tokensCss, /--mw-signal-blue:\s*#00b8f0;/i);
  assert.match(tokensCss, /--mw-cyan:\s*var\(--mw-signal-blue\);/);
  assert.match(tokensCss, /--mw-magenta:\s*#ff2e88;/i);
  assert.match(tokensCss, /--mw-yellow:\s*#ffe031;/i);
  assert.match(tokensCss, /--mw-surface-muted:\s*var\(--mw-muted\);/);
  assert.match(tokensCss, /--mw-chart-2:\s*#ff2e88;/i);
  assert.match(tokensCss, /--mw-comic-border-width:\s*2px;/);
  assert.match(tokensCss, /--mw-motion-fast:\s*120ms;/);

  // Catalog :root aliases must bind strictly to --mw-* tokens
  assert.match(catalogCss, /--catalog-ink:\s*var\(--mw-ink\);/);
  assert.match(catalogCss, /--catalog-paper:\s*var\(--mw-paper\);/);
  assert.match(catalogCss, /--catalog-magenta:\s*var\(--mw-magenta\);/);
  assert.match(catalogCss, /--catalog-cyan:\s*var\(--mw-cyan\);/);
  assert.match(catalogCss, /--catalog-hot-pink:\s*var\(--mw-magenta\);/);
  assert.match(catalogCss, /--catalog-font-display:\s*var\(--mw-font-display\);/);
  assert.match(catalogCss, /--catalog-font-sans:\s*var\(--mw-font-sans\);/);

  assert.match(catalogCss, /--color-ink:\s*var\(--mw-ink\);/);
  assert.match(catalogCss, /--color-paper:\s*var\(--mw-paper\);/);
  assert.match(catalogCss, /--color-magenta:\s*var\(--mw-magenta\);/);
  assert.match(catalogCss, /--color-cyan:\s*var\(--mw-cyan\);/);

  // A11y & Global FX kill-switch gates in components.css
  assert.match(componentsCss, /:focus-visible/);
  assert.match(componentsCss, /prefers-reduced-motion:\s*reduce/);
  assert.match(componentsCss, /\[data-reduced-motion="true"\]/);
  // xv-primitives.css must stay wired into the shipped components bundle (ISS-0051).
  assert.match(componentsCss, /@import "\.\/xv-primitives\.css";/);

  const stripComments = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, "");
  const tokensNoComments = stripComments(tokensCss);
  const catalogNoComments = stripComments(catalogCss);
  const componentsNoComments = stripComments(componentsCss);
  const xvPrimitivesNoComments = stripComments(xvPrimitivesCss);

  // Zero raw hex or URL-encoded %23 hex values in styles.css and components.css
  const catalogRawHexes = catalogNoComments.match(/(?:#|%23)[0-9a-fA-F]{3,8}\b/g) ?? [];
  assert.deepEqual(
    catalogRawHexes,
    [],
    `Found unexpected raw hex values in apps/ui-catalog/src/styles.css: ${catalogRawHexes.join(", ")}`,
  );

  const componentsRawHexes = componentsNoComments.match(/(?:#|%23)[0-9a-fA-F]{3,8}\b/g) ?? [];
  assert.deepEqual(
    componentsRawHexes,
    [],
    `Found unexpected raw hex values in packages/ui/src/styles/components.css: ${componentsRawHexes.join(", ")}`,
  );

  const xvRawHexes = xvPrimitivesNoComments.match(/(?:#|%23)[0-9a-fA-F]{3,8}/g) ?? [];
  assert.deepEqual(
    xvRawHexes,
    [],
    `Found unexpected raw hex values in packages/ui/src/styles/xv-primitives.css: ${xvRawHexes.join(", ")}`,
  );

  // Zero raw functional color literals (rgb/rgba/hsl/hsla/hwb/lab/lch/oklab/oklch) across ALL three stylesheets
  const functionalColorRe = /\b(?:rgba?|hsla?|hwb|oklab|oklch|lab|lch)\s*\([^)]+\)/gi;
  assert.deepEqual(
    catalogNoComments.match(functionalColorRe) ?? [],
    [],
    "Found raw functional color literals in apps/ui-catalog/src/styles.css",
  );
  assert.deepEqual(
    componentsNoComments.match(functionalColorRe) ?? [],
    [],
    "Found raw functional color literals in packages/ui/src/styles/components.css",
  );
  assert.deepEqual(
    xvPrimitivesNoComments.match(functionalColorRe) ?? [],
    [],
    "Found raw functional color literals in packages/ui/src/styles/xv-primitives.css",
  );
  assert.deepEqual(
    tokensNoComments.match(functionalColorRe) ?? [],
    [],
    "Found raw functional color literals in packages/ui/src/styles/tokens.css",
  );

  // Zero legacy --catalog-* color variable usages in style rules (use official --mw-* tokens directly)
  const legacyCatalogColorUsage =
    catalogNoComments.match(/var\(--catalog-(?:ink|paper|magenta|cyan|yellow|hot-pink|grid-a|grid-b)\b/g) ?? [];
  assert.deepEqual(
    legacyCatalogColorUsage,
    [],
    `Replace legacy --catalog-* color variables with official --mw-* tokens: ${legacyCatalogColorUsage.join(", ")}`,
  );

  // Zero raw CSS named color literals (white/black/red/blue/etc.) on color properties in styles.css & components.css
  const namedColorPropRe =
    /(?:^|[;{\n])\s*(?:color|background|background-color|border-color|outline-color|fill|stroke|caret-color|accent-color)\s*:\s*(?:white|black|red|blue|green|yellow|cyan|magenta|pink|purple|orange|gold|gray|grey|silver)\b/gi;
  assert.deepEqual(
    catalogNoComments.match(namedColorPropRe) ?? [],
    [],
    "Found hardcoded CSS named color literals in apps/ui-catalog/src/styles.css",
  );
  assert.deepEqual(
    componentsNoComments.match(namedColorPropRe) ?? [],
    [],
    "Found hardcoded CSS named color literals in packages/ui/src/styles/components.css",
  );
  assert.deepEqual(
    xvPrimitivesNoComments.match(namedColorPropRe) ?? [],
    [],
    "Found hardcoded CSS named color literals in packages/ui/src/styles/xv-primitives.css",
  );

  // Empire of Light identity is catalog-scoped (not a package skin in src/styles/tokens.css):
  // verify its dark mode engages both .dark and [data-theme="dark"] with the full palette.
  assert.match(catalogNoComments, /:root\.dark\[data-skin="empire-of-light"\]\s+\.catalog-shell/);
  assert.match(catalogNoComments, /:root\[data-skin="empire-of-light"\]\[data-theme="dark"\]\s+\.catalog-shell/);

  const empireDarkStart = catalogNoComments.indexOf(':root.dark[data-skin="empire-of-light"] .catalog-shell');
  const empireDarkEnd = catalogNoComments.indexOf(".pixelfx-studio {");
  assert.ok(empireDarkStart > 0 && empireDarkEnd > empireDarkStart, "Missing Empire of Light dark mode section in styles.css");
  const empireDarkSection = catalogNoComments.slice(empireDarkStart, empireDarkEnd);
  for (const requiredToken of ["--mw-ink", "--mw-paper", "--mw-magenta", "--mw-cyan", "--mw-moon"]) {
    assert.ok(
      empireDarkSection.includes(`var(${requiredToken}`),
      `Empire of Light dark mode section in styles.css must use ${requiredToken}`,
    );
  }

  // Zero undefined var(--mw-*) references across styles.css and components.css.
  // Definitions include component-scoped hooks: properties declared in the shipped
  // component stylesheet or set inline by components at runtime.
  const definedTokens = new Set<string>();
  for (const m of tokensNoComments.matchAll(/(--mw-[a-zA-Z0-9-]+)\s*:/g)) {
    definedTokens.add(m[1]);
  }
  for (const m of componentsNoComments.matchAll(/(--mw-[a-zA-Z0-9-]+)\s*:/g)) {
    definedTokens.add(m[1]);
  }
  for (const m of xvPrimitivesNoComments.matchAll(/(--mw-[a-zA-Z0-9-]+)\s*:/g)) {
    definedTokens.add(m[1]);
  }
  const collectSources = (dir: string, out: string[] = []): string[] => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) collectSources(full, out);
      else if (entry.isFile()) out.push(full);
    }
    return out;
  };
  const addInlineDefinitions = (dir: string, into: Set<string>) => {
    for (const file of collectSources(dir)) {
      if (!file.endsWith(".ts") && !file.endsWith(".tsx")) continue;
      const source = fs.readFileSync(file, "utf8");
      for (const m of source.matchAll(/["'`](--mw-[a-zA-Z0-9-]+)["'`]\s*:/g)) into.add(m[1]);
      for (const m of source.matchAll(/setProperty\(\s*["'`](--mw-[a-zA-Z0-9-]+)["'`]/g)) into.add(m[1]);
    }
  };
  addInlineDefinitions(path.join(repoRoot, "packages/ui/src"), definedTokens);
  const catalogDefinedTokens = new Set<string>(definedTokens);
  for (const m of catalogNoComments.matchAll(/(--mw-[a-zA-Z0-9-]+)\s*:/g)) {
    catalogDefinedTokens.add(m[1]);
  }
  addInlineDefinitions(path.join(repoRoot, "apps/ui-catalog/src"), catalogDefinedTokens);
  const missingCatalogVars: string[] = [];
  for (const m of catalogNoComments.matchAll(/var\((--mw-[a-zA-Z0-9-]+)(?:\s*,[^)]+)?\)/g)) {
    if (!catalogDefinedTokens.has(m[1])) missingCatalogVars.push(m[1]);
  }
  const missingComponentVars: string[] = [];
  for (const m of componentsNoComments.matchAll(/var\((--mw-[a-zA-Z0-9-]+)(?:\s*,[^)]+)?\)/g)) {
    if (!definedTokens.has(m[1])) missingComponentVars.push(m[1]);
  }
  assert.deepEqual(
    [...new Set(missingCatalogVars)],
    [],
    "Undefined --mw-* tokens referenced in apps/ui-catalog/src/styles.css",
  );
  assert.deepEqual(
    [...new Set(missingComponentVars)],
    [],
    "Undefined --mw-* tokens referenced in packages/ui/src/styles/components.css",
  );
  const missingXvVars: string[] = [];
  for (const m of xvPrimitivesNoComments.matchAll(/var\((--mw-[a-zA-Z0-9-]+)(?:\s*,[^)]+)?\)/g)) {
    if (!definedTokens.has(m[1])) missingXvVars.push(m[1]);
  }
  assert.deepEqual(
    [...new Set(missingXvVars)],
    [],
    "Undefined --mw-* tokens referenced in packages/ui/src/styles/xv-primitives.css",
  );
});

test("unified @moonwitness/assets manifest registers all 11 Empire WebPs and 16 transparent PNG stickers with zero stray src/assets/images", () => {
  const repoRoot = path.resolve(import.meta.dirname, "../../..");
  const manifestPath = path.join(repoRoot, "packages/assets/manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
    assets: Array<{ path: string; kind: string; format: string; pack: string; status: string }>;
  };

  const expectedEmpireWebps = [
    "illustrations/empire/footer-sanctuary.webp",
    "illustrations/empire/hero-citadel.webp",
    "illustrations/empire/manga-eye.webp",
    "illustrations/empire/world-angel-silhouette.webp",
    "illustrations/empire/world-arsy-tower.webp",
    "illustrations/empire/world-crayon-kid.webp",
    "illustrations/empire/world-human-pen.webp",
    "illustrations/empire/world-mythos-hood.webp",
    "illustrations/empire/world-rocksoul-gamepad.webp",
    "illustrations/empire/world-sidra-tree.webp",
    "illustrations/empire/world-sin-can-book.webp",
  ];

  for (const relPath of expectedEmpireWebps) {
    const entry = manifest.assets.find((a) => a.path === relPath);
    assert.ok(entry, `Missing Empire WebP asset in manifest.json: ${relPath}`);
    assert.equal(entry.format, "webp");
    assert.equal(entry.pack, "empire-of-light");
    assert.equal(entry.status, "approved");

    const diskPath = path.join(repoRoot, "packages/assets", relPath);
    assert.ok(fs.existsSync(diskPath), `Missing Empire WebP asset on disk: ${diskPath}`);
    const bytes = fs.statSync(diskPath).size;
    assert.ok(bytes > 10_000 && bytes <= 220 * 1024, `Unexpected WebP size (${bytes}) for ${relPath}`);
  }

  const expectedEmpireStickers = [
    "illustrations/empire-pack/sticker-allah-com.png",
    "illustrations/empire-pack/sticker-empire-of-light.png",
    "illustrations/empire-pack/sticker-moon-witness.png",
    "illustrations/empire-pack/sticker-rocksoul-dx.png",
    "illustrations/empire-pack/sticker-the-nine-worlds.png",
    "illustrations/empire-pack/sticker-explore.png",
    "illustrations/empire-pack/sticker-create.png",
    "illustrations/empire-pack/sticker-learn.png",
    "illustrations/empire-pack/sticker-share.png",
    "illustrations/empire-pack/sticker-connect.png",
    "illustrations/empire-pack/sticker-dream.png",
    "illustrations/empire-pack/sticker-play.png",
    "illustrations/empire-pack/sticker-build.png",
    "illustrations/empire-pack/sticker-discover.png",
    "illustrations/empire-pack/sticker-journey.png",
    "illustrations/empire-pack/sticker-together.png",
  ];

  for (const relPath of expectedEmpireStickers) {
    const entry = manifest.assets.find((a) => a.path === relPath);
    assert.ok(entry, `Missing Empire PNG sticker in manifest.json: ${relPath}`);
    assert.equal(entry.kind, "sticker");
    assert.equal(entry.format, "png");
    assert.equal(entry.pack, "empire-of-light");
    assert.equal(entry.status, "approved");

    const diskPath = path.join(repoRoot, "packages/assets", relPath);
    assert.ok(fs.existsSync(diskPath), `Missing Empire PNG sticker on disk: ${diskPath}`);
    const bytes = fs.statSync(diskPath).size;
    assert.ok(bytes > 5_000 && bytes <= 64 * 1024, `Unexpected PNG sticker size (${bytes}) for ${relPath}`);
  }

  assert.equal(
    fs.existsSync(path.join(repoRoot, "src/assets/images")),
    false,
    "Stray /src/assets/images directory should be migrated into packages/assets/illustrations/empire/",
  );
});

test("MoonWitnessProvider, single styles.css entrypoint, 100% barrel export parity, and centralized empire-pack.json contract", () => {
  const repoRoot = path.resolve(import.meta.dirname, "../../..");
  const uiIndex = fs.readFileSync(path.join(repoRoot, "packages/ui/src/index.ts"), "utf8");
  const providerSrc = fs.readFileSync(path.join(repoRoot, "packages/ui/src/provider.tsx"), "utf8");
  const uiPkg = JSON.parse(
    fs.readFileSync(path.join(repoRoot, "packages/ui/package.json"), "utf8"),
  ) as { exports: Record<string, unknown> };
  const stylesEntry = fs.readFileSync(path.join(repoRoot, "packages/ui/styles.css"), "utf8");

  // Single zero-config provider bundles Theme + PixelFX + Sound + Tooltip
  assert.match(uiIndex, /export \* from "\.\/provider\.js";/);
  assert.match(providerSrc, /export function MoonWitnessProvider/);
  assert.match(providerSrc, /export const EmpireProvider/);
  assert.match(providerSrc, /ThemeProvider/);
  assert.match(providerSrc, /PixelFxProvider/);
  assert.match(providerSrc, /SoundProvider/);
  assert.match(providerSrc, /TooltipProvider/);

  // Single zero-config stylesheet entry point
  assert.equal(uiPkg.exports["./styles.css"], "./styles.css");
  assert.match(stylesEntry, /@import "\.\/src\/styles\/tokens\.css";/);
  assert.match(stylesEntry, /@import "\.\/src\/styles\/components\.css";/);

  // 100% component barrel export parity (every file in packages/ui/src/components/*.tsx)
  const componentsDir = path.join(repoRoot, "packages/ui/src/components");
  const componentFiles = fs
    .readdirSync(componentsDir)
    .filter((file) => file.endsWith(".tsx"))
    .sort();
  const missingExports = componentFiles.filter(
    (file) => !uiIndex.includes(`./components/${file.replace(/\.tsx$/, "")}.js`),
  );
  assert.deepEqual(
    missingExports,
    [],
    `Unexported UI component modules: ${missingExports.join(", ")}`,
  );

  // Zero hardcoded hex/rgba literals in Empire Hero & Worlds data
  for (const appFile of [
    "apps/ui-catalog/src/EmpireOfLightHero.tsx",
    "apps/ui-catalog/src/empireWorldsData.ts",
  ]) {
    const src = fs.readFileSync(path.join(repoRoot, appFile), "utf8");
    const hits = src.match(/#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\s*\([^)]+\)/g) ?? [];
    assert.deepEqual(hits, [], `Hardcoded colors found in ${appFile}: ${hits.join(", ")}`);
  }

  // Centralized empire-pack.json in @moonwitness/assets
  const empirePack = JSON.parse(
    fs.readFileSync(path.join(repoRoot, "packages/assets/empire-pack.json"), "utf8"),
  ) as {
    pack: string;
    stickers: Array<{ id: string; path: string }>;
    illustrations: Array<{ id: string; path: string }>;
  };
  assert.equal(empirePack.pack, "empire-of-light");
  assert.equal(empirePack.stickers.length, 16);
  assert.equal(empirePack.illustrations.length, 11);
});



