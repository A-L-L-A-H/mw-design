"use client";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type BrandMarkVariant =
  | "symbol"
  | "lockup"
  | "wordmark"
  | "avatar-split-a";
export type BrandMarkTone = "dark" | "light";

export type BrandMarkProps = {
  variant?: BrandMarkVariant;
  tone?: BrandMarkTone;
  basePath?: string;
  fx?: PixelFxProp;
  className?: string;
  decorative?: boolean;
  alt?: string;
};

/** AVATAR Split-A mark variants are separate files; MoonWitness marks use tone. */
const AVATAR_SPLIT_A_FILES: Record<string, string> = {
  "avatar-split-a": "brand/avatar/avatar-mark-standard.svg",
  "avatar-split-a-reversed": "brand/avatar/avatar-mark-reversed.svg",
  "avatar-split-a-mono-ink": "brand/avatar/avatar-mark-mono-ink.svg",
  "avatar-split-a-mono-white": "brand/avatar/avatar-mark-mono-white.svg",
  "avatar-split-a-compact": "brand/avatar/avatar-mark-compact.svg",
};

export function BrandMark({
  variant = "lockup",
  tone = "dark",
  basePath = "/",
  fx = "auto",
  className = "",
  decorative = false,
  alt,
}: BrandMarkProps) {
  const pfx = useComponentPixelFx({
    kind: "brand-mark",
    fx,
    placement: "compact",
  });
  const safeBase = basePath.endsWith("/") ? basePath : `${basePath}/`;
  const fileMap: Record<BrandMarkVariant, Record<BrandMarkTone, string>> = {
    symbol: {
      dark: "brand/moonwitness-symbol-dark.svg",
      light: "brand/moonwitness-symbol-light.svg",
    },
    lockup: {
      dark: "brand/moonwitness-lockup-dark.svg",
      light: "brand/moonwitness-lockup-light.svg",
    },
    wordmark: {
      dark: "brand/moonwitness-wordmark-dark.svg",
      light: "brand/moonwitness-wordmark-light.svg",
    },
    "avatar-split-a": {
      dark: "brand/avatar/avatar-mark-standard.svg",
      light: "brand/avatar/avatar-mark-standard.svg",
    },
  };

  return (
    <span
      className={cn("mw-ui-brand-mark", className)}
      aria-hidden={decorative || undefined}
      data-slot="brand-mark"
      {...pfx.dataAttributes}
      {...pfx.handlers}
      data-variant={variant}
      data-tone={tone}
      style={{ position: "relative", display: "inline-flex", alignItems: "center" }}
    >
      {pfx.layer}
      <img
        src={`${safeBase}${fileMap[variant][tone]}`}
        alt={decorative ? "" : (alt ?? "MoonWitness")}
        style={{
          height: variant === "symbol" ? "2rem" : "2.15rem",
          width: "auto",
          display: "block",
          position: "relative",
          zIndex: 2,
        }}
      />
    </span>
  );
}

/**
 * AVATAR 22° Split-A emblem. Renders one of the canonical AVATAR mark files
 * registered in `@moonwitness/assets`; it never redraws the geometry in JSX.
 */
export function AvatarSplitAMark({
  variant = "standard",
  basePath = "/",
  className = "",
  decorative = false,
  alt = "AVATAR Split A mark",
}: {
  variant?:
    | "standard"
    | "reversed"
    | "mono-ink"
    | "mono-white"
    | "compact";
  basePath?: string;
  className?: string;
  decorative?: boolean;
  alt?: string;
}) {
  const safeBase = basePath.endsWith("/") ? basePath : `${basePath}/`;
  const file =
    AVATAR_SPLIT_A_FILES[
      `avatar-split-a${variant === "standard" ? "" : `-${variant}`}`
    ];
  return (
    <img
      className={cn("mw-ui-avatar-split-a-mark", className)}
      src={`${safeBase}${file}`}
      alt={decorative ? "" : alt}
      height={32}
      width={32}
      style={{ display: "block", width: "auto" }}
    />
  );
}
