export type SceneAmbienceId =
  | "moon-city-night"
  | "underground-hum"
  | "archive-quiet"
  | "street-rain";

export interface SceneSoundscapeOptions {
  maxVolume?: number;
  sources: Partial<Record<SceneAmbienceId, string>>;
}

export interface SceneSoundscapeController {
  activateUserGesture(): void;
  setMuted(muted: boolean): void;
  enterScene(id: SceneAmbienceId): void;
  stop(): void;
  dispose(): void;
  subscribe(listener: (snapshot: SceneSoundscapeSnapshot) => void): () => void;
}

export function createSceneSoundscapeController(
  options: SceneSoundscapeOptions,
): SceneSoundscapeController {
  let audio: HTMLAudioElement | null = null;
  let gestureActivated = false;
  let muted = true;
  let currentId: SceneAmbienceId | null = null;
  const maxVolume = Math.max(0, Math.min(1, options.maxVolume ?? 0.2));

  function stop() {
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    currentId = null;
  }

  function enterScene(id: SceneAmbienceId) {
    currentId = id;
    if (!gestureActivated || muted || typeof Audio === "undefined") return;
    const src = options.sources[id];
    if (!src) return;
    if (audio) {
      audio.pause();
    }
    audio = new Audio(src);
    audio.loop = true;
    audio.volume = maxVolume;
    audio.play().catch(() => {
      // Autoplay or decoding blocked cleanly
    });
  }

  return {
    activateUserGesture() {
      gestureActivated = true;
    },
    setMuted(nextMuted: boolean) {
      muted = nextMuted;
      if (muted) {
        if (audio) audio.pause();
      } else if (currentId && gestureActivated) {
        enterScene(currentId);
      }
    },
    enterScene,
    stop,
    dispose() {
      stop();
      audio = null;
    },
    subscribe(_listener) {
      return () => {};
    },
  };
}

export interface SceneSoundscapeSnapshot {
  currentId?: SceneAmbienceId | null;
  activeSceneId?: SceneAmbienceId | null;
  muted: boolean;
  playing?: boolean;
  gestureActivated?: boolean;
  volume?: number;
}
