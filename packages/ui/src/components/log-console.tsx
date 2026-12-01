'use client';
import { useMemo, useState } from "react";
import { Button } from "./button.js";
import { Badge } from "./badge.js";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type LogConsoleLevel = "info" | "warn" | "error" | "debug";

export type LogConsoleEntry = {
  id: string;
  timestamp: string;
  level: LogConsoleLevel;
  source: string;
  message: string;
  detail?: string;
};

export type LogConsoleProps = {
  title?: string;
  description?: string;
  entries: readonly LogConsoleEntry[];
  copyStatus?: "idle" | "copied" | "error";
  emptyMessage?: string;
  loading?: boolean;
  onRefresh?: () => void;
  onClear?: () => void;
  onCopyForAi?: (visible: readonly LogConsoleEntry[]) => void;
  onToggleTerminal?: (visible: boolean) => void;
  fx?: PixelFxProp;
  className?: string;
};

const levelVariant: Record<
  LogConsoleLevel,
  "default" | "cyan" | "warning" | "destructive"
> = {
  debug: "default",
  info: "cyan",
  warn: "warning",
  error: "destructive",
};

export function LogConsole({
  title = "Log Console",
  description,
  entries,
  copyStatus = "idle",
  emptyMessage = "No diagnostic log entries match the active filter.",
  loading = false,
  onRefresh,
  onClear,
  onCopyForAi,
  onToggleTerminal,
  fx = "auto",
  className = "",
}: LogConsoleProps) {
  const [levelFilter, setLevelFilter] = useState<"all" | LogConsoleLevel>("all");
  const [terminalMode, setTerminalMode] = useState(false);
  const pfx = useComponentPixelFx({
    kind: "log-console",
    fx,
    placement: "background",
  });

  const visibleEntries = useMemo(
    () =>
      levelFilter === "all"
        ? entries
        : entries.filter((entry) => entry.level === levelFilter),
    [entries, levelFilter],
  );

  return (
    <section
      className={cn("mw-ui-log-console", className)}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      style={{
        position: "relative",
        overflow: "hidden",
        display: "grid",
        gap: "0.75rem",
        padding: "1rem",
        border: "2px solid var(--mw-border-strong)",
        background: terminalMode ? "var(--mw-night-raised)" : "var(--mw-surface)",
        color: terminalMode ? "var(--mw-moon)" : "var(--mw-foreground)",
      }}
    >
      {pfx.layer}
      <header
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.5rem",
        }}
      >
        <div>
          <h4 style={{ margin: 0, fontSize: "0.96rem" }}>{title}</h4>
          {description ? (
            <small
              style={{
                color: terminalMode
                  ? "color-mix(in srgb, var(--mw-moon) 72%, transparent)"
                  : "var(--mw-muted-foreground)",
              }}
            >
              {description}
            </small>
          ) : null}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
          {(["all", "info", "warn", "error"] as const).map((level) => (
            <Button
              key={level}
              size="xs"
              variant={levelFilter === level ? "default" : "outline"}
              onClick={() => setLevelFilter(level)}
            >
              {level.toUpperCase()}
            </Button>
          ))}
          <Button
            size="xs"
            variant="outline"
            onClick={() => setTerminalMode((v) => !v)}
          >
            {terminalMode ? "Compact view" : "Terminal view"}
          </Button>
          {onRefresh ? (
            <Button size="xs" variant="outline" onClick={onRefresh}>
              Refresh
            </Button>
          ) : null}
          {onClear ? (
            <Button size="xs" variant="outline" onClick={onClear}>
              Clear
            </Button>
          ) : null}
          {onCopyForAi ? (
            <Button size="xs" variant="magenta" onClick={() => onCopyForAi(visibleEntries)}>
              {copyStatus === "copied" ? "Copied log" : "Copy for AI"}
            </Button>
          ) : null}
        </div>
      </header>

      {visibleEntries.length === 0 ? (
        <p style={{ margin: 0, fontSize: "0.82rem", opacity: 0.75 }}>
          No diagnostic log entries match the active filter.
        </p>
      ) : (
        <ul
          style={{
            listStyle: "none",
            margin: 0,
            padding: 0,
            display: "grid",
            gap: "0.45rem",
            fontFamily: "var(--mw-font-mono)",
            fontSize: "0.78rem",
          }}
        >
          {visibleEntries.map((entry) => (
            <li
              key={entry.id}
              style={{
                padding: "0.5rem 0.65rem",
                border: "1px solid var(--mw-border)",
                background: terminalMode
                  ? "color-mix(in srgb, var(--mw-moon) 6%, transparent)"
                  : "var(--mw-surface-muted)",
                display: "grid",
                gap: "0.2rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "0.45rem",
                }}
              >
                <Badge size="sm" variant={levelVariant[entry.level]}>
                  {entry.level.toUpperCase()}
                </Badge>
                <span style={{ opacity: 0.72 }}>{entry.source}</span>
                <span style={{ opacity: 0.6 }}>{entry.timestamp}</span>
              </div>
              <div>{entry.message}</div>
              {entry.detail ? (
                <small style={{ opacity: 0.75 }}>{entry.detail}</small>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
