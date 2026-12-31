'use client';
import {
  forwardRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { JaggedBorderSvg, PixelFxComponentLayer } from "../pixelfx.js";
import {
  resolveComponentFxProp,
  type EmpirePaletteId,
  type PixelFxEffectId,
  type PixelFxProp,
} from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type CardVariant = "default" | "elevated" | "muted" | "interactive";
export type CardPadding = "none" | "sm" | "md" | "lg";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  jagged?: boolean;
  jaggedColor?: string;
  fx?: PixelFxProp;
  fxAura?: PixelFxEffectId | "auto" | false;
  fxPalette?: EmpirePaletteId;
  fxTrigger?: "always" | "hover";
}

const CARD_VARIANT_BORDER_COLOR: Record<CardVariant, string> = {
  default: "var(--mw-cyan)",
  elevated: "var(--mw-yellow)",
  muted: "var(--mw-border-strong)",
  interactive: "var(--mw-magenta)",
};

export const Card = forwardRef<HTMLDivElement, CardProps>((
  {
    variant = "default",
    padding = "md",
    jagged = true,
    jaggedColor,
    fx,
    fxAura = "auto",
    fxPalette,
    fxTrigger,
    className,
    children,
    onClick,
    onKeyDown,
    onMouseEnter,
    onMouseLeave,
    onFocus,
    onBlur,
    ...props
  },
  ref,
) => {
  const [engaged, setEngaged] = useState(false);
  const resolved = resolveComponentFxProp("card", variant, fx ?? fxAura);
  const resolvedEffectId = resolved?.effectId ?? null;
  const resolvedPalette = fxPalette ?? resolved?.paletteId ?? "empire-yellow";
  const effectiveTrigger =
    fxTrigger ??
    (variant === "elevated" || variant === "interactive" ? "always" : "hover");
  const resolvedBorderColor = jaggedColor ?? CARD_VARIANT_BORDER_COLOR[variant];
  const fxActive = Boolean(
    resolvedEffectId && (effectiveTrigger === "always" || engaged),
  );
  // Only a card that is both interactive AND has a real onClick becomes a
  // clickable control. Skip role="button" for clickable cards that nest their
  // own links/buttons inside: nested interactive content must keep its own
  // semantics, so consumers should attach onClick to the inner control instead.
  const clickable = variant === "interactive" && typeof onClick === "function";
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (clickable && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      onClick?.(event as unknown as MouseEvent<HTMLDivElement>);
    }
    onKeyDown?.(event);
  };

  return (
    <div
      ref={ref}
      className={cn("mw-ui-card", className)}
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
      data-variant={variant}
      data-padding={padding}
      data-jagged={jagged ? "true" : undefined}
      data-fx-aura={resolvedEffectId ?? undefined}
      data-pixelfx={resolvedEffectId ?? undefined}
      data-pixelfx-ready={resolvedEffectId ? "true" : undefined}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      onMouseEnter={(event) => {
        if (resolvedEffectId && effectiveTrigger === "hover") setEngaged(true);
        onMouseEnter?.(event);
      }}
      onMouseLeave={(event) => {
        if (resolvedEffectId && effectiveTrigger === "hover") setEngaged(false);
        onMouseLeave?.(event);
      }}
      onFocus={(event) => {
        if (resolvedEffectId && effectiveTrigger === "hover") setEngaged(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        if (resolvedEffectId && effectiveTrigger === "hover") setEngaged(false);
        onBlur?.(event);
      }}
      {...props}
    >
      {jagged ? <JaggedBorderSvg color={resolvedBorderColor} /> : null}
      {resolved && resolvedEffectId ? (
        <PixelFxComponentLayer
          effectId={resolvedEffectId}
          paletteId={resolvedPalette}
          layer={resolved.layer}
          loop
          active={fxActive}
          speed={resolved.speed}
          seed={resolved.seed}
          lightK={resolved.lightK}
          placement="background"
        />
      ) : null}
      {children}
    </div>
  );
});

Card.displayName = "Card";

export function CardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={className ? `mw-ui-card-header ${className}` : "mw-ui-card-header"}
      {...props}
    />
  );
}

export function CardTitle({
  className,
  headingLevel = 4,
  children,
  ...props
}: HTMLAttributes<HTMLHeadingElement> & {
  /** Heading tag for the card title; h4 keeps the historical default. */
  headingLevel?: 1 | 2 | 3 | 4 | 5;
}) {
  const Heading = `h${headingLevel}` as "h1" | "h2" | "h3" | "h4" | "h5";
  return (
    <Heading
      className={className ? `mw-ui-card-title ${className}` : "mw-ui-card-title"}
      {...props}
    >
      {children}
    </Heading>
  );
}

export function CardDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={
        className
          ? `mw-ui-card-description ${className}`
          : "mw-ui-card-description"
      }
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={className} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={className ? `mw-ui-card-footer ${className}` : "mw-ui-card-footer"}
      {...props}
    />
  );
}
