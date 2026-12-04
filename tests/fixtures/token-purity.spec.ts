/**
 * Token purity fixtures
 *
 * This file is a fixture set used by `scripts/check-token-purity.mjs`.
 * The exported strings represent source snippets that the gate must detect
 * (negative fixtures) and snippets that must pass (positive fixtures).
 */

/** Negative: static import of react in token source. */
export const STATIC_REACT_IMPORT = `import React from "react";\nexport const t = React.createContext(null);`;

/** Negative: dynamic import of react in token source. */
export const DYNAMIC_REACT_IMPORT = `export const load = () => import("react");`;

/** Negative: CommonJS require of react in token source. */
export const REACT_REQUIRE = `const react = require("react");`;

/** Negative: raw hex colour in a CSS fixture. */
export const RAW_HEX_CSS = `:root { --mw-paper: #f3efe4; color: #0d0d0d; }`;

/** Negative: raw hex shorthand in a CSS fixture. */
export const RAW_HEX_SHORT_CSS = `.chip { color: #fff; background: #0a0a0a; }`;

/** Positive: token aliases only. */
export const TOKEN_ALIAS_CSS = `:root { --mw-paper: var(--mw-paper-cream); }`;

/** Positive: token source without react. */
export const CLEAN_TOKEN_SOURCE = `export const TOKENS = Object.freeze({ color: "var(--mw-primary)" });`;
