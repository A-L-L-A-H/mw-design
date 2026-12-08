"use client";
import type { HTMLAttributes } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export interface ArtworkFrameProps extends HTMLAttributes<HTMLElement> {
  shape?: "portrait" | "landscape" | "square" | "default";
  frame?: "line" | "torn" | "scuffed" | "grunge";
  animeEffect?: "none" | "slash" | "impact";
  caption?: string;
  fx?: PixelFxProp;
}

export function ArtworkFrame({
  shape = "default",
  frame = "line",
  animeEffect = "none",
  caption,
  fx = "auto",
  className,
  children,
  ...props
}: ArtworkFrameProps) {
  const pfx = useComponentPixelFx({
    kind: "artwork-frame",
    variant: animeEffect,
    fx,
    placement: "background",
  });

  return (
    <figure
      className={cn("mw-ui-artwork-frame", className)}
      data-anime-effect={animeEffect}
      data-frame={frame}
      data-shape={shape}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      {...props}
    >
      {pfx.layer}
      <span aria-hidden="true" className="mw-ui-artwork-frame-grunge" />
      <div className="mw-ui-artwork-frame-media" data-surface="ink">
        {children}
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
