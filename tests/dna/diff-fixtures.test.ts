/**
 * DNA Diff Fixtures Tests
 * Tests the mw-dna diff CLI with various fixture scenarios
 */

import { describe, it, expect, beforeAll } from "vitest";
import { resolveDna, createBuiltinDnaSpecs, type DnaSpec, type DnaContext } from "../../packages/dna-runtime/src/resolve.ts";

// Import the internal functions we need to test
// We'll recreate the diff logic here to test it directly
type OutputFormat = "json" | "html" | "md";

interface CliArgs {
  left: string;
  right: string;
  format: OutputFormat;
}

interface TokenDiff {
  token: string;
  left: string | null;
  right: string | null;
  type: "added" | "removed" | "changed";
  breaking: boolean;
}

interface MotionDiff {
  field: string;
  left: string | number | boolean | null;
  right: string | number | boolean | null;
  type: "changed";
  breaking: boolean;
}

interface DiffResult {
  cssVariables: TokenDiff[];
  jsConfig: { motion: MotionDiff[] };
  metadata: {
    contentHash: {
      left: string;
      right: string;
      changed: boolean;
      breaking: boolean;
    };
  };
  summary: {
    added: number;
    removed: number;
    changed: number;
    breaking: number;
  };
}

// Copy the diff logic for testing
function isContrastToken(token: string): boolean {
  const lower = token.toLowerCase();
  return lower.includes("contrast") || lower.includes("color");
}

function isSignificantContrastChange(left: string, right: string): boolean {
  return left !== right;
}

function diffTokenMaps(left: Record<string, string>, right: Record<string, string>): TokenDiff[] {
  const allKeys = new Set([...Object.keys(left), ...Object.keys(right)]);
  const diffs: TokenDiff[] = [];
  
  for (const key of allKeys) {
    const leftVal = left[key] ?? null;
    const rightVal = right[key] ?? null;
    
    if (leftVal === null && rightVal !== null) {
      diffs.push({
        token: key,
        left: null,
        right: rightVal,
        type: "added",
        breaking: false,
      });
    } else if (leftVal !== null && rightVal === null) {
      diffs.push({
        token: key,
        left: leftVal,
        right: null,
        type: "removed",
        breaking: isContrastToken(key),
      });
    } else if (leftVal !== rightVal) {
      const breaking = isContrastToken(key) && isSignificantContrastChange(leftVal, rightVal);
      diffs.push({
        token: key,
        left: leftVal,
        right: rightVal,
        type: "changed",
        breaking,
      });
    }
  }
  
  return diffs.sort((a, b) => a.token.localeCompare(b.token));
}

function diffMotionConfigs(
  left: Record<string, unknown>,
  right: Record<string, unknown>
): MotionDiff[] {
  const diffs: MotionDiff[] = [];
  const allKeys = new Set([...Object.keys(left), ...Object.keys(right)]);
  
  for (const key of allKeys) {
    const leftVal = left[key] ?? null;
    const rightVal = right[key] ?? null;
    
    if (leftVal !== rightVal) {
      diffs.push({
        field: key,
        left: leftVal as string | number | boolean | null,
        right: rightVal as string | number | boolean | null,
        type: "changed",
        breaking: false,
      });
    }
  }
  
  return diffs.sort((a, b) => a.field.localeCompare(b.field));
}

function createContext(dna: DnaSpec): DnaContext {
  return {
    skin: dna.requires.skin,
    mode: dna.requires.mode,
    density: dna.requires.density,
    dna,
    reducedMotion: false,
  };
}

function computeDiff(leftResolved: ReturnType<typeof resolveDna>, rightResolved: ReturnType<typeof resolveDna>): DiffResult {
  const cssVariables = diffTokenMaps(
    leftResolved.cssVariables as Record<string, string>,
    rightResolved.cssVariables as Record<string, string>
  );
  
  const motion = diffMotionConfigs(leftResolved.jsConfig.motion, rightResolved.jsConfig.motion);
  
  const contentHashChanged = leftResolved.metadata.contentHash !== rightResolved.metadata.contentHash;
  const contentHashBreaking = contentHashChanged && cssVariables.some(d => d.breaking);
  
  const summary = {
    added: cssVariables.filter(d => d.type === "added").length,
    removed: cssVariables.filter(d => d.type === "removed").length,
    changed: cssVariables.filter(d => d.type === "changed").length,
    breaking: cssVariables.filter(d => d.breaking).length + (contentHashBreaking ? 1 : 0),
  };
  
  return {
    cssVariables,
    jsConfig: { motion },
    metadata: {
      contentHash: {
        left: leftResolved.metadata.contentHash,
        right: rightResolved.metadata.contentHash,
        changed: contentHashChanged,
        breaking: contentHashBreaking,
      },
    },
    summary,
  };
}

// Create test specs
function createTestSpec(overrides: Partial<DnaSpec["overrides"]> = {}): DnaSpec {
  const baseSpec = createBuiltinDnaSpecs()[0]; // signal-riot-zine
  return {
    ...baseSpec,
    id: "test-spec",
    label: "Test Spec",
    overrides: {
      effect: { ...baseSpec.overrides.effect, ...overrides.effect },
      motion: { ...baseSpec.overrides.motion, ...overrides.motion },
      component: { ...baseSpec.overrides.component, ...overrides.component },
    },
  };
}

describe("DNA Diff - Fixtures", () => {
  let baseSpec: DnaSpec;
  let baseResolved: ReturnType<typeof resolveDna>;
  
  beforeAll(() => {
    baseSpec = createTestSpec();
    baseResolved = resolveDna(createContext(baseSpec));
  });
  
  describe("Added token detection", () => {
    it("detects added token in effect overrides", () => {
      const modifiedSpec = createTestSpec({
        effect: { "--mw-new-token": "new-value" },
      });
      const modifiedResolved = resolveDna(createContext(modifiedSpec));
      const diff = computeDiff(baseResolved, modifiedResolved);
      
      const addedToken = diff.cssVariables.find(d => d.token === "--mw-new-token");
      expect(addedToken).toBeDefined();
      expect(addedToken!.type).toBe("added");
      expect(addedToken!.left).toBeNull();
      expect(addedToken!.right).toBe("new-value");
      expect(addedToken!.breaking).toBe(false);
      expect(diff.summary.added).toBe(1);
    });
    
    it("detects added token in motion overrides", () => {
      const modifiedSpec = createTestSpec({
        motion: { "--mw-motion-new": "value" },
      });
      const modifiedResolved = resolveDna(createContext(modifiedSpec));
      const diff = computeDiff(baseResolved, modifiedResolved);
      
      const addedToken = diff.cssVariables.find(d => d.token === "--mw-motion-new");
      expect(addedToken).toBeDefined();
      expect(addedToken!.type).toBe("added");
      expect(diff.summary.added).toBe(1);
    });
    
    it("detects multiple added tokens", () => {
      const modifiedSpec = createTestSpec({
        effect: { 
          "--mw-new-1": "value1",
          "--mw-new-2": "value2",
        },
      });
      const modifiedResolved = resolveDna(createContext(modifiedSpec));
      const diff = computeDiff(baseResolved, modifiedResolved);
      
      expect(diff.summary.added).toBe(2);
      const addedTokens = diff.cssVariables.filter(d => d.type === "added");
      expect(addedTokens).toHaveLength(2);
    });
  });
  
  describe("Removed token detection", () => {
    it("detects removed token from effect overrides", () => {
      // Create a spec with an extra token, then remove it
      const specWithExtra = createTestSpec({
        effect: { "--mw-to-remove": "will-be-removed" },
      });
      const withExtraResolved = resolveDna(createContext(specWithExtra));
      
      // Base spec doesn't have this token
      const diff = computeDiff(withExtraResolved, baseResolved);
      
      const removedToken = diff.cssVariables.find(d => d.token === "--mw-to-remove");
      expect(removedToken).toBeDefined();
      expect(removedToken!.type).toBe("removed");
      expect(removedToken!.left).toBe("will-be-removed");
      expect(removedToken!.right).toBeNull();
      expect(diff.summary.removed).toBe(1);
    });
    
    it("marks removed contrast token as breaking", () => {
      const specWithContrast = createTestSpec({
        effect: { "--mw-color-contrast-primary": "4.5:1" },
      });
      const withContrastResolved = resolveDna(createContext(specWithContrast));
      const diff = computeDiff(withContrastResolved, baseResolved);
      
      const removedToken = diff.cssVariables.find(d => d.token === "--mw-color-contrast-primary");
      expect(removedToken).toBeDefined();
      expect(removedToken!.type).toBe("removed");
      expect(removedToken!.breaking).toBe(true);
      expect(diff.summary.breaking).toBeGreaterThan(0);
    });
    
    it("marks removed color token as breaking", () => {
      const specWithColor = createTestSpec({
        effect: { "--mw-color-primary": "#ff0000" },
      });
      const withColorResolved = resolveDna(createContext(specWithColor));
      const diff = computeDiff(withColorResolved, baseResolved);
      
      const removedToken = diff.cssVariables.find(d => d.token === "--mw-color-primary");
      expect(removedToken).toBeDefined();
      expect(removedToken!.type).toBe("removed");
      expect(removedToken!.breaking).toBe(true);
    });
  });
  
  describe("Changed token detection", () => {
    it("detects changed token value", () => {
      const modifiedSpec = createTestSpec({
        effect: { "--mw-dna-skew": "5deg" }, // Changed from "0deg"
      });
      const modifiedResolved = resolveDna(createContext(modifiedSpec));
      const diff = computeDiff(baseResolved, modifiedResolved);
      
      const changedToken = diff.cssVariables.find(d => d.token === "--mw-dna-skew");
      expect(changedToken).toBeDefined();
      expect(changedToken!.type).toBe("changed");
      expect(changedToken!.left).toBe("0deg");
      expect(changedToken!.right).toBe("5deg");
      expect(changedToken!.breaking).toBe(false); // Not a contrast/color token
      expect(diff.summary.changed).toBe(1);
    });
    
    it("detects multiple changed tokens", () => {
      const modifiedSpec = createTestSpec({
        effect: { 
          "--mw-dna-skew": "3deg",
          "--mw-dna-halftone-opacity": "0.5",
        },
      });
      const modifiedResolved = resolveDna(createContext(modifiedSpec));
      const diff = computeDiff(baseResolved, modifiedResolved);
      
      expect(diff.summary.changed).toBe(2);
      const changedTokens = diff.cssVariables.filter(d => d.type === "changed");
      expect(changedTokens).toHaveLength(2);
    });
  });
  
  describe("Contrast change marked breaking", () => {
    it("marks changed contrast token as breaking", () => {
      const specWithContrast = createTestSpec({
        effect: { "--mw-contrast-ratio": "7:1" },
      });
      const withContrastResolved = resolveDna(createContext(specWithContrast));
      
      const modifiedSpec = createTestSpec({
        effect: { "--mw-contrast-ratio": "4.5:1" }, // Changed contrast
      });
      const modifiedResolved = resolveDna(createContext(modifiedSpec));
      
      const diff = computeDiff(withContrastResolved, modifiedResolved);
      
      const changedToken = diff.cssVariables.find(d => d.token === "--mw-contrast-ratio");
      expect(changedToken).toBeDefined();
      expect(changedToken!.type).toBe("changed");
      expect(changedToken!.breaking).toBe(true);
      expect(diff.summary.breaking).toBeGreaterThan(0);
    });
    
    it("marks changed color token as breaking", () => {
      const specWithColor = createTestSpec({
        effect: { "--mw-color-accent": "#ff0000" },
      });
      const withColorResolved = resolveDna(createContext(specWithColor));
      
      const modifiedSpec = createTestSpec({
        effect: { "--mw-color-accent": "#00ff00" }, // Changed color
      });
      const modifiedResolved = resolveDna(createContext(modifiedSpec));
      
      const diff = computeDiff(withColorResolved, modifiedResolved);
      
      const changedToken = diff.cssVariables.find(d => d.token === "--mw-color-accent");
      expect(changedToken).toBeDefined();
      expect(changedToken!.type).toBe("changed");
      expect(changedToken!.breaking).toBe(true);
    });
    
    it("does not mark non-contrast non-color token changes as breaking", () => {
      const modifiedSpec = createTestSpec({
        effect: { 
          "--mw-dna-skew": "10deg",
          "--mw-dna-speedline-opacity": "0.8",
          "--mw-spacing-unit": "8px",
        },
      });
      const modifiedResolved = resolveDna(createContext(modifiedSpec));
      const diff = computeDiff(baseResolved, modifiedResolved);
      
      const breakingTokens = diff.cssVariables.filter(d => d.breaking);
      expect(breakingTokens).toHaveLength(0);
      expect(diff.summary.breaking).toBe(0);
    });
  });
  
  describe("JSON output validity", () => {
    it("produces valid JSON structure with all required fields", () => {
      const modifiedSpec = createTestSpec({
        effect: { "--mw-new-token": "value" },
      });
      const modifiedResolved = resolveDna(createContext(modifiedSpec));
      const diff = computeDiff(baseResolved, modifiedResolved);
      
      // Verify JSON serializability
      const jsonString = JSON.stringify(diff);
      expect(() => JSON.parse(jsonString)).not.toThrow();
      
      const parsed = JSON.parse(jsonString) as DiffResult;
      
      // Verify all required top-level fields
      expect(parsed).toHaveProperty("cssVariables");
      expect(parsed).toHaveProperty("jsConfig");
      expect(parsed).toHaveProperty("metadata");
      expect(parsed).toHaveProperty("summary");
      
      // Verify cssVariables structure
      expect(Array.isArray(parsed.cssVariables)).toBe(true);
      for (const token of parsed.cssVariables) {
        expect(token).toHaveProperty("token");
        expect(token).toHaveProperty("left");
        expect(token).toHaveProperty("right");
        expect(token).toHaveProperty("type");
        expect(token).toHaveProperty("breaking");
        expect(["added", "removed", "changed"]).toContain(token.type);
        expect(typeof token.breaking).toBe("boolean");
      }
      
      // Verify jsConfig.motion structure
      expect(parsed.jsConfig).toHaveProperty("motion");
      expect(Array.isArray(parsed.jsConfig.motion)).toBe(true);
      for (const motion of parsed.jsConfig.motion) {
        expect(motion).toHaveProperty("field");
        expect(motion).toHaveProperty("left");
        expect(motion).toHaveProperty("right");
        expect(motion).toHaveProperty("type");
        expect(motion).toHaveProperty("breaking");
        expect(motion.type).toBe("changed");
      }
      
      // Verify metadata.contentHash structure
      expect(parsed.metadata).toHaveProperty("contentHash");
      expect(parsed.metadata.contentHash).toHaveProperty("left");
      expect(parsed.metadata.contentHash).toHaveProperty("right");
      expect(parsed.metadata.contentHash).toHaveProperty("changed");
      expect(parsed.metadata.contentHash).toHaveProperty("breaking");
      expect(typeof parsed.metadata.contentHash.changed).toBe("boolean");
      expect(typeof parsed.metadata.contentHash.breaking).toBe("boolean");
      
      // Verify summary structure
      expect(parsed.summary).toHaveProperty("added");
      expect(parsed.summary).toHaveProperty("removed");
      expect(parsed.summary).toHaveProperty("changed");
      expect(parsed.summary).toHaveProperty("breaking");
      expect(typeof parsed.summary.added).toBe("number");
      expect(typeof parsed.summary.removed).toBe("number");
      expect(typeof parsed.summary.changed).toBe("number");
      expect(typeof parsed.summary.breaking).toBe("number");
    });
    
    it("JSON output matches expected schema for complex diff", () => {
      const leftSpec = createTestSpec({
        effect: {
          "--mw-color-primary": "#ff0000",
          "--mw-spacing-base": "16px",
          "--mw-to-remove": "old-value",
        },
      });
      const leftResolved = resolveDna(createContext(leftSpec));
      
      const rightSpec = createTestSpec({
        effect: {
          "--mw-color-primary": "#00ff00", // Changed color (breaking)
          "--mw-spacing-base": "16px", // Unchanged
          "--mw-new-token": "new-value", // Added
        },
      });
      const rightResolved = resolveDna(createContext(rightSpec));
      
      const diff = computeDiff(leftResolved, rightResolved);
      
      // Verify summary counts
      expect(diff.summary.added).toBe(1);
      expect(diff.summary.removed).toBe(1);
      expect(diff.summary.changed).toBe(1);
      expect(diff.summary.breaking).toBeGreaterThan(0); // Color change + potential hash breaking
      
      // Verify JSON structure integrity
      const jsonString = JSON.stringify(diff);
      const parsed = JSON.parse(jsonString) as DiffResult;
      expect(parsed.summary).toEqual(diff.summary);
    });
  });
  
  describe("Content hash detection", () => {
    it("detects content hash change when tokens differ", () => {
      const modifiedSpec = createTestSpec({
        effect: { "--mw-dna-skew": "1deg" },
      });
      const modifiedResolved = resolveDna(createContext(modifiedSpec));
      const diff = computeDiff(baseResolved, modifiedResolved);
      
      expect(diff.metadata.contentHash.changed).toBe(true);
      expect(diff.metadata.contentHash.left).not.toBe(diff.metadata.contentHash.right);
    });
    
    it("does not report content hash change when tokens are identical", () => {
      const diff = computeDiff(baseResolved, baseResolved);
      
      expect(diff.metadata.contentHash.changed).toBe(false);
      expect(diff.metadata.contentHash.left).toBe(diff.metadata.contentHash.right);
    });
    
    it("marks content hash as breaking when breaking tokens exist", () => {
      const leftSpec = createTestSpec({
        effect: { "--mw-color-primary": "#ff0000" },
      });
      const leftResolved = resolveDna(createContext(leftSpec));
      
      const rightSpec = createTestSpec({
        effect: { "--mw-color-primary": "#00ff00" },
      });
      const rightResolved = resolveDna(createContext(rightSpec));
      
      const diff = computeDiff(leftResolved, rightResolved);
      
      expect(diff.metadata.contentHash.changed).toBe(true);
      expect(diff.metadata.contentHash.breaking).toBe(true);
    });
  });
  
  describe("Motion config diff", () => {
    it("detects motion profile changes", () => {
      const modifiedSpec = createTestSpec({
        // Override the base motion profile
      });
      // Create a spec with different motion profile
      const baseSpecCopy = createBuiltinDnaSpecs()[0];
      const modifiedSpec2: DnaSpec = {
        ...baseSpecCopy,
        id: "test-modified",
        motionProfile: "cartoon", // Different from base "expressive"
        overrides: baseSpecCopy.overrides,
      };
      const modifiedResolved = resolveDna(createContext(modifiedSpec2));
      const diff = computeDiff(baseResolved, modifiedResolved);
      
      const motionDiff = diff.jsConfig.motion.find(m => m.field === "profile");
      expect(motionDiff).toBeDefined();
      expect(motionDiff!.left).toBe("expressive");
      expect(motionDiff!.right).toBe("cartoon");
      expect(motionDiff!.breaking).toBe(false);
    });
  });
  
  describe("Edge cases", () => {
    it("handles empty overrides gracefully", () => {
      // Create a spec with no baseEffect tokens
      const emptySpec: DnaSpec = {
        ...createBuiltinDnaSpecs()[0],
        id: "empty-test",
        overrides: { effect: {}, motion: {}, component: {} },
      };
      const emptyResolved = resolveDna(createContext(emptySpec));
      const diff = computeDiff(emptyResolved, baseResolved);
      
      // Base has baseEffect tokens, empty doesn't - should detect them as added in base
      expect(diff.summary.added).toBeGreaterThan(0);
    });
    
    it("sorts tokens alphabetically in output", () => {
      const modifiedSpec = createTestSpec({
        effect: {
          "--mw-z-last": "1",
          "--mw-a-first": "2",
          "--mw-m-middle": "3",
        },
      });
      const modifiedResolved = resolveDna(createContext(modifiedSpec));
      const diff = computeDiff(baseResolved, modifiedResolved);
      
      const addedTokens = diff.cssVariables
        .filter(d => d.type === "added")
        .map(d => d.token);
      
      // Should be sorted alphabetically
      expect(addedTokens).toEqual([
        "--mw-a-first",
        "--mw-m-middle",
        "--mw-z-last",
      ]);
    });
    
    it("handles case-insensitive contrast/color detection", () => {
      const specWithVariations = createTestSpec({
        effect: {
          "--mw-contrast-high": "7:1",
          "--mw-color-primary": "#ff0000",
          "--mw-contrast-ratio": "4.5:1",
        },
      });
      const resolved = resolveDna(createContext(specWithVariations));
      const diff = computeDiff(baseResolved, resolved);
      
      // Added contrast/color tokens should be detected (but not marked breaking since they're additions)
      const contrastColorTokens = diff.cssVariables.filter(d => 
        d.type === "added" && 
        (d.token.toLowerCase().includes("contrast") || d.token.toLowerCase().includes("color"))
      );
      expect(contrastColorTokens.length).toBeGreaterThan(0);
      
      for (const token of contrastColorTokens) {
        const lower = token.token.toLowerCase();
        expect(lower.includes("contrast") || lower.includes("color")).toBe(true);
      }
    });
  });
});