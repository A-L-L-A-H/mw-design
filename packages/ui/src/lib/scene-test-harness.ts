export interface SceneHarnessState {
  reducedMotion?: boolean;
  paused?: boolean;
  fixedTimeMs?: number;
}

export function getActiveSceneHarness(): SceneHarnessState | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as { __MW_SCENE_HARNESS__?: SceneHarnessState };
  return w.__MW_SCENE_HARNESS__;
}
