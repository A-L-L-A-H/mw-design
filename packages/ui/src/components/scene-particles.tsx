import type { CSSProperties } from "react";
import { PixelFxCanvas } from "../pixelfx.js";
import {
  resolveSceneParticleFx,
  type EmpirePaletteId,
  type SceneParticleIntensityKey,
  type SceneParticlePresetKey,
} from "../pixelfx-registry.js";

export type SceneParticlePreset = SceneParticlePresetKey;
export type SceneParticleIntensity = SceneParticleIntensityKey;

export type SceneParticlesProps = {
  preset: SceneParticlePreset;
  intensity?: SceneParticleIntensity;
  paletteId?: EmpirePaletteId;
  reducedMotion?: boolean;
  style?: CSSProperties;
  className?: string;
};

export function SceneParticles({
  preset,
  intensity = "medium",
  paletteId,
  reducedMotion = false,
  style,
  className = "",
}: SceneParticlesProps) {
  const resolved = resolveSceneParticleFx(preset, intensity);

  return (
    <div
      className={`mw-ui-scene-particles ${className}`.trim()}
      data-preset={preset}
      data-intensity={intensity}
      data-reduced-motion={reducedMotion ? "true" : "false"}
      data-pixelfx={resolved.effectId}
      aria-hidden="true"
      style={style}
    >
      <PixelFxCanvas
        effectId={resolved.effectId}
        paletteId={paletteId ?? resolved.paletteId}
        layer={resolved.layer}
        loop
        active
        reducedMotion={reducedMotion}
        speed={resolved.speed}
        seed={resolved.seed}
        lightK={resolved.lightK}
        className="mw-ui-scene-particles-canvas"
        style={{ opacity: resolved.opacity }}
      />
    </div>
  );
}
