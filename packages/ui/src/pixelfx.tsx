"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type FocusEvent,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  clearFrame,
  composite,
  createFrame,
  createFx,
  loadEffectModule,
  ensurePixelfxLoaded,
  isPixelfxAvailable,
  type PixelFxInstance,
  type PixelFxModule,
} from "./pixelfx-boundary.js";
import {
  resolveComponentFxProp,
  resolveEmpirePalette,
  type ComponentFxKind,
  type EmpirePaletteId,
  type PixelFxEffectId,
  type PixelFxProp,
  type PixelFxTransitionEffectId,
  type ResolvedComponentFx,
} from "./pixelfx-registry.js";
import { cn } from "./utils.js";

const EFFECT_LOADERS: Record<PixelFxEffectId, () => Promise<PixelFxModule | null>> = {
  "shadow/eclipse": () => loadEffectModule("shadow/eclipse"),
  "lightning/tesla-coil": () => loadEffectModule("lightning/tesla-coil"),
  "holy/blessing": () => loadEffectModule("holy/blessing"),
  "nature/healing-bloom": () => loadEffectModule("nature/healing-bloom"),
  "explosions/cartoon-pow": () => loadEffectModule("explosions/cartoon-pow"),
  "ui/confetti": () => loadEffectModule("ui/confetti"),
  "arcane/magic-circle-cast": () => loadEffectModule("arcane/magic-circle-cast"),
  "shadow/hex-sigil": () => loadEffectModule("shadow/hex-sigil"),
  "holy/feather-burst": () => loadEffectModule("holy/feather-burst"),
  "weather/shooting-stars": () => loadEffectModule("weather/shooting-stars"),
  "weather/cherry-blossoms": () => loadEffectModule("weather/cherry-blossoms"),
  "weather/aurora": () => loadEffectModule("weather/aurora"),
  "weather/god-rays": () => loadEffectModule("weather/god-rays"),
  "weather/rain": () => loadEffectModule("weather/rain"),
  "weather/fireflies": () => loadEffectModule("weather/fireflies"),
  "holy/halo": () => loadEffectModule("holy/halo"),
  "holy/sunburst": () => loadEffectModule("holy/sunburst"),
  "lightning/spark-arc": () => loadEffectModule("lightning/spark-arc"),
  "lightning/zap-hit": () => loadEffectModule("lightning/zap-hit"),
  "scifi/hologram": () => loadEffectModule("scifi/hologram"),
  "scifi/glitch": () => loadEffectModule("scifi/glitch"),
  "melee/double-slash": () => loadEffectModule("melee/double-slash"),
  "impacts/impact-frame": () => loadEffectModule("impacts/impact-frame"),
  "ui/level-up": () => loadEffectModule("ui/level-up"),
  "transitions/glitch-wipe": () => loadEffectModule("transitions/glitch-wipe"),
  "transitions/slash-wipe": () => loadEffectModule("transitions/slash-wipe"),
  "transitions/burn-away": () => loadEffectModule("transitions/burn-away"),
  "transitions/diamond-wipe": () => loadEffectModule("transitions/diamond-wipe"),
};

const moduleCache = new Map<PixelFxEffectId, PixelFxModule | null>();

export async function loadPixelFxModule(
  id: PixelFxEffectId,
): Promise<PixelFxModule | null> {
  const cached = moduleCache.get(id);
  if (cached) return cached;
  
  const loaded = await ensurePixelfxLoaded();
  if (!loaded) return null;
  
  try {
    const mod = await EFFECT_LOADERS[id]();
    if (mod) {
      moduleCache.set(id, mod);
      return mod;
    }
  } catch {
    // Effect not available
  }
  return null;
}

const CORE_PRELOAD_EFFECTS: readonly PixelFxEffectId[] = [
  "weather/shooting-stars",
  "weather/fireflies",
  "weather/aurora",
  "lightning/spark-arc",
  "lightning/tesla-coil",
  "explosions/cartoon-pow",
  "holy/halo",
  "holy/sunburst",
  "scifi/hologram",
  "scifi/glitch",
  "arcane/magic-circle-cast",
  "ui/level-up",
];

let corePreloaded = false;

/**
 * Idle-preloads the core above-the-fold and primary interaction PixelFX modules
 * so first clicks fire with 0ms dynamic import delay.
 */
export function preloadCorePixelFx(): void {
  if (corePreloaded || typeof window === "undefined") return;
  corePreloaded = true;
  const schedule = () => {
    for (const id of CORE_PRELOAD_EFFECTS) {
      void loadPixelFxModule(id).catch(() => {});
    }
  };
  const win = window as unknown as {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof win.requestIdleCallback === "function") {
    win.requestIdleCallback(schedule, { timeout: 1500 });
  } else {
    window.setTimeout(schedule, 300);
  }
}

/* ── Shared Global RAF Ticker & Shared IntersectionObserver ── */

type TickerSubscriber = (dtSeconds: number, nowMs: number) => void;

class SharedPixelFxTicker {
  private subscribers = new Set<TickerSubscriber>();
  private rafId = 0;
  private lastTime: number | undefined;

  subscribe(fn: TickerSubscriber): () => void {
    this.subscribers.add(fn);
    if (this.subscribers.size === 1) {
      this.start();
    }
    return () => {
      this.subscribers.delete(fn);
      if (this.subscribers.size === 0) {
        this.stop();
      }
    };
  }

  get activeCount(): number {
    return this.subscribers.size;
  }

  private start() {
    if (typeof window === "undefined") return;
    this.lastTime = undefined;
    const loop = (now: number) => {
      const dt =
        this.lastTime === undefined
          ? 1 / 60
          : Math.min((now - this.lastTime) / 1000, 0.05);
      this.lastTime = now;

      if (typeof document === "undefined" || !document.hidden) {
        for (const fn of this.subscribers) {
          fn(dt, now);
        }
      }
      if (this.subscribers.size > 0) {
        this.rafId = window.requestAnimationFrame(loop);
      }
    };
    this.rafId = window.requestAnimationFrame(loop);
  }

  private stop() {
    if (typeof window !== "undefined" && this.rafId) {
      window.cancelAnimationFrame(this.rafId);
    }
    this.rafId = 0;
    this.lastTime = undefined;
  }
}

export const pixelFxTicker = new SharedPixelFxTicker();

const visibilityCallbacks = new WeakMap<Element, (visible: boolean) => void>();
let sharedObserver: IntersectionObserver | null = null;

function observeElementVisibility(
  el: Element,
  onVisibility: (visible: boolean) => void,
): () => void {
  if (typeof IntersectionObserver === "undefined") {
    onVisibility(true);
    return () => {};
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibilityCallbacks.get(entry.target)?.(entry.isIntersecting);
        }
      },
      { threshold: 0.01 },
    );
  }
  visibilityCallbacks.set(el, onVisibility);
  sharedObserver.observe(el);
  return () => {
    sharedObserver?.unobserve(el);
    visibilityCallbacks.delete(el);
  };
}

function readReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function safeGet2DContext(
  canvas: HTMLCanvasElement,
): CanvasRenderingContext2D | null {
  try {
    return canvas.getContext("2d");
  } catch {
    return null;
  }
}

function resolveRuntimePaletteStops(
  paletteId: EmpirePaletteId,
): readonly string[] | undefined {
  const staticStops = resolveEmpirePalette(paletteId);
  if (!staticStops || typeof document === "undefined" || typeof window === "undefined") {
    return staticStops;
  }
  const skin = document.documentElement.dataset.skin;
  if (!skin || skin === "moonwitness-ink") {
    return staticStops;
  }
  // Dynamically adapt accent peak stop to the active skin's live CSS variable
  const cs = window.getComputedStyle(document.documentElement);
  const tokenName =
    paletteId === "neon-magenta"
      ? "--mw-magenta"
      : paletteId === "cyber-cyan"
        ? "--mw-cyan"
        : paletteId === "empire-yellow"
          ? "--mw-yellow"
          : null;
  if (!tokenName) return staticStops;
  const liveHex = cs.getPropertyValue(tokenName).trim();
  if (!/^#[0-9a-f]{6}$/i.test(liveHex)) return staticStops;
  const next = [...staticStops];
  if (next.length >= 4) {
    next[3] = liveHex;
  }
  return next;
}

export type PixelFxQualityTier = "high" | "balanced" | "eco";

const QUALITY_FPS_DIVISOR: Record<PixelFxQualityTier, number> = {
  high: 1,
  balanced: 1,
  eco: 2,
};

export interface PixelFxContextValue {
  readonly enabled: boolean;
  readonly reducedMotion: boolean;
  readonly effectiveEnabled: boolean;
  readonly defaultPalette: EmpirePaletteId;
  readonly quality: PixelFxQualityTier;
  readonly setEnabled: (next: boolean) => void;
  readonly toggleEnabled: () => void;
  readonly setDefaultPalette: (next: EmpirePaletteId) => void;
  readonly setQuality: (next: PixelFxQualityTier) => void;
}

const PixelFxContext = createContext<PixelFxContextValue | null>(null);

export interface PixelFxProviderProps {
  defaultEnabled?: boolean;
  defaultPalette?: EmpirePaletteId;
  defaultQuality?: PixelFxQualityTier;
  children: ReactNode;
}

export function PixelFxProvider({
  defaultEnabled,
  defaultPalette = "default",
  defaultQuality = "balanced",
  children,
}: PixelFxProviderProps) {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    readReducedMotion(),
  );
  const [enabled, setEnabled] = useState<boolean>(() =>
    defaultEnabled !== undefined ? defaultEnabled : !readReducedMotion(),
  );
  const [palette, setDefaultPalette] = useState<EmpirePaletteId>(defaultPalette);
  const [quality, setQuality] = useState<PixelFxQualityTier>(defaultQuality);

  const effectiveEnabled = enabled && !reducedMotion;

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducedMotion(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.fxEnabled = effectiveEnabled
      ? "true"
      : "false";
    if (effectiveEnabled) {
      preloadCorePixelFx();
    }
  }, [effectiveEnabled]);

  const toggleEnabled = useCallback(() => {
    setEnabled((prev) => !prev);
  }, []);

  const value = useMemo<PixelFxContextValue>(
    () => ({
      enabled,
      reducedMotion,
      effectiveEnabled,
      defaultPalette: palette,
      quality,
      setEnabled,
      toggleEnabled,
      setDefaultPalette,
      setQuality,
    }),
    [enabled, reducedMotion, effectiveEnabled, palette, quality, toggleEnabled],
  );

  return (
    <PixelFxContext.Provider value={value}>{children}</PixelFxContext.Provider>
  );
}

export function usePixelFx(): PixelFxContextValue {
  const ctx = useContext(PixelFxContext);
  if (ctx) return ctx;
  const reducedMotion = readReducedMotion();
  return {
    enabled: !reducedMotion,
    reducedMotion,
    effectiveEnabled: !reducedMotion,
    defaultPalette: "default",
    quality: "balanced",
    setEnabled: () => {},
    toggleEnabled: () => {},
    setDefaultPalette: () => {},
    setQuality: () => {},
  };
}

export interface PixelFxCanvasProps {
  effectId: PixelFxEffectId;
  paletteId?: EmpirePaletteId;
  layer?: "front" | "all";
  loop?: boolean;
  active?: boolean;
  reducedMotion?: boolean;
  respectProvider?: boolean;
  speed?: number;
  seed?: number;
  flip?: boolean;
  lightK?: number;
  width?: number;
  height?: number;
  originXRatio?: number;
  originYRatio?: number;
  triggerKey?: number;
  className?: string;
  style?: CSSProperties;
  ariaLabel?: string;
  onComplete?: () => void;
}

export function PixelFxCanvas({
  effectId,
  paletteId,
  layer = "all",
  loop = true,
  active = true,
  reducedMotion: reducedMotionOverride,
  respectProvider = true,
  speed = 1,
  seed = 1,
  flip = false,
  lightK = 1.15,
  width,
  height,
  originXRatio,
  originYRatio,
  triggerKey = 0,
  className,
  style,
  ariaLabel,
  onComplete,
}: PixelFxCanvasProps) {
  const provider = useContext(PixelFxContext);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const effectivePalette = paletteId ?? provider?.defaultPalette ?? "default";
  const effectiveActive = respectProvider
    ? active && (provider ? provider.enabled : true)
    : active;
  const effectiveReducedMotion =
    reducedMotionOverride ?? provider?.reducedMotion ?? readReducedMotion();
  const quality = provider?.quality ?? "balanced";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = safeGet2DContext(canvas);
    if (!ctx) return;

    if (!effectiveActive) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let cancelled = false;
    let isVisible = true;
    let fx: PixelFxInstance | null = null;
    let completed = false;
    let unsubscribeTicker: (() => void) | null = null;
    let frameSkipCounter = 0;
    const fpsDivisor = QUALITY_FPS_DIVISOR[quality];

    const unobserveVisibility = observeElementVisibility(canvas, (visible) => {
      isVisible = visible;
    });

    loadPixelFxModule(effectId)
      .then((mod) => {
        if (!mod) {
          // pixelfx not available - silently skip effect rendering
          return;
        }
        if (cancelled) return;
        const meta = mod.meta ?? {};
        const frameW = width ?? meta.size?.[0] ?? 128;
        const frameH = height ?? meta.size?.[1] ?? 128;

        const defaultOriginX =
          width !== undefined
            ? Math.round(
                (meta.origin?.[0] ?? (meta.size?.[0] ?? frameW) / 2) *
                  (frameW / (meta.size?.[0] ?? frameW)),
              )
            : (meta.origin?.[0] ?? Math.round(frameW / 2));
        const defaultOriginY =
          height !== undefined
            ? Math.round(
                (meta.origin?.[1] ?? (meta.size?.[1] ?? frameH) / 2) *
                  (frameH / (meta.size?.[1] ?? frameH)),
              )
            : (meta.origin?.[1] ?? Math.round(frameH / 2));

        const originX =
          originXRatio !== undefined
            ? Math.max(0, Math.min(frameW, Math.round(frameW * originXRatio)))
            : defaultOriginX;
        const originY =
          originYRatio !== undefined
            ? Math.max(0, Math.min(frameH, Math.round(frameH * originYRatio)))
            : defaultOriginY;

        canvas.width = frameW;
        canvas.height = frameH;

        const frame = createFrame(frameW, frameH);
        const imageData = ctx.createImageData(frameW, frameH);
        const palette = resolveRuntimePaletteStops(effectivePalette);

        const buildInstance = () =>
          createFx(mod, {
            x: originX,
            y: originY,
            seed,
            flip,
            ...(palette ? { palette } : {}),
            ...(effectId === "transitions/glitch-wipe"
              ? { split: "#ff148a", color: "#05060b" }
              : {}),
          });

        const fxInstance = buildInstance();

        if (!fxInstance) {
          // pixelfx not available - silently skip effect rendering
          return;
        }

        fx = fxInstance;
        // TypeScript narrowing: fx is now definitely PixelFxInstance

        if (effectiveReducedMotion) {
          const mid = Math.min(0.45, (meta.duration ?? 1) * 0.35);
          fx.update(mid);
          fx.draw(clearFrame(frame), layer === "front" ? "front" : undefined);
          composite(frame, imageData.data, null, lightK);
          ctx.putImageData(imageData, 0, 0);
          if (!loop && !completed) {
            completed = true;
            onCompleteRef.current?.();
          }
          return;
        }

        unsubscribeTicker = pixelFxTicker.subscribe((rawDt) => {
          if (cancelled || !isVisible || !fx) return;
          if (fpsDivisor > 1) {
            frameSkipCounter = (frameSkipCounter + 1) % fpsDivisor;
            if (frameSkipCounter !== 0) return;
          }

          fx.update(rawDt * speed * fpsDivisor);

          if (fx.done()) {
            if (loop) {
              const nextFx = buildInstance();
              if (!nextFx) return;
              fx = nextFx;
              fx.update(1 / 60);
            } else {
              ctx.clearRect(0, 0, frameW, frameH);
              unsubscribeTicker?.();
              unsubscribeTicker = null;
              if (!completed) {
                completed = true;
                onCompleteRef.current?.();
              }
              return;
            }
          }

          fx.draw(clearFrame(frame), layer === "front" ? "front" : undefined);
          composite(frame, imageData.data, null, lightK);
          ctx.putImageData(imageData, 0, 0);
        });
      })
      .catch(() => {
        // Silent fallback if effect chunk cannot be loaded
      });

    return () => {
      cancelled = true;
      unsubscribeTicker?.();
      unobserveVisibility();
    };
  }, [
    effectId,
    effectivePalette,
    layer,
    loop,
    effectiveActive,
    effectiveReducedMotion,
    quality,
    speed,
    seed,
    flip,
    lightK,
    width,
    height,
    originXRatio,
    originYRatio,
    triggerKey,
  ]);

  return (
    <canvas
      ref={canvasRef}
      className={cn("mw-ui-pixelfx-canvas pixelfx-canvas", className)}
      data-pixelfx={effectId}
      data-palette={effectivePalette}
      data-active={effectiveActive ? "true" : "false"}
      style={style}
      aria-hidden={ariaLabel ? undefined : true}
      aria-label={ariaLabel}
      role={ariaLabel ? "img" : undefined}
    />
  );
}

export interface PixelFxTransitionCurtainProps {
  active: boolean;
  triggerKey: number;
  variant?: PixelFxTransitionEffectId;
  paletteId?: EmpirePaletteId;
  scoped?: boolean;
  speed?: number;
  onComplete: () => void;
}

export function PixelFxTransitionCurtain({
  active,
  triggerKey,
  variant = "transitions/glitch-wipe",
  paletteId = "cyber-cyan",
  scoped = false,
  speed = 4.4,
  onComplete,
}: PixelFxTransitionCurtainProps) {
  if (!active) return null;

  return (
    <div
      className={
        scoped
          ? "mw-ui-pixelfx-transition-curtain mw-ui-pixelfx-transition-curtain--scoped"
          : "mw-ui-pixelfx-transition-curtain pixelfx-transition-curtain"
      }
      aria-hidden="true"
      data-testid="pixelfx-transition-curtain"
    >
      <PixelFxCanvas
        effectId={variant}
        paletteId={paletteId}
        layer="all"
        loop={false}
        active={active}
        speed={speed}
        seed={triggerKey + 1}
        triggerKey={triggerKey}
        lightK={1.3}
        className="mw-ui-pixelfx-transition-canvas pixelfx-transition-canvas"
        onComplete={onComplete}
      />
    </div>
  );
}

export interface JaggedBorderSvgProps {
  color?: string;
  className?: string;
}

export function JaggedBorderSvg({
  color = "var(--mw-yellow)",
  className = "",
}: JaggedBorderSvgProps) {
  return (
    <svg
      className={cn("mw-ui-jagged-svg", className)}
      viewBox="0 0 180 260"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M2.2 3.2 L58 1.5 L94 2.8 L142 1.2 L177.8 2.6 L177 62 L178.6 124 L177.2 192 L178.2 257.4 L118 258.8 L66 257.5 L2.4 258.6 L1.4 188 L2.6 122 L1.4 58 Z"
        fill="none"
        stroke={color}
        strokeWidth="2.8"
        strokeLinejoin="miter"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="M1.5 11 L7 1.5 M173 1.5 L178.5 11 M178.5 249 L173 258.5 M1.5 249 L7 258.5"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        opacity="0.85"
      />
    </svg>
  );
}

export interface JaggedFrameProps extends HTMLAttributes<HTMLDivElement> {
  borderColor?: string;
  fxEffectId?: PixelFxEffectId;
  fxPaletteId?: EmpirePaletteId;
  fxActive?: boolean;
  fxLoop?: boolean;
  fxSpeed?: number;
  fxSeed?: number;
  fxTriggerKey?: number;
}

export function JaggedFrame({
  borderColor = "var(--mw-yellow)",
  fxEffectId,
  fxPaletteId = "empire-yellow",
  fxActive = false,
  fxLoop = true,
  fxSpeed = 1.1,
  fxSeed = 1,
  fxTriggerKey = 0,
  className = "",
  children,
  ...rest
}: JaggedFrameProps) {
  return (
    <div
      className={cn("mw-ui-jagged-frame", className)}
      data-has-fx={fxEffectId ? "true" : "false"}
      {...rest}
    >
      <JaggedBorderSvg color={borderColor} />
      {fxEffectId && fxActive ? (
        <div className="mw-ui-jagged-frame-fx" aria-hidden="true">
          <PixelFxCanvas
            effectId={fxEffectId}
            paletteId={fxPaletteId}
            layer="all"
            loop={fxLoop}
            active={fxActive}
            speed={fxSpeed}
            seed={fxSeed}
            triggerKey={fxTriggerKey}
            lightK={1.25}
            className="mw-ui-jagged-frame-fx-canvas"
          />
        </div>
      ) : null}
      <div className="mw-ui-jagged-frame-body">{children}</div>
    </div>
  );
}

export interface UsePixelFxBurstResult {
  readonly active: boolean;
  readonly triggerKey: number;
  readonly originXRatio: number | undefined;
  readonly originYRatio: number | undefined;
  readonly trigger: (event?: MouseEvent<HTMLElement> | null) => void;
  readonly handleComplete: () => void;
}

export function usePixelFxBurst(): UsePixelFxBurstResult {
  const [triggerKey, setTriggerKey] = useState(0);
  const [active, setActive] = useState(false);
  const [origin, setOrigin] = useState<{ x?: number; y?: number }>({});

  const trigger = useCallback((event?: MouseEvent<HTMLElement> | null) => {
    if (event?.currentTarget) {
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0 && event.clientX > 0) {
        setOrigin({
          x: Math.max(0.08, Math.min(0.92, (event.clientX - rect.left) / rect.width)),
          y: Math.max(0.08, Math.min(0.92, (event.clientY - rect.top) / rect.height)),
        });
      } else {
        setOrigin({});
      }
    } else {
      setOrigin({});
    }
    setTriggerKey((k) => k + 1);
    setActive(true);
  }, []);

  const handleComplete = useCallback(() => {
    setActive(false);
  }, []);

  return {
    active,
    triggerKey,
    originXRatio: origin.x,
    originYRatio: origin.y,
    trigger,
    handleComplete,
  };
}

export interface PixelFxComponentLayerProps {
  effectId: PixelFxEffectId;
  paletteId?: EmpirePaletteId;
  layer?: "front" | "all";
  loop?: boolean;
  active: boolean;
  speed?: number;
  seed?: number;
  lightK?: number;
  originXRatio?: number;
  originYRatio?: number;
  triggerKey?: number;
  placement?: "background" | "burst" | "inline" | "compact";
  width?: number;
  height?: number;
  onComplete?: () => void;
}

export function PixelFxComponentLayer({
  effectId,
  paletteId = "default",
  layer = "all",
  loop = true,
  active,
  speed = 1.2,
  seed = 1,
  lightK = 1.2,
  originXRatio,
  originYRatio,
  triggerKey = 0,
  placement = "background",
  width,
  height,
  onComplete,
}: PixelFxComponentLayerProps) {
  if (!active) return null;

  return (
    <span
      className={`mw-ui-pixelfx-layer mw-ui-pixelfx-layer--${placement}`}
      aria-hidden="true"
    >
      <PixelFxCanvas
        effectId={effectId}
        paletteId={paletteId}
        layer={layer}
        loop={loop}
        active={active}
        speed={speed}
        seed={seed}
        lightK={lightK}
        originXRatio={originXRatio}
        originYRatio={originYRatio}
        triggerKey={triggerKey}
        width={width}
        height={height}
        className="mw-ui-pixelfx-layer-canvas"
        onComplete={onComplete}
      />
    </span>
  );
}

/* ── Centralized Zero-Boilerplate Component Hook & Surface Primitive ── */

export interface UseComponentPixelFxOptions {
  readonly kind: ComponentFxKind;
  readonly variant?: string;
  readonly fx?: PixelFxProp;
  readonly placement?: "background" | "burst" | "inline" | "compact";
  readonly forceActive?: boolean;
}

export interface UseComponentPixelFxResult {
  readonly enabled: boolean;
  readonly resolved: ResolvedComponentFx | null;
  readonly active: boolean;
  readonly triggerBurst: (event?: MouseEvent<HTMLElement> | null) => void;
  readonly dataAttributes: {
    "data-pixelfx": string;
    "data-pixelfx-ready": "true";
  };
  readonly handlers: {
    onMouseEnter: () => void;
    onMouseLeave: () => void;
    onFocus: () => void;
    onBlur: () => void;
  };
  readonly layer: ReactNode;
}

/**
 * Single centralized hook that wires any component into COMPONENT_PIXELFX_MAP
 * with hover + keyboard focus parity, pointer-origin bursts, and zero idle RAF.
 */
export function useComponentPixelFx({
  kind,
  variant,
  fx = "auto",
  placement,
  forceActive = false,
}: UseComponentPixelFxOptions): UseComponentPixelFxResult {
  const [engaged, setEngaged] = useState(false);
  const burst = usePixelFxBurst();
  const resolved = resolveComponentFxProp(kind, variant, fx);
  const enabled = resolved !== null;
  const isBurstMode = resolved?.mode === "burst";
  const isAmbientMode = resolved?.mode === "ambient";
  const active =
    enabled &&
    (forceActive ||
      isAmbientMode ||
      burst.active ||
      (!isBurstMode && engaged));

  const effectivePlacement =
    placement ?? (burst.active || isBurstMode ? "burst" : "background");

  const handlers = useMemo(
    () => ({
      onMouseEnter: () => setEngaged(true),
      onMouseLeave: () => setEngaged(false),
      onFocus: () => setEngaged(true),
      onBlur: () => setEngaged(false),
    }),
    [],
  );

  const layer =
    enabled && resolved ? (
      <PixelFxComponentLayer
        effectId={resolved.effectId}
        paletteId={resolved.paletteId}
        layer={resolved.layer}
        loop={!burst.active}
        active={active}
        speed={resolved.speed}
        seed={resolved.seed + burst.triggerKey}
        lightK={resolved.lightK}
        originXRatio={burst.originXRatio}
        originYRatio={burst.originYRatio}
        triggerKey={burst.triggerKey}
        placement={effectivePlacement}
        onComplete={burst.active ? burst.handleComplete : undefined}
      />
    ) : null;

  return {
    enabled,
    resolved,
    active,
    triggerBurst: burst.trigger,
    dataAttributes: {
      "data-pixelfx": resolved ? resolved.effectId : "none",
      "data-pixelfx-ready": "true",
    },
    handlers,
    layer,
  };
}

export interface PixelFxSurfaceProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  kind: ComponentFxKind;
  variant?: string;
  fx?: PixelFxProp;
  placement?: "background" | "burst" | "inline" | "compact";
  forceActive?: boolean;
  jagged?: boolean;
  jaggedColor?: string;
  children?: ReactNode;
}

/**
 * Universal PixelFX-ready surface primitive for cards, banners, panels, and overlays.
 */
export function PixelFxSurface({
  as: Tag = "div",
  kind,
  variant,
  fx = "auto",
  placement,
  forceActive = false,
  jagged = false,
  jaggedColor = "var(--mw-cyan)",
  className,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  children,
  ...rest
}: PixelFxSurfaceProps) {
  const pfx = useComponentPixelFx({
    kind,
    variant,
    fx,
    placement,
    forceActive,
  });

  return (
    <Tag
      className={cn(
        "mw-ui-pixelfx-surface",
        jagged && "mw-ui-pixelfx-surface--jagged",
        className,
      )}
      {...pfx.dataAttributes}
      onMouseEnter={(e: MouseEvent<HTMLElement>) => {
        pfx.handlers.onMouseEnter();
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e: MouseEvent<HTMLElement>) => {
        pfx.handlers.onMouseLeave();
        onMouseLeave?.(e);
      }}
      onFocus={(e: FocusEvent<HTMLElement>) => {
        pfx.handlers.onFocus();
        onFocus?.(e);
      }}
      onBlur={(e: FocusEvent<HTMLElement>) => {
        pfx.handlers.onBlur();
        onBlur?.(e);
      }}
      {...rest}
    >
      {jagged ? <JaggedBorderSvg color={jaggedColor} /> : null}
      {pfx.layer}
      <div className="mw-ui-pixelfx-surface-body">{children}</div>
    </Tag>
  );
}
