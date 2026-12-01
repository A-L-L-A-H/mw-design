'use client';
import type { HTMLAttributes } from "react";
import { Badge } from "./badge.js";
import { Button } from "./button.js";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type KanbanCardItem = {
  id: string;
  title: string;
  detail?: string;
  badge?: string;
  actionLabel?: string;
};

export type KanbanColumn = {
  id: string;
  title: string;
  count?: number;
  cards?: readonly KanbanCardItem[];
  emptyState?: string;
};

export type KanbanBoardProps = HTMLAttributes<HTMLDivElement> & {
  columns: readonly KanbanColumn[];
  onCardAction?: (cardId: string, columnId: string) => void;
  onCardMove?: (cardId: string, fromColumnId: string, toColumnId: string) => void;
  fx?: PixelFxProp;
};

export function KanbanBoard({
  columns,
  onCardAction,
  fx = "auto",
  className = "",
  ...rest
}: KanbanBoardProps) {
  const pfx = useComponentPixelFx({
    kind: "kanban-board",
    fx,
    placement: "background",
  });
  return (
    <div
      role="region"
      className={cn("mw-ui-kanban", className)}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      style={{
        position: "relative",
        display: "grid",
        gridTemplateColumns: `repeat(auto-fit, minmax(15rem, 1fr))`,
        gap: "0.85rem",
        alignItems: "start",
        ...rest.style,
      }}
      {...rest}
    >
      {pfx.layer}
      {columns.map((column) => {
        const cards = column.cards ?? [];
        const displayCount = column.count ?? cards.length;
        return (
          <section
            key={column.id}
            aria-label={column.title}
            className="mw-ui-kanban-column"
            style={{
              display: "grid",
              gap: "0.65rem",
              padding: "0.85rem",
              border: "var(--mw-frame-width, 1.5px) solid var(--mw-border)",
              background: "var(--mw-surface-muted)",
            }}
          >
            <header
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.5rem",
              }}
            >
              <h4 style={{ margin: 0, fontSize: "0.9rem", fontWeight: 700 }}>
                {column.title}
              </h4>
              <Badge size="sm">{displayCount}</Badge>
            </header>
            {cards.length === 0 ? (
              <p
                style={{
                  margin: 0,
                  padding: "0.85rem",
                  border: "1px dashed var(--mw-border)",
                  color: "var(--mw-muted-foreground)",
                  fontSize: "0.82rem",
                }}
              >
                {column.emptyState ?? "No items in this column."}
              </p>
            ) : (
              <ul
                style={{
                  listStyle: "none",
                  margin: 0,
                  padding: 0,
                  display: "grid",
                  gap: "0.55rem",
                }}
              >
                {cards.map((card) => (
                  <li
                    key={card.id}
                    style={{
                      display: "grid",
                      gap: "0.4rem",
                      padding: "0.75rem",
                      border: "1px solid var(--mw-border)",
                      background: "var(--mw-surface)",
                      boxShadow: "var(--mw-shadow-ink)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "0.4rem",
                      }}
                    >
                      <strong style={{ fontSize: "0.88rem" }}>
                        {card.title}
                      </strong>
                      {card.badge ? (
                        <Badge size="sm" variant="primary">
                          {card.badge}
                        </Badge>
                      ) : null}
                    </div>
                    {card.detail ? (
                      <p
                        style={{
                          margin: 0,
                          fontSize: "0.8rem",
                          color: "var(--mw-muted-foreground)",
                        }}
                      >
                        {card.detail}
                      </p>
                    ) : null}
                    {onCardAction ? (
                      <div>
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => onCardAction(card.id, column.id)}
                        >
                          {card.actionLabel ?? "Inspect card"}
                        </Button>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
