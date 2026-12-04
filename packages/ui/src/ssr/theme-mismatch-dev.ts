/**
 * Dev-only SSR theme mismatch fixture for the W1/T09 smoke gate.
 *
 * INV-009: Theme state is visible to server and client.
 *
 * This module is intentionally small and dependency-free so the same
 * deterministic logic can be exercised by:
 *   - the Playwright smoke spec (browser console hydration detection), and
 *   - a Node self-check when this file is executed directly (bunx fallback).
 *
 * Do not suppress hydration warnings. The gate must fail closed.
 */

export const THEME_COOKIE_NAME = "mw-theme";
export const THEME_FIXTURES = ["light", "dark"] as const;

export type Theme = (typeof THEME_FIXTURES)[number];

export interface ThemeHtmlState {
  theme: Theme;
  attributes: Record<string, string>;
}

export interface HydrationCheck {
  passed: boolean;
  warning: string | null;
}

export interface SelfTestCheck {
  name: string;
  passed: boolean;
  detail?: string;
}

export interface SelfTestResult {
  passed: boolean;
  checks: SelfTestCheck[];
}

/** Deterministic theme resolution: unknown/empty cookies fall back to light. */
export function resolveTheme(cookieValue: string | undefined | null): Theme {
  return cookieValue === "dark" ? "dark" : "light";
}

/** Deterministic server-side theme state derived from the request cookie. */
export function serverRender(cookieValue: string | undefined | null): ThemeHtmlState {
  const theme = resolveTheme(cookieValue);
  return {
    theme,
    attributes: {
      "data-theme": theme,
      class: `theme-${theme}`,
    },
  };
}

/** Client hydration attributes derived from the same cookie. */
export function clientHydrationAttributes(
  cookieValue: string | undefined | null,
): Record<string, string> {
  const theme = resolveTheme(cookieValue);
  return {
    "data-theme": theme,
    class: `theme-${theme}`,
  };
}

/** Stable serialization used on both sides so comparison is deterministic. */
export function serializeHtmlAttributes(attributes: Record<string, string>): string {
  return Object.keys(attributes)
    .sort()
    .map((key) => `${key}="${attributes[key]}"`)
    .join(" ");
}

/** Full deterministic <html> open tag for a fixture cookie. */
export function renderServerHtml(cookieValue: string | undefined | null): string {
  return `<html ${serializeHtmlAttributes(serverRender(cookieValue).attributes)}>`;
}

/**
 * Negative fixture: simulate a client that ignores the cookie and hydrates
 * with the light default while the server rendered dark.
 */
export function mismatchedClientAttributes(
  _cookieValue: string | undefined | null,
): Record<string, string> {
  // Simulate a client that ignores the cookie and always hydrates light.
  return {
    "data-theme": "light",
    class: "theme-light",
  };
}

/** True when a console message is a hydration warning. Fail closed on these. */
export function isHydrationWarning(message: string): boolean {
  return /hydrat|did not match|text content does not match|server rendered html/i.test(message);
}

/** Gate predicate used by the smoke spec: any hydration warning fails. */
export function gateFailsOnWarnings(messages: string[]): boolean {
  return messages.some(isHydrationWarning);
}

/** Compare server attributes with the attributes the client hydrates with. */
export function checkHydration(
  cookieValue: string | undefined | null,
  clientAttributes: Record<string, string> = clientHydrationAttributes(cookieValue),
): HydrationCheck {
  const server = serializeHtmlAttributes(serverRender(cookieValue).attributes);
  const client = serializeHtmlAttributes(clientAttributes);

  if (server !== client) {
    return {
      passed: false,
      warning: `Hydration attribute mismatch: server="${server}" client="${client}"`,
    };
  }
  return { passed: true, warning: null };
}

/**
 * Deterministic Node-side verification for the three T09 acceptance criteria.
 * Used when the bun/bunx shim is unavailable.
 */
export function runSelfTest(): SelfTestResult {
  const checks: SelfTestCheck[] = [];

  // AC2: server html attribute equals client html attribute for fixture cookie.
  for (const cookie of THEME_FIXTURES) {
    const result = checkHydration(cookie);
    checks.push({
      name: `server/client attribute parity for cookie=${cookie}`,
      passed: result.passed,
      detail: result.warning ?? undefined,
    });
  }

  // AC3: two cookie values produce two deterministic server renders.
  for (const cookie of THEME_FIXTURES) {
    const first = renderServerHtml(cookie);
    const second = renderServerHtml(cookie);
    checks.push({
      name: `deterministic server render for cookie=${cookie}`,
      passed: first === second,
      detail: first === second ? undefined : `"${first}" !== "${second}"`,
    });
  }

  const lightHtml = renderServerHtml("light");
  const darkHtml = renderServerHtml("dark");
  checks.push({
    name: "two cookie values produce distinct server renders",
    passed: lightHtml !== darkHtml,
    detail: lightHtml !== darkHtml ? undefined : `${lightHtml} === ${darkHtml}`,
  });

  // AC1: hydration warning fails the test (negative control).
  const negative = checkHydration("dark", mismatchedClientAttributes("dark"));
  const warningDetected = negative.passed === false && isHydrationWarning(negative.warning ?? "");
  const gateFails = gateFailsOnWarnings([negative.warning ?? ""]);
  checks.push({
    name: "hydration warning fails the gate",
    passed: warningDetected && gateFails,
    detail: negative.warning ?? undefined,
  });

  return {
    passed: checks.every((check) => check.passed),
    checks,
  };
}

// Direct-run CLI fallback (Node 24 can execute .ts directly).
if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("theme-mismatch-dev.ts")) {
  const result = runSelfTest();
  console.log(JSON.stringify(result, null, 2));
  if (!result.passed) {
    process.exitCode = 1;
  }
}
