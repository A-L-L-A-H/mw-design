"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { getCharacterById } from "./characters.js";
import { Button } from "./components/button.js";
import { Badge } from "./components/badge.js";
import { CartoonRig } from "./cartoon.js";
import { PixelFxComponentLayer, usePixelFxBurst } from "./pixelfx.js";
import { resolveComponentPixelFx } from "./pixelfx-registry.js";

export type StatGaugeTone = "hp" | "mp" | "xp" | "shield" | "stamina";

const GAUGE_COLORS: Record<StatGaugeTone, string> = {
  hp: "var(--mw-destructive)",
  mp: "var(--mw-cyan)",
  xp: "var(--mw-yellow)",
  shield: "var(--mw-violet)",
  stamina: "var(--mw-success)",
};

export type StatGaugeProps = {
  label: string;
  value: number;
  max?: number;
  tone?: StatGaugeTone;
  segments?: number;
  fx?: boolean | "auto";
  className?: string;
};

export function StatGauge({
  label,
  value,
  max = 100,
  tone = "hp",
  segments = 1,
  fx = "auto",
  className = "",
}: StatGaugeProps) {
  const [hovered, setHovered] = useState(false);
  const pct = Math.max(0, Math.min(100, Math.round((value / Math.max(1, max)) * 100)));
  const fxEnabled = fx !== false;
  const resolvedFx = resolveComponentPixelFx("stat-gauge", tone);

  return (
    <div
      className={`mw-ui-stat-gauge ${className}`.trim()}
      data-tone={tone}
      data-pixelfx={fxEnabled ? resolvedFx.effectId : "none"}
      data-pixelfx-ready="true"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ display: "grid", gap: "0.3rem", width: "100%" }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: "0.78rem",
          fontWeight: 700,
          letterSpacing: "0.06em",
        }}
      >
        <span>{label}</span>
        <span style={{ fontFamily: "var(--mw-font-mono)" }}>
          {value}/{max}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        style={{
          position: "relative",
          height: "0.85rem",
          border: "2px solid var(--mw-ink)",
          background: "var(--mw-surface-muted)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            background: GAUGE_COLORS[tone],
            transition: "width 180ms ease",
          }}
        />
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
            placement="inline"
          />
        ) : null}
        {segments > 1 ? (
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 2,
              display: "grid",
              gridTemplateColumns: `repeat(${segments}, 1fr)`,
              pointerEvents: "none",
            }}
          >
            {Array.from({ length: segments }, (_, i) => (
              <span
                key={i}
                style={{
                  borderRight:
                    i < segments - 1
                      ? "1.5px solid color-mix(in srgb, var(--mw-night) 45%, transparent)"
                      : undefined,
                }}
              />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export type BossHealthBarProps = {
  characterId: string;
  hp: number;
  maxHp: number;
  phases?: number;
  stagger?: number;
  broken?: boolean;
  fx?: boolean | "auto";
  className?: string;
};

export function BossHealthBar({
  characterId,
  hp,
  maxHp,
  phases = 3,
  stagger = 0,
  broken = false,
  fx = "auto",
  className = "",
}: BossHealthBarProps) {
  const [hovered, setHovered] = useState(false);
  const boss = getCharacterById(characterId);
  const clampedStagger = Math.max(0, Math.min(100, stagger));
  const fxEnabled = fx !== false;
  const resolvedFx = resolveComponentPixelFx("boss-health-bar");

  return (
    <section
      className={`mw-ui-boss-health-bar ${className}`.trim()}
      data-broken={broken ? "true" : "false"}
      data-pixelfx={fxEnabled ? resolvedFx.effectId : "none"}
      data-pixelfx-ready="true"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        overflow: "hidden",
        display: "grid",
        gap: "0.55rem",
        padding: "0.9rem 1rem",
        border: "2.5px solid var(--mw-border-strong)",
        background: "var(--mw-night-raised)",
        color: "var(--mw-moon)",
        boxShadow: broken
          ? "4px 4px 0 0 var(--mw-yellow)"
          : "4px 4px 0 0 var(--mw-magenta)",
      }}
    >
      {fxEnabled ? (
        <PixelFxComponentLayer
          effectId={resolvedFx.effectId}
          paletteId={broken ? "empire-yellow" : resolvedFx.paletteId}
          layer={resolvedFx.layer}
          loop
          active={broken || hovered}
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
          gap: "0.55rem",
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
          <div>
            <strong
              style={{
                fontFamily: "var(--mw-font-display)",
                fontSize: "1.15rem",
                letterSpacing: "0.05em",
              }}
            >
              {boss?.name ?? characterId}
            </strong>
            {boss?.title ? (
              <small style={{ marginLeft: "0.5rem", opacity: 0.78 }}>
                {boss.title}
              </small>
            ) : null}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <Badge size="sm" variant={broken ? "warning" : "destructive"}>
              {broken ? "STAGGER BROKEN!" : `${phases} PHASES`}
            </Badge>
          </div>
        </div>
        <StatGauge label="BOSS HP" value={hp} max={maxHp} tone="hp" segments={phases} />
        <StatGauge label="STAGGER" value={clampedStagger} max={100} tone="xp" />
      </div>
    </section>
  );
}

export type LootRevealCardProps = {
  characterId: string;
  revealed: boolean;
  onRevealChange?: (revealed: boolean) => void;
  fx?: boolean | "auto";
  className?: string;
};

export function LootRevealCard({
  characterId,
  revealed,
  onRevealChange,
  fx = "auto",
  className = "",
}: LootRevealCardProps) {
  const [hovered, setHovered] = useState(false);
  const burst = usePixelFxBurst();
  const prevRevealedRef = useRef(revealed);
  const profile = getCharacterById(characterId);
  const fxEnabled = fx !== false;
  const resolvedFx = resolveComponentPixelFx("loot-reveal-card", profile?.rarity);

  useEffect(() => {
    if (!prevRevealedRef.current && revealed && fxEnabled) {
      burst.trigger();
    }
    prevRevealedRef.current = revealed;
  }, [revealed, fxEnabled, burst]);

  return (
    <div
      className={`mw-ui-loot-reveal-card ${className}`.trim()}
      data-revealed={revealed ? "true" : "false"}
      data-pixelfx={fxEnabled ? resolvedFx.effectId : "none"}
      data-pixelfx-ready="true"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        overflow: "hidden",
        display: "grid",
        gap: "0.65rem",
        padding: "0.9rem",
        border: "2px solid var(--mw-border-strong)",
        background: revealed ? "var(--mw-surface)" : "var(--mw-night-raised)",
        color: revealed ? "var(--mw-foreground)" : "var(--mw-moon)",
        boxShadow: "var(--mw-shadow-ink)",
      }}
    >
      {fxEnabled ? (
        <PixelFxComponentLayer
          effectId={resolvedFx.effectId}
          paletteId={resolvedFx.paletteId}
          layer={resolvedFx.layer}
          loop={!burst.active}
          active={burst.active || hovered}
          speed={resolvedFx.speed}
          seed={resolvedFx.seed + burst.triggerKey}
          lightK={resolvedFx.lightK}
          triggerKey={burst.triggerKey}
          placement={burst.active ? "burst" : "background"}
          onComplete={burst.active ? burst.handleComplete : undefined}
        />
      ) : null}
      <div style={{ position: "relative", zIndex: 2 }}>
        {revealed && profile ? (
          <div style={{ display: "flex", alignItems: "center", gap: "0.8rem" }}>
            <CartoonRig characterId={profile.id} mood="happy" size="sm" breathing={false} />
            <div style={{ display: "grid", gap: "0.2rem" }}>
              <Badge
                size="sm"
                variant={
                  profile.rarity === "mythic" || profile.rarity === "legendary"
                    ? "magenta"
                    : "cyan"
                }
              >
                {profile.rarity.toUpperCase()} · {profile.element.toUpperCase()}
              </Badge>
              <strong>{profile.name}</strong>
              <small style={{ color: "var(--mw-muted-foreground)" }}>
                {profile.title} · {profile.codename}
              </small>
            </div>
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.75rem",
            }}
          >
            <div>
              <strong style={{ display: "block" }}>Sealed Signal Capsule</strong>
              <small style={{ opacity: 0.78 }}>
                Click reveal to inspect summoned roster character.
              </small>
            </div>
            <Button
              size="sm"
              variant="magenta"
              onClick={() => onRevealChange?.(true)}
            >
              Reveal
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export type SkillTreeNodeState = "locked" | "available" | "unlocked";

export type SkillTreeNode = {
  readonly id: string;
  readonly label: string;
  readonly summary: string;
  readonly cost: number;
  readonly x: number;
  readonly y: number;
  readonly state: SkillTreeNodeState;
  readonly requires?: readonly string[];
};

export type SkillTreeGraphProps = {
  title?: string;
  availablePoints: number;
  nodes: readonly SkillTreeNode[];
  onUnlockNode?: (node: SkillTreeNode) => void;
  className?: string;
};

export function SkillTreeGraph({
  title = "Skill Tree",
  availablePoints,
  nodes,
  onUnlockNode,
  className = "",
}: SkillTreeGraphProps) {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  return (
    <section
      className={`mw-ui-skill-tree ${className}`.trim()}
      style={{
        display: "grid",
        gap: "0.75rem",
        padding: "1rem",
        border: "2px solid var(--mw-border-strong)",
        background: "var(--mw-surface)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "0.5rem",
        }}
      >
        <strong style={{ fontFamily: "var(--mw-font-display)", fontSize: "1.05rem" }}>
          {title}
        </strong>
        <Badge variant="magenta" size="sm">
          {availablePoints} SP Available
        </Badge>
      </div>

      <div
        style={{
          position: "relative",
          minHeight: "17rem",
          border: "1.5px solid var(--mw-border)",
          background: "var(--mw-surface-muted)",
          overflow: "hidden",
        }}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
          }}
        >
          {nodes.flatMap((node) =>
            (node.requires ?? []).map((reqId) => {
              const parent = nodeMap.get(reqId);
              if (!parent) return null;
              const active =
                parent.state === "unlocked" && node.state !== "locked";
              return (
                <line
                  key={`${reqId}-${node.id}`}
                  x1={parent.x}
                  y1={parent.y}
                  x2={node.x}
                  y2={node.y}
                  stroke={active ? "var(--mw-magenta)" : "var(--mw-border)"}
                  strokeWidth={active ? "1.6" : "0.9"}
                />
              );
            }),
          )}
        </svg>

        {nodes.map((node) => {
          const canUnlock =
            node.state === "available" && availablePoints >= node.cost;
          return (
            <button
              key={node.id}
              type="button"
              disabled={!canUnlock}
              title={node.summary}
              onClick={() => onUnlockNode?.(node)}
              style={{
                position: "absolute",
                left: `${node.x}%`,
                top: `${node.y}%`,
                transform: "translate(-50%, -50%)",
                padding: "0.35rem 0.6rem",
                border:
                  node.state === "unlocked"
                    ? "2px solid var(--mw-magenta)"
                    : canUnlock
                      ? "2px solid var(--mw-cyan)"
                      : "1.5px solid var(--mw-border)",
                background:
                  node.state === "unlocked"
                    ? "var(--mw-magenta)"
                    : "var(--mw-surface)",
                color:
                  node.state === "unlocked"
                    ? "var(--mw-on-magenta)"
                    : "var(--mw-foreground)",
                opacity: node.state === "locked" ? 0.55 : 1,
                cursor: canUnlock ? "pointer" : "default",
                fontSize: "0.74rem",
                fontWeight: 700,
                boxShadow: "2px 2px 0 0 var(--mw-ink)",
                whiteSpace: "nowrap",
              }}
            >
              {node.label} ({node.cost} SP)
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function DialogueBox({
  speaker,
  children,
}: {
  speaker: string;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        padding: "0.85rem 1rem",
        border: "2px solid var(--mw-ink)",
        background: "var(--mw-surface)",
        boxShadow: "var(--mw-shadow-ink)",
      }}
    >
      <strong style={{ display: "block", marginBottom: "0.25rem", color: "var(--mw-magenta)" }}>
        {speaker}
      </strong>
      <div>{children}</div>
    </div>
  );
}

export function InventoryGrid({
  items,
}: {
  items: readonly { id: string; label: string; count?: number }[];
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(6.5rem, 1fr))",
        gap: "0.5rem",
      }}
    >
      {items.map((item) => (
        <div
          key={item.id}
          style={{
            padding: "0.55rem",
            border: "1.5px solid var(--mw-border)",
            background: "var(--mw-surface)",
            fontSize: "0.78rem",
            fontWeight: 600,
          }}
        >
          {item.label} {typeof item.count === "number" ? `×${item.count}` : ""}
        </div>
      ))}
    </div>
  );
}

export function ActionHotbar({
  slots,
  onTrigger,
}: {
  slots: readonly { id: string; key: string; label: string }[];
  onTrigger?: (id: string) => void;
}) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
      {slots.map((slot) => (
        <Button
          key={slot.id}
          size="xs"
          variant="outline"
          onClick={() => onTrigger?.(slot.id)}
        >
          [{slot.key}] {slot.label}
        </Button>
      ))}
    </div>
  );
}

export function ComboCounter({
  count,
  fx = "auto",
}: {
  count: number;
  fx?: boolean | "auto";
}) {
  const burst = usePixelFxBurst();
  const prevCountRef = useRef(count);
  const fxEnabled = fx !== false;
  const resolvedFx = resolveComponentPixelFx("combo-counter");

  useEffect(() => {
    if (prevCountRef.current !== count && fxEnabled) {
      burst.trigger();
    }
    prevCountRef.current = count;
  }, [count, fxEnabled, burst]);

  return (
    <div
      className="mw-ui-combo-counter"
      data-pixelfx={fxEnabled ? resolvedFx.effectId : "none"}
      data-pixelfx-ready="true"
      style={{
        position: "relative",
        overflow: "hidden",
        display: "inline-flex",
        alignItems: "baseline",
        gap: "0.35rem",
        padding: "0.3rem 0.7rem",
        background: "var(--mw-magenta)",
        color: "var(--mw-on-magenta)",
        fontFamily: "var(--mw-font-display)",
        border: "2px solid var(--mw-ink)",
      }}
    >
      {fxEnabled ? (
        <PixelFxComponentLayer
          effectId={resolvedFx.effectId}
          paletteId={resolvedFx.paletteId}
          layer={resolvedFx.layer}
          loop={false}
          active={burst.active}
          speed={resolvedFx.speed}
          seed={resolvedFx.seed + burst.triggerKey}
          lightK={resolvedFx.lightK}
          triggerKey={burst.triggerKey}
          placement="burst"
          onComplete={burst.handleComplete}
        />
      ) : null}
      <span style={{ position: "relative", zIndex: 2, fontSize: "1.45rem" }}>
        {count}
      </span>
      <span style={{ position: "relative", zIndex: 2, fontSize: "0.78rem" }}>
        HITS
      </span>
    </div>
  );
}

export function RadialMenu({
  items,
  onSelect,
}: {
  items: readonly { id: string; label: string }[];
  onSelect?: (id: string) => void;
}) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
      {items.map((item) => (
        <Button
          key={item.id}
          size="xs"
          variant="outline"
          onClick={() => onSelect?.(item.id)}
        >
          {item.label}
        </Button>
      ))}
    </div>
  );
}

export function TurnOrderStrip({
  characterIds,
  activeIndex = 0,
}: {
  characterIds: readonly string[];
  activeIndex?: number;
}) {
  return (
    <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
      {characterIds.map((id, i) => {
        const char = getCharacterById(id);
        return (
          <Badge
            key={`${id}-${i}`}
            variant={i === activeIndex ? "magenta" : "default"}
            size="sm"
          >
            {i + 1}. {char?.name ?? id}
          </Badge>
        );
      })}
    </div>
  );
}

export function AchievementToast({
  title,
  subtitle,
  fx = "auto",
}: {
  title: string;
  subtitle?: string;
  fx?: boolean | "auto";
}) {
  const [hovered, setHovered] = useState(false);
  const fxEnabled = fx !== false;
  const resolvedFx = resolveComponentPixelFx("achievement-toast");

  return (
    <div
      role="status"
      className="mw-ui-achievement-toast"
      data-pixelfx={fxEnabled ? resolvedFx.effectId : "none"}
      data-pixelfx-ready="true"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        overflow: "hidden",
        padding: "0.65rem 0.9rem",
        border: "2px solid var(--mw-yellow)",
        background: "var(--mw-night-raised)",
        color: "var(--mw-moon)",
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
      <div style={{ position: "relative", zIndex: 2 }}>
        <strong style={{ display: "block" }}>★ {title}</strong>
        {subtitle ? <small style={{ opacity: 0.8 }}>{subtitle}</small> : null}
      </div>
    </div>
  );
}

export function TacticalRadar({
  blips = 3,
}: {
  blips?: number;
}) {
  return (
    <svg viewBox="0 0 80 80" width="72" height="72" aria-label={`Tactical radar with ${blips} blips`}>
      <circle cx="40" cy="40" r="36" fill="var(--mw-night)" stroke="var(--mw-cyan)" strokeWidth="2" />
      <circle cx="40" cy="40" r="22" fill="none" stroke="var(--mw-cyan)" strokeOpacity="0.4" />
      <line x1="40" y1="4" x2="40" y2="76" stroke="var(--mw-cyan)" strokeOpacity="0.35" />
      <line x1="4" y1="40" x2="76" y2="40" stroke="var(--mw-cyan)" strokeOpacity="0.35" />
      <circle cx="52" cy="28" r="3" fill="var(--mw-magenta)" />
      {blips > 1 ? <circle cx="28" cy="48" r="3" fill="var(--mw-yellow)" /> : null}
      {blips > 2 ? <circle cx="46" cy="56" r="2.5" fill="var(--mw-cyan)" /> : null}
    </svg>
  );
}

export function useGamepadNavigation(onDirection?: (dir: "up" | "down" | "left" | "right") => void) {
  const [connected, setConnected] = useState(false);
  useEffect(() => {
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    window.addEventListener("gamepadconnected", onConnect);
    window.addEventListener("gamepaddisconnected", onDisconnect);
    return () => {
      window.removeEventListener("gamepadconnected", onConnect);
      window.removeEventListener("gamepaddisconnected", onDisconnect);
    };
  }, [onDirection]);
  return { connected };
}
