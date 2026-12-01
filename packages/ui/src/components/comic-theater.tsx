'use client';
import { useState } from "react";
import { Button } from "./button.js";
import { Badge } from "./badge.js";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type ComicTheaterPanelItem = {
  id: string;
  beat: string;
  imageSrc: string;
  imageAlt: string;
  speaker: string;
  dialogue: string;
  dialogueId?: string;
  caption?: string;
};

export type ComicTheaterProps = {
  episodeCode: string;
  title: string;
  panels: readonly ComicTheaterPanelItem[];
  fx?: PixelFxProp;
  className?: string;
};

export function ComicTheater({
  episodeCode,
  title,
  panels,
  fx = "auto",
  className = "",
}: ComicTheaterProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lang, setLang] = useState<"en" | "id">("en");
  const pfx = useComponentPixelFx({
    kind: "comic-theater",
    fx,
    placement: "background",
  });
  const current = panels[activeIndex] ?? panels[0];

  if (!current) return null;

  return (
    <section
      className={cn("mw-ui-comic-theater", className)}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      style={{
        position: "relative",
        overflow: "hidden",
        display: "grid",
        gap: "0.85rem",
        padding: "1rem",
        border: "2px solid var(--mw-border-strong)",
        background: "var(--mw-surface)",
        boxShadow: "var(--mw-shadow-ink)",
      }}
    >
      {pfx.layer}
      <header
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.5rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
          <Badge variant="magenta" size="sm">
            {episodeCode}
          </Badge>
          <strong style={{ fontFamily: "var(--mw-font-display)", fontSize: "1.1rem" }}>
            {title}
          </strong>
        </div>
        <div style={{ display: "flex", gap: "0.35rem" }}>
          <Button
          type="button"
            size="xs"
            variant={lang === "en" ? "default" : "outline"}
            onClick={() => setLang("en")}
          >
            EN
          </Button>
          <Button
          type="button"
            size="xs"
            variant={lang === "id" ? "default" : "outline"}
            onClick={() => setLang("id")}
          >
            ID
          </Button>
        </div>
      </header>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.2fr) minmax(14rem, 1fr)",
          gap: "1rem",
          alignItems: "center",
        }}
      >
        <figure style={{ margin: 0, display: "grid", gap: "0.35rem" }}>
          <img
            src={current.imageSrc}
            alt={current.imageAlt}
            style={{
              width: "100%",
              maxHeight: "15rem",
              objectFit: "cover",
              border: "2px solid var(--mw-ink)",
            }}
          />
          {current.caption ? (
            <figcaption style={{ fontSize: "0.78rem", color: "var(--mw-muted-foreground)" }}>
              {current.caption}
            </figcaption>
          ) : null}
        </figure>
        <div style={{ display: "grid", gap: "0.55rem" }}>
          <Badge size="sm" variant="cyan">
            {current.id} · {current.beat}
          </Badge>
          <strong>{current.speaker}</strong>
          <blockquote
            style={{
              margin: 0,
              padding: "0.75rem",
              border: "2px solid var(--mw-ink)",
              background: "var(--mw-paper)",
              color: "var(--mw-ink)",
              fontSize: "0.9rem",
            }}
          >
            {lang === "id" && current.dialogueId
              ? current.dialogueId
              : current.dialogue}
          </blockquote>
          <div style={{ display: "flex", gap: "0.4rem" }}>
            <Button
          type="button"
              size="xs"
              variant="outline"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
            >
              Prev panel
            </Button>
            <Button
          type="button"
              size="xs"
              variant="outline"
              disabled={activeIndex >= panels.length - 1}
              onClick={() =>
                setActiveIndex((i) => Math.min(panels.length - 1, i + 1))
              }
            >
              Next panel
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
