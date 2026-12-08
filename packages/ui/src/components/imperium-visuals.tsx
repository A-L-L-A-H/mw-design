"use client";

import { useId, type HTMLAttributes, type ReactNode } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

type VisualProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  children?: ReactNode;
  decorative?: boolean;
  label?: string;
  fx?: PixelFxProp;
};

function Visual({
  className,
  decorative = true,
  label,
  fx = "auto",
  kind,
  children,
  ...props
}: VisualProps & { kind: "artwork-frame" | "brand-mark" }) {
  const titleId = useId();
  const pfx = useComponentPixelFx({ kind, fx, placement: "compact" });
  return (
    <div
      className={cn("mw-ui-imperium-visual", className)}
      data-kind={kind}
      aria-hidden={decorative || undefined}
      role={!decorative && label ? "img" : undefined}
      aria-labelledby={!decorative && label ? titleId : undefined}
      {...pfx.dataAttributes}
      {...props}
    >
      {pfx.layer}
      {!decorative && label ? <span id={titleId} className="mw-ui-visually-hidden">{label}</span> : null}
      {children}
    </div>
  );
}

export type SkinOrnamentProps = VisualProps & { variant?: "lunar" | "solar" | "void" };

export function SkinOrnament({ variant = "lunar", className, ...props }: SkinOrnamentProps) {
  return (
    <Visual
      kind="brand-mark"
      className={cn("mw-ui-skin-ornament", className)}
      data-variant={variant}
      {...props}
    >
      <svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true" focusable="false">
        <circle className="mw-ui-skin-ornament-ring" cx="60" cy="60" r="46" />
        <path className="mw-ui-skin-ornament-arc" d="M60 8 A52 52 0 0 1 112 60" />
        <path className="mw-ui-skin-ornament-arc" d="M60 112 A52 52 0 0 1 8 60" />
        <path className="mw-ui-skin-ornament-mark" d="M60 28 88 60 60 92 32 60Z" />
      </svg>
    </Visual>
  );
}

export type CutoutArtworkProps = VisualProps & { shape?: "arch" | "burst" | "shield" };

export function CutoutArtwork({ shape = "arch", className, ...props }: CutoutArtworkProps) {
  return (
    <Visual
      kind="artwork-frame"
      className={cn("mw-ui-cutout-artwork", className)}
      data-shape={shape}
      {...props}
    >
      <svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true" focusable="false">
        <path className="mw-ui-cutout-artwork-shape" d="M60 4 108 32v56L60 116 12 88V32Z" />
        <path className="mw-ui-cutout-artwork-detail" d="M60 18 94 39v42L60 102 26 81V39Z" />
      </svg>
    </Visual>
  );
}

export type LunarDiscArtProps = VisualProps & { phase?: "full" | "crescent" | "gibbous" };

export function LunarDiscArt({ phase = "full", className, ...props }: LunarDiscArtProps) {
  return (
    <Visual
      kind="artwork-frame"
      className={cn("mw-ui-lunar-disc-art", className)}
      data-phase={phase}
      {...props}
    >
      <svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true" focusable="false">
        <circle className="mw-ui-lunar-disc-art-halo" cx="60" cy="60" r="52" />
        <circle className="mw-ui-lunar-disc-art-disc" cx="60" cy="60" r="38" />
        <path className="mw-ui-lunar-disc-art-shadow" d="M60 22a38 38 0 0 1 0 76 30 30 0 0 0 0-76Z" />
      </svg>
    </Visual>
  );
}

export type DnaBrandLogoProps = VisualProps & { compact?: boolean };

export function DnaBrandLogo({ compact = false, className, ...props }: DnaBrandLogoProps) {
  return (
    <Visual
      kind="brand-mark"
      className={cn("mw-ui-dna-brand-logo", className)}
      data-compact={compact ? "true" : "false"}
      {...props}
    >
      <svg viewBox="0 0 120 40" width="100%" height="100%" aria-hidden="true" focusable="false">
        <path className="mw-ui-dna-brand-logo-strand" d="M24 4c28 10 28 22 0 32M36 4C8 14 8 26 36 36" />
        <path className="mw-ui-dna-brand-logo-rung" d="M24 12h12M20 20h20M24 28h12" />
        <path className="mw-ui-dna-brand-logo-wordmark" d="M58 12h44M58 20h32M58 28h40" />
      </svg>
    </Visual>
  );
}
