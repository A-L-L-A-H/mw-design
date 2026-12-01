import arsyTowerArt from "@moonwitness/assets/illustrations/empire/world-arsy-tower.webp";
import humanPenArt from "@moonwitness/assets/illustrations/empire/world-human-pen.webp";
import sidraTreeArt from "@moonwitness/assets/illustrations/empire/world-sidra-tree.webp";
import rocksoulGamepadArt from "@moonwitness/assets/illustrations/empire/world-rocksoul-gamepad.webp";
import crayonKidArt from "@moonwitness/assets/illustrations/empire/world-crayon-kid.webp";
import sinCanBookArt from "@moonwitness/assets/illustrations/empire/world-sin-can-book.webp";
import mythosHoodArt from "@moonwitness/assets/illustrations/empire/world-mythos-hood.webp";
import angelSilhouetteArt from "@moonwitness/assets/illustrations/empire/world-angel-silhouette.webp";
import moonArchiveArt from "@moonwitness/assets/illustrations/editorial-archive.webp";

export interface NineWorldDescriptor {
  readonly num: string;
  readonly id: string;
  readonly name: string;
  readonly accent:
    | "yellow"
    | "blue"
    | "gold"
    | "cyan"
    | "magenta"
    | "amber"
    | "sky"
    | "violet"
    | "white";
  readonly borderColor: string;
  readonly glowColor: string;
  readonly hasCrown?: boolean;
  readonly artKind:
    | "image"
    | "moon"
    | "arsy"
    | "human-pen"
    | "crayon"
    | "sin-can"
    | "mythos";
  readonly artSrc?: string;
  readonly lines: readonly [string, string, string];
  readonly summaryEn: string;
  readonly summaryId: string;
  readonly sectionId: string;
  readonly sectionLabel: string;
}

export const NINE_WORLDS: readonly NineWorldDescriptor[] = [
  {
    num: "01",
    id: "moonwitness",
    name: "MOONWITNESS",
    accent: "yellow",
    borderColor: "var(--mw-yellow)",
    glowColor: "color-mix(in srgb, var(--mw-yellow) 55%, transparent)",
    hasCrown: true,
    artKind: "moon",
    artSrc: moonArchiveArt,
    lines: ["Stories · Knowledge", "Archive · Evidence", "Witness · Timeline"],
    summaryEn:
      "The core chronicle and neo-manga visual system — uniting archive timelines, editorial proof, and iconic UI primitives.",
    summaryId:
      "Kronik inti dan sistem visual neo-manga — menyatukan linimasa arsip, bukti editorial, dan primitif UI ikonik.",
    sectionId: "visual-universe",
    sectionLabel: "Character Universe Studio",
  },
  {
    num: "02",
    id: "arsy",
    name: "ARSY",
    accent: "blue",
    borderColor: "var(--mw-cyan)",
    glowColor: "color-mix(in srgb, var(--mw-cyan) 58%, transparent)",
    artKind: "image",
    artSrc: arsyTowerArt,
    lines: ["Radio · Technology", "Infrastructure", "Broadcast · Signal"],
    summaryEn:
      "Signal broadcast tower, procedural PixelFX relays, live audio soundscapes, and real-time network telemetry.",
    summaryId:
      "Menara siaran sinyal, efek prosedural PixelFX, soundscape audio langsung, dan telemetri jaringan real-time.",
    sectionId: "fx-lab",
    sectionLabel: "PixelFX & Soundscape Lab",
  },
  {
    num: "03",
    id: "human-pen",
    name: "HUMAN-PEN",
    accent: "gold",
    borderColor: "var(--mw-warning)",
    glowColor: "color-mix(in srgb, var(--mw-warning) 58%, transparent)",
    artKind: "image",
    artSrc: humanPenArt,
    lines: ["Think · Write", "Create · Share", "Publish · Legacy"],
    summaryEn:
      "Story workbench and editorial drafting surfaces engineered for deep writing, typographic rhythm, and timeless publishing.",
    summaryId:
      "Meja kerja cerita dan ruang tulis editorial untuk merangkai gagasan, ritme tipografi, dan publikasi warisan.",
    sectionId: "workbench-proof",
    sectionLabel: "Story Workbench",
  },
  {
    num: "04",
    id: "sidra",
    name: "SIDRA",
    accent: "cyan",
    borderColor: "var(--mw-cyan)",
    glowColor: "color-mix(in srgb, var(--mw-cyan) 62%, transparent)",
    artKind: "image",
    artSrc: sidraTreeArt,
    lines: ["Connect · Explore", "Learn · Map", "Tree of Knowledge"],
    summaryEn:
      "Luminous Tree of Knowledge, multi-plane environment depth inspector, and structured cosmic navigation maps.",
    summaryId:
      "Pohon Pengetahuan bercahaya, inspektor kedalaman lingkungan berlapis, dan peta navigasi ilmu terstruktur.",
    sectionId: "scene-environment-inspector",
    sectionLabel: "Scene Depth Inspector",
  },
  {
    num: "05",
    id: "rocksoul-dx",
    name: "ROCKSOUL DX",
    accent: "magenta",
    borderColor: "var(--mw-magenta)",
    glowColor: "color-mix(in srgb, var(--mw-magenta) 68%, transparent)",
    hasCrown: true,
    artKind: "image",
    artSrc: rocksoulGamepadArt,
    lines: ["Play · Create", "Dream · Build", "The Living Universe"],
    summaryEn:
      "High-voltage shonen combat FX, camera rumble presets, hitstop impact frames, and overdrive interactive labs.",
    summaryId:
      "Efek aksi shonen bertegangan tinggi, getaran kamera, frame hentak, dan lab animasi overdrive interaktif.",
    sectionId: "anime-fx-lab",
    sectionLabel: "Anime FX Lab",
  },
  {
    num: "06",
    id: "crayon",
    name: "CRAYON",
    accent: "amber",
    borderColor: "var(--mw-yellow)",
    glowColor: "color-mix(in srgb, var(--mw-yellow) 58%, transparent)",
    artKind: "image",
    artSrc: crayonKidArt,
    lines: ["Imagine · Draw", "Inspire · Educate", "For All Generation"],
    summaryEn:
      "Expressive sprite rigs, cel-shaded stickers, playful cartoon pop skins, and joyful frame-by-frame playback.",
    summaryId:
      "Rig sprite ekspresif, stiker cel-shaded, skin pop ceria, dan pemutar animasi bingkai untuk semua generasi.",
    sectionId: "character-preview",
    sectionLabel: "Character Sprites",
  },
  {
    num: "07",
    id: "sin-can",
    name: "SIN CAN",
    accent: "sky",
    borderColor: "var(--mw-cyan)",
    glowColor: "color-mix(in srgb, var(--mw-cyan) 58%, transparent)",
    artKind: "image",
    artSrc: sinCanBookArt,
    lines: ["Canon Explorer", "Qur'an · Hadith", "Wisdom · Reference"],
    summaryEn:
      "Structured canon tokens, semantic contrast laws, and verifiable design-system foundation specifications.",
    summaryId:
      "Token kanon terstruktur, hukum kontras semantik, dan spesifikasi fondasi sistem desain yang terverifikasi.",
    sectionId: "foundations",
    sectionLabel: "Design Foundations",
  },
  {
    num: "08",
    id: "mythos",
    name: "MYTHOS",
    accent: "violet",
    borderColor: "var(--mw-violet)",
    glowColor: "color-mix(in srgb, var(--mw-violet) 60%, transparent)",
    artKind: "image",
    artSrc: mythosHoodArt,
    lines: ["Canon Explorer", "History · Legend", "Symbol · Meaning"],
    summaryEn:
      "Brand marks, crowns, graphic sigils, and distressed halftone zine materials forged for enduring lore systems.",
    summaryId:
      "Tanda merek, mahkota, sigil grafis, dan material halftone zine yang ditempa untuk sistem kisah abadi.",
    sectionId: "brand",
    sectionLabel: "Brand & Symbols",
  },
  {
    num: "09",
    id: "angel-with-shotgun",
    name: "ANGEL WITH SHOTGUN",
    accent: "white",
    borderColor: "var(--mw-moon)",
    glowColor: "color-mix(in srgb, var(--mw-moon) 52%, transparent)",
    artKind: "image",
    artSrc: angelSilhouetteArt,
    lines: ["Law · Justice", "Society · Protection", "When Darkness Rises"],
    summaryEn:
      "Tactical operational boards, strict access boundaries, and resilient governance workflows built for clarity.",
    summaryId:
      "Papan operasi taktis, batas akses ketat, dan alur tata kelola tangguh demi kejelasan di situasi krusial.",
    sectionId: "board-proof",
    sectionLabel: "Operations Board",
  },
];

export const LEFT_CHECKLIST = [
  { label: "KNOWLEDGE", sectionId: "foundations" },
  { label: "STORIES", sectionId: "editorial-proof" },
  { label: "CREATION", sectionId: "playground" },
  { label: "RESEARCH", sectionId: "asset-diagnostics" },
  { label: "PROJECTS", sectionId: "board-proof" },
  { label: "TOOLS", sectionId: "extended-controls" },
] as const;

export const RIGHT_CHECKLIST = [
  { label: "EXPLORE", sectionId: "visual-universe" },
  { label: "LEARN", sectionId: "foundations" },
  { label: "CREATE", sectionId: "playground" },
  { label: "SHARE", sectionId: "brand" },
  { label: "BUILD", sectionId: "fx-lab" },
] as const;

export const EMPIRE_PILLARS = [
  { id: "knowledge", label: "INFINITE KNOWLEDGE", color: "yellow" },
  { id: "wisdom", label: "TIMELESS WISDOM", color: "cyan" },
  { id: "humanity", label: "ONE HUMANITY", color: "gold" },
  { id: "multiverse", label: "MULTIVERSE CREATION", color: "magenta" },
  { id: "play", label: "PLAY & LEARN", color: "yellow" },
  { id: "open", label: "OPEN CREATION", color: "cyan" },
] as const;

export const EMPIRE_NAV_ITEMS = [
  { id: "home", label: "HOME", target: "top" },
  { id: "worlds", label: "NINE WORLDS", target: "empire-nine-worlds" },
  { id: "explore", label: "EXPLORE", target: "world-active" },
  { id: "community", label: "COMMUNITY", target: "community" },
  { id: "admin", label: "ADMIN", target: "admin" },
  { id: "docs", label: "DOCS", target: "foundations" },
] as const;

export type EmpireNavId = (typeof EMPIRE_NAV_ITEMS)[number]["id"];
export type EmpirePillarId = (typeof EMPIRE_PILLARS)[number]["id"];
