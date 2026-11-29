import { forwardRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn.js";

export type PanelProps = Omit<
  ComponentProps<"section">,
  "children" | "title"
> & {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  surface?: "default" | "ink" | "paper";
  frame?: "line" | "torn" | "scuffed" | "grunge" | "pencil-sketch";
  treatment?: "none" | "funky-zine" | "cinematic-noir";
  density?: "comfortable" | "compact" | "micro" | "spacious";
  contentClassName?: string;
  headingLevel?: 2 | 3 | 4;
};

export const Panel = forwardRef<HTMLElement, PanelProps>(function Panel(
  {
    title,
    description,
    actions,
    children,
    surface = "default",
    frame = "line",
    treatment = "none",
    density = "comfortable",
    contentClassName,
    headingLevel = 2,
    className,
    ...props
  },
  ref,
) {
  const Heading = `h${headingLevel}` as const;
  return (
    <section
      ref={ref}
      className={cn("mw-ui-panel", className)}
      data-density={density}
      data-frame={frame}
      data-surface={surface}
      data-treatment={treatment}
      {...props}
    >
      {title || description || actions ? (
        <header className="mw-ui-panel-header">
          <div>
            {title ? (
              <Heading className="mw-ui-panel-title">{title}</Heading>
            ) : null}
            {description ? (
              <p className="mw-ui-panel-description">{description}</p>
            ) : null}
          </div>
          {actions ? (
            <div className="mw-ui-panel-actions">{actions}</div>
          ) : null}
        </header>
      ) : null}
      <div className={cn("mw-ui-panel-content", contentClassName)}>
        {children}
      </div>
    </section>
  );
});
