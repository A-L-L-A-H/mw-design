'use client';
import { useId } from "react";
import { Label } from "./label.js";
import { Input } from "./input.js";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type NumberInputProps = {
  id?: string;
  name?: string;
  label: string;
  value: number | null;
  onValueChange: (next: number | null) => void;
  min?: number;
  max?: number;
  step?: number | "any";
  integer?: boolean;
  currency?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  description?: string;
  fx?: PixelFxProp;
  className?: string;
};

/**
 * Parse a string input to a number, applying min/max bounds and integer constraint.
 * Returns null if the input is empty or invalid.
 */
export function parseNumber(
  raw: string,
  options?: { min?: number; max?: number; integer?: boolean }
): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Replace comma decimal separator with dot for European format
  const normalized = trimmed.replace(/,/g, '.');
  // Reject leading zeros followed by non-zero digit
  if (/^0[1-9]/.test(normalized)) return null;
  let parsed = Number(normalized);
  if (Number.isNaN(parsed)) return null;
  const isInteger = typeof options === 'boolean' ? options : options?.integer;
  if (isInteger) {
    // Reject decimal values when integer mode
    if (normalized.includes('.')) return null;
    parsed = Math.trunc(parsed);
  }
  if (typeof options?.min === "number") parsed = Math.max(options.min, parsed);
  if (typeof options?.max === "number") parsed = Math.min(options.max, parsed);
  return parsed;
}

export function NumberInput({
  label,
  value,
  onValueChange,
  name,
  min,
  max,
  step,
  integer = false,
  description,
  required,
  invalid,
  fx = "auto",
  className = "",
  id: providedId,
  currency,
  disabled,
}: NumberInputProps) {
  const id = providedId ?? useId();
  const pfx = useComponentPixelFx({ kind: "number-input", fx });

  return (
    <div
      className={cn("mw-ui-number-input", className)}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      style={{ position: "relative", display: "grid", gap: "0.4rem" }}
    >
      {pfx.layer}
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        name={name}
        required={required}
        aria-invalid={invalid ? true : undefined}
        min={min}
        max={max}
        step={step ?? (integer ? 1 : "any")}
        value={value === null ? "" : value === undefined ? undefined : String(value)}
        data-currency={currency}
        disabled={disabled}
        onChange={(event) => {
          const raw = event.currentTarget.value.trim();
          const parsed = parseNumber(raw, { min, max, integer });
          onValueChange(parsed);
        }}
      />
      {description ? (
        <small style={{ color: "var(--mw-muted-foreground)", fontSize: "0.78rem" }}>
          {description}
        </small>
      ) : null}
    </div>
  );
}
