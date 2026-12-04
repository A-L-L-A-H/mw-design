import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import {
  ATTESTATION_STATUSES,
  isSpdxDocument,
  classifyBuildxOutput,
  formatAttestationStatus,
} from "../../.github/scripts/verify-sbom-attestation.mjs";

const workflow = readFileSync(".github/workflows/release.yml", "utf8");
const script = readFileSync(".github/scripts/verify-sbom-attestation.mjs", "utf8");

const spdx = {
  spdxVersion: "SPDX-2.3",
  SPDXID: "SPDXRef-DOCUMENT",
  name: "final-image",
  documentNamespace: "https://example.test/spdx/final-image",
};

describe("SPDX classification", () => {
  test("recognizes valid SPDX objects", () => {
    expect(isSpdxDocument(spdx)).toBe(true);
    expect(isSpdxDocument({ "@context": "https://spdx.org/rdf/terms" })).toBe(true);
  });

  test("recognizes a JSON-string SPDX document", () => {
    expect(isSpdxDocument(JSON.stringify(spdx))).toBe(true);
    expect(classifyBuildxOutput(JSON.stringify(spdx))).toBe(
      ATTESTATION_STATUSES.VERIFIED_ATTACHED,
    );
  });

  test("treats blank and null as not visible yet", () => {
    expect(classifyBuildxOutput("", 0)).toBe(ATTESTATION_STATUSES.NOT_VISIBLE_YET);
    expect(classifyBuildxOutput("   ", 0)).toBe(ATTESTATION_STATUSES.NOT_VISIBLE_YET);
    expect(classifyBuildxOutput("null", 0)).toBe(ATTESTATION_STATUSES.NOT_VISIBLE_YET);
    expect(classifyBuildxOutput(null, 0)).toBe(ATTESTATION_STATUSES.NOT_VISIBLE_YET);
  });

  test("malformed JSON is checker blocked", () => {
    expect(classifyBuildxOutput("{not-json", 0)).toBe(
      ATTESTATION_STATUSES.CHECKER_BLOCKED,
    );
  });

  test("nonzero exit, status, code, and result.error are blocked", () => {
    expect(classifyBuildxOutput("{}", { exitCode: 1 })).toBe(
      ATTESTATION_STATUSES.CHECKER_BLOCKED,
    );
    expect(classifyBuildxOutput("{}", { status: 127 })).toBe(
      ATTESTATION_STATUSES.CHECKER_BLOCKED,
    );
    expect(classifyBuildxOutput("{}", { code: "ENOENT" })).toBe(
      ATTESTATION_STATUSES.CHECKER_BLOCKED,
    );
    expect(classifyBuildxOutput({ stdout: "{}", error: new Error("probe failed") })).toBe(
      ATTESTATION_STATUSES.CHECKER_BLOCKED,
    );
    expect(classifyBuildxOutput({ result: { error: "probe failed" }, stdout: "{}" })).toBe(
      ATTESTATION_STATUSES.CHECKER_BLOCKED,
    );
  });

  test("object shapes report attached, absent, or missing", () => {
    expect(classifyBuildxOutput({ stdout: JSON.stringify(spdx), exitCode: 0 })).toBe(
      ATTESTATION_STATUSES.VERIFIED_ATTACHED,
    );
    expect(classifyBuildxOutput({ stdout: "{}", status: 0 })).toBe(
      ATTESTATION_STATUSES.VERIFIED_ABSENT,
    );
    expect(classifyBuildxOutput({ stdout: "", code: 0 })).toBe(
      ATTESTATION_STATUSES.NOT_VISIBLE_YET,
    );
    expect(classifyBuildxOutput("{}", 0)).toBe(ATTESTATION_STATUSES.VERIFIED_ABSENT);
  });

  test("formats status and attached flag", () => {
    expect(formatAttestationStatus(ATTESTATION_STATUSES.VERIFIED_ATTACHED)).toBe(
      "SBOM attestation status: VERIFIED_ATTACHED (sbom_attached=true)",
    );
    expect(formatAttestationStatus(ATTESTATION_STATUSES.NOT_VISIBLE_YET)).toBe(
      "SBOM attestation status: NOT_VISIBLE_YET (sbom_attached=false)",
    );
  });
});

describe("release workflow SBOM attestation", () => {
  test("has no old manifest/attestation Node checker", () => {
    expect(workflow).not.toContain(".manifests[].attestations");
    expect(workflow).not.toContain("m.attestations");
    expect(workflow).not.toMatch(/\/sbom\/i/);
  });

  test("invokes the repository verifier and appends status in the script", () => {
    expect(workflow).toContain(
      "node .github/scripts/verify-sbom-attestation.mjs --ref \"ghcr.io/$owner/mw-design:$TAG_NAME\" --attempts 3 --delay-ms 5000",
    );
    expect(workflow).not.toContain(".SBOM.SPDX");
    expect(script).toContain("{{json .SBOM.SPDX}}");
    expect(script).toContain('["buildx", "imagetools", "inspect", "--format", "{{json .SBOM.SPDX}}", ref]');
  });

  test("keeps setup-buildx pinned to v0.38.1", () => {
    expect(workflow).toMatch(/docker\/setup-buildx-action@[a-f0-9]+/);
    expect(workflow).toContain("          version: v0.38.1");
  });

  test("preserves the independent Syft/SPDX fallback and upload", () => {
    expect(workflow).toContain("- name: Generate SBOM from final image");
    expect(workflow).toContain("uses: anchore/sbom-action@");
    expect(workflow).toContain("format: spdx-json");
    expect(workflow).toContain("output-file: sbom.spdx.json");
    expect(workflow).toContain("- name: Upload SBOM to release");
    expect(workflow).toContain('gh release upload "$TAG_NAME" sbom.spdx.json --clobber');
  });

  test("does not make the final attestation check release-blocking", () => {
    const blockStart = workflow.indexOf("- name: Verify final-image SBOM attestation");
    const blockEnd = workflow.indexOf("- name: Generate SBOM from final image", blockStart);
    const block = workflow.slice(blockStart, blockEnd);
    expect(block).not.toMatch(/\bexit [1-9]/);
    expect(block).toContain("continue-on-error: true");
    expect(block).toContain("sbom_attestation_status=CHECKER_BLOCKED");
    expect(block).toContain("grep '^sbom_attestation_status=' \"$GITHUB_OUTPUT\" 2>/dev/null");
    expect(block).toContain("|| true");
  });

  test("Syft generation and upload are guarded as independent fallback", () => {
    expect(workflow).toContain("if: ${{ always() && needs.prepare-release.outputs.release_created == 'true' }}");
    expect(workflow).toContain("id: syft-sbom");
    expect(workflow).toContain("continue-on-error: true");
    expect(workflow).toContain("steps.syft-sbom.outcome == 'success'");
    expect(script).toContain("timeout: 30_000");
    expect(script).toContain("maxBuffer: 16 * 1024 * 1024");
  });

  test("script appends both GitHub output fields and defaults retries", () => {
    expect(script).toContain("parsePositiveInteger(args.get(\"attempts\"), 3, \"attempts\")");
    expect(script).toContain("parsePositiveInteger(args.get(\"delay-ms\"), 5000, \"delay-ms\")");
    expect(script).toContain("sbom_attestation_status=${status}");
    expect(script).toContain("sbom_attached=${attached ? \"true\" : \"false\"}");
  });
});
