/**
 * T30 - UG-030 Generative Skin R&D - Fixtures Tests
 * Verify: bun test tests/skin-gen/fixtures.test.ts
 */

import { describe, expect, it, beforeAll } from "bun:test";
import {
  GENERATIVE_FIXTURES,
  type GenerativeFixture,
  DEFAULT_CONSTRAINTS,
  type GenerationResult,
  type GenerativeCandidate,
  validateCandidate,
  validateGenerationResult,
  hashConstraints,
} from "../../packages/skin-gen/src/constraints.ts";
import {
  generateFixtureCandidates,
  generateAllFixtures,
  getFixtureResult,
  approveCandidate,
  filterByApproval,
  verifyAllCandidatesValid,
  getValidationIssues,
} from "../../packages/skin-gen/src/generate.ts";
import { validateSkinSpec } from "../../packages/skin-spec/src/validate.ts";

describe("T30 - UG-030 Generative Skin R&D", () => {
  let allResults: GenerationResult[];

  beforeAll(() => {
    allResults = generateAllFixtures();
  });

  describe("Fixture Generation", () => {
    it("generates exactly 5 fixtures", () => {
      expect(allResults.length).toBe(5);
      expect(GENERATIVE_FIXTURES.length).toBe(5);
    });

    it("each fixture has exactly 3 candidates", () => {
      for (const result of allResults) {
        expect(result.candidates.length).toBe(3);
        expect(result.constraints.candidatesPerFixture).toBe(3);
      }
    });

    it("all 5 expected fixtures are present", () => {
      const fixtures = allResults.map((r) => r.fixture).sort();
      expect(fixtures).toEqual([
        "brand-accent",
        "compact-density",
        "dark-mode-first",
        "high-contrast-a11y",
        "minimal-contrast",
      ]);
    });
  });

  describe("SkinSpec v2 Validation", () => {
    it("every candidate validates against SkinSpec v2", () => {
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          const validation = validateSkinSpec(candidate.skinSpec);
          expect(validation.ok).toBe(true);
        }
      }
    });

    it("all candidates have version 2", () => {
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          expect(candidate.skinSpec.version).toBe(2);
        }
      }
    });

    it("all candidates have required fields", () => {
      const requiredFields = [
        "id",
        "label",
        "description",
        "modes",
        "densities",
        "defaultMode",
        "defaultDensity",
        "swatch",
        "semanticColors",
        "contrast",
        "layers",
      ] as const;

      for (const result of allResults) {
        for (const candidate of result.candidates) {
          for (const field of requiredFields) {
            expect(candidate.skinSpec).toHaveProperty(field);
          }
        }
      }
    });

    it("all candidates have valid skin ID format", () => {
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          expect(DEFAULT_CONSTRAINTS.idPattern.test(candidate.skinSpec.id)).toBe(true);
        }
      }
    });

    it("all candidates have both light and dark modes", () => {
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          expect(candidate.skinSpec.modes).toContain("light");
          expect(candidate.skinSpec.modes).toContain("dark");
        }
      }
    });

    it("all candidates have both comfortable and compact densities", () => {
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          expect(candidate.skinSpec.densities).toContain("comfortable");
          expect(candidate.skinSpec.densities).toContain("compact");
        }
      }
    });

    it("all candidates have complete semantic color contract (9 keys)", () => {
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          const semanticKeys = Object.keys(candidate.skinSpec.semanticColors);
          expect(semanticKeys.length).toBe(9);
          expect(semanticKeys.sort()).toEqual([
            "accent",
            "background",
            "border",
            "focus",
            "foreground",
            "muted",
            "onPrimary",
            "primary",
            "surface",
          ]);
        }
      }
    });

    it("all candidates have contrast pairs with minimum ratios", () => {
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          expect(candidate.skinSpec.contrast.pairs.length).toBeGreaterThanOrEqual(1);
          for (const pair of candidate.skinSpec.contrast.pairs) {
            expect(pair.minimumRatio).toBeGreaterThan(0);
            expect(["AA", "AA-large", "AAA"]).toContain(pair.level);
          }
        }
      }
    });

    it("all candidates have complete layer bundle", () => {
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          const layers = candidate.skinSpec.layers;
          expect(layers).toHaveProperty("primitive");
          expect(layers).toHaveProperty("semantic");
          expect(layers).toHaveProperty("mode");
          expect(layers).toHaveProperty("density");
          expect(layers).toHaveProperty("skin");
          expect(layers).toHaveProperty("dna");
        }
      }
    });
  });

  describe("No Raw Hex in Semantic Layer", () => {
    it("semantic layer values are CSS var references, not raw hex", () => {
      const hexPattern = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

      for (const result of allResults) {
        for (const candidate of result.candidates) {
          const semantic = candidate.skinSpec.layers.semantic;
          for (const [key, value] of Object.entries(semantic)) {
            expect(hexPattern.test(value.trim())).toBe(false);
            // Should be CSS var references
            expect(value.trim().startsWith("var(--mw-")).toBe(true);
          }
        }
      }
    });

    it("primitive layer can have raw hex (that's allowed)", () => {
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          const primitive = candidate.skinSpec.layers.primitive;
          // Primitive layer should have raw hex for paper, ink, accent
          expect(primitive["--mw-paper"]).toMatch(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
          expect(primitive["--mw-ink"]).toMatch(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
          expect(primitive["--mw-accent"]).toMatch(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
        }
      }
    });

    it("mode layer light variant has raw hex for paper", () => {
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          const lightMode = candidate.skinSpec.layers.mode.light;
          if (lightMode && lightMode["--mw-paper"]) {
            expect(lightMode["--mw-paper"]).toMatch(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
          }
        }
      }
    });
  });

  describe("Human Approval Gate", () => {
    it("every candidate has humanApproval field", () => {
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          expect(candidate).toHaveProperty("humanApproval");
          expect(["pending", "approved", "rejected"]).toContain(candidate.humanApproval);
        }
      }
    });

    it("candidates default to pending (not auto-approved)", () => {
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          expect(candidate.humanApproval).toBe("pending");
        }
      }
    });

    it("no candidate is auto-approved", () => {
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          expect(candidate.humanApproval).not.toBe("approved");
        }
      }
    });

    it("approval can be simulated and tracked", () => {
      const result = getFixtureResult("minimal-contrast");
      const candidate = result.candidates[0];

      const approved = approveCandidate(candidate, "approved", "Looks good");
      expect(approved.humanApproval).toBe("approved");
      expect(approved.reviewerNotes).toBe("Looks good");
      expect(approved.skinSpec.id).toBe(candidate.skinSpec.id);

      const rejected = approveCandidate(candidate, "rejected", "Contrast too low");
      expect(rejected.humanApproval).toBe("rejected");
      expect(rejected.reviewerNotes).toBe("Contrast too low");
    });

    it("filter by approval status works", () => {
      const result = getFixtureResult("minimal-contrast");
      const pending = filterByApproval(result, "pending");
      expect(pending.length).toBe(3);

      const approved1 = approveCandidate(result.candidates[0], "approved");
      const updatedResult = {
        ...result,
        candidates: [approved1, result.candidates[1], result.candidates[2]],
      };
      const approvedFiltered = filterByApproval(updatedResult, "approved");
      expect(approvedFiltered.length).toBe(1);

      const stillPending = filterByApproval(updatedResult, "pending");
      expect(stillPending.length).toBe(2);
    });
  });

  describe("No Publish Action Exposed", () => {
    it("SkinSpec does not contain publish/deploy/release fields", () => {
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          const keys = Object.keys(candidate.skinSpec);
          const hasPublishAction = keys.some((k) =>
            /publish|deploy|release/i.test(k)
          );
          expect(hasPublishAction).toBe(false);
        }
      }
    });
  });

  describe("Constraints Validation", () => {
    it("each candidate passes individual constraint validation", () => {
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          const validation = validateCandidate(candidate);
          expect(validation.ok).toBe(true);
        }
      }
    });

    it("full generation result passes constraint validation", () => {
      for (const result of allResults) {
        const validation = validateGenerationResult(result);
        expect(validation.ok).toBe(true);
      }
    });

    it("verifyAllCandidatesValid returns true for valid results", () => {
      for (const result of allResults) {
        expect(verifyAllCandidatesValid(result)).toBe(true);
      }
    });

    it("getValidationIssues returns empty for valid results", () => {
      for (const result of allResults) {
        const issues = getValidationIssues(result);
        expect(issues.length).toBe(0);
      }
    });

    it("constraints hash is consistent", () => {
      const hash1 = hashConstraints(DEFAULT_CONSTRAINTS);
      const hash2 = hashConstraints(DEFAULT_CONSTRAINTS);
      expect(hash1).toBe(hash2);
      expect(hash1.length).toBe(16); // 16 char hex prefix
    });

    it("candidate metadata includes constraints hash", () => {
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          expect(candidate.metadata.constraintsHash).toBe(hashConstraints(DEFAULT_CONSTRAINTS));
        }
      }
    });

    it("candidate metadata has correct fixture and index", () => {
      for (const result of allResults) {
        for (let i = 0; i < 3; i++) {
          const candidate = result.candidates[i];
          expect(candidate.metadata.fixture).toBe(result.fixture);
          expect(candidate.metadata.candidateIndex).toBe(i);
        }
      }
    });
  });

  describe("Unique IDs", () => {
    it("all candidates across all fixtures have unique IDs", () => {
      const allIds = allResults.flatMap((r) => r.candidates.map((c) => c.skinSpec.id));
      const uniqueIds = new Set(allIds);
      expect(uniqueIds.size).toBe(allIds.length);
    });

    it("candidates within a fixture have unique IDs", () => {
      for (const result of allResults) {
        const ids = result.candidates.map((c) => c.skinSpec.id);
        expect(new Set(ids).size).toBe(3);
      }
    });

    it("IDs follow expected pattern: gen-{fixture}-{index}", () => {
      for (const result of allResults) {
        for (let i = 0; i < 3; i++) {
          const expectedId = `gen-${result.fixture}-${i + 1}`;
          expect(result.candidates[i].skinSpec.id).toBe(expectedId);
        }
      }
    });
  });

  describe("Fixture-Specific Behavior", () => {
    it("dark-mode-first defaults to dark mode", () => {
      const result = getFixtureResult("dark-mode-first");
      for (const candidate of result.candidates) {
        expect(candidate.skinSpec.defaultMode).toBe("dark");
      }
    });

    it("other fixtures default to light mode", () => {
      for (const fixture of GENERATIVE_FIXTURES) {
        if (fixture === "dark-mode-first") continue;
        const result = getFixtureResult(fixture);
        for (const candidate of result.candidates) {
          expect(candidate.skinSpec.defaultMode).toBe("light");
        }
      }
    });

    it("compact-density defaults to compact density", () => {
      const result = getFixtureResult("compact-density");
      for (const candidate of result.candidates) {
        expect(candidate.skinSpec.defaultDensity).toBe("compact");
      }
    });

    it("other fixtures default to comfortable density", () => {
      for (const fixture of GENERATIVE_FIXTURES) {
        if (fixture === "compact-density") continue;
        const result = getFixtureResult(fixture);
        for (const candidate of result.candidates) {
          expect(candidate.skinSpec.defaultDensity).toBe("comfortable");
        }
      }
    });

    it("high-contrast-a11y has larger comfortable spacing", () => {
      const result = getFixtureResult("high-contrast-a11y");
      for (const candidate of result.candidates) {
        expect(candidate.skinSpec.layers.density.comfortable["--mw-space"]).toBe("1.25rem");
      }
    });

    it("compact-density has smaller spacing", () => {
      const result = getFixtureResult("compact-density");
      for (const candidate of result.candidates) {
        expect(candidate.skinSpec.layers.density.comfortable["--mw-space"]).toBe("0.875rem");
        expect(candidate.skinSpec.layers.density.compact["--mw-space"]).toBe("0.375rem");
      }
    });
  });

  describe("getFixtureResult Function", () => {
    it("retrieves specific fixture by name", () => {
      const result = getFixtureResult("brand-accent");
      expect(result.fixture).toBe("brand-accent");
      expect(result.candidates.length).toBe(3);
    });

    it("throws for invalid fixture", () => {
      // @ts-expect-error - testing invalid input
      expect(() => getFixtureResult("invalid-fixture")).toThrow();
    });
  });

  describe("generateAllFixtures Function", () => {
    it("returns array of 5 GenerationResult objects", () => {
      const results = generateAllFixtures();
      expect(results).toBeInstanceOf(Array);
      expect(results.length).toBe(5);
    });

    it("each result has correct structure", () => {
      const results = generateAllFixtures();
      for (const result of results) {
        expect(result).toHaveProperty("fixture");
        expect(result).toHaveProperty("candidates");
        expect(result).toHaveProperty("constraints");
        expect(result).toHaveProperty("validationResults");
        expect(result.candidates.length).toBe(3);
        expect(result.validationResults.length).toBe(3);
      }
    });
  });

  describe("Constraints Object", () => {
    it("DEFAULT_CONSTRAINTS has all required properties", () => {
      expect(DEFAULT_CONSTRAINTS).toHaveProperty("idPattern");
      expect(DEFAULT_CONSTRAINTS).toHaveProperty("requiredSemanticKeys");
      expect(DEFAULT_CONSTRAINTS).toHaveProperty("forbidRawHexInSemantic");
      expect(DEFAULT_CONSTRAINTS).toHaveProperty("candidatesPerFixture");
      expect(DEFAULT_CONSTRAINTS).toHaveProperty("requireHumanApproval");
      expect(DEFAULT_CONSTRAINTS).toHaveProperty("noPublishAction");
      expect(DEFAULT_CONSTRAINTS).toHaveProperty("validateAgainstSkinSpecV2");
      expect(DEFAULT_CONSTRAINTS).toHaveProperty("allowedModes");
      expect(DEFAULT_CONSTRAINTS).toHaveProperty("allowedDensities");
      expect(DEFAULT_CONSTRAINTS).toHaveProperty("maxTokenValueLength");
      expect(DEFAULT_CONSTRAINTS).toHaveProperty("requiredInheritance");
    });

    it("forbidRawHexInSemantic is true", () => {
      expect(DEFAULT_CONSTRAINTS.forbidRawHexInSemantic).toBe(true);
    });

    it("requireHumanApproval is true", () => {
      expect(DEFAULT_CONSTRAINTS.requireHumanApproval).toBe(true);
    });

    it("noPublishAction is true", () => {
      expect(DEFAULT_CONSTRAINTS.noPublishAction).toBe(true);
    });

    it("candidatesPerFixture is 3", () => {
      expect(DEFAULT_CONSTRAINTS.candidatesPerFixture).toBe(3);
    });

    it("validateAgainstSkinSpecV2 is true", () => {
      expect(DEFAULT_CONSTRAINTS.validateAgainstSkinSpecV2).toBe(true);
    });
  });
});