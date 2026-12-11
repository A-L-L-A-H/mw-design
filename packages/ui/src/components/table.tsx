"use client";

import type {
  HTMLAttributes,
  TableHTMLAttributes,
  TdHTMLAttributes,
  ThHTMLAttributes,
  KeyboardEvent,
} from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type TableDensity = "comfortable" | "compact";

export type TableProps = TableHTMLAttributes<HTMLTableElement> & {
  density?: TableDensity;
  scrollLabel?: string;
  fx?: PixelFxProp;
  keyboardScroll?: boolean;
};

export function Table({
  density = "comfortable",
  scrollLabel,
  fx = "auto",
  className = "",
  children,
  keyboardScroll = false,
  style,
  ...rest
}: TableProps) {
  const pfx = useComponentPixelFx({
    kind: "table",
    fx,
    placement: "background",
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!keyboardScroll && !scrollLabel) return;
    // Never steal arrow keys from editable or interactive descendants.
    if (event.target !== event.currentTarget) return;
    const target = event.currentTarget;
    const { scrollLeft, scrollWidth, clientWidth } = target;
    const maxScroll = scrollWidth - clientWidth;

    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        target.scrollBy({ left: 100, behavior: "auto" });
        break;
      case "ArrowLeft":
        event.preventDefault();
        target.scrollBy({ left: -100, behavior: "auto" });
        break;
      case "End":
        event.preventDefault();
        target.scrollTo({ left: maxScroll, behavior: "auto" });
        break;
      case "Home":
        event.preventDefault();
        target.scrollTo({ left: 0, behavior: "auto" });
        break;
      default:
        break;
    }
  };

  return (
    <div
      className="mw-ui-table-wrap"
      data-slot="table-wrap"
      data-keyboard-scroll={keyboardScroll ? "true" : undefined}
      role={scrollLabel ? "region" : undefined}
      aria-label={scrollLabel}
      tabIndex={scrollLabel || keyboardScroll ? 0 : undefined}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      onKeyDown={handleKeyDown}
      style={{
        position: "relative",
        overflowX: "auto",
        border: "var(--mw-frame-width, 1.5px) solid var(--mw-border)",
        background: "var(--mw-surface)",
      }}
    >
      {pfx.layer}
      <table
        className={cn("mw-ui-table", className)}
        data-density={density}
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: density === "compact" ? "0.82rem" : "0.9rem",
          textAlign: "left",
          ...style,
        }}
        {...rest}
      >
        {children}
      </table>
    </div>
  );
}

export function TableHead({
  className = "",
  style,
  ...rest
}: HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead
      className={`mw-ui-table-head ${className}`.trim()}
      style={{
        background: "var(--mw-surface-muted)",
        borderBottom: "var(--mw-frame-width, 1.5px) solid var(--mw-border)",
        ...style,
      }}
      {...rest}
    />
  );
}

export function TableBody({
  className = "",
  ...rest
}: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={`mw-ui-table-body ${className}`.trim()} {...rest} />;
}

export function TableRow({
  className = "",
  style,
  ...rest
}: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={`mw-ui-table-row ${className}`.trim()}
      style={{
        borderBottom: "1px solid var(--mw-border)",
        ...style,
      }}
      {...rest}
    />
  );
}

export function TableHeader({
  className = "",
  style,
  ...rest
}: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={`mw-ui-table-header ${className}`.trim()}
      style={{
        padding: "0.65rem 0.85rem",
        fontWeight: 700,
        fontSize: "0.78rem",
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        color: "var(--mw-muted-foreground)",
        ...style,
      }}
      {...rest}
    />
  );
}

export function TableCell({
  className = "",
  style,
  ...rest
}: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      className={`mw-ui-table-cell ${className}`.trim()}
      style={{
        padding: "0.6rem 0.85rem",
        verticalAlign: "middle",
        ...style,
      }}
      {...rest}
    />
  );
}

export function TableCaption({
  className = "",
  style,
  ...rest
}: HTMLAttributes<HTMLTableCaptionElement>) {
  return (
    <caption
      className={`mw-ui-table-caption ${className}`.trim()}
      style={{
        padding: "0.5rem 0.85rem",
        fontSize: "0.85rem",
        fontWeight: 600,
        color: "var(--mw-muted-foreground)",
        textAlign: "left",
        ...style,
      }}
      {...rest}
    />
  );
}
