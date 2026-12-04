import { readFileSync } from "node:fs";
import { describe, expect, test } from "bun:test";
import {
  ADDITIONAL_CANONICAL_COMPONENT_IDS,
  assertValidComponentDna,
  CANONICAL_COMPONENT_IDS,
  createAdditionalCanonicalComponentDna,
  generateComponentArtifacts,
  validateComponentDna,
} from "./types.js";

const REPO = new URL("../../../", import.meta.url);
const SCHEMA_PATH = new URL("schemas/component-dna/v1.json", REPO);
const BUTTON_PATH = new URL("design/components/button.dna.json", REPO);

function readJson(path: URL): Record<string, unknown> {
  return JSON.parse(readFileSync(path, "utf8"));
}

const schema = readJson(SCHEMA_PATH);
const buttonDna = readJson(BUTTON_PATH);

describe("Component DNA v1", () => {
  test("schema contract is versioned and slot allowlist is closed", () => {
    const version = (schema.properties as any).version;
    expect(version.const).toBe(1);
    expect(((schema.properties as any).slots as any).additionalProperties).toBe(false);
    expect(Object.keys((schema.properties as any).slots.properties)).toEqual([
      "root", "header", "body", "content", "footer", "label",
      "leading", "trailing", "icon", "control", "trigger", "panel",
      "actions", "cell",
    ]);
  });

  test("Button DNA validates against the v1 schema", () => {
    const result = validateComponentDna(buttonDna);
    expect(result.issues).toEqual([]);
    expect(result.ok).toBe(true);
    assertValidComponentDna(buttonDna);
  });

  test("9 more canonical component DNA fixtures validate", () => {
    for (const id of ADDITIONAL_CANONICAL_COMPONENT_IDS) {
      const dna = createAdditionalCanonicalComponentDna(id);
      const result = validateComponentDna(dna);
      expect(result.issues, `Fixture ${id} validation issues`).toEqual([]);
      expect(result.ok, `Fixture ${id} ok`).toBe(true);
      assertValidComponentDna(dna);
    }
  });

  test("unknown slot is rejected by validator", () => {
    const invalidDna = {
      version: 1,
      id: "invalid-test",
      label: "Invalid Test",
      description: "Test unknown slot rejection.",
      category: "action",
      slots: { root: { required: true, description: "Root" }, "bad-slot": { required: false, description: "Bad" } },
      states: [{ id: "default", label: "Default" }],
      tokens: {},
      a11y: { role: "button", focus: "Focus", keyboard: ["Tab"], announcements: [] },
      generator: { story: true, test: true, docs: true, types: true },
    };
    const result = validateComponentDna(invalidDna);
    expect(result.ok).toBe(false);
    expect(result.issues.some((i) => i.code === "UNKNOWN_SLOT")).toBe(true);
  });

  test("generator output is idempotent", () => {
    const dna = createAdditionalCanonicalComponentDna("card");
    const first = generateComponentArtifacts(dna);
    const second = generateComponentArtifacts(dna);
    expect(first.story).toBe(second.story);
    expect(first.test).toBe(second.test);
    expect(first.docs).toBe(second.docs);
    expect(first.types).toBe(second.types);
  });
});
