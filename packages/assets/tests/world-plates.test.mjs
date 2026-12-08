import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { WORLD_ART_PLATES } from "../index.js";

const KEYS = [
  "story-plate-01",
  "story-plate-02",
  "story-plate-03",
  "story-plate-04",
  "tawhid-100center-orb",
  "meridian-sky-chart",
  "astrolabe-orrery-plate",
  "nonagram-sanctuary-dial",
  "sidra-lote-constellation",
  "celestial-gate-bg",
];

const platePath = (key) =>
  fileURLToPath(new URL(`../illustrations/world-plates/${key}.png`, import.meta.url));
const manifest = JSON.parse(
  fs.readFileSync(fileURLToPath(new URL("../manifest.json", import.meta.url)), "utf8"),
);
const manifestByKey = new Map(
  (manifest.assets ?? [])
    .filter((asset) => asset.pack === "world-plates")
    .map((asset) => [asset.path.split("/").pop().replace(/\.png$/u, ""), asset]),
);

test("exposes exactly the ten world-plate keys", () => {
  assert.deepEqual(Object.keys(WORLD_ART_PLATES).sort(), [...KEYS].sort());
  for (const key of KEYS) {
    assert.equal(WORLD_ART_PLATES[key].key, key);
  }
});

test("each plate points at an existing PNG and matches the manifest dimensions", () => {
  for (const key of KEYS) {
    const plate = WORLD_ART_PLATES[key];
    assert.equal(
      plate.path,
      `@moonwitness/assets/illustrations/world-plates/${key}.png`,
    );
    assert.ok(plate.title.length > 0, `${key} has no title`);
    assert.ok(plate.alt.length > 0, `${key} has no alt text`);
    assert.ok(fs.existsSync(platePath(key)), `${key}.png is missing`);

    const entry = manifestByKey.get(key);
    assert.ok(entry, `${key} is not a world-plates entry in manifest.json`);
    assert.equal(plate.width, entry.width, `${key} width differs from manifest`);
    assert.equal(plate.height, entry.height, `${key} height differs from manifest`);
  }
});
