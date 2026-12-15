"use client";
import { forwardRef, isValidElement, cloneElement, type AnchorHTMLAttributes, type ReactElement } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";
import { sanitizeUrl } from "../lib/sanitize-url.js";

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Render the link as a different element (e.g. a router link) while keeping styles/behavior. */
  asChild?: boolean;
  /** Override the default token-driven color for the link text. */
  variant?: "default" | "muted" | "accent";
  /** PixelFX effect wiring. */
  fx?: PixelFxProp;
}

const VARIANT_COLORS = {
  default: "var(--mw-accent)",
  muted: "var(--mw-muted-foreground)",
  accent: "var(--mw-accent)",
} as const;

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(
  function Link(
    {
      variant = "default",
      asChild = false,
      className,
      href,
      children,
      fx = "auto",
      ...props
    },
    ref,
  ) {
    const pfx = useComponentPixelFx({ kind: "link", fx });
    const safeHref = sanitizeUrl(href);
    const mergedClass = cn("mw-ui-link", className);

    if (asChild && isValidElement(children)) {
      const child = children as ReactElement<Record<string, unknown>>;
      const childClass = cn(mergedClass, typeof child.props.className === "string" ? child.props.className : undefined);
      const existingClick = child.props.onClick as ((e: React.MouseEvent) => void) | undefined;

      return cloneElement(child, {
        ...props,
        ...pfx.dataAttributes,
        className: childClass,
        href: safeHref,
        "data-variant": variant,
        "data-slot": "link",
        onClick: (event: React.MouseEvent) => {
          if (!safeHref) {
            event.preventDefault();
            event.stopPropagation();
            return;
          }
          existingClick?.(event);
          props.onClick?.(event as React.MouseEvent<HTMLAnchorElement>);
        },
      });
    }

    if (!safeHref) {
      return (
        <span
          ref={ref}
          className={cn(mergedClass, "mw-ui-link--disabled")}
          style={{ color: "var(--mw-muted-foreground)" }}
          aria-disabled="true"
          role="link"
          tabIndex={0}
          {...pfx.dataAttributes}
          {...props}
        >
          {children}
        </span>
      );
    }

    return (
      <a
        ref={ref}
        href={safeHref}
        className={mergedClass}
        style={{ color: VARIANT_COLORS[variant] }}
        {...pfx.dataAttributes}
        {...props}
      >
        {children}
      </a>
    );
  },
);

Link.displayName = "Link";