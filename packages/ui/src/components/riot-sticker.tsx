import { useState } from "react";
import { PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentPixelFx } from "../pixelfx-registry.js";

export type RiotStickerProps = {
  slug: string;
  size?: "sm" | "md" | "lg";
  tilt?: "left" | "right" | "none";
  label?: string;
  basePath?: string;
  fx?: boolean | "auto";
  className?: string;
};

export function RiotSticker({
  slug,
  size = "md",
  tilt = "left",
  label,
  fx = "auto",
  className = "",
}: RiotStickerProps) {
  const [hovered, setHovered] = useState(false);
  const rotate = tilt === "left" ? "-3deg" : tilt === "right" ? "3deg" : "0deg";
  const text = slug.replace(/-/g, " ").toUpperCase();
  const isMagenta = slug.includes("ship");
  const fxEnabled = fx !== false;
  const resolvedFx = resolveComponentPixelFx(
    "riot-sticker",
    isMagenta ? "magenta" : "yellow",
  );

  return (
    <span
      role="img"
      aria-label={label ?? text}
      className={`mw-ui-riot-sticker ${className}`.trim()}
      data-slug={slug}
      data-size={size}
      data-pixelfx={fxEnabled ? resolvedFx.effectId : "none"}
      data-pixelfx-ready="true"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        overflow: "hidden",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding:
          size === "sm"
            ? "0.25rem 0.55rem"
            : size === "lg"
              ? "0.55rem 1rem"
              : "0.4rem 0.8rem",
        border: "2px solid var(--mw-ink)",
        background: isMagenta ? "var(--mw-magenta)" : "var(--mw-yellow)",
        color: isMagenta ? "var(--mw-on-magenta)" : "var(--mw-on-accent)",
        fontFamily: "var(--mw-font-display)",
        fontSize:
          size === "sm" ? "0.78rem" : size === "lg" ? "1.05rem" : "0.9rem",
        letterSpacing: "0.08em",
        transform: `rotate(${rotate})`,
        boxShadow: "3px 3px 0 0 var(--mw-ink)",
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
      <span style={{ position: "relative", zIndex: 2 }}>{text}</span>
    </span>
  );
}
