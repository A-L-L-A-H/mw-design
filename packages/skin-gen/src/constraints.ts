/**
 * T30 - UG-030 Generative Skin R&D
 * Constraints and guardrails for constrained skin generation.
 *
 * No raw hex in semantic layer. Three candidates per fixture.
 * Human approval field required. No publish action exposed.
 */

import {
  type SkinSpec,
  type ValidationResult,
  SEMANTIC_COLOR_KEYS,
  SKIN_ID_PATTERN,
  TOKEN_NAME_PATTERN,
  COLOR_MODES,
  SKIN_DENSITIES,
  LAYER_ORDER,
} from "../../skin-spec/src/types.ts";
import { validateSkinSpec, isSafeTokenValue } from "../../skin-spec/src/validate.ts";

/** Supported generative fixture profiles. */
export const GENERATIVE_FIXTURES = [
  "minimal-contrast",
  "brand-accent",
  "dark-mode-first",
  "high-contrast-a11y",
  "compact-density",
] as const;

export type GenerativeFixture = (typeof GENERATIVE_FIXTURES)[number];

/** Generation constraints that must hold for every candidate. */
export interface GenerationConstraints {
  /** Skin ID pattern: lowercase, hyphen-separated, max 64 chars. */
  readonly idPattern: RegExp;
  /** Required semantic color keys (all must be present). */
  readonly requiredSemanticKeys: readonly string[];
  /** No raw hex allowed in semantic layer values. */
  readonly forbidRawHexInSemantic: boolean;
  /** Must provide exactly 3 candidates per fixture. */
  readonly candidatesPerFixture: 3;
  /** Human approval gate must be present in output. */
  readonly requireHumanApproval: boolean;
  /** Must not expose any publish/deploy action. */
  readonly noPublishAction: boolean;
  /** Output must validate against SkinSpec v2. */
  readonly validateAgainstSkinSpecV2: boolean;
  /** Allowed color modes. */
  readonly allowedModes: readonly string[];
  /** Allowed densities. */
  readonly allowedDensities: readonly string[];
  /** Maximum token value length. */
  readonly maxTokenValueLength: number;
  /** Required inheritance chain. */
  readonly requiredInheritance: readonly string[];
}

/** Default constraints for generative skin R&D. */
export const DEFAULT_CONSTRAINTS: GenerationConstraints = {
  idPattern: SKIN_ID_PATTERN,
  requiredSemanticKeys: [...SEMANTIC_COLOR_KEYS],
  forbidRawHexInSemantic: true,
  candidatesPerFixture: 3,
  requireHumanApproval: true,
  noPublishAction: true,
  validateAgainstSkinSpecV2: true,
  allowedModes: [...COLOR_MODES],
  allowedDensities: [...SKIN_DENSITIES],
  maxTokenValueLength: 512,
  requiredInheritance: [...LAYER_ORDER],
};

/** Human approval status for a generated candidate. */
export type HumanApprovalStatus = "pending" | "approved" | "rejected";

/** Represents a generative candidate with approval gate. */
export interface GenerativeCandidate {
  /** The generated SkinSpec v2 document. */
  readonly skinSpec: SkinSpec;
  /** Human approval state - must be present, never auto-approved. */
  readonly humanApproval: HumanApprovalStatus;
  /** Optional reviewer notes. */
  readonly reviewerNotes?: string;
  /** Generation metadata. */
  readonly metadata: {
    readonly fixture: GenerativeFixture;
    readonly candidateIndex: number; // 0, 1, 2
    readonly generatedAt: string; // ISO timestamp
    readonly constraintsHash: string; // Hash of constraints used
  };
}

/** Result of generating candidates for a fixture. */
export interface GenerationResult {
  readonly fixture: GenerativeFixture;
  readonly candidates: readonly GenerativeCandidate[];
  readonly constraints: GenerationConstraints;
  readonly validationResults: readonly ValidationResult[];
}

/** Validate a single candidate against constraints. */
export function validateCandidate(
  candidate: GenerativeCandidate,
  constraints: GenerationConstraints = DEFAULT_CONSTRAINTS
): ValidationResult {
  const issues: Array<{ path: string; code: string; message: string }> = [];

  // 1. Validate against SkinSpec v2
  if (constraints.validateAgainstSkinSpecV2) {
    const specValidation = validateSkinSpec(candidate.skinSpec);
    if (!specValidation.ok) {
      issues.push(...specValidation.issues);
    }
  }
  // 2. Check human approval field exists and is not auto-approved
  if (constraints.requireHumanApproval) {
    if (candidate.humanApproval === undefined) {
      issues.push({
        path: "humanApproval",
        code: "MISSING_HUMAN_APPROVAL",
        message: "Human approval field is required for every candidate.",
      });
    }
    if (candidate.humanApproval === "approved") {
      issues.push({
        path: "humanApproval",
        code: "AUTO_APPROVED",
        message: "Candidates must not be auto-approved. Human review required.",
      });
    }
  }
  // 3. Check no raw hex in semantic layer
  if (constraints.forbidRawHexInSemantic) {
    const semanticLayer = candidate.skinSpec.layers.semantic;
    for (const [key, value] of Object.entries(semanticLayer)) {
      if (typeof value === "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim())) {
        issues.push({
          path: `layers.semantic.${key}`,
          code: "RAW_HEX_IN_SEMANTIC",
          message: `Semantic layer must not contain raw hex color: ${value}. Use CSS var references instead.`,
        });
      }
    }
  }

  // 4. Check ID pattern
  if (!constraints.idPattern.test(candidate.skinSpec.id)) {
    issues.push({
      path: "id",
      code: "INVALID_ID",
      message: `Skin ID must match pattern: ${constraints.idPattern.source}`,
    });
  }

  // 5. Check all required semantic keys present
  for (const requiredKey of constraints.requiredSemanticKeys) {
    if (!(requiredKey in candidate.skinSpec.semanticColors)) {
      issues.push({
        path: `semanticColors.${requiredKey}`,
        code: "MISSING_SEMANTIC_KEY",
        message: `Required semantic color key missing: ${requiredKey}`,
      });
    }
  }

  // 6. Check no publish action exposed (structural check)
  if (constraints.noPublishAction) {
    const specKeys = Object.keys(candidate.skinSpec);
    if (specKeys.some((k) => /publish|deploy|release/i.test(k))) {
      issues.push({
        path: "skinSpec",
        code: "PUBLISH_ACTION_EXPOSED",
        message: "SkinSpec must not expose publish/deploy/release actions.",
      });
    }
  }

  // 7. Check token value safety (only for flat token map layers)
  const flatLayers = ["primitive", "semantic", "skin", "dna"] as const;
  for (const layerName of flatLayers) {
    const layer = candidate.skinSpec.layers[layerName];
    if (layer && typeof layer === "object") {
      for (const [tokenName, tokenValue] of Object.entries(layer)) {
        if (!isSafeTokenValue(tokenValue)) {
          issues.push({
            path: `layers.${layerName}.${tokenName}`,
            code: "UNSAFE_TOKEN_VALUE",
            message: `Unsafe token value: ${tokenValue}`,
          });
        }
      }
    }
  }

  // Mode and density layers have nested structure - validate them separately
  const modeLayer = candidate.skinSpec.layers.mode;
  if (modeLayer && typeof modeLayer === "object") {
    for (const [modeName, modeTokens] of Object.entries(modeLayer)) {
      if (modeTokens && typeof modeTokens === "object") {
        for (const [tokenName, tokenValue] of Object.entries(modeTokens)) {
          if (!isSafeTokenValue(tokenValue)) {
            issues.push({
              path: `layers.mode.${modeName}.${tokenName}`,
              code: "UNSAFE_TOKEN_VALUE",
              message: `Unsafe token value: ${tokenValue}`,
            });
          }
        }
      }
    }
  }

  const densityLayer = candidate.skinSpec.layers.density;
  if (densityLayer && typeof densityLayer === "object") {
    for (const [densityName, densityTokens] of Object.entries(densityLayer)) {
      if (densityTokens && typeof densityTokens === "object") {
        for (const [tokenName, tokenValue] of Object.entries(densityTokens)) {
          if (!isSafeTokenValue(tokenValue)) {
            issues.push({
              path: `layers.density.${densityName}.${tokenName}`,
              code: "UNSAFE_TOKEN_VALUE",
              message: `Unsafe token value: ${tokenValue}`,
            });
          }
        }
      }
    }
  }

  return { ok: issues.length === 0, issues };
}

/** Validate a full generation result (3 candidates). */
export function validateGenerationResult(
  result: GenerationResult,
  constraints: GenerationConstraints = DEFAULT_CONSTRAINTS
): ValidationResult {
  const issues: Array<{ path: string; code: string; message: string }> = [];

  // Check exactly 3 candidates
  if (result.candidates.length !== constraints.candidatesPerFixture) {
    issues.push({
      path: "candidates",
      code: "CANDIDATE_COUNT",
      message: `Expected exactly ${constraints.candidatesPerFixture} candidates, got ${result.candidates.length}`,
    });
  }

  // Validate each candidate
  result.candidates.forEach((candidate, index) => {
    const candidateValidation = validateCandidate(candidate, constraints);
    if (!candidateValidation.ok) {
      candidateValidation.issues.forEach((issue) => {
        issues.push({
          path: `candidates[${index}].${issue.path}`,
          code: issue.code,
          message: issue.message,
        });
      });
    }

    // Check candidate index matches
    if (candidate.metadata.candidateIndex !== index) {
      issues.push({
        path: `candidates[${index}].metadata.candidateIndex`,
        code: "INDEX_MISMATCH",
        message: `Candidate index mismatch: expected ${index}, got ${candidate.metadata.candidateIndex}`,
      });
    }

    // Check fixture matches
    if (candidate.metadata.fixture !== result.fixture) {
      issues.push({
        path: `candidates[${index}].metadata.fixture`,
        code: "FIXTURE_MISMATCH",
        message: `Fixture mismatch: expected ${result.fixture}, got ${candidate.metadata.fixture}`,
      });
    }
  });

  // Check all candidates have unique IDs
  const ids = result.candidates.map((c) => c.skinSpec.id);
  if (new Set(ids).size !== ids.length) {
    issues.push({
      path: "candidates",
      code: "DUPLICATE_IDS",
      message: "All candidates must have unique skin IDs.",
    });
  }

  return { ok: issues.length === 0, issues };
}

/** Create a constraints hash for reproducibility. */
export function hashConstraints(constraints: GenerationConstraints): string {
  const crypto = require("node:crypto");
  const canonical = JSON.stringify(constraints, Object.keys(constraints).sort());
  return crypto.createHash("sha256").update(canonical).digest("hex").slice(0, 16);
}
