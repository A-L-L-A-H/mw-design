'use client';
import { useState, type ReactNode } from "react";
import { PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentPixelFx } from "../pixelfx-registry.js";
import {
  STATE_ILLUSTRATIONS,
  getStateIllustration,
  type StateIllustrationSlug,
} from "../lib/asset-registry.js";

export type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  fx?: boolean | "auto";
  className?: string;
  role?: string;
  illustration?: StateIllustrationSlug | string | ReactNode;
  basePath?: string;
  headingLevel?: 1 | 2 | 3 | 4;
};

function isStateIllustrationSlug(value: unknown): value is StateIllustrationSlug {
  return typeof value === "string" && (STATE_ILLUSTRATIONS as readonly string[]).includes(value);
}

export function EmptyState({
  title,
  description,
  icon,
  illustration,
  basePath = "",
  action,
  fx = "auto",
  className = "",
  headingLevel = 3,
}: EmptyStateProps) {
  const [hovered, setHovered] = useState(false);
  const fxEnabled = fx !== false;
  const resolvedFx = resolveComponentPixelFx("empty-state");
  const resolvedIllustration = isStateIllustrationSlug(illustration)
    ? getStateIllustration(illustration, { basePath })
    : null;

  return (
    <div
      className={`mw-ui-empty-state ${className}`.trim()}
      data-slot="empty-state"
      data-pixelfx={fxEnabled ? resolvedFx.effectId : "none"}
      data-pixelfx-ready="true"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {fxEnabled ? (
        <PixelFxComponentLayer
          effectId={resolvedFx.effectId}
          paletteId={resolvedFx.paletteId}
          layer={resolvedFx.layer}
          loop
          active={hovered}
          speed={resolvedFx.speed}
          seed={resolvedFx.seed}
          lightK={resolvedFx.lightK}
          placement="background"
        />
      ) : null}
      <div className="mw-ui-empty-state-inner">
        {resolvedIllustration ? (
          <div aria-hidden="true" className="mw-ui-empty-state-illustration">
            <img src={resolvedIllustration.src} alt="" decoding="async" />
          </div>
        ) : illustration ? (
          <div aria-hidden="true" className="mw-ui-empty-state-illustration">
            {illustration}
          </div>
        ) : icon ? (
          <div aria-hidden="true" className="mw-ui-empty-state-icon">
            {icon}
          </div>
        ) : null}
        {headingLevel === 1 && <h1 className="mw-ui-empty-state-title">{title}</h1>}
        {headingLevel === 2 && <h2 className="mw-ui-empty-state-title">{title}</h2>}
        {headingLevel === 3 && <h3 className="mw-ui-empty-state-title">{title}</h3>}
        {headingLevel === 4 && <h4 className="mw-ui-empty-state-title">{title}</h4>}
        {description ? (
          <p className="mw-ui-empty-state-description">{description}</p>
        ) : null}
        {action ? <div className="mw-ui-empty-state-action">{action}</div> : null}
      </div>
    </div>
  );
}
