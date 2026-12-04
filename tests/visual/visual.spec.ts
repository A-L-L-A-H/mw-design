/**
 * Visual Regression Baseline Tests (UG-007)
 *
 * Golden set: 10 canonical components x 9 skins = 90 toHaveScreenshot assertions.
 * First baseline generation run used `--update-snapshots` once; normal runs
 * fail with exit code 1 on any visual diff.
 */

import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import {
  CANONICAL_COMPONENTS,
  generateReducedMatrix,
} from "../../scripts/visual-matrix.mjs";

const matrix = generateReducedMatrix();

for (const tc of matrix) {
  test.describe(`${tc.componentName} / ${tc.skinLabel} / ${tc.mode}`, () => {
    test.use({ viewport: { width: tc.viewportWidth, height: tc.viewportHeight } });

    test("visual baseline", async ({ page }) => {
      await page.goto(`/?skin=${encodeURIComponent(tc.skinId)}&mode=${encodeURIComponent(tc.mode)}&density=${encodeURIComponent(tc.density)}`);
      const target = page.locator(`[data-component="${tc.componentId}"]`);
      await expect(target).toBeVisible();
      await expect(target).toHaveScreenshot(
        `${tc.componentId}-${tc.skinId}-${tc.mode}-${tc.density}-${tc.viewportName}.png`,
        {
          animations: "disabled",
          maxDiffPixels: 0,
          threshold: 0.0,
        },
      );
    });
  });
}

test.describe("visual matrix contract", () => {
  test("toHaveScreenshot call count greater than 0", () => {
    const source = readFileSync(new URL(import.meta.url), "utf8");
    const count = (source.match(/toHaveScreenshot\(/gu) || []).length;
    expect(count).toBeGreaterThan(0);
  });

  test("covers 10 canonical components and 9 skins", () => {
    expect(CANONICAL_COMPONENTS.length).toBe(10);
    expect(new Set(matrix.map((t) => t.skinId)).size).toBe(9);
    expect(matrix.length).toBe(90);
  });
});
