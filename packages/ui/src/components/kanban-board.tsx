"use client";

import {
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "./dropdown-menu.js";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../lib/cn.js";

export type KanbanCard = {
  id: string;
  title: string;
  detail?: string;
};

export type KanbanColumn = {
  id: string;
  title: string;
  count?: number;
  emptyState?: ReactNode;
  cards?: readonly KanbanCard[];
};

export type KanbanBoardProps = Omit<ComponentProps<"div">, "children"> & {
  columns: readonly KanbanColumn[];
  onCardAction?: (cardId: string, columnId: string) => void;
  onCardMove?: (
    cardId: string,
    fromColumnId: string,
    toColumnId: string,
  ) => void;
  fx?: PixelFxProp;
};

export function KanbanBoard({
  columns,
  className,
  onCardAction,
  onCardMove,
  fx = "auto",
  style,
  ...props
}: KanbanBoardProps) {
  // ISS-0050 (WCAG 2.2 SC 2.5.7): the per-card "Move to lane" menu is the
  // single-pointer alternative to dragging; every menu move is announced
  // through this polite status so the outcome is not conveyed by position
  // alone.
  const [moveAnnouncement, setMoveAnnouncement] = useState("");
  // ISS-0054: restore the component-level PixelFX wiring lost in the rewrite.
  const pfx = useComponentPixelFx({
    kind: "kanban-board",
    fx,
    placement: "background",
  });

  const handleCardKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    cardId: string,
    columnIndex: number,
    columnId: string,
  ) => {
    if (!onCardMove) return;
    if (event.key === "ArrowLeft" && columnIndex > 0) {
      event.preventDefault();
      onCardMove(cardId, columnId, columns[columnIndex - 1].id);
    } else if (event.key === "ArrowRight" && columnIndex < columns.length - 1) {
      event.preventDefault();
      onCardMove(cardId, columnId, columns[columnIndex + 1].id);
    }
  };

  return (
    <div
      className={cn("mw-ui-kanban", className)}
      data-slot="kanban-board"
      role="group"
      {...pfx.dataAttributes}
      {...pfx.handlers}
      style={{ position: "relative", ...style }}
      {...props}
    >
      {pfx.layer}
      {columns.map((column, columnIndex) => {
        const targetColumns = columns.filter(
          (candidate) => candidate.id !== column.id,
        );
        return (
          <section
            aria-label={column.title}
            className="mw-ui-kanban-column"
            key={column.id}
          >
            <header className="mw-ui-kanban-column-header">
              <h3 className="mw-ui-kanban-column-title">{column.title}</h3>
              {column.count !== undefined ? (
                <span className="mw-ui-kanban-column-count">{column.count}</span>
              ) : null}
            </header>
            <div className="mw-ui-kanban-column-body">
              {column.cards?.length ? (
                column.cards.map((card) => (
                  <div className="mw-ui-kanban-card" key={card.id}>
                    <button
                      aria-keyshortcuts={
                        onCardMove ? "ArrowLeft ArrowRight" : undefined
                      }
                      className="mw-ui-kanban-card-main"
                      data-slot="kanban-card"
                      onClick={() => onCardAction?.(card.id, column.id)}
                      onKeyDown={(event) =>
                        handleCardKeyDown(
                          event,
                          card.id,
                          columnIndex,
                          column.id,
                        )
                      }
                      type="button"
                    >
                      <span className="mw-ui-kanban-card-title">
                        {card.title}
                      </span>
                      {card.detail ? (
                        <span className="mw-ui-kanban-card-detail">
                          {card.detail}
                        </span>
                      ) : null}
                    </button>
                    {onCardMove && targetColumns.length > 0 ? (
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          aria-label={`Move ${card.title} to another lane`}
                          className="mw-ui-kanban-card-move"
                        >
                          <svg
                            aria-hidden="true"
                            fill="currentColor"
                            focusable="false"
                            viewBox="0 0 16 16"
                          >
                            <circle cx="3.25" cy="8" r="1.4" />
                            <circle cx="8" cy="8" r="1.4" />
                            <circle cx="12.75" cy="8" r="1.4" />
                          </svg>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Move to lane</DropdownMenuLabel>
                          {targetColumns.map((target) => (
                            <DropdownMenuItem
                              key={target.id}
                              onSelect={() => {
                                onCardMove(card.id, column.id, target.id);
                                setMoveAnnouncement(
                                  `Moved ${card.title} to ${target.title}`,
                                );
                              }}
                            >
                              {target.title}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    ) : null}
                  </div>
                ))
              ) : (
                <div className="mw-ui-kanban-empty">
                  {column.emptyState ?? "No records"}
                </div>
              )}
            </div>
          </section>
        );
      })}
      <span aria-live="polite" className="mw-ui-visually-hidden" role="status">
        {moveAnnouncement}
      </span>
    </div>
  );
}
