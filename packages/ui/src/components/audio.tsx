"use client";

import {
  createContext,
  useCallback,
  useContext,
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

const SoundContext = createContext<SoundContextValue>({
  enabled: false,
  setEnabled: () => {},
  toggle: () => {},
  play: () => {},
});

export function SoundProvider({
  defaultEnabled = false,
  children,
}: {
  defaultEnabled?: boolean;
  children: ReactNode;
}) {
  const [enabled, setEnabled] = useState(defaultEnabled);

  const play = useCallback(
    (cue: SfxCue) => {
      if (!enabled || typeof window === "undefined") return;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      try {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = cue === "alert" ? "sawtooth" : "triangle";
        osc.frequency.value =
          cue === "success" ? 660 : cue === "alert" ? 280 : 480;
        gain.gain.value = 0.05;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.12);
      } catch {
        // Ignore blocked audio context
      }
    },
    [enabled],
  );

  const toggle = useCallback(() => setEnabled((prev) => !prev), []);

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
