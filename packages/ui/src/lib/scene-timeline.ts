export type TimelineStatus = "idle" | "running" | "paused" | "completed";

export interface SceneTimelineTrack {
  id: string;
  startMs: number;
  durationMs: number;
  kind: string;
  triggers?: string[];
}

export interface SceneTimelineSnapshot {
  status: TimelineStatus;
  timeMs: number;
}

export interface SceneTimelineController {
  getState(): SceneTimelineSnapshot;
  seek(ms: number): void;
  advance(deltaMs: number): void;
  restart(): void;
  complete(): void;
  subscribe(listener: (snap: SceneTimelineSnapshot) => void): () => void;
  dispose(): void;
}

export function createSceneTimeline(config: {
  totalDurationMs: number;
  tracks: readonly SceneTimelineTrack[];
}): SceneTimelineController {
  const total = Math.max(1, config.totalDurationMs);
  let timeMs = 0;
  let status: TimelineStatus = "idle";
  const listeners = new Set<(snap: SceneTimelineSnapshot) => void>();

  function emit() {
    const snap: SceneTimelineSnapshot = { status, timeMs };
    for (const fn of listeners) fn(snap);
  }

  return {
    getState() {
      return { status, timeMs };
    },
    seek(ms: number) {
      timeMs = Math.max(0, Math.min(total, Math.round(ms)));
      status = timeMs >= total ? "completed" : timeMs > 0 ? "running" : "idle";
      emit();
    },
    advance(deltaMs: number) {
      timeMs = Math.max(0, Math.min(total, Math.round(timeMs + deltaMs)));
      status = timeMs >= total ? "completed" : "running";
      emit();
    },
    restart() {
      timeMs = 0;
      status = "running";
      emit();
    },
    complete() {
      timeMs = total;
      status = "completed";
      emit();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
      listeners.clear();
    },
  };
}
