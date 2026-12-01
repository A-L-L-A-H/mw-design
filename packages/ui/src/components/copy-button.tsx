'use client';
import { forwardRef, useState } from "react";
import { Button, type ButtonSize, type ButtonVariant } from "./button.js";
import { copyToClipboard } from "../utils.js";
import type { PixelFxProp } from "../pixelfx-registry.js";

export interface CopyButtonProps {
  value: string | (() => string);
  timeoutMs?: number;
  onCopied?: (value: string) => void;
  label?: string;
  copiedLabel?: string;
  size?: ButtonSize;
  variant?: ButtonVariant;
  fx?: PixelFxProp;
  className?: string;
}

export const CopyButton = forwardRef<
  HTMLButtonElement,
  CopyButtonProps
>((
  {
    value,
    label = "Copy",
    copiedLabel = "Copied",
    size = "sm",
    variant = "outline",
    timeoutMs = 1800,
    onCopied,
    fx = "success-bloom",
    className,
  },
  ref,
) => {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const resolvedValue = typeof value === "function" ? value() : value;
    await copyToClipboard(resolvedValue);
    setCopied(true);
    onCopied?.(resolvedValue);
    window.setTimeout(() => setCopied(false), timeoutMs);
  }

  return (
    <Button
      ref={ref}
      size={size}
      variant={variant}
      fx={fx === "auto" ? "success-bloom" : fx}
      className={className}
      data-copied={copied ? "true" : "false"}
      data-slot="copy-button"
      onClick={handleCopy}
      type="button"
    >
      {copied ? copiedLabel : label}
    </Button>
  );
});
CopyButton.displayName = "CopyButton";
