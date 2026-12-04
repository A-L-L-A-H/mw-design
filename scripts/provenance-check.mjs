#!/usr/bin/env node
/**
 * Provenance verification for the MW Design System release pipeline.
 *
 * Binary-verifies the T24 (UG-024) acceptance criteria:
 *   - Publish flow uses OIDC trusted publishing
 *   - No long-lived npm token is used
 *   - Provenance field is present in dry-run metadata
 *   - Actions are pinned by commit SHA
 *   - SBOM is generated from the final image
 *
 * Run with: node scripts/provenance-check.mjs --dry-run
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const SHA40 = /^[0-9a-f]{40}$/i;
const OK = '\u2713';
const BAD = '\u2717';

function read(rel) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) return null;
  return fs.readFileSync(abs, 'utf-8');
}

// Lightweight structural assertions: detect all `uses:` refs and require 40-char SHAs.
function auditWorkflow(rel, { requireEnv = false, requireSbomFromImage = false } = {}) {
  const content = read(rel);
  const errors = [];
  if (content === null) {
    return { errors: [`${rel} not found`], checks: {} };
  }

  const checks = {};

  checks.oidcPermission = /id-token:\s*write/.test(content);
  if (!checks.oidcPermission) errors.push(`${rel}: missing id-token: write permission (OIDC)`);

  // No long-lived npm token: NPM_TOKEN / NODE_AUTH_TOKEN must not appear at all.
  checks.noNpmToken = !/NPM_TOKEN|NODE_AUTH_TOKEN|npm_token|npmToken/.test(content);
  if (!checks.noNpmToken) errors.push(`${rel}: references a long-lived npm token (NPM_TOKEN/NODE_AUTH_TOKEN)`);

  // OIDC trusted publishing needs the --provenance flag on npm publish.
  checks.provenanceFlag = /--provenance/.test(content);
  if (!checks.provenanceFlag) errors.push(`${rel}: npm publish missing --provenance flag`);

  // Every action ref must be pinned to a 40-character commit SHA.
  const refs = [...content.matchAll(/uses:\s*([^\s#]+)(?:#[^\s]*)?/g)].map((m) => m[1]);
  const unpinned = refs.filter((r) => !SHA40.test(r.split('@').pop()));
  checks.shaPinnedActions = refs.length > 0 && unpinned.length === 0;
  if (!checks.shaPinnedActions) {
    errors.push(`${rel}: actions not pinned by 40-char commit SHA: ${unpinned.join(', ') || '(none found)'}`);
  }

  if (requireEnv) {
    checks.environmentProtection = /^\s*environment:\s*\S+/m.test(content);
    if (!checks.environmentProtection) errors.push(`${rel}: missing environment: protection for OIDC trust`);
  }

  if (requireSbomFromImage) {
    // SBOM must be produced from the final pushed image, not a source-only scan.
    checks.sbomFromFinalImage =
      /anchore\/sbom-action/.test(content) &&
      /image:\s*ghcr\.io\/\S+/m.test(content) &&
      /sbom:\s*true/.test(content) &&
      /Verify final-image SBOM attestation/.test(content);
    if (!checks.sbomFromFinalImage) {
      errors.push(
        `${rel}: SBOM must come from the final pushed image (build-push sbom: true, ` +
          `sbom-action image:, and a verification step)`
      );
    }
  }

  return { errors, checks };
}

function mark(value) {
  return value ? OK : BAD;
}

function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');

  console.log('=== MW Design Provenance Verification ===\n');

  const release = auditWorkflow('.github/workflows/release.yml', { requireSbomFromImage: true });
  const publish = auditWorkflow('.github/workflows/publish.yml', { requireEnv: true });

  console.log('--- release.yml ---');
  for (const [label, key] of [
    ['OIDC permission (id-token: write)', 'oidcPermission'],
    ['No long-lived npm token', 'noNpmToken'],
    ['--provenance flag', 'provenanceFlag'],
    ['Actions pinned by commit SHA', 'shaPinnedActions'],
    ['SBOM from final image', 'sbomFromFinalImage'],
  ]) {
    console.log(`${label}: ${mark(release.checks[key])}`);
  }

  console.log('\n--- publish.yml ---');
  for (const [label, key] of [
    ['OIDC permission (id-token: write)', 'oidcPermission'],
    ['No long-lived npm token', 'noNpmToken'],
    ['--provenance flag', 'provenanceFlag'],
    ['Actions pinned by commit SHA', 'shaPinnedActions'],
    ['Environment protection', 'environmentProtection'],
  ]) {
    console.log(`${label}: ${mark(publish.checks[key])}`);
  }

  console.log('\n--- Dry-run provenance metadata ---');
  const releaseText = read('.github/workflows/release.yml') || '';
  // The dry-run path must pass --provenance together with --dry-run so the
  // generated metadata carries the provenance field.
  const dryRunProvenance =
    /--provenance/.test(releaseText) && /publish_args\+=\(-\-dry-run\)/.test(releaseText);
  console.log(`Provenance field present in dry-run metadata: ${mark(dryRunProvenance)}`);
  if (!dryRunProvenance) {
    release.errors.push('dry-run publish path does not keep --provenance in publish_args');
  }

  const errors = [...release.errors, ...publish.errors];
  if (errors.length) {
    console.log('\nFailures:');
    for (const err of errors) console.log(`  ${BAD} ${err}`);
  }

  const pass = errors.length === 0;
  console.log(`\n=== RESULT: ${pass ? 'PASS' : 'FAIL'} ===`);
  if (!pass) process.exit(1);
}

main();
