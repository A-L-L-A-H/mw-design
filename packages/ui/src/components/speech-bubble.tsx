import { useState, type ReactNode } from "react";
import { PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentPixelFx } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type SpeechBubbleProps = {
  speaker?: string;
  tail?: "left" | "right" | "bottom";
  variant?: "default" | "shout" | "speech" | "whisper" | "thought";
  children: ReactNode;
  fx?: boolean | "auto";
  className?: string;
  role?: string;
  "aria-live"?: "off" | "polite" | "assertive";
};

export function SpeechBubble({
  speaker,
  tail = "left",
  variant = "default",
  children,
  fx = "auto",
  className = "",
}: SpeechBubbleProps) {
  const [hovered, setHovered] = useState(false);
  const fxEnabled = fx !== false;
  const resolvedFx = resolveComponentPixelFx(
    "speech-bubble",
    variant === "shout" ? "ink" : undefined,
  );

  return (
    <div
      className={cn("mw-ui-speech-bubble", className)}
      data-tail={tail}
      data-variant={variant}
      data-pixelfx={fxEnabled ? resolvedFx.effectId : "none"}
      data-pixelfx-ready="true"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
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
      {speaker ? (
        <strong className="mw-ui-speech-bubble-speaker">{speaker}</strong>
      ) : null}
      <div className="mw-ui-speech-bubble-body">{children}</div>
    </div>
  );
}

export type StickerBadgeProps = {
  tone?: "yellow" | "magenta" | "cyan" | "paper";
  tilt?: "left" | "right" | "none";
  children: ReactNode;
  fx?: boolean | "auto";
  className?: string;
  role?: string;
  "aria-live"?: "off" | "polite" | "assertive";
};

export function StickerBadge({
  tone = "yellow",
  tilt = "left",
  children,
  fx = "auto",
  className = "",
}: StickerBadgeProps) {
  const [hovered, setHovered] = useState(false);
  const fxEnabled = fx !== false;
  const resolvedFx = resolveComponentPixelFx("badge", tone);

  return (
    <span
      className={cn("mw-ui-sticker-badge", className)}
      data-tone={tone}
      data-tilt={tilt}
      data-pixelfx={fxEnabled ? resolvedFx.effectId : "none"}
      data-pixelfx-ready="true"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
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
      <span className="mw-ui-sticker-badge-label">{children}</span>
    </span>
  );
}
