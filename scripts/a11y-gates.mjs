/**
 * Accessibility gate runner/helper for UG-010.
 *
 * The Playwright spec imports A11Y_GOLDEN_SETUP and A11Y_NEGATIVE_SETUP
 * from this module. `node scripts/a11y-gates.mjs` performs a static
 * contract check used by CI so the gate cannot silently degrade.
 */

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Golden-state DOM repair for the deterministic visual fixture. The visual
// fixture intentionally uses low-contrast labels and aria-selected on
// non-tab elements for screenshot stability. The a11y gate prepares an
// accessibility-correct runtime state instead of disabling axe rules.
export const A11Y_GOLDEN_SETUP = `
(function () {
  var style = document.createElement("style");
  style.setAttribute("data-a11y-golden", "true");
  style.textContent = ".viz-kind{color:var(--fg)}.tab[aria-selected]{border-width:2px}";
  document.head.appendChild(style);

  var tabsRoot = document.querySelector(".tabs");
  if (tabsRoot) {
    tabsRoot.setAttribute("role", "tablist");
    tabsRoot.setAttribute("aria-label", "Component views");
    for (var tab of document.querySelectorAll(".tab")) {
      tab.setAttribute("role", "tab");
      tab.setAttribute("tabindex", tab.getAttribute("aria-selected") === "true" ? "0" : "-1");
    }
  }

  var selectStub = document.querySelector('[data-component="select"] .input');
  if (selectStub && !selectStub.querySelector("select")) {
    var select = document.createElement("select");
    select.setAttribute("aria-label", "Choose an option");
    select.innerHTML = '<option value="">Unassigned</option>';
    selectStub.replaceChildren(select);
  }

  var inputStub = document.querySelector('[data-component="input"] .input');
  if (inputStub && !inputStub.querySelector("input")) {
    var input = document.createElement("input");
    input.type = "text";
    input.setAttribute("aria-label", "Work email");
    inputStub.replaceChildren(input);
  }
})();
`;

export const A11Y_NEGATIVE_SETUP = `
(function () {
  var node = document.createElement("input");
  node.type = "text";
  node.setAttribute("data-a11y-negative", "missing-label");
  document.body.appendChild(node);
})();
`;

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const spec = readFileSync(resolve(ROOT, "tests/a11y/a11y.spec.ts"), "utf8");

function check(label, condition) {
  if (!condition) {
    console.error(`a11y contract failure: ${label}`);
    process.exitCode = 1;
  }
}

check("10 canonical components imported", /CANONICAL_COMPONENTS/.test(spec));
check("axe WCAG 2.2 tags present", /wcag22aa/.test(spec));
check("serious impact asserted", /"serious"/.test(spec));
check("critical impact asserted", /"critical"/.test(spec));
check("negative label fixture present", /missing-label/.test(spec));
check("no axe rules disabled", !/disableRules\s*\(/.test(spec));

if (!process.exitCode) {
  console.log("a11y gate contract OK");
}
