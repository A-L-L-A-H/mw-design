"use client";
import {
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export interface FieldProps {
  htmlFor: string;
  label: string;
  description?: string;
  error?: string;
  required?: boolean;
  fx?: PixelFxProp;
  className?: string;
  children: ReactNode;
}

export function Field({
  htmlFor,
  label,
  description,
  error,
  required = false,
  fx = "auto",
  className,
  children,
}: FieldProps) {
  const descId = description ? `${htmlFor}-description` : undefined;
  const errId = error ? `${htmlFor}-error` : undefined;
  const describedBy = [descId, errId].filter(Boolean).join(" ") || undefined;
  const pfx = useComponentPixelFx({
    kind: "field",
    variant: error ? "error" : "default",
    fx,
  });

  const enhancedChild = isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, {
        id: htmlFor,
        "aria-describedby":
          (() => {
            const childAria = (children as ReactElement<Record<string, unknown>>).props[
              "aria-describedby"
            ];
            const parts = [
              childAria,
              descId,
              errId,
            ].filter(Boolean);
            return parts.length > 0 ? parts.join(" ") : undefined;
          })(),
        "aria-invalid":
          (children as ReactElement<Record<string, unknown>>).props["aria-invalid"] ??
          (error ? true : undefined),
        "aria-required":
          (children as ReactElement<Record<string, unknown>>).props["aria-required"] ??
          (required ? true : undefined),
        required:
          (children as ReactElement<Record<string, unknown>>).props.required ??
          (required || undefined),
      })
    : children;

  return (
    <div
      className={cn("mw-ui-field", className)}
      {...pfx.dataAttributes}
      {...pfx.handlers}
    >
      {pfx.layer}
      <label className="mw-ui-label" htmlFor={htmlFor}>
        <span>{label}</span>
        {required ? (
          <span aria-hidden="true" style={{ color: "var(--mw-destructive)" }}>
            *
          </span>
        ) : null}
      </label>
      {enhancedChild}
      {description ? (
        <p id={descId} className="mw-ui-field-description">
          {description}
        </p>
      ) : null}
      {error ? (
        <p id={errId} role="alert" className="mw-ui-field-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
