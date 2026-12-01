'use client';
import { forwardRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { JaggedBorderSvg, PixelFxComponentLayer } from "../pixelfx.js";
import {
  resolveComponentPixelFx,
  type EmpirePaletteId,
  type PixelFxEffectId,
} from "../pixelfx-registry.js";

export interface PanelProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title?: ReactNode;
  description?: string;
  surface?: "default" | "paper" | "ink";
  frame?: "line" | "torn" | "scuffed" | "grunge";
  density?: "micro" | "compact" | "comfortable" | "spacious";
  headingLevel?: 2 | 3 | 4 | 5;
  actions?: ReactNode;
  jagged?: boolean;
  jaggedColor?: string;
  fxAura?: PixelFxEffectId | "auto" | false;
  fxPalette?: EmpirePaletteId;
  fxTrigger?: "always" | "hover";
  contentClassName?: string;
}

const PANEL_SURFACE_BORDER_COLOR: Record<"default" | "paper" | "ink", string> = {
  default: "var(--mw-cyan)",
  paper: "var(--mw-yellow)",
  ink: "var(--mw-magenta)",
};

export const Panel = forwardRef<HTMLElement, PanelProps>(
  function Panel(
    {
      title,
      description,
      surface = "default",
      frame = "line",
      density = "comfortable",
      headingLevel = 3,
      actions,
      jagged = true,
      jaggedColor,
      fxAura = "auto",
      fxPalette,
      fxTrigger,
      contentClassName,
      className,
      children,
      onMouseEnter,
      onMouseLeave,
      ...props
    }: PanelProps,
    ref,
  ) {
  const [hovered, setHovered] = useState(false);
  const autoFx = resolveComponentPixelFx(
    "panel",
    surface === "ink" ? "ink" : frame,
  );
  const resolvedEffectId =
    fxAura === false ? null : fxAura === "auto" ? autoFx.effectId : fxAura;
  const effectiveTrigger = fxTrigger ?? (surface === "ink" ? "always" : "hover");
  const resolvedBorderColor = jaggedColor ?? PANEL_SURFACE_BORDER_COLOR[surface];
  const fxActive = Boolean(
    resolvedEffectId && (effectiveTrigger === "always" || hovered),
  );
  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4" | "h5";

  return (
    <section
      ref={ref}
      className={className ? `mw-ui-panel ${className}` : "mw-ui-panel"}
      data-surface={surface}
      data-frame={frame}
      data-density={density}
      data-jagged={jagged ? "true" : undefined}
      data-pixelfx={resolvedEffectId ?? undefined}
      data-pixelfx-ready={resolvedEffectId ? "true" : undefined}
      onMouseEnter={(event) => {
        if (resolvedEffectId && effectiveTrigger === "hover") setHovered(true);
        onMouseEnter?.(event);
      }}
      onMouseLeave={(event) => {
        if (resolvedEffectId && effectiveTrigger === "hover") setHovered(false);
        onMouseLeave?.(event);
      }}
      {...props}
    >
      {jagged ? <JaggedBorderSvg color={resolvedBorderColor} /> : null}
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
      {title || description || actions ? (
        <header className="mw-ui-panel-header">
          <div>
            {title ? <Heading className="mw-ui-panel-title">{title}</Heading> : null}
            {description ? (
              <p className="mw-ui-panel-description">{description}</p>
            ) : null}
          </div>
          {actions ? <div>{actions}</div> : null}
        </header>
      ) : null}
      <div className={contentClassName ? `mw-ui-panel-content ${contentClassName}` : "mw-ui-panel-content"}>
        {children}
      </div>
    </section>
  );
}
);
