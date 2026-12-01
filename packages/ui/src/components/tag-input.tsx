'use client';
import { useId, useState } from "react";
import { Label } from "./label.js";
import { Input } from "./input.js";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type TagInputProps = {
  id?: string;
  name?: string;
  label: string;
  value: string[];
  onValueChange: (next: string[]) => void;
  maxTags?: number;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  description?: string;
  fx?: PixelFxProp;
  className?: string;
};

export function TagInput({
  label,
  value,
  onValueChange,
  maxTags,
  placeholder = "Add tag",
  description,
  fx = "auto",
  className = "",
  id: providedId,
  name,
  required,
  disabled,
}: TagInputProps) {
  const id = providedId ?? useId();
  const [draft, setDraft] = useState("");
  const pfx = useComponentPixelFx({
    kind: "tag-input",
    fx,
    placement: "burst",
  });

  const addTag = (raw: string) => {
    const clean = raw.trim().replace(/,+$/u, "");
    if (!clean) return;
    if (value.includes(clean)) {
      setDraft("");
      return;
    }
    if (typeof maxTags === "number" && value.length >= maxTags) return;
    onValueChange([...value, clean]);
    pfx.triggerBurst();
    setDraft("");
  };

  return (
    <div
      className={cn("mw-ui-tag-input", className)}
      {...pfx.dataAttributes}
      style={{ position: "relative", display: "grid", gap: "0.45rem" }}
    >
      {pfx.layer}
      <Label htmlFor={id}>{label}</Label>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.35rem",
        }}
      >
        {value.map((tag) => (
          <li
            key={tag}
            className="mw-ui-tag"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.3rem",
              padding: "0.2rem 0.5rem",
              border: "1.5px solid var(--mw-border-strong)",
              background: "var(--mw-surface-muted)",
              fontSize: "0.78rem",
              fontWeight: 600,
            }}
          >
            <span>{tag}</span>
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={(e) => {
                pfx.triggerBurst(e);
                onValueChange(value.filter((item) => item !== tag));
              }}
              style={{
                border: "none",
                background: "transparent",
                color: "var(--mw-foreground)",
                cursor: "pointer",
                padding: 0,
                fontWeight: 700,
              }}
            >
              ×
            </button>
          </li>
        ))}
      </div>
      {value.map((tag, i) => (
        <input
          key={`hidden-${i}`}
          type="hidden"
          name={name}
          value={tag}
        />
      ))}
      <Input
        id={id}
        type="text"
        value={draft}
        placeholder={placeholder}
        required={required && value.length === 0}
        disabled={(typeof maxTags === "number" && value.length >= maxTags) || (disabled ?? false)}
        onChange={(event) => setDraft(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === ",") {
            event.preventDefault();
            addTag(draft);
          }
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
