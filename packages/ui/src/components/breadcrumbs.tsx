"use client";
import type { HTMLAttributes } from "react";
import React from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";
import { sanitizeUrl } from "../lib/sanitize-url.js";

export type BreadcrumbItem = {
  label: string;
  href?: string;
  current?: boolean;
  renderLink?: (href: string, label: string) => React.ReactNode;
};

export type BreadcrumbsProps = HTMLAttributes<HTMLElement> & {
  items: readonly BreadcrumbItem[];
  renderLink?: (item: BreadcrumbItem, index: number, className: string) => React.ReactNode;
  fx?: PixelFxProp;
};

export function Breadcrumbs({
  items,
  fx = "auto",
  className = "",
  ...rest
}: BreadcrumbsProps) {
  const pfx = useComponentPixelFx({ kind: "breadcrumbs", fx });
  return (
    <nav
      aria-label={rest["aria-label"] ?? "Breadcrumb"}
      className={cn("mw-ui-breadcrumbs", className)}
      data-slot="breadcrumbs"
      {...pfx.dataAttributes}
      {...pfx.handlers}
      {...rest}
    >
      {pfx.layer}
      <ol
        style={{
          listStyle: "none",
          margin: 0,
          padding: 0,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "0.35rem",
          fontSize: "0.82rem",
        }}
      >
        {items.map((item, idx) => {
          const safeHref = sanitizeUrl(item.href);
          const isCurrent = item.current || idx === items.length - 1;
          return (
            <li
              key={`${item.label}-${idx}`}
              style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
            >
              {idx > 0 ? (
                <span
                  aria-hidden="true"
                  style={{ color: "var(--mw-muted-foreground)" }}
                >
                  /
                </span>
              ) : null}
              {safeHref && !isCurrent ? (
                item.renderLink ? (
                  item.renderLink(safeHref, item.label)
                ) : (
                  <a
                    href={safeHref}
                    style={{
                      color: "var(--mw-muted-foreground)",
                      textDecoration: "underline",
                      textUnderlineOffset: "0.18em",
                    }}
                  >
                    {item.label}
                  </a>
                )
              ) : (
                <span
                  className={cn(
                    "mw-ui-breadcrumb-current",
                    !isCurrent && "mw-ui-breadcrumb-pending",
                  )}
                  aria-current={isCurrent ? "page" : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
