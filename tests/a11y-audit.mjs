/**
 * Custom WCAG 2.2 AA audit runner for mw-web (3000) and mw-mylove (4460).
 *
 * Methodology: Playwright Chromium + DOM/ARIA extraction + computed-style
 * contrast calculation (effective background resolved by walking the element
 * ancestry and compositing alpha layers) + Tab keyboard walk.
 *
 * Outputs: audit.json + visual-audit-report.md + screenshots in artifact dir.
 */
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const ARTIFACT_DIR =
  process.env.AGY_ARTIFACT_DIR ||
  "C:/Users/bjo16/.gemini/antigravity/brain/f0979728-7d18-42f3-b2d3-f063aa64f076";
const SCREEN_DIR = join(ARTIFACT_DIR, "screenshots");
mkdirSync(ARTIFACT_DIR, { recursive: true });
mkdirSync(SCREEN_DIR, { recursive: true });

const ROUTES = [
  { name: "mw-mylove /", url: "http://localhost:4460/", port: 4460 },
  { name: "mw-mylove /about", url: "http://localhost:4460/about", port: 4460 },
  { name: "mw-web /id/", url: "http://localhost:3000/id/", port: 3000 },
  { name: "mw-web /en/concepts", url: "http://localhost:3000/en/concepts", port: 3000 },
  { name: "mw-web /en/auth/login", url: "http://localhost:3000/en/auth/login", port: 3000 },
];

// All DOM work below runs inside the browser page context.

const CONTRAST_SCRIPT = () => {
  function parseCssColor(css) {
    if (!css) return null;
    const s = css.trim();
    if (s === "transparent" || s === "rgba(0, 0, 0, 0)") return null;
    const m = s.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/);
    if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] !== undefined ? +m[4] : 1 };
    const m2 = s.match(/#([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})/);
    if (m2) return { r: parseInt(m2[1],16), g: parseInt(m2[2],16), b: parseInt(m2[3],16), a: 1 };
    const m3 = s.match(/#([0-9a-fA-F])([0-9a-fA-F])([0-9a-fA-F])/);
    if (m3) return { r: parseInt(m3[1]+m3[1],16), g: parseInt(m3[2]+m3[2],16), b: parseInt(m3[3]+m3[3],16), a: 1 };
    const named = {
      black:{r:0,g:0,b:0,a:1}, white:{r:255,g:255,b:255,a:1}, grey:{r:128,g:128,b:128,a:1},
      gray:{r:128,g:128,b:128,a:1}, red:{r:255,g:0,b:0,a:1}, green:{r:0,g:128,b:0,a:1},
      blue:{r:0,g:0,b:255,a:1},
    };
    return named[s.toLowerCase()] ?? null;
  }
  function blendOver(front, back) {
    const a = front.a;
    return { r: front.r*a + back.r*(1-a), g: front.g*a + back.g*(1-a), b: front.b*a + back.b*(1-a), a: 1 };
  }
  function relLum(c) {
    const s = (v)=>{ v/=255; return v<=0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); };
    return 0.2126*s(c.r) + 0.7152*s(c.g) + 0.0722*s(c.b);
  }
  function contrast(fg, bg) {
    const L1 = relLum(fg), L2 = relLum(bg);
    const lo=Math.min(L1,L2), hi=Math.max(L1,L2);
    return (hi+0.05)/(lo+0.05);
  }
  // Walk up the element tree compositing backgrounds until opaque or body.
  function effectiveBackground(el) {
    let cur = el;
    let result = { r:255, g:255, b:255, a:1 };
    for (let i=0; i<20 && cur; i++) {
      const st = getComputedStyle(cur);
      const bg = parseCssColor(st.backgroundColor);
      const opacity = parseFloat(st.opacity);
      const bgImage = st.backgroundImage || "";
      const hasImage = bgImage && bgImage !== "none" && !bgImage.includes("gradient");
      if (bg) {
        const layer = { r:bg.r, g:bg.g, b:bg.b, a: bg.a * opacity };
        result = blendOver(layer, result);
        if (result.a >= 0.995) return result;
      }
      if (cur.tagName === "BODY") break;
      cur = cur.parentElement;
    }
    return result;
  }
  const failures = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const text = node.textContent.trim();
    if (!text) continue;
    const el = node.parentElement;
    if (!el) continue;
    const st = getComputedStyle(el);
    if (st.visibility === "hidden" || st.display === "none") continue;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    const fg = parseCssColor(st.color);
    if (!fg) continue;
    const bg = effectiveBackground(el);
    const compFg = fg.a < 1 ? blendOver(fg, bg) : fg;
    const ratio = contrast(compFg, bg);
    if (ratio < 4.5) {
      failures.push({ ratio: Math.round(ratio*100)/100, text: text.slice(0,70),
        fg: st.color, bg: `rgba(${bg.r},${bg.g},${bg.b},1)` });
    }
  }
  return { failCount: failures.length, failDetails: failures.slice(0,40) };
};

async function auditRoute(context, route) {
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error" || msg.type() === "warning") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (e) => pageErrors.push(e.message));

  let statusCode = null;
  page.on("response", (res) => {
    if (res.request().isNavigationRequest() && statusCode === null) {
      statusCode = res.status();
    }
  });

  const navResponse = await page.goto(route.url, { waitUntil: "networkidle", timeout: 30000 });
  if (navResponse) {
    statusCode = navResponse.status();
  }

  const skipLinkCount = await page.locator("a[href^='#']").count();
  let skipLinkText = "";
  if (skipLinkCount > 0) skipLinkText = (await page.locator("a[href^='#']").first().textContent()).trim();

  const landmarks = {
    header: await page.locator("header,[role=banner]").count(),
    nav: await page.locator("nav,[role=navigation]").count(),
    main: await page.locator("main,[role=main]").count(),
    footer: await page.locator("footer,[role=contentinfo]").count(),
  };
  const h1Count = await page.locator("h1").count();

  const focusableCount = await page.evaluate(() => {
    const sel = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"]), [role="link"], [role="button"], [role="checkbox"], [role="radio"], [role="switch"], [role="slider"], [role="tab"]';
    return document.querySelectorAll(sel).length;
  });

  const inputsWithoutName = await page.evaluate(() => {
    const inputs = Array.from(document.querySelectorAll("input, select, textarea"));
    const out = [];
    for (const el of inputs) {
      const ariaLabel = el.getAttribute("aria-label");
      const ariaLabelled = el.getAttribute("aria-labelledby");
      const id = el.getAttribute("id");
      let labeledByLabel = false;
      if (id) {
        try { if (document.querySelector(`label[for="${CSS.escape(id)}"]`)) labeledByLabel = true; } catch(e) {}
      }
      const wrapped = el.closest("label") !== null;
      const title = el.getAttribute("title");
      const hasName = ariaLabel || ariaLabelled || labeledByLabel || wrapped || title;
      if (!hasName) {
        out.push({ tag: el.tagName, type: el.getAttribute("type"), id, name: el.getAttribute("name"), placeholder: el.getAttribute("placeholder") });
      }
    }
    return out;
  });

  const contrast = await page.evaluate(CONTRAST_SCRIPT);

  const navLinkSizes = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll("nav a, [role=navigation] a, nav [role=link]"));
    const small = [];
    for (const a of links) {
      const r = a.getBoundingClientRect();
      if (r.width < 24 || r.height < 24) small.push({ text: a.textContent.trim().slice(0,40), href: a.getAttribute("href"), w: Math.round(r.width), h: Math.round(r.height) });
    }
    return { total: links.length, small };
  });

  let tabWalkOk = true, tabNotes = "";
  try {
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    tabNotes = await page.evaluate(() => document.activeElement ? document.activeElement.tagName : "body");
  } catch (e) { tabWalkOk = false; tabNotes = String(e); }

  await page.screenshot({ path: join(SCREEN_DIR, `${route.name.replace(/\W/g,"_")}.png`), fullPage: true });

  const result = {
    route: route.name, url: route.url, port: route.port, statusCode,
    contrastFailCount: contrast.failCount,
    focusableCount, consoleErrors, pageErrors,
    inputsWithoutLabel: inputsWithoutName,
    skipLink: { present: skipLinkCount > 0, text: skipLinkText },
    landmarks, h1Count, navLinks: navLinkSizes,
    contrastFailures: contrast.failDetails,
    tabWalk: { ok: tabWalkOk, notes: tabNotes },
  };
  await page.close();
  return result;
}

async function main() {
  const browser = await chromium.launch({
    channel: "chromium",
    executablePath: "Z:/ms-playwright/chromium-1255/chrome-win64/chrome.exe",
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });

  const results = [];
  for (const route of ROUTES) {
    process.stdout.write(`[audit] ${route.name} ... `);
    try {
      const r = await auditRoute(context, route);
      results.push(r);
      process.stdout.write(`done (contrastFailCount=${r.contrastFailCount}, status=${r.statusCode})\n`);
    } catch (e) {
      results.push({ route: route.name, url: route.url, port: route.port, error: String(e) });
      process.stdout.write(`ERROR: ${e.message}\n`);
    }
  }
  await context.close();
  await browser.close();

  const allPass =
    results.every((r) => !r.error && r.contrastFailCount === 0) &&
    results.every((r) => r.skipLink && r.skipLink.present) &&
    results.every((r) => r.landmarks.header>0 && r.landmarks.nav>0 && r.landmarks.main>0 && r.landmarks.footer>0) &&
    ((results.find((r)=>r.route==="mw-web /en/concepts")||{}).h1Count || 0) > 0 &&
    (results.find((r)=>r.route==="mw-web /en/auth/login")||{}).inputsWithoutLabel.length === 0 &&
    results.every((r) => r.navLinks.small.length === 0);

  const report = {
    generatedAt: new Date().toISOString(),
    criterion: {
      contrastFailCountMustBeZero: true,
      minContrastRatio: 4.5,
      interactiveWithoutNameMustBeEmptyOnLogin: true,
      landmarks: ["header","nav","main","footer"],
      h1OnConcepts: true,
      skipLink: true,
      navLinkTargetSizeMinPx: 24,
    },
    results,
    verdict: allPass ? "PASS" : "BLOCKED",
  };
  writeFileSync(join(ARTIFACT_DIR, "audit.json"), JSON.stringify(report, null, 2));

  let md = "# Visual Accessibility Audit Report — WCAG 2.2 AA\n\n";
  md += `Generated: ${report.generatedAt}\n\n`;
  md += `## Verdict: **${report.verdict}**\n\n`;
  md += "## Per-route results\n\n";
  md += "| Route | URL | Status | contrastFailCount | Focusable | Console errors | Page errors | Inputs w/o label | Skip link | h1 | Landmarks (h/n/m/f) | Nav links <24px | Tab walk |\n";
  md += "|---|---|---:|---:|---:|---:|---:|---:|---|---:|---|---:|---|\n";
  for (const r of results) {
    if (r.error) {
      md += `| ${r.route} | ${r.url} | ERROR | — | — | — | — | — | — | — | — | — | ${r.error} |\n`;
      continue;
    }
    md += `| ${r.route} | ${r.url} | ${r.statusCode} | ${r.contrastFailCount} | ${r.focusableCount} | ${r.consoleErrors.length} | ${r.pageErrors.length} | ${r.inputsWithoutLabel.length} | ${r.skipLink.present?"yes":"no"} | ${r.h1Count} | ${r.landmarks.header}/${r.landmarks.nav}/${r.landmarks.main}/${r.landmarks.footer} | ${r.navLinks.small.length} | ${r.tabWalk.ok?"ok":"fail"} |\n`;
  }
  md += "\n## Remaining failures\n\n";
  let anyFail=false;
  for (const r of results) {
    if (r.error){ md += `- ${r.route}: ${r.error}\n`; anyFail=true; continue; }
    if (r.contrastFailCount>0){
      anyFail=true; md += `- ${r.route}: contrastFailCount=${r.contrastFailCount}\n`;
      for (const f of r.contrastFailures) md += `  - ratio ${f.ratio}:1 fg="${f.fg}" bg="${f.bg}" text="${f.text}"\n`;
    }
    if (r.navLinks.small.length>0){ anyFail=true; md += `- ${r.route}: ${r.navLinks.small.length} nav link(s) <24px: ${JSON.stringify(r.navLinks.small)}\n`; }
    if (r.inputsWithoutLabel.length>0){ anyFail=true; md += `- ${r.route}: inputs without accessible name: ${JSON.stringify(r.inputsWithoutLabel)}\n`; }
    if (!r.skipLink.present){ anyFail=true; md += `- ${r.route}: skip link missing\n`; }
    if (r.route==="mw-web /en/concepts" && r.h1Count===0){ anyFail=true; md += `- ${r.route}: h1 missing\n`; }
  }
  if (!anyFail) md += "None — all criteria passed.\n";
  md += "\n## Screenshots\n\n";
  for (const r of results) {
    if (r.error) continue;
    const safe = r.route.replace(/\W/g,"_");
    md += `- [${r.route}](./screenshots/${safe}.png)\n`;
  }
  writeFileSync(join(ARTIFACT_DIR, "visual-audit-report.md"), md);
  process.stdout.write(`\n[audit] VERDICT: ${report.verdict}\n`);
  process.stdout.write(`[audit] report -> ${join(ARTIFACT_DIR,"visual-audit-report.md")}\n`);
  process.stdout.write(`[audit] json -> ${join(ARTIFACT_DIR,"audit.json")}\n`);
}

main().catch((e)=>{ console.error("FATAL", e); process.exit(1); });
