import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import {
  SkinRegistryError,
  SIGNATURE_ALGORITHM,
  SKIN_REGISTRY_SCHEMA_VERSION,
  createRegistrySignature,
  hashSkin,
  signSkinRegistryIndex,
  validateSkinRegistryIndex,
  verifySkinRegistryIndex,
} from "../../packages/skin-registry/src/index.ts";

const SECRET = "registry-test-secret";
const OTHER_SECRET = "attacker-secret";
const DEPRECATION_TIMESTAMP = "2099-01-01T00:00:00Z";

function baseIndex(overrides: Record<string, unknown> = {}) {
  const skin = {
    id: "third-party-skin",
    label: "Third Party",
    css: {
      color: "#123456",
      "--mw-accent": "#abcdef",
      "font-size": "1rem",
    },
  };
  const entry = {
    id: "third-party-skin",
    hash: hashSkin(skin),
    deprecationTimestamp: DEPRECATION_TIMESTAMP,
    reviewState: "approved",
    skin,
  };
  const entryOverrides = { ...overrides };
  if ("css" in entryOverrides) {
    skin.css = entryOverrides.css;
    delete entryOverrides.css;
    entry.hash = hashSkin(skin);
  }
  return {
    version: SKIN_REGISTRY_SCHEMA_VERSION,
    entries: [{ ...entry, ...entryOverrides }],
  };
}

function signUnvalidated(index: unknown, secret = SECRET) {
  return {
    ...(index as Record<string, unknown>),
    signature: createRegistrySignature(index, { secret }),
  };
}

function codes(error: unknown): string[] {
  return error instanceof SkinRegistryError
    ? error.issues.map((item) => item.code)
    : [];
}

describe("T23 malicious skin registry", () => {
  it("ships a v1 schema that requires hash, deprecation timestamp, review state, and signature", () => {
    const schema = JSON.parse(
      readFileSync(new URL("../../schemas/skin-registry/v1.json", import.meta.url), "utf8"),
    ) as {
      required: string[];
      $defs: { entry: { required: string[] } };
    };
    expect(schema.required).toContain("signature");
    expect(schema.$defs.entry.required).toEqual(
      expect.arrayContaining(["hash", "deprecationTimestamp", "reviewState"]),
    );
  });

  it("accepts a signed, hashed, allowed declarative skin", () => {
    const signed = signSkinRegistryIndex(baseIndex(), { secret: SECRET });
    const verified = verifySkinRegistryIndex(signed, { secret: SECRET });
    expect(verified.entries).toHaveLength(1);
    expect(verified.entries[0].hash).toMatch(/^[a-f0-9]{64}$/);
    expect(verified.entries[0].reviewState).toBe("approved");
  });

  it("rejects a skin entry without a hash", () => {
    const { hash: _hash, ...withoutHash } = baseIndex().entries[0] as Record<string, unknown>;
    const signed = signUnvalidated({ ...baseIndex(), entries: [withoutHash] });
    expect(() => verifySkinRegistryIndex(signed, { secret: SECRET })).toThrow(SkinRegistryError);
    try {
      verifySkinRegistryIndex(signed, { secret: SECRET });
    } catch (error) {
      expect(codes(error)).toContain("HASH_REQUIRED");
    }
  });

  it("rejects a CSS declaration outside the property allowlist", () => {
    const signed = signUnvalidated(
      baseIndex({
        css: {
          color: "#123456",
          behavior: "url(https://attacker.invalid/x.htc)",
        },
      }),
    );
    expect(() => verifySkinRegistryIndex(signed, { secret: SECRET })).toThrow(SkinRegistryError);
    try {
      verifySkinRegistryIndex(signed, { secret: SECRET });
    } catch (error) {
      expect(codes(error)).toContain("CSS_PROPERTY_NOT_ALLOWED");
    }
  });

  it("rejects dangerous CSS values even under an allowed property", () => {
    const signed = signUnvalidated(
      baseIndex({ css: { color: "url(https://attacker.invalid/pixel)" } }),
    );
    expect(() => verifySkinRegistryIndex(signed, { secret: SECRET })).toThrow(SkinRegistryError);
    try {
      verifySkinRegistryIndex(signed, { secret: SECRET });
    } catch (error) {
      expect(codes(error)).toContain("CSS_VALUE_NOT_ALLOWED");
    }
  });

  it("rejects an invalid registry signature", () => {
    const signedByTrustedKey = signSkinRegistryIndex(baseIndex(), { secret: SECRET });
    expect(signedByTrustedKey.signature?.algorithm).toBe(SIGNATURE_ALGORITHM);
    expect(() => verifySkinRegistryIndex(signedByTrustedKey, { secret: OTHER_SECRET })).toThrow(
      SkinRegistryError,
    );
    try {
      verifySkinRegistryIndex(signedByTrustedKey, { secret: OTHER_SECRET });
    } catch (error) {
      expect(codes(error)).toContain("SIGNATURE_INVALID");
    }
  });

  it("requires a deprecation timestamp", () => {
    const { deprecationTimestamp: _deprecationTimestamp, ...withoutTimestamp } = baseIndex().entries[0] as Record<string, unknown>;
    const signed = signUnvalidated({ ...baseIndex(), entries: [withoutTimestamp] });
    expect(() => verifySkinRegistryIndex(signed, { secret: SECRET })).toThrow(SkinRegistryError);
    try {
      verifySkinRegistryIndex(signed, { secret: SECRET });
    } catch (error) {
      expect(codes(error)).toContain("DEPRECATION_TIMESTAMP_REQUIRED");
    }
  });

  it("requires a review state", () => {
    const { reviewState: _reviewState, ...withoutReviewState } = baseIndex().entries[0] as Record<string, unknown>;
    const signed = signUnvalidated({ ...baseIndex(), entries: [withoutReviewState] });
    expect(() => verifySkinRegistryIndex(signed, { secret: SECRET })).toThrow(SkinRegistryError);
    try {
      verifySkinRegistryIndex(signed, { secret: SECRET });
    } catch (error) {
      expect(codes(error)).toContain("REVIEW_STATE_REQUIRED");
    }
  });

  it("treats executable payloads as non-data and rejects them", () => {
    const entry = baseIndex().entries[0] as Record<string, unknown>;
    const skin = entry.skin as Record<string, unknown>;
    (skin as Record<string, unknown>).onLoad = () => "executed";
    const result = validateSkinRegistryIndex(
      { version: SKIN_REGISTRY_SCHEMA_VERSION, entries: [entry] },
      { requireSignature: false },
    );
    expect(result.ok).toBe(false);
    expect(result.issues.map((item) => item.code)).toContain("NON_JSON");
  });
});
