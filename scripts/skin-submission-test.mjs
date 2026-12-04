/**
 * T31 verification fixture for the public skin submission pipeline.
 * Run with: node scripts/skin-submission-test.mjs
 */

import assert from "node:assert/strict";
import {
  SKIN_REGISTRY_SCHEMA_VERSION,
  hashSkin,
  signSkinRegistryIndex,
  verifySkinRegistryIndex,
} from "../packages/skin-registry/src/index.ts";
import {
  SubmissionThreshold,
  takedownSkin,
  validateSubmission,
} from "../packages/skin-registry/src/submit.ts";

const results = [];
let failures = 0;

function test(name, fn) {
  try {
    fn();
    results.push(`PASS ${name}`);
  } catch (error) {
    failures += 1;
    results.push(`FAIL ${name}: ${error && error.stack ? error.stack : String(error)}`);
  }
}

function codes(result) {
  return result.issues.map((item) => item.code);
}

const DEPRECATION_TIMESTAMP = "2099-01-01T00:00:00Z";

function skinFor(name) {
  return {
    id: name,
    label: name,
    colors: { background: "#0b1020", foreground: "#e6edf3" },
  };
}

function validSubmission(overrides = {}) {
  const skin = overrides.skin ?? skinFor("valid-skin");
  const base = {
    id: "valid-skin",
    hash: hashSkin(skin),
    license: "MIT",
    author: "MoonWitness Maintainer",
    reviewState: "unverified",
    deprecationTimestamp: DEPRECATION_TIMESTAMP,
    skin,
    declarations: {
      color: "#ffffff",
      "background-color": "#0b1020",
    },
  };
  return {
    ...base,
    ...overrides,
    hash: overrides.hash ?? hashSkin(overrides.skin ?? skin),
  };
}

function registryEntry(id) {
  return {
    id,
    hash: hashSkin(skinFor(id)),
    deprecationTimestamp: DEPRECATION_TIMESTAMP,
    reviewState: "approved",
    skin: skinFor(id),
  };
}

test("valid submission passes all submission checks", () => {
  const result = validateSubmission(validSubmission());
  assert.equal(result.ok, true, JSON.stringify(result.issues, null, 2));
  assert.deepEqual(result.issues, []);
});

test("submission requires hash, license, author, and review state", () => {
  const cases = [
    ["hash", "HASH_REQUIRED"],
    ["license", "LICENSE_SPDX_REQUIRED"],
    ["author", "AUTHOR_REQUIRED"],
  ];

  for (const [field, code] of cases) {
    const entry = validSubmission();
    delete entry[field];
    const result = validateSubmission(entry);
    assert.equal(result.ok, false, `expected ${field} to be rejected`);
    assert.ok(codes(result).includes(code), `${field}: missing ${code} in ${codes(result).join(",")}`);
  }

  const noReviewState = validSubmission();
  delete noReviewState.reviewState;
  const noReviewResult = validateSubmission(noReviewState);
  assert.equal(noReviewResult.ok, false);
  assert.ok(codes(noReviewResult).includes("REVIEW_STATE_UNVERIFIED_REQUIRED"));

  const wrongReviewState = validSubmission({ reviewState: "approved" });
  const wrongReviewResult = validateSubmission(wrongReviewState);
  assert.equal(wrongReviewResult.ok, false);
  assert.ok(codes(wrongReviewResult).includes("REVIEW_STATE_UNVERIFIED_REQUIRED"));
});

test("hash must match the declared skin payload", () => {
  const result = validateSubmission(
    validSubmission({ hash: "a".repeat(64), skin: skinFor("valid-skin") }),
  );
  assert.equal(result.ok, false);
  assert.ok(codes(result).includes("HASH_MISMATCH"));
});

test("deprecation timestamp is required and must be ISO-8601", () => {
  const missing = validSubmission();
  delete missing.deprecationTimestamp;
  const missingResult = validateSubmission(missing);
  assert.equal(missingResult.ok, false);
  assert.ok(codes(missingResult).includes("DEPRECATION_TIMESTAMP_REQUIRED"));

  const malformed = validSubmission({ deprecationTimestamp: "2099-01-01" });
  const malformedResult = validateSubmission(malformed);
  assert.equal(malformedResult.ok, false);
  assert.ok(codes(malformedResult).includes("DEPRECATION_TIMESTAMP_REQUIRED"));
});

test("invalid CSS declaration list is rejected", () => {
  const result = validateSubmission(
    validSubmission({
      declarations: [
        { property: "position", value: "fixed" },
        { property: "color", value: "url(https://example.test/x)" },
      ],
    }),
  );
  assert.equal(result.ok, false);
  const issueCodes = codes(result);
  assert.ok(issueCodes.includes("CSS_PROPERTY_NOT_ALLOWED"), issueCodes.join(","));
  assert.ok(issueCodes.includes("CSS_VALUE_NOT_ALLOWED"), issueCodes.join(","));
});

test("submission threshold gate rejects the 20th pending submission", () => {
  assert.equal(SubmissionThreshold, 20);

  const atNineteen = validateSubmission(validSubmission(), { pendingSubmissions: 19 });
  assert.equal(atNineteen.ok, true, JSON.stringify(atNineteen.issues));

  const atTwenty = validateSubmission(validSubmission(), { pendingSubmissions: 20 });
  assert.equal(atTwenty.ok, false);
  assert.ok(codes(atTwenty).includes("SUBMISSION_THRESHOLD_REACHED"));
});

test("takedown removes the index entry and leaves a verifiable registry", () => {
  const secret = "takedown-test-secret";
  const signedIndex = signSkinRegistryIndex(
    {
      version: SKIN_REGISTRY_SCHEMA_VERSION,
      entries: [registryEntry("remove-me"), registryEntry("keep-me")],
    },
    { secret, keyId: "test-key" },
  );

  verifySkinRegistryIndex(signedIndex, { secret, keyId: "test-key" });
  assert.equal(signedIndex.entries.length, 2);

  const takenDown = takedownSkin(signedIndex, "remove-me");
  assert.equal(takenDown.entries.some((entry) => entry.id === "remove-me"), false);
  assert.equal(takenDown.entries.some((entry) => entry.id === "keep-me"), true);
  assert.equal(takenDown.signature, undefined, "stale signature must be cleared");

  const resigned = signSkinRegistryIndex(takenDown, { secret, keyId: "test-key" });
  verifySkinRegistryIndex(resigned, { secret, keyId: "test-key" });
  assert.equal(resigned.entries.length, 1);
});

console.log("skin-submission-test");
for (const line of results) console.log(line);
if (failures > 0) {
  console.error(`FAILED: ${failures} of ${results.length} checks`);
  process.exit(1);
}
console.log(`PASSED: ${results.length} of ${results.length} checks`);
