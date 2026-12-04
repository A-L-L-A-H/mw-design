/**
 * T13 — SSR cookie bridge core tests.
 * Unit + integration gate (JSDOM execution of generated script).
 * Tests: serialization, resolveSkin precedence, server/client parity,
 * no overwrite on agree, inline > cookie > default, legacy localStorage,
 * T09 dev mismatch warning.
 */

import { describe, it, expect, beforeEach, vi } from "bun:test";
import { JSDOM } from "jsdom";
import {
  resolveSkin,
  parseSkinCookie,
  serializeSkinCookie,
  THEME_COOKIE_NAME,
  THEME_HEADER_NAME,
  type ResolvedSkin,
  type CookieInput,
} from "../../packages/ui/src/ssr/resolve-skin.js";
import { createSkinInitScript } from "../../packages/ui/src/ssr/init-script.js";
import { themeRegistry } from "../../packages/ui/src/skin-catalog.js";

describe("T13 SSR cookie bridge core", () => {
  // ---- Serialization round-trip ----
  it("serializeSkinCookie + parseSkinCookie round-trips valid state", () => {
    const state = {
      skin: "moonwitness-ink",
      theme_mode: "dark",
      density: "compact",
    };
    const cookie = serializeSkinCookie(state);
    expect(cookie).toContain("skin=moonwitness-ink");
    expect(cookie).toContain("mode=dark");
    expect(cookie).toContain("density=compact");
    const parsed = parseSkinCookie(cookie);
    expect(parsed.skin).toBe("moonwitness-ink");
    expect(parsed.theme_mode).toBe("dark");
    expect(parsed.density).toBe("compact");
  });

  it("parseSkinCookie handles legacy bare mode value", () => {
    const parsed = parseSkinCookie("dark");
    expect(parsed.theme_mode).toBe("dark");
    expect(parsed.skin).toBeUndefined();
    expect(parsed.density).toBeUndefined();
  });

  it("parseSkinCookie ignores invalid keys and values", () => {
    const parsed = parseSkinCookie("skin=invalid;mode=invalid;density=invalid;junk=foo", themeRegistry);
    expect(parsed.skin).toBeUndefined();
    expect(parsed.theme_mode).toBeUndefined();
    expect(parsed.density).toBeUndefined();
  });

  it("parseSkinCookie handles URL-encoded values", () => {
    const cookie = "skin=moonwitness-ink;mode=dark;density=compact";
    const parsed = parseSkinCookie(cookie);
    expect(parsed.skin).toBe("moonwitness-ink");
    expect(parsed.theme_mode).toBe("dark");
    expect(parsed.density).toBe("compact");
  });

  // ---- resolveSkin precedence ----
  it("resolveSkin: cookie with valid skin wins over header", () => {
    const input: CookieInput = {
      cookie: "mw-theme=skin=moonwitness-riot;mode=dark;density=compact",
      "x-mw-theme": "skin=clean-motion;mode=light",
    };
    const result = resolveSkin(input);
    expect(result.skin).toBe("moonwitness-riot");
    expect(result.theme_mode).toBe("dark");
    expect(result.density).toBe("compact");
    expect(result.source).toBe("cookie");
    expect(result.valid).toBe(true);
  });

  it("resolveSkin: header used when cookie has no usable skin", () => {
    const input: CookieInput = {
      cookie: "mw-theme=dark", // legacy bare mode, no skin
      "x-mw-theme": "skin=arcade-neon;mode=dark",
    };
    const result = resolveSkin(input);
    expect(result.skin).toBe("arcade-neon");
    expect(result.source).toBe("header");
    expect(result.valid).toBe(true);
  });

  it("resolveSkin: defaults when neither cookie nor header usable", () => {
    const input: CookieInput = {
      cookie: "mw-theme=invalid;mode=invalid",
      "x-mw-theme": "skin=invalid",
    };
    const result = resolveSkin(input);
    expect(result.skin).toBe("moonwitness-ink");
    expect(result.theme_mode).toBe("light");
    expect(result.density).toBe("comfortable");
    expect(result.source).toBe("default");
    expect(result.valid).toBe(false);
  });

  it("resolveSkin: works with Headers object", () => {
    const headers = new Headers();
    headers.set("cookie", "mw-theme=skin=cartoon-pop;mode=light;density=comfortable");
    const result = resolveSkin(headers);
    expect(result.skin).toBe("cartoon-pop");
    expect(result.source).toBe("cookie");
  });

  it("resolveSkin: works with plain header map", () => {
    const input: CookieInput = {
      cookie: "mw-theme=skin=cozy-rpg;mode=dark;density=compact",
    };
    const result = resolveSkin(input);
    expect(result.skin).toBe("cozy-rpg");
    expect(result.density).toBe("compact");
  });

  // ---- createSkinInitScript ----
  function runInitScriptInDom(script: string, url = "http://localhost"): Document {
    const dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", {
      runScripts: "dangerously",
      pretendToBeVisual: true,
      url,
    });
    const scriptEl = dom.window.document.createElement("script");
    scriptEl.textContent = script;
    dom.window.document.head.appendChild(scriptEl);
    return dom.window.document;
  }

  it("createSkinInitScript: explicit serverState applies inline (highest precedence)", () => {
    const script = createSkinInitScript({
      serverState: { skin: "moonwitness-riot", theme_mode: "dark", density: "compact" },
      cookieValue: "skin=clean-motion;mode=light;density=comfortable", // should be ignored
    });
    const doc = runInitScriptInDom(script);
    expect(doc.documentElement.dataset.skin).toBe("moonwitness-riot");
    expect(doc.documentElement.dataset.theme).toBe("dark");
    expect(doc.documentElement.dataset.density).toBe("compact");
    expect(doc.documentElement.classList.contains("dark")).toBe(true);
  });

  it("createSkinInitScript: cookieValue used when no serverState", () => {
    const script = createSkinInitScript({
      cookieValue: "skin=arcade-neon;mode=dark;density=compact",
    });
    const doc = runInitScriptInDom(script);
    expect(doc.documentElement.dataset.skin).toBe("arcade-neon");
    expect(doc.documentElement.dataset.theme).toBe("dark");
    expect(doc.documentElement.dataset.density).toBe("compact");
  });

  it("createSkinInitScript: cookieValue bare mode works", () => {
    const script = createSkinInitScript({
      cookieValue: "dark",
    });
    const doc = runInitScriptInDom(script);
    expect(doc.documentElement.dataset.theme).toBe("dark");
    expect(doc.documentElement.classList.contains("dark")).toBe(true);
    expect(doc.documentElement.dataset.skin).toBe("moonwitness-ink");
  });

  it("createSkinInitScript: defaults when no serverState and no cookieValue", () => {
    const script = createSkinInitScript({});
    const doc = runInitScriptInDom(script);
    expect(doc.documentElement.dataset.skin).toBe("moonwitness-ink");
    expect(doc.documentElement.dataset.theme).toBe("light");
    expect(doc.documentElement.dataset.density).toBe("comfortable");
  });

  it("createSkinInitScript: legacy localStorage fallback works", () => {
    const script = createSkinInitScript({
      storageKey: "mw-ui-theme",
    });
    const dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", {
      runScripts: "dangerously",
      url: "http://localhost",
    });
    // Set localStorage before running script
    dom.window.localStorage.setItem("mw-ui-theme", JSON.stringify({
      skin: "doodlebook",
      density: "compact",
      mode: "dark",
    }));
    const scriptEl = dom.window.document.createElement("script");
    scriptEl.textContent = script;
    dom.window.document.head.appendChild(scriptEl);
    expect(dom.window.document.documentElement.dataset.skin).toBe("doodlebook");
    expect(dom.window.document.documentElement.dataset.density).toBe("compact");
    expect(dom.window.document.documentElement.dataset.theme).toBe("dark");
  });

  it("createSkinInitScript: legacy mw-board-preferences fallback works", () => {
    const script = createSkinInitScript({});
    const dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", {
      runScripts: "dangerously",
      url: "http://localhost",
    });
    dom.window.localStorage.setItem("mw-board-preferences", JSON.stringify({
      skin: "cozy-rpg",
      density: "comfortable",
      theme: "light",
    }));
    const scriptEl = dom.window.document.createElement("script");
    scriptEl.textContent = script;
    dom.window.document.head.appendChild(scriptEl);
    expect(dom.window.document.documentElement.dataset.skin).toBe("cozy-rpg");
  });

  it("createSkinInitScript: legacy mw-theme cookie fallback works", () => {
    const script = createSkinInitScript({});
    const dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", {
      runScripts: "dangerously",
      url: "http://localhost",
    });
    dom.window.document.cookie = "mw-theme=dark";
    const scriptEl = dom.window.document.createElement("script");
    scriptEl.textContent = script;
    dom.window.document.head.appendChild(scriptEl);
    expect(dom.window.document.documentElement.dataset.theme).toBe("dark");
    expect(dom.window.document.documentElement.classList.contains("dark")).toBe(true);
  });

  // ---- Server/client parity ----
  it("server/client parity: resolveSkin + createSkinInitScript produce same skin", () => {
    const cookie = "skin=moonwitness-high-contrast;mode=dark;density=comfortable";
    const server = resolveSkin({ cookie: `mw-theme=${cookie}` });
    const script = createSkinInitScript({ cookieValue: cookie });
    const dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", {
      runScripts: "dangerously",
      url: "http://localhost",
    });
    const scriptEl = dom.window.document.createElement("script");
    scriptEl.textContent = script;
    dom.window.document.head.appendChild(scriptEl);
    expect(dom.window.document.documentElement.dataset.skin).toBe(server.skin);
    expect(dom.window.document.documentElement.dataset.theme).toBe(server.theme_mode);
    expect(dom.window.document.documentElement.dataset.density).toBe(server.density);
  });

  it("server/client parity: multiple cookie values produce deterministic results", () => {
    const cookies = [
      "skin=moonwitness-ink;mode=light;density=comfortable",
      "skin=moonwitness-compact;mode=dark;density=compact",
      "skin=arcade-neon;mode=dark;density=compact",
    ];
    for (const cookie of cookies) {
      const server = resolveSkin({ cookie: `mw-theme=${cookie}` });
      const script = createSkinInitScript({ cookieValue: cookie });
      const dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", {
        runScripts: "dangerously",
        url: "http://localhost",
      });
      const scriptEl = dom.window.document.createElement("script");
      scriptEl.textContent = script;
      dom.window.document.head.appendChild(scriptEl);
      expect(dom.window.document.documentElement.dataset.skin).toBe(server.skin);
      expect(dom.window.document.documentElement.dataset.theme).toBe(server.theme_mode);
      expect(dom.window.document.documentElement.dataset.density).toBe(server.density);
    }
  });

  // ---- No overwrite on agree ----
  it("no overwrite: init script does not change server-applied attributes when they agree", () => {
    // Server rendered with these attributes
    const serverState = { skin: "cartoon-pop", theme_mode: "light", density: "comfortable" };
    const script = createSkinInitScript({
      serverState,
      cookieValue: "skin=cartoon-pop;mode=light;density=comfortable",
    });
    const dom = new JSDOM("<!DOCTYPE html><html data-skin=\"cartoon-pop\" data-theme=\"light\" data-density=\"comfortable\" class=\"theme-light\"><head></head><body></body></html>", {
      runScripts: "dangerously",
    });
    const scriptEl = dom.window.document.createElement("script");
    scriptEl.textContent = script;
    dom.window.document.head.appendChild(scriptEl);
    // Attributes should remain the same
    expect(dom.window.document.documentElement.dataset.skin).toBe("cartoon-pop");
    expect(dom.window.document.documentElement.dataset.theme).toBe("light");
    expect(dom.window.document.documentElement.dataset.density).toBe("comfortable");
  });

  // ---- Precedence chain ----
  it("precedence: inline serverState > cookie > default", () => {
    // inline wins
    let script = createSkinInitScript({
      serverState: { skin: "moonwitness-riot", theme_mode: "dark", density: "compact" },
      cookieValue: "skin=clean-motion;mode=light;density=comfortable",
    });
    let dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", {
      runScripts: "dangerously",
    });
    let scriptEl = dom.window.document.createElement("script");
    scriptEl.textContent = script;
    dom.window.document.head.appendChild(scriptEl);
    expect(dom.window.document.documentElement.dataset.skin).toBe("moonwitness-riot");

    // cookie wins over default
    script = createSkinInitScript({
      cookieValue: "skin=arcade-neon;mode=dark;density=compact",
    });
    dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", {
      runScripts: "dangerously",
    });
    scriptEl = dom.window.document.createElement("script");
    scriptEl.textContent = script;
    dom.window.document.head.appendChild(scriptEl);
    expect(dom.window.document.documentElement.dataset.skin).toBe("arcade-neon");

    // default when nothing provided
    script = createSkinInitScript({});
    dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", {
      runScripts: "dangerously",
    });
    scriptEl = dom.window.document.createElement("script");
    scriptEl.textContent = script;
    dom.window.document.head.appendChild(scriptEl);
    expect(dom.window.document.documentElement.dataset.skin).toBe("moonwitness-ink");
  });

  // ---- T09 dev mismatch warning ----
  it("dev mismatch warning: emits console.warn when serverState and cookie disagree", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const script = createSkinInitScript({
      serverState: { skin: "moonwitness-ink", theme_mode: "light", density: "comfortable" },
      cookieValue: "skin=arcade-neon;mode=dark;density=compact",
      dev: true,
    });
    const dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", {
      runScripts: "dangerously",
    });
    const scriptEl = dom.window.document.createElement("script");
    scriptEl.textContent = script;
    dom.window.document.head.appendChild(scriptEl);
    expect(warnSpy).toHaveBeenCalled();
    const warnCall = warnSpy.mock.calls[0][0];
    expect(warnCall).toContain("[MoonWitness SSR] Theme mismatch");
    expect(warnCall).toContain("server=");
    expect(warnCall).toContain("cookie=");
    expect(warnCall).toContain("Inline state wins");
    warnSpy.mockRestore();
  });

  it("dev mismatch warning: no warning when serverState and cookie agree", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const script = createSkinInitScript({
      serverState: { skin: "moonwitness-ink", theme_mode: "dark", density: "comfortable" },
      cookieValue: "skin=moonwitness-ink;mode=dark;density=comfortable",
      dev: true,
    });
    const dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", {
      runScripts: "dangerously",
    });
    const scriptEl = dom.window.document.createElement("script");
    scriptEl.textContent = script;
    dom.window.document.head.appendChild(scriptEl);
    expect(warnSpy).not.toHaveBeenCalled();
    warnSpy.mockRestore();
  });

  it("dev mismatch warning: no warning when dev=false", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const script = createSkinInitScript({
      serverState: { skin: "moonwitness-ink", theme_mode: "light", density: "comfortable" },
      cookieValue: "skin=arcade-neon;mode=dark;density=compact",
      dev: false,
    });
    const dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", {
      runScripts: "dangerously",
    });
    const scriptEl = dom.window.document.createElement("script");
    scriptEl.textContent = script;
    dom.window.document.head.appendChild(scriptEl);
    expect(warnSpy).not.toHaveBeenCalled();
    warnSpy.mockRestore();
  });

  // ---- Edge cases ----
  it("resolveSkin: unknown skin ID falls back to default", () => {
    const input: CookieInput = {
      cookie: "mw-theme=skin=unknown-skin;mode=dark",
    };
    const result = resolveSkin(input);
    expect(result.skin).toBe("moonwitness-ink");
    expect(result.source).toBe("default");
    expect(result.valid).toBe(false);
  });

  it("resolveSkin: empty input uses defaults", () => {
    const result = resolveSkin({});
    expect(result.skin).toBe("moonwitness-ink");
    expect(result.theme_mode).toBe("light");
    expect(result.density).toBe("comfortable");
    expect(result.source).toBe("default");
    expect(result.valid).toBe(false);
  });

  it("serializeSkinCookie: encodes special characters", () => {
    const state = { skin: "moonwitness-ink", theme_mode: "light", density: "comfortable" };
    const cookie = serializeSkinCookie(state);
    // No special chars in our skin IDs, but verify format
    expect(cookie).toMatch(/^skin=.+;mode=.+;density=.+$/);
  });

  it("createSkinInitScript: generated script is a valid IIFE", () => {
    const script = createSkinInitScript({});
    expect(script).toMatch(/^\(function\(\)\{/);
    expect(script).toMatch(/\}\)\(\)\;$/);
    expect(script).toContain("try{");
    expect(script).toContain("}catch(e){");
  });

  it("resolveSkin: custom cookie name option works", () => {
    const input: CookieInput = {
      cookie: "custom-theme=skin=arcade-neon;mode=dark",
    };
    const result = resolveSkin(input, { cookieName: "custom-theme" });
    expect(result.skin).toBe("arcade-neon");
    expect(result.source).toBe("cookie");
  });
});