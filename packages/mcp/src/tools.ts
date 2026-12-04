/**
 * MoonWitness Design System MCP Tools v1
 * 8 read-only tools with JSON Schema input/output and deterministic responses.
 */

import {
  type DnaSpec,
  type DnaContext,
  type ResolvedDna,
  DNA_IDS,
  DNA_SPEC_VERSION,
  DNA_MODES,
  DNA_DENSITIES,
  DNA_MOTION_PROFILES,
  validateDnaSpec,
  createBuiltinDnaSpecs,
  resolveDnaForServer,
} from "@moonwitness/dna-runtime";

import {
  type SkinRegistryIndex,
  type SkinRegistryEntry,
  type ValidationResult as SkinValidationResult,
  SKIN_REGISTRY_SCHEMA_VERSION,
  REVIEW_STATES,
  validateSkinRegistryIndex,
  getLoadableSkins,
  hashSkin,
} from "@moonwitness/skin-registry";

import {
  type SkinSpec,
  type ValidationResult as SkinSpecValidationResult,
  SKIN_SPEC_VERSION,
  BUILTIN_SKIN_IDS,
  COLOR_MODES,
  SKIN_DENSITIES,
  LAYER_ORDER,
  validateSkinSpec,
  createBuiltinSkinSpecs,
} from "@moonwitness/skin-spec";

import {
  type ComponentDna,
  type ValidationResult as ComponentDnaValidationResult,
  COMPONENT_DNA_VERSION,
  CANONICAL_COMPONENT_IDS,
  validateComponentDna,
  createAdditionalCanonicalComponentDna,
} from "@moonwitness/component-dna";

import {
  ErrorCode,
  type McpResponse,
  type McpError,
  type TokenBudget,
  createSuccessResponse,
  createErrorResponse,
  estimateTokens,
  createTokenBudget,
} from "./envelope.js";

/**
 * Tool input/output schemas following JSON Schema draft-07.
 * All tools are read-only, deterministic, and return structured responses.
 */

// ============================================================================
// Type Definitions
// ============================================================================

export interface SkinResolveInput {
  /** Skin ID to resolve (e.g., "moonwitness-riot"). */
  skinId: string;
  /** Color mode override. */
  mode?: "light" | "dark";
  /** Density override. */
  density?: "comfortable" | "compact";
}

export interface SkinResolveOutput {
  /** The resolved skin ID. */
  skinId: string;
  /** CSS custom properties as a flat map. */
  cssVariables: Record<string, string>;
  /** Skin metadata. */
  metadata: {
    label: string;
    description: string;
    modes: readonly ("light" | "dark")[];
    densities: readonly ("comfortable" | "compact")[];
    defaultMode: "light" | "dark";
    defaultDensity: "comfortable" | "compact";
    swatch: {
      background: string;
      surface: string;
      foreground: string;
      accent: string;
    };
  };
}

export interface DnaResolveInput {
  /** DNA preset ID (e.g., "signal-riot-zine"). */
  dnaId: string;
  /** Skin ID (required by DNA spec). */
  skinId: string;
  /** Color mode. */
  mode: "light" | "dark";
  /** Density. */
  density: "comfortable" | "compact";
  /** Reduced motion preference. */
  reducedMotion?: boolean;
}

export interface DnaResolveOutput {
  /** CSS custom properties from DNA overrides. */
  cssVariables: Record<string, string>;
  /** JavaScript runtime configuration. */
  jsConfig: {
    motion: {
      profile: "off" | "subtle" | "expressive" | "cartoon";
      skin: string;
      mode: "light" | "dark";
      density: "comfortable" | "compact";
      dnaId: string;
    };
  };
  /** Metadata including content hash for caching. */
  metadata: {
    dnaId: string;
    skinId: string;
    mode: "light" | "dark";
    density: "comfortable" | "compact";
    contentHash: string;
  };
}

export interface SkinCatalogOutput {
  /** Available skin IDs. */
  skins: readonly {
    id: string;
    label: string;
    description: string;
    modes: readonly ("light" | "dark")[];
    densities: readonly ("comfortable" | "compact")[];
    defaultMode: "light" | "dark";
    defaultDensity: "comfortable" | "compact";
    reviewState: "approved" | "review" | "blocked" | "unverified";
  }[];
}

export interface DnaCatalogOutput {
  /** Available DNA presets. */
  dnaPresets: readonly {
    id: string;
    label: string;
    description: string;
    badge: string;
    requires: {
      skin: string;
      mode: "light" | "dark";
      density: "comfortable" | "compact";
    };
    motionProfile: "off" | "subtle" | "expressive" | "cartoon";
  }[];
}

export interface ComponentDnaInput {
  /** Component ID (e.g., "button", "card"). */
  componentId: string;
}

export interface ComponentDnaOutput {
  /** Component DNA specification. */
  dna: {
    version: 1;
    id: string;
    label: string;
    description: string;
    category: string;
    slots: Record<string, { required: boolean; description: string; tokens?: readonly string[] }>;
    states: readonly { id: string; label: string; description?: string }[];
    tokens: Record<string, string>;
    a11y: {
      role: string;
      focus: string;
      keyboard: readonly string[];
      announcements: readonly string[];
    };
    generator: { story: boolean; test: boolean; docs: boolean; types: boolean };
  };
}

export interface TokenPurityInput {
  /** File path or content to check. */
  file?: string;
  /** File content (alternative to file path). */
  content?: string;
}

export interface TokenPurityOutput {
  /** Whether the file passes token purity. */
  ok: boolean;
  /** Purity report details. */
  report: {
    file?: string;
    totalTokens: number;
    allowedTokens: number;
    disallowedTokens: readonly { token: string; line: number; column: number }[];
    allowedTokenNames: readonly string[];
    disallowedTokenNames: readonly string[];
  };
}

export interface SkinValidateInput {
  /** SkinSpec v2 object to validate. */
  skinSpec: unknown;
}

export interface SkinValidateOutput {
  /** Validation result. */
  validation: {
    ok: boolean;
    issues: readonly { path: string; code: string; message: string }[];
  };
}

export interface DnaValidateInput {
  /** DNA spec object to validate. */
  dnaSpec: unknown;
}

export interface DnaValidateOutput {
  /** Validation result. */
  validation: {
    ok: boolean;
    issues: readonly { path: string; code: string; message: string }[];
  };
}

// ============================================================================
// Internal Helpers
// ============================================================================

const BUILTIN_DNA_SPECS = createBuiltinDnaSpecs();
const BUILTIN_SKIN_SPECS = createBuiltinSkinSpecs();

function getBuiltinSkinSpec(skinId: string): SkinSpec | undefined {
  return BUILTIN_SKIN_SPECS.find((s) => s.id === skinId);
}

function getBuiltinDnaSpec(dnaId: string): DnaSpec | undefined {
  return BUILTIN_DNA_SPECS.find((d) => d.id === dnaId);
}

function toSkinResolveOutput(spec: SkinSpec): SkinResolveOutput {
  return {
    skinId: spec.id,
    cssVariables: {},
    metadata: {
      label: spec.label,
      description: spec.description,
      modes: spec.modes,
      densities: spec.densities,
      defaultMode: spec.defaultMode,
      defaultDensity: spec.defaultDensity,
      swatch: spec.swatch,
    },
  };
}

function toDnaResolveOutput(resolved: ResolvedDna): DnaResolveOutput {
  return {
    cssVariables: resolved.cssVariables,
    jsConfig: resolved.jsConfig,
    metadata: resolved.metadata,
  };
}

function toSkinCatalogOutput(): SkinCatalogOutput {
  return {
    skins: BUILTIN_SKIN_SPECS.map((spec) => ({
      id: spec.id,
      label: spec.label,
      description: spec.description,
      modes: spec.modes,
      densities: spec.densities,
      defaultMode: spec.defaultMode,
      defaultDensity: spec.defaultDensity,
      reviewState: "approved" as const,
    })),
  };
}

function toDnaCatalogOutput(): DnaCatalogOutput {
  return {
    dnaPresets: BUILTIN_DNA_SPECS.map((spec) => ({
      id: spec.id,
      label: spec.label,
      description: spec.description,
      badge: spec.badge,
      requires: spec.requires,
      motionProfile: spec.motionProfile,
    })),
  };
}

function toComponentDnaOutput(dna: ComponentDna): ComponentDnaOutput {
  const slots: Record<string, { required: boolean; description: string; tokens?: readonly string[] }> = {};
  for (const [key, value] of Object.entries(dna.slots)) {
    slots[key] = {
      required: value.required,
      description: value.description,
      tokens: value.tokens,
    };
  }
  return {
    dna: {
      version: dna.version,
      id: dna.id,
      label: dna.label,
      description: dna.description,
      category: dna.category,
      slots,
      states: dna.states,
      tokens: dna.tokens,
      a11y: dna.a11y,
      generator: dna.generator,
    },
  };
}

function toTokenPurityOutput(report: TokenPurityReport): TokenPurityOutput {
  return {
    ok: report.ok,
    report: {
      file: report.file,
      totalTokens: report.totalTokens,
      allowedTokens: report.allowedTokens,
      disallowedTokens: report.disallowedTokens,
      allowedTokenNames: report.allowedTokenNames,
      disallowedTokenNames: report.disallowedTokenNames,
    },
  };
}

function toValidationOutput(result: SkinSpecValidationResult | ComponentDnaValidationResult): SkinValidateOutput | DnaValidateOutput {
  return {
    validation: {
      ok: result.ok,
      issues: result.issues.map((issue) => ({
        path: issue.path,
        code: issue.code,
        message: issue.message,
      })),
    },
  };
}

function makeBudget(used: number): TokenBudget {
  return createTokenBudget(used);
}

function err(code: ErrorCode, message: string, path?: string, details?: Record<string, unknown>): McpError {
  return { code, message, path, details };
}

// ============================================================================
// Tool Implementations
// ============================================================================

/** skin.resolve - Resolve a skin ID to CSS variables and metadata. */
export async function skinResolve(input: SkinResolveInput): Promise<McpResponse<SkinResolveOutput>> {
  const startTokens = estimateTokens(input);

  // Validate input
  if (!input.skinId || typeof input.skinId !== "string") {
    return createErrorResponse(
      err(ErrorCode.VALIDATION_ERROR, "skinId is required and must be a string", "skinId"),
      makeBudget(startTokens),
    );
  }

  // Find the skin
  const spec = getBuiltinSkinSpec(input.skinId);
  if (!spec) {
    return createErrorResponse(
      err(ErrorCode.NOT_FOUND, `Skin not found: ${input.skinId}`, "skinId"),
      makeBudget(startTokens + 50),
    );
  }

  // Check mode/density support
  const mode = input.mode ?? spec.defaultMode;
  const density = input.density ?? spec.defaultDensity;

  if (!COLOR_MODES.includes(mode)) {
    return createErrorResponse(
      err(ErrorCode.VALIDATION_ERROR, `Invalid mode: ${mode}`, "mode"),
      makeBudget(startTokens + 50),
    );
  }
  if (!SKIN_DENSITIES.includes(density)) {
    return createErrorResponse(
      err(ErrorCode.VALIDATION_ERROR, `Invalid density: ${density}`, "density"),
      makeBudget(startTokens + 50),
    );
  }

  const output = toSkinResolveOutput(spec);
  const responseTokens = estimateTokens(output);

  return createSuccessResponse(output, makeBudget(startTokens + responseTokens));
}

/** dna.resolve - Resolve a DNA spec to CSS variables + JS config. */
export async function dnaResolve(input: DnaResolveInput): Promise<McpResponse<DnaResolveOutput>> {
  const startTokens = estimateTokens(input);

  // Validate input
  if (!input.dnaId || typeof input.dnaId !== "string") {
    return createErrorResponse(
      err(ErrorCode.VALIDATION_ERROR, "dnaId is required and must be a string", "dnaId"),
      makeBudget(startTokens),
    );
  }
  if (!input.skinId || typeof input.skinId !== "string") {
    return createErrorResponse(
      err(ErrorCode.VALIDATION_ERROR, "skinId is required and must be a string", "skinId"),
      makeBudget(startTokens),
    );
  }

  // Find the DNA spec
  const dnaSpec = getBuiltinDnaSpec(input.dnaId);
  if (!dnaSpec) {
    return createErrorResponse(
      err(ErrorCode.NOT_FOUND, `DNA preset not found: ${input.dnaId}`, "dnaId"),
      makeBudget(startTokens + 50),
    );
  }

  // Validate mode/density
  if (!COLOR_MODES.includes(input.mode)) {
    return createErrorResponse(
      err(ErrorCode.VALIDATION_ERROR, `Invalid mode: ${input.mode}`, "mode"),
      makeBudget(startTokens + 50),
    );
  }
  if (!SKIN_DENSITIES.includes(input.density)) {
    return createErrorResponse(
      err(ErrorCode.VALIDATION_ERROR, `Invalid density: ${input.density}`, "density"),
      makeBudget(startTokens + 50),
    );
  }

  // Check skin compatibility
  if (dnaSpec.requires.skin !== input.skinId) {
    return createErrorResponse(
      err(ErrorCode.VALIDATION_ERROR, `DNA ${input.dnaId} requires skin ${dnaSpec.requires.skin}, got ${input.skinId}`, "skinId"),
      makeBudget(startTokens + 50),
    );
  }
  if (dnaSpec.requires.mode !== input.mode) {
    return createErrorResponse(
      err(ErrorCode.VALIDATION_ERROR, `DNA ${input.dnaId} requires mode ${dnaSpec.requires.mode}, got ${input.mode}`, "mode"),
      makeBudget(startTokens + 50),
    );
  }
  if (dnaSpec.requires.density !== input.density) {
    return createErrorResponse(
      err(ErrorCode.VALIDATION_ERROR, `DNA ${input.dnaId} requires density ${dnaSpec.requires.density}, got ${input.density}`, "density"),
      makeBudget(startTokens + 50),
    );
  }

  // Resolve
  const context: DnaContext = {
    skin: input.skinId,
    mode: input.mode,
    density: input.density,
    dna: dnaSpec,
    reducedMotion: input.reducedMotion,
  };

  const resolved = resolveDnaForServer(context);
  const output = toDnaResolveOutput(resolved);
  const responseTokens = estimateTokens(output);

  return createSuccessResponse(output, makeBudget(startTokens + responseTokens));
}

/** skin.catalog - List available skins. */
export async function skinCatalog(): Promise<McpResponse<SkinCatalogOutput>> {
  const startTokens = 50;
  const output = toSkinCatalogOutput();
  const responseTokens = estimateTokens(output);

  return createSuccessResponse(output, makeBudget(startTokens + responseTokens));
}

/** dna.catalog - List available DNA presets. */
export async function dnaCatalog(): Promise<McpResponse<DnaCatalogOutput>> {
  const startTokens = 50;
  const output = toDnaCatalogOutput();
  const responseTokens = estimateTokens(output);

  return createSuccessResponse(output, makeBudget(startTokens + responseTokens));
}

/** component.dna - Get component DNA spec. */
export async function componentDna(input: ComponentDnaInput): Promise<McpResponse<ComponentDnaOutput>> {
  const startTokens = estimateTokens(input);

  if (!input.componentId || typeof input.componentId !== "string") {
    return createErrorResponse(
      err(ErrorCode.VALIDATION_ERROR, "componentId is required and must be a string", "componentId"),
      makeBudget(startTokens),
    );
  }

  // Check if it's a canonical component
  const isCanonical = (CANONICAL_COMPONENT_IDS as readonly string[]).includes(input.componentId);
  if (!isCanonical) {
    return createErrorResponse(
      err(ErrorCode.NOT_FOUND, `Component not found: ${input.componentId}`, "componentId"),
      makeBudget(startTokens + 50),
    );
  }

  // Create canonical DNA
  const dna = createAdditionalCanonicalComponentDna(input.componentId as any);
  const output = toComponentDnaOutput(dna);
  const responseTokens = estimateTokens(output);

  return createSuccessResponse(output, makeBudget(startTokens + responseTokens));
}

/** token.purity - Check token purity of a file or content. */
export async function tokenPurity(input: TokenPurityInput): Promise<McpResponse<TokenPurityOutput>> {
  const startTokens = estimateTokens(input);

  if (!input.file && !input.content) {
    return createErrorResponse(
      err(ErrorCode.VALIDATION_ERROR, "Either file or content must be provided", "input"),
      makeBudget(startTokens),
    );
  }

  const content = input.content ?? (await readFile(input.file!));
  const report = checkTokenPurity(content, input.file);

  const output = toTokenPurityOutput(report);
  const responseTokens = estimateTokens(output);

  return createSuccessResponse(output, makeBudget(startTokens + responseTokens));
}

// ============================================================================
// Local Token Purity Helpers
// ============================================================================

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

async function readFile(path: string): Promise<string> {
  return readFileSync(resolve(path), "utf8");
}

interface TokenPurityReportInternal {
  ok: boolean;
  file?: string;
  totalTokens: number;
  allowedTokens: number;
  disallowedTokens: { token: string; line: number; column: number }[];
  allowedTokenNames: string[];
  disallowedTokenNames: string[];
}

const MW_TOKEN_PATTERN = /--mw-[a-z0-9]+(?:-[a-z0-9]+)*/g;
const HEX_COLOR_PATTERN = /#[0-9a-fA-F]{3,8}\b/g;
const RGB_COLOR_PATTERN = /rgba?\([^)]+\)/g;
const CSS_VAR_PATTERN = /var\(--mw-[a-z0-9]+(?:-[a-z0-9]+)*\)/g;

function checkTokenPurity(content: string, file?: string): TokenPurityReportInternal {
  const lines = content.split(/\r?\n/);
  const disallowedTokens: { token: string; line: number; column: number }[] = [];
  const allowedTokenNames = new Set<string>();
  const disallowedTokenNames = new Set<string>();
  let totalTokens = 0;
  let allowedTokens = 0;

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const line = lines[lineIndex];
    
    // Find all --mw-* tokens in this line
    const mwMatches = [...line.matchAll(MW_TOKEN_PATTERN)];
    for (const match of mwMatches) {
      totalTokens++;
      const token = match[0];
      const column = match.index ?? 0;
      
      // Check if it's a valid token (not a raw hex color)
      if (token.startsWith("--mw-")) {
        allowedTokens++;
        allowedTokenNames.add(token);
      }
    }

    // Check for raw hex colors that aren't CSS variable references
    // Only flag hex colors that are NOT inside var(--mw-...)
    const lineWithoutVars = line.replace(CSS_VAR_PATTERN, "");
    const hexMatches = [...lineWithoutVars.matchAll(HEX_COLOR_PATTERN)];
    for (const match of hexMatches) {
      const token = match[0];
      const column = match.index ?? 0;
      // Only flag if it's not a known token value pattern
      if (!token.startsWith("--mw-")) {
        disallowedTokens.push({ token, line: lineIndex + 1, column: column + 1 });
        disallowedTokenNames.add(token);
        totalTokens++;
      }
    }

    // Check for rgb/rgba colors not in var()
    const rgbMatches = [...lineWithoutVars.matchAll(RGB_COLOR_PATTERN)];
    for (const match of rgbMatches) {
      const token = match[0];
      const column = match.index ?? 0;
      disallowedTokens.push({ token, line: lineIndex + 1, column: column + 1 });
      disallowedTokenNames.add(token);
      totalTokens++;
    }
  }

  const ok = disallowedTokens.length === 0;

  return {
    ok,
    file,
    totalTokens,
    allowedTokens,
    disallowedTokens,
    allowedTokenNames: [...allowedTokenNames].sort(),
    disallowedTokenNames: [...disallowedTokenNames].sort(),
  };
}

function toTokenPurityOutput(report: TokenPurityReportInternal): TokenPurityOutput {
  return {
    ok: report.ok,
    report: {
      file: report.file,
      totalTokens: report.totalTokens,
      allowedTokens: report.allowedTokens,
      disallowedTokens: report.disallowedTokens,
      allowedTokenNames: report.allowedTokenNames,
      disallowedTokenNames: report.disallowedTokenNames,
    },
  };
}

/** skin.validate - Validate a SkinSpec v2. */
export async function skinValidate(input: SkinValidateInput): Promise<McpResponse<SkinValidateOutput>> {
  const startTokens = estimateTokens(input);

  if (input.skinSpec === undefined) {
    return createErrorResponse(
      err(ErrorCode.VALIDATION_ERROR, "skinSpec is required", "skinSpec"),
      makeBudget(startTokens),
    );
  }

  const result = validateSkinSpec(input.skinSpec);
  const output = toValidationOutput(result) as SkinValidateOutput;
  const responseTokens = estimateTokens(output);

  return createSuccessResponse(output, makeBudget(startTokens + responseTokens));
}

/** dna.validate - Validate a DNA v2 spec. */
export async function dnaValidate(input: DnaValidateInput): Promise<McpResponse<DnaValidateOutput>> {
  const startTokens = estimateTokens(input);

  if (input.dnaSpec === undefined) {
    return createErrorResponse(
      err(ErrorCode.VALIDATION_ERROR, "dnaSpec is required", "dnaSpec"),
      makeBudget(startTokens),
    );
  }

  const result = validateDnaSpec(input.dnaSpec);
  const output = toValidationOutput(result) as DnaValidateOutput;
  const responseTokens = estimateTokens(output);

  return createSuccessResponse(output, makeBudget(startTokens + responseTokens));
}

// ============================================================================
// Tool Registry
// ============================================================================

export const TOOLS = {
  "skin.resolve": {
    name: "skin.resolve",
    description: "Resolve a skin ID to CSS variables and metadata",
    inputSchema: {
      type: "object",
      properties: {
        skinId: { type: "string", pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" },
        mode: { type: "string", enum: ["light", "dark"] },
        density: { type: "string", enum: ["comfortable", "compact"] },
      },
      required: ["skinId"],
      additionalProperties: false,
    } as const,
    outputSchema: {
      type: "object",
      properties: {
        skinId: { type: "string" },
        cssVariables: { type: "object", additionalProperties: { type: "string" } },
        metadata: { type: "object" },
      },
      required: ["skinId", "cssVariables", "metadata"],
      additionalProperties: false,
    } as const,
    handler: skinResolve,
  },
  "dna.resolve": {
    name: "dna.resolve",
    description: "Resolve a DNA spec to CSS variables + JS config",
    inputSchema: {
      type: "object",
      properties: {
        dnaId: { type: "string", enum: DNA_IDS },
        skinId: { type: "string", pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" },
        mode: { type: "string", enum: ["light", "dark"] },
        density: { type: "string", enum: ["comfortable", "compact"] },
        reducedMotion: { type: "boolean" },
      },
      required: ["dnaId", "skinId", "mode", "density"],
      additionalProperties: false,
    } as const,
    outputSchema: {
      type: "object",
      properties: {
        cssVariables: { type: "object", additionalProperties: { type: "string" } },
        jsConfig: { type: "object" },
        metadata: { type: "object" },
      },
      required: ["cssVariables", "jsConfig", "metadata"],
      additionalProperties: false,
    } as const,
    handler: dnaResolve,
  },
  "skin.catalog": {
    name: "skin.catalog",
    description: "List available skins",
    inputSchema: { type: "object", properties: {}, additionalProperties: false } as const,
    outputSchema: {
      type: "object",
      properties: {
        skins: { type: "array", items: { type: "object" } },
      },
      required: ["skins"],
      additionalProperties: false,
    } as const,
    handler: skinCatalog,
  },
  "dna.catalog": {
    name: "dna.catalog",
    description: "List available DNA presets",
    inputSchema: { type: "object", properties: {}, additionalProperties: false } as const,
    outputSchema: {
      type: "object",
      properties: {
        dnaPresets: { type: "array", items: { type: "object" } },
      },
      required: ["dnaPresets"],
      additionalProperties: false,
    } as const,
    handler: dnaCatalog,
  },
  "component.dna": {
    name: "component.dna",
    description: "Get component DNA spec",
    inputSchema: {
      type: "object",
      properties: {
        componentId: { type: "string", enum: CANONICAL_COMPONENT_IDS },
      },
      required: ["componentId"],
      additionalProperties: false,
    } as const,
    outputSchema: {
      type: "object",
      properties: {
        dna: { type: "object" },
      },
      required: ["dna"],
      additionalProperties: false,
    } as const,
    handler: componentDna,
  },
  "token.purity": {
    name: "token.purity",
    description: "Check token purity of a file",
    inputSchema: {
      type: "object",
      properties: {
        file: { type: "string" },
        content: { type: "string" },
      },
      additionalProperties: false,
    } as const,
    outputSchema: {
      type: "object",
      properties: {
        ok: { type: "boolean" },
        report: { type: "object" },
      },
      required: ["ok", "report"],
      additionalProperties: false,
    } as const,
    handler: tokenPurity,
  },
  "skin.validate": {
    name: "skin.validate",
    description: "Validate a SkinSpec v2",
    inputSchema: {
      type: "object",
      properties: {
        skinSpec: { type: "object" },
      },
      required: ["skinSpec"],
      additionalProperties: false,
    } as const,
    outputSchema: {
      type: "object",
      properties: {
        validation: {
          type: "object",
          properties: {
            ok: { type: "boolean" },
            issues: { type: "array", items: { type: "object" } },
          },
          required: ["ok", "issues"],
        },
      },
      required: ["validation"],
      additionalProperties: false,
    } as const,
    handler: skinValidate,
  },
  "dna.validate": {
    name: "dna.validate",
    description: "Validate a DNA v2 spec",
    inputSchema: {
      type: "object",
      properties: {
        dnaSpec: { type: "object" },
      },
      required: ["dnaSpec"],
      additionalProperties: false,
    } as const,
    outputSchema: {
      type: "object",
      properties: {
        validation: {
          type: "object",
          properties: {
            ok: { type: "boolean" },
            issues: { type: "array", items: { type: "object" } },
          },
          required: ["ok", "issues"],
        },
      },
      required: ["validation"],
      additionalProperties: false,
    } as const,
    handler: dnaValidate,
  },
} as const;

export type ToolName = keyof typeof TOOLS;
export type ToolHandler = (typeof TOOLS)[ToolName]["handler"];

// ============================================================================
// Tool Dispatcher
// ============================================================================

export async function dispatchTool<TInput, TOutput>(
  toolName: string,
  input: TInput,
): Promise<McpResponse<TOutput>> {
  const tool = TOOLS[toolName as ToolName];
  if (!tool) {
    const budget = makeBudget(50);
    return createErrorResponse(
      err(ErrorCode.NOT_FOUND, `Tool not found: ${toolName}`, "toolName"),
      budget,
    ) as McpResponse<TOutput>;
  }

  return tool.handler(input) as Promise<McpResponse<TOutput>>;
}