import { getCharacterById } from "../characters.js";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type CharacterBadgeProps = {
  characterId: string;
  size?: "sm" | "md" | "lg";
  showGroup?: boolean;
  fx?: PixelFxProp;
  className?: string;
};

export function CharacterBadge({
  characterId,
  size = "md",
  showGroup = true,
  fx = "auto",
  className = "",
}: CharacterBadgeProps) {
  const pfx = useComponentPixelFx({
    kind: "character-badge",
    fx,
    placement: "compact",
  });
  const profile = getCharacterById(characterId);
  if (!profile) {
    return (
      <span
        className={cn("mw-ui-character-badge", className)}
        data-size={size}
        data-character={characterId}
        {...pfx.dataAttributes}
      >
        {characterId}
      </span>
    );
  }

  return (
    <span
      className={cn("mw-ui-character-badge", className)}
      data-size={size}
      data-character={profile.id}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        gap: "0.45rem",
        fontSize: size === "sm" ? "0.78rem" : size === "lg" ? "0.96rem" : "0.85rem",
        fontWeight: 700,
      }}
    >
      {pfx.layer}
      <span
        aria-hidden="true"
        style={{
          width: size === "sm" ? "0.85rem" : "1.1rem",
          height: size === "sm" ? "0.85rem" : "1.1rem",
          background: profile.palette.primary,
          border: `2px solid ${profile.palette.accent}`,
          display: "inline-block",
          flexShrink: 0,
        }}
      />
      <span>{profile.name}</span>
      {showGroup ? (
        <small
          style={{
            opacity: 0.78,
            fontWeight: 600,
            fontFamily: "var(--mw-font-mono)",
          }}
        >
          {profile.codename}
        </small>
      ) : null}
    </span>
  );
}
