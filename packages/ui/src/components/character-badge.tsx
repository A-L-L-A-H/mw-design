"use client";
import { getCharacterById, CHARACTER_FACTIONS } from "../characters.js";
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
    return "";
  }

  const isLore = profile.group === "moonwitness-xii" || profile.group === "extended-lore";
  const faction = CHARACTER_FACTIONS.find((f) => f.id === profile.faction);
  const groupLabel = faction?.label ?? profile.codename;

  return (
    <span
      className={cn("mw-ui-character-badge", className)}
      data-size={size}
      data-character={profile.id}
      data-canon={isLore ? "lore" : undefined}
      {...pfx.dataAttributes}
      {...pfx.handlers}
    >
      {pfx.layer}
      <span
        aria-hidden="true"
        className={cn(
          "mw-ui-character-badge-color",
          size === "sm" ? "mw-ui-badge-color-sm" : size === "lg" ? "mw-ui-badge-color-lg" : "mw-ui-badge-color-md",
        )}
      />
      <span>{profile.name}</span>
      {showGroup ? (
        <small className="mw-ui-character-badge-group">{groupLabel}</small>
      ) : null}
    </span>
  );
}
