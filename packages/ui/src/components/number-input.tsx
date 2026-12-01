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

export function NumberInput({
  label,
  value,
  onValueChange,
  min,
  max,
  step,
  integer = false,
  description,
  fx = "auto",
  className = "",
}: NumberInputProps) {
  const id = useId();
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
        min={min}
        max={max}
        step={step ?? (integer ? 1 : "any")}
        value={value === null ? "" : String(value)}
        onChange={(event) => {
          const raw = event.currentTarget.value.trim();
          if (!raw) {
            onValueChange(null);
            return;
          }
          let parsed = Number(raw);
          if (Number.isNaN(parsed)) return;
          if (integer) parsed = Math.trunc(parsed);
          if (typeof min === "number") parsed = Math.max(min, parsed);
          if (typeof max === "number") parsed = Math.min(max, parsed);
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
