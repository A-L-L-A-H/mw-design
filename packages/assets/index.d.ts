export type WorldPlateKey =
  | "story-plate-01"
  | "story-plate-02"
  | "story-plate-03"
  | "story-plate-04"
  | "tawhid-100center-orb"
  | "meridian-sky-chart"
  | "astrolabe-orrery-plate"
  | "nonagram-sanctuary-dial"
  | "sidra-lote-constellation"
  | "celestial-gate-bg";

export type WorldArtPlate = {
  key: WorldPlateKey;
  path: string;
  title: string;
  alt: string;
  width: number;
  height: number;
};

export declare const WORLD_ART_PLATES: Record<WorldPlateKey, WorldArtPlate>;
