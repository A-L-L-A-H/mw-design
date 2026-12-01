"use client";

import { Accordion as RadixAccordion } from "radix-ui";
import type { ComponentProps } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export function Accordion({
  className,
  fx = "auto",
  ...props
}: ComponentProps<typeof RadixAccordion.Root> & { fx?: PixelFxProp }) {
  const pfx = useComponentPixelFx({ kind: "accordion", fx });
  return (
    <RadixAccordion.Root
      className={cn("mw-ui-accordion", className)}
      {...pfx.dataAttributes}
      {...props}
    />
  );
}

export function AccordionItem({
  className,
  ...props
}: ComponentProps<typeof RadixAccordion.Item>) {
  return (
    <RadixAccordion.Item
      className={cn("mw-ui-accordion-item", className)}
      {...props}
    />
  );
}

export function AccordionTrigger({
  className,
  children,
  fx = "auto",
  onClick,
  ...props
}: ComponentProps<typeof RadixAccordion.Trigger> & { fx?: PixelFxProp }) {
  const pfx = useComponentPixelFx({
    kind: "accordion",
    fx,
    placement: "burst",
  });
  return (
    <RadixAccordion.Header style={{ margin: 0 }}>
      <RadixAccordion.Trigger
        className={cn("mw-ui-accordion-trigger", className)}
        {...pfx.dataAttributes}
        onClick={(e) => {
          pfx.triggerBurst(e);
          onClick?.(e);
        }}
        {...props}
      >
        <span>{children}</span>
        <span aria-hidden="true" className="mw-ui-accordion-chevron" />
        {pfx.layer}
      </RadixAccordion.Trigger>
    </RadixAccordion.Header>
  );
}

export function AccordionContent({
  className,
  ...props
}: ComponentProps<typeof RadixAccordion.Content>) {
  return (
    <RadixAccordion.Content
      className={cn("mw-ui-accordion-content", className)}
      {...props}
    />
  );
}
