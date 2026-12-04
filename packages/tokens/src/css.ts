/**
 * CSS-first export entry point for MoonWitness design tokens.
 *
 * This module provides pure CSS token exports without any React runtime dependency.
 * Consumers can import CSS variables, W3C JSON, Tailwind preset, or raw token data
 * directly from this entry point.
 *
 * @module @moonwitness/design-tokens/css
 */

// Re-export all token exporters (pure JS, no React)
export {
  BUILTIN_SKINS,
  BUILTIN_SKIN_TOKENS,
  CORE_DESIGN_TOKENS,
  DEFAULT_SKIN_ID,
  exportDesignTokenBundle,
  exportSkinTokensToW3cJson,
  exportSkinsToCssVariables,
  exportTailwindThemeExtend,
  exportTokensToCssVariables,
  exportTokensToW3cJson,
  getCssVariableRef,
  hasExternalCdnFontImport,
  parseTokensFromCss,
  verifyTokenParity,
  type BuiltinSkinId,
  type ColorMode,
  type DesignTokenBundle,
  type DesignTokenEntry,
  type SkinDensity,
  type SkinId,
  type SkinMetadata,
  type SkinModeTokens,
  type SkinSwatchPreview,
  type TokenCategory,
  type TokenParityReport,
  type W3cDesignTokenNode,
} from "./generated/token-exporter.js";

export { RIOT_PALETTE, type RiotPalette } from "./riot-palette.js";

/**
 * Pre-built CSS custom property declarations for all core tokens.
 * Ready to inject into a stylesheet or use with PostCSS/Vite/Next.js.
 */
export const CORE_TOKENS_CSS = `:root {
  --mw-paper-cream: #f3efe4;
  --mw-ink-black: #0d0d0d;
  --mw-ink-panel: #17171a;
  --mw-paper: #f3efe4;
  --mw-paper-raised: #fffdf6;
  --mw-ink: #0d0d0d;
  --mw-ink-soft: #3a3a36;
  --mw-ink-faint: #59574e;
  --mw-color-ink-muted: #59574e;
  --mw-signal-blue: #00b8f0;
  --mw-cyan: #00b8f0;
  --mw-night: #0d0d0d;
  --mw-night-soft: #121216;
  --mw-night-raised: #17171a;
  --mw-night-blue: #092c49;
  --mw-night-magenta: #421027;
  --mw-night-outline: color-mix(in srgb, #f3efe4 22%, transparent);
  --mw-paper-highlight: #e3dfd4;
  --mw-paper-muted: #cbc7bd;
  --mw-moon: #b6cad7;
  --mw-yellow: #ffe031;
  --mw-magenta: #ff2e88;
  --mw-violet: #c084fc;
  --mw-yellow-readable: #705900;
  --mw-magenta-readable: #b20f55;
  --mw-cyan-readable: #00749a;
  --mw-violet-readable: #6d28d9;
  --mw-on-accent: #0d0d0d;
  --mw-on-magenta: #0d0d0d;
  --mw-on-violet: #0d0d0d;
  --mw-halftone-dot: color-mix(in srgb, #0d0d0d 13%, transparent);
  --mw-highlight: #ffffff;
  --mw-background: #f3efe4;
  --mw-foreground: #0d0d0d;
  --mw-surface: #fffdf6;
  --mw-surface-foreground: #0d0d0d;
  --mw-surface-muted: #e7e2d4;
  --mw-surface-elevated: #fffdf6;
  --mw-popover: #fffdf6;
  --mw-popover-foreground: #0d0d0d;
  --mw-primary: #ffe031;
  --mw-primary-foreground: #0d0d0d;
  --mw-secondary: #f3efe4;
  --mw-secondary-foreground: #0d0d0d;
  --mw-muted: #e7e2d4;
  --mw-muted-foreground: #3a3a36;
  --mw-accent: #ffe031;
  --mw-accent-foreground: #0d0d0d;
  --mw-interactive-accent: #ff2e88;
  --mw-error: #b42318;
  --mw-on-error: #fffdf6;
  --mw-destructive: #b42318;
  --mw-destructive-foreground: #fffdf6;
  --mw-border: #0d0d0d;
  --mw-border-strong: #0d0d0d;
  --mw-border-subtle: color-mix(in srgb, #0d0d0d 35%, #f3efe4);
  --mw-input: #0d0d0d;
  --mw-focus: #0d0d0d;
  --mw-backdrop: color-mix(in srgb, #0d0d0d 50%, transparent);
  --mw-success: #166534;
  --mw-on-success: #fffdf6;
  --mw-warning: #facc15;
  --mw-on-warning: #0d0d0d;
  --mw-warning-readable: #705900;
  --mw-success-readable: #166534;
  --mw-info: #175cd3;
  --mw-on-info: #fffdf6;
  --mw-error-readable: #b42318;
  --mw-font-size-base: 1rem;
  --mw-chart-1: #476a2a;
  --mw-chart-2: #ff2e88;
  --mw-chart-3: #176b87;
  --mw-chart-4: #936a22;
  --mw-chart-5: #76519b;
  --mw-font-display: "Anton", "MoonWitness Grunge", Impact, "Arial Narrow", sans-serif;
  --mw-font-grunge: "MoonWitness Grunge", "Road Rage", Impact, "Arial Narrow", sans-serif;
  --mw-font-condensed: "MoonWitness Grunge", "Road Rage", Impact, "Arial Narrow", sans-serif;
  --mw-font-brush: "Road Rage", "MoonWitness Grunge", Impact, "Arial Narrow", sans-serif;
  --mw-font-sans: "Space Grotesk", ui-sans-serif, system-ui, sans-serif;
  --mw-font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
  --mw-font-size-2xs: 0.75rem;
  --mw-font-size-xs: 0.75rem;
  --mw-font-size-sm: 0.875rem;
  --mw-font-size-md: 1rem;
  --mw-font-size-lg: 1.125rem;
  --mw-font-size-xl: 1.25rem;
  --mw-font-size-2xl: 1.5rem;
  --mw-line-height-tight: 1.2;
  --mw-line-height-normal: 1.5;
  --mw-avatar-size: 2.5rem;
  --mw-space-1: 0.25rem;
  --mw-space-2: 0.5rem;
  --mw-space-3: 0.75rem;
  --mw-space-4: 1rem;
  --mw-space-5: 1.25rem;
  --mw-space-6: 1.5rem;
  --mw-space-8: 2rem;
  --mw-panel-gap-compact: 0.375rem;
  --mw-panel-gap-comfortable: 0.75rem;
  --mw-panel-padding-compact: 0.625rem;
  --mw-panel-padding-comfortable: 1rem;
  --mw-frame-width: 2px;
  --mw-torn-safe-inset: 0.75rem;
  --mw-decorative-rotation: 1.5deg;
  --mw-radius-xs: 2px;
  --mw-radius-sm: 0.125rem;
  --mw-radius-md: 0.25rem;
  --mw-radius-lg: 0.5rem;
  --mw-radius-full: 9999px;
  --mw-shadow-ink: 3px 3px 0 0 #0d0d0d;
  --mw-shadow-ink-sm: 2px 2px 0 0 #0d0d0d;
  --mw-shadow-ink-lg: 6px 6px 0 0 #0d0d0d;
  --mw-shadow-accent-cyan: 4px 4px 0 #00b8f0;
  --mw-shadow-accent-magenta: 4px 4px 0 #ff2e88;
  --mw-comic-border-width: 2px;
  --mw-comic-gutter: 0.75rem;
  --mw-shadow-comic: 4px 4px 0 0 #0d0d0d;
  --mw-dna-skew: -8deg;
  --mw-dna-halftone-size: 7px;
  --mw-dna-halftone-opacity: 0.16;
  --mw-dna-cel-highlight: color-mix(in srgb, #ffffff 38%, transparent);
  --mw-dna-border-heavy: 3px;
  --mw-dna-speedline-opacity: 0.22;
  --mw-dna-chromatic-x: 3px;
  --mw-anime-skin: #fad7bf;
  --mw-anime-skin-shade: #deb094;
  --mw-anime-skin-highlight: #fff0e5;
  --mw-motion-pop: 180ms;
  --mw-motion-fast: 120ms;
  --mw-motion-normal: 160ms;
  --mw-motion-slow: 220ms;
  --mw-motion-delay: 200ms;
  --mw-motion-draw: 700ms;
  --mw-motion-effect: 1200ms;
  --mw-motion-pulse: 1600ms;
  --mw-motion-progress: 1400ms;
  --mw-motion-spin: 800ms;
  --mw-motion-anime-snap: 180ms;
  --mw-motion-anime-slash: 360ms;
  --mw-motion-anime-burst: 480ms;
  --mw-motion-grunge-jitter: 900ms;
  --mw-motion-ease-standard: cubic-bezier(0.2, 0.8, 0.2, 1);
  --mw-shadow-anime-impact: 4px 4px 0 0 #0d0d0d, 7px 7px 0 0 #ff2e88;
  --mw-grunge-grain-opacity: 0.14;
  --mw-grunge-clip-rough: polygon(0.5% 1.8%, 9% 0%, 21% 1.6%, 35% 0.2%, 49% 1.5%, 64% 0%, 79% 1.4%, 92% 0.2%, 99.6% 1.2%, 100% 19%, 98.8% 38%, 100% 59%, 99% 81%, 99.7% 99%, 84% 100%, 67% 98.6%, 48% 100%, 31% 98.8%, 14% 100%, 0.4% 98.7%, 1% 77%, 0% 54%, 1.1% 29%);
  --mw-grunge-clip-jagged: polygon(0% 8%, 7% 0%, 16% 6%, 28% 0%, 42% 5%, 56% 0%, 71% 6%, 85% 0%, 96% 4%, 100% 14%, 98% 35%, 100% 58%, 97% 84%, 100% 96%, 89% 100%, 74% 95%, 58% 100%, 41% 96%, 23% 100%, 8% 95%, 0% 99%, 2% 72%, 0% 45%);
  --mw-grunge-clip-tape: polygon(1.2% 6%, 14% 0%, 31% 4%, 52% 0%, 73% 5%, 90% 0%, 99.2% 7%, 98.4% 48%, 100% 92%, 86% 100%, 66% 95%, 44% 100%, 22% 96%, 0.8% 99%, 1.6% 54%);
  --mw-grunge-clip-torn-card: polygon(0.8% 1.4%, 11% 0%, 24% 1.1%, 39% 0%, 56% 1.2%, 72% 0%, 87% 1%, 99.3% 0.4%, 100% 17%, 99.1% 39%, 100% 62%, 99.2% 83%, 99.6% 99%, 85% 100%, 68% 98.8%, 49% 100%, 29% 98.9%, 12% 100%, 0.5% 98.8%, 1% 76%, 0% 51%, 0.9% 25%);
  --mw-grunge-clip-brush-btn: polygon(0.4% 14%, 9% 2%, 22% 10%, 37% 0%, 54% 8%, 71% 1%, 87% 7%, 100% 0%, 96% 32%, 100% 60%, 94% 96%, 76% 89%, 57% 100%, 35% 91%, 15% 100%, 0% 95%, 4% 62%, 0% 36%);
  --mw-chalk-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 100' preserveAspectRatio='none'%3E%3Cpath d='M0.5 0.5L28 0.2 58 0.8 92 0.2 128 0.8 166 0.8 199.5 0.5 199.2 26 199.8 54 199.2 80 199.5 99.5 164 99.2 126 99.8 88 99.2 48 99.8 14 99.2 0.5 99.5 0.8 70 0.2 40 0.8 14Z' fill='none' stroke='%23000' stroke-width='2.2' vector-effect='non-scaling-stroke' stroke-dasharray='26 3 10 2 34 4'/%3E%3Cpath d='M2 1.2L52 0.8M78 0.8L128 1.2M154 0.8L196 1.2M4 98.8L62 99.2M100 98.8L148 99.2M172 99.2L198 98.6M1.2 22L0.8 56M198.8 28L199.2 66' fill='none' stroke='%23000' stroke-width='2.2' vector-effect='non-scaling-stroke' stroke-dasharray='9 4 4 5'/%3E%3C/svg%3E");
  --mw-grunge-clip-notched: polygon(0.6% 0%, 99.4% 0%, 100% 4%, 99.6% 96%, 99% 100%, 0.8% 100%, 0% 95%, 0.4% 5%);
  --mw-grunge-radius-hand: 3px 1px 4px 1px / 1px 4px 2px 3px;
  --mw-motion-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
  --mw-motion-ease-emphasis: cubic-bezier(0.34, 1.56, 0.64, 1);
  --mw-layer-base: 0;
  --mw-layer-raised: 10;
  --mw-layer-sticky: 20;
  --mw-layer-overlay: 40;
  --mw-layer-dialog: 50;
  --mw-layer-popover: 55;
  --mw-layer-toast: 60;
  --mw-motion-scale: 1;
  --mw-anime-ink: #111116;
  --mw-anime-face: #f8ece0;
  --mw-anime-highlight: #ffffff;
  --mw-fx-flash: color-mix(in srgb, #ffffff 35%, transparent);
  --mw-fx-chromatic-pulse: linear-gradient(90deg, color-mix(in srgb, #ff2e88 22%, transparent), transparent 45%, color-mix(in srgb, #00d4ff 22%, transparent));
  --mw-fx-speedlines-burst: radial-gradient(circle, transparent 42%, color-mix(in srgb, #ff2e88 28%, transparent) 100%);
  --mw-fx-vignette: radial-gradient(circle, transparent 50%, color-mix(in srgb, #0a0a10 45%, transparent) 100%);
}

.dark {
  --mw-color-ink-muted: #9b988f;
  --mw-yellow-readable: #ffe031;
  --mw-magenta-readable: #ff2e88;
  --mw-cyan-readable: #00b8f0;
  --mw-violet-readable: #c084fc;
  --mw-paper: #0e0e10;
  --mw-paper-raised: #17171a;
  --mw-ink: #f3efe4;
  --mw-ink-soft: #c9c5b8;
  --mw-ink-faint: #9b988f;
  --mw-halftone-dot: color-mix(in srgb, #f3efe4 9%, transparent);
  --mw-muted: #232327;
  --mw-error: #fda29b;
  --mw-on-error: #0d0d0d;
  --mw-focus: #f3efe4;
  --mw-warning-readable: #facc15;
  --mw-success-readable: #86efac;
}
`;

/**
 * Pre-built skin override CSS for all 8 built-in skins.
 * Includes [data-skin] and [data-skin].dark blocks.
 */
export const SKIN_OVERRIDES_CSS = `[data-skin="moonwitness-compact"] {
  --mw-paper: #f0eee9;
  --mw-paper-raised: #ffffff;
  --mw-ink: #111113;
  --mw-ink-soft: #37373c;
  --mw-ink-faint: #5e5e66;
  --mw-muted: #e3e1db;
  --mw-primary: #00b8f0;
  --mw-accent: #00b8f0;
  --mw-radius-sm: 0.125rem;
  --mw-radius-md: 0.1875rem;
  --mw-radius-lg: 0.375rem;
  --mw-shadow-ink: 2px 2px 0 0 #111113;
  --mw-shadow-ink-lg: 4px 4px 0 0 #111113;
}

[data-skin="moonwitness-compact"][data-theme="dark"],
[data-skin="moonwitness-compact"].dark {
  --mw-paper: #0c0d10;
  --mw-paper-raised: #15171c;
  --mw-ink: #f0f2f5;
  --mw-ink-soft: #c2c6cf;
  --mw-ink-faint: #9197a3;
  --mw-muted: #20232b;
}

[data-skin="moonwitness-high-contrast"] {
  --mw-paper: #ffffff;
  --mw-paper-raised: #ffffff;
  --mw-ink: #000000;
  --mw-ink-soft: #1a1a1a;
  --mw-ink-faint: #333333;
  --mw-muted: #ebebeb;
  --mw-yellow: #ffd000;
  --mw-on-accent: #000000;
  --mw-error: #990000;
  --mw-on-error: #ffffff;
  --mw-success: #005a1f;
  --mw-on-success: #ffffff;
  --mw-info: #003c8f;
  --mw-on-info: #ffffff;
  --mw-yellow-readable: #5c4800;
  --mw-magenta-readable: #990044;
  --mw-cyan-readable: #005b7a;
  --mw-violet-readable: #4c1d95;
  --mw-frame-width: 3px;
}

[data-skin="moonwitness-high-contrast"][data-theme="dark"],
[data-skin="moonwitness-high-contrast"].dark {
  --mw-paper: #000000;
  --mw-paper-raised: #0a0a0a;
  --mw-ink: #ffffff;
  --mw-ink-soft: #e6e6e6;
  --mw-ink-faint: #cccccc;
  --mw-muted: #1c1c1c;
  --mw-yellow: #ffe600;
  --mw-focus: #ffe600;
  --mw-error: #ff8a80;
  --mw-on-error: #000000;
  --mw-yellow-readable: #ffe600;
  --mw-magenta-readable: #ff66a8;
  --mw-cyan-readable: #33d1ff;
  --mw-violet-readable: #d8b4fe;
}

[data-skin="moonwitness-riot"] {
  color-scheme: light;
  --mw-paper: #f5efdf;
  --mw-paper-raised: #fff9eb;
  --mw-ink: #0a0a0c;
  --mw-ink-soft: #2d2d2a;
  --mw-ink-faint: #2d2d2a;
  --mw-muted: #e4dcc8;
  --mw-primary: #ffe031;
  --mw-primary-foreground: #0a0a0c;
  --mw-accent: #ff2e88;
  --mw-accent-foreground: #0a0a0c;
  --mw-on-accent: #0a0a0c;
  --mw-on-magenta: #0a0a0c;
  --mw-on-violet: #0a0a0c;
  --mw-focus: #a60e4f;
  --mw-magenta-readable: #a60e4f;
  --mw-cyan-readable: #006e92;
  --mw-yellow-readable: #6b5500;
  --mw-violet-readable: #6322cf;
  --mw-frame-width: 3px;
  --mw-shadow-ink: 4px 4px 0 0 #0a0a0c;
  --mw-shadow-ink-lg: 7px 7px 0 0 #0a0a0c;
  --mw-shadow-comic: 4px 4px 0 0 #0a0a0c;
  --mw-shadow-anime-impact: 4px 4px 0 0 #0a0a0c, 8px 8px 0 0 #ff2e88;
  --mw-halftone-dot: color-mix(in srgb, #0a0a0c 18%, transparent);
  --mw-grunge-grain-opacity: 0.2;
  --mw-dna-skew: -10deg;
  --mw-dna-halftone-size: 6px;
  --mw-dna-halftone-opacity: 0.24;
  --mw-dna-border-heavy: 3px;
  --mw-dna-chromatic-x: 4px;
}

[data-skin="moonwitness-riot"][data-theme="dark"],
[data-skin="moonwitness-riot"].dark {
  color-scheme: dark;
  --mw-paper: #09090b;
  --mw-paper-raised: #121216;
  --mw-ink: #f5efdf;
  --mw-ink-soft: #cfcabd;
  --mw-ink-faint: #cfcabd;
  --mw-muted: #1e1e24;
  --mw-primary: #ff2e88;
  --mw-primary-foreground: #0a0a0c;
  --mw-accent: #ffe031;
  --mw-accent-foreground: #0a0a0c;
  --mw-focus: #ffe031;
  --mw-error: #fda29b;
  --mw-on-error: #0a0a0c;
  --mw-magenta-readable: #ff4d99;
  --mw-cyan-readable: #00b8f0;
  --mw-yellow-readable: #ffe031;
  --mw-violet-readable: #c084fc;
  --mw-shadow-ink: 4px 4px 0 0 #000000;
  --mw-shadow-ink-lg: 7px 7px 0 0 #ff2e88;
  --mw-shadow-comic: 4px 4px 0 0 #000000;
  --mw-shadow-anime-impact: 4px 4px 0 0 #000000, 8px 8px 0 0 #00b8f0;
  --mw-halftone-dot: color-mix(in srgb, #f5efdf 14%, transparent);
  --mw-grunge-grain-opacity: 0.22;
}

[data-skin="cartoon-pop"] {
  color-scheme: light;
  --mw-paper: #fff8e7;
  --mw-paper-raised: #ffffff;
  --mw-ink: #14132a;
  --mw-ink-soft: #323055;
  --mw-ink-faint: #4c4973;
  --mw-muted: #f4e7c6;
  --mw-primary: #ffd43b;
  --mw-primary-foreground: #14132a;
  --mw-accent: #ff5c5c;
  --mw-accent-foreground: #14132a;
  --mw-on-accent: #14132a;
  --mw-on-magenta: #14132a;
  --mw-focus: #1d4ed8;
  --mw-magenta-readable: #b41759;
  --mw-cyan-readable: #00668c;
  --mw-yellow-readable: #6b4f00;
  --mw-violet-readable: #5b21b6;
  --mw-radius-sm: 0.45rem;
  --mw-radius-md: 0.75rem;
  --mw-radius-lg: 1.15rem;
  --mw-frame-width: 3px;
  --mw-shadow-ink: 4px 4px 0 0 #14132a;
  --mw-shadow-ink-lg: 7px 7px 0 0 #14132a;
  --mw-shadow-comic: 4px 4px 0 0 #14132a;
  --mw-dna-skew: -6deg;
  --mw-dna-halftone-size: 8px;
  --mw-dna-halftone-opacity: 0.2;
  --mw-dna-border-heavy: 3px;
}

[data-skin="cartoon-pop"][data-theme="dark"],
[data-skin="cartoon-pop"].dark {
  color-scheme: dark;
  --mw-paper: #141326;
  --mw-paper-raised: #1e1c38;
  --mw-ink: #fff8e7;
  --mw-ink-soft: #d9d4eb;
  --mw-ink-faint: #b3accf;
  --mw-muted: #2a274d;
  --mw-primary: #ffd43b;
  --mw-primary-foreground: #14132a;
  --mw-accent: #ff70a6;
  --mw-accent-foreground: #14132a;
  --mw-focus: #ffd43b;
  --mw-magenta-readable: #ff70a6;
  --mw-cyan-readable: #38d9ff;
  --mw-yellow-readable: #ffd43b;
  --mw-violet-readable: #d0bfff;
  --mw-shadow-ink: 4px 4px 0 0 #070611;
  --mw-shadow-ink-lg: 7px 7px 0 0 #070611;
}

[data-skin="arcade-neon"] {
  color-scheme: light;
  --mw-paper: #eef4fb;
  --mw-paper-raised: #ffffff;
  --mw-ink: #0a1020;
  --mw-ink-soft: #283552;
  --mw-ink-faint: #425274;
  --mw-muted: #dce6f5;
  --mw-primary: #00d4ff;
  --mw-primary-foreground: #0a1020;
  --mw-accent: #ff2e93;
  --mw-accent-foreground: #0a1020;
  --mw-on-accent: #0a1020;
  --mw-focus: #005b99;
  --mw-magenta-readable: #a60e5b;
  --mw-cyan-readable: #005f80;
  --mw-yellow-readable: #685000;
  --mw-violet-readable: #5b21b6;
  --mw-radius-sm: 0.125rem;
  --mw-radius-md: 0.25rem;
  --mw-radius-lg: 0.375rem;
  --mw-frame-width: 2px;
  --mw-shadow-ink: 3px 3px 0 0 #0a1020;
  --mw-shadow-ink-lg: 6px 6px 0 0 #0a1020;
}

[data-skin="arcade-neon"][data-theme="dark"],
[data-skin="arcade-neon"].dark {
  color-scheme: dark;
  --mw-paper: #080b14;
  --mw-paper-raised: #111728;
  --mw-ink: #eef6ff;
  --mw-ink-soft: #b8cae6;
  --mw-ink-faint: #90a6c7;
  --mw-muted: #1b243d;
  --mw-primary: #00e5ff;
  --mw-primary-foreground: #080b14;
  --mw-accent: #ff3b9a;
  --mw-accent-foreground: #080b14.
  --mw-on-accent: #080b14;
  --mw-focus: #00e5ff.
  --mw-magenta-readable: #ff6bb5.
  --mw-cyan-readable: #33ebff.
  --mw-yellow-readable: #ffe64d.
  --mw-violet-readable: #c8a2ff.
  --mw-shadow-ink: 3px 3px 0 0 #00e5ff.
  --mw-shadow-ink-lg: 5px 5px 0 0 #ff3b9a.
  --mw-dna-skew: -12deg.
  --mw-dna-halftone-opacity: 0.14.
  --mw-dna-speedline-opacity: 0.3.
  --mw-dna-chromatic-x: 4px.
}

[data-skin="clean-motion"] {
  color-scheme: light.
  --mw-paper: #f8fafc.
  --mw-paper-raised: #ffffff.
  --mw-ink: #0f172a.
  --mw-ink-soft: #334155.
  --mw-ink-faint: #475569.
  --mw-muted: #e2e8f0.
  --mw-primary: #2563eb.
  --mw-primary-foreground: #ffffff.
  --mw-accent: #0ea5e9.
  --mw-accent-foreground: #0f172a.
  --mw-on-accent: #0f172a.
  --mw-focus: #1d4ed8.
  --mw-magenta-readable: #9d174d.
  --mw-cyan-readable: #0369a1.
  --mw-yellow-readable: #713f12.
  --mw-violet-readable: #5b21b6.
  --mw-radius-sm: 0.375rem.
  --mw-radius-md: 0.625rem.
  --mw-radius-lg: 0.875rem.
  --mw-frame-width: 1px.
  --mw-shadow-ink: 0 2px 8px color-mix(in srgb, #0f172a 10%, transparent).
  --mw-shadow-ink-lg: 0 10px 24px color-mix(in srgb, #0f172a 14%, transparent).
  --mw-shadow-comic: 0 4px 12px color-mix(in srgb, #0f172a 10%, transparent).
}

[data-skin="clean-motion"][data-theme="dark"],
[data-skin="clean-motion"].dark {
  color-scheme: dark.
  --mw-paper: #0b1120.
  --mw-paper-raised: #111827.
  --mw-ink: #f8fafc.
  --mw-ink-soft: #cbd5e1.
  --mw-ink-faint: #94a3b8.
  --mw-muted: #1e293b.
  --mw-primary: #60a5fa.
  --mw-primary-foreground: #0b1120.
  --mw-accent: #38bdf8.
  --mw-accent-foreground: #0b1120.
  --mw-on-accent: #0b1120.
  --mw-focus: #60a5fa.
  --mw-magenta-readable: #f472b6.
  --mw-cyan-readable: #38bdf8.
  --mw-yellow-readable: #fde047.
  --mw-violet-readable: #c4b5fd.
  --mw-shadow-ink: 0 2px 10px color-mix(in srgb, #000000 45%, transparent).
  --mw-shadow-ink-lg: 0 12px 28px color-mix(in srgb, #000000 55%, transparent).
}

[data-skin="cozy-rpg"] {
  color-scheme: light.
  --mw-paper: #f6eedc.
  --mw-paper-raised: #fdf9ef.
  --mw-ink: #261b12.
  --mw-ink-soft: #4d3927.
  --mw-ink-faint: #624a35.
  --mw-muted: #e9dcc0.
  --mw-primary: #f59e0b.
  --mw-primary-foreground: #261b12.
  --mw-accent: #10b981.
  --mw-accent-foreground: #14221b.
  --mw-on-accent: #261b12.
  --mw-focus: #9a3412.
  --mw-magenta-readable: #9f1239.
  --mw-cyan-readable: #0f6277.
  --mw-yellow-readable: #713f12.
  --mw-violet-readable: #5b21b6.
  --mw-radius-sm: 0.25rem.
  --mw-radius-md: 0.5rem.
  --mw-radius-lg: 0.75rem.
  --mw-frame-width: 2px.
  --mw-shadow-ink: 3px 3px 0 0 #3f2d1d.
  --mw-shadow-ink-lg: 6px 6px 0 0 #3f2d1d.
}

[data-skin="cozy-rpg"][data-theme="dark"],
[data-skin="cozy-rpg"].dark {
  color-scheme: dark.
  --mw-paper: #1b1510.
  --mw-paper-raised: #261e17.
  --mw-ink: #f7efe0.
  --mw-ink-soft: #d9cbb2.
  --mw-ink-faint: #b6a488.
  --mw-muted: #352a20.
  --mw-primary: #fbbf24.
  --mw-primary-foreground: #1b1510.
  --mw-accent: #34d399.
  --mw-accent-foreground: #0c1f17.
  --mw-on-accent: #1b1510.
  --mw-focus: #fbbf24.
  --mw-magenta-readable: #fb7185.
  --mw-cyan-readable: #5eead4.
  --mw-yellow-readable: #fcd34d.
  --mw-violet-readable: #d8b4fe.
  --mw-shadow-ink: 3px 3px 0 0 #0a0705.
  --mw-shadow-ink-lg: 6px 6px 0 0 #0a0705.
}

[data-skin="doodlebook"] {
  color-scheme: light.
  --mw-paper: #fff4d6.
  --mw-paper-raised: #fffaf0.
  --mw-ink: #17120c.
  --mw-ink-soft: #352b20.
  --mw-ink-faint: #514333.
  --mw-muted: #eee1c1.
  --mw-primary: #ffed00.
  --mw-primary-foreground: #17120c.
  --mw-accent: #00e5ff.
  --mw-accent-foreground: #10191b.
  --mw-on-accent: #10191b.
  --mw-focus: #17120c.
  --mw-magenta-readable: #a20d50.
  --mw-cyan-readable: #00677a.
  --mw-yellow-readable: #665500.
  --mw-violet-readable: #6326a6.
  --mw-success-readable: #176b2c.
  --mw-warning-readable: #665500.
  --mw-error-readable: #a51d16.
  --mw-border: #17120c.
  --mw-border-strong: #17120c.
  --mw-border-subtle: #665b49.
  --mw-frame-width: 3px.
  --mw-comic-border-width: 3px.
  --mw-shadow-ink: 4px 4px 0 0 #17120c.
  --mw-shadow-ink-sm: 2px 2px 0 0 #17120c.
  --mw-shadow-ink-lg: 6px 6px 0 0 #17120c.
  --mw-shadow-comic: 5px 5px 0 0 #17120c.
  --mw-yellow: #ffed00.
  --mw-magenta: #ff2e88.
  --mw-signal-blue: #00e5ff.
  --mw-cyan: #00e5ff.
  --mw-green: #39ff14.
}

[data-skin="doodlebook"][data-theme="dark"],
[data-skin="doodlebook"].dark {
  color-scheme: dark.
  --mw-paper: #0b0b0d.
  --mw-paper-raised: #151518.
  --mw-ink: #fff8e7.
  --mw-ink-soft: #e2dccb.
  --mw-ink-faint: #c3baa5.
  --mw-muted: #25252b.
  --mw-primary: #ffed00.
  --mw-primary-foreground: #17120c.
  --mw-accent: #00e5ff.
  --mw-accent-foreground: #10191b.
  --mw-on-accent: #10191b.
  --mw-focus: #ffed00.
  --mw-magenta-readable: #ff70ad.
  --mw-cyan-readable: #61efff.
  --mw-yellow-readable: #ffed00.
  --mw-violet-readable: #d3a6ff.
  --mw-success-readable: #7dff69.
  --mw-warning-readable: #ffed00.
  --mw-error-readable: #ff8e86.
  --mw-border: #fff8e7.
  --mw-border-strong: #fff8e7.
  --mw-border-subtle: #a39b89.
  --mw-shadow-ink: 4px 4px 0 0 #000000.
  --mw-shadow-ink-sm: 2px 2px 0 0 #000000.
  --mw-shadow-ink-lg: 6px 6px 0 0 #000000.
  --mw-shadow-comic: 5px 5px 0 0 #000000.
  --mw-green: #39ff14.
}
`;

/**
 * Complete CSS bundle: core tokens + skin overrides.
 * Import this to get all tokens in a single CSS string.
 */
export const COMPLETE_TOKENS_CSS = `${CORE_TOKENS_CSS}\n${SKIN_OVERRIDES_CSS}`;

/**
 * Tailwind v4 @theme preset using CSS variable references.
 * Use with `@import "@moonwitness/design-tokens/css/tailwind-preset.css";`
 * or import the object and spread into your Tailwind config.
 */
export const TAILWIND_PRESET_CSS = `/* Generated by @moonwitness/design-tokens — Tailwind v4 @theme preset */
@theme {
  --color-mw-paper-cream: var(--mw-paper-cream);
  --color-mw-ink-black: var(--mw-ink-black);
  --color-mw-ink-panel: var(--mw-ink-panel);
  --color-mw-paper: var(--mw-paper);
  --color-mw-paper-raised: var(--mw-paper-raised);
  --color-mw-ink: var(--mw-ink);
  --color-mw-ink-soft: var(--mw-ink-soft);
  --color-mw-ink-faint: var(--mw-ink-faint);
  --color-mw-color-ink-muted: var(--mw-color-ink-muted);
  --color-mw-signal-blue: var(--mw-signal-blue);
  --color-mw-cyan: var(--mw-cyan);
  --color-mw-night: var(--mw-night);
  --color-mw-night-soft: var(--mw-night-soft);
  --color-mw-night-raised: var(--mw-night-raised);
  --color-mw-night-blue: var(--mw-night-blue);
  --color-mw-night-magenta: var(--mw-night-magenta);
  --color-mw-night-outline: var(--mw-night-outline);
  --color-mw-paper-highlight: var(--mw-paper-highlight);
  --color-mw-paper-muted: var(--mw-paper-muted);
  --color-mw-moon: var(--mw-moon);
  --color-mw-yellow: var(--mw-yellow);
  --color-mw-magenta: var(--mw-magenta);
  --color-mw-violet: var(--mw-violet);
  --color-mw-yellow-readable: var(--mw-yellow-readable);
  --color-mw-magenta-readable: var(--mw-magenta-readable);
  --color-mw-cyan-readable: var(--mw-cyan-readable);
  --color-mw-violet-readable: var(--mw-violet-readable);
  --color-mw-on-accent: var(--mw-on-accent);
  --color-mw-on-magenta: var(--mw-on-magenta);
  --color-mw-on-violet: var(--mw-on-violet);
  --color-mw-halftone-dot: var(--mw-halftone-dot);
  --color-mw-highlight: var(--mw-highlight);
  --color-mw-background: var(--mw-background);
  --color-mw-foreground: var(--mw-foreground);
  --color-mw-surface: var(--mw-surface);
  --color-mw-surface-foreground: var(--mw-surface-foreground);
  --color-mw-surface-muted: var(--mw-surface-muted);
  --color-mw-surface-elevated: var(--mw-surface-elevated);
  --color-mw-popover: var(--mw-popover);
  --color-mw-popover-foreground: var(--mw-popover-foreground);
  --color-mw-primary: var(--mw-primary);
  --color-mw-primary-foreground: var(--mw-primary-foreground);
  --color-mw-secondary: var(--mw-secondary);
  --color-mw-secondary-foreground: var(--mw-secondary-foreground);
  --color-mw-muted: var(--mw-muted);
  --color-mw-muted-foreground: var(--mw-muted-foreground);
  --color-mw-accent: var(--mw-accent);
  --color-mw-accent-foreground: var(--mw-accent-foreground);
  --color-mw-interactive-accent: var(--mw-interactive-accent);
  --color-mw-error: var(--mw-error);
  --color-mw-on-error: var(--mw-on-error);
  --color-mw-destructive: var(--mw-destructive);
  --color-mw-destructive-foreground: var(--mw-destructive-foreground);
  --color-mw-border: var(--mw-border);
  --color-mw-border-strong: var(--mw-border-strong);
  --color-mw-border-subtle: var(--mw-border-subtle);
  --color-mw-input: var(--mw-input);
  --color-mw-focus: var(--mw-focus);
  --color-mw-backdrop: var(--mw-backdrop);
  --color-mw-success: var(--mw-success);
  --color-mw-on-success: var(--mw-on-success);
  --color-mw-warning: var(--mw-warning);
  --color-mw-on-warning: var(--mw-on-warning);
  --color-mw-warning-readable: var(--mw-warning-readable);
  --color-mw-success-readable: var(--mw-success-readable);
  --color-mw-info: var(--mw-info);
  --color-mw-on-info: var(--mw-on-info);
  --color-mw-error-readable: var(--mw-error-readable);
  --color-mw-font-size-base: var(--mw-font-size-base);
  --color-mw-chart-1: var(--mw-chart-1);
  --color-mw-chart-2: var(--mw-chart-2);
  --color-mw-chart-3: var(--mw-chart-3);
  --color-mw-chart-4: var(--mw-chart-4);
  --color-mw-chart-5: var(--mw-chart-5);
  --font-mw-display: var(--mw-font-display);
  --font-mw-grunge: var(--mw-font-grunge);
  --font-mw-condensed: var(--mw-font-condensed);
  --font-mw-brush: var(--mw-font-brush);
  --font-mw-sans: var(--mw-font-sans);
  --font-mw-mono: var(--mw-font-mono);
  --text-mw-2xs: var(--mw-font-size-2xs);
  --text-mw-xs: var(--mw-font-size-xs);
  --text-mw-sm: var(--mw-font-size-sm);
  --text-mw-md: var(--mw-font-size-md);
  --text-mw-lg: var(--mw-font-size-lg);
  --text-mw-xl: var(--mw-font-size-xl);
  --text-mw-2xl: var(--mw-font-size-2xl);
  --leading-mw-tight: var(--mw-line-height-tight);
  --leading-mw-normal: var(--mw-line-height-normal);
  --size-mw-avatar: var(--mw-avatar-size);
  --space-mw-1: var(--mw-space-1);
  --space-mw-2: var(--mw-space-2);
  --space-mw-3: var(--mw-space-3);
  --space-mw-4: var(--mw-space-4);
  --space-mw-5: var(--mw-space-5);
  --space-mw-6: var(--mw-space-6);
  --space-mw-8: var(--mw-space-8);
  --space-mw-panel-gap-compact: var(--mw-panel-gap-compact);
  --space-mw-panel-gap-comfortable: var(--mw-panel-gap-comfortable);
  --space-mw-panel-padding-compact: var(--mw-panel-padding-compact);
  --space-mw-panel-padding-comfortable: var(--mw-panel-padding-comfortable);
  --border-mw-frame: var(--mw-frame-width);
  --space-mw-torn-safe-inset: var(--mw-torn-safe-inset);
  --rotate-mw-decorative: var(--mw-decorative-rotation);
  --radius-mw-xs: var(--mw-radius-xs);
  --radius-mw-sm: var(--mw-radius-sm);
  --radius-mw-md: var(--mw-radius-md);
  --radius-mw-lg: var(--mw-radius-lg);
  --radius-mw-full: var(--mw-radius-full);
  --shadow-mw-ink: var(--mw-shadow-ink);
  --shadow-mw-ink-sm: var(--mw-shadow-ink-sm);
  --shadow-mw-ink-lg: var(--mw-shadow-ink-lg);
  --shadow-mw-accent-cyan: var(--mw-shadow-accent-cyan);
  --shadow-mw-accent-magenta: var(--mw-shadow-accent-magenta);
  --border-mw-comic: var(--mw-comic-border-width);
  --space-mw-comic-gutter: var(--mw-comic-gutter);
  --shadow-mw-comic: var(--mw-shadow-comic);
  --rotate-mw-dna-skew: var(--mw-dna-skew);
  --size-mw-dna-halftone: var(--mw-dna-halftone-size);
  --opacity-mw-dna-halftone: var(--mw-dna-halftone-opacity);
  --color-mw-dna-cel-highlight: var(--mw-dna-cel-highlight);
  --border-mw-dna-heavy: var(--mw-dna-border-heavy);
  --opacity-mw-dna-speedline: var(--mw-dna-speedline-opacity);
  --translate-mw-dna-chromatic-x: var(--mw-dna-chromatic-x);
  --color-mw-anime-skin: var(--mw-anime-skin);
  --color-mw-anime-skin-shade: var(--mw-anime-skin-shade);
  --color-mw-anime-skin-highlight: var(--mw-anime-skin-highlight);
  --duration-mw-pop: var(--mw-motion-pop);
  --duration-mw-fast: var(--mw-motion-fast);
  --duration-mw-normal: var(--mw-motion-normal);
  --duration-mw-slow: var(--mw-motion-slow);
  --duration-mw-delay: var(--mw-motion-delay);
  --duration-mw-draw: var(--mw-motion-draw);
  --duration-mw-effect: var(--mw-motion-effect);
  --duration-mw-pulse: var(--mw-motion-pulse);
  --duration-mw-progress: var(--mw-motion-progress);
  --duration-mw-spin: var(--mw-motion-spin);
  --duration-mw-anime-snap: var(--mw-motion-anime-snap);
  --duration-mw-anime-slash: var(--mw-motion-anime-slash);
  --duration-mw-anime-burst: var(--mw-motion-anime-burst);
  --duration-mw-grunge-jitter: var(--mw-motion-grunge-jitter);
  --ease-mw-standard: var(--mw-motion-ease-standard);
  --shadow-mw-anime-impact: var(--mw-shadow-anime-impact);
  --opacity-mw-grunge-grain: var(--mw-grunge-grain-opacity);
  --clip-mw-grunge-rough: var(--mw-grunge-clip-rough);
  --clip-mw-grunge-jagged: var(--mw-grunge-clip-jagged);
  --clip-mw-grunge-tape: var(--mw-grunge-clip-tape);
  --clip-mw-grunge-torn-card: var(--mw-grunge-clip-torn-card);
  --clip-mw-grunge-brush-btn: var(--mw-grunge-clip-brush-btn);
  --image-mw-chalk-mask: var(--mw-chalk-mask);
  --clip-mw-grunge-notched: var(--mw-grunge-clip-notched);
  --radius-mw-grunge-hand: var(--mw-grunge-radius-hand);
  --ease-mw: var(--mw-motion-ease);
  --ease-mw-emphasis: var(--mw-motion-ease-emphasis);
  --z-mw-base: var(--mw-layer-base);
  --z-mw-raised: var(--mw-layer-raised);
  --z-mw-sticky: var(--mw-layer-sticky);
  --z-mw-overlay: var(--mw-layer-overlay);
  --z-mw-dialog: var(--mw-layer-dialog);
  --z-mw-popover: var(--mw-layer-popover);
  --z-mw-toast: var(--mw-layer-toast);
  --scale-mw-motion: var(--mw-motion-scale);
  --color-mw-anime-ink: var(--mw-anime-ink);
  --color-mw-anime-face: var(--mw-anime-face);
  --color-mw-anime-highlight: var(--mw-anime-highlight);
  --color-mw-fx-flash: var(--mw-fx-flash);
  --image-mw-fx-chromatic-pulse: var(--mw-fx-chromatic-pulse);
  --image-mw-fx-speedlines-burst: var(--mw-fx-speedlines-burst);
  --image-mw-fx-vignette: var(--mw-fx-vignette);
}
`;

/**
 * All public CSS export paths for consumers.
 * These are the documented import paths.
 */
export const CSS_EXPORT_PATHS = {
  /** Core design tokens as CSS custom properties (:root + .dark) */
  core: "./core.css",
  /** All skin overrides as [data-skin] CSS blocks */
  skins: "./skins.css",
  /** Combined core + skins in one file */
  complete: "./complete.css",
  /** Tailwind v4 @theme preset */
  tailwind: "./tailwind-preset.css",
  /** W3C Design Tokens JSON */
  w3c: "./tokens.w3c.json",
  /** Full design token bundle JSON */
  bundle: "./tokens.bundle.json",
} as const;

/**
 * Type for the CSS export paths.
 */
export type CssExportPaths = typeof CSS_EXPORT_PATHS;