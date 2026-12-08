import assert from "node:assert/strict";
import test from "node:test";
import { getAvailableEffectIds } from "../src/pixelfx-effect-loaders.js";

const REGISTRY_EFFECT_IDS = [
  "shadow/eclipse",
  "lightning/tesla-coil",
  "holy/blessing",
  "nature/healing-bloom",
  "explosions/cartoon-pow",
  "ui/confetti",
  "arcane/magic-circle-cast",
  "shadow/hex-sigil",
  "holy/feather-burst",
  "weather/shooting-stars",
  "weather/cherry-blossoms",
  "weather/aurora",
  "weather/god-rays",
  "weather/rain",
  "weather/fireflies",
  "holy/halo",
  "holy/sunburst",
  "lightning/spark-arc",
  "lightning/zap-hit",
  "scifi/hologram",
  "scifi/glitch",
  "melee/double-slash",
  "impacts/impact-frame",
  "ui/level-up",
  "transitions/glitch-wipe",
  "transitions/slash-wipe",
  "transitions/burn-away",
  "transitions/diamond-wipe",
] as const;

test("pixelfx effect loader IDs match registry IDs", () => {
  assert.deepEqual([...getAvailableEffectIds()].sort(), [...REGISTRY_EFFECT_IDS].sort());
});