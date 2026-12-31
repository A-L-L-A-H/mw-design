'use client';
import { forwardRef, useState, type ReactNode } from "react";
import { PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentPixelFx } from "../pixelfx-registry.js";

export type ComicPanelProps = {
  panelNumber?: string;
  kicker?: string;
  title?: string;
  surface?: "paper" | "ink" | "default";
  frame?: string;
  accent?: "magenta" | "cyan" | "yellow";
  halftone?: boolean;
  /** Heading tag for the panel title; h4 keeps the historical default. */
  headingLevel?: 1 | 2 | 3 | 4 | 5;
  actions?: ReactNode;
  children?: ReactNode;
  fx?: boolean | "auto";
  className?: string;
};

export const ComicPanel = forwardRef<HTMLElement, ComicPanelProps>(
  function ComicPanel(
    {
      panelNumber,
      kicker,
      title,
      surface = "paper",
      frame,
      accent = "magenta",
      halftone = false,
      headingLevel = 4,
      actions,
      children,
      fx = "auto",
      className = "",
    },
    ref
  ) {
  const Heading = `h${headingLevel}` as "h1" | "h2" | "h3" | "h4" | "h5";
    const [hovered, setHovered] = useState(false);
  const fxEnabled = fx !== false;
  const resolvedFx = resolveComponentPixelFx(
    "panel",
    surface === "ink" ? "ink" : accent,
  );
  const accentColor =
    accent === "cyan"
      ? "var(--mw-cyan)"
      : accent === "yellow"
        ? "var(--mw-yellow)"
        : "var(--mw-magenta)";
  const bg =
    surface === "ink"
      ? "var(--mw-night)"
      : surface === "paper"
        ? "var(--mw-paper)"
        : "var(--mw-surface)";
  const fg = surface === "ink" ? "var(--mw-moon)" : "var(--mw-ink)";

  return (
    <section
      ref={ref}
      className={`mw-ui-comic-panel ${className}`.trim()}
      data-pixelfx={fxEnabled ? resolvedFx.effectId : "none"}
      data-pixelfx-ready="true"
      data-surface={surface}
      data-frame={frame}
      data-accent={accent}
      data-halftone={halftone ? "true" : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        overflow: "hidden",
        display: "grid",
        gap: "0.85rem",
        padding: "1.1rem",
        border: "2.5px solid var(--mw-border-strong)",
        background: bg,
        color: fg,
        boxShadow: `5px 5px 0 0 ${accentColor}`,
      }}
    >
      {fxEnabled ? (
        <PixelFxComponentLayer
          effectId={resolvedFx.effectId}
          paletteId={resolvedFx.paletteId}
          layer={resolvedFx.layer}
          loop
          active={hovered}
          speed={resolvedFx.speed}
          seed={resolvedFx.seed}
          lightK={resolvedFx.lightK}
          placement="background"
        />
      ) : null}
      <header
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.65rem",
          borderBottom: "1.5px solid currentColor",
          paddingBottom: "0.55rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          {panelNumber ? (
            <span
              style={{
                padding: "0.15rem 0.45rem",
                background: accentColor,
                color:
                  accent === "magenta"
                    ? "var(--mw-on-magenta)"
                    : "var(--mw-on-accent)",
                fontFamily: "var(--mw-font-mono)",
                fontWeight: 700,
                fontSize: "0.75rem",
                className: "mw-ui-comic-panel-num",
              } as React.CSSProperties}
            >
              {panelNumber}
            </span>
          ) : null}
          <div>
            {kicker ? (
              <div
                style={{
                  fontSize: "0.75rem",
                  letterSpacing: "0.1em",
                  fontWeight: 700,
                  opacity: 0.78,
                }}
              >
                {kicker}
              </div>
            ) : null}
            {title ? (
              <Heading
                style={{
                  margin: 0,
                  fontFamily: "var(--mw-font-display)",
                  fontSize: "1.2rem",
                  letterSpacing: "0.03em",
                }}
              >
                {title}
              </Heading>
            ) : null}
          </div>
        </div>
        {actions}
      </header>
      <div style={{ position: "relative", zIndex: 2 }}>{children}</div>
    </section>
  );
}

);
export const MangaFrame = forwardRef<HTMLDivElement, ComicPanelProps>(
  function MangaFrame(
    {
      panelNumber,
      kicker,
      title,
      surface = "paper",
      frame,
      accent = "magenta",
      halftone = false,
      headingLevel = 4,
      actions,
      children,
      fx = "auto",
      className = "",
    },
    ref
  ) {
    const Heading = `h${headingLevel}` as "h1" | "h2" | "h3" | "h4" | "h5";
    const [hovered, setHovered] = useState(false);
    const fxEnabled = fx !== false;
    const resolvedFx = resolveComponentPixelFx(
      "panel",
      surface === "ink" ? "ink" : accent,
    );
    const accentColor =
      accent === "cyan"
        ? "var(--mw-cyan)"
        : accent === "yellow"
          ? "var(--mw-yellow)"
          : "var(--mw-magenta)";
    const bg =
      surface === "ink"
        ? "var(--mw-night)"
        : surface === "paper"
          ? "var(--mw-paper)"
          : "var(--mw-surface)";
    const fg = surface === "ink" ? "var(--mw-moon)" : "var(--mw-ink)";

    return (
      <div
        ref={ref}
        className={`mw-ui-comic-panel mw-ui-manga-frame ${className}`.trim()}
        data-pixelfx={fxEnabled ? resolvedFx.effectId : "none"}
        data-pixelfx-ready="true"
        data-surface={surface}
        data-frame={frame}
        data-accent={accent}
        data-halftone={halftone ? "true" : undefined}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          position: "relative",
          overflow: "hidden",
          display: "grid",
          gap: "0.85rem",
          padding: "1.1rem",
          border: "2.5px solid var(--mw-border-strong)",
          background: bg,
          color: fg,
          boxShadow: `5px 5px 0 0 ${accentColor}`,
        }}
      >
        {fxEnabled ? (
          <PixelFxComponentLayer
            effectId={resolvedFx.effectId}
            paletteId={resolvedFx.paletteId}
            layer={resolvedFx.layer}
            loop
            active={hovered}
            speed={resolvedFx.speed}
            seed={resolvedFx.seed}
            lightK={resolvedFx.lightK}
            placement="background"
          />
        ) : null}
        <header
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.65rem",
            borderBottom: "1.5px solid currentColor",
            paddingBottom: "0.55rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            {panelNumber ? (
              <span
                className="mw-ui-comic-panel-num"
                style={{
                  padding: "0.15rem 0.45rem",
                  background: accentColor,
                  color:
                    accent === "magenta"
                      ? "var(--mw-on-magenta)"
                      : "var(--mw-on-accent)",
                  fontFamily: "var(--mw-font-mono)",
                  fontWeight: 700,
                  fontSize: "0.75rem",
                }}
              >
                {panelNumber}
              </span>
            ) : null}
            <div>
              {kicker ? (
                <div
                  style={{
                    fontSize: "0.75rem",
                    letterSpacing: "0.1em",
                    fontWeight: 700,
                    opacity: 0.78,
                  }}
                >
                  {kicker}
                </div>
              ) : null}
              {title ? (
                <Heading
                  style={{
                    margin: 0,
                    fontFamily: "var(--mw-font-display)",
                    fontSize: "1.2rem",
                    letterSpacing: "0.03em",
                  }}
                >
                  {title}
                </Heading>
              ) : null}
            </div>
          </div>
          {actions}
        </header>
        <div style={{ position: "relative", zIndex: 2 }}>{children}</div>
      </div>
    );
  }
);
export type MangaFrameProps = ComicPanelProps;
