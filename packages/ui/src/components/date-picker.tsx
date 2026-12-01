'use client';
import { useId } from "react";
import { Label } from "./label.js";
import { Input } from "./input.js";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type DatePickerValue = {
  date: string;
  time?: string;
};

export type DatePickerProps = {
  id?: string;
  name?: string;
  label: string;
  value: DatePickerValue | null;
  onValueChange: (next: DatePickerValue | null) => void;
  includeTime?: boolean;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  error?: string;
  description?: string;
  fx?: PixelFxProp;
  className?: string;
};

export function DatePicker({
  label,
  value,
  onValueChange,
  includeTime = false,
  description,
  error,
  required,
  invalid,
  fx = "auto",
  className = "",
  id: providedId,
}: DatePickerProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const dateVal = value?.date ?? "";
  const timeVal = value?.time ?? "";
  const pfx = useComponentPixelFx({ kind: "date-picker", fx });

  return (
    <div
      className={cn("mw-ui-date-picker", className)}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      style={{ position: "relative", display: "grid", gap: "0.4rem" }}
    >
      {pfx.layer}
      <Label htmlFor={`${id}-date`}>{label}</Label>
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        <Input
          id={`${id}-date`}
          type="date"
          value={dateVal}
          required={required}
          aria-invalid={invalid || error ? "true" : "false"}
          aria-describedby={[
            description ? `${id}-description` : null,
            error ? `${id}-error` : null,
          ]
            .filter(Boolean)
            .join(" ") || undefined}
          onChange={(event) => {
            const nextDate = event.currentTarget.value;
            if (!nextDate && !timeVal) {
              onValueChange(null);
            } else {
              const changeValue: DatePickerValue = { date: nextDate };
              if (includeTime && timeVal !== undefined) changeValue.time = timeVal;
              onValueChange(changeValue);
            }
          }}
        />
        {includeTime ? (
          <Input
            id={`${id}-time`}
            type="time"
            aria-label={`${label} time`}
            value={timeVal}
            onChange={(event) => {
              const nextTime = event.currentTarget.value;
              const changeValue: DatePickerValue = { date: dateVal };
              changeValue.time = nextTime;
              onValueChange(changeValue);
            }}
          />
        ) : null}
      </div>
      {description && (
        <small
          id={`${id}-description`}
          style={{ color: "var(--mw-muted-foreground)", fontSize: "0.78rem" }}
        >
          {description}
        </small>
      )}
      {error && (
        <div
          id={`${id}-error`}
          role="alert"
          style={{ color: "var(--mw-destructive)", fontSize: "0.78rem" }}
        >
          {error}
        </div>
      )}
    </div>
  );
}
