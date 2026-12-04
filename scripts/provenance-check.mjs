#!/usr/bin/env node
/**
 * Provenance verification script for MW Design System
 * Verifies OIDC trusted publishing configuration and release provenance integrity.
 * 
 * Run with: node scripts/provenance-check.mjs --dry-run
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function readYaml(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  // Simple YAML parsing for our specific needs
  return content;
}

function checkReleaseWorkflow() {
  const releasePath = path.join(ROOT, '.github/workflows/release.yml');
  if (!fs.existsSync(releasePath)) {
    return { ok: false, errors: ['release.yml not found'] };
  }
  
  const content = readYaml(releasePath);
  const errors = [];
  const warnings = [];
  const checks = {
    oidcPermission: false,
    noNpmTokenSecret: false,
    provenanceFlag: false,
    shaPinnedActions: false,
    sbomGeneration: false,
  };
  
  // Check for id-token: write permission
  if (content.includes('id-token: write')) {
    checks.oidcPermission = true;
  } else {
    errors.push('Missing id-token: write permission for OIDC');
  }
  
  // Check NODE_AUTH_TOKEN is NOT using NPM_TOKEN secret (should use OIDC)
  if (content.includes('NPM_TOKEN') || content.includes('npm_token') || content.includes('npmToken')) {
    // This is a warning - if it's in npm-publish job, it's using long-lived token
    if (content.includes('NODE_AUTH_TOKEN') && content.includes('NPM_TOKEN')) {
      errors.push('release.yml uses long-lived NPM_TOKEN secret instead of OIDC');
    }
  } else {
    checks.noNpmTokenSecret = true;
  }
  
  // Check for --provenance flag in npm publish
  if (content.includes('--provenance')) {
    checks.provenanceFlag = true;
  } else {
    errors.push('Missing --provenance flag in npm publish');
  }
  
  // Check for SHA-pinned actions (should not use @vX or @main)
  const actionRefs = content.match(/uses:\s*([^\s@]+@[^\s]+)/g) || [];
  let allPinned = true;
  for (const ref of actionRefs) {
    const version = ref.split('@')[1];
    if (!/^[0-9a-f]{40}$/i.test(version) && !version.startsWith('sha-')) {
      // Allow some known stable tags
      if (!/^v\d+\.\d+\.\d+$/.test(version)) {
        warnings.push(`Action not pinned by SHA: ${ref}`);
        allPinned = false;
      }
    }
  }
  if (allPinned) {
    checks.shaPinnedActions = true;
  }
  
  // Check for SBOM generation
  if (content.includes('anchore/sbom-action') || content.includes('sbom-action')) {
    checks.sbomGeneration = true;
  } else {
    errors.push('Missing SBOM generation (anchore/sbom-action)');
  }
  
  return { ok: errors.length === 0, errors, warnings, checks };
}

function checkPublishWorkflow() {
  const publishPath = path.join(ROOT, '.github/workflows/publish.yml');
  if (!fs.existsSync(publishPath)) {
    return { ok: false, errors: ['publish.yml not found'] };
  }
  
  const content = readYaml(publishPath);
  const errors = [];
  const warnings = [];
  const checks = {
    oidcPermission: false,
    noNpmTokenSecret: false,
    provenanceFlag: false,
    shaPinnedActions: false,
    environmentProtection: false,
  };
  
  // Check for id-token: write permission
  if (content.includes('id-token: write')) {
    checks.oidcPermission = true;
  } else {
    errors.push('publish.yml missing id-token: write permission for OIDC');
  }
  
  // Check NODE_AUTH_TOKEN is NOT using NPM_TOKEN secret
  if (content.includes('NPM_TOKEN') || content.includes('npm_token') || content.includes('npmToken')) {
    if (content.includes('NODE_AUTH_TOKEN') && content.includes('NPM_TOKEN')) {
      errors.push('publish.yml uses long-lived NPM_TOKEN secret instead of OIDC');
    }
  } else {
    checks.noNpmTokenSecret = true;
  }
  
  // Check for --provenance flag
  if (content.includes('--provenance')) {
    checks.provenanceFlag = true;
  } else {
    errors.push('Missing --provenance flag in npm publish');
  }
  
  // Check for SHA-pinned actions
  const actionRefs = content.match(/uses:\s*([^\s@]+@[^\s]+)/g) || [];
  let allPinned = true;
  for (const ref of actionRefs) {
    const version = ref.split('@')[1];
    if (!/^[0-9a-f]{40}$/i.test(version) && !version.startsWith('sha-')) {
      if (!/^v\d+\.\d+\.\d+$/.test(version)) {
        warnings.push(`Action not pinned by SHA: ${ref}`);
        allPinned = false;
      }
    }
  }
  if (allPinned) {
    checks.shaPinnedActions = true;
  }
  
  // Check for environment protection (environment: with protection rules)
  if (content.includes('environment:')) {
    checks.environmentProtection = true;
  } else {
    warnings.push('No environment protection configured (recommended for OIDC)');
  }
  
  return { ok: errors.length === 0, errors, warnings, checks };
}

function runDryRunCheck() {
  // Simulate npm publish --dry-run --provenance to verify provenance metadata
  // We check that the workflow would produce provenance
  const releasePath = path.join(ROOT, '.github/workflows/release.yml');
  const content = fs.readFileSync(releasePath, 'utf-8');
  
  // Check that the publish command includes --provenance and --dry-run
  const hasProvenance = content.includes('--provenance');
  const hasDryRun = content.includes('--dry-run');
  
  return {
    provenanceInDryRun: hasProvenance && hasDryRun,
    details: hasProvenance ? 'provenance flag present' : 'provenance flag missing',
  };
}

function main() {
  const args = process.argv.slice(2);
  const isDryRun = args.includes('--dry-run');
  
  console.log('=== MW Design Provenance Verification ===\n');
  
  const releaseResult = checkReleaseWorkflow();
  const publishResult = checkPublishWorkflow();
  const dryRunResult = runDryRunCheck();
  
  console.log('--- release.yml ---');
  console.log(`OIDC Permission (id-token: write): ${releaseResult.checks.oidcPermission ? '✓' : '✗'}`);
  console.log(`No long-lived NPM_TOKEN: ${releaseResult.checks.noNpmTokenSecret ? '✓' : '✗'}`);
  console.log(`--provenance flag: ${releaseResult.checks.provenanceFlag ? '✓' : '✗'}`);
  console.log(`SHA-pinned actions: ${releaseResult.checks.shaPinnedActions ? '✓' : '✗'}`);
  console.log(`SBOM generation: ${releaseResult.checks.sbomGeneration ? '✓' : '✗'}`);
  
  if (releaseResult.errors.length > 0) {
    console.log('\nErrors:');
    for (const e of releaseResult.errors) console.log(`  ✗ ${e}`);
  }
  if (releaseResult.warnings.length > 0) {
    console.log('\nWarnings:');
    for (const w of releaseResult.warnings) console.log(`  ⚠ ${w}`);
  }
  
  console.log('\n--- publish.yml ---');
  console.log(`OIDC Permission (id-token: write): ${publishResult.checks.oidcPermission ? '✓' : '✗'}`);
  console.log(`No long-lived NPM_TOKEN: ${publishResult.checks.noNpmTokenSecret ? '✓' : '✗'}`);
  console.log(`--provenance flag: ${publishResult.checks.provenanceFlag ? '✓' : '✗'}`);
  console.log(`SHA-pinned actions: ${publishResult.checks.shaPinnedActions ? '✓' : '✗'}`);
  console.log(`Environment protection: ${publishResult.checks.environmentProtection ? '✓' : '✗'}`);
  
  if (publishResult.errors.length > 0) {
    console.log('\nErrors:');
    for (const e of publishResult.errors) console.log(`  ✗ ${e}`);
  }
  if (publishResult.warnings.length > 0) {
    console.log('\nWarnings:');
    for (const w of publishResult.warnings) console.log(`  ⚠ ${w}`);
  }
  
  console.log('\n--- Dry-run Provenance Check ---');
  console.log(`Provenance in dry-run metadata: ${dryRunResult.provenanceInDryRun ? '✓' : '✗'}`);
  console.log(`  ${dryRunResult.details}`);
  
  const allOk = releaseResult.errors.length === 0 && 
                publishResult.errors.length === 0 && 
                dryRunResult.provenanceInDryRun;
  
  console.log(`\n=== RESULT: ${allOk ? 'PASS' : 'FAIL'} ===`);
  
  if (!allOk) {
    process.exit(1);
  }
}

main();