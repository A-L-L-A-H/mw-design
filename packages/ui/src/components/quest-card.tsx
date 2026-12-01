'use client';
import { useState, forwardRef, type HTMLAttributes } from "react";
import { Badge } from "./badge.js";
import { Progress } from "./progress.js";
import { PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentPixelFx } from "../pixelfx-registry.js";

export type QuestStatus = "active" | "completed" | "locked";

export type RewardBadgeEntry = {
  id: string;
  label: string;
  icon?: React.ReactNode;
  rarity?: "common" | "rare" | "epic" | "legendary";
};

export type RewardPanelProps = {
  title: string;
  description?: string;
  completedCount?: number;
  totalCount?: number;
  headingLevel?: number;
  entries?: RewardBadgeEntry[];
  badges?: Array<{ badgeId: string; title: string; rank: string; unlocked: boolean }>;
  fx?: boolean | "auto";
  className?: string;
} & HTMLAttributes<HTMLDivElement>;

export const RewardPanel = forwardRef<HTMLDivElement, RewardPanelProps>(
  function RewardPanel(
    {
      title,
      entries = [],
      completedCount,
      totalCount,
      badges = [],
      fx = "auto",
      className = "",
    },
    ref
  ) {
    const [hovered, setHovered] = useState(false);
    const fxEnabled = fx !== false;
    const resolvedFx = resolveComponentPixelFx("quest-card");
    const unlockedCount = badges.filter((b) => b.unlocked).length;

    return (
      <section
        ref={ref}
        className={`mw-ui-reward-panel ${className}`.trim()}
        data-pixelfx={fxEnabled ? resolvedFx.effectId : "none"}
        data-pixelfx-ready="true"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          position: "relative",
          overflow: "hidden",
          display: "grid",
          gap: "0.65rem",
          padding: "1rem",
          border: "2px solid var(--mw-border-strong)",
          background: "var(--mw-surface)",
          boxShadow: "var(--mw-shadow-ink)",
        }}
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
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "grid",
            gap: "0.5rem",
          }}
        >
          <strong style={{ fontSize: "0.95rem" }}>{title}</strong>
          {completedCount !== undefined && totalCount !== undefined ? (
            <small style={{ color: "var(--mw-muted-foreground)", fontWeight: 600 }}>
              {completedCount}/{totalCount} complete · {unlockedCount} unlocked
            </small>
          ) : null}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
            {entries.map((entry) => (
              <Badge
                key={entry.id}
                variant={
                  entry.rarity === "legendary"
                    ? "magenta"
                    : entry.rarity === "epic"
                    ? "magenta"
                    : entry.rarity === "rare"
                    ? "magenta"
                    : "default"
                }
                size="sm"
              >
                {entry.icon ? <span>{entry.icon}</span> : entry.label}
              </Badge>
            ))}
            {badges.map((badge) => (
              <span key={badge.badgeId} style={{ fontSize: "0.75rem", color: "var(--mw-muted-foreground)" }}>
                {badge.badgeId}.png
              </span>
            ))}
          </div>
        </div>
      </section>
    );
  }
);

export type QuestCardProps = {
  title: string;
  description?: string;
  completedSteps: number;
  totalSteps: number;
  status?: QuestStatus;
  badgeId?: string;
  rewardLabel?: string;
  basePath?: string;
  fx?: boolean | "auto";
  className?: string;
} & HTMLAttributes<HTMLDivElement>;

export const QuestCard = forwardRef<HTMLDivElement, QuestCardProps>(
  function QuestCard(
    {
      title,
      description,
      completedSteps,
      totalSteps,
      status = "active",
      rewardLabel,
      fx = "auto",
      className = "",
    },
    ref
  ) {
    const [hovered, setHovered] = useState(false);
    const pct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
    const fxEnabled = fx !== false;
    const resolvedFx = resolveComponentPixelFx("quest-card", status);

    return (
      <article
        ref={ref}
        className={`mw-ui-quest-card ${className}`.trim()}
        data-pixelfx={fxEnabled ? resolvedFx.effectId : "none"}
        data-pixelfx-ready="true"
        data-status={status}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          position: "relative",
          overflow: "hidden",
          display: "grid",
          gap: "0.65rem",
          padding: "1rem",
          border: "2px solid var(--mw-border-strong)",
          background: "var(--mw-surface)",
          boxShadow: "var(--mw-shadow-ink)",
        }}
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
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "grid",
            gap: "0.65rem",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.5rem",
            }}
          >
            <strong style={{ fontSize: "1rem" }}>{title}</strong>
            <Badge variant={status === "completed" ? "success" : "magenta"} size="sm">
              {status.toUpperCase()} · {completedSteps}/{totalSteps}
            </Badge>
          </div>
          {description ? (
            <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--mw-muted-foreground)" }}>
              {description}
            </p>
          ) : null}
          <Progress 
            value={completedSteps} 
            max={totalSteps}
            variant="magenta" 
            size="md" 
            label={`${title} · ${completedSteps}/${totalSteps} steps (${pct}%)`}
          />
          {rewardLabel ? (
            <small style={{ color: "var(--mw-muted-foreground)", fontWeight: 600 }}>
              {rewardLabel}
            </small>
          ) : null}
        </div>
      </article>
    );
  }
);

export type AchievementBadgeProps = {
  badgeId: string;
  title: string;
  rank?: string;
  unlocked?: boolean;
  basePath?: string;
  fx?: boolean | "auto";
  className?: string;
} & HTMLAttributes<HTMLDivElement>;

export const AchievementBadge = forwardRef<HTMLDivElement, AchievementBadgeProps>(
  function AchievementBadge(
    {
      title,
      rank,
      unlocked = true,
      fx = "auto",
      className = "",
    },
    ref
  ) {
    const [hovered, setHovered] = useState(false);
    const fxEnabled = fx !== false && unlocked;
    const resolvedFx = resolveComponentPixelFx("achievement-toast");

    return (
      <div
        ref={ref}
        className={`mw-ui-achievement-badge ${className}`.trim()}
        data-unlocked={unlocked ? "true" : "false"}
        data-pixelfx={fxEnabled ? resolvedFx.effectId : "none"}
        data-pixelfx-ready="true"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          position: "relative",
          overflow: "hidden",
          display: "inline-flex",
          alignItems: "center",
          gap: "0.6rem",
          padding: "0.55rem 0.85rem",
          border: "2px solid var(--mw-border-strong)",
          background: unlocked ? "var(--mw-surface)" : "var(--mw-surface-muted)",
          opacity: unlocked ? 1 : 0.6,
          boxShadow: unlocked ? "var(--mw-shadow-ink)" : "none",
        }}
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
        <span
          aria-hidden="true"
          style={{
            position: "relative",
            zIndex: 2,
            width: "2rem",
            height: "2rem",
            display: "grid",
            placeItems: "center",
            background: unlocked ? "var(--mw-yellow)" : "var(--mw-border)",
            color: "var(--mw-on-accent)",
            fontWeight: 800,
            border: "1.5px solid var(--mw-ink)",
          }}
        >
          {unlocked ? "★" : "🔒"}
        </span>
        <div style={{ position: "relative", zIndex: 2, display: "grid" }}>
          <strong style={{ fontSize: "0.86rem" }}>{title}</strong>
          <small style={{ fontSize: "0.74rem", color: "var(--mw-muted-foreground)" }}>
            {rank ?? "Badge"} · {unlocked ? "Unlocked" : "Locked"}
          </small>
        </div>
      </div>
    );
  }
);
