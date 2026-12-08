'use client';
import { Dialog as RadixDialog } from "radix-ui";
import { useEffect, type ComponentProps, type HTMLAttributes } from "react";
import {
  JaggedBorderSvg,
  PixelFxComponentLayer,
  usePixelFxBurst,
} from "../pixelfx.js";
import { cn } from "../utils.js";
import { CloseIcon } from "../icons/close.js";
import {
  resolveComponentPixelFx,
  type EmpirePaletteId,
  type PixelFxEffectId,
} from "../pixelfx-registry.js";

export const Dialog = RadixDialog.Root;

export function DialogTrigger({
  className,
  ...props
}: ComponentProps<typeof RadixDialog.Trigger>) {
  return (
    <RadixDialog.Trigger
      data-slot="dialog-trigger"
      className={cn("mw-ui-dialog-trigger", className)}
      {...props}
    />
  );
}

export function DialogClose({
  className,
  ...props
}: ComponentProps<typeof RadixDialog.Close>) {
  return (
    <RadixDialog.Close
      data-slot="dialog-close"
      className={cn("mw-ui-dialog-close", className)}
      {...props}
    />
  );
}

export interface DialogContentProps
  extends ComponentProps<typeof RadixDialog.Content> {
  jagged?: boolean;
  fx?: PixelFxEffectId | "auto" | false;
  fxPalette?: EmpirePaletteId;
  showCloseButton?: boolean;
}

export function DialogContent({
  jagged = true,
  fx = "auto",
  fxPalette,
  showCloseButton = true,
  className,
  children,
  ...props
}: DialogContentProps) {
  const burst = usePixelFxBurst();
  const autoFx = resolveComponentPixelFx("dialog");
  const resolvedEffectId =
    fx === false ? null : fx === "auto" ? autoFx.effectId : fx;

  const triggerBurst = burst.trigger;
  useEffect(() => {
    if (resolvedEffectId) {
      triggerBurst();
    }
  }, [resolvedEffectId, triggerBurst]);

  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay
        className="mw-ui-dialog-overlay"
        data-slot="dialog-overlay"
      />
      <RadixDialog.Content
        className={
          className
            ? `mw-ui-dialog-content ${className}`
            : "mw-ui-dialog-content"
        }
        data-jagged={jagged ? "true" : undefined}
        data-pixelfx={resolvedEffectId ?? undefined}
        data-pixelfx-ready={resolvedEffectId ? "true" : undefined}
        data-slot="dialog-content"
        {...props}
      >
        {jagged ? <JaggedBorderSvg color="var(--mw-magenta)" /> : null}
        {resolvedEffectId ? (
          <PixelFxComponentLayer
            effectId={resolvedEffectId}
            paletteId={fxPalette ?? autoFx.paletteId}
            layer={autoFx.layer}
            loop={false}
            active={burst.active}
            speed={autoFx.speed}
            seed={autoFx.seed + burst.triggerKey}
            lightK={autoFx.lightK}
            triggerKey={burst.triggerKey}
            placement="background"
            onComplete={burst.handleComplete}
          />
        ) : null}
        {showCloseButton ? (
          <RadixDialog.Close
            className="mw-ui-dialog-close"
            aria-label="Close dialog"
          >
            <CloseIcon aria-hidden="true" />
          </RadixDialog.Close>
        ) : null}
        {children}
      </RadixDialog.Content>
    </RadixDialog.Portal>
  );
}

export function DialogHeader({
  style,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div style={{ display: "grid", gap: "0.35rem", ...style }} {...props} />
  );
}

export function DialogFooter({
  style,
  showCloseButton: _showCloseButton,
  ...props
}: HTMLAttributes<HTMLDivElement> & { showCloseButton?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "flex-end",
        gap: "0.5rem",
        flexWrap: "wrap",
        ...style,
      }}
      {...props}
    />
  );
}

export function DialogTitle({
  style,
  ...props
}: ComponentProps<typeof RadixDialog.Title>) {
  return (
    <RadixDialog.Title
      style={{ margin: 0, fontSize: "1.08rem", fontWeight: 700, ...style }}
      {...props}
    />
  );
}

export function DialogDescription({
  style,
  ...props
}: ComponentProps<typeof RadixDialog.Description>) {
  return (
    <RadixDialog.Description
      style={{
        margin: 0,
        fontSize: "0.86rem",
        color: "var(--mw-muted-foreground)",
        ...style,
      }}
      {...props}
    />
  );
}
