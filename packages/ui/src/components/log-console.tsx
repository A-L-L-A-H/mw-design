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
  defaultLevel?: "all" | LogConsoleLevel;
  defaultSource?: string;
  defaultSearch?: string;
  defaultDisplayMode?: "compact" | "terminal";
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
  defaultLevel = "all",
  defaultSource,
  defaultSearch = "",
  defaultDisplayMode = "compact",
  onRefresh,
  onClear,
  onCopyForAi,
  onToggleTerminal,
  fx = "auto",
  className = "",
}: LogConsoleProps) {
  const [levelFilter, setLevelFilter] = useState<"all" | LogConsoleLevel>(defaultLevel);
  const [sourceFilter, setSourceFilter] = useState(defaultSource ?? "all");
  const [search, setSearch] = useState(defaultSearch);
  const [terminalMode, setTerminalMode] = useState(defaultDisplayMode === "terminal");
  const pfx = useComponentPixelFx({
    kind: "log-console",
    fx,
    placement: "background",
  });

  const visibleEntries = useMemo(
    () =>
      entries.filter((entry) => {
        if (levelFilter !== "all" && entry.level !== levelFilter) return false;
        if (sourceFilter !== "all" && entry.source !== sourceFilter) return false;
        const needle = search.trim().toLowerCase();
        return !needle ||
          `${entry.message} ${entry.detail ?? ""}`.toLowerCase().includes(needle);
      }),
    [entries, levelFilter, sourceFilter, search],
  );
  const sources = useMemo(
    () => [...new Set(entries.map((entry) => entry.source))].sort(),
    [entries],
  );
  const errorCount = entries.filter((entry) => entry.level === "error").length;
  const warnCount = entries.filter((entry) => entry.level === "warn").length;

  return (
    <section
      data-slot="log-console"
      data-display-mode={terminalMode ? "terminal" : "compact"}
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
          <div style={{ display: "flex", gap: "0.5rem", fontSize: "0.8rem" }}>
            <span>{errorCount} err</span>
            <span>{warnCount} warn</span>
          </div>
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
              aria-label={level === "all" ? "Filter by log level" : undefined}
              type="button"
              onClick={() => setLevelFilter(level)}
            >
              {level.toUpperCase()}
            </Button>
          ))}
          <label>
            <span className="mw-ui-sr-only">Filter by log source</span>
            <select
              aria-label="Filter by log source"
              value={sourceFilter}
              onChange={(event) => setSourceFilter(event.target.value)}
            >
              <option value="all">All sources</option>
              {sources.map((source) => (
                <option key={source} value={source}>{source}</option>
              ))}
            </select>
          </label>
          <input
            type="search"
            aria-label="Search logs"
            placeholder="Search logs"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Button
            size="xs"
            variant="outline"
            type="button"
            onClick={() => {
              setTerminalMode((v) => {
                onToggleTerminal?.(!v);
                return !v;
              });
            }}
          >
            {terminalMode ? "Compact view" : "Terminal view"}
          </Button>
          {onRefresh ? (
            <Button size="xs" variant="outline" type="button" aria-label="Refresh logs" onClick={onRefresh}>
              Refresh
            </Button>
          ) : null}
          {onClear ? (
            <Button size="xs" variant="outline" type="button" aria-label="Clear logs" onClick={onClear}>
              Clear
            </Button>
          ) : null}
          {onCopyForAi ? (
            <Button size="xs" variant="magenta" type="button" onClick={() => onCopyForAi(visibleEntries)}>
              {copyStatus === "copied" ? "Copied for AI" : "Copy for AI"}
            </Button>
          ) : null}
        </div>
      </header>

      {visibleEntries.length === 0 ? (
        <p style={{ margin: 0, fontSize: "0.82rem", opacity: 0.75 }}>
          {loading ? "Loading log entries…" : emptyMessage}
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
              <div>
                {terminalMode ? `[${entry.level}] [${entry.source}] ` : null}
                {entry.message}
              </div>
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
