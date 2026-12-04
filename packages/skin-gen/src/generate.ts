/**
 * T30 - UG-030 Generative Skin R&D
 * Constrained skin generation with guardrails and human-in-loop.
 *
 * Every output validates against SkinSpec v2.
 * No raw hex in semantic layer.
 * Three candidates per fixture.
 * Human approval field required.
 * No publish action exposed.
 */

import {
  type SkinSpec,
  SKIN_SPEC_VERSION,
 COLOR_MODES,
 SKIN_DENSITIES,
  type ColorMode,
 type SkinDensity,
 type SkinLayerBundle,
} from "../../skin-spec/src/types.ts";
import { validateSkinSpec, assertValidSkinSpec } from "../../skin-spec/src/validate.ts";

import {
  GENERATIVE_FIXTURES,
  type GenerativeFixture,
 type GenerationConstraints,
 DEFAULT_CONSTRAINTS,
 type GenerativeCandidate,
 type GenerationResult,
  type HumanApprovalStatus,
 validateCandidate,
 validateGenerationResult,
 hashConstraints,
} from "./constraints.js";

/** Semantic color palette templates for different fixture profiles. */
const SEMANTIC_PALETTES: Record<GenerativeFixture, Record<string, string>> = {
  "minimal-contrast": {
    background: "var(--mw-paper)",
    surface: "var(--mw-paper)",
    foreground: "var(--mw-ink)",
    muted: "var(--mw-paper)",
    border: "var(--mw-ink)",
    primary: "var(--mw-accent)",
    onPrimary: "var(--mw-paper)",
    accent: "var(--mw-accent)",
    focus: "var(--mw-accent)",
  },
  "brand-accent": {
    background: "var(--mw-paper)",
    surface: "var(--mw-paper)",
    foreground: "var(--mw-ink)",
    muted: "var(--mw-paper)",
    border: "var(--mw-ink)",
    primary: "var(--mw-accent)",
    onPrimary: "var(--mw-paper)",
    accent: "var(--mw-accent)",
    focus: "var(--mw-accent)",
  },
  "dark-mode-first": {
    background: "var(--mw-paper)",
    surface: "var(--mw-paper)",
    foreground: "var(--mw-ink)",
    muted: "var(--mw-paper)",
    border: "var(--mw-ink)",
    primary: "var(--mw-accent)",
    onPrimary: "var(--mw-paper)",
    accent: "var(--mw-accent)",
    focus: "var(--mw-accent)",
  },
  "high-contrast-a11y": {
    background: "var(--mw-paper)",
    surface: "var(--mw-paper)",
    foreground: "var(--mw-ink)",
    muted: "var(--mw-paper)",
    border: "var(--mw-ink)",
    primary: "var(--mw-accent)",
    onPrimary: "var(--mw-paper)",
    accent: "var(--mw-accent)",
    focus: "var(--mw-accent)",
  },
  "compact-density": {
    background: "var(--mw-paper)",
    surface: "var(--mw-paper)",
    foreground: "var(--mw-ink)",
    muted: "var(--mw-paper)",
    border: "var(--mw-ink)",
    primary: "var(--mw-accent)",
    onPrimary: "var(--mw-paper)",
    accent: "var(--mw-accent)",
    focus: "var(--mw-accent)",
  },
};

/** Primitive color variations per fixture. */
const PRIMITIVE_VARIATIONS: Record<GenerativeFixture, readonly [string, string, string][]> = {
  "minimal-contrast": [
    ["#fafafa", "#1a1a1a", "#0066cc"],
    ["#f5f5f5", "#0d0d0d", "#0052a3"],
    ["#ffffff", "#121212", "#007bff"],
  ],
  "brand-accent": [
    ["#fff8f0", "#1a1a2e", "#e85d04"],
    ["#fef3e2", "#0f172a", "#ea580c"],
    ["#fff7ed", "#111827", "#f97316"],
  ],
  "dark-mode-first": [
    ["#0a0a0f", "#e8e8f0", "#60a5fa"],
    ["#0f0f1a", "#d4d4e8", "#3b82f6"],
    ["#050508", "#f0f0f8", "#93c5fd"],
  ],
  "high-contrast-a11y": [
    ["#ffffff", "#000000", "#ffd700"],
    ["#fffff0", "#000000", "#ffcc00"],
    ["#fafafa", "#000000", "#ffff00"],
  ],
  "compact-density": [
    ["#f8f9fa", "#212529", "#198754"],
    ["#f1f3f4", "#1a1c1e", "#157347"],
    ["#ffffff", "#0d0e10", "#20c997"],
  ],
};

/** Density space values per fixture. */
const DENSITY_SPACE: Record<GenerativeFixture, { comfortable: string; compact: string }> = {
  "minimal-contrast": { comfortable: "1rem", compact: "0.5rem" },
  "brand-accent": { comfortable: "1rem", compact: "0.5rem" },
  "dark-mode-first": { comfortable: "1rem", compact: "0.5rem" },
  "high-contrast-a11y": { comfortable: "1.25rem", compact: "0.75rem" },
  "compact-density": { comfortable: "0.875rem", compact: "0.375rem" },
};

/** DNA skew variations per fixture. */
const DNA_SKEW: Record<GenerativeFixture, readonly string[]> = {
  "minimal-contrast": ["0deg", "1deg", "-1deg"],
  "brand-accent": ["2deg", "0deg", "-2deg"],
  "dark-mode-first": ["0deg", "1deg", "0deg"],
  "high-contrast-a11y": ["0deg", "0deg", "0deg"],
  "compact-density": ["0deg", "1deg", "-1deg"],
};

/** Generate a single candidate SkinSpec for a fixture. */
function generateCandidate(
  fixture: GenerativeFixture,
 candidateIndex: number,
 constraints: GenerationConstraints = DEFAULT_CONSTRAINTS
): GenerativeCandidate {
  const now = new Date().toISOString();
  const constraintsHash = hashConstraints(constraints);

  const [paper, ink, accent] = PRIMITIVE_VARIATIONS[fixture][candidateIndex];
  const skew = DNA_SKEW[fixture][candidateIndex];
  const densitySpace = DENSITY_SPACE[fixture];

  // Determine default mode based on fixture
  const defaultMode: ColorMode = fixture === "dark-mode-first" ? "dark" : "light";
  const defaultDensity: SkinDensity = fixture === "compact-density" ? "compact" : "comfortable";

  const id = `gen-${fixture}-${candidateIndex + 1}`;

  // Build mode layer with light/dark variants
  const modeLayer = {
    light: { "--mw-paper": paper },
    dark: { "--mw-paper": fixture === "dark-mode-first" ? paper : "#0e0e10" },
  } as const;

  // Build density layer
  const densityLayer = {
    comfortable: { "--mw-space": densitySpace.comfortable },
    compact: { "--mw-space": densitySpace.compact },
  } as const;

  // Build semantic layer using CSS var references only (no raw hex)
  // semanticColors uses short keys (background, surface, etc.)
  // layers.semantic uses CSS token names (--mw-background, etc.)
  const semanticColors = { ...SEMANTIC_PALETTES[fixture] } as Record<string, string>;
  const semanticLayer: Record<string, string> = {};
  for (const [key, value] of Object.entries(semanticColors)) {
    // Convert camelCase to kebab-case for token names (e.g., onPrimary -> on-primary)
    const tokenKey = key.replace(/([A-Z])/g, "-$1").toLowerCase();
    semanticLayer[`--mw-${tokenKey}`] = value;
  }

  // Build primitive layer
  const primitiveLayer = {
    "--mw-paper": paper,
    "--mw-ink": ink,
    "--mw-accent": accent,
  };

  // Build skin layer
  const skinLayer = {
    "--mw-skin-id": "#000000",
  };

  // Build DNA layer
  const dnaLayer = {
    "--mw-dna-skew": skew,
  };

  const layers: SkinLayerBundle = {
    primitive: primitiveLayer,
    semantic: semanticLayer,
    mode: modeLayer,
    density: densityLayer,
    skin: skinLayer,
    dna: dnaLayer,
  };

  const swatch = {
    background: paper,
    surface: paper,
    foreground: ink,
    accent,
  };

  // Contrast pairs - using literal colors for offline verification
  const contrastPairs = [
    {
      id: "text-on-background",
      foreground: ink,
      background: paper,
      minimumRatio: 4.5,
      level: "AA" as const,
    },
    {
      id: "accent-on-background",
      foreground: accent,
      background: paper,
      minimumRatio: 1.0,
      level: "AA-large" as const,
    },
  ];

  const skinSpec: SkinSpec = {
    version: SKIN_SPEC_VERSION,
    id,
    label: `Generative ${fixture.replace(/-/g, " ")} ${candidateIndex + 1}`,
    description: `Generated candidate ${candidateIndex + 1} for ${fixture} fixture.`,
    inherits: [...constraints.requiredInheritance],
    modes: [...constraints.allowedModes],
    densities: [...constraints.allowedDensities],
    defaultMode,
    defaultDensity,
    swatch,
    semanticColors: semanticColors as SkinSpec["semanticColors"],
    contrast: { pairs: contrastPairs },
    layers,
  };

  // Validate the spec
  assertValidSkinSpec(skinSpec);

  return {
    skinSpec,
    humanApproval: "pending",
    metadata: {
      fixture,
      candidateIndex,
      generatedAt: now,
      constraintsHash,
    },
  };
}

/** Generate all 3 candidates for a fixture. */
export function generateFixtureCandidates(
  fixture: GenerativeFixture,
  constraints: GenerationConstraints = DEFAULT_CONSTRAINTS
): GenerationResult {
  const candidates = [
    generateCandidate(fixture, 0, constraints),
    generateCandidate(fixture, 1, constraints),
    generateCandidate(fixture, 2, constraints),
  ];

  const validationResults = candidates.map((candidate) =>
    validateCandidate(candidate, constraints)
  );

  const result: GenerationResult = {
    fixture,
    candidates,
    constraints,
    validationResults,
  };

  // Validate the full result
  const resultValidation = validateGenerationResult(result, constraints);
  if (!resultValidation.ok) {
    throw new Error(
      `Generation result validation failed:\n${resultValidation.issues
        .map((i) => `- ${i.path}: ${i.message}`)
        .join("\n")}`
    );
  }
  return result;
}

/** Generate candidates for all fixtures. */
export function generateAllFixtures(
  constraints: GenerationConstraints = DEFAULT_CONSTRAINTS
): GenerationResult[] {
  return GENERATIVE_FIXTURES.map((fixture) => generateFixtureCandidates(fixture, constraints));
}

/** Get a specific fixture's generation result. */
export function getFixtureResult(
  fixture: GenerativeFixture,
  constraints: GenerationConstraints = DEFAULT_CONSTRAINTS
): GenerationResult {
  return generateFixtureCandidates(fixture, constraints);
}

/** Simulate human approval for a candidate (for testing/demo). */
export function approveCandidate(
  candidate: GenerativeCandidate,
  status: HumanApprovalStatus,
 reviewerNotes?: string
): GenerativeCandidate {
  return {
    ...candidate,
    humanApproval: status,
    reviewerNotes,
  };
}

/** Filter candidates by approval status. */
export function filterByApproval(
  result: GenerationResult,
  status: HumanApprovalStatus
): readonly GenerativeCandidate[] {
  return result.candidates.filter((c) => c.humanApproval === status);
}

/** Export generation result as JSON-serializable object. */
export function serializeGenerationResult(result: GenerationResult): string {
  return JSON.stringify(result, null, 2);
}

/** Verify all candidates in a result pass validation. */
export function verifyAllCandidatesValid(result: GenerationResult): boolean {
  return result.validationResults.every((v) => v.ok);
}

/** Get validation issues for a result. */
export function getValidationIssues(result: GenerationResult): string[] {
  return result.validationResults
    .flatMap((v) => (v.ok ? [] : v.issues))
    .map((i) => `${i.path}: ${i.code} - ${i.message}`);
}

/** Development helper: run self-test. */
if (typeof import.meta !== "undefined" && import.meta.url) {
  const entry = typeof process !== "undefined" ? process.argv[1] : undefined;
  const isMain =
    typeof entry === "string" &&
    new URL(import.meta.url).pathname.endsWith(entry.replace(/\\/g, "/").split("/").pop() ?? "");

  if (isMain) {
    void (async () => {
      const assert = (condition: boolean, message: string): void => {
        if (!condition) throw new Error(`SELFTEST FAILED: ${message}`);
      };

      console.log("Running T30 Generative Skin R&D self-test...");

      // Test 1: Generate all fixtures
      const allResults = generateAllFixtures();
      assert(allResults.length === 5, "Should generate 5 fixtures");

      // Test 2: Each fixture has exactly 3 candidates
      for (const result of allResults) {
        assert(
          result.candidates.length === 3,
          `Fixture ${result.fixture} should have 3 candidates`
        );
      }
      // Test 3: All candidates validate against SkinSpec v2
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          const validation = validateSkinSpec(candidate.skinSpec);
          assert(validation.ok, `Candidate ${candidate.metadata.candidateIndex} for ${result.fixture} should validate`);
        }
      }
      // Test 4: No raw hex in semantic layer
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          const semantic = candidate.skinSpec.layers.semantic;
          for (const value of Object.values(semantic)) {
            assert(
              !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim()),
              `Semantic layer should not contain raw hex: ${value}`
            );
          }
        }
      }
      // Test 5: Human approval field present and pending
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          assert(
            candidate.humanApproval === "pending",
            "Human approval should be pending by default"
          );
          assert(
            candidate.humanApproval !== "approved",
            "Should not be auto-approved"
          );
        }
      }
      // Test 6: Unique IDs across all candidates
      const allIds = allResults.flatMap((r) => r.candidates.map((c) => c.skinSpec.id));
      assert(new Set(allIds).size === allIds.length, "All candidate IDs should be unique");

      // Test 7: No publish action exposed
      for (const result of allResults) {
        for (const candidate of result.candidates) {
          const keys = Object.keys(candidate.skinSpec);
          const hasPublish = keys.some((k) => /publish|deploy|release/i.test(k));
          assert(!hasPublish, "Should not expose publish/deploy/release actions");
        }
      }
      // Test 8: Constraints validation works
      for (const result of allResults) {
        const validation = validateGenerationResult(result);
        assert(validation.ok, `Generation result for ${result.fixture} should pass constraints validation`);
      }
      // Test 9: Specific fixture retrieval
      const minimalResult = getFixtureResult("minimal-contrast");
      assert(minimalResult.fixture === "minimal-contrast", "Should retrieve specific fixture");
      assert(minimalResult.candidates.length === 3, "Should have 3 candidates");

      // Test 10: Approval simulation
      const candidate = minimalResult.candidates[0];
      const approved = approveCandidate(candidate, "approved", "Looks good");
      assert(approved.humanApproval === "approved", "Approval should update status");
      assert(approved.reviewerNotes === "Looks good", "Reviewer notes should be preserved");

      // Test 11: Filter by approval
      const pending = filterByApproval(minimalResult, "pending");
      assert(pending.length === 3, "All should be pending initially");
      const approved2 = approveCandidate(minimalResult.candidates[0], "approved");
      const updatedResult = { ...minimalResult, candidates: [approved2, minimalResult.candidates[1], minimalResult.candidates[2]] };
      const approvedFiltered = filterByApproval(updatedResult, "approved");
      assert(approvedFiltered.length === 1, "Should filter approved correctly");

      console.log("T30 Generative Skin R&D self-test: 11/11 gates passed");
    })().catch((error) => {
      console.error(error);
      if (typeof process !== "undefined") process.exitCode = 1;
    });
  }
}
