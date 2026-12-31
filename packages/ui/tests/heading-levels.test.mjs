import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { ComicPanel, MangaFrame } from "../dist/components/comic-panel.js";
import { Card, CardHeader, CardTitle } from "../dist/components/card.js";

test("ComicPanel renders its title at the requested heading level", () => {
  const html = renderToStaticMarkup(
    React.createElement(ComicPanel, {
      panelNumber: "404",
      kicker: "SIGNAL LOST",
      title: "Page not found",
      headingLevel: 1,
    }),
  );
  assert.match(html, /<h1[^>]*>Page not found<\/h1>/u);
});

test("ComicPanel keeps h4 as the default title level", () => {
  const html = renderToStaticMarkup(
    React.createElement(ComicPanel, { title: "Backwards compatible" }),
  );
  assert.match(html, /<h4[^>]*>Backwards compatible<\/h4>/u);
});

test("MangaFrame renders its title at the requested heading level", () => {
  const html = renderToStaticMarkup(
    React.createElement(MangaFrame, { title: "Frame title", headingLevel: 2 }),
  );
  assert.match(html, /<h2[^>]*>Frame title<\/h2>/u);
});

test("CardTitle renders at the requested heading level", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      Card,
      null,
      React.createElement(
        CardHeader,
        null,
        React.createElement(CardTitle, { headingLevel: 2 }, "Portfolio"),
      ),
    ),
  );
  assert.match(html, /<h2[^>]*class="mw-ui-card-title[^"]*"[^>]*>Portfolio<\/h2>/u);
});

test("CardTitle keeps h4 as the default heading level", () => {
  const html = renderToStaticMarkup(
    React.createElement(CardTitle, null, "Briefing"),
  );
  assert.match(html, /<h4[^>]*class="mw-ui-card-title[^"]*"[^>]*>Briefing<\/h4>/u);
});
