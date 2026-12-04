#!/usr/bin/env node
/**
 * Version drift check — standalone CLI gate.
 * Delegates to the single source of truth in .github/scripts/next-version.mjs.
 * Exits 0 when package.json version mirrors the current semver tag; exits 1 on drift.
 */

import { spawnSync } from "node:child_process";

const scriptPath = ".github/scripts/next-version.mjs";

function main() {
  const result = spawnSync("node", [scriptPath, "--check"], {
    stdio: "inherit",
    cwd: process.cwd(),
  });
  process.exitCode = result.status ?? 1;
}

main();