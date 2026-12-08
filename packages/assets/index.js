/**
 * World-plate catalogue for @moonwitness/assets.
 * Paths are package-specifier strings, not filesystem paths, so bundlers can
 * resolve the PNG through this package's `./illustrations/*` export.
 */

/** @typedef {{ key: string; path: string; title: string; alt: string; width: number; height: number }} WorldArtPlate */

/** @type {Record<string, WorldArtPlate>} */
export const WORLD_ART_PLATES = {
  "story-plate-01": {
    key: "story-plate-01",
    path: "@moonwitness/assets/illustrations/world-plates/story-plate-01.png",
    fallback: "@moonwitness/assets/illustrations/world-plates/story-plate-01.png",
    title: "Story Plate 01",
    alt: "Opening story plate of the MoonWitness visual universe.",
    width: 1536,
    height: 1024,
  },
  "story-plate-02": {
    key: "story-plate-02",
    path: "@moonwitness/assets/illustrations/world-plates/story-plate-02.png",
    fallback: "@moonwitness/assets/illustrations/world-plates/story-plate-02.png",
    title: "Story Plate 02",
    alt: "Second story plate advancing the MoonWitness narrative.",
    width: 1536,
    height: 1024,
  },
  "story-plate-03": {
    key: "story-plate-03",
    path: "@moonwitness/assets/illustrations/world-plates/story-plate-03.png",
    fallback: "@moonwitness/assets/illustrations/world-plates/story-plate-03.png",
    title: "Story Plate 03",
    alt: "Third story plate of the MoonWitness visual universe.",
    width: 1536,
    height: 1024,
  },
  "story-plate-04": {
    key: "story-plate-04",
    path: "@moonwitness/assets/illustrations/world-plates/story-plate-04.png",
    fallback: "@moonwitness/assets/illustrations/world-plates/story-plate-04.png",
    title: "Story Plate 04",
    alt: "Closing story plate of the MoonWitness visual universe.",
    width: 1536,
    height: 1024,
  },
  "tawhid-100center-orb": {
    key: "tawhid-100center-orb",
    path: "@moonwitness/assets/illustrations/world-plates/tawhid-100center-orb.png",
    fallback: "@moonwitness/assets/illustrations/world-plates/tawhid-100center-orb.png",
    title: "Tawhid 100-Center Orb",
    alt: "Glowing orb inscribed with one hundred center points.",
    width: 1024,
    height: 1024,
  },
  "meridian-sky-chart": {
    key: "meridian-sky-chart",
    path: "@moonwitness/assets/illustrations/world-plates/meridian-sky-chart.png",
    fallback: "@moonwitness/assets/illustrations/world-plates/meridian-sky-chart.png",
    title: "Meridian Sky Chart",
    alt: "Celestial sky chart crossed by meridian lines.",
    width: 1536,
    height: 1024,
  },
  "astrolabe-orrery-plate": {
    key: "astrolabe-orrery-plate",
    path: "@moonwitness/assets/illustrations/world-plates/astrolabe-orrery-plate.png",
    fallback: "@moonwitness/assets/illustrations/world-plates/astrolabe-orrery-plate.png",
    title: "Astrolabe Orrery Plate",
    alt: "Astrolabe plate fitted with an orrery of orbiting spheres.",
    width: 1024,
    height: 1024,
  },
  "nonagram-sanctuary-dial": {
    key: "nonagram-sanctuary-dial",
    path: "@moonwitness/assets/illustrations/world-plates/nonagram-sanctuary-dial.png",
    fallback: "@moonwitness/assets/illustrations/world-plates/nonagram-sanctuary-dial.png",
    title: "Nonagram Sanctuary Dial",
    alt: "Nine-pointed sanctuary dial engraved in stone.",
    width: 1024,
    height: 1024,
  },
  "sidra-lote-constellation": {
    key: "sidra-lote-constellation",
    path: "@moonwitness/assets/illustrations/world-plates/sidra-lote-constellation.png",
    fallback: "@moonwitness/assets/illustrations/world-plates/sidra-lote-constellation.png",
    title: "Sidra Lote Constellation",
    alt: "Constellation chart of the Sidra Lote star field.",
    width: 1536,
    height: 1024,
  },
  "celestial-gate-bg": {
    key: "celestial-gate-bg",
    path: "@moonwitness/assets/illustrations/world-plates/celestial-gate-bg.png",
    fallback: "@moonwitness/assets/illustrations/world-plates/celestial-gate-bg.png",
    title: "Celestial Gate Background",
    alt: "Wide background of a gate opening onto the celestial sphere.",
    width: 1536,
    height: 1024,
  },
};
