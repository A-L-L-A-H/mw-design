"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { PixelFxCanvas } from "../pixelfx.js";
import {
  resolveSceneTransitionFx,
  type EmpirePaletteId,
} from "../pixelfx-registry.js";
import { cn } from "../lib/cn.js";
import { useReducedMotion } from "../lib/use-reduced-motion.js";

export type ComicTransitionVariant =
  "ink-wipe" | "panel-reveal" | "cut-impact" | "soft";
export type ComicTransitionState =
  "idle" | "entering" | "entered" | "cancelled";

export interface SceneTransitionProps {
  readonly variant?: ComicTransitionVariant;
  readonly active?: boolean;
  readonly durationMs?: number;
  readonly reducedMotion?: boolean;
  readonly onComplete?: () => void;
  readonly children: ReactNode;
  readonly paletteId?: EmpirePaletteId;
  readonly className?: string;
  readonly style?: CSSProperties;
}

export function ComicSceneTransition({
  variant = "panel-reveal",
  active = true,
  durationMs = 280,
  reducedMotion,
  onComplete,
  children,
  paletteId,
  className,
  style,
}: SceneTransitionProps) {
  const effectiveReducedMotion = useReducedMotion(reducedMotion);
  const resolvedFx = resolveSceneTransitionFx(variant);
  const [state, setState] = useState<ComicTransitionState>(
    effectiveReducedMotion || !active ? "entered" : "entering",
  );
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const cancel = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setState("entered");
  }, []);

  useEffect(() => {
    if (effectiveReducedMotion || !active || durationMs <= 0) {
      setState("entered");
      onCompleteRef.current?.();
      return;
    }
    setState("entering");
    timerRef.current = setTimeout(
      () => {
        timerRef.current = null;
        setState("entered");
        onCompleteRef.current?.();
      },
      Math.min(durationMs, 1500),
    );
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [active, durationMs, effectiveReducedMotion]);

  return (
    <div
      className={cn("mw-ui-comic-transition", className)}
      data-transition-variant={variant}
      data-transition-state={state}
      data-reduced-motion={effectiveReducedMotion ? "true" : "false"}
      data-pixelfx={
        effectiveReducedMotion || state === "entered" ? "none" : resolvedFx.effectId
      }
      data-pixelfx-ready="true"
      onPointerDown={state === "entering" ? cancel : undefined}
      onKeyDown={state === "entering" ? cancel : undefined}
      style={{
        opacity: 1,
        visibility: "visible",
        transition: effectiveReducedMotion
          ? "none"
          : `transform ${Math.min(durationMs, 1500)}ms ease-out`,
        ...style,
      }}
    >
      {!effectiveReducedMotion && state === "entering" ? (
        <div className="mw-ui-scene-transition-fx" aria-hidden="true">
          <PixelFxCanvas
            effectId={resolvedFx.effectId}
            paletteId={resolvedFx.paletteId}
            layer="all"
            active
            reducedMotion={effectiveReducedMotion}
            speed={resolvedFx.speed}
            seed={Math.max(1, Math.round(durationMs))}
            triggerKey={Math.max(1, Math.round(durationMs))}
            lightK={resolvedFx.lightK}
            className="mw-ui-scene-transition-fx-canvas"
          />
        </div>
      ) : null}
      {children}
    </div>
  );
}
