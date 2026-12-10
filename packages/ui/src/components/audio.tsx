"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Button } from "./button.js";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";

export type SfxCue = "success" | "alert" | "signal" | "click";

export type SfxName = SfxCue;

interface SoundContextValue {
  enabled: boolean;
  setEnabled: (next: boolean) => void;
  toggle: () => void;
  play: (cue: SfxCue) => void;
}

const SOUND_STORAGE_KEY = "mw-ui-sound-enabled";
const SOUND_URLS: Record<SfxCue, string> = {
  success: "/sounds/ui-success.wav",
  alert: "/sounds/ui-alert.wav",
  signal: "/sounds/ui-signal.wav",
  click: "/sounds/ui-click.wav",
};

const SoundContext = createContext<SoundContextValue>({
  enabled: false,
  setEnabled: () => {},
  toggle: () => {},
  play: () => {},
});

// Singleton AudioContext
let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!sharedAudioContext) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (AudioCtx) {
      sharedAudioContext = new AudioCtx();
    }
  }
  return sharedAudioContext;
}

function playSoundWithAudioContext(
  ctx: AudioContext,
  cue: SfxCue,
  gainValue: number = 0.05
): void {
  try {
    // Use AudioBuffer if available, fallback to oscillator
    const soundUrl = SOUND_URLS[cue];
    if (soundUrl) {
      // Try to fetch and decode audio file
      fetch(soundUrl)
        .then((response) => response.arrayBuffer())
        .then((arrayBuffer) => ctx.decodeAudioData(arrayBuffer))
        .then((audioBuffer) => {
          const source = ctx.createBufferSource();
          source.buffer = audioBuffer;
          const gain = ctx.createGain();
          gain.gain.value = gainValue;
          source.connect(gain);
          gain.connect(ctx.destination);
          source.start();
        })
        .catch(() => {
          // Fallback to oscillator if file not found
          playOscillatorFallback(ctx, cue, gainValue);
        });
    } else {
      playOscillatorFallback(ctx, cue, gainValue);
    }
  } catch {
    // Ignore blocked audio context
  }
}

function playOscillatorFallback(
  ctx: AudioContext,
  cue: SfxCue,
  gainValue: number
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = cue === "alert" ? "sawtooth" : "triangle";
  osc.frequency.value =
    cue === "success"
      ? 660
      : cue === "alert"
      ? 280
      : cue === "signal"
      ? 480
      : 400;
  gain.gain.value = gainValue;
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.12);
}

export function SoundProvider({
  defaultEnabled = false,
  children,
}: {
  defaultEnabled?: boolean;
  children: ReactNode;
}) {
  // Hydrate from localStorage on mount
  const [enabled, setEnabledState] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = window.localStorage.getItem(SOUND_STORAGE_KEY);
        if (stored !== null) {
          return JSON.parse(stored);
        }
      } catch {
        // Ignore parse errors
      }
    }
    return defaultEnabled;
  });

  // Persist to localStorage whenever enabled changes
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(SOUND_STORAGE_KEY, JSON.stringify(enabled));
      } catch {
        // Ignore storage quota / private mode failures
      }
    }
  }, [enabled]);

  // Release the shared AudioContext when the provider unmounts.
  useEffect(() => {
    return () => {
      if (sharedAudioContext) {
        void sharedAudioContext.close().catch(() => {});
        sharedAudioContext = null;
      }
    };
  }, []);

  const play = useCallback(
    (cue: SfxCue) => {
      if (!enabled || typeof window === "undefined") return;
      const ctx = getAudioContext();
      if (!ctx) return;
      // Resume context if suspended (browser autoplay policy)
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      playSoundWithAudioContext(ctx, cue);
    },
    [enabled]
  );

  const setEnabled = useCallback((next: boolean) => {
    setEnabledState(next);
  }, []);

  const toggle = useCallback(() => setEnabledState((prev: boolean) => !prev), []);

  return (
    <SoundContext.Provider value={{ enabled, setEnabled, toggle, play }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSfx() {
  return useContext(SoundContext);
}

export function SoundToggle({ fx = "auto" }: { fx?: PixelFxProp } = {}) {
  const { enabled, toggle } = useSfx();
  const pfx = useComponentPixelFx({ kind: "audio", fx });
  return (
    <Button
      variant={enabled ? "magenta" : "outline"}
      size="sm"
      type="button"
      fx={fx}
      {...pfx.dataAttributes}
      aria-pressed={enabled}
      onClick={toggle}
    >
      {enabled ? "SFX On" : "SFX Muted"}
    </Button>
  );
}
