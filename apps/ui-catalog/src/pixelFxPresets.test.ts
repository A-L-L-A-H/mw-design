import test from "node:test";
import assert from "node:assert/strict";
import {
  EMPIRE_PIXELFX_PALETTES,
  PIXELFX_STUDIO_CATALOG,
  WORLD_PIXELFX_MAP,
  buildPixelFxSnippet,
  resolveEmpirePalette,
  searchEmpireRegistry,
} from "../../../packages/ui/src/pixelfx-registry.js";

test("all 9 worlds map to valid pixelfx effects and known Empire palettes", () => {
  const expectedWorlds = [
    "moonwitness",
    "arsy",
    "human-pen",
    "sidra",
    "rocksoul-dx",
    "crayon",
    "sin-can",
    "mythos",
    "angel-with-shotgun",
  ];
  assert.equal(Object.keys(WORLD_PIXELFX_MAP).length, 9);
  for (const worldId of expectedWorlds) {
    const cfg = WORLD_PIXELFX_MAP[worldId];
    assert.ok(cfg, `Missing preset for ${worldId}`);
    assert.match(cfg.effectId, /^[a-z]+\/[a-z-]+$/);
    const paletteEntry = EMPIRE_PIXELFX_PALETTES.find(
      (p) => p.id === cfg.paletteId,
    );
    assert.ok(paletteEntry, `Unknown palette ${cfg.paletteId} for ${worldId}`);
  }
});

test("Empire palettes contain valid hex colors when non-default", () => {
  assert.equal(resolveEmpirePalette("default"), undefined);
  for (const palette of EMPIRE_PIXELFX_PALETTES) {
    if (palette.id === "default") continue;
    assert.ok(Array.isArray(palette.colors) && palette.colors.length >= 4);
    for (const hex of palette.colors!) {
      assert.match(hex, /^#[0-9a-f]{6}$/i);
    }
  }
});

test("studio catalog covers ambient, world, and transition categories without duplicates", () => {
  const ids = new Set(PIXELFX_STUDIO_CATALOG.map((item) => item.id));
  assert.equal(ids.size, PIXELFX_STUDIO_CATALOG.length);
  assert.ok(ids.has("weather/shooting-stars"));
  assert.ok(ids.has("weather/cherry-blossoms"));
  assert.ok(ids.has("transitions/glitch-wipe"));
  assert.ok(ids.has("explosions/cartoon-pow"));
});

test("searchEmpireRegistry matches both Nine Worlds and DOCS sections cleanly", () => {
  const worlds = [
    {
      id: "rocksoul-dx",
      num: "05",
      name: "ROCKSOUL DX",
      summary: "Shonen combat FX",
      sectionId: "anime-fx-lab",
      sectionLabel: "Anime FX Lab",
      lines: ["Play · Create", "Dream · Build"],
    },
    {
      id: "sidra",
      num: "04",
      name: "SIDRA",
      summary: "Tree of knowledge depth",
      sectionId: "scene-environment-inspector",
      sectionLabel: "Scene Depth Inspector",
      lines: ["Connect · Explore"],
    },
  ];
  const sections = [
    {
      id: "fx-lab",
      label: "FX Lab — PixelFX & Soundscape",
      description: "Live procedural pixel effects and transitions",
    },
    {
      id: "foundations",
      label: "Foundations",
      description: "Semantic color tokens",
    },
  ];

  assert.deepEqual(searchEmpireRegistry("   ", worlds, sections), []);

  const rocksoulHits = searchEmpireRegistry("rocksoul", worlds, sections);
  assert.equal(rocksoulHits.length, 1);
  assert.equal(rocksoulHits[0].kind, "world");
  assert.equal(rocksoulHits[0].targetSectionId, "anime-fx-lab");

  const fxHits = searchEmpireRegistry("pixelfx", worlds, sections);
  assert.equal(fxHits.length, 1);
  assert.equal(fxHits[0].kind, "docs");
  assert.equal(fxHits[0].targetSectionId, "fx-lab");
});

test("buildPixelFxSnippet generates valid ES module code with optional palette and flip", () => {
  const code = buildPixelFxSnippet(
    "explosions/cartoon-pow",
    "neon-magenta",
    7,
    true,
  );
  assert.match(code, /import \* as effect from "pixelfx\/fx\/explosions\/cartoon-pow"/);
  assert.match(code, /seed: 7,/);
  assert.match(code, /flip: true,/);
  assert.match(code, /#ff148a/);
  assert.match(code, /composite\(frame, imageData\.data, null\)/);
});
