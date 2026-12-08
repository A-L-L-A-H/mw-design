"use client";
import type { HTMLAttributes, ReactNode } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type PageHeaderTreatment = "display" | "brush";

export type PageHeaderProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
  title: ReactNode;
  accentTitle?: ReactNode;
  accent?: "magenta" | "cyan" | "yellow" | "violet";
  description?: ReactNode;
  breadcrumbs?: ReactNode;
  actions?: ReactNode;
  treatment?: PageHeaderTreatment;
  scale?: "default" | "hero";
  headingLevel?: 1 | 2 | 3 | 4;
  fx?: PixelFxProp;
};

const accentColorMap = {
  magenta: "var(--mw-magenta)",
  cyan: "var(--mw-cyan)",
  yellow: "var(--mw-yellow)",
  violet: "var(--mw-violet)",
};

export function PageHeader({
  title,
  accentTitle,
  accent = "magenta",
  description,
  actions,
  treatment = "display",
  scale = "default",
  headingLevel = 1,
  fx = "auto",
  className = "",
  ...rest
}: PageHeaderProps) {
  const Heading = `h${headingLevel}` as const;
  const pfx = useComponentPixelFx({
    kind: "page-header",
    variant: accent,
    fx,
    placement: "background",
  });

  return (
    <header
      className={cn("mw-ui-page-header", className)}
      data-scale={scale}
      data-treatment={treatment}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      style={{
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: "0.75rem",
        paddingBottom: "0.65rem",
        borderBottom: "var(--mw-frame-width, 1.5px) solid var(--mw-border)",
        ...rest.style,
      }}
      data-accent={accent}
      {...rest}
    >
      {pfx.layer}
      <div style={{ display: "grid", gap: "0.25rem", minWidth: 0 }}>
        <Heading
          className={cn("mw-ui-page-header-title", treatment === "brush" && "mw-ui-page-header-title-accent")}
          style={{
            margin: 0,
            fontFamily:
              treatment === "brush"
                ? "var(--mw-font-brush)"
                : "var(--mw-font-display)",
            fontSize: headingLevel === 1 ? "2.25rem" : headingLevel === 2 ? "1.65rem" : "1.3rem",
            lineHeight: 1.05,
            letterSpacing: "0.02em",
            textTransform: "uppercase",
          }}
        >
          <span>{title}</span>
          {accentTitle ? (
            <>
              {" "}
              <span style={{ color: accentColorMap[accent] }}>
                {accentTitle}
              </span>
            </>
          ) : null}
        </Heading>
        {description ? (
          <p
            style={{
              margin: 0,
              fontSize: "0.86rem",
              color: "var(--mw-muted-foreground)",
            }}
          >
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          {actions}
        </div>
      ) : null}
    </header>
  );
}
