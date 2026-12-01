'use client';
import type { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./dialog.js";
import { Button } from "./button.js";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";

export type ConfirmDialogProps = {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  warningBanner?: ReactNode;
  consequence?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  error?: ReactNode;
  fx?: PixelFxProp;
  onConfirm: () => void;
  onCancel?: () => void;
};

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  warningBanner,
  consequence,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  busy = false,
  error,
  fx = "auto",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const pfx = useComponentPixelFx({
    kind: "confirm-dialog",
    variant: destructive ? "destructive" : "default",
    fx,
    forceActive: open,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-slot="confirm-dialog"
        data-destructive={destructive ? "true" : undefined}
        aria-busy={busy ? "true" : undefined}
        {...pfx.dataAttributes}
      >
        {pfx.layer}
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? (
            <DialogDescription>{description}</DialogDescription>
          ) : null}
        </DialogHeader>
        {error ? (
          <div role="alert" style={{ color: "var(--mw-destructive)" }}>
            {error}
          </div>
        ) : null}
        {warningBanner ? (
          <div
            role="note"
            style={{
              padding: "0.65rem 0.8rem",
              border: "1.5px solid var(--mw-warning)",
              background: "color-mix(in srgb, var(--mw-warning) 14%, var(--mw-surface))",
              fontSize: "0.84rem",
              fontWeight: 600,
            }}
          >
            {warningBanner}
          </div>
        ) : null}
        {consequence ? (
          <p
            style={{
              margin: 0,
              fontSize: "0.84rem",
              color: "var(--mw-muted-foreground)",
            }}
          >
            {consequence}
          </p>
        ) : null}
        <DialogFooter>
          <Button
              size="sm"
              variant="outline"
              disabled={busy}
              type="button"
              onClick={() => {
              if (busy) return;
              onCancel?.();
              onOpenChange?.(false);
            }}
          >
            {cancelLabel}
          </Button>
          <Button
              size="sm"
              variant={destructive ? "destructive" : "default"}
              disabled={busy}
              type="button"
              onClick={() => {
              if (!busy) onConfirm();
            }}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
