'use client';
import { useId, useRef } from "react";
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
  name,
  fx = "auto",
  className = "",
  id: providedId,
}: DatePickerProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const timeInputRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef(value?.time);
  const dateRef = useRef(value?.date);
  const pfx = useComponentPixelFx({ kind: "date-picker", fx });
  // `value === undefined` is uncontrolled (refs mirror user input);
  // any provided value (including null) owns both fields so external resets clear them.
  const controlled = value !== undefined;
  const dateVal = controlled ? (value?.date ?? "") : undefined;
  const timeVal = controlled ? (value?.time ?? "") : undefined;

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
          name={name}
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
            dateRef.current = nextDate;
            if (!nextDate) {
              timeRef.current = undefined;
              if (timeInputRef.current) {
                timeInputRef.current.value = '';
              }
              onValueChange(null);
            } else {
              const changeValue: DatePickerValue = { date: nextDate };
              if (includeTime && timeRef.current !== undefined) changeValue.time = timeRef.current;
              onValueChange(changeValue);
            }
          }}
        />
        {includeTime ? (
          <Input
            ref={timeInputRef}
            id={`${id}-time`}
            type="time"
            name={name ? `${name}-time` : undefined}
            aria-label={`${label} time`}
            value={timeVal}
            onChange={(event) => {
              const nextTime = event.currentTarget.value;
              timeRef.current = nextTime;
              const changeValue: DatePickerValue = { date: dateRef.current ?? '' };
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
