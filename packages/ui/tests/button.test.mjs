import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button } from "../dist/components/button.js";

test("disabled asChild Button drops out of the tab order (tabIndex=-1)", () => {
  const markup = renderToStaticMarkup(
    createElement(
      Button,
      { asChild: true, disabled: true },
      createElement("a", { href: "/x", tabIndex: 3 }, "Link"),
    ),
  );
  assert.match(markup, /tabindex="-1"/i);
  assert.match(markup, /aria-disabled="true"/i);
});

test("loading asChild Button drops out of the tab order (tabIndex=-1)", () => {
  const markup = renderToStaticMarkup(
    createElement(
      Button,
      { asChild: true, loading: true },
      createElement("a", { href: "/x", tabIndex: 2 }, "Link"),
    ),
  );
  assert.match(markup, /tabindex="-1"/i);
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
