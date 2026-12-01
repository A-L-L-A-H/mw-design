'use client';
import { useState } from "react";
import { Button } from "./button.js";
import { Badge } from "./badge.js";
import { sanitizeUrl } from "../lib/sanitize-url.js";
import { PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentPixelFx } from "../pixelfx-registry.js";

export type UpdateBannerStatus =
  | "idle"
  | "checking"
  | "available"
  | "downloading"
  | "ready"
  | "error";

export type UpdateBannerProps = {
  currentVersion: string;
  availableVersion?: string;
  status: UpdateBannerStatus;
  releaseUrl?: string;
  errorMessage?: string;
  onCheck?: () => void;
  onInstall?: () => void;
  onDismiss?: () => void;
  fx?: boolean | "auto";
  className?: string;
};

export function UpdateBanner({
  currentVersion,
  availableVersion,
  status,
  releaseUrl,
  onCheck,
  onInstall,
  onDismiss,
  fx = "auto",
  className = "",
}: UpdateBannerProps) {
  const [hovered, setHovered] = useState(false);
  const safeReleaseUrl = sanitizeUrl(releaseUrl);
  const fxEnabled = fx !== false;
  const resolvedFx = resolveComponentPixelFx(
    "update-banner",
    status === "ready" ? "success" : "info",
  );

  return (
    <div
      role="status"
      className={`mw-ui-update-banner ${className}`.trim()}
      data-status={status}
      data-pixelfx={fxEnabled ? resolvedFx.effectId : "none"}
      data-pixelfx-ready="true"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "0.75rem",
        padding: "0.75rem 1rem",
        border: "2px solid var(--mw-border-strong)",
        background: "var(--mw-surface)",
        boxShadow: "var(--mw-shadow-ink)",
      }}
    >
      {fxEnabled ? (
        <PixelFxComponentLayer
          effectId={resolvedFx.effectId}
          paletteId={resolvedFx.paletteId}
          layer={resolvedFx.layer}
          loop
          active={hovered}
          speed={resolvedFx.speed}
          seed={resolvedFx.seed}
          lightK={resolvedFx.lightK}
          placement="background"
        />
      ) : null}
      <div style={{ position: "relative", zIndex: 2, display: "grid", gap: "0.2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Badge variant={status === "ready" ? "success" : "cyan"} size="sm">
            {status.toUpperCase()}
          </Badge>
          <strong style={{ fontSize: "0.9rem" }}>
            {status === "available"
              ? `Update v${availableVersion ?? "next"} available`
              : status === "ready"
                ? `v${availableVersion ?? currentVersion} ready to restart`
                : status === "checking"
                  ? "Checking for updates..."
                  : status === "downloading"
                    ? "Downloading release..."
                    : `Running v${currentVersion}`}
          </strong>
        </div>
        <small style={{ color: "var(--mw-muted-foreground)" }}>
          Current version: v{currentVersion}
          {safeReleaseUrl ? (
            <>
              {" · "}
              <a href={safeReleaseUrl} target="_blank" rel="noreferrer">
                Release Notes
              </a>
            </>
          ) : null}
        </small>
      </div>
      <div style={{ position: "relative", zIndex: 2, display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
        {status === "idle" && onCheck ? (
          <Button size="xs" variant="outline" onClick={onCheck}>
            Check for updates
          </Button>
        ) : null}
        {(status === "available" || status === "ready") && onInstall ? (
          <Button size="xs" variant="default" onClick={onInstall}>
            {status === "ready" ? "Restart & apply" : "Install update"}
          </Button>
        ) : null}
        {onDismiss ? (
          <Button size="xs" variant="ghost" onClick={onDismiss}>
            Dismiss
          </Button>
        ) : null}
      </div>
    </div>
  );
}
