"use client";

import {
  forwardRef,
  useMemo,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import {
  getCharacterClip,
  getCharacterPortrait,
  getCharacterPose,
  type CharacterId,
  type KuroClipId,
  type KuroExpression,
  type KuroPose,
  type WalterExpression,
} from "../lib/asset-registry.js";
import { cn } from "../lib/cn.js";
import { useReducedMotion } from "../lib/use-reduced-motion.js";
import {
  SpeechBubble,
  type SpeechBubbleTail,
  type SpeechBubbleVariant,
} from "./speech-bubble.js";
import { SpritePlayer } from "./sprite-player.js";

export type CharacterDisplaySize = "sm" | "md" | "lg";

export type CharacterDisplayProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "children"
> & {
  characterId?: CharacterId;
  expression?: KuroExpression | WalterExpression;
  pose?: KuroPose;
  animated?: boolean;
  clipId?: KuroClipId;
  size?: CharacterDisplaySize;
  basePath?: string;
  alt?: string;
  decorative?: boolean;
  reducedMotion?: boolean;
  fx?: PixelFxProp;
};

/**
 * Displays a MoonWitness character portrait, full pose, or animated sprite clip.
 * Automatically falls back to a static portrait when prefers-reduced-motion is active.
 */
export const CharacterDisplay = forwardRef<
  HTMLDivElement,
  CharacterDisplayProps
>(function CharacterDisplay(
  {
    characterId = "kuro-signal",
    expression = "determined",
    pose,
    animated = false,
    clipId = "idle",
    size = "md",
    basePath = "",
    alt,
    decorative = false,
    reducedMotion,
    fx = "auto",
    className,
    ...props
  },
  ref,
) {
  const isReducedMotion = useReducedMotion(reducedMotion);
  const pfx = useComponentPixelFx({
    kind: "character-stage",
    fx: isReducedMotion ? false : fx,
    placement: "background",
  });
  const shouldAnimate =
    animated && characterId === "kuro-signal" && !isReducedMotion;

  const staticAsset = useMemo(
    () =>
      pose && characterId === "kuro-signal"
        ? getCharacterPose(characterId, pose, { basePath })
        : getCharacterPortrait(characterId, expression, { basePath }),
    [basePath, characterId, expression, pose],
  );

  const clip = useMemo(
    () => (shouldAnimate ? getCharacterClip(clipId, { basePath }) : null),
    [basePath, clipId, shouldAnimate],
  );

  const resolvedAlt = decorative ? "" : (alt ?? staticAsset.alt);

  return (
    <figure
      aria-hidden={decorative ? "true" : undefined}
      className={cn("mw-ui-character-stage", className)}
      data-animated={shouldAnimate ? "true" : "false"}
      data-character={characterId}
      data-character-id={characterId}
      data-expression={expression}
      data-reduced-motion={isReducedMotion ? "true" : "false"}
      data-size={size}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      {...props}
    >
      {pfx.layer}
      <div ref={ref} className="mw-ui-character-stage-root">
      {shouldAnimate && clip ? (
        <SpritePlayer
          clip={clip}
          label={resolvedAlt}
          reducedMotion={isReducedMotion}
          className="mw-ui-character-stage-sprite"
        />
      ) : (
        <picture className="mw-ui-character-stage-media">
          {staticAsset.src !== staticAsset.fallbackSrc ? (
            <source srcSet={staticAsset.src} type="image/webp" />
          ) : null}
          <img
            className="mw-ui-character-stage-img"
            src={staticAsset.fallbackSrc}
            alt={resolvedAlt}
            decoding="async"
            width={size === "lg" ? 140 : size === "md" ? 96 : 64}
            height={size === "lg" ? 140 : size === "md" ? 96 : 64}
          />
        </picture>
      )}
      </div>
    </figure>
  );
});

export type CharacterReactionProps = Omit<CharacterDisplayProps, "children"> & {
  message: ReactNode;
  speaker?: ReactNode;
  bubbleVariant?: SpeechBubbleVariant;
  bubbleTail?: SpeechBubbleTail;
  statusLabel?: string;
  live?: "polite" | "assertive" | "off";
  fx?: PixelFxProp;
};

/** Pairs CharacterDisplay with a directional SpeechBubble and accessible status region. */
export const CharacterReaction = forwardRef<
  HTMLDivElement,
  CharacterReactionProps
>(function CharacterReaction(
  {
    message,
    speaker,
    bubbleVariant = "speech",
    bubbleTail = "left",
    statusLabel,
    live = "polite",
    characterId = "kuro-signal",
    className,
    expression,
    pose,
    animated,
    clipId,
    size,
    basePath,
    alt,
    decorative,
    reducedMotion,
    fx = "auto",
    ...props
  },
  ref,
) {
  const reactionReducedMotion = useReducedMotion(reducedMotion);
  const pfx = useComponentPixelFx({
    kind: "character-stage",
    fx: reactionReducedMotion ? false : fx,
    placement: "background",
  });
  return (
    <div
      ref={ref}
      className={cn("mw-ui-character-reaction", className)}
      data-character={characterId}
      data-character-id={characterId}
      data-expression={expression ?? "determined"}
      data-reduced-motion={reactionReducedMotion ? "true" : "false"}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      {...props}
    >
      {pfx.layer}
      <CharacterDisplay
        characterId={characterId}
        expression={expression}
        pose={pose}
        animated={animated}
        clipId={clipId}
        size={size}
        basePath={basePath}
        alt={alt}
        decorative={decorative}
        reducedMotion={reducedMotion}
      />
      <SpeechBubble
        variant={bubbleVariant}
        tail={bubbleTail}
        speaker={speaker}
        reducedMotion={reducedMotion}
        role={live !== "off" ? "status" : undefined}
        data-character-id={characterId}
        data-reduced-motion={reactionReducedMotion ? "true" : undefined}
        aria-live={live !== "off" ? live : undefined}
        aria-label={statusLabel}
      >
        {message}
      </SpeechBubble>
    </div>
  );
});
