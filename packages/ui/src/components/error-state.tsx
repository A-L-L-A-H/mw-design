'use client';
import type { ReactNode } from "react";
import { Button } from "./button.js";
import { Badge } from "./badge.js";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type ErrorStateProps = {
  code?: string;
  title: string;
  description?: string;
  headingLevel?: 1 | 2 | 3 | 4;
  basePath?: string;
  onRetry?: () => void;
  retryLabel?: string;
  primaryAction?: ReactNode;
  secondaryAction?: ReactNode;
  fx?: PixelFxProp;
  className?: string;
  role?: string;
  "aria-label"?: string;
  stateSlug?: string;
  retrying?: boolean;
};

export function ErrorState({
  code,
  title,
  description,
  headingLevel = 3,
  basePath = "/",
  onRetry,
  retryLabel = "Try again",
  primaryAction,
  secondaryAction,
  fx = "auto",
  className = "",
  role = "alert",
  "aria-label": ariaLabel,
  stateSlug,
  retrying = false,
}: ErrorStateProps) {
  const Heading = `h${headingLevel}` as const;
  const safeBase = basePath.endsWith("/") ? basePath : `${basePath}/`;
  const artSrc = stateSlug
    ? `${safeBase}illustrations/riot-universe/states/state-${stateSlug}.webp`
    : `${safeBase}illustrations/error-signal-lost.webp`;
  const pfx = useComponentPixelFx({
    kind: "error-state",
    fx,
    placement: "background",
  });

  return (
    <section
      role={role}
      aria-label={ariaLabel}
      data-state-slug={stateSlug}
      data-slot="error-state"
      aria-busy={retrying ? "true" : undefined}
      className={cn("mw-ui-error-state", className)}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      style={{
        position: "relative",
        overflow: "hidden",
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        gap: "0.85rem",
        padding: "1.25rem",
        border: "2px solid var(--mw-destructive)",
        background: "var(--mw-surface)",
        boxShadow: "var(--mw-shadow-ink)",
      }}
    >
      {pfx.layer}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "1rem",
        }}
      >
        <img
          src={artSrc}
          alt=""
          aria-hidden="true"
          width={88}
          height={88}
          style={{
            width: "5.5rem",
            height: "5.5rem",
            objectFit: "cover",
            border: "1.5px solid var(--mw-border-strong)",
            background: "var(--mw-surface-muted)",
          }}
        />
        <div style={{ display: "grid", gap: "0.4rem", flex: "1 1 14rem" }}>
          {code ? (
            <div>
              <Badge variant="destructive" size="sm">
                {code}
              </Badge>
            </div>
          ) : null}
          <Heading style={{ margin: 0, fontSize: "1.05rem", fontWeight: 700 }}>
            {title}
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
          {(onRetry || primaryAction || secondaryAction) ? (
            <div style={{ marginTop: "0.25rem", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {onRetry ? (
                <Button size="sm" variant="default" type="button" onClick={onRetry} disabled={retrying}>
                  {retryLabel}
                </Button>
              ) : null}
              {primaryAction}
              {secondaryAction}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
