import type { ReactNode } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type SketchAnnotationMark = "underline" | "bracket" | "circle";
export type SketchAnnotationTone = "yellow" | "magenta" | "cyan" | "violet";

export type SketchAnnotationProps = {
  mark?: SketchAnnotationMark;
  tone?: SketchAnnotationTone;
  note?: string;
  fx?: PixelFxProp;
  children: ReactNode;
  className?: string;
};

const toneMap: Record<SketchAnnotationTone, string> = {
  yellow: "var(--mw-yellow)",
  magenta: "var(--mw-magenta)",
  cyan: "var(--mw-cyan)",
  violet: "var(--mw-violet)",
};

export function SketchAnnotation({
  mark = "underline",
  tone = "yellow",
  note,
  fx = "auto",
  children,
  className = "",
}: SketchAnnotationProps) {
  const accent = toneMap[tone];
  const pfx = useComponentPixelFx({
    kind: "sketch-annotation",
    variant: tone,
    fx,
    placement: "compact",
  });

  return (
    <span
      className={cn("mw-ui-sketch-annotation", className)}
      data-mark={mark}
      data-tone={tone}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        gap: "0.45rem",
        padding:
          mark === "circle"
            ? "0.2rem 0.6rem"
            : mark === "bracket"
              ? "0.1rem 0.45rem"
              : "0 0 0.15rem 0",
        borderBottom:
          mark === "underline" ? `3px solid ${accent}` : undefined,
        borderLeft: mark === "bracket" ? `3px solid ${accent}` : undefined,
        borderRight: mark === "bracket" ? `3px solid ${accent}` : undefined,
        border: mark === "circle" ? `2px solid ${accent}` : undefined,
        borderRadius: mark === "circle" ? "999px" : undefined,
      }}
    >
      <span>{children}</span>
      {note ? (
        <small
          style={{
            fontFamily: "var(--mw-font-mono)",
            fontSize: "0.7rem",
            textTransform: "uppercase",
            opacity: 0.78,
          }}
        >
          {note}
        </small>
      ) : null}
    </span>
  );
}
