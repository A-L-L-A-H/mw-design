/**
 * Playwright config for Visual Regression Baseline (UG-007).
 *
 * Uses a deterministic local fixture served by scripts/visual-matrix.mjs
 * (vite/bun binaries are unavailable in this environment). Baseline snapshots
 * were generated on the FIRST run with --update-snapshots only (see report).
 */

import { defineConfig, devices } from "@playwright/test";
import { resolve } from "node:path";

const ci = process.env.CI === "true";
const port = Number(process.env.VISUAL_FIXTURE_PORT ?? 4199);
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests",
  testMatch: ["**/visual.spec.ts", "**/a11y.spec.ts"],
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: ci ? 1 : 0,
  reporter: [["list"]],
  outputDir: resolve(import.meta.dirname, "test-results/visual"),
  snapshotPathTemplate: "{testDir}/visual/snapshots/{arg}{ext}",
  timeout: 30_000,
  expect: { timeout: 5_000 },
  use: {
    baseURL,
    reducedMotion: "reduce",
    trace: "retain-on-failure",
    ...devices["Desktop Chrome"],
  },
  webServer: {
    command: "node scripts/visual-matrix.mjs --serve",
    url: baseURL,
    reuseExistingServer: !ci,
    timeout: 30_000,
  },
});