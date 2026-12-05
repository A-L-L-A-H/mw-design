import { expect, test } from "@playwright/test";

test.describe("Empire critical journey smoke tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("./#portal");
    await expect(page.getByTestId("empire-of-light-hero")).toBeVisible();
  });

  async function signIn(page: import("@playwright/test").Page, role: "admin" | "creator") {
    await page.getByTestId("portal-signin-btn").click();
    const dialog = page.getByTestId("empire-auth-dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByTestId(`demo-login-${role}`).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByTestId("portal-account-btn")).toBeVisible();
  }

  test("signs in to the shared Empire account", async ({ page }) => {
    await page.getByTestId("portal-signin-btn").click();
    const dialog = page.getByTestId("empire-auth-dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByTestId("empire-signin-submit").click();
    await expect(page.getByTestId("portal-account-btn")).toBeVisible();
  });

  test("opens a world workspace and creates an item", async ({ page }) => {
    await signIn(page, "admin");
    await page.getByRole("button", { name: /05 ROCKSOUL DX/i }).click();
    await expect(page).toHaveURL(/#world\/rocksoul-dx/);
    const workspace = page.getByTestId("empire-world-workspace");
    await expect(workspace).toBeVisible();
    await workspace.getByTestId("world-new-item-btn").click();
    const worldTitle = page.locator("#wi-title");
    await expect(worldTitle).toBeVisible();
    await expect(workspace.getByTestId("world-submit-item-btn")).toBeVisible();
    await worldTitle.fill("Visual QA test entry");
    await page.locator("#wi-body").fill("Automated smoke test body.");
    await expect(worldTitle).toHaveValue("Visual QA test entry");
    await expect(page.locator("#wi-body")).toHaveValue("Automated smoke test body.");
    // Submit form via JavaScript to ensure form submission works
    await page.evaluate(() => {
      const form = document.querySelector('form.empire-composer-form') as HTMLFormElement | null;
      if (form) form.requestSubmit();
    });
    // Wait for composer to close (button text changes back to "+ New Entry")
    await expect(workspace.getByTestId("world-new-item-btn")).toContainText("+ New Entry", { timeout: 10000 });
    // Wait for the new item card to appear in the grid
    await expect(workspace.locator(".empire-item-card", { hasText: "Visual QA test entry" })).toBeVisible({ timeout: 10000 });
  });

  test("opens the community feed and publishes a post", async ({ page }) => {
    await signIn(page, "creator");
    const communityLink = page.getByRole("link", { name: "COMMUNITY" });
    await expect(communityLink).toBeVisible();
    await communityLink.click();
    const community = page.getByTestId("empire-community-app");
    await expect(community).toBeVisible();
    await community.locator("#comm-post-title").fill("Visual QA smoke test post");
    await community.locator("#comm-post-body").fill("Automated smoke test body.");
    await community.getByTestId("community-post-submit").click();
    await expect(community.getByText("Visual QA smoke test post")).toBeVisible();
  });

  test("switches admin dashboard tabs", async ({ page }) => {
    await signIn(page, "admin");
    const adminLink = page.getByRole("link", { name: "ADMIN" });
    await expect(adminLink).toBeVisible();
    await adminLink.click();
    const dashboard = page.getByTestId("empire-admin-dashboard");
    await expect(dashboard).toBeVisible();
    await dashboard.getByTestId("admin-tab-moderation").click();
    await expect(dashboard.getByTestId("admin-tab-moderation")).toHaveAttribute("data-active", "true");
  });

  test("opens the command palette with Ctrl+K", async ({ page }) => {
    await page.keyboard.press("Control+k");
    const palette = page.getByTestId("empire-command-palette");
    await expect(palette).toBeVisible();
    await expect(palette.getByTestId("empire-cmd-input")).toBeFocused();
  });

  test("registers the PWA service worker", async ({ page }) => {
    const registration = await page.evaluate(async () => {
      const registrations = await navigator.serviceWorker.getRegistrations();
      return registrations.length > 0;
    });
    expect(registration).toBe(true);
  });
});
