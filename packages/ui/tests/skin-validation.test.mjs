import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BUILTIN_SKINS,
  DEFAULT_SKIN_ID,
  createThemeRegistry,
  themeRegistry,
  validateSkinId,
  resolveValidSkin,
} from "../dist/skin-catalog.js";

test("themeRegistry exposes all built-in skins", () => {
  assert.equal(themeRegistry.list().length, BUILTIN_SKINS.length);
  assert.equal(themeRegistry.has("moonwitness-ink"), true);
  assert.equal(themeRegistry.has("moonwitness-compact"), true);
  assert.equal(themeRegistry.has("moonwitness-high-contrast"), true);
  assert.equal(themeRegistry.has("moonwitness-riot"), true);
  assert.equal(themeRegistry.has("cartoon-pop"), true);
  assert.equal(themeRegistry.has("arcade-neon"), true);
  assert.equal(themeRegistry.has("clean-motion"), true);
  assert.equal(themeRegistry.has("cozy-rpg"), true);
  assert.equal(themeRegistry.has("doodlebook"), true);
});

test("themeRegistry rejects unknown skin IDs", () => {
  assert.equal(themeRegistry.has("signal-riot"), false);
  assert.equal(themeRegistry.has("non-existent"), false);
  assert.equal(themeRegistry.has(""), false);
});

test("validateSkinId throws for unknown skin IDs", () => {
  assert.throws(
    () => validateSkinId("signal-riot"),
    /Unknown skin ID "signal-riot"/,
  );
  assert.throws(
    () => validateSkinId("non-existent"),
    /Unknown skin ID "non-existent"/,
  );
  assert.throws(
    () => validateSkinId(""),
    /Unknown skin ID ""/,
  );
});

test("validateSkinId passes for registered skin IDs", () => {
  assert.doesNotThrow(() => validateSkinId("moonwitness-ink"));
  assert.doesNotThrow(() => validateSkinId("moonwitness-riot"));
  assert.doesNotThrow(() => validateSkinId("moonwitness-compact"));
});

test("resolveValidSkin throws for explicit unknown skin IDs", () => {
  assert.throws(
    () => resolveValidSkin("signal-riot"),
    /Unknown skin ID "signal-riot"/,
  );
  assert.throws(
    () => resolveValidSkin("non-existent"),
    /Unknown skin ID "non-existent"/,
  );
});

test("resolveValidSkin returns default for undefined/null", () => {
  const skin = resolveValidSkin(undefined);
  assert.equal(skin.id, DEFAULT_SKIN_ID);
  const skin2 = resolveValidSkin(null);
  assert.equal(skin2.id, DEFAULT_SKIN_ID);
});

test("resolveValidSkin returns correct skin for valid IDs", () => {
  const skin = resolveValidSkin("moonwitness-riot");
  assert.equal(skin.id, "moonwitness-riot");
  assert.equal(skin.defaultMode, "dark");
});

test("createThemeRegistry rejects default skin not in initialSkins", () => {
  assert.throws(
    () => createThemeRegistry(BUILTIN_SKINS, "non-existent"),
    /Default skin "non-existent" is not registered/,
  );
});

test("createThemeRegistry supports custom registration", () => {
  const registry = createThemeRegistry(BUILTIN_SKINS, DEFAULT_SKIN_ID);
  registry.register({
    id: "custom-skin",
    label: "Custom Skin",
    description: "Test skin",
    supportedModes: ["light"],
    supportedDensities: ["comfortable"],
    defaultMode: "light",
    defaultDensity: "comfortable",
    swatch: {
      background: "#fff",
      surface: "#fff",
      foreground: "#000",
      accent: "#f00",
    },
  });
  assert.equal(registry.has("custom-skin"), true);
});

test("createThemeRegistry rejects duplicate skin IDs", () => {
  const registry = createThemeRegistry(BUILTIN_SKINS, DEFAULT_SKIN_ID);
  assert.throws(
    () =>
      registry.register({
        id: "moonwitness-ink",
        label: "Duplicate",
        description: "Duplicate skin",
        supportedModes: ["light"],
        supportedDensities: ["comfortable"],
        defaultMode: "light",
        defaultDensity: "comfortable",
        swatch: {
          background: "#fff",
          surface: "#fff",
          foreground: "#000",
          accent: "#ff0",
        },
      }),
    /Duplicate skin id/,
  );
});

console.log("All skin-validation tests passed ✓");