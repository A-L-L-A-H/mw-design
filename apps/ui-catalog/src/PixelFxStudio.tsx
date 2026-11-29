import { useMemo, useState } from "react";
import { Button } from "@moonwitness/ui/components/button";
import { PixelFxCanvas } from "@moonwitness/ui/pixelfx";
import { copyToClipboard } from "@moonwitness/ui/utils";
import {
  EMPIRE_PIXELFX_PALETTES,
  PIXELFX_STUDIO_CATALOG,
  buildPixelFxSnippet,
  type EmpirePaletteId,
  type PixelFxEffectId,
  type StudioEffectItem,
} from "@moonwitness/ui/pixelfx-registry";

const STUDIO_CATEGORIES = [
  { id: "all", label: "All FX" },
  { id: "weather", label: "Weather" },
  { id: "holy", label: "Holy" },
  { id: "lightning", label: "Lightning" },
  { id: "explosions", label: "Explosions" },
  { id: "arcane", label: "Arcane" },
  { id: "shadow", label: "Shadow" },
  { id: "nature", label: "Nature" },
  { id: "scifi", label: "Sci-Fi" },
  { id: "melee", label: "Melee & Impacts" },
  { id: "ui", label: "UI" },
  { id: "transitions", label: "Transitions" },
] as const;

type CategoryFilter = (typeof STUDIO_CATEGORIES)[number]["id"];

export function PixelFxStudio() {
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [effectId, setEffectId] = useState<PixelFxEffectId>("explosions/cartoon-pow");
  const [paletteId, setPaletteId] = useState<EmpirePaletteId>("neon-magenta");
  const [layer, setLayer] = useState<"front" | "all">("all");
  const [speed, setSpeed] = useState<number>(1.1);
  const [seed, setSeed] = useState<number>(5);
  const [flip, setFlip] = useState<boolean>(false);
  const [loop, setLoop] = useState<boolean>(true);
  const [triggerKey, setTriggerKey] = useState<number>(1);
  const [copied, setCopied] = useState<boolean>(false);

  const filteredEffects = useMemo(() => {
    if (category === "all") return PIXELFX_STUDIO_CATALOG;
    if (category === "melee") {
      return PIXELFX_STUDIO_CATALOG.filter(
        (item) => item.category === "melee" || item.category === "impacts",
      );
    }
    return PIXELFX_STUDIO_CATALOG.filter((item) => item.category === category);
  }, [category]);

  const activeEffect: StudioEffectItem =
    PIXELFX_STUDIO_CATALOG.find((item) => item.id === effectId) ??
    PIXELFX_STUDIO_CATALOG[0];

  const snippet = useMemo(
    () => buildPixelFxSnippet(activeEffect.id, paletteId, seed, flip),
    [activeEffect.id, paletteId, seed, flip],
  );

  function selectEffect(item: StudioEffectItem) {
    setEffectId(item.id);
    setPaletteId(item.recommendedPalette);
    setLayer(item.defaultLayer);
    setTriggerKey((prev) => prev + 1);
  }

  async function handleCopy() {
    const ok = await copyToClipboard(snippet);
    setCopied(ok);
    if (ok) {
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <section
      className="pixelfx-studio"
      aria-label="PixelFX interactive procedural studio"
      data-testid="pixelfx-studio"
    >
      <header className="pixelfx-studio-header">
        <div>
          <span className="pixelfx-studio-kicker">PATCH-GG / PIXELFX RUNTIME</span>
          <h3>PixelFX Live Studio</h3>
          <p>
            Procedural dual-buffer pixel art effects powering the Empire of Light
            portal, Nine Worlds hover bursts, and glitch-wipe transitions.
          </p>
        </div>
        <div className="pixelfx-studio-actions">
          <Button
            size="sm"
            variant="default"
            fx="click-spark"
            onClick={() => setTriggerKey((prev) => prev + 1)}
          >
            Replay FX
          </Button>
          <Button
            size="sm"
            variant="outline"
            fx="cta-pow"
            onClick={() => {
              setSeed((prev) => ((prev * 7 + 3) % 97) + 1);
              setTriggerKey((prev) => prev + 1);
            }}
          >
            Random Seed ({seed})
          </Button>
        </div>
      </header>

      <div className="pixelfx-studio-cats" role="group" aria-label="PixelFX categories">
        {STUDIO_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className="pixelfx-studio-cat-btn"
            data-active={category === cat.id ? "true" : "false"}
            onClick={() => setCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="pixelfx-studio-grid">
        <div className="pixelfx-studio-stage-col">
          <div className="pixelfx-studio-stage">
            <PixelFxCanvas
              effectId={activeEffect.id}
              paletteId={paletteId}
              layer={layer}
              loop={loop}
              active
              speed={speed}
              seed={seed}
              flip={flip}
              triggerKey={triggerKey}
              className="pixelfx-studio-canvas"
              ariaLabel={`Live PixelFX preview: ${activeEffect.name}`}
            />
            <div className="pixelfx-studio-stage-meta">
              <strong>{activeEffect.name}</strong>
              <span>{activeEffect.id}</span>
            </div>
          </div>

          <p className="pixelfx-studio-blurb">{activeEffect.blurb}</p>

          <div className="pixelfx-studio-controls">
            <div className="pixelfx-studio-control-group">
              <span className="pixelfx-studio-control-label">Empire Palette</span>
              <div className="pixelfx-studio-palettes">
                {EMPIRE_PIXELFX_PALETTES.map((pal) => (
                  <button
                    key={pal.id}
                    type="button"
                    className="pixelfx-palette-btn"
                    data-active={paletteId === pal.id ? "true" : "false"}
                    onClick={() => setPaletteId(pal.id)}
                  >
                    <span
                      className="pixelfx-palette-swatch"
                      style={{ background: pal.swatch }}
                      aria-hidden="true"
                    />
                    <span>{pal.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pixelfx-studio-control-row">
              <label className="pixelfx-studio-slider">
                <span>Speed: {speed.toFixed(2)}x</span>
                <input
                  type="range"
                  min="0.4"
                  max="2.5"
                  step="0.1"
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                />
              </label>

              <div className="pixelfx-studio-toggles">
                <button
                  type="button"
                  className="pixelfx-toggle-btn"
                  data-active={layer === "front" ? "true" : "false"}
                  onClick={() =>
                    setLayer((prev) => (prev === "all" ? "front" : "all"))
                  }
                >
                  Layer: {layer === "front" ? "Front Only" : "Full Buffer"}
                </button>
                <button
                  type="button"
                  className="pixelfx-toggle-btn"
                  data-active={flip ? "true" : "false"}
                  onClick={() => setFlip((prev) => !prev)}
                >
                  Mirror: {flip ? "On" : "Off"}
                </button>
                <button
                  type="button"
                  className="pixelfx-toggle-btn"
                  data-active={loop ? "true" : "false"}
                  onClick={() => {
                    setLoop((prev) => !prev);
                    setTriggerKey((prev) => prev + 1);
                  }}
                >
                  Mode: {loop ? "Loop" : "One-Shot"}
                </button>
              </div>
            </div>
          </div>

          <div className="pixelfx-studio-code-wrap">
            <div className="pixelfx-studio-code-bar">
              <span>Live JS Integration</span>
              <button
                type="button"
                className="pixelfx-copy-btn"
                onClick={handleCopy}
              >
                {copied ? "Copied!" : "Copy Code"}
              </button>
            </div>
            <pre className="pixelfx-studio-code">
              <code>{snippet}</code>
            </pre>
          </div>
        </div>

        <div className="pixelfx-studio-list" role="listbox" aria-label="Select PixelFX module">
          {filteredEffects.map((item) => {
            const selected = item.id === activeEffect.id;
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={selected}
                className="pixelfx-studio-item"
                data-selected={selected ? "true" : "false"}
                onClick={() => selectEffect(item)}
              >
                <span className="pixelfx-studio-item-name">{item.name}</span>
                <span className="pixelfx-studio-item-id">{item.id}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
