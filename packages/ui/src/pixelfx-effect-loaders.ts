/**
 * pixelfx-effect-loaders.ts
 *
 * Static effect module loaders using explicit import() calls for Vite static analysis.
 * This ensures all 29 EFFECT_LOADERS ids from pixelfx.tsx become separate emitted chunks.
 *
 * The pixelfx package exports map is "./fx/*": "./src/fx/*.js"
 * Real files live at pixelfx/src/fx/<category>/<effect>.js
 */

import type { PixelFxModule } from "./pixelfx-boundary.js";

/**
 * Map of effect IDs to their import paths.
 * Using explicit import() calls allows Vite to statically analyze and emit each as a separate chunk.
 */
const EFFECT_IMPORT_MAP: Record<string, () => Promise<{ default: PixelFxModule }>> = {
  "shadow/eclipse": () => import("pixelfx/fx/shadow/eclipse"),
  "lightning/tesla-coil": () => import("pixelfx/fx/lightning/tesla-coil"),
  "holy/blessing": () => import("pixelfx/fx/holy/blessing"),
  "nature/healing-bloom": () => import("pixelfx/fx/nature/healing-bloom"),
  "explosions/cartoon-pow": () => import("pixelfx/fx/explosions/cartoon-pow"),
  "ui/confetti": () => import("pixelfx/fx/ui/confetti"),
  "arcane/magic-circle-cast": () => import("pixelfx/fx/arcane/magic-circle-cast"),
  "shadow/hex-sigil": () => import("pixelfx/fx/shadow/hex-sigil"),
  "holy/feather-burst": () => import("pixelfx/fx/holy/feather-burst"),
  "weather/shooting-stars": () => import("pixelfx/fx/weather/shooting-stars"),
  "weather/cherry-blossoms": () => import("pixelfx/fx/weather/cherry-blossoms"),
  "weather/aurora": () => import("pixelfx/fx/weather/aurora"),
  "weather/god-rays": () => import("pixelfx/fx/weather/god-rays"),
  "weather/rain": () => import("pixelfx/fx/weather/rain"),
  "weather/fireflies": () => import("pixelfx/fx/weather/fireflies"),
  "holy/halo": () => import("pixelfx/fx/holy/halo"),
  "holy/sunburst": () => import("pixelfx/fx/holy/sunburst"),
  "lightning/spark-arc": () => import("pixelfx/fx/lightning/spark-arc"),
  "lightning/zap-hit": () => import("pixelfx/fx/lightning/zap-hit"),
  "scifi/hologram": () => import("pixelfx/fx/scifi/hologram"),
  "scifi/glitch": () => import("pixelfx/fx/scifi/glitch"),
  "melee/double-slash": () => import("pixelfx/fx/melee/double-slash"),
  "impacts/impact-frame": () => import("pixelfx/fx/impacts/impact-frame"),
  "ui/level-up": () => import("pixelfx/fx/ui/level-up"),
  "transitions/glitch-wipe": () => import("pixelfx/fx/transitions/glitch-wipe"),
  "transitions/slash-wipe": () => import("pixelfx/fx/transitions/slash-wipe"),
  "transitions/burn-away": () => import("pixelfx/fx/transitions/burn-away"),
  "transitions/diamond-wipe": () => import("pixelfx/fx/transitions/diamond-wipe"),
};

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
  const loader = EFFECT_IMPORT_MAP[effectId];

  if (!loader) {
    return null;
  }

  try {
    const mod = await loader();
    return mod.default as PixelFxModule;
  } catch {
    return null;
  }
}

/**
 * Get all available effect IDs that can be loaded.
 * Useful for debugging or preloading.
 */
export function getAvailableEffectIds(): string[] {
  return Object.keys(EFFECT_IMPORT_MAP);
}