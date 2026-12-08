/**
 * pixelfx-effect-loaders.ts
 *
 * Bundler-safe lazy loaders for optional pixelfx effect modules.
 * Keeps pixelfx out of consumer static dependency graphs when pixelfx is not installed.
 *
 * The pixelfx package exports map is "./fx/*": "./src/fx/*.js"
 * Real files live at pixelfx/src/fx/<category>/<effect>.js
 */

import type { PixelFxModule } from "./pixelfx-boundary.js";

const AVAILABLE_EFFECT_IDS = [
  "shadow/eclipse",
  "lightning/tesla-coil",
  "holy/blessing",
  "nature/healing-bloom",
  "explosions/cartoon-pow",
  "ui/confetti",
  "arcane/magic-circle-cast",
  "shadow/hex-sigil",
  "holy/feather-burst",
  "weather/shooting-stars",
  "weather/cherry-blossoms",
  "weather/aurora",
  "weather/god-rays",
  "weather/rain",
  "weather/fireflies",
  "holy/halo",
  "holy/sunburst",
  "lightning/spark-arc",
  "lightning/zap-hit",
  "scifi/hologram",
  "scifi/glitch",
  "melee/double-slash",
  "impacts/impact-frame",
  "ui/level-up",
  "transitions/glitch-wipe",
  "transitions/slash-wipe",
  "transitions/burn-away",
  "transitions/diamond-wipe",
] as const;

const AVAILABLE_EFFECT_SET = new Set<string>(AVAILABLE_EFFECT_IDS);
const PIXELFX_PKG = "pixelfx";

/**
 * Load a specific pixelfx effect module by its effect ID.
 * Returns null if pixelfx is unavailable or the effect doesn't exist.
 *
 * @param effectId - The effect ID (e.g., "weather/aurora", "transitions/glitch-wipe")
 * @returns The effect module or null if not available
 */
export async function loadEffectModuleById(
  effectId: string
): Promise<PixelFxModule | null> {
  if (!AVAILABLE_EFFECT_SET.has(effectId)) {
    return null;
  }

  try {
    const specifier = `${PIXELFX_PKG}/fx/${effectId}`;
    const mod = (await import(
      /* @vite-ignore */ /* webpackIgnore: true */ specifier
    )) as { default?: PixelFxModule };
    return mod.default ?? null;
  } catch {
    return null;
  }
}

/**
 * Get all available effect IDs that can be loaded.
 * Useful for debugging or preloading.
 */
export function getAvailableEffectIds(): string[] {
  return [...AVAILABLE_EFFECT_IDS];
}