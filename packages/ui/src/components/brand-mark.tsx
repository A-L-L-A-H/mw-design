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
}: BrandMarkProps) {
  const pfx = useComponentPixelFx({
    kind: "brand-mark",
    fx,
    placement: "compact",
  });
  const safeBase = basePath.endsWith("/") ? basePath : `${basePath}/`;
  const fileMap: Record<BrandMarkVariant, Record<BrandMarkTone, string>> = {
    symbol: {
      dark: "brand/brand-symbol-dark.svg",
      light: "brand/brand-symbol-light.svg",
    },
    lockup: {
      dark: "brand/brand-lockup-dark.svg",
      light: "brand/brand-lockup-light.svg",
    },
    wordmark: {
      dark: "brand/brand-wordmark-dark.svg",
      light: "brand/brand-wordmark-light.svg",
    },
  };

  return (
    <span
      className={cn("mw-ui-brand-mark", className)}
      data-variant={variant}
      data-tone={tone}
      data-slot="brand-mark"
      {...pfx.dataAttributes}
      {...pfx.handlers}
      style={{ position: "relative", display: "inline-flex", alignItems: "center" }}
    >
      {pfx.layer}
      <img
        src={`${safeBase}${fileMap[variant][tone]}`}
        alt="MoonWitness"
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
