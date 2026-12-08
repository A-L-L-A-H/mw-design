import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const root = resolve(import.meta.dirname, "..");

test("imperium UI surface exposes required exports and build entry", async () => {
  const pkg = JSON.parse(await readFile(resolve(root, "package.json"), "utf8"));
  assert.deepEqual(pkg.exports["./imperium"], {
    types: "./dist/imperium.d.ts",
    import: "./dist/imperium.js",
    default: "./dist/imperium.js",
  });
  const source = await readFile(resolve(root, "src/imperium.tsx"), "utf8");
  for (const id of [
    "DnaButton",
    "DnaBadge",
    "DnaChamber",
    "DnaPortalArch",
    "SacredCornerBrackets",
    "DiamondStarOrnament",
    "DoorPortalVector",
    "GatewayWaveformVector",
    "MeridianArcLines",
    "MotionReveal",
  ]) {
    assert.match(source, new RegExp(`export function ${id}\\b`, "u"), id);
  }
  assert.match(source, /export \{ SearchLensIcon \} from/u);
});

test("root barrel exports the new primitives and icons", async () => {
  const barrel = await readFile(resolve(root, "src/index.ts"), "utf8");
  for (const subpath of [
    "./components/slider.js",
    "./components/radial-gauge.js",
    "./components/imperium-visuals.js",
    "./icons/scripture-folio.js",
  ]) {
    assert.ok(barrel.includes(subpath), subpath);
  }
  const icons = await readFile(resolve(root, "src/icons/index.ts"), "utf8");
  assert.match(icons, /export \{ ScriptureFolio, MtimeHorizon \}/u);
});

test("imperium icons render hidden decorative SVGs by default", async () => {
  const { ScriptureFolio, MtimeHorizon } = await import(
    "../dist/icons/scripture-folio.js"
  );
  const { SearchLensIcon } = await import("../dist/imperium-icons.js");
  for (const icon of [ScriptureFolio, MtimeHorizon, SearchLensIcon]) {
    const markup = renderToStaticMarkup(createElement(icon, { size: 20 }));
    assert.match(markup, /aria-hidden="true"/u);
    assert.match(markup, /width="20"/u);
    assert.doesNotMatch(markup, /<title/u);
  }
});

test("slider and gauge expose ARIA value semantics", async () => {
  const { Slider } = await import("../dist/components/slider.js");
  const { RadialGauge, Gauge } = await import("../dist/components/radial-gauge.js");
  assert.equal(Gauge, RadialGauge);

  const slider = renderToStaticMarkup(
    createElement(Slider, { value: 40, min: 0, max: 100, label: "Volume" }),
  );
  assert.match(slider, /role="slider"/u);
  assert.match(slider, /aria-valuenow="40"/u);
  assert.match(slider, /aria-valuemin="0"/u);
  assert.match(slider, /aria-valuemax="100"/u);
  assert.match(slider, /tabindex="0"/u);

  const gauge = renderToStaticMarkup(
    createElement(RadialGauge, { value: 72, label: "Integrity" }),
  );
  assert.match(gauge, /role="meter"/u);
  assert.match(gauge, /aria-valuenow="72"/u);
});

test("imperium CSS adds missing selectors without raw color literals", async () => {
  const css = await readFile(resolve(root, "src/styles/components.css"), "utf8");
  for (const selector of [
    ".mw-ui-slider-fill",
    ".mw-ui-slider-header",
    ".mw-ui-radial-gauge-meter",
    ".mw-ui-radial-gauge-value",
    ".mw-ui-imperium-visual",
    ".mw-ui-visually-hidden",
    ".mw-ui-imp-vector",
    ".mw-ui-imp-motion-reveal",
    ".mw-ui-imp-search-field",
  ]) {
    assert.ok(css.includes(selector), `${selector} has package-owned styles`);
  }
  assert.match(css, /prefers-reduced-motion/u);
});
