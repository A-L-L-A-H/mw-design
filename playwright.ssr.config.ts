/**
 * Playwright config for the W1/T09 SSR theme hydration smoke gate.
 *
 * Uses a deterministic in-process HTTP fixture (no prebuilt catalog needed).
 * The fixture renders the server <html> attributes from the request cookie and
 * hydrates with a small inline script. Hydration warnings are captured and
 * surfaced to theme-smoke.spec.ts.
 */

import { defineConfig, devices } from "@playwright/test";
import { resolve } from "node:path";

const PORT = Number(process.env.PW_SSR_PORT ?? 4188);
const baseURL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "./tests/ssr",
  testMatch: "**/theme-smoke.spec.ts",
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  outputDir: resolve(import.meta.dirname, "../test-results/ssr"),
  use: {
    baseURL,
    trace: "retain-on-failure",
    ...devices["Desktop Chrome"],
  },
  webServer: {
    command: "node scripts/ssr-fixture-server.cjs",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});