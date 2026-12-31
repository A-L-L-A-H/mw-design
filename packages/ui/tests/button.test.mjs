import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button } from "../dist/components/button.js";

// asChild merges props onto a real child element. A native <a> cannot be
// disabled, and aria-disabled is the state that reaches assistive technology, so
// the component must never overwrite the child's tab order with tabindex="-1".
test("disabled asChild Button preserves the child tabIndex and reports aria-disabled", () => {
  const markup = renderToStaticMarkup(
    createElement(
      Button,
      { asChild: true, disabled: true },
      createElement("a", { href: "/x", tabIndex: 3 }, "Link"),
    ),
  );
  assert.match(markup, /tabindex="3"/i);
  assert.doesNotMatch(markup, /tabindex="-1"/i);
  assert.match(markup, /aria-disabled="true"/i);
});

test("loading asChild Button preserves the child tabIndex and reports aria-busy", () => {
  const markup = renderToStaticMarkup(
    createElement(
      Button,
      { asChild: true, loading: true },
      createElement("a", { href: "/x", tabIndex: 2 }, "Link"),
    ),
  );
  assert.match(markup, /tabindex="2"/i);
  assert.doesNotMatch(markup, /tabindex="-1"/i);
  assert.match(markup, /aria-busy="true"/i);
});

test("enabled asChild Button preserves the child tabIndex", () => {
  const markup = renderToStaticMarkup(
    createElement(
      Button,
      { asChild: true },
      createElement("a", { href: "/x", tabIndex: 4 }, "Link"),
    ),
  );
  assert.match(markup, /tabindex="4"/i);
});

test("default Button treatment, fxMode, and jagged contract", async () => {
  const source = await readFile(
    new URL("../src/components/button.tsx", import.meta.url),
    "utf8",
  );
  // Non-ghost/link variants default to the pixelfx treatment with living fx and jagged edges.
  assert.match(source, /treatment \?\? \(isQuietVariant \? "solid" : "pixelfx"\)/);
  assert.match(source, /"living"/);
  assert.match(source, /jagged \?\? \(effectiveTreatment === "pixelfx" && !isQuietVariant\)/);
});

// Tab buttons swap surface/ink roles with aria-pressed state: active tabs carry
// the primary face, inactive tabs carry the card face. They must never fall
// back to the default variant's primary face with light ink-soft text, which
// failed contrast at ~1:1 on yellow.
test("tab variant emits data-variant=tab and aria-pressed state", () => {
  const markup = renderToStaticMarkup(
    createElement(Button, { variant: "tab", "aria-pressed": true }, "Activities"),
  );
  assert.match(markup, /data-variant="tab"/u);
  assert.match(markup, /aria-pressed="true"/u);
});

test("tab variant keeps the quiet (solid, non-jagged) treatment contract", () => {
  const markup = renderToStaticMarkup(
    createElement(Button, { variant: "tab" }, "Vault"),
  );
  // Quiet variants do not run the living ambient fx or jagged chrome.
  assert.doesNotMatch(markup, /data-fx-mode="living"/u);
  assert.doesNotMatch(markup, /data-jagged="true"/u);
  assert.match(markup, /data-treatment="solid"/u);
});

