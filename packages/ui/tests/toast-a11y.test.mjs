import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

test("ToastHost forwards theme to Sonner and exposes a labelled region", async () => {
  const source = await readFile(
    new URL("../src/components/toast.tsx", import.meta.url),
    "utf8",
  );
  assert.match(source, /theme=\{theme(?:\s*\?\?\s*"system")?\}/);
  assert.match(source, /role="region"/);
  assert.match(source, /aria-label="Notifications"/);
});

test("toast close and action buttons have focus-visible rules", async () => {
  const css = await readFile(
    new URL("../src/styles/components.css", import.meta.url),
    "utf8",
  );
  assert.match(
    css,
    /\[data-close-button\]:focus-visible[\s\S]*?outline:\s*3px solid var\(--mw-focus\)/u,
  );
  assert.match(
    css,
    /\[data-button\]:focus-visible[\s\S]*?outline:\s*3px solid var\(--mw-focus\)/u,
  );
});
