'use client';
import type { ReactNode } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type FilterFacet = {
  id: string;
  label: string;
  value: string;
};

export type FilterFacetBarProps = {
  facets: readonly FilterFacet[];
  onFacetRemove?: (id: string) => void;
  fx?: PixelFxProp;
  children?: ReactNode;
  className?: string;
};

export function FilterFacetBar({
  facets,
  onFacetRemove,
  fx = "auto",
  children,
  className = "",
}: FilterFacetBarProps) {
  const pfx = useComponentPixelFx({
    kind: "filter-facet-bar",
    fx,
    placement: "burst",
  });

  return (
    <div
      className={cn("mw-ui-filter-facet-bar", className)}
      {...pfx.dataAttributes}
      style={{
        position: "relative",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: "0.5rem",
      }}
    >
      {pfx.layer}
      {facets.map((facet) => (
        <span
          key={facet.id}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
            padding: "0.25rem 0.55rem",
            border: "1.5px solid var(--mw-border-strong)",
            background: "var(--mw-surface)",
            fontSize: "0.8rem",
            fontWeight: 600,
          }}
        >
          <span style={{ color: "var(--mw-muted-foreground)" }}>
            {facet.label}:
          </span>
          <span>{facet.value}</span>
          {onFacetRemove ? (
            <button
              type="button"
              aria-label={`Remove filter ${facet.label}: ${facet.value}`}
              onClick={(e) => {
                pfx.triggerBurst(e);
                onFacetRemove(facet.id);
              }}
              style={{
                border: "none",
                background: "transparent",
                color: "var(--mw-foreground)",
                cursor: "pointer",
                fontWeight: 700,
                padding: "0 0.15rem",
                lineHeight: 1,
              }}
            >
              ×
            </button>
          ) : null}
        </span>
      ))}
      {children}
    </div>
  );
}
