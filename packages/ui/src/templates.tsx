"use client";

import { useState } from "react";
import { Badge } from "./components/badge.js";
import { Button } from "./components/button.js";
import { Card, CardContent, CardHeader, CardTitle } from "./components/card.js";
import { KineticText } from "./motion.js";
import {
  ActionHotbar,
  BossHealthBar,
  ComboCounter,
  StatGauge,
  TurnOrderStrip,
} from "./game.js";
import {
  CartoonRig,
  EpisodeTitleCard,
  OnomatopoeiaSFX,
  StoryboardPlayer,
} from "./cartoon.js";

export function WebLandingTemplate() {
  return (
    <div
      style={{
        display: "grid",
        gap: "1rem",
        padding: "1.25rem",
        background: "var(--mw-background)",
        border: "1.5px solid var(--mw-border)",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "0.75rem" }}>
        <Badge variant="magenta" size="sm">
          WEB LANDING STARTER
        </Badge>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <Button size="xs" variant="outline">
            Docs
          </Button>
          <Button size="xs" variant="default">
            Launch
          </Button>
        </div>
      </div>
      <div style={{ display: "grid", gap: "0.55rem" }}>
        <KineticText text="BUILD DISTINCTIVE INTERFACES" splitBy="word" />
        <p style={{ margin: 0, maxWidth: "40rem", color: "var(--mw-muted-foreground)", fontSize: "0.9rem" }}>
          Shared design tokens, accessible primitives, and expressive motion
          packed into one cohesive starter layout.
        </p>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))",
          gap: "0.75rem",
        }}
      >
        {[
          ["Tokens", "Multi-skin & Genre DNA"],
          ["Motion", "12 deterministic easing curves"],
          ["A11y", "Keyboard & contrast verified"],
        ].map(([title, copy]) => (
          <Card key={title} padding="sm">
            <CardHeader>
              <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent>
              <small style={{ color: "var(--mw-muted-foreground)" }}>{copy}</small>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function AppCommandTemplate() {
  const [activeTab, setActiveTab] = useState<"queue" | "releases">("queue");
  return (
    <div
      style={{
        display: "grid",
        gap: "0.9rem",
        padding: "1.15rem",
        background: "var(--mw-background)",
        border: "1.5px solid var(--mw-border)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
        <strong style={{ fontFamily: "var(--mw-font-display)", fontSize: "1.15rem" }}>
          APP COMMAND SHELL
        </strong>
        <div style={{ display: "flex", gap: "0.35rem" }}>
          <Button
            size="xs"
            variant={activeTab === "queue" ? "default" : "outline"}
            onClick={() => setActiveTab("queue")}
          >
            Review Queue
          </Button>
          <Button
            size="xs"
            variant={activeTab === "releases" ? "default" : "outline"}
            onClick={() => setActiveTab("releases")}
          >
            Releases
          </Button>
        </div>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(13rem, 1fr))",
          gap: "0.75rem",
        }}
      >
        <Card padding="sm">
          <CardHeader>
            <CardTitle>
              {activeTab === "queue" ? "Active Specimens" : "Release Channel"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <strong style={{ fontSize: "1.5rem" }}>
              {activeTab === "queue" ? "34" : "v1.0.0-rc.1"}
            </strong>
          </CardContent>
        </Card>
        <Card padding="sm">
          <CardHeader>
            <CardTitle>Gate Health</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="success" size="sm">
              ALL GATES PASSING
            </Badge>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function GameBattleTemplate() {
  const [bossHp, setBossHp] = useState(290);
  const [combo, setCombo] = useState(4);

  return (
    <div
      style={{
        display: "grid",
        gap: "0.9rem",
        padding: "1.1rem",
        background: "var(--mw-night-raised)",
        color: "var(--mw-moon)",
        border: "2px solid var(--mw-border-strong)",
      }}
    >
      <BossHealthBar
        characterId="lord-null"
        hp={bossHp}
        maxHp={380}
        phases={3}
        stagger={Math.min(100, combo * 14)}
        broken={combo * 14 >= 100}
      />
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
        <TurnOrderStrip
          characterIds={["kuro-signal", "vesper-ink", "rocksoul-witness", "lord-null"]}
          activeIndex={0}
        />
        <ComboCounter count={combo} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))", gap: "0.75rem" }}>
        <StatGauge label="KURO HP" value={88} max={100} tone="hp" segments={4} />
        <StatGauge label="SIGNAL MP" value={72} max={100} tone="mp" segments={4} />
      </div>
      <ActionHotbar
        slots={[
          { id: "slash", key: "1", label: "Signal Slash" },
          { id: "guard", key: "2", label: "Ink Guard" },
          { id: "reset", key: "R", label: "Reset Boss" },
        ]}
        onTrigger={(id) => {
          if (id === "slash") {
            setBossHp((hp) => Math.max(0, hp - 34));
            setCombo((c) => c + 1);
          } else if (id === "reset") {
            setBossHp(380);
            setCombo(1);
          }
        }}
      />
    </div>
  );
}

export function CartoonStudioTemplate() {
  return (
    <div
      style={{
        display: "grid",
        gap: "0.9rem",
        padding: "1.1rem",
        background: "var(--mw-background)",
        border: "1.5px solid var(--mw-border)",
      }}
    >
      <EpisodeTitleCard episode="ACT 01 · STUDIO" title="MOONWITNESS SIGNAL" />
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "1rem",
        }}
      >
        <CartoonRig characterId="kuro-signal" mood="happy" emote="sparkle" size="md" />
        <CartoonRig characterId="vesper-ink" mood="determined" size="md" />
        <OnomatopoeiaSFX text="ZAP!!" tone="electric" tiltDeg={-6} />
      </div>
      <StoryboardPlayer />
    </div>
  );
}
