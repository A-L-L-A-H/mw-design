/**
 * pixelfx-boundary.ts
 *
 * Safe boundary for optional pixelfx dependency.
 * All pixelfx imports go through this module so consumers without pixelfx
 * installed don't crash at import time.
 */

// Types re-exported from pixelfx package (local types)
export interface PixelFxFrame {
  w: number;
  h: number;
  ox: number;
  oy: number;
  color: Uint32Array;
  light: Uint32Array;
}

export interface PixelFxMeta {
  name?: string;
  desc?: string;
  tags?: string[];
  size?: [number, number];
  origin?: [number, number];
  duration?: number;
  loop?: boolean;
  fps?: number;
  bg?: string;
  actor?: number | boolean;
  options?: Record<string, unknown>;
}

export interface PixelFxModule {
  meta?: PixelFxMeta;
  create?: (options: Record<string, unknown>) => {
    update?: (dt: number, options: Record<string, unknown>) => void;
    draw: (painter: unknown, t: number, options: Record<string, unknown>) => void;
    drawBack?: (painter: unknown, t: number, options: Record<string, unknown>) => void;
  };
  draw?: (painter: unknown, t: number, options: Record<string, unknown>) => void;
  drawBack?: (painter: unknown, t: number, options: Record<string, unknown>) => void;
}

export interface PixelFxInstance {
  meta: PixelFxMeta;
  options: Record<string, unknown>;
  readonly t: number;
  update: (dt: number) => void;
  draw: (frame: PixelFxFrame, layer?: "front" | "back") => void;
  stop: () => void;
  done: () => boolean;
}

// Runtime functions - loaded dynamically only when pixelfx is available
let _pixelfxModule: {
  createFrame: (w: number, h: number, ox?: number, oy?: number) => PixelFxFrame;
  clearFrame: (frame: PixelFxFrame) => PixelFxFrame;
  createFx: (mod: PixelFxModule, options?: Record<string, unknown>) => PixelFxInstance;
  composite: (
    frame: PixelFxFrame,
    out: Uint8ClampedArray,
    bg?: number | Uint32Array | null,
    lightK?: number
  ) => Uint8ClampedArray;
} | null = null;

let _loadPromise: Promise<void> | null = null;
let _loadFailed = false;

/**
 * Attempts to load the pixelfx runtime. Returns true if successful,
 * false if pixelfx is not available. Safe to call multiple times.
 */
export async function ensurePixelfxLoaded(): Promise<boolean> {
  if (_pixelfxModule) return true;
  if (_loadFailed) return false;
  if (_loadPromise) {
    await _loadPromise;
    return !!_pixelfxModule;
  }

  _loadPromise = (async () => {
    try {
      // Dynamic bundler-opaque import - won't fail consumer webpack/vite builds if pixelfx isn't installed
      const pixelfxPkg = "pixelfx";
      const mod = await import(/* @vite-ignore */ /* webpackIgnore: true */ pixelfxPkg);
      _pixelfxModule = {
        createFrame: mod.createFrame,
        clearFrame: mod.clearFrame,
        createFx: mod.createFx,
        composite: mod.composite,
      };
    } catch {
      _loadFailed = true;
      _pixelfxModule = null;
    }
  })();

  await _loadPromise;
  return !!_pixelfxModule;
}

/**
 * Creates a frame - returns a minimal valid frame if pixelfx unavailable.
 * Callers should check `ensurePixelfxLoaded()` first for real effects.
 */
export function createFrame(
  w: number,
  h: number,
  ox?: number,
  oy?: number
): PixelFxFrame {
  if (_pixelfxModule) {
    return _pixelfxModule.createFrame(w, h, ox, oy);
  }
  // Fallback minimal frame structure
  return {
    w,
    h,
    ox: ox ?? Math.floor(w / 2),
    oy: oy ?? Math.floor(h / 2),
    color: new Uint32Array(w * h),
    light: new Uint32Array(w * h),
  };
}

/**
 * Clears a frame - no-op if pixelfx unavailable.
 */
export function clearFrame(frame: PixelFxFrame): PixelFxFrame {
  if (_pixelfxModule) {
    return _pixelfxModule.clearFrame(frame);
  }
  // Zero out the arrays
  frame.color.fill(0);
  frame.light.fill(0);
  return frame;
}

/**
 * Creates an effect instance - returns null if pixelfx unavailable.
 * Callers must handle null return.
 */
export function createFx(
  mod: PixelFxModule,
  options?: Record<string, unknown>
): PixelFxInstance | null {
  if (!_pixelfxModule) return null;
  return _pixelfxModule.createFx(mod, options);
}

/**
 * Composites a frame to image data - no-op if pixelfx unavailable.
 */
export function composite(
  frame: PixelFxFrame,
  out: Uint8ClampedArray,
  bg?: number | Uint32Array | null,
  lightK?: number
): Uint8ClampedArray {
  if (_pixelfxModule) {
    return _pixelfxModule.composite(frame, out, bg, lightK);
  }
  return out;
}

/**
 * Checks if pixelfx is available at runtime.
 */
export function isPixelfxAvailable(): boolean {
  return !!_pixelfxModule;
}

/**
 * Loads a specific pixelfx effect module dynamically.
 * Returns null if pixelfx is unavailable or the effect doesn't exist. * Uses import.meta.glob-based loaders for static analysis by Vite.
 */
export async function loadEffectModule(effectId: string): Promise<PixelFxModule | null> {
  const loaded = await ensurePixelfxLoaded();
  if (!loaded) return null;

  // Import the static loader - this uses import.meta.glob internally
  // which allows Vite to statically analyze and emit all effect chunks
  const { loadEffectModuleById } = await import("./pixelfx-effect-loaders.js");
  return loadEffectModuleById(effectId);
}