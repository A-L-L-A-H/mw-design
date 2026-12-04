/**
 * Accessibility gate (T10 / UG-010).
 * - Axe WCAG 2.2 A+AA on 10 canonical components; 0 serious/critical on golden.
 * - Keyboard/focus assertions; missing-label fixture fails. No axe rules disabled.
 */
import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CANONICAL_COMPONENTS } from "../../scripts/visual-matrix.mjs";
import { A11Y_GOLDEN_SETUP, A11Y_NEGATIVE_SETUP } from "../../scripts/a11y-gates.mjs";
const require = createRequire(import.meta.url);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const AXE_PLAYWRIGHT = resolve(ROOT, "node_modules/.bun/@axe-core+playwright@4.14.1+bdd55badfe3652d2/node_modules/@axe-core/playwright/dist/index.js");
const AXE_SOURCE_PATH = resolve(ROOT, "node_modules/.bun/axe-core@4.14.1/node_modules/axe-core/axe.min.js");
const AXE_SOURCE = readFileSync(AXE_SOURCE_PATH, "utf8").replaceAll("\uFFFD", "\\uFFFD");
const { AxeBuilder } = require(AXE_PLAYWRIGHT);
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"];
const GATING_IMPACTS = new Set(["serious", "critical"]);
async function scan(page, selector) {
  const results = await new AxeBuilder({ page, axeSource: AXE_SOURCE }).withTags(WCAG_TAGS).include(selector).analyze();
 // DEBUG: console.log(JSON.stringify(results.violations.map(v => ({ id: v.id, impact: v.impact }))));
  return results.violations;
}
function gatingViolations(violations) {
  return violations.filter((v) => GATING_IMPACTS.has(v.impact));
}
function expectNoGatingViolations(violations) {
  expect(
    gatingViolations(violations).map((v) => `${v.id}:${v.impact}:${v.nodes.map((n) => n.target).join("|")}`),
    "serious/critical axe violations",
  ).toEqual([]);
}
test.describe("UG-010 accessibility gate", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/?skin=moonwitness-ink&mode=light&density=comfortable");
    await page.evaluate(A11Y_GOLDEN_SETUP);
  });
 // Golden states: all ten canonical components.
  for (const component of CANONICAL_COMPONENTS) {
    test(`${component.id}: axe WCAG 2.2 golden state has no serious/critical violations`, async ({ page }) => {
      const selector = `[data-component="${component.id}"]`;
      await expect(page.locator(selector)).toBeVisible();
      expectNoGatingViolations(await scan(page, selector));
    });
  }
  test("keyboard and focus assertions for canonical controls", async ({ page }) => {
    const button = page.locator('[data-component="button"] button').first();
    await button.focus();
    await expect(button).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(button).toBeFocused();
    const input = page.locator('[data-component="input"] input');
    await expect(input).toHaveAttribute("aria-label", "Work email");
    await input.focus();
    await expect(input).toBeFocused();
    await page.keyboard.type("a11y@example.test");
    await expect(input).toHaveValue("a11y@example.test");
    const select = page.locator('[data-component="select"] select');
    await expect(select).toHaveAttribute("aria-label", "Choose an option");
    await select.focus();
    await expect(select).toBeFocused();
    await page.keyboard.press("ArrowDown");
    const tabs = page.locator('[data-component="tabs"] [role="tab"]');
    await expect(tabs).toHaveCount(2);
    for (let i = 0; i < 2; i++) {
      await tabs.nth(i).focus();
      await expect(tabs.nth(i)).toBeFocused();
    }
  });
  test("missing-label fixture fails the gate", async ({ page }) => {
    await page.evaluate(A11Y_NEGATIVE_SETUP);
    const violations = await scan(page, "[data-a11y-negative='missing-label']");
    const missingLabel = violations.find((v) => ["aria-dialog-name", "aria-command-name", "label", "button-name"].includes(v.id) && GATING_IMPACTS.has(v.impact));
    expect(missingLabel, "negative fixture must yield a serious/critical missing-label axe violation").toBeDefined();
    // Gate rejection: the fixture must trip at least one serious/critical rule.
    expect(gatingViolations(violations)).not.toEqual([]);
  });
});
