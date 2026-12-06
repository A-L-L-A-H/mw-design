import { describe, expect, it } from "bun:test";
import { createHash } from "node:crypto";
import { COMPOSITION_LAYERS, composeSkin, clearComposeCache } from "../../packages/skin-spec/src/compose.ts";
import { mergeTokenMaps, serializeTokenMap } from "../../packages/skin-spec/src/merge.ts";
import { BUILTIN_SKIN_IDS, type SkinSpec } from "../../packages/skin-spec/src/types.ts";
import { createBuiltinSkinSpecs, validateSkinSpec } from "../../packages/skin-spec/src/validate.ts";

/** V1 golden token bytes for all 9 builtin skins at their default mode/density. */
const V1_GOLDEN_BYTES: Readonly<Record<string, string>> = {
  "moonwitness-ink": "--mw-accent=#ffe031\n--mw-background=var(--mw-paper)\n--mw-foreground=var(--mw-ink)\n--mw-ink=#0d0d0d\n--mw-paper=#f3efe4\n--mw-skin-id=#000000\n--mw-space=1rem",
  "moonwitness-compact": "--mw-accent=#00b8f0\n--mw-background=var(--mw-paper)\n--mw-foreground=var(--mw-ink)\n--mw-ink=#111113\n--mw-paper=#f0eee9\n--mw-skin-id=#000000\n--mw-space=0.5rem",
  "moonwitness-high-contrast": "--mw-accent=#ffd000\n--mw-background=var(--mw-paper)\n--mw-foreground=var(--mw-ink)\n--mw-ink=#000000\n--mw-paper=#ffffff\n--mw-skin-id=#000000\n--mw-space=1rem",
  "moonwitness-riot": "--mw-accent=#ff2e88\n--mw-background=var(--mw-paper)\n--mw-foreground=var(--mw-ink)\n--mw-ink=#f5efdf\n--mw-paper=#0e0e10\n--mw-skin-id=#000000\n--mw-space=1rem",
  "cartoon-pop": "--mw-accent=#ff5c5c\n--mw-background=var(--mw-paper)\n--mw-foreground=var(--mw-ink)\n--mw-ink=#14132a\n--mw-paper=#fff8e7\n--mw-skin-id=#000000\n--mw-space=1rem",
  "arcade-neon": "--mw-accent=#00e5ff\n--mw-background=var(--mw-paper)\n--mw-foreground=var(--mw-ink)\n--mw-ink=#eef6ff\n--mw-paper=#0e0e10\n--mw-skin-id=#000000\n--mw-space=0.5rem",
  "clean-motion": "--mw-accent=#2563eb\n--mw-background=var(--mw-paper)\n--mw-foreground=var(--mw-ink)\n--mw-ink=#0f172a\n--mw-paper=#f8fafc\n--mw-skin-id=#000000\n--mw-space=1rem",
  "cozy-rpg": "--mw-accent=#d97706\n--mw-background=var(--mw-paper)\n--mw-foreground=var(--mw-ink)\n--mw-ink=#261b12\n--mw-paper=#f6eedc\n--mw-skin-id=#000000\n--mw-space=1rem",
  "doodlebook": "--mw-accent=#ffed00\n--mw-background=var(--mw-paper)\n--mw-foreground=var(--mw-ink)\n--mw-ink=#17120c\n--mw-paper=#fff4d6\n--mw-skin-id=#000000\n--mw-space=1rem",
  "avatar-tactile": "--mw-accent=#ce1126\n--mw-background=var(--mw-paper)\n--mw-foreground=var(--mw-ink)\n--mw-ink=#111214\n--mw-paper=#faf9f7\n--mw-skin-id=#000000\n--mw-space=1rem",
};

describe("T12 Skin composition engine", () => {
  it("uses the required 7-layer order", () => {
    expect([...COMPOSITION_LAYERS]).toEqual([
      "primitive",
      "semantic",
      "mode",
      "density",
      "skin",
      "brand",
      "user",
    ]);
  });

  it("keeps byte parity with v1 output for all 10 builtin skins", () => {
    const specs = createBuiltinSkinSpecs();
    expect(specs.length).toBe(10);
    expect(BUILTIN_SKIN_IDS.length).toBe(10);
    for (const spec of specs) {
      expect(validateSkinSpec(spec).ok).toBe(true);
      expect(composeSkin(spec).bytes).toBe(V1_GOLDEN_BYTES[spec.id]);
    }
  });

  it("composes deterministically with content-hash memoization", () => {
    clearComposeCache();
    const spec = createBuiltinSkinSpecs()[0];
    const a = composeSkin(spec);
    const b = composeSkin(spec);
    expect(a.bytes).toBe(b.bytes);
    expect(a.hash).toBe(b.hash);
    expect(a.hash).toMatch(/^[a-f0-9]{64}$/);
    expect(a.hash).toBe(createHash("sha256").update(a.bytes, "utf8").digest("hex"));
    expect(a).toBe(b); // memoized identity
  });

  it("does not mutate input objects", () => {
    const spec = structuredClone(createBuiltinSkinSpecs()[0]);
    const before = JSON.stringify(spec);
    composeSkin(spec, { brand: { "--mw-brand": "#111111" }, user: { "--mw-user": "1rem" } });
    expect(JSON.stringify(spec)).toBe(before);
  });

  it("applies later layers with last-write-wins precedence", () => {
    const spec = structuredClone(createBuiltinSkinSpecs()[0]) as unknown as {
      layers: Record<string, unknown>;
    };
    spec.layers.primitive = { "--mw-test": "primitive" };
    spec.layers.semantic = { "--mw-test": "semantic" };
    spec.layers.mode = { [spec.defaultMode]: { "--mw-test": "mode" } };
    spec.layers.density = { [spec.defaultDensity]: { "--mw-test": "density" } };
    spec.layers.skin = { "--mw-test": "skin" };
    const composed = composeSkin(spec as SkinSpec, {
      brand: { "--mw-test": "brand" },
      user: { "--mw-test": "user" },
    });
    expect(composed.tokens["--mw-test"]).toBe("user");
    expect(mergeTokenMaps({}, undefined, { a: "1" })["a"]).toBe("1");
    expect(serializeTokenMap({ b: "2", a: "1" })).toBe("a=1\nb=2");
  });
});
