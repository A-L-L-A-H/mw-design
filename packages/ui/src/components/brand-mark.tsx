import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type BrandMarkVariant = "symbol" | "lockup" | "wordmark";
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
