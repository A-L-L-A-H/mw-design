#!/usr/bin/env node

import { appendFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

export const ATTESTATION_STATUSES = Object.freeze({
  VERIFIED_ATTACHED: "VERIFIED_ATTACHED",
  NOT_VISIBLE_YET: "NOT_VISIBLE_YET",
  VERIFIED_ABSENT: "VERIFIED_ABSENT",
  CHECKER_BLOCKED: "CHECKER_BLOCKED",
});

export function isSpdxDocument(value, seen = new Set()) {
  if (typeof value === "string") {
    const text = value.trim();
    if (!text || seen.has(text)) return false;
    seen.add(text);
    try {
      return isSpdxDocument(JSON.parse(text), seen);
    } catch {
      return false;
    }
  }

  if (!value || typeof value !== "object" || Array.isArray(value)) return false;

  if (typeof value.spdxVersion === "string") {
    if (/^SPDX-[0-9]+(?:\.[0-9]+)+$/i.test(value.spdxVersion.trim())) return true;
  }

  if (
    typeof value["@context"] === "string" &&
    /spdx(?:[/.:-]|$)/i.test(value["@context"])
  ) {
    return true;
  }

  return false;
}

function isNonzero(value) {
  if (value == null || value === false) return false;
  if (typeof value === "number") return value !== 0;
  if (typeof value === "string") {
    const text = value.trim();
    if (!text) return false;
    if (/^-?[0-9]+$/.test(text)) return Number(text) !== 0;
    return !/^(ok|success|succeeded)$/i.test(text);
  }
  if (typeof value === "boolean") return value;
  return true;
}

function resultExitIsNonzero(output, exitCodeOrOptions) {
  const candidates = [];
  if (output && typeof output === "object" && !Array.isArray(output)) {
    if (Object.hasOwn(output, "error") && output.error) return true;
    if (output.result && typeof output.result === "object" && output.result.error) return true;
    for (const key of ["exitCode", "status", "code"]) {
      if (Object.hasOwn(output, key)) candidates.push(output[key]);
    }
  }
  if (exitCodeOrOptions && typeof exitCodeOrOptions === "object" && !Array.isArray(exitCodeOrOptions)) {
    if (Object.hasOwn(exitCodeOrOptions, "error") && exitCodeOrOptions.error) return true;
    for (const key of ["exitCode", "status", "code"]) {
      if (Object.hasOwn(exitCodeOrOptions, key)) candidates.push(exitCodeOrOptions[key]);
    }
  } else if (exitCodeOrOptions !== 0 && exitCodeOrOptions != null) {
    candidates.push(exitCodeOrOptions);
  }

  return candidates.some(isNonzero);
}

export function classifyBuildxOutput(output, exitCodeOrOptions = 0) {
  if (resultExitIsNonzero(output, exitCodeOrOptions)) {
    return ATTESTATION_STATUSES.CHECKER_BLOCKED;
  }

  let stdout = output;
  if (output && typeof output === "object" && !Array.isArray(output)) {
    if (Object.hasOwn(output, "stdout")) stdout = output.stdout;
  }

  if (typeof stdout === "undefined" || stdout === null) {
    return ATTESTATION_STATUSES.NOT_VISIBLE_YET;
  }

  if (typeof stdout !== "string") {
    if (Buffer.isBuffer(stdout)) stdout = stdout.toString("utf8");
  }

  if (typeof stdout !== "string") {
    if (isSpdxDocument(stdout)) return ATTESTATION_STATUSES.VERIFIED_ATTACHED;
    if (typeof stdout === "object" && stdout !== null) {
      return Object.keys(stdout).length === 0
        ? ATTESTATION_STATUSES.VERIFIED_ABSENT
        : ATTESTATION_STATUSES.VERIFIED_ABSENT;
    }
    return ATTESTATION_STATUSES.VERIFIED_ABSENT;
  }

  const text = stdout.trim();
  if (!text) return ATTESTATION_STATUSES.NOT_VISIBLE_YET;

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return ATTESTATION_STATUSES.CHECKER_BLOCKED;
  }

  if (parsed == null) return ATTESTATION_STATUSES.NOT_VISIBLE_YET;
  if (typeof parsed === "string") {
    if (!parsed.trim()) return ATTESTATION_STATUSES.NOT_VISIBLE_YET;
    return isSpdxDocument(parsed)
      ? ATTESTATION_STATUSES.VERIFIED_ATTACHED
      : ATTESTATION_STATUSES.VERIFIED_ABSENT;
  }
  if (isSpdxDocument(parsed)) return ATTESTATION_STATUSES.VERIFIED_ATTACHED;
  if (typeof parsed === "object" && parsed !== null) {
    return ATTESTATION_STATUSES.VERIFIED_ABSENT;
  }
  return ATTESTATION_STATUSES.VERIFIED_ABSENT;
}

export function formatAttestationStatus(status) {
  const attached = status === ATTESTATION_STATUSES.VERIFIED_ATTACHED;
  return `SBOM attestation status: ${status} (sbom_attached=${attached})`;
}

function parsePositiveInteger(value, fallback, name) {
  if (value == null) return fallback;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0 || (name === "attempts" && parsed < 1)) {
    throw new Error(`Invalid --${name}: ${value}`);
  }
  return parsed;
}

function parseArgs(argv) {
  const args = new Map();
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token.startsWith("--")) continue;
    const key = token.slice(2);
    if (!argv[index + 1] || argv[index + 1].startsWith("--")) {
      throw new Error(`Missing value for --${key}`);
    }
    args.set(key, argv[index + 1]);
    index += 1;
  }
  return args;
}

function sleepMs(milliseconds) {
  if (milliseconds <= 0) return;
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, milliseconds);
}

function inspectRef(ref) {
  const result = spawnSync(
    "docker",
    ["buildx", "imagetools", "inspect", "--format", "{{json .SBOM.SPDX}}", ref],
    { encoding: "utf8", timeout: 30_000, maxBuffer: 16 * 1024 * 1024 },
  );

  if (result.error) {
    return classifyBuildxOutput({ error: result.error, stdout: result.stdout ?? "", status: 1 });
  }

  const exitCode = typeof result.status === "number" ? result.status : 1;
  return classifyBuildxOutput(result.stdout ?? "", exitCode);
}

function appendGitHubOutput(status) {
  const outputPath = process.env.GITHUB_OUTPUT;
  if (!outputPath) return;
  const attached = status === ATTESTATION_STATUSES.VERIFIED_ATTACHED;
  appendFileSync(
    outputPath,
    `sbom_attestation_status=${status}\nsbom_attached=${attached ? "true" : "false"}\n`,
  );
}

export function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const ref = args.get("ref");
  if (!ref) throw new Error("Missing required --ref <image-ref>");

  const attempts = parsePositiveInteger(args.get("attempts"), 3, "attempts");
  const delayMs = parsePositiveInteger(args.get("delay-ms"), 5000, "delay-ms");

  let status = ATTESTATION_STATUSES.CHECKER_BLOCKED;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    status = inspectRef(ref);
    const transient =
      status === ATTESTATION_STATUSES.NOT_VISIBLE_YET ||
      status === ATTESTATION_STATUSES.CHECKER_BLOCKED;

    if (!transient || attempt === attempts) break;
    if (delayMs > 0) sleepMs(delayMs);
  }

  appendGitHubOutput(status);
  process.stdout.write(`${formatAttestationStatus(status)}\n`);
  return status;
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : null;
const modulePath = resolve(fileURLToPath(import.meta.url));
if (invokedPath === modulePath) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}
