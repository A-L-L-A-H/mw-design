declare module "pixelfx" {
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

  export function createFrame(
    w: number,
    h: number,
    ox?: number,
    oy?: number,
  ): PixelFxFrame;
  export function clearFrame(frame: PixelFxFrame): PixelFxFrame;
  export function createFx(
    mod: PixelFxModule,
    options?: Record<string, unknown>,
  ): PixelFxInstance;
  export function composite(
    frame: PixelFxFrame,
    out: Uint8ClampedArray,
    bg?: number | Uint32Array | null,
    lightK?: number,
  ): Uint8ClampedArray;
}

declare module "pixelfx/fx/*" {
  import type { PixelFxModule } from "pixelfx";
  const mod: PixelFxModule;
  export const meta: PixelFxModule["meta"];
  export const create: PixelFxModule["create"];
  export const draw: PixelFxModule["draw"];
  export const drawBack: PixelFxModule["drawBack"];
  export default mod;
}
