import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Input,
  Label,
  Panel,
  Textarea,
} from "@moonwitness/ui";
import { toast } from "@moonwitness/ui/components/toast";
import type {
  CivicCaseStage,
  EmpireAppRoute,
  EmpireWorldItem,
  EmpireWorldRecord,
} from "./empireDb.js";
import { useEmpireStore } from "./EmpireStoreContext.js";
import { EMPIRE_STICKER_PACK } from "./empireStickerPack.js";
import {
  deleteCrayonPoster,
  listCrayonPosters,
  saveCrayonPoster,
  type SavedCrayonPoster,
} from "./empireCrayonIdb.js";
import { EmpireAiAssistPanel } from "./EmpireAiAssistPanel.js";

export interface EmpireWorldStudioProps {
  world: EmpireWorldRecord;
  items: EmpireWorldItem[];
  onInspectItem: (itemId: string) => void;
  onNavigate: (route: EmpireAppRoute) => void;
}

function readCssToken(tokenName: string, fallbackVar?: string): string {
  if (typeof window === "undefined") return "";
  const styles = window.getComputedStyle(document.documentElement);
  const value = styles.getPropertyValue(tokenName).trim();
  if (value) return value;
  return fallbackVar ? styles.getPropertyValue(fallbackVar).trim() : "";
}

// =============================================================================
// 01 MOONWITNESS — Evidence Timeline & Witness Chronicle
// =============================================================================
function MoonWitnessTimelineStudio({
  world,
  items,
  onInspectItem,
}: EmpireWorldStudioProps) {
  const { t } = useEmpireStore();
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showAi, setShowAi] = useState(false);

  const timelineItems = useMemo(() => {
    return items
      .filter((item) =>
        tierFilter === "all"
          ? true
          : (item.verifiedLevel ?? "community") === tierFilter,
      )
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }, [items, tierFilter]);

  function toggleCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  }

  const comparedItems = items.filter((i) => compareIds.includes(i.id));

  return (
    <Panel
      title={t("studio.moonwitness.title")}
      description={t("studio.moonwitness.desc")}
      className="empire-studio-panel"
      data-testid="studio-moonwitness"
    >
      <div className="empire-studio-toolbar">
        <div className="empire-filter-pills" role="group" aria-label="Verification tier">
          {(["all", "primary", "peer-reviewed", "community"] as const).map((tier) => (
            <Button
              key={tier}
              size="xs"
              variant={tierFilter === tier ? "default" : "outline"}
              onClick={() => setTierFilter(tier)}
            >
              {tier === "all"
                ? "All Eras"
                : tier === "primary"
                  ? "Primary Verified"
                  : tier === "peer-reviewed"
                    ? "Peer Reviewed"
                    : "Community"}
            </Button>
          ))}
        </div>
        <Button size="xs" variant="secondary" onClick={() => setShowAi((v) => !v)}>
          {t("world.aiAssist")}
        </Button>
      </div>

      {showAi && (
        <EmpireAiAssistPanel
          mode="research"
          worldName={`${world.num} ${world.name}`}
          contextEntries={items.slice(0, 5)}
        />
      )}

      <ol className="empire-timeline-list">
        {timelineItems.map((item, idx) => {
          const selected = compareIds.includes(item.id);
          return (
            <li key={item.id} className="empire-timeline-node">
              <div className="empire-timeline-marker">
                <span>{String(idx + 1).padStart(2, "0")}</span>
              </div>
              <div className="empire-timeline-body">
                <div className="empire-meta-line">
                  <span>{item.era ?? "Chronicle Record"}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.verifiedLevel ?? "community"}</span>
                  <span aria-hidden="true">·</span>
                  <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
                <h4 className="empire-studio-card-title">{item.title}</h4>
                <p className="empire-muted-note">{item.body}</p>
                <div className="empire-inline-actions">
                  <Button size="xs" variant="outline" onClick={() => onInspectItem(item.id)}>
                    {t("world.inspectDetail")}
                  </Button>
                  <Button
                    size="xs"
                    variant={selected ? "default" : "ghost"}
                    onClick={() => toggleCompare(item.id)}
                  >
                    {selected ? "Comparing" : "Compare Source"}
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {comparedItems.length === 2 && (
        <div className="empire-compare-grid" data-testid="timeline-compare-grid">
          {comparedItems.map((entry) => (
            <Panel key={entry.id} title={entry.title} description={entry.era ?? entry.category}>
              <p className="empire-muted-note">{entry.body}</p>
              <p className="empire-meta-line">
                {entry.authorName} · {entry.verifiedLevel ?? "community"} · {entry.votes} votes
              </p>
            </Panel>
          ))}
        </div>
      )}
    </Panel>
  );
}

// =============================================================================
// 02 ARSY — Signal & Broadcast Deck (with Live Web Audio Focus Synth)
// =============================================================================
function ArsyBroadcastStudio({ items, onInspectItem }: EmpireWorldStudioProps) {
  const { t } = useEmpireStore();
  const [activeChannelId, setActiveChannelId] = useState<string>(items[0]?.id ?? "");
  const [ambientPlaying, setAmbientPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, []);

  function toggleAmbientSynth() {
    if (ambientPlaying) {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
      setAmbientPlaying(false);
      toast.success("Arsy ambient focus tone stopped.");
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0.04;
      master.connect(ctx.destination);

      for (const freq of [196, 293.66, 392]) {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = freq;
        osc.connect(master);
        osc.start();
      }
      audioCtxRef.current = ctx;
      setAmbientPlaying(true);
      toast.success("Arsy Citadel Focus Soundscape tuned on.");
    } catch {
      toast.error("Browser audio context unavailable.");
    }
  }

  return (
    <Panel
      title={t("studio.arsy.title")}
      description={t("studio.arsy.desc")}
      className="empire-studio-panel"
      data-testid="studio-arsy"
    >
      <div className="empire-studio-toolbar">
        <div className="empire-inline-actions">
          <Button
            size="sm"
            variant={ambientPlaying ? "destructive" : "default"}
            onClick={toggleAmbientSynth}
            data-testid="arsy-synth-toggle"
          >
            {ambientPlaying ? "Stop Focus Soundscape" : "Play Focus Soundscape"}
          </Button>
          <span className="empire-meta-line">
            {ambientPlaying ? "Tuned · Citadel Rain Drone (196 Hz)" : "Standby · Web Audio Ready"}
          </span>
        </div>
      </div>

      <div className="empire-broadcast-grid">
        {items.map((channel) => {
          const isTuned = channel.id === activeChannelId;
          return (
            <article
              key={channel.id}
              className="empire-broadcast-card"
              data-active={isTuned ? "true" : "false"}
            >
              <div className="empire-meta-line">
                <span>{channel.channelFreq ?? "CH-00 · Relay"}</span>
                <span aria-hidden="true">·</span>
                <span>{channel.broadcastSlot ?? "Scheduled"}</span>
              </div>
              <h4 className="empire-studio-card-title">{channel.title}</h4>
              <p className="empire-muted-note">{channel.body}</p>
              <div className="empire-inline-actions">
                <Button
                  size="xs"
                  variant={isTuned ? "default" : "outline"}
                  onClick={() => setActiveChannelId(channel.id)}
                >
                  {isTuned ? "Tuned Active" : "Tune Channel"}
                </Button>
                <Button size="xs" variant="ghost" onClick={() => onInspectItem(channel.id)}>
                  {t("world.inspectDetail")}
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </Panel>
  );
}

// =============================================================================
// 03 HUMAN-PEN — Split-Pane Safe Markdown Manuscript Studio
// =============================================================================
function renderSafeMarkdownBlocks(markdown: string) {
  const lines = markdown.split(/\r?\n/);
  return lines.map((line, index) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={index} className="empire-md-spacer" />;
    if (trimmed.startsWith("### ")) {
      return (
        <h5 key={index} className="empire-md-h3">
          {trimmed.slice(4)}
        </h5>
      );
    }
    if (trimmed.startsWith("## ")) {
      return (
        <h4 key={index} className="empire-md-h2">
          {trimmed.slice(3)}
        </h4>
      );
    }
    if (trimmed.startsWith("# ")) {
      return (
        <h3 key={index} className="empire-md-h1">
          {trimmed.slice(2)}
        </h3>
      );
    }
    if (trimmed.startsWith("> ")) {
      return (
        <blockquote key={index} className="empire-md-quote">
          {trimmed.slice(2)}
        </blockquote>
      );
    }
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      return (
        <p key={index} className="empire-md-bullet">
          · {trimmed.slice(2)}
        </p>
      );
    }
    return (
      <p key={index} className="empire-md-p">
        {trimmed}
      </p>
    );
  });
}

function HumanPenManuscriptStudio({ world }: EmpireWorldStudioProps) {
  const { publishWorldItem, t } = useEmpireStore();
  const [title, setTitle] = useState("Notes on Living Typography in Empire of Light");
  const [markdown, setMarkdown] = useState(
    "## Opening Thesis\nClear typography honors every reader across languages and screen sizes.\n\n> Discipline in spacing turns dense information into calm clarity.\n\n- Keep measure under 75 characters\n- Pair tabular numbers with crisp contrast",
  );
  const [showAi, setShowAi] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wordCount = useMemo(
    () => markdown.trim().split(/\s+/).filter(Boolean).length,
    [markdown],
  );
  const readMinutes = Math.max(1, Math.ceil(wordCount / 180));

  function handlePublishManuscript(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const res = publishWorldItem({
      worldId: world.id,
      title,
      category: "Essay",
      body: markdown,
    });
    if (!res.ok) {
      setError(res.error ?? "Unable to publish manuscript.");
      return;
    }
    setTitle("");
    setMarkdown("");
  }

  return (
    <Panel
      title={t("studio.humanPen.title")}
      description={t("studio.humanPen.desc")}
      className="empire-studio-panel"
      data-testid="studio-human-pen"
    >
      <div className="empire-studio-toolbar">
        <span className="empire-meta-line empire-tabular">
          {wordCount} words · {readMinutes} min read · Safe React Markdown Preview
        </span>
        <Button size="xs" variant="secondary" onClick={() => setShowAi((v) => !v)}>
          {t("world.aiAssist")}
        </Button>
      </div>

      {showAi && (
        <EmpireAiAssistPanel
          mode="compose"
          worldName={`${world.num} ${world.name}`}
          draftTitle={title}
          draftBody={markdown}
          onInsertText={(generated) =>
            setMarkdown((prev) => (prev ? `${prev}\n\n${generated}` : generated))
          }
        />
      )}

      <form onSubmit={handlePublishManuscript} className="empire-manuscript-form">
        {error && <Alert variant="destructive">{error}</Alert>}
        <div className="empire-field-group">
          <Label htmlFor="hp-studio-title">Manuscript Title</Label>
          <Input
            id="hp-studio-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Enter manuscript title..."
          />
        </div>
        <div className="empire-split-editor">
          <div className="empire-field-group">
            <Label htmlFor="hp-studio-md">Markdown Draft</Label>
            <Textarea
              id="hp-studio-md"
              rows={8}
              value={markdown}
              onChange={(event) => setMarkdown(event.target.value)}
              data-testid="human-pen-editor"
            />
          </div>
          <div className="empire-md-preview" data-testid="human-pen-preview">
            <div className="empire-meta-line">Live Preview</div>
            <h3 className="empire-md-h1">{title || "Untitled Manuscript"}</h3>
            {renderSafeMarkdownBlocks(markdown)}
          </div>
        </div>
        <div className="empire-inline-actions">
          <Button type="submit" size="sm" data-testid="human-pen-publish-btn">
            Publish to Human-Pen
          </Button>
        </div>
      </form>
    </Panel>
  );
}

// =============================================================================
// 04 SIDRA — Interactive Knowledge Tree Explorer
// =============================================================================
function SidraKnowledgeTreeStudio({
  world,
  items,
  onInspectItem,
}: EmpireWorldStudioProps) {
  const { createKnowledgeBranch, t } = useEmpireStore();
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? "");
  const [branchTitle, setBranchTitle] = useState("");
  const [branchBody, setBranchBody] = useState("");
  const [branchError, setBranchError] = useState<string | null>(null);
  const [showAi, setShowAi] = useState(false);

  const selectedNode = items.find((i) => i.id === selectedId) ?? items[0];
  const rootNodes = items.filter((i) => !i.parentNodeId);

  function renderSubtree(parentId: string | null, depth: number) {
    const children = items.filter((i) => (i.parentNodeId ?? null) === parentId);
    if (children.length === 0) return null;
    return (
      <ul className="empire-tree-branch" data-depth={depth}>
        {children.map((node) => (
          <li key={node.id} className="empire-tree-node">
            <button
              type="button"
              className="empire-tree-node-btn"
              data-active={selectedNode?.id === node.id ? "true" : "false"}
              onClick={() => setSelectedId(node.id)}
            >
              <span className="empire-tree-node-cat">{node.category}</span>
              <strong>{node.title}</strong>
            </button>
            {renderSubtree(node.id, depth + 1)}
          </li>
        ))}
      </ul>
    );
  }

  function handleAddBranch(event: FormEvent) {
    event.preventDefault();
    setBranchError(null);
    const res = createKnowledgeBranch(
      selectedNode?.id ?? null,
      branchTitle,
      branchBody,
    );
    if (!res.ok) {
      setBranchError(res.error ?? "Unable to add knowledge branch.");
      return;
    }
    setBranchTitle("");
    setBranchBody("");
  }

  return (
    <Panel
      title={t("studio.sidra.title")}
      description={t("studio.sidra.desc")}
      className="empire-studio-panel"
      data-testid="studio-sidra"
    >
      <div className="empire-studio-toolbar">
        <span className="empire-meta-line empire-tabular">
          {rootNodes.length} root trunks · {items.length} interconnected nodes
        </span>
        <Button size="xs" variant="secondary" onClick={() => setShowAi((v) => !v)}>
          {t("world.aiAssist")}
        </Button>
      </div>

      {showAi && (
        <EmpireAiAssistPanel
          mode="research"
          worldName={`${world.num} ${world.name}`}
          contextEntries={items.slice(0, 6)}
        />
      )}

      <div className="empire-tree-layout">
        <div className="empire-tree-canvas">{renderSubtree(null, 0)}</div>
        {selectedNode && (
          <div className="empire-tree-inspector">
            <div className="empire-meta-line">
              {selectedNode.category} · {selectedNode.authorName}
            </div>
            <h4 className="empire-studio-card-title">{selectedNode.title}</h4>
            <p className="empire-muted-note">{selectedNode.body}</p>
            <Button
              size="xs"
              variant="outline"
              onClick={() => onInspectItem(selectedNode.id)}
            >
              {t("world.inspectDetail")}
            </Button>

            <form onSubmit={handleAddBranch} className="empire-branch-form">
              <div className="empire-meta-line">
                Grow Child Branch under "{selectedNode.title.slice(0, 32)}"
              </div>
              {branchError && <Alert variant="destructive">{branchError}</Alert>}
              <Input
                value={branchTitle}
                onChange={(e) => setBranchTitle(e.target.value)}
                placeholder="Child branch title..."
              />
              <Textarea
                rows={2}
                value={branchBody}
                onChange={(e) => setBranchBody(e.target.value)}
                placeholder="Key lesson or connection notes..."
              />
              <Button type="submit" size="xs">
                Add Branch Node
              </Button>
            </form>
          </div>
        )}
      </div>
    </Panel>
  );
}

// =============================================================================
// 05 ROCKSOUL DX — Quest Board & XP Forge
// =============================================================================
function RockSoulQuestStudio({ items }: EmpireWorldStudioProps) {
  const { activeUser, activeUserXp, toggleUserQuestStep, t } = useEmpireStore();
  const progressPercent = Math.min(100, activeUserXp.xp % 100);

  return (
    <Panel
      title={t("studio.rocksoul.title")}
      description={t("studio.rocksoul.desc")}
      className="empire-studio-panel"
      data-testid="studio-rocksoul"
    >
      <div className="empire-xp-banner">
        <div>
          <strong className="empire-tabular">
            {activeUser ? `${activeUser.name} · Level ${activeUserXp.level}` : "Guest Explorer · Level 1"}
          </strong>
          <div className="empire-meta-line empire-tabular">
            {activeUserXp.xp} XP earned · {activeUserXp.nextLevelXp - activeUserXp.xp} XP to Level{" "}
            {activeUserXp.level + 1}
          </div>
        </div>
        <div className="empire-xp-bar" aria-label="XP progress">
          <div
            className="empire-xp-bar-fill"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="empire-quest-grid">
        {items.map((quest) => {
          const steps = quest.questSteps ?? [
            "Review brief and gather references",
            "Ship working milestone in your workspace",
          ];
          const doneCount = steps.filter((_, idx) =>
            activeUserXp.completedSteps.includes(`${quest.id}:${idx}`),
          ).length;

          return (
            <article key={quest.id} className="empire-quest-card">
              <div className="empire-quest-head">
                <h4 className="empire-studio-card-title">{quest.title}</h4>
                <Badge size="sm" variant="magenta">
                  +{quest.xpReward ?? 50} XP
                </Badge>
              </div>
              <p className="empire-muted-note">{quest.body}</p>
              <div className="empire-meta-line empire-tabular">
                {doneCount}/{steps.length} milestones completed
              </div>
              <ul className="empire-quest-steps">
                {steps.map((step, idx) => {
                  const checked = activeUserXp.completedSteps.includes(
                    `${quest.id}:${idx}`,
                  );
                  return (
                    <li key={idx}>
                      <button
                        type="button"
                        className="empire-quest-step-btn"
                        data-checked={checked ? "true" : "false"}
                        onClick={() => toggleUserQuestStep(quest.id, idx)}
                        data-testid={`quest-step-${quest.id}-${idx}`}
                      >
                        <span>{checked ? "[x]" : "[ ]"}</span>
                        <span>{step}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })}
      </div>
    </Panel>
  );
}

// =============================================================================
// 06 CRAYON — Sticker & Poster Canvas Studio (IndexedDB + PNG Export)
// =============================================================================
interface CanvasStickerLayer {
  uid: string;
  label: string;
  src: string;
  x: number;
  y: number;
  size: number;
}

function CrayonCanvasStudio() {
  const { t } = useEmpireStore();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [posterTitle, setPosterTitle] = useState("EMPIRE OF LIGHT");
  const [posterSub, setPosterSub] = useState("Together We Build · A-L-L-A-H.COM");
  const [layers, setLayers] = useState<CanvasStickerLayer[]>(() =>
    EMPIRE_STICKER_PACK.slice(0, 2).map((sticker, idx) => ({
      uid: `layer-${idx}`,
      label: sticker.label,
      src: sticker.src,
      x: idx === 0 ? 150 : 470,
      y: 190,
      size: 150,
    })),
  );
  const [savedPosters, setSavedPosters] = useState<SavedCrayonPoster[]>([]);

  useEffect(() => {
    void listCrayonPosters().then(setSavedPosters);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const inkColor = readCssToken("--mw-ink") || "black";
    const yellowColor = readCssToken("--mw-yellow") || "yellow";
    const cyanColor = readCssToken("--mw-cyan") || "cyan";
    const magentaColor = readCssToken("--mw-magenta") || "magenta";
    const moonColor = readCssToken("--mw-moon") || "white";

    let cancelled = false;

    async function paint() {
      if (!ctx || !canvas) return;
      ctx.fillStyle = inkColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Decorative geometric frame using live theme tokens
      ctx.strokeStyle = cyanColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

      ctx.strokeStyle = magentaColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

      // Load and paint sticker images
      for (const layer of layers) {
        await new Promise<void>((resolve) => {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => {
            if (!cancelled) {
              ctx.drawImage(
                img,
                layer.x - layer.size / 2,
                layer.y - layer.size / 2,
                layer.size,
                layer.size,
              );
            }
            resolve();
          };
          img.onerror = () => resolve();
          img.src = layer.src;
        });
      }

      if (cancelled) return;
      ctx.fillStyle = yellowColor;
      ctx.font = "bold 34px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(posterTitle.slice(0, 32), canvas.width / 2, 74);

      ctx.fillStyle = moonColor;
      ctx.font = "600 18px sans-serif";
      ctx.fillText(posterSub.slice(0, 48), canvas.width / 2, canvas.height - 38);
    }

    void paint();
    return () => {
      cancelled = true;
    };
  }, [layers, posterTitle, posterSub]);

  function addSticker(label: string, src: string) {
    setLayers((prev) => [
      ...prev.slice(-5),
      {
        uid: `layer-${Date.now()}`,
        label,
        src,
        x: 130 + ((prev.length * 110) % 380),
        y: 165 + ((prev.length * 45) % 90),
        size: 130,
      },
    ]);
  }

  async function handleSaveToGallery() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    const next = await saveCrayonPoster({
      id: `poster-${Date.now()}`,
      title: posterTitle.trim() || "Empire Poster",
      dataUrl,
      stickerCount: layers.length,
      createdAt: new Date().toISOString(),
    });
    setSavedPosters(next);
    toast.success("Poster saved to local Crayon IndexedDB Gallery.");
  }

  function handleExportPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `crayon-poster-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    toast.success("PNG poster downloaded.");
  }

  return (
    <Panel
      title={t("studio.crayon.title")}
      description={t("studio.crayon.desc")}
      className="empire-studio-panel"
      data-testid="studio-crayon"
    >
      <div className="empire-crayon-layout">
        <div className="empire-crayon-stage">
          <canvas
            ref={canvasRef}
            width={640}
            height={360}
            className="empire-crayon-canvas"
            data-testid="crayon-poster-canvas"
          />
          <div className="empire-inline-actions">
            <Button
              size="sm"
              onClick={() => void handleSaveToGallery()}
              data-testid="crayon-save-idb-btn"
            >
              Save to IndexedDB Gallery
            </Button>
            <Button size="sm" variant="secondary" onClick={handleExportPng}>
              Export PNG
            </Button>
            <Button size="xs" variant="outline" onClick={() => setLayers([])}>
              Clear Stickers
            </Button>
          </div>
        </div>

        <div className="empire-crayon-controls">
          <div className="empire-field-group">
            <Label htmlFor="crayon-headline">Poster Headline</Label>
            <Input
              id="crayon-headline"
              value={posterTitle}
              onChange={(e) => setPosterTitle(e.target.value)}
            />
          </div>
          <div className="empire-field-group">
            <Label htmlFor="crayon-sub">Footer Caption</Label>
            <Input
              id="crayon-sub"
              value={posterSub}
              onChange={(e) => setPosterSub(e.target.value)}
            />
          </div>
          <div className="empire-meta-line">Add Official Empire Stickers ({layers.length} active)</div>
          <div className="empire-sticker-picker">
            {EMPIRE_STICKER_PACK.slice(0, 12).map((sticker) => (
              <button
                key={sticker.id}
                type="button"
                className="empire-sticker-pick-btn"
                onClick={() => addSticker(sticker.label, sticker.src)}
                title={`Add ${sticker.label}`}
              >
                <img src={sticker.src} alt={sticker.label} />
                <span>{sticker.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {savedPosters.length > 0 && (
        <div className="empire-crayon-gallery">
          <div className="empire-meta-line">Saved Local Posters (IndexedDB)</div>
          <div className="empire-crayon-gallery-grid">
            {savedPosters.map((poster) => (
              <div key={poster.id} className="empire-crayon-saved-card">
                <img src={poster.dataUrl} alt={poster.title} />
                <div className="empire-inline-actions">
                  <span>{poster.title}</span>
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => void deleteCrayonPoster(poster.id).then(setSavedPosters)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Panel>
  );
}

// =============================================================================
// 07 SIN CAN — Canon & Reference Study Workbench
// =============================================================================
function SinCanStudyStudio({ world, items }: EmpireWorldStudioProps) {
  const { db, activeUser, saveUserCanonAnnotation, t } = useEmpireStore();
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? "");
  const [showAi, setShowAi] = useState(false);

  const selected = items.find((i) => i.id === selectedId) ?? items[0];
  const savedNote =
    (activeUser && selected
      ? db.userProgress.canonAnnotationsByUserId[activeUser.id]?.[selected.id]
      : "") ?? "";
  const [noteDraft, setNoteDraft] = useState(savedNote);

  useEffect(() => {
    setNoteDraft(savedNote);
  }, [savedNote, selected?.id]);

  return (
    <Panel
      title={t("studio.sinCan.title")}
      description={t("studio.sinCan.desc")}
      className="empire-studio-panel"
      data-testid="studio-sin-can"
    >
      <div className="empire-studio-toolbar">
        <div className="empire-filter-pills">
          {items.slice(0, 6).map((item) => (
            <Button
              key={item.id}
              size="xs"
              variant={selected?.id === item.id ? "default" : "outline"}
              onClick={() => setSelectedId(item.id)}
            >
              {item.category}
            </Button>
          ))}
        </div>
        <Button size="xs" variant="secondary" onClick={() => setShowAi((v) => !v)}>
          {t("world.aiAssist")}
        </Button>
      </div>

      {showAi && (
        <EmpireAiAssistPanel
          mode="research"
          worldName={`${world.num} ${world.name}`}
          contextEntries={items.slice(0, 5)}
        />
      )}

      {selected && (
        <div className="empire-canon-split">
          <article className="empire-canon-reader">
            <div className="empire-meta-line">
              {selected.citationRef ?? "Canon Reference"} · {selected.authorName}
            </div>
            <h4 className="empire-studio-card-title">{selected.title}</h4>
            <p className="empire-item-body">{selected.body}</p>
          </article>

          <div className="empire-canon-notes">
            <Label htmlFor="sincan-note">Personal Study Annotation</Label>
            <Textarea
              id="sincan-note"
              rows={5}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Write cross-references, reflections, or study questions..."
              data-testid="sincan-annotation-input"
            />
            <Button
              size="sm"
              onClick={() => saveUserCanonAnnotation(selected.id, noteDraft)}
              data-testid="sincan-save-note-btn"
            >
              Save Study Note
            </Button>
          </div>
        </div>
      )}
    </Panel>
  );
}

// =============================================================================
// 08 MYTHOS — Lore & Symbol Codex Graph
// =============================================================================
function MythosCodexStudio({ world, items, onInspectItem }: EmpireWorldStudioProps) {
  const { t } = useEmpireStore();
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? "");
  const [showAi, setShowAi] = useState(false);

  const selected = items.find((i) => i.id === selectedId) ?? items[0];
  const relatedItems = items.filter((item) =>
    selected?.relatedSymbolIds?.includes(item.id),
  );

  return (
    <Panel
      title={t("studio.mythos.title")}
      description={t("studio.mythos.desc")}
      className="empire-studio-panel"
      data-testid="studio-mythos"
    >
      <div className="empire-studio-toolbar">
        <span className="empire-meta-line empire-tabular">
          {items.length} indexed symbols &amp; artifacts
        </span>
        <Button size="xs" variant="secondary" onClick={() => setShowAi((v) => !v)}>
          {t("world.aiAssist")}
        </Button>
      </div>

      {showAi && (
        <EmpireAiAssistPanel
          mode="research"
          worldName={`${world.num} ${world.name}`}
          contextEntries={items.slice(0, 5)}
        />
      )}

      <div className="empire-codex-grid">
        <div className="empire-codex-index">
          {items.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className="empire-codex-item-btn"
              data-active={selected?.id === entry.id ? "true" : "false"}
              onClick={() => setSelectedId(entry.id)}
            >
              <span className="empire-meta-line">{entry.category}</span>
              <strong>{entry.title}</strong>
            </button>
          ))}
        </div>
        {selected && (
          <div className="empire-codex-detail">
            <div className="empire-meta-line">
              {selected.symbolOrigin ?? "Historical Codex"} · {selected.authorName}
            </div>
            <h4 className="empire-studio-card-title">{selected.title}</h4>
            <p className="empire-item-body">{selected.body}</p>
            <div className="empire-meta-line">Cross-Linked Symbols</div>
            <div className="empire-inline-actions">
              {relatedItems.length === 0 ? (
                <span className="empire-muted-note">Primary standalone entry</span>
              ) : (
                relatedItems.map((rel) => (
                  <Button
                    key={rel.id}
                    size="xs"
                    variant="outline"
                    onClick={() => setSelectedId(rel.id)}
                  >
                    {rel.title}
                  </Button>
                ))
              )}
              <Button size="xs" variant="ghost" onClick={() => onInspectItem(selected.id)}>
                {t("world.inspectDetail")}
              </Button>
            </div>
          </div>
        )}
      </div>
    </Panel>
  );
}

// =============================================================================
// 09 ANGEL WITH SHOTGUN — Civic Protection Case Board (2-Way Sync with Admin)
// =============================================================================
function AngelJusticeCaseBoard({ onNavigate }: EmpireWorldStudioProps) {
  const { db, isAdmin, moveCivicCaseStage, t } = useEmpireStore();

  const columns: { id: CivicCaseStage; label: string }[] = [
    { id: "new", label: "New Reports" },
    { id: "investigating", label: "Investigating" },
    { id: "verified", label: "Verified Rulings" },
  ];

  return (
    <Panel
      title={t("studio.angel.title")}
      description={t("studio.angel.desc")}
      className="empire-studio-panel"
      data-testid="studio-angel-with-shotgun"
    >
      <div className="empire-studio-toolbar">
        <span className="empire-meta-line empire-tabular">
          {db.moderationQueue.length} synced governance cases
        </span>
        <Button
          size="xs"
          variant="outline"
          onClick={() => onNavigate({ view: "admin", tab: "moderation" })}
        >
          Open Admin Moderation Queue
        </Button>
      </div>

      <div className="empire-case-board">
        {columns.map((col) => {
          const cards = db.moderationQueue.filter((ticket) => {
            const stage: CivicCaseStage =
              ticket.caseStage ??
              (ticket.status === "pending" ? "new" : "verified");
            return stage === col.id;
          });
          return (
            <div key={col.id} className="empire-case-column">
              <div className="empire-case-col-head">
                <strong>{col.label}</strong>
                <span className="empire-tabular">{cards.length}</span>
              </div>
              <div className="empire-case-cards">
                {cards.map((ticket) => (
                  <article key={ticket.id} className="empire-case-card">
                    <div className="empire-meta-line">
                      {ticket.sourceType} · {ticket.status}
                    </div>
                    <h5 className="empire-studio-card-title">{ticket.targetTitle}</h5>
                    <p className="empire-muted-note">{ticket.reason}</p>
                    {isAdmin && col.id !== "verified" && (
                      <div className="empire-inline-actions">
                        {col.id === "new" && (
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() =>
                              moveCivicCaseStage(ticket.id, "investigating")
                            }
                          >
                            Move to Investigating
                          </Button>
                        )}
                        <Button
                          size="xs"
                          variant="default"
                          onClick={() => moveCivicCaseStage(ticket.id, "verified")}
                        >
                          Verify Ruling
                        </Button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

export function EmpireWorldStudio(props: EmpireWorldStudioProps) {
  switch (props.world.id) {
    case "moonwitness":
      return <MoonWitnessTimelineStudio {...props} />;
    case "arsy":
      return <ArsyBroadcastStudio {...props} />;
    case "human-pen":
      return <HumanPenManuscriptStudio {...props} />;
    case "sidra":
      return <SidraKnowledgeTreeStudio {...props} />;
    case "rocksoul-dx":
      return <RockSoulQuestStudio {...props} />;
    case "crayon":
      return <CrayonCanvasStudio />;
    case "sin-can":
      return <SinCanStudyStudio {...props} />;
    case "mythos":
      return <MythosCodexStudio {...props} />;
    case "angel-with-shotgun":
      return <AngelJusticeCaseBoard {...props} />;
    default:
      return null;
  }
}
