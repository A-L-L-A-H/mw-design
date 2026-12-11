# mw-design Audit Remediation Implementation Plan

**Goal:** Produce a passing, deterministic token surface and fix all P0/P1 defects identified in the audit spec, while preserving the existing green gates.

**Architecture:** The plan is organized in four sequential phases. Phase 0 adds failing characterization tests for every defect. Phase 1 makes the token package self‑consistent (regenerate `packages/tokens/src/css.ts` core/skin strings from the authoritative `packages/ui/src/styles/tokens.css`, add missing crimson and avatar‑font tokens, fix Tailwind preset). Phase 2 repairs component runtime bugs (Table style merge, dropdown focus, toast a11y, catalog disabled link). Phase 3 adds new verification gates and cleans stale documentation. Each phase ends with a commit that keeps all existing gates green.

**Tech stack:** Bun, TypeScript, React‑DOM‑Server (`renderToStaticMarkup`), `node:test`, `node:fs/promises`, existing scripts (`sync-token-sources.mjs`, `build-components-css.mjs`).

---

## File structure (created / modified)

| File | Role |
|---|---|
| `packages/tokens/tests/token-surface-parity.test.ts` | New failing test for token surface drift (Phase 0). |
| `packages/tokens/scripts/sync-token-sources.mjs` | Extended to generate `src/generated/css-bundle.ts` with exact core & skin blocks extracted from `packages/ui/src/styles/tokens.css`. |
| `packages/tokens/src/generated/css-bundle.ts` | Generated (gitignored) file exporting `CORE_TOKENS_CSS` and `SKIN_OVERRIDES_CSS`. |
| `packages/tokens/src/css.ts` | Modified to import and re‑export the generated constants instead of hand‑maintained strings; Tailwind preset kept hand‑written but hardened by parity test. |
| `packages/ui/src/styles/tokens.css` | Added `--mw-brand-crimson`, `--mw-signal-crimson` and avatar‑font aliases in `:root`. |
| `packages/ui/src/styles/components/130-dropdown-and-select.css` | Added `.mw-ui-dropdown-content:focus-visible` to focus rule. |
| `packages/ui/src/components/table.tsx` | Destructured `style` and merged with defaults; same pattern for `TableHead`, `TableRow`, `TableHeader`, `TableCell`, `TableCaption`. |
| `packages/ui/src/components/dropdown-menu.tsx` | No code change needed; focus rule fixed in CSS partial. |
| `packages/ui/src/components/toast.tsx` | Forward `theme` to Sonner `Toaster`; wrap `Toaster` in `role="region" aria-label="Notifications"`; close/action buttons receive `:focus-visible` via CSS (already in Sonner theme). |
| `apps/ui-catalog/src/catalog.tsx` | Disabled link rendered as `<span>` with `aria-disabled="true"` instead of `<a href="#brand">`. |
| `packages/ui/tests/animation-suite.test.mjs` | Loop over `BUILTIN_SKINS` instead of hardcoded subset. |
| `packages/tokens/README.md` | Updated skin list from “Nine” to “Ten”. |
| `packages/tokens/src/skin-tokens.ts` | Does not exist; edit `packages/ui/src/skin-tokens.ts`. |
| `packages/tokens/src/generated/token-exporters.ts` | Generated (gitignored) copy; do not edit directly. Update source `packages/ui/src/token-exporters.ts`. |
| `scripts/verify-token-purity.mjs` | New `--surface` flag that runs the new parity test (used by `verify:release`). |
| `package.json` (root) | Added `verify:token-surfaces` script; added to `verify:release` chain. |

---

## Tasks

All tasks follow the TDD micro‑step pattern: write failing test → run → implement minimal code → run → commit.

### Phase 0 — Baseline characterization tests

#### Task 0.1: Add token‑surface parity test (fails on missing crimson, missing avatar‑tactile skin, stale counts)

**Files:**
- Create `packages/tokens/tests/token-surface-parity.test.ts`

**Step 1 – Write failing test**
```ts
// packages/tokens/tests/token-surface-parity.test.ts
import { describe, it, expect } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url));

import {
  CORE_TOKENS_CSS,
  SKIN_OVERRIDES_CSS,
  TAILWIND_PRESET_CSS,
  CORE_DESIGN_TOKENS,
  BUILTIN_SKINS,
  DEFAULT_SKIN_ID,
} from "../src/css.js";

const uiTokensCss = readFileSync(
  resolve(HERE, "../../ui/src/styles/tokens.css"),
  "utf8",
);

describe("Token surface parity", () => {
  it("tokens.css :root contains crimson tokens", () => {
    expect(uiTokensCss).toContain("--mw-brand-crimson:");
    expect(uiTokensCss).toContain("--mw-signal-crimson:");
  });

  it("CORE_TOKENS_CSS contains every CORE_DESIGN_TOKENS cssVariable in :root", () => {
    const rootMatch = CORE_TOKENS_CSS.match(/:root\s*{([\s\S]*?)}/u);
    expect(rootMatch).not.toBeNull();
    const rootBody = rootMatch![1];
    for (const entry of CORE_DESIGN_TOKENS) {
      expect(rootBody).toContain(`${entry.cssVariable}:`);
    }
  });

  it("CORE_TOKENS_CSS and TAILWIND_PRESET_CSS contain brand‑crimson & signal‑crimson", () => {
    expect(CORE_TOKENS_CSS).toContain("--mw-brand-crimson:");
    expect(CORE_TOKENS_CSS).toContain("--mw-signal-crimson:");
    expect(TAILWIND_PRESET_CSS).toContain("--color-mw-brand-crimson: var(--mw-brand-crimson);");
    expect(TAILWIND_PRESET_CSS).toContain("--color-mw-signal-crimson: var(--mw-signal-crimson);");
  });

  it("SKIN_OVERRIDES_CSS includes every non‑default skin exactly once", () => {
    const nonDefault = BUILTIN_SKINS.filter((s) => s.id !== DEFAULT_SKIN_ID);
    for (const skin of nonDefault) {
      const re = new RegExp(`\\[data-skin=["']${skin.id}["']\\]`);
      expect(SKIN_OVERRIDES_CSS).toMatch(re);
    }
    // ensure no duplicate selectors
    const ids = [...SKIN_OVERRIDES_CSS.matchAll(/\[data-skin=["']([^"']+)["']\]/gu)].map(m=>m[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("TAILWIND_PRESET_CSS references every core token via var(--mw-<name>)", () => {
    for (const entry of CORE_DESIGN_TOKENS) {
      expect(TAILWIND_PRESET_CSS).toContain(`var(--mw-${entry.name})`);
    }
  });
});
```

**Step 2 – Run test (expect FAIL)**
```bash
cd Z:/RZ/repository/ecosystem/A-L-L-A-H/mw-design
bun test packages/tokens/tests/token-surface-parity.test.ts
```

**Step 3 – Implement minimal fix (Phase 1 tasks) then run again (PASS)**

**Step 4 – Commit**
```bash
git add packages/tokens/tests/token-surface-parity.test.ts
git commit -m "test: add token‑surface parity characterization test"
```

#### Task 0.2: Add failing test for Table style merge

**Files:**
- Modify `packages/ui/tests/composition.test.mjs` (append test)

**Step 1 – Write failing test**
```mjs
// packages/ui/tests/composition.test.mjs  (append after existing tests)
import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableHeader,
  TableCell,
  TableCaption,
} from "../dist/components/table.js";

test("Table and sub‑components preserve default styles when consumer passes custom style", () => {
  const custom = { color: "rgb(1, 2, 3)" };

  const html = renderToStaticMarkup(
    React.createElement(Table, { style: custom },
      React.createElement(TableHead, { style: custom },
        React.createElement(TableRow, { style: custom },
          React.createElement(TableHeader, { style: custom }, "Col")
        )
      ),
      React.createElement(TableBody, { style: custom },
        React.createElement(TableRow, { style: custom },
          React.createElement(TableCell, { style: custom }, "A")
        )
      ),
      React.createElement(TableCaption, { style: custom }, "Cap")
    )
  );

  // default width:100% border‑collapse:collapse must remain
  assert.match(html, /width:\s*100%/);
  assert.match(html, /border-collapse:\s*collapse/);
  // custom color must appear on each element
  assert.match(html, /color:\s*rgb\(1,\s*2,\s*3\)/);
});
```

**Step 2 – Run (FAIL)**
```bash
bun run test:ui
```

**Step 3 – Implement fix (Phase 2) → run (PASS)**

**Step 4 – Commit**
```bash
git add packages/ui/tests/composition.test.mjs
git commit -m "test: add Table style‑merge characterization test"
```

#### Task 0.3: Add failing test for dropdown focus selector

**Files:**
- Append to `packages/ui/tests/tokens.test.mjs`

**Step 1 – Write failing test**
```mjs
// packages/ui/tests/tokens.test.mjs (append)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("dropdown‑menu focus‑visible selector exists and matches emitted class", async () => {
  const componentsCss = await readFile(
    new URL("../src/styles/components.css", import.meta.url),
    "utf8",
  );
  // emitted class from DropdownMenuContent is .mw-ui-dropdown-content
  assert.match(componentsCss, /\.mw-ui-dropdown-content:focus-visible\s*\{/u);
});
```

**Step 2 – Run (FAIL)**
```bash
bun run test:ui
```

**Step 3 – Fix CSS partial (Phase 2) → run (PASS)**

**Step 4 – Commit**

#### Task 0.4: Add failing test for toast a11y

**Files:**
- New `packages/ui/tests/toast-a11y.test.mjs`

**Step 1 – Write failing test**
```mjs
// packages/ui/tests/toast-a11y.test.mjs
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { resolve } from "node:path";

test("ToastHost forwards theme to Sonner and wraps Toaster in role=region aria‑label", async () => {
  const source = await readFile(
    resolve("packages/ui/src/components/toast.tsx"),
    "utf8",
  );
  assert.match(source, /theme=\{theme\}/);
  assert.match(source, /role="region"/);
  assert.match(source, /aria-label="Notifications"/);
});

test("Close / action buttons have :focus‑visible rules in generated CSS", async () => {
  const css = await readFile(
    resolve("packages/ui/src/styles/components.css"),
    "utf8",
  );
  assert.match(css, /\[data-close-button\][\s\S]*?:focus-visible/u);
  assert.match(css, /\[data-button\][\s\S]*?:focus-visible/u);
});
```

**Step 2 – Run (FAIL)**:
```bash
bun run test:ui
```

**Step 3 – Implement toast.tsx & CSS (Phase 2) → run (PASS)**

**Step 4 – Commit**

#### Task 0.5: Add failing test for catalog disabled link

**Files:**
- New `apps/ui-catalog/src/catalog-disabled-link.test.tsx`

**Step 1 – Write failing test**
```tsx
// apps/ui-catalog/src/catalog-disabled-link.test.tsx
import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Catalog } from "./catalog.js";

describe("Catalog disabled link", () => {
  afterEach(() => {
    window.location.hash = "";
    vi.restoreAllMocks();
  });

  it("renders a non‑actionable disabled link with aria-disabled", async () => {
    window.location.hash = "#components";
    render(<Catalog />);

    const disabledLink = await screen.findByTestId(
      "disabled-button-link",
      {},
      { timeout: 10_000 },
    );
    expect(disabledLink).not.toHaveAttribute("href");
    expect(disabledLink).toHaveAttribute("aria-disabled", "true");
  });
});
```

**Step 2 – Run (FAIL)**
```bash
bun --filter @moonwitness/ui-catalog test:unit apps/ui-catalog/src/catalog-disabled-link.test.tsx
```

**Step 3 – Fix catalog.tsx (Phase 2) → run (PASS)**

**Step 4 – Commit**

#### Task 0.6: Animation‑suite skin loop test

**Files:**
- `packages/ui/tests/animation-suite.test.mjs`

**Step 1 – Write failing test**
```mjs
// packages/ui/tests/animation-suite.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

test("animates over all built‑in skins", async () => {
  const { BUILTIN_SKINS } = await import("../dist/skin-catalog.js");
  const nonDefault = BUILTIN_SKINS.filter((s) => s.id !== "moonwitness-ink");
  assert.equal(nonDefault.length, 9);
  for (const skin of nonDefault) {
    assert.ok(skin.swatch?.background, `${skin.id} missing swatch background`);
  }
});
```

**Step 2 – Run (PASS after implementation; this is a regression guard, not a red test)**

**Step 3 – Replace hardcoded subset with `BUILTIN_SKINS.filter` in animation-suite.test.mjs → run (PASS)**

**Step 4 – Commit**

---

### Phase 1 — Token package self‑consistency

#### Task 1.1: Extend `sync-token-sources.mjs` to generate `css-bundle.ts`

**Files:**
- `packages/tokens/scripts/sync-token-sources.mjs` (modify)

**Step 1 – Write failing test** (already in Task 0.1)

**Step 2 – Implement extraction function inside `sync-token-sources.mjs`**
```js
// --- inside sync-token-sources.mjs, before main loop ---
/**
 * Extract top‑level CSS rule blocks whose selector contains `[data-skin`
 * (skin overrides) and those whose selector is exactly `:root` or `.dark`
 * (core). Returns { core, skins } strings.
 */
function splitTokensCss(css) {
  // strip /* … */ comments to simplify selector detection
  const noComments = css.replace(/\/\*[\s\S]*?\*\//gu, "");
  const coreBlocks = [];
  const skinBlocks = [];

  let i = 0;
  while (i < noComments.length) {
    const openBrace = noComments.indexOf("{", i);
    if (openBrace === -1) break;
    // selector is text from last '}' (or start) up to '{'
    const selectorStart = Math.max(noComments.lastIndexOf("}", i - 1) + 1, 0);
    const selector = noComments.slice(selectorStart, openBrace).trim();
    // find matching closing brace (brace depth)
    let depth = 1;
    let j = openBrace + 1;
    while (j < noComments.length && depth > 0) {
      if (noComments[j] === "{") depth++;
      else if (noComments[j] === "}") depth--;
      j++;
    }
    const block = noComments.slice(selectorStart, j);
    if (selector === ":root" || selector === ".dark") {
      coreBlocks.push(block);
    } else if (/\[data-skin\s*=\s*["'][^"']+["']\]/.test(selector)) {
      skinBlocks.push(block);
    }
    i = j;
  }
  return {
    core: coreBlocks.join("\n\n") + "\n",
    skins: skinBlocks.join("\n\n") + "\n",
  };
}
```

**Step 3 – In the main loop, after reading `tokens.css`, call `splitTokensCss` and write `src/generated/css-bundle.ts`**
```js
const tokensCss = readFileSync(tokensCssPath, "utf8");
const { core, skins } = splitTokensCss(tokensCss);

const bundleContent = `// @generated by packages/tokens/scripts/sync-token-sources.mjs — do not edit.
export const CORE_TOKENS_CSS = ${JSON.stringify(core)};
export const SKIN_OVERRIDES_CSS = ${JSON.stringify(skins)};
`;

writeFileSync(
  join(outDir, "css-bundle.ts"),
  bundleContent,
);
```

**Step 4 – Run `bun run sync` (should generate file) → run test Task 0.1 (PASS)**

**Step 5 – Commit** (generated files are gitignored; do not stage them)
```bash
git add packages/tokens/scripts/sync-token-sources.mjs
git commit -m "chore(tokens): generate css‑bundle from tokens.css"
```

#### Task 1.2: Switch `packages/tokens/src/css.ts` to import generated constants

**Files:**
- `packages/tokens/src/css.ts`

**Step 1 – Modify imports and re‑exports**
```ts
// packages/tokens/src/css.ts
// Remove the gigantic CORE_TOKENS_CSS / SKIN_OVERRIDES_CSS / TAILWIND_PRESET_CSS literals.
// Add:
import { CORE_TOKENS_CSS as GEN_CORE_TOKENS_CSS, SKIN_OVERRIDES_CSS as GEN_SKIN_OVERRIDES_CSS } from "./generated/css-bundle.js";

// Replace the three exported constants:
export const CORE_TOKENS_CSS = GEN_CORE_TOKENS_CSS;
export const SKIN_OVERRIDES_CSS = GEN_SKIN_OVERRIDES_CSS;
// Keep TAILWIND_PRESET_CSS hand‑written (will be covered by parity test).
```

**Step 2 – Run test Task 0.1 (PASS)**

**Step 3 – Commit**

#### Task 1.3: Add missing crimson tokens & avatar‑font aliases to `packages/ui/src/styles/tokens.css`

**Files:**
- `packages/ui/src/styles/tokens.css`

**Step 1 – Insert in `:root` block (after `--mw-error-readable`)**
```css
--mw-brand-crimson: #D1132A;
--mw-signal-crimson: #9F1022;
/* avatar‑font aliases (resolve undefined --font-barlow etc.) */
--font-barlow: var(--mw-font-condensed);
--font-ibm-sans: var(--mw-font-sans);
--font-ibm-mono: var(--mw-font-mono);
```

**Step 2 – Run `bun --filter @moonwitness/ui build && bun test` (all gates green)**

**Step 3 – Commit**

#### Task 1.4: Add Tailwind preset entries for the two crimson tokens

**Files:**
- `packages/tokens/src/css.ts` (hand‑written `TAILWIND_PRESET_CSS`)

**Step 1 – Inside `@theme` block add**
```css
  --color-mw-brand-crimson: var(--mw-brand-crimson);
  --color-mw-signal-crimson: var(--mw-signal-crimson);
```

**Step 3 – Run test Task 0.1 (PASS)**

**Step 4 – Commit**

#### Task 1.5: Fix stale skin counts & comments

**Files & edits:**
- `packages/ui/src/skin-tokens.ts:14` → change comment “8 built‑in skins” to “10 built‑in skins”.
- `packages/ui/src/token-exporters.ts:158,189` → same. Generated copy in `packages/tokens/src/generated/token-exporters.ts` is refreshed by `bun --filter @moonwitness/design-tokens sync`.
- `packages/tokens/README.md:37-41` → replace “Nine built‑in skins” with “Ten built‑in skins” and update the code snippet list (add `avatar-tactile`).
- `packages/tokens/README.md` code snippet lines 48-53: keep but list now includes 10 ids.

**Step 1 – Apply edits**

**Step 2 – Run `bun run test` (all green)**

**Step 3 – Commit**

#### Task 1.6: Animation‑suite loop over `BUILTIN_SKINS`

**Files:**
- `packages/ui/tests/animation-suite.test.mjs`

**Step 1 – Replace the hardcoded array (lines 178, 193‑200) with**
```js
const skinIds = BUILTIN_SKINS.filter((s) => s.id !== DEFAULT_SKIN_ID).map((s) => s.id);
```
and iterate `for (const id of skinIds) { … }`.

**Step 2 – Run `bun --filter @moonwitness/ui test packages/ui/tests/animation-suite.test.mjs` (PASS)**

**Step 3 – Commit**

---

### Phase 2 — Component runtime fixes

#### Task 2.1: Fix Table style merge (and sub‑components)

**Files:**
- `packages/ui/src/components/table.tsx`

**Step 1 – Replace `Table` component**
```tsx
export function Table({
  density = "comfortable",
  scrollLabel,
  fx = "auto",
  className = "",
  children,
  keyboardScroll = false,
  style,
  ...rest
}: TableProps) {
  const pfx = useComponentPixelFx({ kind: "table", fx, placement: "background" });

  const defaultStyle = {
    position: "relative",
    overflowX: "auto",
    border: "var(--mw-frame-width, 1.5px) solid var(--mw-border)",
    background: "var(--mw-surface)",
  };

  return (
    <div
      className="mw-ui-table-wrap"
      data-slot="table-wrap"
      data-keyboard-scroll={keyboardScroll ? "true" : undefined}
      role={scrollLabel ? "region" : undefined}
      aria-label={scrollLabel}
      tabIndex={scrollLabel || keyboardScroll ? 0 : undefined}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      onKeyDown={handleKeyDown}
      style={{ ...defaultStyle, ...style }}
    >
      {pfx.layer}
      <table
        className={cn("mw-ui-table", className)}
        data-density={density}
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: density === "compact" ? "0.82rem" : "0.9rem",
          textAlign: "left",
        }}
        {...rest}
      >
        {children}
      </table>
    </div>
  );
}
```

**Step 2 – Same pattern for `TableHead`, `TableBody`, `TableRow`, `TableHeader`, `TableCell`, `TableCaption`:** destructure `style`, merge `{ ...defaultStyle, ...style }`, remove `...rest.style` spread.

**Step 3 – Run test Task 0.2 (PASS)**

**Step 4 – Commit**

#### Task 2.2: Dropdown focus selector

**Files:**
- `packages/ui/src/styles/components/130-dropdown-and-select.css`

**Step 1 – Locate rule `.mw-ui-menu-content:focus-visible` (around line 2579 in assembled file) and add selector:**
```css
.mw-ui-menu-content:focus-visible,
.mw-ui-dropdown-content:focus-visible {
  outline: 3px solid var(--mw-focus);
  outline-offset: 2px;
}
```

**Step 2 – Run `node scripts/build-components-css.mjs --write` to rebuild `components.css`**

**Step 3 – Run test Task 0.3 (PASS)**

**Step 4 – Commit**

#### Task 2.3: Toast a11y

**Files:**
- `packages/ui/src/components/toast.tsx`
- `packages/ui/src/styles/components/130-dropdown-and-select.css` (add close/button focus)

**Step 1 – Modify `ToastHost`**
```tsx
export function ToastHost({ fx = "auto", theme }: { fx?: PixelFxProp; theme?: string } = {}) {
  const pfx = useComponentPixelFx({ kind: "toast", fx });
  return (
    <div {...pfx.dataAttributes} style={{ display: "contents" }}>
      <div role="region" aria-label="Notifications">
        <Toaster
          position="bottom-right"
          richColors
          closeButton
          theme={theme ?? "system"}
        />
      </div>
    </div>
  );
}
```

**Step 2 – In CSS partial `130-dropdown-and-select.css` (or appropriate toast partial if exists) add:**
```css
.mw-ui-toast-host [data-close-button]:focus-visible,
.mw-ui-toast-host [data-button]:focus-visible {
  outline: 3px solid var(--mw-focus);
  outline-offset: 2px;
}
```

**Step 3 – Rebuild CSS, run test Task 0.4 (PASS)**

**Step 4 – Commit**

#### Task 2.4: Catalog disabled link

**Files:**
- `apps/ui-catalog/src/catalog.tsx`

**Step 1 – Locate the JSX around line 1711‑1720 (the disabled button with an `<a>`). Replace:**
```tsx
// BEFORE
<Button asChild disabled variant="outline">
  <a href="#brand" data-testid="disabled-button-link">Enabled link action</a>
</Button>

// AFTER
<Button asChild disabled variant="outline" data-testid="disabled-button-link">
  <span aria-disabled="true">Enabled link action</span>
</Button>
```

**Step 2 – Run test Task 0.5 (PASS)**

**Step 3 – Commit**

---

### Phase 3 — New verification gates & docs cleanup

#### Task 3.1: Add `verify:token-surfaces` script to root `package.json`

**Files:**
- `package.json` (root)

**Step 1 – Add script**
```json
"verify:token-surfaces": "bun test packages/tokens/tests/token-surface-parity.test.ts",
```
**Step 2 – Append to `verify:release` array**
```json
"verify:release": "bun --filter @moonwitness/ui build && bun --filter @moonwitness/design-tokens build && bun run verify:purity && bun run verify:publishable && bun run verify:token-surfaces"
```

**Step 3 – Run `bun run verify:release` (all green)**

**Step 4 – Commit**

#### Task 3.2: Run full test suite one final time

```bash
bun run test
bun run typecheck
bun run verify:release
```
All must exit 0.

---

### Phase 4 — Consumer P1 and P2 hardening

#### Task 4.1: Refresh stale version documentation

**Files:**
- Modify `docs/PACKAGE_COMPATIBILITY.md:9-14`
- Create `tests/release/docs-version.test.mjs`

**Step 1 – Write failing test**
```mjs
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const doc = readFileSync("docs/PACKAGE_COMPATIBILITY.md", "utf8");
const root = JSON.parse(readFileSync("package.json", "utf8"));

describe("PACKAGE_COMPATIBILITY.md", () => {
  test("documents the current manifest version, not rc placeholders", () => {
    expect(doc).toContain(root.version);
    expect(doc).not.toContain("1.0.0-rc.1");
    expect(doc).not.toContain("7.1.4");
  });
});
```

**Step 2 – Run (FAIL)**
```bash
bun test tests/release/docs-version.test.mjs
```

**Step 3 – Replace lines 9-14 with**
```md
- The current semver Git tag (`vX.Y.Z`) is the active release version.
- The root `package.json` version and every publishable workspace manifest are kept in lockstep at `15.1.1`.
- The release workflow publishes `@moonwitness/design-tokens`, `@moonwitness/assets`, then `@moonwitness/ui` from that same version.
- Historical tags describe repository releases, not separate package contracts.
```

**Step 4 – Run (PASS) and commit.**

#### Task 4.2: Replace the sync-consumers semver shortcut

**Files:**
- Modify `scripts/sync-consumers.mjs`

**Step 1 – Extend `selfTest()`**
```js
assert.equal(satisfiesRange(">=15.0.0 <16.0.0", "15.1.1"), true);
assert.equal(satisfiesRange(">=15.0.0 <15.1.0", "15.1.1"), false);
assert.equal(satisfiesRange("^15.0.0 || ^16.0.0", "16.2.0"), true);
assert.equal(satisfiesRange("*", "15.1.1"), true);
```

**Step 2 – Run (FAIL)**
```bash
node scripts/sync-consumers.mjs --self-test
```

**Step 3 – Replace `satisfiesRange` with comparator support**
```js
function parseVersion(value) {
  const match = String(value).trim().match(/^v?(\d+)\.(\d+)\.(\d+)/);
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
}
function compareVersions(left, right) {
  for (let i = 0; i < 3; i += 1) {
    if (left[i] !== right[i]) return left[i] < right[i] ? -1 : 1;
  }
  return 0;
}
function satisfiesComparator(spec, version) {
  if (spec === "*" || spec === "x") return true;
  const match = spec.match(/^(\^|~|>=|<=|>|<)?\s*v?(\d+)\.(\d+)\.(\d+)/);
  if (!match) return false;
  const [, operator = "", major, minor, patch] = match;
  const target = [Number(major), Number(minor), Number(patch)];
  const order = compareVersions(version, target);
  if (operator === "^") {
    return version[0] === target[0] && order >= 0;
  }
  if (operator === "~") {
    return version[0] === target[0] && version[1] === target[1] && order >= 0;
  }
  if (operator === ">=") return order >= 0;
  if (operator === "<=") return order <= 0;
  if (operator === ">") return order > 0;
  if (operator === "<") return order < 0;
  return order === 0;
}
function satisfiesRange(spec, latest) {
  const version = parseVersion(latest);
  if (!version) return false;
  return String(spec)
    .split("||")
    .some((group) =>
      group
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .every((part) => satisfiesComparator(part, version)),
    );
}
```

**Step 4 – Run self-test (PASS) and commit.**

#### Task 4.3: Add default export conditions for icons

**Files:**
- Modify `packages/ui/package.json:42-49`
- Modify `packages/ui/tests/tokens.test.mjs`

**Step 1 – Add failing assertion**
```js
assert.equal(packageJson.exports["./icons"].default, "./dist/icons/index.js");
assert.equal(packageJson.exports["./icons/*"].default, "./dist/icons/*.js");
```

**Step 2 – Run (FAIL), then add `"default"` to both export entries, run (PASS), commit.**

#### Task 4.4: Tokenize hardcoded infinite animation durations

**Files:**
- Modify the ten partials listed by the audit.
- Modify `packages/ui/tests/tokens.test.mjs`

**Step 1 – Add failing test**
```js
const literalInfinite = componentsCss.match(
  /animation:[^;]*\b\d+(?:\.\d+)?(?:ms|s)\b[^;]*infinite/gu,
);
assert.equal(literalInfinite, null);
```

**Step 2 – Replace durations with motion tokens**
```css
/* 090 */ animation: mw-ui-progress-buffer var(--mw-motion-progress) linear infinite;
/* 170 */ animation: mw-ui-pf var(--mw-motion-pulse) linear infinite;
/* 170 */ animation: mw-ui-pt var(--mw-motion-pulse) infinite;
/* 220 */ animation: mw-ui-spin var(--mw-motion-spin) linear infinite;
/* 300 */ animation: mw-ui-cartoon-idle-bob var(--mw-motion-effect) ease-in-out infinite;
/* 340 */ animation: mw-ui-gauge-crit var(--mw-motion-anime-burst) steps(2) infinite;
/* 340 */ animation: mw-ui-anime-blink calc(var(--mw-motion-pulse) * 2.6) infinite;
/* 340 */ animation: mw-ui-emote-bob var(--mw-motion-grunge-jitter) steps(2) infinite;
/* 370 */ animation: mw-ui-foil-sweep calc(var(--mw-motion-pulse) * 1.6) linear infinite;
/* 380 */ animation: mw-ui-radar-spin calc(var(--mw-motion-spin) * 4) linear infinite;
/* 390 */ animation: mw-ui-status-pill-pulse var(--mw-motion-pulse) ease-in-out infinite;
```

**Step 3 – Rebuild CSS, run (PASS), commit.**

#### Task 4.5: Align card/alert/dialog surface treatment

**Files:**
- Modify `210-card-accordion-and-radio.css`, `200-alerts-progress-and-spinners.css`, `120-dialog-sheet-and-menus.css`
- Modify `packages/ui/tests/tokens.test.mjs`

**Step 1 – Add failing test**
```js
for (const selector of [".mw-ui-card {", ".mw-ui-alert {", ".mw-ui-dialog-content {"]) {
  assert.match(componentsCss, new RegExp(`${selector.replace(".", "\\.")}[^}]*border-radius:\\s*var\\(--mw-grunge-radius-hand\\)`));
}
```

**Step 2 – Add `border-radius: var(--mw-grunge-radius-hand);` to card/alert/dialog; change dialog shadow to `var(--mw-shadow-ink-lg)`. Run (PASS), commit.**

#### Task 4.6: Smoke-test the six uncovered components

**Files:**
- Create `packages/ui/tests/untested-components.test.mjs`

**Step 1 – Add test**
```mjs
import assert from "node:assert/strict";
import { test } from "node:test";

test("previously untested modules export their public primitives", async () => {
  const glyphs = await import("../dist/components/avatar-glyphs.js");
  const primitives = await import("../dist/components/avatar-primitives.js");
  const link = await import("../dist/components/link.js");
  const scroll = await import("../dist/components/scroll-area.js");
  const status = await import("../dist/components/status-pill.js");
  const xv = await import("../dist/components/xv-primitives.js");

  assert.equal(typeof glyphs.AvatarMarkGlyph, "function");
  assert.equal(typeof primitives.AvatarSectionKicker, "function");
  assert.equal(typeof link.Link, "object");
  assert.equal(typeof scroll.ScrollArea, "function");
  assert.equal(typeof status.StatusPill, "object");
  assert.equal(typeof xv.MonoBadge, "function");
});
```

**Step 2 – Run (PASS after build), commit.**

#### Task 4.7: Namespace avatar accent tokens

**Files:**
- Modify `packages/ui/src/styles/tokens.css`
- Modify `packages/ui/src/components/avatar-glyphs.tsx`

**Step 1 – Add aliases in the avatar-tactile block**
```css
--mw-avatar-merah: var(--merah);
--mw-avatar-perak: var(--perak);
--mw-avatar-ink: var(--ink);
--mw-avatar-paper: var(--paper);
```

**Step 2 – Change `avatar-glyphs.tsx` defaults from `"var(--merah)"` to `"var(--mw-avatar-merah, var(--merah))"`.**

**Step 3 – Run `bun run test:ui`, commit.**

#### Task 4.8: Document build-time font provenance

**Files:**
- Modify `packages/assets/README.md`

**Step 1 – Add note**
```md
The gstatic URLs in `scripts/prepare-fonts.mjs` are build-time provenance for
self-hosted WOFF2 files. Runtime CSS never imports a CDN; `fonts.css` serves the
local files under `fonts/`.
```

**Step 2 – Run `bun run test:assets`, commit.**

## Self‑review checklist

- [ ] No `TBD`, `TODO`, or incomplete sections.
- [ ] Every P0/P1/P2 finding from the spec has a corresponding task with a failing test written first.
- [ ] Each task follows TDD micro‑steps with concrete code blocks.
- [ ] File paths are exact and match the repository layout.
- [ ] No task references types/functions not defined in the same or earlier task.
- [ ] Plan can be executed on a fresh checkout of `dev` branch without external dependencies beyond Bun.

## Execution choice

The plan is saved to `docs/superpowers/plans/2026-12-11-mw-design-audit.md` and committed on branch `dev`. Two execution paths are available:

1. **Sub‑agent driven (recommended)** – spawn a fresh `superpowers-subagent-dev` for each task, review after each commit.
2. **Sequential** – run tasks in order in this session, committing after each passes.

Which do you prefer?