/**
 * W1/T09 — SSR theme hydration mismatch smoke gate.
 * INV-009: Theme state is visible to server and client.
 *
 * AC1: Hydration warning fails the test (do not suppress warnings).
 * AC2: Server html attribute equals client html attribute for fixture cookie.
 * AC3: Two cookie values produce two deterministic server renders.
 */

import { test, expect } from "@playwright/test";
import {
  THEME_FIXTURES,
  THEME_COOKIE_NAME,
  renderServerHtml,
  serverRender,
  clientHydrationAttributes,
  serializeHtmlAttributes,
  isHydrationWarning,
  gateFailsOnWarnings,
  runSelfTest,
} from "../../packages/ui/src/ssr/theme-mismatch-dev";

for (const theme of THEME_FIXTURES) {
  test(`server html attribute equals client hydration attribute for cookie=${theme}`, async ({
    browser,
  }) => {
    const context = await browser.newContext();
    await context.addCookies([{
      name: THEME_COOKIE_NAME,
      value: theme,
      domain: "127.0.0.1",
      path: "/",
    }]);
    const warnings: string[] = [];
    const page = await context.newPage();
    page.on("console", (message) => {
      if (message.type() === "warning" || message.type() === "error") {
        warnings.push(message.text());
      }
    });

    await page.goto("/");
    await page.waitForFunction(() =>
      document.documentElement.hasAttribute("data-client-hydrated"),
    );

    const serverTheme = serverRender(theme).theme;
    const clientAttrs = await page.evaluate(() => {
      const root = document.documentElement;
      return {
        "data-theme": root.getAttribute("data-theme") ?? "",
        class: root.className,
        "data-client-hydrated": root.getAttribute("data-client-hydrated") ?? "",
      };
    });

    expect(clientAttrs["data-theme"]).toBe(serverTheme);
    expect(clientAttrs["data-client-hydrated"]).toBe(serverTheme);
    expect(serializeHtmlAttributes(clientHydrationAttributes(theme))).toBe(
      serializeHtmlAttributes({
        "data-theme": clientAttrs["data-theme"],
        class: clientAttrs.class,
      }),
    );

    // AC1: any hydration warning is a hard failure. We assert zero hydration
    // warnings rather than filtering/suppressing them.
    const hydrationWarnings = warnings.filter(isHydrationWarning);
    expect(gateFailsOnWarnings(hydrationWarnings)).toBe(false);
    expect(hydrationWarnings).toEqual([]);

    await context.close();
  });
}

test("two cookie values produce two deterministic server renders", () => {
  for (const theme of THEME_FIXTURES) {
    expect(renderServerHtml(theme)).toBe(renderServerHtml(theme));
  }
  expect(renderServerHtml("light")).not.toBe(renderServerHtml("dark"));
});

test("Node self-check covers all three acceptance criteria", () => {
  const result = runSelfTest();
  for (const check of result.checks) {
    expect(check.passed, `${check.name}${check.detail ? `: ${check.detail}` : ""}`).toBe(true);
  }
  expect(result.passed).toBe(true);
});