export type CharacterElement =
  | "solar"
  | "volt"
  | "cryo"
  | "pyro"
  | "void"
  | "ink"
  | "wind";

export type CharacterRarity = "rare" | "epic" | "legendary" | "mythic";

export type CharacterFactionId =
  | "signal-riot"
  | "moonwitness-xii"
  | "rocksoul-echo"
  | "archive-watch"
  | "cyber-strays"
  | "void-syndicate";

export interface CharacterFaction {
  readonly id: CharacterFactionId;
  readonly label: string;
  readonly motto: string;
  readonly accent: string;
}

export interface CharacterStats {
  readonly hp: number;
  readonly atk: number;
  readonly def: number;
  readonly spd: number;
}

export interface CharacterUltimate {
  readonly name: string;
  readonly jpCallout: string;
  readonly quote: string;
}

export interface CharacterPalette {
  readonly primary: string;
  readonly secondary: string;
  readonly accent: string;
  readonly hair: string;
  readonly skin: string;
}

export interface CharacterProfile {
  readonly id: string;
  readonly codename: string;
  readonly name: string;
  readonly title: string;
  readonly faction: CharacterFactionId;
  readonly group: "signal-riot" | "moonwitness-xii" | "extended-lore";
  readonly archetype: string;
  readonly element: CharacterElement;
  readonly rarity: CharacterRarity;
  readonly isBoss?: boolean;
  readonly voicePitch: number;
  readonly stats: CharacterStats;
  readonly ultimate: CharacterUltimate;
  readonly palette: CharacterPalette;
}

export const CHARACTER_FACTIONS: readonly CharacterFaction[] = [
  { id: "signal-riot", label: "Signal Riot", motto: "Same moon. Different people.", accent: "#e11d74" },
  { id: "moonwitness-xii", label: "MoonWitness XII", motto: "Twelve bands on one frequency.", accent: "#f5d000" },
  { id: "rocksoul-echo", label: "RockSoul Echo", motto: "Hold resolve, strike mercy.", accent: "#15803d" },
  { id: "archive-watch", label: "Archive Watch", motto: "Never invent what is missing.", accent: "#0891b2" },
  { id: "cyber-strays", label: "Cyber Strays", motto: "Zero drift across every frame.", accent: "#6d28d9" },
  { id: "void-syndicate", label: "Eclipse Bosses", motto: "Static swallows the unverified.", accent: "#be123c" },
];

export const CHARACTER_REGISTRY: readonly CharacterProfile[] = [
  {
    id: "kuro-signal",
    codename: "SR-01",
    name: "Kuro",
    title: "Ink Striker",
    faction: "signal-riot",
    group: "signal-riot",
    archetype: "Courier",
    element: "ink",
    rarity: "mythic",
    voicePitch: 1.08,
    stats: { hp: 240, atk: 96, def: 64, spd: 98 },
    ultimate: { name: "Signal Overdrive", jpCallout: "シグナル・オーバードライブ!!", quote: "When the moon rises, we share a message." },
    palette: { primary: "#181b24", secondary: "#e11d74", accent: "#f5d000", hair: "#121319", skin: "#f4d8c0" },
  },
  {
    id: "vesper-ink",
    codename: "AW-02",
    name: "Vesper",
    title: "Zine Archivist",
    faction: "archive-watch",
    group: "signal-riot",
    archetype: "Tactician",
    element: "cryo",
    rarity: "legendary",
    voicePitch: 0.96,
    stats: { hp: 220, atk: 84, def: 82, spd: 86 },
    ultimate: { name: "Ledger Seal", jpCallout: "アーカイブ・シール!!", quote: "Mark the gap clearly so every witness sees truth." },
    palette: { primary: "#272b3a", secondary: "#22d3ee", accent: "#f5d000", hair: "#cfd4e2", skin: "#f2d6c2" },
  },
  {
    id: "akira-pulse",
    codename: "CS-03",
    name: "Akira Pulse",
    title: "Volt Breaker",
    faction: "cyber-strays",
    group: "moonwitness-xii",
    archetype: "Vanguard",
    element: "volt",
    rarity: "legendary",
    voicePitch: 1.12,
    stats: { hp: 235, atk: 94, def: 68, spd: 95 },
    ultimate: { name: "Arc Flash Slash", jpCallout: "ボルト・アーク!!", quote: "Twelve frames is all it takes to cross the alley." },
    palette: { primary: "#0f172a", secondary: "#38bdf8", accent: "#facc15", hair: "#1d4ed8", skin: "#f5dac6" },
  },
  {
    id: "nova-x",
    codename: "MW-04",
    name: "Nova-X",
    title: "Solar Beacon",
    faction: "moonwitness-xii",
    group: "moonwitness-xii",
    archetype: "Artillery",
    element: "solar",
    rarity: "mythic",
    voicePitch: 1.04,
    stats: { hp: 215, atk: 102, def: 58, spd: 89 },
    ultimate: { name: "Zenith Flare", jpCallout: "ゼニス・フレア!!", quote: "Aim straight at the horizon line." },
    palette: { primary: "#1e1b4b", secondary: "#f59e0b", accent: "#fde047", hair: "#f59e0b", skin: "#ebd0b8" },
  },
  {
    id: "lord-null",
    codename: "VS-00",
    name: "Lord Null",
    title: "Architect of Static",
    faction: "void-syndicate",
    group: "extended-lore",
    archetype: "Raid Boss",
    element: "void",
    rarity: "mythic",
    isBoss: true,
    voicePitch: 0.72,
    stats: { hp: 380, atk: 112, def: 96, spd: 78 },
    ultimate: { name: "Silent Erasure", jpCallout: "ヌル・イレイス!!", quote: "Unverified claims dissolve into white noise." },
    palette: { primary: "#0c0a14", secondary: "#be123c", accent: "#a855f7", hair: "#f8fafc", skin: "#d6d3d1" },
  },
  {
    id: "rocksoul-witness",
    codename: "RS-01",
    name: "RockSoul Witness",
    title: "Dual-Form Resonator",
    faction: "rocksoul-echo",
    group: "moonwitness-xii",
    archetype: "Brawler",
    element: "wind",
    rarity: "mythic",
    voicePitch: 0.88,
    stats: { hp: 290, atk: 98, def: 88, spd: 84 },
    ultimate: { name: "Black Resolve · Green Mercy", jpCallout: "レゾナンス・オーバードライブ!!", quote: "Strike hard enough to protect, never to erase." },
    palette: { primary: "#111827", secondary: "#22c55e", accent: "#f5d000", hair: "#166534", skin: "#e7c6ab" },
  },
  {
    id: "the-shadow",
    codename: "EL-01",
    name: "The Shadow",
    title: "Boundary Watcher",
    faction: "void-syndicate",
    group: "extended-lore",
    archetype: "Assassin",
    element: "void",
    rarity: "legendary",
    isBoss: true,
    voicePitch: 0.76,
    stats: { hp: 260, atk: 105, def: 72, spd: 99 },
    ultimate: { name: "Eclipse Corridor", jpCallout: "シャドウ・コリドー!!", quote: "Every streetlight casts two witnesses." },
    palette: { primary: "#09090b", secondary: "#6d28d9", accent: "#e11d74", hair: "#18181b", skin: "#d4d4d8" },
  },
  {
    id: "walter-white",
    codename: "SR-08",
    name: "Walter Sweeper",
    title: "Label Sweeper",
    faction: "signal-riot",
    group: "signal-riot",
    archetype: "Support",
    element: "ink",
    rarity: "epic",
    voicePitch: 0.84,
    stats: { hp: 250, atk: 74, def: 90, spd: 70 },
    ultimate: { name: "Clean Sweep", jpCallout: "クリーンスウィープ!!", quote: "Keep the workbench clean and the signal stays pure." },
    palette: { primary: "#1f2937", secondary: "#f5d000", accent: "#e11d74", hair: "#e5e7eb", skin: "#f0d3bc" },
  },
  {
    id: "isrockfeel",
    codename: "RS-02",
    name: "IsRockFeel",
    title: "Riff Mentor",
    faction: "rocksoul-echo",
    group: "moonwitness-xii",
    archetype: "Bard",
    element: "pyro",
    rarity: "legendary",
    voicePitch: 0.9,
    stats: { hp: 245, atk: 92, def: 74, spd: 87 },
    ultimate: { name: "Power Chord Breaker", jpCallout: "パワーコード!!", quote: "Feel the downbeat before you swing." },
    palette: { primary: "#1c1917", secondary: "#ef4444", accent: "#f59e0b", hair: "#7f1d1d", skin: "#eac7ab" },
  },
  {
    id: "fourlah",
    codename: "RS-03",
    name: "Fourlah",
    title: "Relay Runner",
    faction: "rocksoul-echo",
    group: "moonwitness-xii",
    archetype: "Scout",
    element: "wind",
    rarity: "epic",
    voicePitch: 1.15,
    stats: { hp: 205, atk: 86, def: 62, spd: 100 },
    ultimate: { name: "Four-Beat Relay", jpCallout: "フォービート・リレー!!", quote: "Pass the baton before the static catches up." },
    palette: { primary: "#0f766e", secondary: "#2dd4bf", accent: "#fde047", hair: "#134e4a", skin: "#f3d5be" },
  },
  {
    id: "baby-doll",
    codename: "EL-02",
    name: "Baby Doll",
    title: "Porcelain Echo",
    faction: "void-syndicate",
    group: "extended-lore",
    archetype: "Controller",
    element: "cryo",
    rarity: "epic",
    voicePitch: 1.24,
    stats: { hp: 210, atk: 88, def: 66, spd: 82 },
    ultimate: { name: "Clockwork Encore", jpCallout: "アンコール・ステップ!!", quote: "Still frames remember every promise." },
    palette: { primary: "#3b0764", secondary: "#f472b6", accent: "#e0f2fe", hair: "#fbcfe8", skin: "#fde8dc" },
  },
  {
    id: "blue-witch",
    codename: "EL-03",
    name: "Blue Witch",
    title: "Indigo Oracle",
    faction: "archive-watch",
    group: "extended-lore",
    archetype: "Caster",
    element: "cryo",
    rarity: "legendary",
    voicePitch: 0.98,
    stats: { hp: 200, atk: 97, def: 65, spd: 84 },
    ultimate: { name: "Cobalt Grimoire", jpCallout: "コバルト・ノヴァ!!", quote: "Moonlight reveals ink invisible by noon." },
    palette: { primary: "#1e3a8a", secondary: "#38bdf8", accent: "#facc15", hair: "#2563eb", skin: "#f3d8c7" },
  },
  {
    id: "dj-david",
    codename: "EL-04",
    name: "DJ David",
    title: "Frequency Mixer",
    faction: "cyber-strays",
    group: "extended-lore",
    archetype: "Buffer",
    element: "volt",
    rarity: "epic",
    voicePitch: 0.94,
    stats: { hp: 225, atk: 80, def: 75, spd: 91 },
    ultimate: { name: "Drop the Tempo", jpCallout: "ドロップ・ザ・ビート!!", quote: "Lock the BPM and the whole squad moves as one." },
    palette: { primary: "#18181b", secondary: "#a855f7", accent: "#22d3ee", hair: "#111827", skin: "#d9a982" },
  },
  {
    id: "dogs-from-universe",
    codename: "EL-05",
    name: "Cosmic Hounds",
    title: "Orbital Pack",
    faction: "cyber-strays",
    group: "extended-lore",
    archetype: "Beast",
    element: "solar",
    rarity: "rare",
    voicePitch: 1.05,
    stats: { hp: 230, atk: 89, def: 70, spd: 94 },
    ultimate: { name: "Starlight Pack Rush", jpCallout: "コスミック・ラッシュ!!", quote: "Loyal to the trail across every orbit." },
    palette: { primary: "#312e81", secondary: "#f59e0b", accent: "#38bdf8", hair: "#f59e0b", skin: "#e5c3a6" },
  },
  {
    id: "electric-forest",
    codename: "EL-06",
    name: "Electric Forest",
    title: "Canopy Warden",
    faction: "rocksoul-echo",
    group: "extended-lore",
    archetype: "Guardian",
    element: "volt",
    rarity: "legendary",
    voicePitch: 0.82,
    stats: { hp: 310, atk: 82, def: 98, spd: 68 },
    ultimate: { name: "Root-Grid Surge", jpCallout: "エレクトリック・キャノピー!!", quote: "Every wire runs back to living ground." },
    palette: { primary: "#064e3b", secondary: "#10b981", accent: "#fde047", hair: "#047857", skin: "#d4b499" },
  },
  {
    id: "indestructible",
    codename: "EL-07",
    name: "Indestructible",
    title: "Iron Bastion",
    faction: "moonwitness-xii",
    group: "extended-lore",
    archetype: "Tank",
    element: "pyro",
    rarity: "legendary",
    isBoss: true,
    voicePitch: 0.78,
    stats: { hp: 340, atk: 88, def: 104, spd: 62 },
    ultimate: { name: "Unbroken Frame", jpCallout: "アンブロークン!!", quote: "Hold the line until the final proof lands." },
    palette: { primary: "#292524", secondary: "#f97316", accent: "#facc15", hair: "#44403c", skin: "#d8b192" },
  },
  {
    id: "the-listener",
    codename: "EL-08",
    name: "The Listener",
    title: "Quiet Receiver",
    faction: "archive-watch",
    group: "extended-lore",
    archetype: "Analyst",
    element: "wind",
    rarity: "epic",
    voicePitch: 0.92,
    stats: { hp: 215, atk: 76, def: 80, spd: 88 },
    ultimate: { name: "Clear Channel", jpCallout: "クリア・チャンネル!!", quote: "Hear what was actually said before speaking." },
    palette: { primary: "#1e293b", secondary: "#64748b", accent: "#22d3ee", hair: "#94a3b8", skin: "#eed0bc" },
  },
  {
    id: "crew-01",
    codename: "MC-01",
    name: "Crew-01",
    title: "Moon City Pilot",
    faction: "signal-riot",
    group: "signal-riot",
    archetype: "Operator",
    element: "ink",
    rarity: "rare",
    voicePitch: 1.0,
    stats: { hp: 210, atk: 75, def: 75, spd: 80 },
    ultimate: { name: "Rooftop Check", jpCallout: "チェック・クリア!!", quote: "Anonymous hands keep the city running." },
    palette: { primary: "#1e212b", secondary: "#e11d74", accent: "#f3efe4", hair: "#121319", skin: "#e8c8b0" },
  },
  {
    id: "sora-halftone",
    codename: "MW-05",
    name: "Sora Halftone",
    title: "Print Press Ace",
    faction: "moonwitness-xii",
    group: "moonwitness-xii",
    archetype: "Striker",
    element: "wind",
    rarity: "rare",
    voicePitch: 1.14,
    stats: { hp: 205, atk: 84, def: 64, spd: 93 },
    ultimate: { name: "Dot-Screen Gale", jpCallout: "ハーフトーン・ゲイル!!", quote: "Fresh ink dries faster in the wind." },
    palette: { primary: "#0c4a6e", secondary: "#38bdf8", accent: "#f43f5e", hair: "#0284c7", skin: "#f6dcc8" },
  },
  {
    id: "ren-katana",
    codename: "MW-06",
    name: "Ren Kurosaki",
    title: "Zero-Drift Blade",
    faction: "moonwitness-xii",
    group: "moonwitness-xii",
    archetype: "Duelist",
    element: "ink",
    rarity: "legendary",
    voicePitch: 0.91,
    stats: { hp: 230, atk: 101, def: 68, spd: 96 },
    ultimate: { name: "Single-Stroke Cut", jpCallout: "一閃・ゼロドリフト!!", quote: "One clean diff beats ten hasty patches." },
    palette: { primary: "#111318", secondary: "#f43f5e", accent: "#ffffff", hair: "#1f2937", skin: "#f2d6c0" },
  },
  {
    id: "hana-spark",
    codename: "CS-04",
    name: "Hana Spark",
    title: "Solder Engineer",
    faction: "cyber-strays",
    group: "moonwitness-xii",
    archetype: "Mechanic",
    element: "pyro",
    rarity: "epic",
    voicePitch: 1.18,
    stats: { hp: 220, atk: 87, def: 76, spd: 83 },
    ultimate: { name: "Overclock Turret", jpCallout: "オーバークロック!!", quote: "If it hums at 60Hz, push it to 120." },
    palette: { primary: "#7c2d12", secondary: "#fb923c", accent: "#fde047", hair: "#ea580c", skin: "#f5d7c1" },
  },
  {
    id: "mira-prism",
    codename: "AW-03",
    name: "Mira Prism",
    title: "Chromatic Scribe",
    faction: "archive-watch",
    group: "moonwitness-xii",
    archetype: "Support",
    element: "solar",
    rarity: "epic",
    voicePitch: 1.09,
    stats: { hp: 210, atk: 78, def: 79, spd: 85 },
    ultimate: { name: "RGB Split", jpCallout: "プリズム・スプリット!!", quote: "Every color token earns its contrast ratio." },
    palette: { primary: "#4c1d95", secondary: "#e879f9", accent: "#22d3ee", hair: "#c084fc", skin: "#f4dac8" },
  },
  {
    id: "kai-tremor",
    codename: "RS-04",
    name: "Kai Tremor",
    title: "Bassline Breaker",
    faction: "rocksoul-echo",
    group: "moonwitness-xii",
    archetype: "Bruiser",
    element: "pyro",
    rarity: "rare",
    voicePitch: 0.85,
    stats: { hp: 280, atk: 91, def: 84, spd: 72 },
    ultimate: { name: "Seismic Drop", jpCallout: "サイズミック・ドロップ!!", quote: "Shake the stage, keep the focus ring steady." },
    palette: { primary: "#27272a", secondary: "#f59e0b", accent: "#ef4444", hair: "#18181b", skin: "#dca986" },
  },
  {
    id: "yumi-clip",
    codename: "SR-05",
    name: "Yumi Keyframe",
    title: "Sakuga Director",
    faction: "signal-riot",
    group: "moonwitness-xii",
    archetype: "Director",
    element: "wind",
    rarity: "legendary",
    voicePitch: 1.11,
    stats: { hp: 215, atk: 88, def: 70, spd: 97 },
    ultimate: { name: "On-Twos Smear", jpCallout: "サクラ・スメア!!", quote: "Twelve drawn frames beat sixty empty ones." },
    palette: { primary: "#831843", secondary: "#f472b6", accent: "#fde047", hair: "#be185d", skin: "#f7ddc9" },
  },
  {
    id: "zen-merkle",
    codename: "AW-04",
    name: "Zen Merkle",
    title: "Proof Custodian",
    faction: "archive-watch",
    group: "moonwitness-xii",
    archetype: "Warden",
    element: "cryo",
    rarity: "epic",
    voicePitch: 0.87,
    stats: { hp: 265, atk: 79, def: 95, spd: 74 },
    ultimate: { name: "Hash Seal", jpCallout: "マークル・シール!!", quote: "Signed digests never drift in transit." },
    palette: { primary: "#164e63", secondary: "#06b6d4", accent: "#f8fafc", hair: "#e2e8f0", skin: "#e9c9b1" },
  },
  {
    id: "jax-pixel",
    codename: "CS-05",
    name: "Jax Pixel",
    title: "Arcade Tactician",
    faction: "cyber-strays",
    group: "signal-riot",
    archetype: "Ranger",
    element: "volt",
    rarity: "rare",
    voicePitch: 1.06,
    stats: { hp: 205, atk: 86, def: 63, spd: 92 },
    ultimate: { name: "Combo Counter x99", jpCallout: "コンボ・フィニッシュ!!", quote: "Hitstop turns a tap into a punch." },
    palette: { primary: "#1e1b4b", secondary: "#818cf8", accent: "#34d399", hair: "#4f46e5", skin: "#eecdb5" },
  },
  {
    id: "tara-xerox",
    codename: "SR-06",
    name: "Tara Xerox",
    title: "Zine Printer",
    faction: "signal-riot",
    group: "signal-riot",
    archetype: "Artisan",
    element: "ink",
    rarity: "rare",
    voicePitch: 1.02,
    stats: { hp: 225, atk: 81, def: 77, spd: 81 },
    ultimate: { name: "Riso Overprint", jpCallout: "リソ・オーバープリント!!", quote: "Raw paper grain tells the truth." },
    palette: { primary: "#18181b", secondary: "#f5d000", accent: "#e11d74", hair: "#27272a", skin: "#e2ba9b" },
  },
  {
    id: "dante-static",
    codename: "VS-02",
    name: "Dante Static",
    title: "Signal Jammer",
    faction: "void-syndicate",
    group: "extended-lore",
    archetype: "Disruptor",
    element: "void",
    rarity: "epic",
    isBoss: true,
    voicePitch: 0.81,
    stats: { hp: 295, atk: 96, def: 80, spd: 86 },
    ultimate: { name: "Dead Air Cascade", jpCallout: "スタティック・バースト!!", quote: "Lose the clock and lose the battle." },
    palette: { primary: "#18181b", secondary: "#dc2626", accent: "#a855f7", hair: "#991b1b", skin: "#e0c2ad" },
  },
  {
    id: "lyra-orbit",
    codename: "MW-11",
    name: "Lyra Orbit",
    title: "Lunar Navigator",
    faction: "moonwitness-xii",
    group: "moonwitness-xii",
    archetype: "Navigator",
    element: "solar",
    rarity: "legendary",
    voicePitch: 1.07,
    stats: { hp: 220, atk: 85, def: 76, spd: 94 },
    ultimate: { name: "Orbital Lock-On", jpCallout: "オービタル・ロックオン!!", quote: "Keep every layer aligned to the same moon." },
    palette: { primary: "#172554", secondary: "#60a5fa", accent: "#fde047", hair: "#93c5fd", skin: "#f4d9c4" },
  },
  {
    id: "orion-zero",
    codename: "VS-03",
    name: "Orion Zero",
    title: "Entropy Titan",
    faction: "void-syndicate",
    group: "extended-lore",
    archetype: "Raid Boss",
    element: "void",
    rarity: "mythic",
    isBoss: true,
    voicePitch: 0.68,
    stats: { hp: 360, atk: 108, def: 94, spd: 75 },
    ultimate: { name: "Horizon Collapse", jpCallout: "ホライズン・ゼロ!!", quote: "Only tested systems endure the eclipse." },
    palette: { primary: "#09090b", secondary: "#7e22ce", accent: "#f43f5e", hair: "#c084fc", skin: "#cbd5e1" },
  },
];

export function getCharacterById(id: string | undefined | null): CharacterProfile | undefined {
  if (!id) return undefined;
  return CHARACTER_REGISTRY.find((c) => c.id === id);
}

export function getPlayableCharacters(): readonly CharacterProfile[] {
  return CHARACTER_REGISTRY.filter((c) => !c.isBoss);
}

export function getMoonWitnessXiiCast(): readonly CharacterProfile[] {
  return CHARACTER_REGISTRY.filter((c) => c.group === "moonwitness-xii");
}

export function getExtendedLoreCast(): readonly CharacterProfile[] {
  return CHARACTER_REGISTRY.filter((c) => c.group === "extended-lore");
}

export function filterCharacters(filters: {
  faction?: CharacterFactionId;
  element?: CharacterElement;
  rarity?: CharacterRarity;
  query?: string;
}): readonly CharacterProfile[] {
  const q = filters.query?.trim().toLowerCase() ?? "";
  return CHARACTER_REGISTRY.filter((c) => {
    if (filters.faction && c.faction !== filters.faction) return false;
    if (filters.element && c.element !== filters.element) return false;
    if (filters.rarity && c.rarity !== filters.rarity) return false;
    if (q) {
      const hay = `${c.name} ${c.codename} ${c.title} ${c.archetype} ${c.ultimate.name}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function rollGachaCharacter(seed = Date.now()): CharacterProfile {
  const idx = Math.abs(Math.floor(seed * 1664525 + 1013904223)) % CHARACTER_REGISTRY.length;
  return CHARACTER_REGISTRY[idx]!;
}

// Lore registry exports for CharacterBadge tests
export const ROCKSOUL_LORE_ROSTER: readonly CharacterProfile[] = CHARACTER_REGISTRY.filter(
  (c) => c.group === "moonwitness-xii" || c.group === "extended-lore"
).map((c) => ({
  ...c,
  canonLevel: "lore" as const,
  autoMergeForbidden: true,
  displayName: c.name,
  loreGroup: c.faction,
}));

export const ROCKSOUL_LORE_FACTIONS: readonly CharacterFaction[] = CHARACTER_FACTIONS.filter(
  (f) => f.id === "moonwitness-xii" || f.id === "rocksoul-echo" || f.id === "archive-watch" || f.id === "cyber-strays"
);

export const MOONWITNESS_XII_CAST_IDS: readonly string[] = CHARACTER_REGISTRY
  .filter((c) => c.group === "moonwitness-xii")
  .map((c) => c.id);

export const EXTENDED_LORE_CAST_IDS: readonly string[] = CHARACTER_REGISTRY
  .filter((c) => c.group === "extended-lore")
  .map((c) => c.id);

export function getLoreCharacterById(id: string | undefined | null): CharacterProfile | undefined {
  if (!id) return undefined;
  return ROCKSOUL_LORE_ROSTER.find((c) => c.id === id);
}

export function filterLoreCharacters(filters: {
  faction?: CharacterFactionId;
  element?: CharacterElement;
  rarity?: CharacterRarity;
  query?: string;
}): readonly CharacterProfile[] {
  const q = filters.query?.trim().toLowerCase() ?? "";
  return ROCKSOUL_LORE_ROSTER.filter((c) => {
    if (filters.faction && c.faction !== filters.faction) return false;
    if (filters.element && c.element !== filters.element) return false;
    if (filters.rarity && c.rarity !== filters.rarity) return false;
    if (q) {
      const hay = `${c.name} ${c.codename} ${c.title} ${c.archetype} ${c.ultimate.name}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

/**
 * Returns all boss characters from the registry (characters with isBoss: true).
 */
export function getBossCharacters(): readonly CharacterProfile[] {
  return CHARACTER_REGISTRY.filter((c) => c.isBoss === true);
}
