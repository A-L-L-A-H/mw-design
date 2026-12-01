'use client';
import { useState, type HTMLAttributes, type ReactNode } from "react";
import { PixelFxComponentLayer } from "../pixelfx.js";
import {
  resolveComponentPixelFx,
  type EmpirePaletteId,
  type PixelFxEffectId,
} from "../pixelfx-registry.js";

export interface SectionRibbonProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  number?: string;
  accent?: "magenta" | "cyan" | "yellow";
  surface?: "paper" | "ink";
  frame?: "line" | "torn" | "scuffed" | "grunge";
  size?: "sm" | "md" | "lg";
  treatment?: "display" | "brush";
  headingLevel?: 2 | 3 | 4 | 5;
  action?: ReactNode;
  fx?: PixelFxEffectId | "auto" | false;
  fxPalette?: EmpirePaletteId;
  fxTrigger?: "hover" | "always";
}

export function SectionRibbon({
  title,
  number,
  accent = "magenta",
  surface = "paper",
  frame = "line",
  size = "md",
  treatment = "display",
  headingLevel = 3,
  action,
  fx = "auto",
  fxPalette,
  fxTrigger = "hover",
  className,
  onMouseEnter,
  onMouseLeave,
  ...props
}: SectionRibbonProps) {
  const [hovered, setHovered] = useState(false);
  const autoFx = resolveComponentPixelFx("section-ribbon", accent);
  const resolvedEffectId =
    fx === false ? null : fx === "auto" ? autoFx.effectId : fx;
  const fxActive = Boolean(
    resolvedEffectId && (fxTrigger === "always" || hovered),
  );
  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4" | "h5";

  return (
    <div
      className={
        className ? `mw-ui-section-ribbon ${className}` : "mw-ui-section-ribbon"
      }
      data-accent={accent}
      data-surface={surface}
      data-frame={frame}
      data-size={size}
      data-treatment={treatment}
      data-pixelfx={resolvedEffectId ?? undefined}
      data-pixelfx-ready={resolvedEffectId ? "true" : undefined}
      onMouseEnter={(event) => {
        if (resolvedEffectId && fxTrigger === "hover") setHovered(true);
        onMouseEnter?.(event);
      }}
      onMouseLeave={(event) => {
        if (resolvedEffectId && fxTrigger === "hover") setHovered(false);
        onMouseLeave?.(event);
      }}
      {...props}
    >
      {resolvedEffectId ? (
        <PixelFxComponentLayer
          effectId={resolvedEffectId}
          paletteId={fxPalette ?? autoFx.paletteId}
          layer={autoFx.layer}
          loop
          active={fxActive}
          speed={autoFx.speed}
          seed={autoFx.seed}
          lightK={autoFx.lightK}
          placement="background"
        />
      ) : null}
      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
        {number ? <span className="mw-ui-section-ribbon-num">{number}</span> : null}
        <Heading className="mw-ui-section-ribbon-title">{title}</Heading>
      </div>
      {action ? <div>{action}</div> : null}
    </div>
  );
}
