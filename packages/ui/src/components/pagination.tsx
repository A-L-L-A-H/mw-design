'use client';
import { Button } from "./button.js";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type PaginationProps = {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  fx?: PixelFxProp;
  className?: string;
  trailing?: React.ReactNode;
};

export function Pagination({
  page,
  pageCount,
  onPageChange,
  fx = "auto",
  className = "",
  trailing,
}: PaginationProps) {
  const safeCount = Math.max(1, pageCount);
  const safePage = Math.min(Math.max(1, page), safeCount);
  const pages = Array.from({ length: safeCount }, (_, i) => i + 1);
  const pfx = useComponentPixelFx({ kind: "pagination", fx });

  return (
    <nav
      aria-label="Pagination"
      className={cn("mw-ui-pagination", className)}
      {...pfx.dataAttributes}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.35rem",
        flexWrap: "wrap",
      }}
    >
      <Button
        size="xs"
        variant="outline"
        className="mw-ui-pagination-btn"
        fx={fx}
        type="button"
        disabled={safePage <= 1}
        onClick={() => onPageChange(safePage - 1)}
      >
        Previous
      </Button>
      {pages.map((p) => (
        <Button
          key={p}
          size="xs"
          variant={p === safePage ? "default" : "outline"}
          className="mw-ui-pagination-btn"
          fx={fx}
          aria-current={p === safePage ? "page" : undefined}
          type="button"
          onClick={() => onPageChange(p)}
        >
          {p}
        </Button>
      ))}
      <Button
        size="xs"
        variant="outline"
        className="mw-ui-pagination-btn"
        fx={fx}
        type="button"
        disabled={safePage >= safeCount}
        onClick={() => onPageChange(safePage + 1)}
      >
        Next
      </Button>
      {trailing ? (
        <span className="mw-ui-pagination-trailing">{trailing}</span>
      ) : null}
      <span className="mw-ui-pagination-info">Page {safePage} of {safeCount}</span>
    </nav>
  );
}
