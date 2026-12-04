/**
 * Visual Regression Sampling Matrix (UG-007)
 *
 * Deterministic fixture server and 10 x 9 component/skin matrix.
 * Usage: node scripts/visual-matrix.mjs --serve
 */

import { createServer } from "node:http";
import { themeRegistry } from "../packages/ui/dist/skin-catalog.js";

const NAMES = ["button", "card", "input", "select", "checkbox", "switch", "dialog", "tabs", "table", "toast"];

export const CANONICAL_COMPONENTS = Object.freeze(
  NAMES.map((id) => ({ id, name: id.charAt(0).toUpperCase() + id.slice(1) }))
);

export const VIEWPORTS = Object.freeze([{ name: "desktop", width: 1280, height: 720 }]);

export function getBuiltinSkinIds() {
  return themeRegistry.list().map((s) => s.id);
}

export function generateTestMatrix() {
  const rows = [];
  for (const c of CANONICAL_COMPONENTS) {
    for (const s of themeRegistry.list()) {
      for (const mode of s.supportedModes) {
        for (const v of VIEWPORTS) {
          rows.push({ componentId: c.id, componentName: c.name, skinId: s.id, skinLabel: s.label, mode, density: s.defaultDensity, viewportName: v.name, viewportWidth: v.width, viewportHeight: v.height });
        }
      }
    }
  }
  return rows;
}

export function generateReducedMatrix() {
  const rows = [];
  for (const c of CANONICAL_COMPONENTS) {
    for (const s of themeRegistry.list()) {
      const v = VIEWPORTS[0];
      rows.push({ componentId: c.id, componentName: c.name, skinId: s.id, skinLabel: s.label, mode: s.defaultMode, density: s.defaultDensity, viewportName: v.name, viewportWidth: v.width, viewportHeight: v.height });
    }
  }
  return rows;
}

export function getSnapshotPath(t) {
  return `tests/visual/snapshots/${t.componentId}/${t.skinId}-${t.mode}-${t.density}-${t.viewportName}.png`;
}

function fixtureBody(id) {
  const bodies = {
    button: '<button class="btn">Primary action</button> <button class="btn" disabled>Disabled</button>',
    card: '<div class="card"><strong>Field note</strong><p>Deterministic sample content.</p></div>',
    input: '<div class="input">Work email</div><div class="input input--error">Invalid entry</div>',
    select: '<div class="input">Unassigned</div>',
    checkbox: '<span class="check"><span class="box"></span>Unchecked</span><span class="check"><span class="box box--on"></span>Checked</span>',
    switch: '<span class="sw"><i></i></span> <span class="sw sw--on"><i></i></span>',
    dialog: '<div class="dialog" role="dialog" aria-label="Confirm"><strong>Confirm workspace change</strong><p>Review before continuing.</p></div>',
    tabs: '<div class="tabs"><span class="tab" aria-selected="true">Overview</span><span class="tab" aria-selected="false">Activity</span></div>',
    table: '<table><thead><tr><th>Item</th><th>Status</th></tr></thead><tbody><tr><td>Alpha</td><td>Ready</td></tr><tr><td>Beta</td><td>Draft</td></tr></tbody></table>',
    toast: '<div class="toast">Settings saved</div>',
  };
  return bodies[id] || "";
}

function fixtureHtml() {
  const skinRules = themeRegistry.list().map((s) => `html[data-skin="${s.id}"]{--bg:${s.swatch.background};--surface:${s.swatch.surface};--fg:${s.swatch.foreground};--accent:${s.swatch.accent}}`).join("\n");
  const sections = CANONICAL_COMPONENTS.map((c) => `<section class="viz-component" data-component="${c.id}"><div class="viz-kind">${c.name}</div><div class="viz-body">${fixtureBody(c.id)}</div></section>`).join("\n");
  return `<!doctype html><html lang="en" data-skin="moonwitness-ink" data-theme="light" data-density="comfortable"><head><meta charset="utf-8"><title>Visual Fixture</title><script>
(function(){var q=new URLSearchParams(location.search);var h=document.documentElement;var s=q.get("skin");var m=q.get("mode");var d=q.get("density");if(s)h.dataset.skin=s;if(m)h.dataset.theme=m;if(d)h.dataset.density=d;h.classList.toggle("dark",m==="dark");h.classList.toggle("high-contrast",m==="high-contrast");})();
</script><style>
*{box-sizing:border-box}html,body{margin:0;padding:0}body{background:var(--bg,#f3efe4);color:var(--fg,#0d0d0d);font:14px/1.5 Arial,sans-serif;padding:16px}
${skinRules}
html[data-theme="dark"]{--bg:#0b0b0d;--fg:#f5f5f5;--surface:#17171b}html[data-theme="high-contrast"]{--bg:#000;--fg:#fff;--surface:#000;--accent:#ffe600}html[data-density="compact"] body{padding:8px;font-size:12px}
.viz-grid{display:grid;grid-template-columns:repeat(2,minmax(0,420px));gap:12px;max-width:900px}.viz-component{border:2px solid var(--fg);background:var(--surface);padding:12px}.viz-kind{font-weight:700;text-transform:uppercase;margin-bottom:8px;color:var(--accent)}.viz-body{min-height:44px}
.btn{padding:8px 16px;border:2px solid var(--fg);background:var(--accent);color:#000;font-weight:700}.card{padding:12px;border:1px solid var(--fg)}.input{padding:8px;border:2px solid var(--fg);background:var(--surface)}.input--error{border-color:#d00}
.check{display:inline-flex;align-items:center;gap:8px;margin-right:12px}.box{width:16px;height:16px;border:2px solid var(--fg);display:inline-block}.box--on{background:var(--accent)}
.sw{width:40px;height:20px;border:2px solid var(--fg);border-radius:10px;display:inline-block;position:relative}.sw i{position:absolute;top:1px;left:1px;width:14px;height:14px;border-radius:50%;background:var(--fg)}.sw--on i{left:21px;background:var(--accent)}
.dialog{padding:12px;border:3px solid var(--fg);max-width:320px}.tabs{display:flex;gap:4px}.tab{padding:6px 12px;border:1px solid var(--fg)}.tab[aria-selected=true]{background:var(--accent);color:#000;font-weight:700}
table{width:100%;border-collapse:collapse}th,td{border:1px solid var(--fg);padding:6px;text-align:left}.toast{padding:10px 14px;border-left:6px solid var(--accent);background:var(--surface)}
</style></head><body><main class="viz-grid">${sections}</main></body></html>`;
}

export function startFixtureServer(port = 4199) {
  const html = fixtureHtml();
  const server = createServer((_req, res) => {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(html);
  });
  server.listen(port, "127.0.0.1");
  return server;
}

if (process.argv.includes("--serve")) {
  startFixtureServer(Number(process.env.VISUAL_FIXTURE_PORT ?? 4199));
}

export default { CANONICAL_COMPONENTS, VIEWPORTS, getBuiltinSkinIds, generateTestMatrix, generateReducedMatrix, getSnapshotPath };
