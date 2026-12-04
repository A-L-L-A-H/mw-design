import type { ReactNode } from "react";
import { SoundProvider } from "./components/audio.js";
import { TooltipProvider } from "./components/tooltip.js";
import { PixelFxProvider, type PixelFxQualityTier } from "./pixelfx.js";
import type { EmpirePaletteId } from "./pixelfx-registry.js";
import {
  ThemeProvider,
  type SkinDensity,
  type SkinId,
  type ThemeMode,
} from "./themes.js";

export interface MoonWitnessProviderProps {
  /** Color mode. Defaults to `"dark"` (Empire of Light obsidian ink). */
  mode?: ThemeMode;
  /** Design skin. Defaults to `"moonwitness-ink"`. */
  skin?: SkinId;
  /** Spacing density. Defaults to `"comfortable"`. */
  density?: SkinDensity;
  /** Enables procedural patch-gg/pixelfx layers globally. Defaults to `true` (respecting reduced-motion). */
  fx?: boolean;
  /** Optional global PixelFX palette override. Defaults to `"default"`. */
  fxPalette?: EmpirePaletteId;
  /** PixelFX performance tier. Defaults to `"balanced"`. */
  fxQuality?: PixelFxQualityTier;
  children: ReactNode;
}

/**
 * Single zero-config root provider for `@moonwitness/ui`.
 * Bundles ThemeProvider (Empire of Light dark obsidian default), PixelFxProvider,
 * SoundProvider, and TooltipProvider in one wrapper so beginners never juggle nested providers.
 */
export function MoonWitnessProvider({
  mode = "dark",
  skin = "moonwitness-ink",
  density = "comfortable",
  fx = true,
  fxPalette = "default",
  fxQuality = "balanced",
  children,
}: MoonWitnessProviderProps) {
  return (
    <ThemeProvider
      defaultMode={mode}
      defaultSkin={skin}
      defaultDensity={density}
    >
      <PixelFxProvider
        defaultEnabled={fx}
        defaultPalette={fxPalette}
        defaultQuality={fxQuality}
      >
        <SoundProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </SoundProvider>
      </PixelFxProvider>
    </ThemeProvider>
  );
}

/** Ergonomic alias for MoonWitnessProvider. */
export const EmpireProvider = MoonWitnessProvider;
