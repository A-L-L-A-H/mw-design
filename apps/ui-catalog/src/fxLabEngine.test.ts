import { describe, expect, it } from "vitest";
import {
  CAMERA_QUICK_PRESET_IDS,
  FX_COMBO_PRESETS,
  MAX_ACTIVE_PARTICLES,
  RUMBLE_SHAKE_PRESETS,
  buildFxSnippet,
  buildShakeWaveformPoints,
  computeFlashFramePhase,
  computeShakeFrame,
  filterRumbleShakePresets,
  generateParticleBurst,
  getRumbleShakePresetById,
  stepParticles,
} from "./fxLabEngine";

describe("fxLabEngine", () => {
  it("computeShakeFrame decays cleanly to zero, respects axes, and supports whiplash/rumble/continuous", () => {
    const settled = computeShakeFrame(1, "quake", 20, 3);
    expect(settled).toEqual({ x: 0, y: 0, rotateDeg: 0 });

    const zeroIntensity = computeShakeFrame(0.2, "quake", 0, 3);
    expect(zeroIntensity).toEqual({ x: 0, y: 0, rotateDeg: 0 });

    const horizontal = computeShakeFrame(0.18, "horizontal", 20, 1);
    expect(Math.abs(horizontal.x)).toBeGreaterThan(Math.abs(horizontal.y));

    const vertical = computeShakeFrame(0.18, "vertical", 20, 1);
    expect(Math.abs(vertical.y)).toBeGreaterThan(Math.abs(vertical.x));

    const whiplash = computeShakeFrame(0.15, "whiplash", 18, 2);
    expect(Math.abs(whiplash.rotateDeg)).toBeGreaterThan(0.5);

    const rumble = computeShakeFrame(0.3, "rumble", 16, 2);
    expect(Math.hypot(rumble.x, rumble.y)).toBeGreaterThan(0);

    const continuousLate = computeShakeFrame(4.2, "tremor", 10, 2, {
      continuous: true,
    });
    expect(Math.hypot(continuousLate.x, continuousLate.y)).toBeGreaterThan(0);

    const early = computeShakeFrame(0.1, "quake", 20, 2);
    const late = computeShakeFrame(0.85, "quake", 20, 2);
    expect(Math.hypot(early.x, early.y)).toBeGreaterThan(
      Math.hypot(late.x, late.y),
    );
  });

  it("Rumble & Shake preset library filters cleanly and builds SVG waveform paths", () => {
    expect(RUMBLE_SHAKE_PRESETS.length).toBe(8);
    expect(filterRumbleShakePresets("all").length).toBe(8);
    expect(filterRumbleShakePresets("impact").length).toBe(3);
    expect(filterRumbleShakePresets("sustained").length).toBe(2);
    expect(filterRumbleShakePresets("cinematic").length).toBe(3);

    for (const quickId of CAMERA_QUICK_PRESET_IDS) {
      expect(getRumbleShakePresetById(quickId)).toBeTruthy();
    }

    const preset = getRumbleShakePresetById("katana-whiplash");
    expect(preset).toBeTruthy();
    const waveform = buildShakeWaveformPoints(
      preset!.pattern,
      preset!.intensityPx,
      preset!.frequency,
    );
    const pairs = waveform.split(" ");
    expect(pairs.length).toBe(29);
    expect(pairs[0]).toMatch(/^0\.0,/);
  });

  it("computeFlashFramePhase alternates dark and light 24fps impact frames then clears", () => {
    expect(computeFlashFramePhase(10, 4, 42)).toEqual({
      active: true,
      frameIndex: 0,
      polarity: "dark",
    });
    expect(computeFlashFramePhase(50, 4, 42)).toEqual({
      active: true,
      frameIndex: 1,
      polarity: "light",
    });
    expect(computeFlashFramePhase(90, 4, 42)).toEqual({
      active: true,
      frameIndex: 2,
      polarity: "dark",
    });
    expect(computeFlashFramePhase(200, 4, 42)).toEqual({
      active: false,
      frameIndex: -1,
      polarity: "none",
    });
  });

  it("generateParticleBurst is deterministic, bounded, and steps cleanly until expiry", () => {
    const burstA = generateParticleBurst({
      kind: "sparks",
      count: 24,
      originX: 280,
      originY: 160,
      seed: 7,
    });
    const burstB = generateParticleBurst({
      kind: "sparks",
      count: 24,
      originX: 280,
      originY: 160,
      seed: 7,
    });
    expect(burstA.length).toBe(24);
    expect(burstA).toEqual(burstB);

    const clamped = generateParticleBurst({
      kind: "sakura",
      count: 999,
      originX: 100,
      originY: 100,
      seed: 2,
    });
    expect(clamped.length).toBe(44);

    let current = burstA;
    const moved = stepParticles(current, 0.016, 1);
    expect(moved.length).toBe(24);
    expect(moved[0]?.x).not.toBe(burstA[0]?.x);

    for (let i = 0; i < 60; i += 1) {
      current = stepParticles(current, 0.03, 1);
    }
    expect(current.length).toBe(0);

    const slowStep = stepParticles(burstA, 0.016, 0.25);
    expect((slowStep[0]?.age ?? 1)).toBeLessThan(moved[0]?.age ?? 0);

    const hugePool = [
      ...generateParticleBurst({
        kind: "stars",
        count: 44,
        originX: 100,
        originY: 100,
        seed: 1,
      }),
      ...generateParticleBurst({
        kind: "ink",
        count: 44,
        originX: 100,
        originY: 100,
        seed: 2,
      }),
    ];
    expect(stepParticles(hugePool, 0.016, 1).length).toBeLessThanOrEqual(
      MAX_ACTIVE_PARTICLES,
    );
  });

  it("FX combo presets and snippet builder reflect active configuration and shake preset", () => {
    expect(FX_COMBO_PRESETS.length).toBe(4);
    for (const preset of FX_COMBO_PRESETS) {
      expect(preset.shakeIntensity).toBeGreaterThan(0);
      expect(preset.burstCount).toBeGreaterThanOrEqual(12);
      expect(preset.onomatopoeia.length).toBeGreaterThan(0);
    }

    const snippet = buildFxSnippet({
      characterId: "kuro-signal",
      shakePattern: "whiplash",
      shakeIntensity: 16,
      shakeDurationMs: 340,
      shakePresetId: "katana-whiplash",
      hitstopMs: 75,
      flashMode: "impact-bw",
      flashFrames: 4,
      burstKind: "sparks",
      burstCount: 28,
      reducedMotion: false,
    });
    expect(snippet).toMatch(/shakeIntensity=\{16\}/);
    expect(snippet).toMatch(/hitstopMs=\{75\}/);
    expect(snippet).toMatch(/katana-whiplash/);
    expect(snippet).toMatch(/characterId="kuro-signal"/);

    const reducedSnippet = buildFxSnippet({
      characterId: "vesper-neon",
      shakePattern: "horizontal",
      shakeIntensity: 16,
      hitstopMs: 80,
      flashMode: "whiteout",
      flashFrames: 3,
      burstKind: "sakura",
      burstCount: 20,
      reducedMotion: true,
    });
    expect(reducedSnippet).toMatch(/shakeIntensity=\{0\}/);
    expect(reducedSnippet).toMatch(/hitstopMs=\{0\}/);
  });
});
