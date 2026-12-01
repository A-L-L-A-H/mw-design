'use client';
import { useEffect, useState } from "react";
import { Button } from "./button.js";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type CharacterPreviewProps = {
  clipId: string;
  fallbackAsset: string;
  frames: readonly string[];
  fx?: PixelFxProp;
  className?: string;
};

export function CharacterPreview({
  clipId,
  fallbackAsset,
  frames,
  fx = "auto",
  className = "",
}: CharacterPreviewProps) {
  const [playing, setPlaying] = useState(true);
  const [frameIndex, setFrameIndex] = useState(0);
  const pfx = useComponentPixelFx({
    kind: "character-preview",
    fx,
    placement: "background",
  });

  useEffect(() => {
    if (!playing || frames.length <= 1) return;
    const timer = window.setInterval(() => {
      setFrameIndex((i) => (i + 1) % frames.length);
    }, 360);
    return () => window.clearInterval(timer);
  }, [playing, frames.length]);

  const activeSrc = frames[frameIndex] ?? frames[0] ?? fallbackAsset;

  return (
    <div
      className={cn("mw-ui-character-preview", className)}
      data-clip-id={clipId}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      style={{ display: "grid", gap: "0.65rem", justifyItems: "center" }}
    >
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          width: "100%",
          minHeight: "10rem",
          display: "grid",
          placeItems: "center",
          border: "1.5px solid var(--mw-border)",
          background: "var(--mw-surface-muted)",
          padding: "0.75rem",
        }}
      >
        {pfx.layer}
        <img
          src={activeSrc}
          alt={`Preview frame for ${clipId}`}
          style={{ maxHeight: "9rem", width: "auto", objectFit: "contain" }}
        />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <Button
          size="xs"
          variant="outline"
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? "Pause" : "Play"}
        </Button>
        <small style={{ color: "var(--mw-muted-foreground)", fontFamily: "var(--mw-font-mono)" }}>
          Frame {frameIndex + 1}/{Math.max(1, frames.length)}
        </small>
      </div>
    </div>
  );
}
