'use client';
import { Tabs as RadixTabs } from "radix-ui";
import type { ComponentProps } from "react";
import { PixelFxComponentLayer, usePixelFxBurst } from "../pixelfx.js";
import {
  resolveComponentPixelFx,
  type EmpirePaletteId,
  type PixelFxEffectId,
} from "../pixelfx-registry.js";

export function Tabs({
  className,
  ...props
}: ComponentProps<typeof RadixTabs.Root>) {
  return (
    <RadixTabs.Root
      className={className ? `mw-ui-tabs ${className}` : "mw-ui-tabs"}
      {...props}
    />
  );
}

export function TabsList({
  className,
  ...props
}: ComponentProps<typeof RadixTabs.List>) {
  return (
    <RadixTabs.List
      className={className ? `mw-ui-tabs-list ${className}` : "mw-ui-tabs-list"}
      {...props}
    />
  );
}

export interface TabsTriggerProps
  extends ComponentProps<typeof RadixTabs.Trigger> {
  fx?: PixelFxEffectId | "auto" | false;
  fxPalette?: EmpirePaletteId;
}

export function TabsTrigger({
  fx = "auto",
  fxPalette,
  className,
  children,
  onClick,
  ...props
}: TabsTriggerProps) {
  const burst = usePixelFxBurst();
  const autoFx = resolveComponentPixelFx("tabs");
  const resolvedEffectId =
    fx === false ? null : fx === "auto" ? autoFx.effectId : fx;

  return (
    <RadixTabs.Trigger
      className={
        className ? `mw-ui-tabs-trigger ${className}` : "mw-ui-tabs-trigger"
      }
      data-pixelfx={resolvedEffectId ?? undefined}
      data-pixelfx-ready={resolvedEffectId ? "true" : undefined}
      onClick={(event) => {
        if (resolvedEffectId) burst.trigger();
        onClick?.(event);
      }}
      {...props}
    >
      {children}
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
          placement="burst"
          width={72}
          height={48}
          onComplete={burst.handleComplete}
        />
      ) : null}
    </RadixTabs.Trigger>
  );
}

export function TabsContent({
  className,
  ...props
}: ComponentProps<typeof RadixTabs.Content>) {
  return (
    <RadixTabs.Content
      className={
        className ? `mw-ui-tabs-content ${className}` : "mw-ui-tabs-content"
      }
      {...props}
    />
  );
}
