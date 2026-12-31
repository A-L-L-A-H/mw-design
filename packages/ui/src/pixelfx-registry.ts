export type EmpirePaletteId =
  | "default"
  | "empire-yellow"
  | "neon-magenta"
  | "cyber-cyan"
  | "gold-scripture"
  | "moon-silver"
  | "mythos-violet";

export interface EmpirePalettePreset {
  readonly id: EmpirePaletteId;
  readonly label: string;
  readonly swatch: string;
  readonly colors: readonly string[] | null;
}

export const EMPIRE_PIXELFX_PALETTES: readonly EmpirePalettePreset[] = [
  {
    id: "default",
    label: "Native FX",
    swatch: "#f8f7f2",
    colors: null,
  },
  {
    id: "empire-yellow",
    label: "Empire Yellow",
    swatch: "#ffe600",
    colors: ["#2b1e00", "#7c5600", "#d4a400", "#ffe600", "#fff48a", "#ffffff"],
  },
  {
    id: "neon-magenta",
    label: "RockSoul Magenta",
    swatch: "#ff148a",
    colors: ["#2b041c", "#7a0844", "#cc0f6f", "#ff148a", "#ff7cc0", "#ffffff"],
  },
  {
    id: "cyber-cyan",
    label: "Sidra Cyan",
    swatch: "#00e5ff",
    colors: ["#031b2b", "#065378", "#0098cc", "#00e5ff", "#8ef6ff", "#ffffff"],
  },
  {
    id: "gold-scripture",
    label: "Gold Scripture",
    swatch: "#f59e0b",
    colors: ["#291402", "#753b06", "#c87209", "#f59e0b", "#fde068", "#fff9db"],
  },
  {
    id: "moon-silver",
    label: "Lunar Silver",
    swatch: "#dbeafe",
    colors: ["#0d1326", "#2b3963", "#647db5", "#a8c5f2", "#e2eeff", "#ffffff"],
  },
  {
    id: "mythos-violet",
    label: "Mythos Violet",
    swatch: "#a855f7",
    colors: ["#1a0833", "#4c1485", "#7e22ce", "#a855f7", "#d8b4fe", "#ffffff"],
  },
];

export type PixelFxEffectId =
  | "shadow/eclipse"
  | "lightning/tesla-coil"
  | "holy/blessing"
  | "nature/healing-bloom"
  | "explosions/cartoon-pow"
  | "ui/confetti"
  | "arcane/magic-circle-cast"
  | "shadow/hex-sigil"
  | "holy/feather-burst"
  | "weather/shooting-stars"
  | "weather/cherry-blossoms"
  | "weather/aurora"
  | "weather/god-rays"
  | "weather/rain"
  | "weather/fireflies"
  | "holy/halo"
  | "holy/sunburst"
  | "lightning/spark-arc"
  | "lightning/zap-hit"
  | "scifi/hologram"
  | "scifi/glitch"
  | "melee/double-slash"
  | "impacts/impact-frame"
  | "ui/level-up"
  | "transitions/glitch-wipe"
  | "transitions/slash-wipe"
  | "transitions/burn-away"
  | "transitions/diamond-wipe";

export type PixelFxTransitionEffectId =
  | "transitions/glitch-wipe"
  | "transitions/slash-wipe"
  | "transitions/burn-away"
  | "transitions/diamond-wipe";

export type PixelFxInteractionPreset =
  | "click-spark"
  | "cta-pow"
  | "hover-aura"
  | "success-bloom"
  | "destructive-glitch"
  | "holy-blessing"
  | "level-up";

export interface PixelFxInteractionConfig {
  readonly id: PixelFxInteractionPreset;
  readonly label: string;
  readonly effectId: PixelFxEffectId;
  readonly paletteId: EmpirePaletteId;
  readonly speed: number;
  readonly lightK: number;
}

export const UI_INTERACTION_PIXELFX_PRESETS: Record<
  PixelFxInteractionPreset,
  PixelFxInteractionConfig
> = {
  "click-spark": {
    id: "click-spark",
    label: "Click Spark",
    effectId: "lightning/spark-arc",
    paletteId: "empire-yellow",
    speed: 1.8,
    lightK: 1.25,
  },
  "cta-pow": {
    id: "cta-pow",
    label: "CTA Pow",
    effectId: "explosions/cartoon-pow",
    paletteId: "neon-magenta",
    speed: 1.65,
    lightK: 1.25,
  },
  "hover-aura": {
    id: "hover-aura",
    label: "Hover Aura",
    effectId: "holy/halo",
    paletteId: "cyber-cyan",
    speed: 1.15,
    lightK: 1.15,
  },
  "success-bloom": {
    id: "success-bloom",
    label: "Success Bloom",
    effectId: "nature/healing-bloom",
    paletteId: "cyber-cyan",
    speed: 1.5,
    lightK: 1.2,
  },
  "destructive-glitch": {
    id: "destructive-glitch",
    label: "Destructive Glitch",
    effectId: "scifi/glitch",
    paletteId: "neon-magenta",
    speed: 1.75,
    lightK: 1.3,
  },
  "holy-blessing": {
    id: "holy-blessing",
    label: "Holy Blessing",
    effectId: "holy/blessing",
    paletteId: "gold-scripture",
    speed: 1.45,
    lightK: 1.25,
  },
  "level-up": {
    id: "level-up",
    label: "Level Up",
    effectId: "ui/level-up",
    paletteId: "empire-yellow",
    speed: 1.5,
    lightK: 1.2,
  },
};

export type SceneParticlePresetKey = "rain" | "dust" | "stars" | "sparks";
export type SceneParticleIntensityKey = "subtle" | "medium" | "intense";

export interface ResolvedSceneParticleFx {
  readonly preset: SceneParticlePresetKey;
  readonly effectId: PixelFxEffectId;
  readonly paletteId: EmpirePaletteId;
  readonly layer: "front" | "all";
  readonly speed: number;
  readonly lightK: number;
  readonly opacity: number;
  readonly seed: number;
}

const PARTICLE_INTENSITY_MULTIPLIER: Record<
  SceneParticleIntensityKey,
  { readonly speed: number; readonly opacity: number; readonly lightK: number }
> = {
  subtle: { speed: 0.72, opacity: 0.64, lightK: 1.05 },
  medium: { speed: 1.0, opacity: 0.88, lightK: 1.2 },
  intense: { speed: 1.4, opacity: 1.0, lightK: 1.38 },
};

export const SCENE_PARTICLE_PIXELFX_MAP: Record<
  SceneParticlePresetKey,
  {
    readonly effectId: PixelFxEffectId;
    readonly paletteId: EmpirePaletteId;
    readonly layer: "front" | "all";
    readonly seed: number;
  }
> = {
  rain: {
    effectId: "weather/rain",
    paletteId: "cyber-cyan",
    layer: "front",
    seed: 11,
  },
  dust: {
    effectId: "weather/fireflies",
    paletteId: "gold-scripture",
    layer: "front",
    seed: 17,
  },
  stars: {
    effectId: "weather/shooting-stars",
    paletteId: "empire-yellow",
    layer: "front",
    seed: 23,
  },
  sparks: {
    effectId: "lightning/spark-arc",
    paletteId: "neon-magenta",
    layer: "all",
    seed: 31,
  },
};

export function resolveSceneParticleFx(
  preset: SceneParticlePresetKey,
  intensity: SceneParticleIntensityKey = "medium",
): ResolvedSceneParticleFx {
  const base = SCENE_PARTICLE_PIXELFX_MAP[preset];
  const mult = PARTICLE_INTENSITY_MULTIPLIER[intensity];
  return {
    preset,
    effectId: base.effectId,
    paletteId: base.paletteId,
    layer: base.layer,
    speed: mult.speed,
    lightK: mult.lightK,
    opacity: mult.opacity,
    seed: base.seed,
  };
}

export type ComicTransitionVariantKey =
  | "ink-wipe"
  | "panel-reveal"
  | "cut-impact"
  | "soft";

export interface ResolvedSceneTransitionFx {
  readonly variant: ComicTransitionVariantKey;
  readonly effectId: PixelFxTransitionEffectId;
  readonly paletteId: EmpirePaletteId;
  readonly speed: number;
  readonly lightK: number;
}

export const SCENE_TRANSITION_PIXELFX_MAP: Record<
  ComicTransitionVariantKey,
  ResolvedSceneTransitionFx
> = {
  "ink-wipe": {
    variant: "ink-wipe",
    effectId: "transitions/glitch-wipe",
    paletteId: "cyber-cyan",
    speed: 3.4,
    lightK: 1.25,
  },
  "panel-reveal": {
    variant: "panel-reveal",
    effectId: "transitions/slash-wipe",
    paletteId: "neon-magenta",
    speed: 3.2,
    lightK: 1.25,
  },
  "cut-impact": {
    variant: "cut-impact",
    effectId: "transitions/burn-away",
    paletteId: "empire-yellow",
    speed: 3.5,
    lightK: 1.3,
  },
  soft: {
    variant: "soft",
    effectId: "transitions/diamond-wipe",
    paletteId: "moon-silver",
    speed: 2.8,
    lightK: 1.15,
  },
};

export function resolveSceneTransitionFx(
  variant: ComicTransitionVariantKey,
): ResolvedSceneTransitionFx {
  return SCENE_TRANSITION_PIXELFX_MAP[variant];
}

export function resolveInteractionFx(
  preset: PixelFxInteractionPreset,
): PixelFxInteractionConfig {
  return UI_INTERACTION_PIXELFX_PRESETS[preset];
}

export type ComponentFxKind =
  | "button"
  | "card"
  | "panel"
  | "alert"
  | "badge"
  | "section-ribbon"
  | "progress"
  | "spinner"
  | "switch"
  | "checkbox"
  | "tabs"
  | "dialog"
  | "riot-sticker"
  | "quest-card"
  | "metric-tile"
  | "empty-state"
  | "update-banner"
  | "stat-gauge"
  | "boss-health-bar"
  | "loot-reveal-card"
  | "combo-counter"
  | "achievement-toast"
  | "cartoon-rig"
  | "onomatopoeia"
  | "anime-cut-in"
  | "episode-title-card"
  | "accordion"
  | "artwork-frame"
  | "audio"
  | "avatar"
  | "brand-mark"
  | "breadcrumbs"
  | "character-badge"
  | "character-preview"
  | "character-stage"
  | "chart"
  | "comic-panel"
  | "comic-theater"
  | "command"
  | "confirm-dialog"
  | "copy-button"
  | "date-picker"
  | "dropdown-menu"
  | "effects"
  | "epistemic-branch-panel"
  | "error-state"
  | "field"
  | "filter-facet-bar"
  | "inbox-popover"
  | "input"
  | "kanban-board"
  | "label"
  | "layered-scene"
  | "link"
  | "log-console"
  | "mode-picker"
  | "number-input"
  | "page-header"
  | "pagination"
  | "paper-note"
  | "popover"
  | "radio-group"
  | "select-field"
  | "select"
  | "separator"
  | "sheet"
  | "skeleton" | "scroll-area"
  | "sketch-annotation"
  | "smart-button-box"
  | "speech-bubble"
  | "sprite-player"
  | "status-bar"
  | "table"
  | "tag-input"
  | "textarea"
  | "toast"
  | "toolbar"
  | "tooltip"
  | "appearance-menu"
  | "dna-icon"
  | "motion-timeline"
  | "status-pill"
  | "xv-primitives";

export type ComponentFxMode = "burst" | "hover" | "ambient";

export type PixelFxProp =
  | boolean
  | "auto"
  | PixelFxEffectId
  | PixelFxInteractionPreset;

export interface ResolvedComponentFx {
  readonly kind: ComponentFxKind;
  readonly effectId: PixelFxEffectId;
  readonly paletteId: EmpirePaletteId;
  readonly mode: ComponentFxMode;
  readonly speed: number;
  readonly lightK: number;
  readonly layer: "front" | "all";
  readonly seed: number;
}

function makeFx(
  kind: ComponentFxKind,
  effectId: PixelFxEffectId,
  paletteId: EmpirePaletteId,
  mode: ComponentFxMode,
  seed: number,
  speed = 1.25,
  lightK = 1.2,
  layer: "front" | "all" = "all",
): ResolvedComponentFx {
  return { kind, effectId, paletteId, mode, speed, lightK, layer, seed };
}

export const COMPONENT_PIXELFX_MAP: Record<ComponentFxKind, ResolvedComponentFx> = {
  button: makeFx("button", "lightning/spark-arc", "empire-yellow", "burst", 101, 1.85, 1.25, "all"),
  card: makeFx("card", "holy/halo", "cyber-cyan", "hover", 102, 1.05, 1.15, "all"),
  panel: makeFx("panel", "weather/aurora", "cyber-cyan", "hover", 103, 0.95, 1.12, "front"),
  alert: makeFx("alert", "scifi/hologram", "cyber-cyan", "hover", 104, 1.2, 1.18, "all"),
  badge: makeFx("badge", "lightning/spark-arc", "empire-yellow", "hover", 105, 1.35, 1.2, "all"),
  "section-ribbon": makeFx("section-ribbon", "weather/shooting-stars", "neon-magenta", "hover", 106, 1.1, 1.18, "front"),
  progress: makeFx("progress", "lightning/spark-arc", "cyber-cyan", "ambient", 107, 1.35, 1.2, "front"),
  spinner: makeFx("spinner", "arcane/magic-circle-cast", "neon-magenta", "ambient", 108, 1.5, 1.2, "all"),
  switch: makeFx("switch", "lightning/spark-arc", "neon-magenta", "burst", 109, 2.0, 1.25, "all"),
  checkbox: makeFx("checkbox", "nature/healing-bloom", "empire-yellow", "burst", 110, 2.0, 1.25, "all"),
  tabs: makeFx("tabs", "lightning/spark-arc", "cyber-cyan", "burst", 111, 1.9, 1.22, "all"),
  dialog: makeFx("dialog", "holy/sunburst", "neon-magenta", "burst", 112, 1.65, 1.22, "all"),
  "riot-sticker": makeFx("riot-sticker", "explosions/cartoon-pow", "empire-yellow", "hover", 113, 1.35, 1.24, "all"),
  "quest-card": makeFx("quest-card", "holy/blessing", "gold-scripture", "hover", 114, 1.15, 1.2, "all"),
  "metric-tile": makeFx("metric-tile", "scifi/hologram", "cyber-cyan", "hover", 115, 1.1, 1.16, "front"),
  "empty-state": makeFx("empty-state", "weather/fireflies", "moon-silver", "hover", 116, 0.9, 1.15, "front"),
  "update-banner": makeFx("update-banner", "weather/god-rays", "empire-yellow", "hover", 117, 1.1, 1.18, "front"),
  "stat-gauge": makeFx("stat-gauge", "lightning/spark-arc", "cyber-cyan", "hover", 118, 1.3, 1.2, "front"),
  "boss-health-bar": makeFx("boss-health-bar", "impacts/impact-frame", "neon-magenta", "hover", 119, 1.4, 1.28, "all"),
  "loot-reveal-card": makeFx("loot-reveal-card", "ui/level-up", "gold-scripture", "burst", 120, 1.45, 1.28, "all"),
  "combo-counter": makeFx("combo-counter", "explosions/cartoon-pow", "neon-magenta", "burst", 121, 1.75, 1.3, "all"),
  "achievement-toast": makeFx("achievement-toast", "ui/confetti", "empire-yellow", "hover", 122, 1.25, 1.22, "all"),
  "cartoon-rig": makeFx("cartoon-rig", "holy/halo", "empire-yellow", "hover", 123, 1.15, 1.18, "all"),
  onomatopoeia: makeFx("onomatopoeia", "explosions/cartoon-pow", "neon-magenta", "hover", 124, 1.45, 1.28, "all"),
  "anime-cut-in": makeFx("anime-cut-in", "melee/double-slash", "empire-yellow", "ambient", 125, 1.35, 1.25, "all"),
  "episode-title-card": makeFx("episode-title-card", "weather/god-rays", "gold-scripture", "hover", 126, 1.0, 1.18, "front"),
  accordion: makeFx("accordion", "lightning/spark-arc", "cyber-cyan", "burst", 127, 1.7, 1.18, "front"),
  "artwork-frame": makeFx("artwork-frame", "weather/god-rays", "gold-scripture", "hover", 128, 1.0, 1.16, "front"),
  audio: makeFx("audio", "lightning/tesla-coil", "cyber-cyan", "hover", 129, 1.3, 1.2, "front"),
  avatar: makeFx("avatar", "holy/halo", "empire-yellow", "hover", 130, 1.2, 1.18, "all"),
  "brand-mark": makeFx("brand-mark", "holy/sunburst", "empire-yellow", "hover", 131, 1.15, 1.2, "all"),
  breadcrumbs: makeFx("breadcrumbs", "weather/shooting-stars", "cyber-cyan", "hover", 132, 1.2, 1.15, "front"),
  "character-badge": makeFx("character-badge", "holy/halo", "neon-magenta", "hover", 133, 1.25, 1.2, "all"),
  "character-preview": makeFx("character-preview", "holy/blessing", "empire-yellow", "hover", 134, 1.15, 1.18, "all"),
  "character-stage": makeFx("character-stage", "weather/aurora", "neon-magenta", "hover", 135, 1.05, 1.18, "front"),
  chart: makeFx("chart", "scifi/hologram", "cyber-cyan", "hover", 136, 1.1, 1.16, "front"),
  "comic-panel": makeFx("comic-panel", "weather/aurora", "neon-magenta", "hover", 137, 1.0, 1.15, "front"),
  "comic-theater": makeFx("comic-theater", "weather/shooting-stars", "empire-yellow", "hover", 138, 1.05, 1.18, "front"),
  command: makeFx("command", "scifi/hologram", "cyber-cyan", "burst", 139, 1.5, 1.2, "front"),
  "confirm-dialog": makeFx("confirm-dialog", "holy/sunburst", "neon-magenta", "burst", 140, 1.6, 1.22, "all"),
  "copy-button": makeFx("copy-button", "nature/healing-bloom", "cyber-cyan", "burst", 141, 1.85, 1.24, "all"),
  "date-picker": makeFx("date-picker", "lightning/spark-arc", "cyber-cyan", "hover", 142, 1.3, 1.16, "front"),
  "dropdown-menu": makeFx("dropdown-menu", "scifi/hologram", "cyber-cyan", "burst", 143, 1.5, 1.18, "front"),
  effects: makeFx("effects", "explosions/cartoon-pow", "neon-magenta", "hover", 144, 1.35, 1.22, "all"),
  "epistemic-branch-panel": makeFx("epistemic-branch-panel", "arcane/magic-circle-cast", "cyber-cyan", "hover", 145, 1.1, 1.18, "front"),
  "error-state": makeFx("error-state", "scifi/glitch", "neon-magenta", "hover", 146, 1.45, 1.25, "all"),
  field: makeFx("field", "lightning/spark-arc", "cyber-cyan", "hover", 147, 1.25, 1.15, "front"),
  "filter-facet-bar": makeFx("filter-facet-bar", "lightning/spark-arc", "empire-yellow", "hover", 148, 1.3, 1.16, "front"),
  "inbox-popover": makeFx("inbox-popover", "ui/confetti", "neon-magenta", "burst", 149, 1.5, 1.2, "all"),
  input: makeFx("input", "lightning/spark-arc", "cyber-cyan", "hover", 150, 1.35, 1.16, "front"),
  "kanban-board": makeFx("kanban-board", "weather/aurora", "cyber-cyan", "hover", 151, 1.0, 1.15, "front"),
  label: makeFx("label", "lightning/spark-arc", "empire-yellow", "hover", 152, 1.2, 1.12, "front"),
  "layered-scene": makeFx("layered-scene", "weather/shooting-stars", "empire-yellow", "hover", 153, 1.0, 1.18, "front"),
  link: makeFx("link", "lightning/spark-arc", "cyber-cyan", "hover", 153, 1.15, 1.1, "front"),
  "log-console": makeFx("log-console", "scifi/hologram", "cyber-cyan", "hover", 154, 1.15, 1.16, "front"),
  "mode-picker": makeFx("mode-picker", "lightning/spark-arc", "neon-magenta", "burst", 155, 1.75, 1.2, "all"),
  "number-input": makeFx("number-input", "lightning/spark-arc", "empire-yellow", "burst", 156, 1.75, 1.18, "front"),
  "page-header": makeFx("page-header", "weather/god-rays", "empire-yellow", "hover", 157, 1.05, 1.18, "front"),
  pagination: makeFx("pagination", "lightning/spark-arc", "cyber-cyan", "burst", 158, 1.75, 1.18, "front"),
  "paper-note": makeFx("paper-note", "weather/fireflies", "empire-yellow", "hover", 159, 1.05, 1.15, "front"),
  popover: makeFx("popover", "holy/halo", "cyber-cyan", "burst", 160, 1.5, 1.18, "front"),
  "radio-group": makeFx("radio-group", "nature/healing-bloom", "neon-magenta", "burst", 161, 1.9, 1.22, "all"),
  "select-field": makeFx("select-field", "lightning/spark-arc", "cyber-cyan", "hover", 162, 1.3, 1.16, "front"),
  select: makeFx("select", "lightning/spark-arc", "cyber-cyan", "hover", 163, 1.3, 1.16, "front"),
  separator: makeFx("separator", "lightning/spark-arc", "neon-magenta", "hover", 164, 1.25, 1.15, "front"),
  sheet: makeFx("sheet", "holy/sunburst", "cyber-cyan", "burst", 165, 1.55, 1.2, "front"),
  skeleton: makeFx("skeleton", "weather/aurora", "moon-silver", "hover", 166, 1.1, 1.12, "front"),
  "scroll-area": makeFx("scroll-area", "weather/aurora", "moon-silver", "hover", 166, 1.05, 1.1, "front"),  "sketch-annotation": makeFx("sketch-annotation", "weather/fireflies", "empire-yellow", "hover", 167, 1.1, 1.16, "front"),
  "smart-button-box": makeFx("smart-button-box", "explosions/cartoon-pow", "empire-yellow", "hover", 168, 1.3, 1.22, "all"),
  "speech-bubble": makeFx("speech-bubble", "weather/fireflies", "neon-magenta", "hover", 169, 1.1, 1.16, "front"),
  "sprite-player": makeFx("sprite-player", "holy/halo", "cyber-cyan", "hover", 170, 1.2, 1.18, "all"),
  "status-bar": makeFx("status-bar", "scifi/hologram", "cyber-cyan", "hover", 171, 1.1, 1.15, "front"),
  table: makeFx("table", "scifi/hologram", "cyber-cyan", "hover", 172, 1.0, 1.14, "front"),
  "tag-input": makeFx("tag-input", "lightning/spark-arc", "neon-magenta", "burst", 173, 1.8, 1.2, "front"),
  textarea: makeFx("textarea", "weather/aurora", "cyber-cyan", "hover", 174, 1.1, 1.14, "front"),
  toast: makeFx("toast", "ui/confetti", "empire-yellow", "burst", 175, 1.5, 1.22, "all"),
  toolbar: makeFx("toolbar", "lightning/spark-arc", "cyber-cyan", "hover", 176, 1.2, 1.15, "front"),
  tooltip: makeFx("tooltip", "holy/halo", "empire-yellow", "burst", 177, 1.5, 1.18, "front"),
  "appearance-menu": makeFx("appearance-menu", "weather/aurora", "cyber-cyan", "hover", 178, 1.05, 1.18, "front"),
  "dna-icon": makeFx("dna-icon", "holy/halo", "neon-magenta", "hover", 179, 1.2, 1.18, "all"),
  "motion-timeline": makeFx("motion-timeline", "scifi/hologram", "cyber-cyan", "hover", 180, 1.1, 1.15, "front"),
  "status-pill": makeFx("status-pill", "lightning/spark-arc", "empire-yellow", "ambient", 181, 1.1, 1.15, "front"),
  "xv-primitives": makeFx("xv-primitives", "explosions/cartoon-pow", "neon-magenta", "hover", 182, 1.35, 1.22, "all"),
};

export function resolveComponentPixelFx(
  kind: ComponentFxKind,
  variant?: string,
): ResolvedComponentFx {
  const base = COMPONENT_PIXELFX_MAP[kind];
  if (!variant) return base;

  const v = variant.toLowerCase();

  if (kind === "button" || kind === "copy-button") {
    if (v === "destructive") {
      return { ...base, effectId: "scifi/glitch", paletteId: "neon-magenta" };
    }
    if (v === "magenta" || v === "primary" || v === "default") {
      return {
        ...base,
        effectId: kind === "copy-button" ? "nature/healing-bloom" : "explosions/cartoon-pow",
        paletteId: v === "magenta" ? "neon-magenta" : "empire-yellow",
      };
    }
    if (v === "outline" || v === "secondary") {
      return { ...base, effectId: "lightning/spark-arc", paletteId: "cyber-cyan" };
    }
    if (v === "tab") {
      return { ...base, effectId: "lightning/spark-arc", paletteId: "cyber-cyan" };
    }
    return { ...base, effectId: "lightning/spark-arc", paletteId: "empire-yellow" };
  }

  if (
    kind === "alert" ||
    kind === "badge" ||
    kind === "progress" ||
    kind === "update-banner" ||
    kind === "toast"
  ) {
    if (v === "destructive" || v === "error") {
      return { ...base, effectId: "scifi/glitch", paletteId: "neon-magenta" };
    }
    if (v === "success") {
      return { ...base, effectId: "nature/healing-bloom", paletteId: "cyber-cyan" };
    }
    if (v === "warning" || v === "yellow") {
      return { ...base, effectId: "holy/sunburst", paletteId: "empire-yellow" };
    }
    if (v === "magenta" || v === "primary") {
      return { ...base, effectId: "explosions/cartoon-pow", paletteId: "neon-magenta" };
    }
    if (v === "cyan" || v === "info") {
      return { ...base, effectId: "scifi/hologram", paletteId: "cyber-cyan" };
    }
  }

  if (
    kind === "section-ribbon" ||
    kind === "riot-sticker" ||
    kind === "metric-tile" ||
    kind === "paper-note" ||
    kind === "comic-panel"
  ) {
    if (v === "cyan") return { ...base, paletteId: "cyber-cyan" };
    if (v === "yellow") return { ...base, paletteId: "empire-yellow" };
    if (v === "magenta") return { ...base, paletteId: "neon-magenta" };
    if (v === "violet") return { ...base, paletteId: "mythos-violet" };
    if (v === "ink") return { ...base, effectId: "shadow/eclipse", paletteId: "neon-magenta" };
  }

  if (kind === "card" || kind === "panel") {
    if (v === "ink") return { ...base, effectId: "shadow/eclipse", paletteId: "neon-magenta" };
    if (v === "elevated" || v === "grunge") return { ...base, effectId: "holy/sunburst", paletteId: "empire-yellow" };
    if (v === "interactive") return { ...base, effectId: "lightning/spark-arc", paletteId: "cyber-cyan" };
  }

  if (kind === "quest-card") {
    if (v === "completed") return { ...base, effectId: "ui/confetti", paletteId: "empire-yellow" };
    if (v === "locked") return { ...base, effectId: "shadow/hex-sigil", paletteId: "mythos-violet" };
    return { ...base, effectId: "holy/blessing", paletteId: "cyber-cyan" };
  }

  if (kind === "loot-reveal-card") {
    if (v === "mythic") return { ...base, effectId: "holy/sunburst", paletteId: "neon-magenta" };
    if (v === "legendary") return { ...base, effectId: "ui/level-up", paletteId: "empire-yellow" };
    if (v === "epic") return { ...base, effectId: "shadow/hex-sigil", paletteId: "mythos-violet" };
    if (v === "rare") return { ...base, effectId: "arcane/magic-circle-cast", paletteId: "cyber-cyan" };
    return { ...base, effectId: "holy/halo", paletteId: "moon-silver" };
  }

  if (kind === "stat-gauge") {
    if (v === "hp") return { ...base, paletteId: "neon-magenta" };
    if (v === "mp") return { ...base, paletteId: "cyber-cyan" };
    if (v === "xp") return { ...base, paletteId: "empire-yellow" };
    if (v === "shield") return { ...base, paletteId: "mythos-violet" };
    if (v === "stamina") return { ...base, effectId: "nature/healing-bloom", paletteId: "cyber-cyan" };
  }

  if (kind === "onomatopoeia") {
    if (v === "electric") return { ...base, effectId: "lightning/tesla-coil", paletteId: "cyber-cyan" };
    if (v === "speed") return { ...base, effectId: "melee/double-slash", paletteId: "empire-yellow" };
    if (v === "comic") return { ...base, effectId: "impacts/impact-frame", paletteId: "neon-magenta" };
    return { ...base, effectId: "explosions/cartoon-pow", paletteId: "neon-magenta" };
  }

  if (kind === "cartoon-rig") {
    if (v === "sparkle") return { ...base, effectId: "ui/confetti", paletteId: "empire-yellow", mode: "ambient" };
    if (v === "shock") return { ...base, effectId: "lightning/zap-hit", paletteId: "cyber-cyan", mode: "ambient" };
    if (v === "anger") return { ...base, effectId: "explosions/cartoon-pow", paletteId: "neon-magenta", mode: "ambient" };
    if (v === "heart") return { ...base, effectId: "weather/cherry-blossoms", paletteId: "neon-magenta", mode: "ambient" };
  }

  return base;
}

/**
 * Resolves a universal `fx` prop (`false | true | "auto" | PixelFxInteractionPreset | PixelFxEffectId`)
 * into either `null` (disabled) or a concrete `ResolvedComponentFx`.
 */
export function resolveComponentFxProp(
  kind: ComponentFxKind,
  variant?: string,
  fx: PixelFxProp = "auto",
): ResolvedComponentFx | null {
  if (fx === false) return null;
  const base = resolveComponentPixelFx(kind, variant);
  if (fx === true || fx === "auto") return base;
  if (fx in UI_INTERACTION_PIXELFX_PRESETS) {
    const preset = UI_INTERACTION_PIXELFX_PRESETS[fx as PixelFxInteractionPreset];
    return {
      ...base,
      effectId: preset.effectId,
      paletteId: preset.paletteId,
      speed: preset.speed,
      lightK: preset.lightK,
    };
  }
  return {
    ...base,
    effectId: fx as PixelFxEffectId,
  };
}

export type ButtonFxMode = "living" | "reactive" | "burst";

export interface ResolvedButtonPixelFxLifecycle {
  readonly mode: ButtonFxMode;
  readonly ambient: ResolvedComponentFx;
  readonly hover: ResolvedComponentFx;
  readonly burst: ResolvedComponentFx;
  readonly loading: ResolvedComponentFx;
}

/**
 * Resolves the full 4-state patch-gg/pixelfx lifecycle (ambient idle, hover/focus charge,
 * pointer-origin click burst, and arcane loading rune) for any Button variant.
 */
export function resolveButtonPixelFxLifecycle(
  variant: string = "default",
  fx: PixelFxProp = "auto",
  mode: ButtonFxMode = "reactive",
): ResolvedButtonPixelFxLifecycle | null {
  const resolvedBurst = resolveComponentFxProp("button", variant, fx);
  if (!resolvedBurst) return null;

  const v = variant.toLowerCase();
  const accentPalette = resolvedBurst.paletteId;

  let ambientEffect: PixelFxEffectId = "weather/fireflies";
  let ambientSpeed = 1.05;
  let hoverEffect: PixelFxEffectId = "lightning/spark-arc";
  let hoverSpeed = 1.55;
  let loadingEffect: PixelFxEffectId = "arcane/magic-circle-cast";

  if (v === "magenta") {
    ambientEffect = "weather/aurora";
    ambientSpeed = 1.1;
    hoverEffect = "holy/sunburst";
    hoverSpeed = 1.4;
  } else if (v === "destructive") {
    ambientEffect = "scifi/glitch";
    ambientSpeed = 0.95;
    hoverEffect = "lightning/zap-hit";
    hoverSpeed = 1.55;
    loadingEffect = "scifi/glitch";
  } else if (v === "outline") {
    ambientEffect = "scifi/hologram";
    ambientSpeed = 1.0;
    hoverEffect = "lightning/tesla-coil";
    hoverSpeed = 1.45;
  } else if (v === "secondary") {
    ambientEffect = "weather/shooting-stars";
    ambientSpeed = 0.95;
    hoverEffect = "holy/halo";
    hoverSpeed = 1.35;
  } else if (v === "ghost" || v === "link") {
    ambientEffect = "weather/fireflies";
    ambientSpeed = 0.85;
    hoverEffect = "holy/halo";
    hoverSpeed = 1.25;
  }

  return {
    mode,
    ambient: {
      ...resolvedBurst,
      effectId: ambientEffect,
      paletteId: accentPalette,
      mode: "ambient",
      speed: ambientSpeed,
      lightK: 1.26,
      layer: "front",
      seed: 201,
    },
    hover: {
      ...resolvedBurst,
      effectId: hoverEffect,
      paletteId: accentPalette,
      mode: "hover",
      speed: hoverSpeed,
      lightK: 1.32,
      layer: "all",
      seed: 202,
    },
    burst: {
      ...resolvedBurst,
      mode: "burst",
      speed: Math.max(1.65, resolvedBurst.speed),
      lightK: 1.35,
      layer: "all",
      seed: 203,
    },
    loading: {
      ...resolvedBurst,
      effectId: loadingEffect,
      paletteId: accentPalette,
      mode: "ambient",
      speed: 1.45,
      lightK: 1.25,
      layer: "all",
      seed: 204,
    },
  };
}

export interface WorldPixelFxConfig {
  readonly worldId: string;
  readonly effectId: PixelFxEffectId;
  readonly label: string;
  readonly paletteId: EmpirePaletteId;
  readonly layer: "front" | "all";
  readonly speed: number;
  readonly seed: number;
}

export const WORLD_PIXELFX_MAP: Record<string, WorldPixelFxConfig> = {
  moonwitness: {
    worldId: "moonwitness",
    effectId: "shadow/eclipse",
    label: "shadow/eclipse",
    paletteId: "empire-yellow",
    layer: "all",
    speed: 1.15,
    seed: 1,
  },
  arsy: {
    worldId: "arsy",
    effectId: "lightning/tesla-coil",
    label: "lightning/tesla-coil",
    paletteId: "cyber-cyan",
    layer: "all",
    speed: 1.25,
    seed: 2,
  },
  "human-pen": {
    worldId: "human-pen",
    effectId: "holy/blessing",
    label: "holy/blessing",
    paletteId: "gold-scripture",
    layer: "all",
    speed: 1.1,
    seed: 3,
  },
  sidra: {
    worldId: "sidra",
    effectId: "nature/healing-bloom",
    label: "nature/healing-bloom",
    paletteId: "cyber-cyan",
    layer: "all",
    speed: 1.15,
    seed: 4,
  },
  "rocksoul-dx": {
    worldId: "rocksoul-dx",
    effectId: "explosions/cartoon-pow",
    label: "explosions/cartoon-pow",
    paletteId: "neon-magenta",
    layer: "all",
    speed: 1.2,
    seed: 5,
  },
  crayon: {
    worldId: "crayon",
    effectId: "ui/confetti",
    label: "ui/confetti",
    paletteId: "default",
    layer: "all",
    speed: 1.15,
    seed: 6,
  },
  "sin-can": {
    worldId: "sin-can",
    effectId: "arcane/magic-circle-cast",
    label: "arcane/magic-circle-cast",
    paletteId: "cyber-cyan",
    layer: "all",
    speed: 1.1,
    seed: 7,
  },
  mythos: {
    worldId: "mythos",
    effectId: "shadow/hex-sigil",
    label: "shadow/hex-sigil",
    paletteId: "mythos-violet",
    layer: "all",
    speed: 1.1,
    seed: 8,
  },
  "angel-with-shotgun": {
    worldId: "angel-with-shotgun",
    effectId: "holy/feather-burst",
    label: "holy/feather-burst",
    paletteId: "moon-silver",
    layer: "all",
    speed: 1.15,
    seed: 9,
  },
};

export interface StudioEffectItem {
  readonly id: PixelFxEffectId;
  readonly name: string;
  readonly category:
    | "weather"
    | "holy"
    | "lightning"
    | "explosions"
    | "arcane"
    | "shadow"
    | "nature"
    | "scifi"
    | "melee"
    | "impacts"
    | "ui"
    | "transitions";
  readonly recommendedPalette: EmpirePaletteId;
  readonly defaultLayer: "front" | "all";
  readonly blurb: string;
}

export const PIXELFX_STUDIO_CATALOG: readonly StudioEffectItem[] = [
  {
    id: "weather/shooting-stars",
    name: "Shooting Stars",
    category: "weather",
    recommendedPalette: "empire-yellow",
    defaultLayer: "front",
    blurb: "Hero sky meteor trails and SceneParticles 'stars' preset.",
  },
  {
    id: "weather/rain",
    name: "Cyber Rain",
    category: "weather",
    recommendedPalette: "cyber-cyan",
    defaultLayer: "front",
    blurb: "Procedural pixel rain streaks powering SceneParticles 'rain'.",
  },
  {
    id: "weather/fireflies",
    name: "Luminous Fireflies",
    category: "weather",
    recommendedPalette: "gold-scripture",
    defaultLayer: "front",
    blurb: "Drifting golden motes powering SceneParticles 'dust'.",
  },
  {
    id: "weather/cherry-blossoms",
    name: "Cherry Blossoms",
    category: "weather",
    recommendedPalette: "neon-magenta",
    defaultLayer: "front",
    blurb: "Drifting sakura petals layered across the lower sanctuary bridge.",
  },
  {
    id: "weather/aurora",
    name: "Aurora",
    category: "weather",
    recommendedPalette: "cyber-cyan",
    defaultLayer: "front",
    blurb: "Atmospheric cyber-celestial ribbons swaying in loop.",
  },
  {
    id: "weather/god-rays",
    name: "God Rays",
    category: "weather",
    recommendedPalette: "gold-scripture",
    defaultLayer: "front",
    blurb: "Diagonal golden shafts rising over illuminated manuscripts.",
  },
  {
    id: "shadow/eclipse",
    name: "Eclipse",
    category: "shadow",
    recommendedPalette: "empire-yellow",
    defaultLayer: "all",
    blurb: "Signature MoonWitness lunar corona & eclipse ring.",
  },
  {
    id: "lightning/tesla-coil",
    name: "Tesla Coil",
    category: "lightning",
    recommendedPalette: "cyber-cyan",
    defaultLayer: "all",
    blurb: "Signature Arsy broadcast tower electric arcs.",
  },
  {
    id: "lightning/spark-arc",
    name: "Spark Arc",
    category: "lightning",
    recommendedPalette: "empire-yellow",
    defaultLayer: "all",
    blurb: "Cracking neon voltage arcs powering raw Button click-spark & SceneParticles 'sparks'.",
  },
  {
    id: "holy/blessing",
    name: "Blessing",
    category: "holy",
    recommendedPalette: "gold-scripture",
    defaultLayer: "all",
    blurb: "Signature Human-Pen warm golden radiance burst.",
  },
  {
    id: "holy/feather-burst",
    name: "Feather Burst",
    category: "holy",
    recommendedPalette: "moon-silver",
    defaultLayer: "all",
    blurb: "Signature Angel With Shotgun monochrome winged plume burst.",
  },
  {
    id: "holy/sunburst",
    name: "Sunburst",
    category: "holy",
    recommendedPalette: "empire-yellow",
    defaultLayer: "all",
    blurb: "Explosive radiant flare for Empire headlines.",
  },
  {
    id: "nature/healing-bloom",
    name: "Healing Bloom",
    category: "nature",
    recommendedPalette: "cyber-cyan",
    defaultLayer: "all",
    blurb: "Signature Sidra Tree of Knowledge luminescent bloom.",
  },
  {
    id: "explosions/cartoon-pow",
    name: "Cartoon POW",
    category: "explosions",
    recommendedPalette: "neon-magenta",
    defaultLayer: "all",
    blurb: "Signature RockSoul DX comic impact burst & raw Button 'cta-pow'.",
  },
  {
    id: "ui/confetti",
    name: "Confetti",
    category: "ui",
    recommendedPalette: "default",
    defaultLayer: "all",
    blurb: "Signature Crayon joyful multi-color celebration burst.",
  },
  {
    id: "ui/level-up",
    name: "Level Up",
    category: "ui",
    recommendedPalette: "empire-yellow",
    defaultLayer: "all",
    blurb: "Arcade pixel toast flourish for interactive achievements.",
  },
  {
    id: "arcane/magic-circle-cast",
    name: "Magic Circle Cast",
    category: "arcane",
    recommendedPalette: "cyber-cyan",
    defaultLayer: "all",
    blurb: "Signature Sin Can geometric canon seal.",
  },
  {
    id: "shadow/hex-sigil",
    name: "Hex Sigil",
    category: "shadow",
    recommendedPalette: "mythos-violet",
    defaultLayer: "all",
    blurb: "Signature Mythos occult lore ring.",
  },
  {
    id: "scifi/hologram",
    name: "Hologram",
    category: "scifi",
    recommendedPalette: "cyber-cyan",
    defaultLayer: "all",
    blurb: "Scanline holographic projection matching the sanctuary globe.",
  },
  {
    id: "scifi/glitch",
    name: "Glitch",
    category: "scifi",
    recommendedPalette: "neon-magenta",
    defaultLayer: "all",
    blurb: "RGB chromatic distortion pulse for destructive alerts & CTAs.",
  },
  {
    id: "melee/double-slash",
    name: "Double Slash",
    category: "melee",
    recommendedPalette: "neon-magenta",
    defaultLayer: "all",
    blurb: "High-speed shonen dual blade smear.",
  },
  {
    id: "impacts/impact-frame",
    name: "Impact Frame",
    category: "impacts",
    recommendedPalette: "empire-yellow",
    defaultLayer: "all",
    blurb: "Stark anime sakuga black-and-white flash cut.",
  },
  {
    id: "transitions/glitch-wipe",
    name: "Glitch Wipe",
    category: "transitions",
    recommendedPalette: "cyber-cyan",
    defaultLayer: "all",
    blurb: "Full-screen torn obsidian/magenta/cyan portal & ink-wipe transition.",
  },
  {
    id: "transitions/slash-wipe",
    name: "Slash Wipe",
    category: "transitions",
    recommendedPalette: "neon-magenta",
    defaultLayer: "all",
    blurb: "Diagonal katana screen cut powering panel-reveal transitions.",
  },
  {
    id: "transitions/burn-away",
    name: "Burn Away",
    category: "transitions",
    recommendedPalette: "empire-yellow",
    defaultLayer: "all",
    blurb: "Ember dissolve powering cut-impact transitions.",
  },
  {
    id: "transitions/diamond-wipe",
    name: "Diamond Wipe",
    category: "transitions",
    recommendedPalette: "moon-silver",
    defaultLayer: "all",
    blurb: "Geometric iris wipe powering soft transitions.",
  },
];

export function resolveEmpirePalette(
  paletteId: EmpirePaletteId,
): readonly string[] | undefined {
  const found = EMPIRE_PIXELFX_PALETTES.find((entry) => entry.id === paletteId);
  return found?.colors ?? undefined;
}

export interface EmpireSearchWorld {
  readonly id: string;
  readonly num: string;
  readonly name: string;
  readonly summary: string;
  readonly sectionId: string;
  readonly sectionLabel: string;
  readonly lines: readonly string[];
}

export interface EmpireSearchSection {
  readonly id: string;
  readonly label: string;
  readonly description: string;
}

export interface EmpireSearchHit {
  readonly kind: "world" | "docs";
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly targetSectionId: string;
  readonly worldId?: string;
}

export function searchEmpireRegistry(
  query: string,
  worlds: readonly EmpireSearchWorld[],
  sections: readonly EmpireSearchSection[],
  maxResults = 8,
): EmpireSearchHit[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];

  const hits: EmpireSearchHit[] = [];

  for (const world of worlds) {
    const haystack = [
      world.num,
      world.name,
      world.summary,
      world.sectionLabel,
      ...world.lines,
    ]
      .join(" ")
      .toLowerCase();
    if (haystack.includes(normalized)) {
      hits.push({
        kind: "world",
        id: `world:${world.id}`,
        title: `${world.num} ${world.name}`,
        subtitle: world.sectionLabel,
        targetSectionId: world.sectionId,
        worldId: world.id,
      });
    }
  }

  for (const section of sections) {
    const haystack = `${section.id} ${section.label} ${section.description}`.toLowerCase();
    if (haystack.includes(normalized)) {
      hits.push({
        kind: "docs",
        id: `docs:${section.id}`,
        title: section.label,
        subtitle: "DOCS · UI Catalog",
        targetSectionId: section.id,
      });
    }
  }

  return hits.slice(0, maxResults);
}

export function buildPixelFxSnippet(
  effectId: PixelFxEffectId,
  paletteId: EmpirePaletteId,
  seed: number,
  flip: boolean,
): string {
  const palette = resolveEmpirePalette(paletteId);
  const importPath = `pixelfx/fx/${effectId}`;
  const optionLines = [
    `  x: Math.round(frame.w / 2),`,
    `  y: Math.round(frame.h / 2),`,
    `  seed: ${seed},`,
    ...(flip ? [`  flip: true,`] : []),
    ...(palette ? [`  palette: ${JSON.stringify(palette)},`] : []),
  ];

  return [
    `import { createFrame, clearFrame, createFx, composite } from "pixelfx";`,
    `import * as effect from "${importPath}";`,
    ``,
    `const frame = createFrame(160, 120);`,
    `const fx = createFx(effect, {`,
    ...optionLines,
    `});`,
    ``,
    `fx.update(dt);`,
    `fx.draw(clearFrame(frame));`,
    `composite(frame, imageData.data, null);`,
  ].join("\n");
}
