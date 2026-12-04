import { describe, expect, test } from "bun:test";
import {
  DNA_IDS,
  assertValidDnaSpec,
  createBuiltinDnaSpecs,
  resolveDna,
  resolveDnaForReact,
  resolveDnaForServer,
  validateDnaSpec,
  type DnaContext,
  type DnaSpec,
} from "./resolve.js";

function contextFor(dna: DnaSpec): DnaContext {
  return {
    skin: dna.requires.skin,
    mode: dna.requires.mode,
    density: dna.requires.density,
    dna,
  };
}

describe("DNA Spec v2 validation", () => {
  test("all six builtin presets validate and keep expected IDs", () => {
    const specs = createBuiltinDnaSpecs();
    expect(specs.map((spec) => spec.id)).toEqual([...DNA_IDS]);
    for (const spec of specs) {
      expect(validateDnaSpec(spec).ok).toBe(true);
      expect(() => assertValidDnaSpec(spec)).not.toThrow();
    }
  });

  test("rejects invalid id, unsafe token, and unknown field", () => {
    const base = createBuiltinDnaSpecs()[0]!;
    const invalidId = { ...base, id: "Bad ID!" };
    expect(validateDnaSpec(invalidId).issues.some((entry) => entry.code === "ID")).toBe(true);

    const unsafeToken = {
      ...base,
      overrides: { ...base.overrides, effect: { "--mw-dna-skew": "-10deg; color:red" } },
    };
    expect(validateDnaSpec(unsafeToken).issues.some((entry) => entry.code === "TOKEN_VALUE")).toBe(true);

    const unknownField = { ...base, unexpected: true };
    expect(validateDnaSpec(unknownField).issues.some((entry) => entry.code === "ADDITIONAL")).toBe(true);
  });
});

describe("headless deterministic resolution", () => {
  test("resolves with no DOM globals and repeats identically", () => {
    const previousWindow = (globalThis as Record<string, unknown>).window;
    const previousDocument = (globalThis as Record<string, unknown>).document;
    const previousLocalStorage = (globalThis as Record<string, unknown>).localStorage;
    delete (globalThis as Record<string, unknown>).window;
    delete (globalThis as Record<string, unknown>).document;
    delete (globalThis as Record<string, unknown>).localStorage;
    try {
      for (const dna of createBuiltinDnaSpecs()) {
        const context = contextFor(dna);
        const first = resolveDna(context);
        const second = resolveDna(context);
        expect(first).toEqual(second);
        expect(JSON.stringify(first)).toBe(JSON.stringify(second));
        expect(Object.keys(first.cssVariables)).toEqual([...Object.keys(first.cssVariables)].sort());
      }
    } finally {
      const globals = globalThis as Record<string, unknown>;
      if (previousWindow !== undefined) globals.window = previousWindow;
      if (previousDocument !== undefined) globals.document = previousDocument;
      if (previousLocalStorage !== undefined) globals.localStorage = previousLocalStorage;
    }
  });

  test("merges effect, motion, component in stable order without mutating input", () => {
    const base = createBuiltinDnaSpecs()[0]!;
    const dna: DnaSpec = {
      ...base,
      overrides: {
        effect: { "--mw-dna-z": "z", "--mw-dna-a": "a" },
        motion: { "--mw-dna-a": "motion", "--mw-dna-m": "m" },
        component: { "--mw-dna-z": "component", "--mw-dna-c": "c" },
      },
    };
    const before = JSON.stringify(dna);
    const resolved = resolveDna(contextFor(dna));
    expect(resolved.cssVariables).toEqual({
      "--mw-dna-a": "motion",
      "--mw-dna-c": "c",
      "--mw-dna-m": "m",
      "--mw-dna-z": "component",
    });
    expect(Object.keys(resolved.cssVariables)).toEqual(["--mw-dna-a", "--mw-dna-c", "--mw-dna-m", "--mw-dna-z"]);
    expect(JSON.stringify(dna)).toBe(before);
  });

  test("server and React adapters match resolveDna byte-for-byte", () => {
    for (const dna of createBuiltinDnaSpecs()) {
      const context = contextFor(dna);
      const direct = JSON.stringify(resolveDna(context));
      expect(JSON.stringify(resolveDnaForServer(context))).toBe(direct);
      expect(JSON.stringify(resolveDnaForReact(context))).toBe(direct);
    }
  });

  test("reducedMotion deterministically flips profile to off", () => {
    const dna = createBuiltinDnaSpecs().find((spec) => spec.motionProfile === "cartoon")!;
    const normal = resolveDna(contextFor(dna));
    const reduced = resolveDna({ ...contextFor(dna), reducedMotion: true });
    expect(normal.jsConfig.motion.profile).toBe("cartoon");
    expect(reduced.jsConfig.motion.profile).toBe("off");
    expect(reduced).toEqual(resolveDna({ ...contextFor(dna), reducedMotion: true }));
  });

  test("contentHash is stable and changes with input", () => {
    const dna = createBuiltinDnaSpecs()[0]!;
    const context = contextFor(dna);
    const first = resolveDna(context);
    expect(first.metadata.contentHash).toMatch(/^[0-9a-f]{8}$/);
    expect(resolveDna(context).metadata.contentHash).toBe(first.metadata.contentHash);

    const changedDna: DnaSpec = {
      ...dna,
      overrides: { effect: { ...dna.overrides.effect, "--mw-dna-skew": "-12deg" } },
    };
    const changed = resolveDna(contextFor(changedDna));
    expect(changed.metadata.contentHash).not.toBe(first.metadata.contentHash);

    const changedMode = resolveDna({ ...context, mode: context.mode === "light" ? "dark" : "light" });
    expect(changedMode.metadata.contentHash).not.toBe(first.metadata.contentHash);
    expect(changedMode.metadata.mode).not.toBe(first.metadata.mode);
  });
});
