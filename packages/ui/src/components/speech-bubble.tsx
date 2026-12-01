"use client";

import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentPixelFx } from "../pixelfx-registry.js";
import { cn } from "../lib/cn.js";
import { useReducedMotion } from "../lib/use-reduced-motion.js";

export type SpeechBubbleVariant = "speech" | "shout" | "thought";
export type SpeechBubbleTail = "left" | "right" | "top" | "bottom";

export type SpeechBubbleProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "children"
> & {
  variant?: SpeechBubbleVariant;
  tail?: SpeechBubbleTail;
  speaker?: ReactNode;
  reducedMotion?: boolean;
  fx?: boolean | "auto";
  children: ReactNode;
};

/** Directional comic speech, shout, or thought bubble with optional speaker attribution. */
export const SpeechBubble = forwardRef<HTMLDivElement, SpeechBubbleProps>(
  function SpeechBubble(
    {
      variant = "speech",
      tail = "bottom",
      speaker,
      reducedMotion,
      fx = "auto",
      children,
      className,
      ...props
    },
    ref,
  ) {
    const isReducedMotion = useReducedMotion(reducedMotion);
    const fxEnabled = fx !== false && !isReducedMotion;
    const resolvedFx = resolveComponentPixelFx(
      "speech-bubble",
      variant === "shout" ? "magenta" : variant === "thought" ? "violet" : "paper",
    );
    return (
      <div
        ref={ref}
        className={cn("mw-ui-speech-bubble", className)}
        data-reduced-motion={isReducedMotion ? "true" : undefined}
        data-pixelfx={fxEnabled ? resolvedFx.effectId : "none"}
        data-pixelfx-ready="true"
        data-tail={tail}
        data-variant={variant}
        {...props}
      >
        {fxEnabled ? (
          <PixelFxComponentLayer
            effectId={resolvedFx.effectId}
            paletteId={resolvedFx.paletteId}
            layer={resolvedFx.layer}
            loop
            active={false}
            speed={resolvedFx.speed}
            seed={resolvedFx.seed}
            lightK={resolvedFx.lightK}
          />
        ) : null}
        {speaker ? (
          <>
            <span className="mw-ui-speech-bubble-speaker">{speaker}</span>
            <span aria-hidden="true">: </span>
            <div className="mw-ui-speech-bubble-body">{children}</div>
          </>
        ) : (
          children
        )}
      </div>
    );
  },
);

export type StickerBadgeTone = "yellow" | "magenta" | "cyan" | "violet";
export type StickerBadgeTilt = "left" | "right" | "flat";

export type StickerBadgeProps = Omit<
  ComponentPropsWithoutRef<"span">,
  "children"
> & {
  tone?: StickerBadgeTone;
  tilt?: StickerBadgeTilt;
  children: ReactNode;
};

/** High-contrast zine sticker badge for callouts and tags; tilt stays strictly decorative. */
export const StickerBadge = forwardRef<HTMLSpanElement, StickerBadgeProps>(
  function StickerBadge(
    { tone = "yellow", tilt = "left", children, className, ...props },
    ref,
  ) {
    return (
      <span
        ref={ref}
        className={cn("mw-ui-sticker-badge", className)}
        data-tilt={tilt}
        data-tone={tone}
        {...props}
      >
        {children}
      </span>
    );
  },
);
