'use client';
import { useState, type CSSProperties } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type SceneLayerDescriptor = {
  id: string;
  src: string;
  alt?: string;
  zOrder: number;
  pivot?: { x: number; y: number };
  parallax?: { x: number; y: number };
  opacity?: number;
  visible?: boolean;
};

export type SceneBreakpointDescriptor = {
  id?: string;
  name?: string;
  minWidth?: number;
  maxWidth?: number;
  aspectRatio?: string;
  layerOverrides?: readonly {
    layerId: string;
    opacity?: number;
    pivot?: { x: number; y: number };
    parallax?: { x: number; y: number };
  }[];
};

export type LayeredSceneProps = {
  sceneId: string;
  label: string;
  layers: readonly SceneLayerDescriptor[];
  breakpoints?: readonly SceneBreakpointDescriptor[];
  viewportWidth?: number;
  staticFallback?: string;
  accessibilityFallback?: string;
  forceStatic?: boolean;
  autoPlay?: boolean;
  enableKeyboardCamera?: boolean;
  enablePointerParallax?: boolean;
  fx?: PixelFxProp;
  style?: CSSProperties;
  className?: string;
};

export function LayeredScene({
  sceneId,
  label,
  layers,
  staticFallback,
  accessibilityFallback,
  forceStatic = false,
  enableKeyboardCamera = true,
  enablePointerParallax = true,
  fx = "auto",
  style,
  className = "",
}: LayeredSceneProps) {
  const [camera, setCamera] = useState({ x: 0, y: 0 });
  const pfx = useComponentPixelFx({
    kind: "layered-scene",
    fx: forceStatic ? false : fx,
    placement: "background",
  });
  const sorted = [...layers]
    .filter((l) => l.visible !== false)
    .sort((a, b) => a.zOrder - b.zOrder);

  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={enableKeyboardCamera && !forceStatic ? 0 : undefined}
      data-scene-id={sceneId}
      data-static={forceStatic ? "true" : "false"}
      className={cn("mw-ui-layered-scene", className)}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      onPointerMove={(event) => {
        if (!enablePointerParallax || forceStatic) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        setCamera({
          x: Math.max(-1, Math.min(1, nx * 2)),
          y: Math.max(-1, Math.min(1, ny * 2)),
        });
      }}
      onPointerLeave={() => setCamera({ x: 0, y: 0 })}
      onKeyDown={(event) => {
        if (!enableKeyboardCamera || forceStatic) return;
        if (event.key === "ArrowLeft") {
          setCamera((c) => ({ ...c, x: Math.max(-1, c.x - 0.25) }));
        } else if (event.key === "ArrowRight") {
          setCamera((c) => ({ ...c, x: Math.min(1, c.x + 0.25) }));
        } else if (event.key === "ArrowUp") {
          setCamera((c) => ({ ...c, y: Math.max(-1, c.y - 0.25) }));
        } else if (event.key === "ArrowDown") {
          setCamera((c) => ({ ...c, y: Math.min(1, c.y + 0.25) }));
        } else if (event.key === "0") {
          setCamera({ x: 0, y: 0 });
        }
      }}
      style={{
        position: "relative",
        overflow: "hidden",
        background: "var(--mw-night-raised)",
        border: "2px solid var(--mw-border-strong)",
        ...style,
      }}
    >
      {pfx.layer}
      {forceStatic && (staticFallback || accessibilityFallback) ? (
        <img
          src={staticFallback ?? accessibilityFallback}
          alt={label}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      ) : (
        sorted.map((layer) => {
          const px = (layer.parallax?.x ?? 0) * 18 * camera.x;
          const py = (layer.parallax?.y ?? 0) * 12 * camera.y;
          return (
            <img
              key={layer.id}
              src={layer.src}
              alt={layer.alt ?? ""}
              data-layer-id={layer.id}
              data-z-order={String(layer.zOrder)}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                zIndex: layer.zOrder,
                opacity: layer.opacity ?? 1,
                transform: `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(1.04)`,
                transition: "transform 120ms ease-out",
                pointerEvents: "none",
              }}
            />
          );
        })
      )}
    </div>
  );
}
