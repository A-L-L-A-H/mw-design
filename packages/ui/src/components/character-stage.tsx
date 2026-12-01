import { getCharacterById } from "../characters.js";
import { useComponentPixelFx } from "../pixelfx.js";
import { useReducedMotion } from "../lib/use-reduced-motion.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../utils.js";

export type CharacterDisplayProps = {
  characterId: string;
  expression?: string;
  size?: "sm" | "md" | "lg";
  basePath?: string;
  fx?: PixelFxProp;
  className?: string;
  animated?: boolean;
  clipId?: string;
};

export type CharacterReactionProps = {
  characterId: string;
  expression?: string;
  size?: "sm" | "md" | "lg";
  basePath?: string;
  fx?: PixelFxProp;
  className?: string;
  animated?: boolean;
  clipId?: string;
  reducedMotion?: boolean;
  speaker?: string;
  message?: string;
} & HTMLAttributes<HTMLDivElement>;

const sizePx = { sm: 64, md: 96, lg: 140 };

export const CharacterDisplay = forwardRef<HTMLDivElement, CharacterDisplayProps>(
  function CharacterDisplay(
    {
      characterId,
      expression = "idle",
      size = "md",
      basePath = "/",
      fx = "auto",
      className = "",
      animated = false,
    },
    ref,
  ) {
    const profile = getCharacterById(characterId);
    const safeBase = basePath.endsWith("/") ? basePath : `${basePath}/`;
    const dim = sizePx[size];
    const spriteSrc = `${safeBase}animation/kuro-signal-idle/kuro-signal-idle-frame-01.png`;
    const pfx = useComponentPixelFx({
      kind: "character-stage",
      fx,
      placement: "background",
    });

    return (
      <div
        ref={ref}
        className={cn("mw-ui-character-display", className)}
        data-character-id={characterId}
        data-expression={expression}
        data-animated={animated ? "true" : "false"}
        {...pfx.dataAttributes}
        {...pfx.handlers}
        style={{
          position: "relative",
          overflow: "hidden",
          margin: 0,
          display: "inline-grid",
          justifyItems: "center",
          gap: "0.35rem",
          padding: "0.5rem",
          border: "2px solid var(--mw-ink)",
          background: profile?.palette.primary ?? "var(--mw-surface-muted)",
        }}
      >
        {pfx.layer}
        <img
          src={spriteSrc}
          alt={`${profile?.name ?? characterId} (${expression})`}
          width={dim}
          height={dim}
          style={{
            width: `${dim}px`,
            height: `${dim}px`,
            objectFit: "contain",
            background: "var(--mw-paper)",
            border: "1.5px solid var(--mw-ink)",
          }}
        />
        <figcaption
          style={{
            fontSize: "0.72rem",
            fontWeight: 700,
            color: "var(--mw-on-magenta)",
            textTransform: "uppercase",
            letterSpacing: "0.06em",
          }}
        >
          {profile?.name ?? characterId}
        </figcaption>
      </div>
    );
  },
);

CharacterDisplay.displayName = "CharacterDisplay";

export const CharacterReaction = forwardRef<HTMLDivElement, CharacterReactionProps>(
  (
    {
      characterId,
      expression = "determined",
      size = "md",
      basePath = "/",
      fx = "auto",
      className = "",
      animated = false,
      clipId,
      reducedMotion = false,
      speaker,
      message,
      ...props
    },
    ref,
  ) => {
    const profile = getCharacterById(characterId);
    const safeBase = basePath.endsWith("/") ? basePath : `${basePath}/`;
    const dim = sizePx[size];
    const spriteSrc = clipId
      ? `${safeBase}animation/${clipId}/${clipId}-frame-01.png`
      : `${safeBase}animation/kuro-signal-idle/kuro-signal-idle-frame-01.png`;

    const systemReduced = useReducedMotion();
    const effectiveReduced = reducedMotion ?? systemReduced;

    const pfx = useComponentPixelFx({
      kind: "character-stage",
      fx: effectiveReduced ? false : fx,
      placement: "background",
    });

    return (
      <div
        ref={ref}
        className={cn("mw-ui-character-reaction", className)}
        data-character-id={characterId}
        data-expression={expression}
        data-animated={animated && !effectiveReduced ? "true" : "false"}
        data-reduced-motion={effectiveReduced ? "true" : "false"}
        {...pfx.dataAttributes}
        {...pfx.handlers}
        {...props}
        role={message ? "status" : undefined}
        style={{
          position: "relative",
          overflow: "hidden",
          margin: 0,
          display: "inline-grid",
          justifyItems: "center",
          gap: "0.35rem",
          padding: "0.5rem",
          border: "2px solid var(--mw-ink)",
          background: profile?.palette.primary ?? "var(--mw-surface-muted)",
        }}
      >
        {pfx.layer}
        <img
          src={spriteSrc}
          alt={`${profile?.name ?? characterId} (${expression})`}
          width={dim}
          height={dim}
          style={{
            width: `${dim}px`,
            height: `${dim}px`,
            objectFit: "contain",
            background: "var(--mw-paper)",
            border: "1.5px solid var(--mw-ink)",
          }}
        />
        {message && (
          <div
            style={{
              fontSize: "0.72rem",
              fontWeight: 700,
              color: "var(--mw-on-magenta)",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              maxWidth: "12ch",
              textAlign: "center",
            }}
          >
            {speaker ? `${speaker}: ` : ""}{message}
          </div>
        )}
      </div>
    );
  },
);

CharacterReaction.displayName = "CharacterReaction";
