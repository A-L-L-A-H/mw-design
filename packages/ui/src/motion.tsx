import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Button } from "./components/button.js";
import { Badge } from "./components/badge.js";

export type MotionProfile = "off" | "subtle" | "expressive" | "cartoon";

export const MOTION_EASING_NAMES = [
  "linear",
  "ease-out",
  "ease-in-out",
  "expo-out",
  "overshoot",
  "anticipation",
  "spring",
  "elastic",
  "bounce",
  "steps-8",
  "steps-12",
  "steps-24",
] as const;

export type MotionEasingName = (typeof MOTION_EASING_NAMES)[number];

export type MotionEasingPreset = {
  readonly id: MotionEasingName;
  readonly label: string;
  readonly category: "standard" | "physics" | "cel";
};

export const MOTION_EASING_PRESETS: readonly MotionEasingPreset[] = [
  { id: "linear", label: "Linear", category: "standard" },
  { id: "ease-out", label: "Ease Out", category: "standard" },
  { id: "ease-in-out", label: "Ease In-Out", category: "standard" },
  { id: "expo-out", label: "Expo Out", category: "standard" },
  { id: "overshoot", label: "Back Overshoot", category: "physics" },
  { id: "anticipation", label: "Anticipation", category: "physics" },
  { id: "spring", label: "Spring", category: "physics" },
  { id: "elastic", label: "Elastic", category: "physics" },
  { id: "bounce", label: "Bounce", category: "physics" },
  { id: "steps-8", label: "8fps Cel", category: "cel" },
  { id: "steps-12", label: "12fps Cel", category: "cel" },
  { id: "steps-24", label: "24fps Cel", category: "cel" },
];

export type MotionTimelineKeyframe = {
  readonly id: string;
  readonly label: string;
  readonly at: number;
  readonly value: number;
  readonly easing?: MotionEasingName;
};

export const DEFAULT_MOTION_TIMELINE_KEYFRAMES: readonly MotionTimelineKeyframe[] = [
  { id: "kf-0", label: "Anticipate", at: 0, value: 0.08, easing: "anticipation" },
  { id: "kf-1", label: "Launch", at: 0.35, value: 1.0, easing: "overshoot" },
  { id: "kf-2", label: "Settle", at: 0.72, value: 0.84, easing: "spring" },
  { id: "kf-3", label: "Rest", at: 1.0, value: 0.88, easing: "ease-out" },
];

export type ProceduralSfxPreset =
  | "click-soft"
  | "toggle-pop"
  | "success-chime"
  | "hit-impact"
  | "boing"
  | "cut-in-slash"
  | "level-up"
  | "gacha-sparkle"
  | "gacha-fanfare";

export type ScreenFXKind =
  | "speedlines-burst"
  | "flash"
  | "chromatic-pulse"
  | "vignette"
  | "vignette-impact";

export function evaluateEasing(
  rawT: number,
  name: MotionEasingName = "ease-out",
): number {
  const t = Math.max(0, Math.min(1, rawT));
  switch (name) {
    case "linear":
      return t;
    case "ease-out":
      return 1 - Math.pow(1 - t, 3);
    case "ease-in-out":
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    case "expo-out":
      return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    case "overshoot": {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }
    case "anticipation": {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return c3 * t * t * t - c1 * t * t;
    }
    case "spring":
      return 1 - Math.exp(-6 * t) * Math.cos(12 * t);
    case "elastic": {
      if (t === 0 || t === 1) return t;
      return (
        Math.pow(2, -10 * t) * Math.sin(((t * 10 - 0.75) * (2 * Math.PI)) / 3) +
        1
      );
    }
    case "bounce": {
      const n1 = 7.5625;
      const d1 = 2.75;
      if (t < 1 / d1) return n1 * t * t;
      if (t < 2 / d1) {
        const u = t - 1.5 / d1;
        return n1 * u * u + 0.75;
      }
      if (t < 2.5 / d1) {
        const u = t - 2.25 / d1;
        return n1 * u * u + 0.9375;
      }
      const u = t - 2.625 / d1;
      return n1 * u * u + 0.984375;
    }
    case "steps-8":
      return Math.floor(t * 8) / 8;
    case "steps-12":
      return Math.floor(t * 12) / 12;
    case "steps-24":
      return Math.floor(t * 24) / 24;
    default:
      return t;
  }
}

export function sampleEasingCurve(
  name: MotionEasingName,
  samples = 48,
): ReadonlyArray<{ t: number; y: number }> {
  const count = Math.max(4, samples);
  return Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count;
    return { t, y: evaluateEasing(t, name) };
  });
}

export function applyEasingPresetToKeyframes(
  keyframes: readonly MotionTimelineKeyframe[],
  easing: MotionEasingName,
  scope: "all" | "segment" = "all",
  segmentIndex = 0,
): readonly MotionTimelineKeyframe[] {
  return keyframes.map((kf, idx) => {
    if (scope === "all" || idx === segmentIndex) {
      return { ...kf, easing };
    }
    return kf;
  });
}

let sharedAudioCtx: AudioContext | null = null;

export function playProceduralSfx(
  preset: ProceduralSfxPreset,
  enabled = true,
  userGesture = true,
  pitchScale = 1,
): void {
  if (!enabled || !userGesture || typeof window === "undefined") return;
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return;
    if (!sharedAudioCtx) sharedAudioCtx = new Ctor();
    const ctx = sharedAudioCtx;
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => undefined);
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const pitch = Math.max(0.5, Math.min(2, pitchScale));

    const freqMap: Record<ProceduralSfxPreset, [number, number, number]> = {
      "click-soft": [520 * pitch, 680 * pitch, 0.05],
      "toggle-pop": [360 * pitch, 720 * pitch, 0.08],
      "success-chime": [523 * pitch, 784 * pitch, 0.16],
      "hit-impact": [180 * pitch, 64 * pitch, 0.14],
      boing: [240 * pitch, 540 * pitch, 0.18],
      "cut-in-slash": [880 * pitch, 240 * pitch, 0.2],
      "level-up": [440 * pitch, 880 * pitch, 0.24],
      "gacha-sparkle": [660 * pitch, 1180 * pitch, 0.22],
      "gacha-fanfare": [523 * pitch, 1046 * pitch, 0.28],
    };

    const [startHz, endHz, dur] = freqMap[preset] ?? [440, 660, 0.1];
    osc.type = preset === "hit-impact" ? "sawtooth" : "triangle";
    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endHz), now + dur);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  } catch {
    // Audio playback optional in restricted browser environments.
  }
}

type MotionContextValue = {
  profile: MotionProfile;
  sfxEnabled: boolean;
};

const MotionContext = createContext<MotionContextValue>({
  profile: "expressive",
  sfxEnabled: false,
});

export function useMotionContext() {
  return useContext(MotionContext);
}

export function MotionProvider({
  profile = "expressive",
  sfxEnabled = false,
  syncDocumentAttribute = false,
  children,
}: {
  profile?: MotionProfile;
  sfxEnabled?: boolean;
  syncDocumentAttribute?: boolean;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!syncDocumentAttribute || typeof document === "undefined") return;
    document.documentElement.setAttribute("data-mw-motion", profile);
  }, [profile, syncDocumentAttribute]);

  return (
    <MotionContext.Provider value={{ profile, sfxEnabled }}>
      {children}
    </MotionContext.Provider>
  );
}

export function MotionStage({
  children,
  className = "",
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const { profile } = useMotionContext();
  return (
    <div
      className={`mw-ui-motion-stage ${className}`.trim()}
      data-motion-profile={profile}
      style={{ position: "relative", ...style }}
    >
      {children}
    </div>
  );
}

export function ScrollReveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mw-ui-scroll-reveal ${className}`.trim()}>{children}</div>
  );
}

export function KineticText({
  text,
  splitBy = "word",
  staggerMs = 45,
  className = "",
}: {
  text: string;
  splitBy?: "word" | "char";
  staggerMs?: number;
  className?: string;
}) {
  const { profile } = useMotionContext();
  const tokens = splitBy === "char" ? Array.from(text) : text.split(/(\s+)/u);

  return (
    <span
      className={`mw-ui-kinetic-text ${className}`.trim()}
      data-split={splitBy}
      style={{
        display: "inline-flex",
        flexWrap: "wrap",
        fontFamily: "var(--mw-font-display)",
        fontSize: "1.65rem",
        lineHeight: 1.1,
        letterSpacing: "0.02em",
      }}
    >
      {tokens.map((tok, i) => (
        <span
          key={`${i}-${tok}`}
          style={{
            display: "inline-block",
            whiteSpace: "pre",
            transition:
              profile === "off"
                ? "none"
                : `transform 260ms ease ${i * staggerMs}ms`,
          }}
        >
          {tok}
        </span>
      ))}
    </span>
  );
}

export function AnimatedNumber({
  value,
  locale = "en-US",
  className = "",
}: {
  value: number;
  locale?: string;
  className?: string;
}) {
  return (
    <span
      className={`mw-ui-animated-number ${className}`.trim()}
      style={{ fontVariantNumeric: "tabular-nums" }}
    >
      {new Intl.NumberFormat(locale).format(value)}
    </span>
  );
}

export type MotionTimelineProps = {
  title?: string;
  subtitle?: string;
  keyframes?: readonly MotionTimelineKeyframe[];
  durationMs?: number;
  defaultProgress?: number;
  defaultLoop?: boolean;
  showPreview?: boolean;
  showPresetLibrary?: boolean;
  onApplyEasingPreset?: (
    easing: MotionEasingName,
    scope: "all" | "segment",
    segmentIndex: number,
  ) => void;
  className?: string;
};

export function MotionTimeline({
  title = "Motion Timeline",
  subtitle,
  keyframes = DEFAULT_MOTION_TIMELINE_KEYFRAMES,
  durationMs = 1600,
  defaultProgress = 0.28,
  defaultLoop = true,
  showPreview = true,
  showPresetLibrary = false,
  onApplyEasingPreset,
  className = "",
}: MotionTimelineProps) {
  const [progress, setProgress] = useState(defaultProgress);
  const [playing, setPlaying] = useState(false);
  const [selectedSegment, setSelectedSegment] = useState(0);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / Math.max(200, durationMs);
      last = now;
      setProgress((prev) => {
        const next = prev + dt;
        if (next >= 1) {
          if (defaultLoop) return next - 1;
          setPlaying(false);
          return 1;
        }
        return next;
      });
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [playing, durationMs, defaultLoop]);

  const currentVal = useMemo(() => {
    if (keyframes.length === 0) return progress;
    if (keyframes.length === 1) return keyframes[0].value;
    for (let i = 0; i < keyframes.length - 1; i++) {
      const a = keyframes[i];
      const b = keyframes[i + 1];
      if (progress >= a.at && progress <= b.at) {
        const span = Math.max(0.0001, b.at - a.at);
        const localT = (progress - a.at) / span;
        const eased = evaluateEasing(localT, b.easing ?? "ease-out");
        return a.value + (b.value - a.value) * eased;
      }
    }
    return keyframes[keyframes.length - 1].value;
  }, [keyframes, progress]);

  const polylinePoints = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const p = i / 40;
      let val = p;
      for (let k = 0; k < keyframes.length - 1; k++) {
        const a = keyframes[k];
        const b = keyframes[k + 1];
        if (p >= a.at && p <= b.at) {
          const span = Math.max(0.0001, b.at - a.at);
          val =
            a.value +
            (b.value - a.value) *
              evaluateEasing((p - a.at) / span, b.easing ?? "ease-out");
          break;
        }
      }
      const x = 14 + p * 272;
      const y = 84 - Math.max(-0.15, Math.min(1.15, val)) * 68;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [keyframes]);

  return (
    <section
      className={`mw-ui-motion-timeline ${className}`.trim()}
      style={{
        display: "grid",
        gap: "0.85rem",
        padding: "1rem",
        border: "2px solid var(--mw-border-strong)",
        background: "var(--mw-surface)",
        boxShadow: "var(--mw-shadow-ink)",
      }}
    >
      <header
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.5rem",
        }}
      >
        <div>
          <strong style={{ fontSize: "0.96rem" }}>{title}</strong>
          {subtitle ? (
            <p style={{ margin: "0.2rem 0 0", fontSize: "0.8rem", color: "var(--mw-muted-foreground)" }}>
              {subtitle}
            </p>
          ) : null}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
          <Badge size="sm" variant="cyan">
            {Math.round(progress * durationMs)}ms / {durationMs}ms
          </Badge>
          <Button
            size="xs"
            variant={playing ? "magenta" : "default"}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? "Pause" : "Play"}
          </Button>
        </div>
      </header>

      <svg
        viewBox="0 0 300 96"
        role="img"
        aria-label={`${title} curve`}
        style={{
          width: "100%",
          height: "6rem",
          background: "var(--mw-surface-muted)",
          border: "1px solid var(--mw-border)",
        }}
      >
        <polyline
          fill="none"
          stroke="var(--mw-primary)"
          strokeWidth="2.5"
          points={polylinePoints}
        />
        {keyframes.map((kf, idx) => (
          <circle
            key={kf.id}
            cx={14 + kf.at * 272}
            cy={84 - Math.max(-0.15, Math.min(1.15, kf.value)) * 68}
            r={idx === selectedSegment ? 5 : 3.5}
            fill={idx === selectedSegment ? "var(--mw-magenta)" : "var(--mw-cyan)"}
            stroke="var(--mw-ink)"
            strokeWidth="1.2"
          />
        ))}
        <line
          x1={14 + progress * 272}
          y1="6"
          x2={14 + progress * 272}
          y2="90"
          stroke="var(--mw-magenta)"
          strokeWidth="1.5"
          strokeDasharray="3 2"
        />
      </svg>

      <label style={{ display: "grid", gap: "0.25rem", fontSize: "0.78rem" }}>
        <span>
          Scrub timeline: {(progress * 100).toFixed(0)}% · val{" "}
          {currentVal.toFixed(2)}
        </span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={progress}
          onChange={(e) => setProgress(Number(e.currentTarget.value))}
          aria-label="Timeline scrub position"
        />
      </label>

      {showPreview ? (
        <div
          style={{
            position: "relative",
            height: "2.4rem",
            border: "1px solid var(--mw-border)",
            background: "var(--mw-surface-muted)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "0.45rem",
              left: `calc(8px + ${Math.max(0, Math.min(1, currentVal)).toFixed(3)} * (100% - 42px))`,
              width: "1.5rem",
              height: "1.5rem",
              background: "var(--mw-magenta)",
              border: "2px solid var(--mw-ink)",
            }}
          />
        </div>
      ) : null}

      {showPresetLibrary && onApplyEasingPreset ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
          {keyframes.map((kf, idx) => (
            <Button
              key={kf.id}
              size="xs"
              variant={selectedSegment === idx ? "default" : "outline"}
              onClick={() => setSelectedSegment(idx)}
            >
              {kf.label} ({kf.easing ?? "ease-out"})
            </Button>
          ))}
          {(["overshoot", "elastic", "bounce", "steps-12"] as const).map(
            (preset) => (
              <Button
                key={preset}
                size="xs"
                variant="ghost"
                onClick={() =>
                  onApplyEasingPreset(preset, "segment", selectedSegment)
                }
              >
                Apply {preset}
              </Button>
            ),
          )}
        </div>
      ) : null}
    </section>
  );
}

export function ScreenFXOverlay({
  effect,
  active = false,
}: {
  effect: ScreenFXKind;
  active?: boolean;
}) {
  if (!active) return null;
  const bg =
    effect === "flash"
      ? "rgba(255, 255, 255, 0.35)"
      : effect === "chromatic-pulse"
        ? "linear-gradient(90deg, rgba(255,46,136,0.22), transparent 45%, rgba(0,212,255,0.22))"
        : effect === "speedlines-burst"
          ? "radial-gradient(circle, transparent 42%, rgba(255,46,136,0.28) 100%)"
          : "radial-gradient(circle, transparent 50%, rgba(10,10,16,0.45) 100%)";

  return (
    <div
      aria-hidden="true"
      className="mw-ui-screen-fx-overlay"
      data-effect={effect}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        background: bg,
        zIndex: 8,
      }}
    />
  );
}
