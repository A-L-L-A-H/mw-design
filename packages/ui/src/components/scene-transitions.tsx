'use client';
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { PixelFxCanvas } from "../pixelfx.js";
import {
  resolveSceneTransitionFx,
  type ComicTransitionVariantKey,
  type EmpirePaletteId,
} from "../pixelfx-registry.js";

export type ComicTransitionVariant = ComicTransitionVariantKey;

export type ComicSceneTransitionProps = {
  variant: ComicTransitionVariant;
  active: boolean;
  durationMs?: number;
  paletteId?: EmpirePaletteId;
  reducedMotion?: boolean;
  onComplete?: () => void;
  style?: CSSProperties;
  className?: string;
  children?: ReactNode;
};

export function ComicSceneTransition({
  variant,
  active,
  durationMs = 360,
  paletteId,
  reducedMotion = false,
  onComplete,
  style,
  className = "",
  children,
}: ComicSceneTransitionProps) {
  const triggerCountRef = useRef(0);
  if (active) {
    triggerCountRef.current += 1;
  }

  const resolved = resolveSceneTransitionFx(variant);

  useEffect(() => {
    if (!active) return;
    if (reducedMotion) {
      onComplete?.();
      return;
    }
    const timer = window.setTimeout(() => {
      onComplete?.();
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [active, durationMs, reducedMotion, onComplete]);

  return (
    <div
      className={`mw-ui-scene-transition ${className}`.trim()}
      data-variant={variant}
      data-active={active ? "true" : "false"}
      data-reduced-motion={reducedMotion ? "true" : "false"}
      data-pixelfx={resolved.effectId}
      style={style}
    >
      <div
        className="mw-ui-scene-transition-content"
        style={{
          transition: reducedMotion
            ? "none"
            : `transform ${durationMs}ms var(--mw-motion-ease), opacity ${durationMs}ms var(--mw-motion-ease)`,
          transform:
            active && !reducedMotion
              ? variant === "cut-impact"
                ? "scale(1.06)"
                : "translateX(8px)"
              : "none",
          opacity: active && !reducedMotion && variant === "soft" ? 0.55 : 1,
        }}
      >
        {children}
      </div>
      {active && !reducedMotion ? (
        <div className="mw-ui-scene-transition-fx" aria-hidden="true">
          <PixelFxCanvas
            effectId={resolved.effectId}
            paletteId={paletteId ?? resolved.paletteId}
            layer="all"
            loop={false}
            active={active}
            reducedMotion={reducedMotion}
            speed={resolved.speed}
            seed={triggerCountRef.current + 1}
            triggerKey={triggerCountRef.current}
            lightK={resolved.lightK}
            className="mw-ui-scene-transition-fx-canvas"
          />
        </div>
      ) : null}
    </div>
  );
}
