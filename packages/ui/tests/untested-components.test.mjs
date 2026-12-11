import assert from "node:assert/strict";
import { test } from "node:test";

test("previously untested modules export their public primitives", async () => {
  const glyphs = await import("../dist/components/avatar-glyphs.js");
  const primitives = await import("../dist/components/avatar-primitives.js");
  const link = await import("../dist/components/link.js");
  const scroll = await import("../dist/components/scroll-area.js");
  const status = await import("../dist/components/status-pill.js");
  const xv = await import("../dist/components/xv-primitives.js");

  assert.equal(typeof glyphs.AvatarMarkGlyph, "function");
  assert.equal(typeof primitives.AvatarSectionKicker, "function");
  assert.equal(typeof link.Link, "object");
  assert.equal(typeof scroll.ScrollArea, "function");
  assert.equal(typeof status.StatusPill, "object");
  assert.equal(typeof xv.MonoBadge, "function");
});
