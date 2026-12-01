import { describe, expect, it } from "vitest";
import {
  EMPIRE_PIXELFX_PALETTES,
  PIXELFX_STUDIO_CATALOG,
  WORLD_PIXELFX_MAP,
  buildPixelFxSnippet,
  resolveEmpirePalette,
  searchEmpireRegistry,
} from "../../../packages/ui/src/pixelfx-registry.js";

describe("pixelFxPresets", () => {
  it("all 9 worlds map to valid pixelfx effects and known Empire palettes", () => {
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
    expect(Object.keys(WORLD_PIXELFX_MAP).length).toBe(9);
    for (const worldId of expectedWorlds) {
      const cfg = WORLD_PIXELFX_MAP[worldId];
      expect(cfg).toBeTruthy();
      expect(cfg.effectId).toMatch(/^[a-z]+\/[a-z-]+$/);
      const paletteEntry = EMPIRE_PIXELFX_PALETTES.find(
        (p) => p.id === cfg.paletteId,
      );
      expect(paletteEntry).toBeTruthy();
    }
  });

  it("Empire palettes contain valid hex colors when non-default", () => {
    expect(resolveEmpirePalette("default")).toBeUndefined();
    for (const palette of EMPIRE_PIXELFX_PALETTES) {
      if (palette.id === "default") continue;
      expect(Array.isArray(palette.colors) && palette.colors.length >= 4).toBe(
        true,
      );
      for (const hex of palette.colors!) {
        expect(hex).toMatch(/^#[0-9a-f]{6}$/i);
      }
    }
  });

  it("studio catalog covers ambient, world, and transition categories without duplicates", () => {
    const ids = new Set(PIXELFX_STUDIO_CATALOG.map((item) => item.id));
    expect(ids.size).toBe(PIXELFX_STUDIO_CATALOG.length);
    expect(ids).toContain("weather/shooting-stars");
    expect(ids).toContain("weather/cherry-blossoms");
    expect(ids).toContain("transitions/glitch-wipe");
    expect(ids).toContain("explosions/cartoon-pow");
  });

  it("searchEmpireRegistry matches both Nine Worlds and DOCS sections cleanly", () => {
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

    expect(searchEmpireRegistry("   ", worlds, sections)).toEqual([]);

    const rocksoulHits = searchEmpireRegistry("rocksoul", worlds, sections);
    expect(rocksoulHits.length).toBe(1);
    expect(rocksoulHits[0].kind).toBe("world");
    expect(rocksoulHits[0].targetSectionId).toBe("anime-fx-lab");

    const fxHits = searchEmpireRegistry("pixelfx", worlds, sections);
    expect(fxHits.length).toBe(1);
    expect(fxHits[0].kind).toBe("docs");
    expect(fxHits[0].targetSectionId).toBe("fx-lab");
  });

  it("buildPixelFxSnippet generates valid ES module code with optional palette and flip", () => {
    const code = buildPixelFxSnippet(
      "explosions/cartoon-pow",
      "neon-magenta",
      7,
      true,
    );
    expect(code).toMatch(
      /import \* as effect from "pixelfx\/fx\/explosions\/cartoon-pow"/,
    );
    expect(code).toMatch(/seed: 7,/);
    expect(code).toMatch(/flip: true,/);
    expect(code).toMatch(/#ff148a/);
    expect(code).toMatch(/composite\(frame, imageData\.data, null\)/);
  });
});
