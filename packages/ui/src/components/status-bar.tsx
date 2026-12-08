"use client";
import { Badge } from "./badge.js";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type StatusBarStepState = "done" | "active" | "disabled";

export type StatusBarStep = {
  id: string;
  label: string;
  state: StatusBarStepState;
  count?: number;
};

export type StatusBarProps = {
  steps: readonly StatusBarStep[];
  fx?: PixelFxProp;
  className?: string;
};

export function StatusBar({
  steps,
  fx = "auto",
  className = "",
}: StatusBarProps) {
  const pfx = useComponentPixelFx({
    kind: "status-bar",
    fx,
    placement: "background",
  });
  return (
    <ol
      className={cn("mw-ui-status-bar", className)}
      aria-label="Workflow status"
      {...pfx.dataAttributes}
      {...pfx.handlers}
    >
      {pfx.layer}
      {steps.map((step, index) => {
        const isActive = step.state === "active";
        const isDone = step.state === "done";
        return (
          <li
            key={step.id}
            className="mw-ui-status-step"
            data-state={step.state}
            aria-current={isActive ? "step" : undefined}
          >
            <span className="mw-ui-status-step-index">
              {isDone ? "✓" : index + 1}
            </span>
            <span>{step.label}</span>
            {typeof step.count === "number" ? (
              <Badge size="sm" variant={isActive ? "magenta" : "default"}>
                {step.count}
              </Badge>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
