export type EmpireRole = "admin" | "creator" | "member";
export type EmpireUserStatus = "active" | "suspended";
export type WorldOperationalStatus = "live" | "featured" | "maintenance";
export type PostStatus = "published" | "flagged" | "removed";
export type ModerationStatus = "pending" | "approved" | "removed";
export type ModerationSourceType = "post" | "world-item" | "civic-report";
export type WorldId =
  | "moonwitness"
  | "arsy"
  | "human-pen"
  | "sidra"
  | "rocksoul-dx"
  | "crayon"
  | "sin-can"
  | "mythos"
  | "angel-with-shotgun";
export type WorldAccent =
  | "yellow"
  | "blue"
  | "gold"
  | "cyan"
  | "magenta"
  | "amber"
  | "sky"
  | "violet"
  | "white";

export interface EmpireUser {
  id: string;
  name: string;
  handle: string;
  email: string;
  password: string;
  role: EmpireRole;
  status: EmpireUserStatus;
  bio: string;
  joinedWorldIds: string[];
  bookmarkedItemIds: string[];
  createdAt: string;
}

export interface EmpireWorldRecord {
  id: string;
  num: string;
  name: string;
  accent: WorldAccent;
  status: WorldOperationalStatus;
  tagline: string;
  summaryEn: string;
  summaryId: string;
  workspaceTitle: string;
  itemNoun: string;
  categories: string[];
  memberCount: number;
  sectionId: string;
  sectionLabel: string;
}

export type EmpireLocale = "en" | "id";
export type CivicCaseStage = "new" | "investigating" | "verified";

export interface EmpireWorldItem {
  id: string;
  worldId: string;
  title: string;
  category: string;
  body: string;
  authorId: string;
  authorName: string;
  votes: number;
  status: "published" | "archived";
  createdAt: string;
  // MW6 & MW7 domain studio metadata
  era?: string;
  verifiedLevel?: "primary" | "peer-reviewed" | "community";
  broadcastSlot?: string;
  channelFreq?: string;
  parentNodeId?: string | null;
  questSteps?: string[];
  xpReward?: number;
  citationRef?: string;
  symbolOrigin?: string;
  relatedSymbolIds?: string[];
}

export interface EmpireCommunityPost {
  id: string;
  worldId: string;
  authorId: string;
  authorName: string;
  authorRole: EmpireRole;
  title: string;
  body: string;
  likedByIds: string[];
  status: PostStatus;
  createdAt: string;
}

export interface EmpireComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorRole: EmpireRole;
  body: string;
  createdAt: string;
}

export interface EmpireModerationTicket {
  id: string;
  sourceType: ModerationSourceType;
  targetId: string;
  targetTitle: string;
  worldId: string;
  reason: string;
  reporterId: string;
  reporterName: string;
  status: ModerationStatus;
  caseStage?: CivicCaseStage;
  resolutionNote?: string;
  resolvedBy?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface EmpireAuditLog {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  target: string;
  detail: string;
  createdAt: string;
}

export interface EmpireNotification {
  id: string;
  userId: string;
  type: "reply" | "moderation" | "world" | "quest" | "system";
  title: string;
  body: string;
  targetRoute: EmpireAppRoute;
  read: boolean;
  createdAt: string;
}

export interface EmpireUserProgress {
  xpByUserId: Record<string, number>;
  completedQuestStepsByUserId: Record<string, string[]>;
  canonAnnotationsByUserId: Record<string, Record<string, string>>;
}

export interface EmpirePreferences {
  locale: EmpireLocale;
}

export interface EmpireDatabase {
  version: number;
  activeUserId: string | null;
  users: EmpireUser[];
  worlds: EmpireWorldRecord[];
  worldItems: EmpireWorldItem[];
  posts: EmpireCommunityPost[];
  comments: EmpireComment[];
  moderationQueue: EmpireModerationTicket[];
  auditLogs: EmpireAuditLog[];
  notifications: EmpireNotification[];
  userProgress: EmpireUserProgress;
  preferences: EmpirePreferences;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const LEGACY_EMPIRE_DB_STORAGE_KEY = "mw.empire.fake-db.v1";
export const EMPIRE_DB_STORAGE_KEY = "mw.empire.fake-db.v2";
export const EMPIRE_DB_VERSION = 2;

export interface DemoAccountPreset {
  role: EmpireRole;
  label: string;
  subtitle: string;
  email: string;
  password: string;
  permissions: string;
}

export const DEMO_ACCOUNT_PRESETS: readonly DemoAccountPreset[] = [
  {
    role: "admin",
    label: "Super Admin",
    subtitle: "Rezza Al-Mizan · Empire Keeper",
    email: "admin@a-l-l-a-h.com",
    password: "empire123",
    permissions: "Full access: Portal, 9 Worlds, Community & Admin Dashboard",
  },
  {
    role: "creator",
    label: "World Creator",
    subtitle: "Aisyah Kurosaki · Witness Architect",
    email: "creator@a-l-l-a-h.com",
    password: "empire123",
    permissions: "Publish across all 9 Worlds, create threads & manage profile",
  },
  {
    role: "member",
    label: "Community Explorer",
    subtitle: "Tariq Witness · Citizen",
    email: "explorer@a-l-l-a-h.com",
    password: "empire123",
    permissions: "Join worlds, post in Community, comment, bookmark & report",
  },
] as const;

const WORLD_WORKSPACE_META: Record<
  string,
  {
    status: WorldOperationalStatus;
    tagline: string;
    workspaceTitle: string;
    itemNoun: string;
    categories: string[];
    memberCount: number;
  }
> = {
  moonwitness: {
    status: "featured",
    tagline: "Chronicles, verified archives & living timelines",
    workspaceTitle: "Witness Chronicle Archive",
    itemNoun: "Archive Entry",
    categories: ["Chronicle", "Evidence", "Timeline", "Manifesto"],
    memberCount: 1420,
  },
  arsy: {
    status: "live",
    tagline: "Signal relays, broadcast channels & infrastructure",
    workspaceTitle: "Broadcast Signal Relay",
    itemNoun: "Signal Dispatch",
    categories: ["Broadcast", "Relay", "Infrastructure", "Audio"],
    memberCount: 890,
  },
  "human-pen": {
    status: "live",
    tagline: "Editorial drafting, essays & published legacy works",
    workspaceTitle: "Editorial Story Workbench",
    itemNoun: "Manuscript",
    categories: ["Essay", "Story", "Editorial", "Draft"],
    memberCount: 1105,
  },
  sidra: {
    status: "featured",
    tagline: "Structured Tree of Knowledge & study pathways",
    workspaceTitle: "Tree of Knowledge Map",
    itemNoun: "Knowledge Node",
    categories: ["Branch", "Study Guide", "Map", "Research"],
    memberCount: 1260,
  },
  "rocksoul-dx": {
    status: "featured",
    tagline: "Interactive quests, creative missions & living play",
    workspaceTitle: "Mission & Creation Deck",
    itemNoun: "Quest Brief",
    categories: ["Quest", "Prototype", "Arena", "Showcase"],
    memberCount: 1680,
  },
  crayon: {
    status: "live",
    tagline: "Illustration gallery, sticker kits & education",
    workspaceTitle: "Creative Sticker Studio",
    itemNoun: "Artwork Card",
    categories: ["Sticker", "Lesson", "Sketch", "Character"],
    memberCount: 940,
  },
  "sin-can": {
    status: "live",
    tagline: "Canon references, wisdom notes & verified citations",
    workspaceTitle: "Canon Wisdom Library",
    itemNoun: "Reference Note",
    categories: ["Canon", "Wisdom", "Citation", "Glossary"],
    memberCount: 1310,
  },
  mythos: {
    status: "live",
    tagline: "Historical records, symbols & visual folklore codex",
    workspaceTitle: "History & Symbol Codex",
    itemNoun: "Codex Record",
    categories: ["History", "Symbol", "Legend", "Artifact"],
    memberCount: 785,
  },
  "angel-with-shotgun": {
    status: "live",
    tagline: "Civic charter, safety rulings & community protection",
    workspaceTitle: "Civic Justice & Safety Desk",
    itemNoun: "Charter Ruling",
    categories: ["Charter", "Protection", "Ruling", "Safety"],
    memberCount: 670,
  },
};

interface PureWorldSeed {
  id: WorldId;
  num: string;
  name: string;
  accent: WorldAccent;
  summaryEn: string;
  summaryId: string;
  sectionId: string;
  sectionLabel: string;
}

const PURE_WORLD_SEEDS: readonly PureWorldSeed[] = [
  {
    id: "moonwitness",
    num: "01",
    name: "MOONWITNESS",
    accent: "yellow",
    summaryEn:
      "The core chronicle and neo-manga visual system — uniting archive timelines, editorial proof, and iconic UI primitives.",
    summaryId:
      "Kronik inti dan sistem visual neo-manga — menyatukan linimasa arsip, bukti editorial, dan primitif UI ikonik.",
    sectionId: "visual-universe",
    sectionLabel: "Character Universe Studio",
  },
  {
    id: "arsy",
    num: "02",
    name: "ARSY",
    accent: "blue",
    summaryEn:
      "Signal broadcast tower, procedural PixelFX relays, live audio soundscapes, and real-time network telemetry.",
    summaryId:
      "Menara siaran sinyal, efek prosedural PixelFX, soundscape audio langsung, dan telemetri jaringan real-time.",
    sectionId: "fx-lab",
    sectionLabel: "PixelFX & Soundscape Lab",
  },
  {
    id: "human-pen",
    num: "03",
    name: "HUMAN-PEN",
    accent: "gold",
    summaryEn:
      "Editorial authorship workbench, long-form narrative drafting, structured publishing, and knowledge legacy.",
    summaryId:
      "Ruang kerja kepenulisan editorial, penyusunan narasi panjang, penerbitan terstruktur, dan warisan ilmu.",
    sectionId: "editorial-proof",
    sectionLabel: "Editorial Workbench",
  },
  {
    id: "sidra",
    num: "04",
    name: "SIDRA",
    accent: "cyan",
    summaryEn:
      "Living Tree of Knowledge connecting topics, visual reference branches, and structured exploration maps.",
    summaryId:
      "Pohon Pengetahuan hidup yang menghubungkan topik, cabang referensi visual, dan peta eksplorasi terstruktur.",
    sectionId: "foundations",
    sectionLabel: "Design Foundations",
  },
  {
    id: "rocksoul-dx",
    num: "05",
    name: "ROCKSOUL DX",
    accent: "magenta",
    summaryEn:
      "The living interactive universe — tactile game HUDs, kinetic animations, sound triggers, and play-first creative missions.",
    summaryId:
      "Semesta interaktif yang hidup — HUD gim taktil, animasi kinetik, pemicu suara, dan misi kreatif berbasis permainan.",
    sectionId: "playground",
    sectionLabel: "Component Playground",
  },
  {
    id: "crayon",
    num: "06",
    name: "CRAYON",
    accent: "amber",
    summaryEn:
      "Expressive illustration atelier, playful cartoon motion, sticker packs, and friendly learning tools for every generation.",
    summaryId:
      "Atelier ilustrasi ekspresif, animasi kartun ceria, paket stiker, dan alat belajar ramah lintas generasi.",
    sectionId: "brand",
    sectionLabel: "Brand & Sticker Pack",
  },
  {
    id: "sin-can",
    num: "07",
    name: "SIN CAN",
    accent: "sky",
    summaryEn:
      "Canon wisdom library, verifiable reference entries, disciplined typography, and structured study tables.",
    summaryId:
      "Pustaka hikmah kanon, entri referensi terverifikasi, tipografi disiplin, dan tabel kajian terstruktur.",
    sectionId: "tables",
    sectionLabel: "Reference Tables",
  },
  {
    id: "mythos",
    num: "08",
    name: "MYTHOS",
    accent: "violet",
    summaryEn:
      "Historical codex, atmospheric layered scenes, symbolic motifs, and world-building folklore.",
    summaryId:
      "Kodeks sejarah, adegan berlapis atmosferik, motif simbolik, dan cerita rakyat pembangun dunia.",
    sectionId: "scene-environment-inspector",
    sectionLabel: "Scene Environment Lab",
  },
  {
    id: "angel-with-shotgun",
    num: "09",
    name: "ANGEL WITH SHOTGUN",
    accent: "white",
    summaryEn:
      "Tactical operational boards, strict access boundaries, and resilient governance workflows built for clarity.",
    summaryId:
      "Papan operasi taktis, batas akses ketat, dan alur tata kelola tangguh demi kejelasan di situasi krusial.",
    sectionId: "board-proof",
    sectionLabel: "Operations Board",
  },
];

function makeId(prefix: string, seed: number): string {
  return `${prefix}-${seed}`;
}

export function createSeedDatabase(): EmpireDatabase {
  const users: EmpireUser[] = [
    {
      id: "usr-admin",
      name: "Rezza Al-Mizan",
      handle: "@rezza",
      email: "admin@a-l-l-a-h.com",
      password: "empire123",
      role: "admin",
      status: "active",
      bio: "Steward of the Empire of Light single-door architecture and 9 Worlds governance.",
      joinedWorldIds: PURE_WORLD_SEEDS.map((w) => w.id),
      bookmarkedItemIds: ["wi-mw-1", "wi-sc-1", "wi-aws-1"],
      createdAt: "2026-01-12T08:00:00.000Z",
    },
    {
      id: "usr-creator",
      name: "Aisyah Kurosaki",
      handle: "@aisyah",
      email: "creator@a-l-l-a-h.com",
      password: "empire123",
      role: "creator",
      status: "active",
      bio: "Lead visual storyteller across MoonWitness, Human-Pen, and RockSoul DX.",
      joinedWorldIds: ["moonwitness", "human-pen", "rocksoul-dx", "crayon", "sidra"],
      bookmarkedItemIds: ["wi-hp-1", "wi-rs-1"],
      createdAt: "2026-02-04T10:15:00.000Z",
    },
    {
      id: "usr-explorer",
      name: "Tariq Witness",
      handle: "@tariq",
      email: "explorer@a-l-l-a-h.com",
      password: "empire123",
      role: "member",
      status: "active",
      bio: "Exploring knowledge branches in Sidra and curating community discussions.",
      joinedWorldIds: ["moonwitness", "sidra", "sin-can"],
      bookmarkedItemIds: ["wi-sd-1", "wi-mw-2"],
      createdAt: "2026-03-19T14:30:00.000Z",
    },
    {
      id: "usr-hana",
      name: "Hana Sidra",
      handle: "@hanasidra",
      email: "hana@a-l-l-a-h.com",
      password: "demo-user",
      role: "creator",
      status: "active",
      bio: "Knowledge cartographer mapping interconnected lessons in World 04.",
      joinedWorldIds: ["sidra", "sin-can", "crayon"],
      bookmarkedItemIds: [],
      createdAt: "2026-04-02T09:20:00.000Z",
    },
    {
      id: "usr-zayd",
      name: "Zayd Arsy",
      handle: "@zaydarsy",
      email: "zayd@a-l-l-a-h.com",
      password: "demo-user",
      role: "member",
      status: "active",
      bio: "Community radio hobbyist monitoring live relays on Arsy Tower.",
      joinedWorldIds: ["arsy", "rocksoul-dx", "angel-with-shotgun"],
      bookmarkedItemIds: [],
      createdAt: "2026-04-18T17:45:00.000Z",
    },
    {
      id: "usr-nadia",
      name: "Nadia Mythos",
      handle: "@nadiamythos",
      email: "nadia@a-l-l-a-h.com",
      password: "demo-user",
      role: "member",
      status: "active",
      bio: "Researcher of historical symbols, calligrams, and architectural motifs.",
      joinedWorldIds: ["mythos", "human-pen", "moonwitness"],
      bookmarkedItemIds: [],
      createdAt: "2026-05-09T11:10:00.000Z",
    },
  ];

  const worlds: EmpireWorldRecord[] = PURE_WORLD_SEEDS.map((w) => {
    const meta = WORLD_WORKSPACE_META[w.id];
    return {
      id: w.id,
      num: w.num,
      name: w.name,
      accent: w.accent,
      status: meta.status,
      tagline: meta.tagline,
      summaryEn: w.summaryEn,
      summaryId: w.summaryId,
      workspaceTitle: meta.workspaceTitle,
      itemNoun: meta.itemNoun,
      categories: [...meta.categories],
      memberCount: meta.memberCount,
      sectionId: w.sectionId,
      sectionLabel: w.sectionLabel,
    };
  });

  const worldItems: EmpireWorldItem[] = [
    // 01 MOONWITNESS
    {
      id: "wi-mw-1",
      worldId: "moonwitness",
      title: "Founding Charter of the Moon Witness Archive",
      category: "Chronicle",
      body: "Primary record detailing how every story, visual artifact, and citation in the Empire is preserved with transparent attribution.",
      authorId: "usr-admin",
      authorName: "Rezza Al-Mizan",
      votes: 48,
      status: "published",
      createdAt: "2026-10-12T08:00:00.000Z",
    },
    {
      id: "wi-mw-2",
      worldId: "moonwitness",
      title: "Witness Timeline — Era of the Illuminated Citadel",
      category: "Timeline",
      body: "Chronological milestone index connecting the Nine Worlds from early manuscript preservation to modern interactive broadcasts.",
      authorId: "usr-creator",
      authorName: "Aisyah Kurosaki",
      votes: 35,
      status: "published",
      createdAt: "2026-10-20T11:15:00.000Z",
    },
    {
      id: "wi-mw-3",
      worldId: "moonwitness",
      title: "Source Verification Protocol v1.4",
      category: "Evidence",
      body: "Checklist for community archivists validating dates, primary references, and cross-world citations before publication.",
      authorId: "usr-admin",
      authorName: "Rezza Al-Mizan",
      votes: 29,
      status: "published",
      createdAt: "2026-11-01T14:00:00.000Z",
    },
    {
      id: "wi-mw-4",
      worldId: "moonwitness",
      title: "In the End, We Are All Witnesses",
      category: "Manifesto",
      body: "Editorial declaration emphasizing truthful storytelling, accessible design, and shared stewardship of open knowledge.",
      authorId: "usr-nadia",
      authorName: "Nadia Mythos",
      votes: 62,
      status: "published",
      createdAt: "2026-11-10T09:30:00.000Z",
    },
    // 02 ARSY
    {
      id: "wi-ar-1",
      worldId: "arsy",
      title: "Channel 02 — Midnight Knowledge Relay",
      category: "Broadcast",
      body: "Scheduled community radio broadcast highlighting new essays from Human-Pen and weekly open-source releases.",
      authorId: "usr-zayd",
      authorName: "Zayd Arsy",
      votes: 31,
      status: "published",
      createdAt: "2026-10-18T19:00:00.000Z",
    },
    {
      id: "wi-ar-2",
      worldId: "arsy",
      title: "Low-Latency Signal Mesh Topology",
      category: "Infrastructure",
      body: "Architectural notes on resilient multi-region relay nodes keeping community broadcasts reliable even on slow networks.",
      authorId: "usr-admin",
      authorName: "Rezza Al-Mizan",
      votes: 24,
      status: "published",
      createdAt: "2026-10-27T12:40:00.000Z",
    },
    {
      id: "wi-ar-3",
      worldId: "arsy",
      title: "Ambient Soundscape Pack — Citadel Rain",
      category: "Audio",
      body: "Synthesized focus soundscape crafted for deep study and late-night writing sessions across the portal.",
      authorId: "usr-creator",
      authorName: "Aisyah Kurosaki",
      votes: 41,
      status: "published",
      createdAt: "2026-11-04T21:10:00.000Z",
    },
    {
      id: "wi-ar-4",
      worldId: "arsy",
      title: "Emergency Broadcast Protocol & Beacon Keys",
      category: "Relay",
      body: "Standardized announcement structure for site-wide maintenance windows and community townhall alerts.",
      authorId: "usr-zayd",
      authorName: "Zayd Arsy",
      votes: 18,
      status: "published",
      createdAt: "2026-11-15T16:20:00.000Z",
    },
    // 03 HUMAN-PEN
    {
      id: "wi-hp-1",
      worldId: "human-pen",
      title: "Craft of Clear Technical Prose",
      category: "Essay",
      body: "Why disciplined structure, short sentences, and visual hierarchy honor readers across languages and generations.",
      authorId: "usr-creator",
      authorName: "Aisyah Kurosaki",
      votes: 53,
      status: "published",
      createdAt: "2026-10-14T07:30:00.000Z",
    },
    {
      id: "wi-hp-2",
      worldId: "human-pen",
      title: "Letters from the Night Train to the Citadel",
      category: "Story",
      body: "Serialized short fiction following a young archivist carrying nine notebooks across the neon viaduct.",
      authorId: "usr-nadia",
      authorName: "Nadia Mythos",
      votes: 44,
      status: "published",
      createdAt: "2026-10-25T18:05:00.000Z",
    },
    {
      id: "wi-hp-3",
      worldId: "human-pen",
      title: "Bilingual Editorial Style Guide (EN / ID)",
      category: "Editorial",
      body: "Practical conventions for publishing parallel English and Bahasa Indonesia essays without losing nuance.",
      authorId: "usr-admin",
      authorName: "Rezza Al-Mizan",
      votes: 37,
      status: "published",
      createdAt: "2026-11-06T10:00:00.000Z",
    },
    {
      id: "wi-hp-4",
      worldId: "human-pen",
      title: "Open Call: Winter Anthology Submissions",
      category: "Draft",
      body: "Submit essays on faith, science, and creative craft before the end of the quarter for peer editorial review.",
      authorId: "usr-creator",
      authorName: "Aisyah Kurosaki",
      votes: 26,
      status: "published",
      createdAt: "2026-11-18T13:15:00.000Z",
    },
    // 04 SIDRA
    {
      id: "wi-sd-1",
      worldId: "sidra",
      title: "Root Branch: Epistemology & First Principles",
      category: "Branch",
      body: "Foundational curriculum connecting logic, observation, revelation, and structured inquiry in one visual tree.",
      authorId: "usr-hana",
      authorName: "Hana Sidra",
      votes: 59,
      status: "published",
      createdAt: "2026-10-11T09:00:00.000Z",
    },
    {
      id: "wi-sd-2",
      worldId: "sidra",
      title: "Study Path: Classical Astronomy & Astrolabes",
      category: "Study Guide",
      body: "Step-by-step illustrated guide to celestial coordinates, timekeeping, and historical observatory instruments.",
      authorId: "usr-hana",
      authorName: "Hana Sidra",
      votes: 46,
      status: "published",
      createdAt: "2026-10-28T15:30:00.000Z",
    },
    {
      id: "wi-sd-3",
      worldId: "sidra",
      title: "Cross-World Concept Map: Design Systems",
      category: "Map",
      body: "Interactive taxonomy linking semantic color tokens, accessibility contrast laws, and component architecture.",
      authorId: "usr-admin",
      authorName: "Rezza Al-Mizan",
      votes: 33,
      status: "published",
      createdAt: "2026-11-09T11:45:00.000Z",
    },
    {
      id: "wi-sd-4",
      worldId: "sidra",
      title: "Peer Reading Circle: History of Science",
      category: "Research",
      body: "Weekly collaborative notes summarizing primary treatises on optics, mathematics, and medicine.",
      authorId: "usr-explorer",
      authorName: "Tariq Witness",
      votes: 28,
      status: "published",
      createdAt: "2026-11-19T10:20:00.000Z",
    },
    // 05 ROCKSOUL DX
    {
      id: "wi-rs-1",
      worldId: "rocksoul-dx",
      title: "Mission 01: Build a Single-Door Prototype",
      category: "Quest",
      body: "Create a complete interactive experience using only official MoonWitness UI primitives and zero raw hex colors.",
      authorId: "usr-creator",
      authorName: "Aisyah Kurosaki",
      votes: 71,
      status: "published",
      createdAt: "2026-10-15T14:00:00.000Z",
    },
    {
      id: "wi-rs-2",
      worldId: "rocksoul-dx",
      title: "PixelFX Combo Challenge: Overdrive Canvas",
      category: "Arena",
      body: "Design a responsive interactive card burst pairing lightning arcs and neon magenta sparks under 60fps.",
      authorId: "usr-zayd",
      authorName: "Zayd Arsy",
      votes: 52,
      status: "published",
      createdAt: "2026-10-30T20:00:00.000Z",
    },
    {
      id: "wi-rs-3",
      worldId: "rocksoul-dx",
      title: "Living Universe Co-Op Jam (Season 01)",
      category: "Showcase",
      body: "Team up with illustrators, writers, and engineers to ship a playable mini-world module in 7 days.",
      authorId: "usr-creator",
      authorName: "Aisyah Kurosaki",
      votes: 45,
      status: "published",
      createdAt: "2026-11-11T16:40:00.000Z",
    },
    {
      id: "wi-rs-4",
      worldId: "rocksoul-dx",
      title: "Game Feel Checklist: Hitstop & Micro-Feedback",
      category: "Prototype",
      body: "Practical tuning ratios for button response latency, tactile clicks, and reduced-motion accessibility fallbacks.",
      authorId: "usr-admin",
      authorName: "Rezza Al-Mizan",
      votes: 39,
      status: "published",
      createdAt: "2026-11-21T08:50:00.000Z",
    },
    // 06 CRAYON
    {
      id: "wi-cr-1",
      worldId: "crayon",
      title: "Empire Sticker Pack — 16 Transparent PNGs",
      category: "Sticker",
      body: "Official hand-inked neo-manga badge set covering all Empire verbs and marks ready for web and print.",
      authorId: "usr-creator",
      authorName: "Aisyah Kurosaki",
      votes: 64,
      status: "published",
      createdAt: "2026-10-16T10:15:00.000Z",
    },
    {
      id: "wi-cr-2",
      worldId: "crayon",
      title: "Drawing Bold Silhouettes for Young Creators",
      category: "Lesson",
      body: "Beginner-friendly 3-step illustration guide teaching shape language, contrast, and expressive poses.",
      authorId: "usr-hana",
      authorName: "Hana Sidra",
      votes: 38,
      status: "published",
      createdAt: "2026-10-29T13:10:00.000Z",
    },
    {
      id: "wi-cr-3",
      worldId: "crayon",
      title: "Crayon Kid Mascot Expression Sheet",
      category: "Character",
      body: "Reference turnaround showcasing joyful, curious, and focused expressions used in educational prompts.",
      authorId: "usr-creator",
      authorName: "Aisyah Kurosaki",
      votes: 47,
      status: "published",
      createdAt: "2026-11-08T12:00:00.000Z",
    },
    {
      id: "wi-cr-4",
      worldId: "crayon",
      title: "Family Weekend Sketch Prompt: Bridges of Light",
      category: "Sketch",
      body: "Draw an imagined bridge connecting two worlds using yellow, cyan, and ink black.",
      authorId: "usr-explorer",
      authorName: "Tariq Witness",
      votes: 29,
      status: "published",
      createdAt: "2026-11-20T15:00:00.000Z",
    },
    // 07 SIN CAN
    {
      id: "wi-sc-1",
      worldId: "sin-can",
      title: "Structured Index: Seeking Knowledge & Reflection",
      category: "Canon",
      body: "Curated thematic concordance linking foundational verses and scholarly commentary on contemplation and learning.",
      authorId: "usr-admin",
      authorName: "Rezza Al-Mizan",
      votes: 68,
      status: "published",
      createdAt: "2026-10-13T06:30:00.000Z",
    },
    {
      id: "wi-sc-2",
      worldId: "sin-can",
      title: "Adab of Verification Before Sharing",
      category: "Wisdom",
      body: "Primary ethical principles governing fact-checking, chain of narration, and responsible digital publishing.",
      authorId: "usr-hana",
      authorName: "Hana Sidra",
      votes: 55,
      status: "published",
      createdAt: "2026-10-26T08:45:00.000Z",
    },
    {
      id: "wi-sc-3",
      worldId: "sin-can",
      title: "Classical Terms Glossary — Light, Balance & Witness",
      category: "Glossary",
      body: "Concise semantic notes explaining key root concepts referenced across the Empire of Light portal.",
      authorId: "usr-nadia",
      authorName: "Nadia Mythos",
      votes: 42,
      status: "published",
      createdAt: "2026-11-07T14:25:00.000Z",
    },
    {
      id: "wi-sc-4",
      worldId: "sin-can",
      title: "Citation Formatting Standard for Community Notes",
      category: "Citation",
      body: "Unified citation format so readers can trace every quote back to chapter, verse, or primary manuscript page.",
      authorId: "usr-admin",
      authorName: "Rezza Al-Mizan",
      votes: 31,
      status: "published",
      createdAt: "2026-11-17T09:50:00.000Z",
    },
    // 08 MYTHOS
    {
      id: "wi-my-1",
      worldId: "mythos",
      title: "Symbol Study: The Crown & Crescent Axis",
      category: "Symbol",
      body: "Visual breakdown of geometric proportions behind the Empire crown emblem and nocturnal lunar typography.",
      authorId: "usr-nadia",
      authorName: "Nadia Mythos",
      votes: 43,
      status: "published",
      createdAt: "2026-10-17T16:00:00.000Z",
    },
    {
      id: "wi-my-2",
      worldId: "mythos",
      title: "Libraries of the Golden Age — Historical Dossier",
      category: "History",
      body: "Illustrated historical overview of translation houses, bookbinding workshops, and public endowments.",
      authorId: "usr-nadia",
      authorName: "Nadia Mythos",
      votes: 51,
      status: "published",
      createdAt: "2026-10-31T10:30:00.000Z",
    },
    {
      id: "wi-my-3",
      worldId: "mythos",
      title: "Artifact Record: Brass Astrolabe of Sanctuary",
      category: "Artifact",
      body: "Detailed breakdown of engraving scales, rete pointers, and celestial plates depicted in the lower sanctuary scene.",
      authorId: "usr-hana",
      authorName: "Hana Sidra",
      votes: 36,
      status: "published",
      createdAt: "2026-11-12T13:20:00.000Z",
    },
    {
      id: "wi-my-4",
      worldId: "mythos",
      title: "Folklore Motif: Watchers on the Ridge",
      category: "Legend",
      body: "Comparative storytelling study exploring lone observers guarding cities of knowledge from mountain overlooks.",
      authorId: "usr-creator",
      authorName: "Aisyah Kurosaki",
      votes: 27,
      status: "published",
      createdAt: "2026-11-22T18:10:00.000Z",
    },
    // 09 ANGEL WITH SHOTGUN
    {
      id: "wi-aws-1",
      worldId: "angel-with-shotgun",
      title: "Empire Community Protection Charter v1.0",
      category: "Charter",
      body: "Clear rules upholding dignity, zero harassment, honest attribution, and fair appeal pathways across all 9 Worlds.",
      authorId: "usr-admin",
      authorName: "Rezza Al-Mizan",
      votes: 57,
      status: "published",
      createdAt: "2026-10-10T09:00:00.000Z",
    },
    {
      id: "wi-aws-2",
      worldId: "angel-with-shotgun",
      title: "Transparent Moderation SLA & Review Standards",
      category: "Safety",
      body: "Every flagged post or civic report enters the Admin Moderation Queue with mandatory written resolution notes.",
      authorId: "usr-admin",
      authorName: "Rezza Al-Mizan",
      votes: 34,
      status: "published",
      createdAt: "2026-10-24T11:30:00.000Z",
    },
    {
      id: "wi-aws-3",
      worldId: "angel-with-shotgun",
      title: "Ruling No. 014 — Attribution Restored on Shared Assets",
      category: "Ruling",
      body: "Resolved community dispute by restoring creator credit and linking the canonical @moonwitness/assets manifest entry.",
      authorId: "usr-admin",
      authorName: "Rezza Al-Mizan",
      votes: 26,
      status: "published",
      createdAt: "2026-11-05T15:45:00.000Z",
    },
    {
      id: "wi-aws-4",
      worldId: "angel-with-shotgun",
      title: "Account Security & Role Boundary Guide",
      category: "Protection",
      body: "Explains exact privilege boundaries between Super Admin, World Creator, and Community Explorer accounts.",
      authorId: "usr-zayd",
      authorName: "Zayd Arsy",
      votes: 22,
      status: "published",
      createdAt: "2026-11-23T12:00:00.000Z",
    },
  ];

  const posts: EmpireCommunityPost[] = [
    {
      id: "post-1",
      worldId: "moonwitness",
      authorId: "usr-admin",
      authorName: "Rezza Al-Mizan",
      authorRole: "admin",
      title: "Selamat Datang di Portal 1 Pintu A-L-L-A-H.COM — Empire of Light",
      body: "Seluruh 9 Dunia, Community App, Admin Dashboard, dan DOCS kini terhubung dalam satu akun SSO dan satu sumber desain yang konsisten. Silakan jelajahi tiap dunia dan bagikan masukan Anda di utas ini.",
      likedByIds: ["usr-creator", "usr-explorer", "usr-hana", "usr-zayd"],
      status: "published",
      createdAt: "2026-11-24T08:00:00.000Z",
    },
    {
      id: "post-2",
      worldId: "rocksoul-dx",
      authorId: "usr-creator",
      authorName: "Aisyah Kurosaki",
      authorRole: "creator",
      title: "Showcase PixelFX Overdrive untuk Kartu 9 Dunia",
      body: "Kami baru menyelaraskan palet PixelFX semua 9 Dunia agar selaras 100% dengan token --mw-yellow, --mw-magenta, dan --mw-cyan. Efek mana yang paling terasa hidup menurut kalian?",
      likedByIds: ["usr-admin", "usr-explorer", "usr-zayd"],
      status: "published",
      createdAt: "2026-11-24T13:20:00.000Z",
    },
    {
      id: "post-3",
      worldId: "sidra",
      authorId: "usr-hana",
      authorName: "Hana Sidra",
      authorRole: "creator",
      title: "Peta Belajar Baru di Sidra: Astronomi & Instrumen Klasik",
      body: "Cabang baru Tree of Knowledge sudah dibuka bersama catatan astrolabe dan daftar bacaan terstruktur. Cocok untuk sesi belajar akhir pekan.",
      likedByIds: ["usr-explorer", "usr-nadia"],
      status: "published",
      createdAt: "2026-11-25T09:15:00.000Z",
    },
    {
      id: "post-4",
      worldId: "human-pen",
      authorId: "usr-nadia",
      authorName: "Nadia Mythos",
      authorRole: "member",
      title: "Diskusi Editorial: Menulis Dwibahasa EN / ID yang Natural",
      body: "Bagaimana cara kalian menjaga ketajaman istilah saat menulis artikel teknis atau cerita di Human-Pen agar nyaman dibaca pembaca Indonesia maupun global?",
      likedByIds: ["usr-creator", "usr-admin"],
      status: "published",
      createdAt: "2026-11-25T15:40:00.000Z",
    },
    {
      id: "post-5",
      worldId: "arsy",
      authorId: "usr-zayd",
      authorName: "Zayd Arsy",
      authorRole: "member",
      title: "Jadwal Siaran Malam Arsy Tower — Sesi Soundscape Fokus",
      body: "Siaran uji coba kanal 02 malam ini memutar paket audio Citadel Rain dan wawancara singkat bersama kreator RockSoul DX.",
      likedByIds: ["usr-creator"],
      status: "published",
      createdAt: "2026-11-26T18:10:00.000Z",
    },
    {
      id: "post-6",
      worldId: "crayon",
      authorId: "usr-creator",
      authorName: "Aisyah Kurosaki",
      authorRole: "creator",
      title: "16 Stiker PNG Transparan Empire Pack Resmi Masuk Asset Registry",
      body: "Semua stiker bergaya kuas neon sudah dipusatkan di @moonwitness/assets/empire-pack.json supaya tim lain bisa langsung pakai tanpa duplikasi gambar.",
      likedByIds: ["usr-admin", "usr-hana", "usr-explorer"],
      status: "published",
      createdAt: "2026-11-26T20:05:00.000Z",
    },
    {
      id: "post-7",
      worldId: "sin-can",
      authorId: "usr-explorer",
      authorName: "Tariq Witness",
      authorRole: "member",
      title: "Rekomendasi Standar Sitasi untuk Catatan Pustaka Sin Can",
      body: "Sangat terbantu dengan panduan sitasi terbaru. Usul agar setiap catatan di Sin Can juga menampilkan tautan cepat ke istilah glosarium terkait.",
      likedByIds: ["usr-admin", "usr-hana"],
      status: "published",
      createdAt: "2026-11-27T07:50:00.000Z",
    },
    {
      id: "post-8",
      worldId: "mythos",
      authorId: "usr-nadia",
      authorName: "Nadia Mythos",
      authorRole: "member",
      title: "Mengupas Simbol Mahkota & Bulan di Arsitektur Visual Empire",
      body: "Perpaduan kontur tinta komik dengan kubah emas dan bulan purnama memberi identitas yang langsung dikenali bahkan di layar kecil.",
      likedByIds: ["usr-creator", "usr-zayd"],
      status: "published",
      createdAt: "2026-11-27T11:30:00.000Z",
    },
    {
      id: "post-9",
      worldId: "angel-with-shotgun",
      authorId: "usr-zayd",
      authorName: "Zayd Arsy",
      authorRole: "member",
      title: "Laporan Uji Coba: Tautan Promosi Tidak Relevan di Kanal Publik",
      body: "Menemukan kiriman spam promosi eksternal yang tidak berkaitan dengan topik 9 Dunia. Sudah ditandai untuk ditinjau moderator.",
      likedByIds: ["usr-admin"],
      status: "flagged",
      createdAt: "2026-11-27T16:45:00.000Z",
    },
    {
      id: "post-10",
      worldId: "moonwitness",
      authorId: "usr-explorer",
      authorName: "Tariq Witness",
      authorRole: "member",
      title: "Catatan Eksplorasi: Fitur Bookmark Lintas 9 Dunia",
      body: "Sekarang lebih mudah mengumpulkan referensi dari MoonWitness, Sidra, dan Sin Can lalu melihat semuanya rapi di halaman Profil.",
      likedByIds: ["usr-hana"],
      status: "published",
      createdAt: "2026-11-28T09:10:00.000Z",
    },
    {
      id: "post-11",
      worldId: "rocksoul-dx",
      authorId: "usr-admin",
      authorName: "Rezza Al-Mizan",
      authorRole: "admin",
      title: "7 Hukum Otomatis Constitution Guard Kini Aktif",
      body: "Setiap perubahan UI kini otomatis diperiksa dari warna mentah, token hantu, hingga kelengkapan ekspor komponen agar kualitas produksi terjaga.",
      likedByIds: ["usr-creator", "usr-explorer", "usr-hana", "usr-nadia"],
      status: "published",
      createdAt: "2026-11-28T14:25:00.000Z",
    },
    {
      id: "post-12",
      worldId: "human-pen",
      authorId: "usr-creator",
      authorName: "Aisyah Kurosaki",
      authorRole: "creator",
      title: "Draf Antologi Musim Ini — Siapa yang Ikut Menulis?",
      body: "Tulis topik cerita atau esai kalian di kolom komentar agar kita bisa kelompokkan berdasarkan 9 Dunia sebelum tenggat akhir bulan.",
      likedByIds: ["usr-nadia", "usr-explorer"],
      status: "published",
      createdAt: "2026-11-28T19:00:00.000Z",
    },
  ];

  const comments: EmpireComment[] = [
    {
      id: "cmt-1",
      postId: "post-1",
      authorId: "usr-creator",
      authorName: "Aisyah Kurosaki",
      authorRole: "creator",
      body: "Akhirnya satu pintu penuh! Berpindah dari Portal ke Workspace 9 Dunia lalu ke Community terasa jauh lebih menyatu.",
      createdAt: "2026-11-24T08:40:00.000Z",
    },
    {
      id: "cmt-2",
      postId: "post-1",
      authorId: "usr-explorer",
      authorName: "Tariq Witness",
      authorRole: "member",
      body: "Login cepat 3 role demo sangat membantu untuk memahami alur pengguna biasa dan admin.",
      createdAt: "2026-11-24T09:12:00.000Z",
    },
    {
      id: "cmt-3",
      postId: "post-2",
      authorId: "usr-zayd",
      authorName: "Zayd Arsy",
      authorRole: "member",
      body: "Efek petir sian di Arsy dan ledakan komik magenta di RockSoul DX favorit saya!",
      createdAt: "2026-11-24T14:05:00.000Z",
    },
    {
      id: "cmt-4",
      postId: "post-2",
      authorId: "usr-admin",
      authorName: "Rezza Al-Mizan",
      authorRole: "admin",
      body: "Mantap, dan semuanya tetap mematuhi reduced-motion serta tombol kill-switch FX.",
      createdAt: "2026-11-24T15:00:00.000Z",
    },
    {
      id: "cmt-5",
      postId: "post-3",
      authorId: "usr-explorer",
      authorName: "Tariq Witness",
      authorRole: "member",
      body: "Sudah saya bookmark! Bagian astrolabe langsung nyambung ke artefak di World 08 Mythos.",
      createdAt: "2026-11-25T10:02:00.000Z",
    },
    {
      id: "cmt-6",
      postId: "post-4",
      authorId: "usr-creator",
      authorName: "Aisyah Kurosaki",
      authorRole: "creator",
      body: "Biasanya saya tulis kerangka inti dalam bahasa Indonesia dulu, lalu poles istilah UI agar tetap ringkas dan manusiawi.",
      createdAt: "2026-11-25T16:20:00.000Z",
    },
    {
      id: "cmt-7",
      postId: "post-6",
      authorId: "usr-hana",
      authorName: "Hana Sidra",
      authorRole: "creator",
      body: "Sangat rapi, tidak ada lagi stiker tercecer di folder aplikasi terpisah.",
      createdAt: "2026-11-26T21:00:00.000Z",
    },
    {
      id: "cmt-8",
      postId: "post-7",
      authorId: "usr-admin",
      authorName: "Rezza Al-Mizan",
      authorRole: "admin",
      body: "Masukan bagus Tariq — sudah masuk catatan pengembangan Pustaka Sin Can.",
      createdAt: "2026-11-27T08:30:00.000Z",
    },
    {
      id: "cmt-9",
      postId: "post-11",
      authorId: "usr-creator",
      authorName: "Aisyah Kurosaki",
      authorRole: "creator",
      body: "Nol warna hex mentah benar-benar bikin dark mode Empire of Light konsisten dari ujung ke ujung.",
      createdAt: "2026-11-28T15:05:00.000Z",
    },
    {
      id: "cmt-10",
      postId: "post-12",
      authorId: "usr-nadia",
      authorName: "Nadia Mythos",
      authorRole: "member",
      body: "Saya daftar untuk esai sejarah perpustakaan klasik di jalur Human-Pen x Mythos!",
      createdAt: "2026-11-28T19:45:00.000Z",
    },
  ];

  const moderationQueue: EmpireModerationTicket[] = [
    {
      id: "mod-1",
      sourceType: "post",
      targetId: "post-9",
      targetTitle: "Laporan Uji Coba: Tautan Promosi Tidak Relevan di Kanal Publik",
      worldId: "angel-with-shotgun",
      reason: "Off-topic promotional link reported by community member",
      reporterId: "usr-explorer",
      reporterName: "Tariq Witness",
      status: "pending",
      createdAt: "2026-11-27T17:00:00.000Z",
    },
    {
      id: "mod-2",
      sourceType: "civic-report",
      targetId: "wi-ar-4",
      targetTitle: "Request: Verify Channel 02 Relay Attribution",
      worldId: "arsy",
      reason: "Needs confirmation of original broadcast contributor handle",
      reporterId: "usr-zayd",
      reporterName: "Zayd Arsy",
      status: "pending",
      createdAt: "2026-11-28T10:15:00.000Z",
    },
    {
      id: "mod-3",
      sourceType: "world-item",
      targetId: "wi-sc-4",
      targetTitle: "Citation Formatting Standard for Community Notes",
      worldId: "sin-can",
      reason: "Peer editorial verification check before featuring",
      reporterId: "usr-hana",
      reporterName: "Hana Sidra",
      status: "approved",
      resolutionNote: "Verified against Canon citation guidelines and kept published.",
      resolvedBy: "Rezza Al-Mizan",
      createdAt: "2026-11-26T11:00:00.000Z",
      resolvedAt: "2026-11-26T12:10:00.000Z",
    },
    {
      id: "mod-4",
      sourceType: "civic-report",
      targetId: "wi-aws-3",
      targetTitle: "Duplicate Sticker Credit Notice",
      worldId: "crayon",
      reason: "Missing pack reference on early draft banner",
      reporterId: "usr-creator",
      reporterName: "Aisyah Kurosaki",
      status: "approved",
      resolutionNote: "Attribution restored to @moonwitness/assets/empire-pack.json.",
      resolvedBy: "Rezza Al-Mizan",
      createdAt: "2026-11-25T14:20:00.000Z",
      resolvedAt: "2026-11-25T15:05:00.000Z",
    },
  ];

  const auditLogs: EmpireAuditLog[] = [
    {
      id: "aud-1",
      actorId: "usr-admin",
      actorName: "Rezza Al-Mizan",
      action: "SYSTEM_SEED",
      target: "Empire Fake DB v1",
      detail: "Initialized 9 Worlds, 6 demo accounts, 36 world entries, and Community dataset.",
      createdAt: "2026-11-24T07:55:00.000Z",
    },
    {
      id: "aud-2",
      actorId: "usr-admin",
      actorName: "Rezza Al-Mizan",
      action: "MODERATION_APPROVED",
      target: "mod-4",
      detail: "Approved attribution restoration for Crayon sticker banner.",
      createdAt: "2026-11-25T15:05:00.000Z",
    },
    {
      id: "aud-3",
      actorId: "usr-admin",
      actorName: "Rezza Al-Mizan",
      action: "MODERATION_APPROVED",
      target: "mod-3",
      detail: "Approved Sin Can citation formatting guide.",
      createdAt: "2026-11-26T12:10:00.000Z",
    },
    {
      id: "aud-4",
      actorId: "usr-admin",
      actorName: "Rezza Al-Mizan",
      action: "WORLD_FEATURED",
      target: "rocksoul-dx",
      detail: "Marked World 05 ROCKSOUL DX as featured showcase world.",
      createdAt: "2026-11-28T09:00:00.000Z",
    },
  ];

  const notifications: EmpireNotification[] = [
    {
      id: "ntf-1",
      userId: "usr-admin",
      type: "moderation",
      title: "2 moderation tickets awaiting review",
      body: "Community report on Channel 02 and promotional spam alert are pending in your queue.",
      targetRoute: { view: "admin", tab: "moderation" },
      read: false,
      createdAt: "2026-11-28T10:20:00.000Z",
    },
    {
      id: "ntf-2",
      userId: "usr-admin",
      type: "reply",
      title: "Aisyah Kurosaki replied to your thread",
      body: "Commented on '7 Hukum Otomatis Constitution Guard Kini Aktif'.",
      targetRoute: { view: "community", tab: "feed", postId: "post-11" },
      read: false,
      createdAt: "2026-11-28T15:06:00.000Z",
    },
    {
      id: "ntf-3",
      userId: "usr-creator",
      type: "reply",
      title: "Nadia Mythos joined Winter Anthology",
      body: "Replied to 'Draf Antologi Musim Ini — Siapa yang Ikut Menulis?'.",
      targetRoute: { view: "community", tab: "feed", postId: "post-12" },
      read: false,
      createdAt: "2026-11-28T19:46:00.000Z",
    },
    {
      id: "ntf-4",
      userId: "usr-explorer",
      type: "world",
      title: "New Study Branch opened in Sidra",
      body: "Study Path: Classical Astronomy & Astrolabes is now open for exploration.",
      targetRoute: { view: "world", worldId: "sidra", itemId: "wi-sd-2" },
      read: false,
      createdAt: "2026-11-27T09:00:00.000Z",
    },
  ];

  const userProgress: EmpireUserProgress = {
    xpByUserId: {
      "usr-admin": 420,
      "usr-creator": 310,
      "usr-explorer": 145,
      "usr-hana": 230,
      "usr-zayd": 175,
      "usr-nadia": 190,
    },
    completedQuestStepsByUserId: {
      "usr-admin": ["wi-rs-1:0", "wi-rs-1:1", "wi-rs-2:0"],
      "usr-creator": ["wi-rs-1:0", "wi-rs-2:0", "wi-rs-2:1"],
      "usr-explorer": ["wi-rs-1:0"],
    },
    canonAnnotationsByUserId: {
      "usr-admin": {
        "wi-sc-1": "Cross-reference with Sidra Root Branch (wi-sd-1) for study seminar.",
      },
      "usr-explorer": {
        "wi-sc-2": "Key checklist before sharing community links in World 09.",
      },
    },
  };

  const enrichedWorldItems = enrichWorldItemsWithStudioMeta(worldItems);
  const enrichedModeration = moderationQueue.map((ticket) => ({
    ...ticket,
    caseStage:
      ticket.caseStage ??
      (ticket.status === "pending"
        ? ticket.sourceType === "civic-report"
          ? "investigating"
          : "new"
        : "verified"),
  }));

  return {
    version: EMPIRE_DB_VERSION,
    activeUserId: null,
    users,
    worlds,
    worldItems: enrichedWorldItems,
    posts,
    comments,
    moderationQueue: enrichedModeration,
    auditLogs,
    notifications,
    userProgress,
    preferences: {
      locale: "en",
    },
  };
}

function enrichWorldItemsWithStudioMeta(
  items: EmpireWorldItem[],
): EmpireWorldItem[] {
  const studioMetaById: Record<string, Partial<EmpireWorldItem>> = {
    // 01 MoonWitness timeline metadata
    "wi-mw-1": { era: "Era I · Foundation", verifiedLevel: "primary" },
    "wi-mw-2": { era: "Era II · Citadel", verifiedLevel: "primary" },
    "wi-mw-3": { era: "Era III · Protocol", verifiedLevel: "peer-reviewed" },
    "wi-mw-4": { era: "Era IV · Living Witness", verifiedLevel: "community" },
    // 02 Arsy broadcast deck metadata
    "wi-ar-1": { broadcastSlot: "22:00 UTC · Daily", channelFreq: "CH-02 · 98.4 MHz" },
    "wi-ar-2": { broadcastSlot: "Always On · Mesh", channelFreq: "RELAY-04 · 104.2 MHz" },
    "wi-ar-3": { broadcastSlot: "Focus Loop · 24/7", channelFreq: "AMBIENT · 88.8 MHz" },
    "wi-ar-4": { broadcastSlot: "Priority Standby", channelFreq: "BEACON-01 · 108.0 MHz" },
    // 04 Sidra knowledge tree hierarchy
    "wi-sd-1": { parentNodeId: null },
    "wi-sd-2": { parentNodeId: "wi-sd-1" },
    "wi-sd-3": { parentNodeId: "wi-sd-1" },
    "wi-sd-4": { parentNodeId: "wi-sd-2" },
    // 05 RockSoul DX quests & XP
    "wi-rs-1": {
      xpReward: 75,
      questSteps: [
        "Wire official @moonwitness/ui primitives with zero raw hex",
        "Verify responsive layout on desktop and mobile viewports",
        "Run Constitution Guard audit until 100% green",
      ],
    },
    "wi-rs-2": {
      xpReward: 90,
      questSteps: [
        "Pair cyan lightning with magenta spark bursts on hover",
        "Test reduced-motion and FX kill-switch fallbacks",
        "Share your showcase clip in Community Feed",
      ],
    },
    "wi-rs-3": {
      xpReward: 120,
      questSteps: [
        "Form a 3-role creative squad across Worlds",
        "Draft narrative brief in Human-Pen",
        "Publish playable mini-world showcase entry",
      ],
    },
    "wi-rs-4": {
      xpReward: 60,
      questSteps: [
        "Measure button feedback latency <= 200ms",
        "Verify keyboard focus-visible rings on all interactive states",
      ],
    },
    // 07 Sin Can canon citations
    "wi-sc-1": { citationRef: "Canon Concordance §1.1 · Seeking Knowledge" },
    "wi-sc-2": { citationRef: "Ethics Digest §2.4 · Chain of Verification" },
    "wi-sc-3": { citationRef: "Lexicon Index §3.2 · Nur, Mizan & Shahid" },
    "wi-sc-4": { citationRef: "Editorial Manual §4.0 · Primary Source Citation" },
    // 08 Mythos symbol codex relations
    "wi-my-1": {
      symbolOrigin: "Citadel Seal · Nocturnal Geometry",
      relatedSymbolIds: ["wi-my-3", "wi-my-4"],
    },
    "wi-my-2": {
      symbolOrigin: "Classical Endowments · House of Wisdom",
      relatedSymbolIds: ["wi-my-3"],
    },
    "wi-my-3": {
      symbolOrigin: "Observatory Brasscraft · Celestial Plates",
      relatedSymbolIds: ["wi-my-1", "wi-my-2"],
    },
    "wi-my-4": {
      symbolOrigin: "Highland Chronicle · Lantern Watchers",
      relatedSymbolIds: ["wi-my-1"],
    },
  };

  return items.map((item) => {
    const defaults = studioMetaById[item.id];
    if (!defaults) return item;
    return { ...defaults, ...item };
  });
}

const WORLD_ACCENT_VALUES: readonly WorldAccent[] = [
  "yellow",
  "blue",
  "gold",
  "cyan",
  "magenta",
  "amber",
  "sky",
  "violet",
  "white",
];

const WORLD_STATUS_VALUES: readonly WorldOperationalStatus[] = [
  "live",
  "featured",
  "maintenance",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asNonEmptyString(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0 ? value : fallback;
}

/**
 * ISS-0027: the old persistence guard discarded any stored database whose
 * worlds array did not have exactly nine entries — a latent demo-data wipe the
 * moment a world is added or a record is corrupted. Instead of rejecting the
 * database, repair each world entry field-by-field: known ids fall back to
 * PURE_WORLD_SEEDS / WORLD_WORKSPACE_META values, unknown ids (future or custom
 * worlds) receive safe defaults, and entries without a usable id are dropped.
 */
export function repairEmpireWorlds(rawWorlds: readonly unknown[]): EmpireWorldRecord[] {
  const seen = new Set<string>();
  const repaired: EmpireWorldRecord[] = [];
  for (const [index, raw] of rawWorlds.entries()) {
    if (!isRecord(raw)) continue;
    const id = asNonEmptyString(raw.id, "");
    if (!id || seen.has(id)) continue;
    seen.add(id);

    const seed = PURE_WORLD_SEEDS.find((world) => world.id === id);
    const meta = WORLD_WORKSPACE_META[id];
    const name = asNonEmptyString(raw.name, seed?.name ?? id);
    const accent = WORLD_ACCENT_VALUES.includes(raw.accent as WorldAccent)
      ? (raw.accent as WorldAccent)
      : (seed?.accent ?? "yellow");
    const status = WORLD_STATUS_VALUES.includes(raw.status as WorldOperationalStatus)
      ? (raw.status as WorldOperationalStatus)
      : (meta?.status ?? "live");
    const memberCount =
      typeof raw.memberCount === "number" &&
      Number.isFinite(raw.memberCount) &&
      raw.memberCount >= 0
        ? raw.memberCount
        : (meta?.memberCount ?? 0);

    repaired.push({
      id,
      num: asNonEmptyString(
        raw.num,
        seed?.num ?? String(index + 1).padStart(2, "0"),
      ),
      name,
      accent,
      status,
      tagline: asNonEmptyString(raw.tagline, meta?.tagline ?? ""),
      summaryEn: asNonEmptyString(raw.summaryEn, seed?.summaryEn ?? ""),
      summaryId: asNonEmptyString(raw.summaryId, seed?.summaryId ?? ""),
      workspaceTitle: asNonEmptyString(
        raw.workspaceTitle,
        meta?.workspaceTitle ?? name,
      ),
      itemNoun: asNonEmptyString(raw.itemNoun, meta?.itemNoun ?? "Entry"),
      categories: Array.isArray(raw.categories)
        ? raw.categories.filter((category): category is string => typeof category === "string")
        : meta
          ? [...meta.categories]
          : [],
      memberCount,
      sectionId: asNonEmptyString(raw.sectionId, seed?.sectionId ?? "foundations"),
      sectionLabel: asNonEmptyString(
        raw.sectionLabel,
        seed?.sectionLabel ?? "Foundations",
      ),
    });
  }
  return repaired;
}

export function migrateEmpireDbV1ToV2(rawV1: Partial<EmpireDatabase>): EmpireDatabase {
  const seed = createSeedDatabase();
  if (!Array.isArray(rawV1.users) || !Array.isArray(rawV1.worlds)) {
    return seed;
  }
  const worlds = repairEmpireWorlds(rawV1.worlds);
  if (worlds.length === 0) {
    return seed;
  }

  return {
    version: EMPIRE_DB_VERSION,
    activeUserId: typeof rawV1.activeUserId === "string" ? rawV1.activeUserId : null,
    users: rawV1.users,
    worlds,
    worldItems: Array.isArray(rawV1.worldItems)
      ? enrichWorldItemsWithStudioMeta(rawV1.worldItems)
      : seed.worldItems,
    posts: Array.isArray(rawV1.posts) ? rawV1.posts : seed.posts,
    comments: Array.isArray(rawV1.comments) ? rawV1.comments : seed.comments,
    moderationQueue: Array.isArray(rawV1.moderationQueue)
      ? rawV1.moderationQueue.map((ticket) => ({
          ...ticket,
          caseStage:
            ticket.caseStage ??
            (ticket.status === "pending"
              ? ticket.sourceType === "civic-report"
                ? "investigating"
                : "new"
              : "verified"),
        }))
      : seed.moderationQueue,
    auditLogs: Array.isArray(rawV1.auditLogs) ? rawV1.auditLogs : seed.auditLogs,
    notifications: Array.isArray(rawV1.notifications)
      ? rawV1.notifications
      : seed.notifications,
    userProgress: rawV1.userProgress ?? seed.userProgress,
    preferences: {
      locale: rawV1.preferences?.locale === "id" ? "id" : "en",
    },
  };
}

/**
 * Checks if the current environment appears to be production-like.
 * Returns true if we detect indicators that this is not a local development environment.
 */
function isProductionLikeEnvironment(): boolean {
  if (typeof window === "undefined") return false;
  const hostname = window.location.hostname;
  // Consider it production-like if not localhost, 127.0.0.1, or local network
  return !(
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname.startsWith("192.168.") ||
    hostname.startsWith("10.") ||
    hostname.endsWith(".local")
  );
}

/**
 * Logs a prominent warning when demo authentication is detected in a
 * production-like environment. This helps prevent accidental use of
 * demo credentials in real deployments.
 */
function warnIfDemoAuthInProduction(db: EmpireDatabase): void {
  if (typeof console === "undefined") return;
  if (!isProductionLikeEnvironment()) return;

  const hasDemoUsers = db.users.some((user) =>
    DEMO_ACCOUNT_PRESETS.some((preset) => preset.email === user.email)
  );

  if (hasDemoUsers) {
    console.warn(
      "%c⚠️ SECURITY WARNING: Demo authentication detected in production-like environment",
      "color: var(--mw-magenta); font-size: 14px; font-weight: bold;"
    );
    console.warn(
      "The Empire database contains demo accounts with plaintext passwords. " +
      "This is acceptable for local development but poses a security risk in production. " +
      "Consider:\n" +
      "  • Setting a build-time flag to disable demo auth (VITE_DISABLE_DEMO_AUTH=true)\n" +
      "  • Implementing proper OIDC/OAuth authentication\n" +
      "  • Using a real user database with hashed passwords\n" +
      "See SECURITY.md for migration guidance."
    );
  }
}

export function loadEmpireDb(storage?: StorageLike | null): EmpireDatabase {
  if (!storage) return createSeedDatabase();
  try {
    const rawV2 = storage.getItem(EMPIRE_DB_STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<EmpireDatabase>;
      // ISS-0027: accept any non-empty worlds array; migrateEmpireDbV1ToV2
      // repairs individual world records instead of discarding the database.
      if (
        parsed.version === EMPIRE_DB_VERSION &&
        Array.isArray(parsed.users) &&
        Array.isArray(parsed.worlds) &&
        parsed.worlds.length >= 1
      ) {
        const migrated = migrateEmpireDbV1ToV2(parsed);
        warnIfDemoAuthInProduction(migrated);
        return migrated;
      }
    }
    const rawV1 = storage.getItem(LEGACY_EMPIRE_DB_STORAGE_KEY);
    if (rawV1) {
      const parsedV1 = JSON.parse(rawV1) as Partial<EmpireDatabase>;
      const migrated = migrateEmpireDbV1ToV2(parsedV1);
      saveEmpireDb(migrated, storage);
      warnIfDemoAuthInProduction(migrated);
      return migrated;
    }
    const seed = createSeedDatabase();
    warnIfDemoAuthInProduction(seed);
    return seed;
  } catch {
    const seed = createSeedDatabase();
    warnIfDemoAuthInProduction(seed);
    return seed;
  }
}

export function saveEmpireDb(db: EmpireDatabase, storage?: StorageLike | null): void {
  if (!storage) return;
  try {
    storage.setItem(EMPIRE_DB_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota issues in restricted browsing environments
  }
}

export function resetEmpireDb(storage?: StorageLike | null): EmpireDatabase {
  const seed = createSeedDatabase();
  if (storage) {
    try {
      storage.removeItem(LEGACY_EMPIRE_DB_STORAGE_KEY);
      storage.removeItem(EMPIRE_DB_STORAGE_KEY);
      storage.setItem(EMPIRE_DB_STORAGE_KEY, JSON.stringify(seed));
    } catch {
      // Ignore storage errors
    }
  }
  return seed;
}

export function getActiveUser(db: EmpireDatabase): EmpireUser | null {
  if (!db.activeUserId) return null;
  return db.users.find((u) => u.id === db.activeUserId) ?? null;
}

export function canAccessAdmin(user: EmpireUser | null): boolean {
  return Boolean(user && user.status === "active" && user.role === "admin");
}

export function canPublishWorldItem(user: EmpireUser | null): boolean {
  return Boolean(
    user &&
      user.status === "active" &&
      (user.role === "admin" || user.role === "creator" || user.role === "member"),
  );
}

export function authenticateUser(
  db: EmpireDatabase,
  email: string,
  password: string,
): { ok: true; db: EmpireDatabase; user: EmpireUser } | { ok: false; error: string } {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password.trim()) {
    return { ok: false, error: "Email and password are required." };
  }
  const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!user || user.password !== password) {
    return { ok: false, error: "Invalid email or password. Try a demo account below." };
  }
  if (user.status !== "active") {
    return { ok: false, error: "This account is currently suspended by an administrator." };
  }
  return {
    ok: true,
    user,
    db: { ...db, activeUserId: user.id },
  };
}

export function loginAsRole(
  db: EmpireDatabase,
  role: EmpireRole,
): { ok: true; db: EmpireDatabase; user: EmpireUser } | { ok: false; error: string } {
  const user = db.users.find((u) => u.role === role && u.status === "active");
  if (!user) {
    return { ok: false, error: `No active demo account found for role ${role}.` };
  }
  return {
    ok: true,
    user,
    db: { ...db, activeUserId: user.id },
  };
}

export function registerUser(
  db: EmpireDatabase,
  input: { name: string; email: string; password: string; role?: EmpireRole },
): { ok: true; db: EmpireDatabase; user: EmpireUser } | { ok: false; error: string } {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const password = input.password.trim();

  if (name.length < 2) {
    return { ok: false, error: "Display name must be at least 2 characters." };
  }
  if (!email.includes("@") || email.length < 5) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (password.length < 6) {
    return { ok: false, error: "Password must be at least 6 characters." };
  }
  if (db.users.some((u) => u.email.toLowerCase() === email)) {
    return { ok: false, error: "An account with this email already exists." };
  }

  const now = new Date().toISOString();
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 14);
  const newUser: EmpireUser = {
    id: makeId("usr", Date.now()),
    name,
    handle: `@${slug || "witness"}`,
    email,
    password,
    role: input.role ?? "member",
    status: "active",
    bio: "New citizen exploring the Nine Worlds of Empire of Light.",
    joinedWorldIds: ["moonwitness"],
    bookmarkedItemIds: [],
    createdAt: now,
  };

  return {
    ok: true,
    user: newUser,
    db: {
      ...db,
      activeUserId: newUser.id,
      users: [newUser, ...db.users],
      worlds: db.worlds.map((w) =>
        w.id === "moonwitness" ? { ...w, memberCount: w.memberCount + 1 } : w,
      ),
    },
  };
}

export function logoutUser(db: EmpireDatabase): EmpireDatabase {
  return { ...db, activeUserId: null };
}

export function toggleJoinWorld(
  db: EmpireDatabase,
  userId: string,
  worldId: string,
): EmpireDatabase {
  const user = db.users.find((u) => u.id === userId);
  if (!user) return db;
  const alreadyJoined = user.joinedWorldIds.includes(worldId);
  const nextJoined = alreadyJoined
    ? user.joinedWorldIds.filter((id) => id !== worldId)
    : [...user.joinedWorldIds, worldId];

  return {
    ...db,
    users: db.users.map((u) =>
      u.id === userId ? { ...u, joinedWorldIds: nextJoined } : u,
    ),
    worlds: db.worlds.map((w) =>
      w.id === worldId
        ? { ...w, memberCount: Math.max(0, w.memberCount + (alreadyJoined ? -1 : 1)) }
        : w,
    ),
  };
}

export function toggleBookmarkItem(
  db: EmpireDatabase,
  userId: string,
  itemId: string,
): EmpireDatabase {
  const user = db.users.find((u) => u.id === userId);
  if (!user) return db;
  const exists = user.bookmarkedItemIds.includes(itemId);
  const nextBookmarks = exists
    ? user.bookmarkedItemIds.filter((id) => id !== itemId)
    : [itemId, ...user.bookmarkedItemIds];

  return {
    ...db,
    users: db.users.map((u) =>
      u.id === userId ? { ...u, bookmarkedItemIds: nextBookmarks } : u,
    ),
  };
}

export function addWorldItem(
  db: EmpireDatabase,
  authorId: string,
  payload: { worldId: string; title: string; category: string; body: string },
): { ok: true; db: EmpireDatabase; item: EmpireWorldItem } | { ok: false; error: string } {
  const author = db.users.find((u) => u.id === authorId);
  if (!author || author.status !== "active") {
    return { ok: false, error: "Sign in with an active account to publish." };
  }
  const title = payload.title.trim();
  const body = payload.body.trim();
  if (title.length < 3) {
    return { ok: false, error: "Title must be at least 3 characters." };
  }
  if (body.length < 10) {
    return { ok: false, error: "Description must be at least 10 characters." };
  }
  const world = db.worlds.find((w) => w.id === payload.worldId);
  if (!world) {
    return { ok: false, error: "Selected world does not exist." };
  }

  const item: EmpireWorldItem = {
    id: makeId("wi", Date.now()),
    worldId: payload.worldId,
    title,
    category: payload.category || world.categories[0] || "General",
    body,
    authorId: author.id,
    authorName: author.name,
    votes: 1,
    status: "published",
    createdAt: new Date().toISOString(),
  };

  return {
    ok: true,
    item,
    db: {
      ...db,
      worldItems: [item, ...db.worldItems],
    },
  };
}

export function upvoteWorldItem(db: EmpireDatabase, itemId: string): EmpireDatabase {
  return {
    ...db,
    worldItems: db.worldItems.map((item) =>
      item.id === itemId ? { ...item, votes: item.votes + 1 } : item,
    ),
  };
}

export function createCommunityPost(
  db: EmpireDatabase,
  authorId: string,
  payload: { worldId: string; title: string; body: string },
): { ok: true; db: EmpireDatabase; post: EmpireCommunityPost } | { ok: false; error: string } {
  const author = db.users.find((u) => u.id === authorId);
  if (!author || author.status !== "active") {
    return { ok: false, error: "Sign in with an active account to create a post." };
  }
  const title = payload.title.trim();
  const body = payload.body.trim();
  if (title.length < 3) {
    return { ok: false, error: "Post title must be at least 3 characters." };
  }
  if (body.length < 10) {
    return { ok: false, error: "Post body must be at least 10 characters." };
  }

  const post: EmpireCommunityPost = {
    id: makeId("post", Date.now()),
    worldId: payload.worldId,
    authorId: author.id,
    authorName: author.name,
    authorRole: author.role,
    title,
    body,
    likedByIds: [author.id],
    status: "published",
    createdAt: new Date().toISOString(),
  };

  return {
    ok: true,
    post,
    db: {
      ...db,
      posts: [post, ...db.posts],
    },
  };
}

export function toggleLikePost(
  db: EmpireDatabase,
  userId: string,
  postId: string,
): EmpireDatabase {
  return {
    ...db,
    posts: db.posts.map((post) => {
      if (post.id !== postId) return post;
      const liked = post.likedByIds.includes(userId);
      return {
        ...post,
        likedByIds: liked
          ? post.likedByIds.filter((id) => id !== userId)
          : [...post.likedByIds, userId],
      };
    }),
  };
}

export function addCommentToPost(
  db: EmpireDatabase,
  authorId: string,
  postId: string,
  rawBody: string,
): { ok: true; db: EmpireDatabase; comment: EmpireComment } | { ok: false; error: string } {
  const author = db.users.find((u) => u.id === authorId);
  if (!author || author.status !== "active") {
    return { ok: false, error: "Sign in to reply to discussions." };
  }
  const body = rawBody.trim();
  if (body.length < 2) {
    return { ok: false, error: "Reply cannot be empty." };
  }
  const targetPost = db.posts.find((p) => p.id === postId);
  if (!targetPost) {
    return { ok: false, error: "Target post not found." };
  }

  const comment: EmpireComment = {
    id: makeId("cmt", Date.now()),
    postId,
    authorId: author.id,
    authorName: author.name,
    authorRole: author.role,
    body,
    createdAt: new Date().toISOString(),
  };

  const nextNotifications =
    targetPost.authorId !== author.id
      ? [
          {
            id: makeId("ntf", Date.now() + 1),
            userId: targetPost.authorId,
            type: "reply" as const,
            title: `${author.name} replied to your discussion`,
            body: body.slice(0, 110),
            targetRoute: { view: "community" as const, tab: "feed" as const, postId },
            read: false,
            createdAt: comment.createdAt,
          },
          ...db.notifications,
        ]
      : db.notifications;

  return {
    ok: true,
    comment,
    db: {
      ...db,
      comments: [...db.comments, comment],
      notifications: nextNotifications,
    },
  };
}

export function flagContentForModeration(
  db: EmpireDatabase,
  reporterId: string,
  payload: {
    sourceType: ModerationSourceType;
    targetId: string;
    targetTitle: string;
    worldId: string;
    reason: string;
  },
): { ok: true; db: EmpireDatabase; ticket: EmpireModerationTicket } | { ok: false; error: string } {
  const reporter = db.users.find((u) => u.id === reporterId);
  if (!reporter || reporter.status !== "active") {
    return { ok: false, error: "Sign in to submit a moderation report." };
  }
  const reason = payload.reason.trim();
  if (reason.length < 5) {
    return { ok: false, error: "Please provide a brief reason (at least 5 characters)." };
  }

  const ticket: EmpireModerationTicket = {
    id: makeId("mod", Date.now()),
    sourceType: payload.sourceType,
    targetId: payload.targetId,
    targetTitle: payload.targetTitle,
    worldId: payload.worldId,
    reason,
    reporterId: reporter.id,
    reporterName: reporter.name,
    status: "pending",
    caseStage: payload.sourceType === "civic-report" ? "investigating" : "new",
    createdAt: new Date().toISOString(),
  };

  const nextPosts =
    payload.sourceType === "post"
      ? db.posts.map((p) =>
          p.id === payload.targetId && p.status === "published"
            ? { ...p, status: "flagged" as PostStatus }
            : p,
        )
      : db.posts;

  const adminUsers = db.users.filter((u) => u.role === "admin" && u.status === "active");
  const adminAlerts: EmpireNotification[] = adminUsers.map((admin, idx) => ({
    id: makeId("ntf", Date.now() + idx + 2),
    userId: admin.id,
    type: "moderation",
    title: `New ${payload.sourceType} report: ${payload.targetTitle.slice(0, 48)}`,
    body: reason.slice(0, 120),
    targetRoute: { view: "admin", tab: "moderation" },
    read: false,
    createdAt: ticket.createdAt,
  }));

  return {
    ok: true,
    ticket,
    db: {
      ...db,
      posts: nextPosts,
      moderationQueue: [ticket, ...db.moderationQueue],
      notifications: [...adminAlerts, ...db.notifications],
    },
  };
}

export function updateUserProfile(
  db: EmpireDatabase,
  userId: string,
  patch: { name: string; bio: string },
): { ok: true; db: EmpireDatabase } | { ok: false; error: string } {
  const name = patch.name.trim();
  const bio = patch.bio.trim();
  if (name.length < 2) {
    return { ok: false, error: "Display name must be at least 2 characters." };
  }
  return {
    ok: true,
    db: {
      ...db,
      users: db.users.map((u) => (u.id === userId ? { ...u, name, bio } : u)),
      posts: db.posts.map((p) => (p.authorId === userId ? { ...p, authorName: name } : p)),
      comments: db.comments.map((c) =>
        c.authorId === userId ? { ...c, authorName: name } : c,
      ),
      worldItems: db.worldItems.map((wi) =>
        wi.authorId === userId ? { ...wi, authorName: name } : wi,
      ),
    },
  };
}

function appendAudit(
  db: EmpireDatabase,
  actor: EmpireUser,
  action: string,
  target: string,
  detail: string,
): EmpireAuditLog[] {
  const log: EmpireAuditLog = {
    id: makeId("aud", Date.now() + db.auditLogs.length),
    actorId: actor.id,
    actorName: actor.name,
    action,
    target,
    detail,
    createdAt: new Date().toISOString(),
  };
  return [log, ...db.auditLogs];
}

export function adminUpdateUser(
  db: EmpireDatabase,
  adminId: string,
  targetUserId: string,
  patch: { role?: EmpireRole; status?: EmpireUserStatus },
): { ok: true; db: EmpireDatabase } | { ok: false; error: string } {
  const admin = db.users.find((u) => u.id === adminId);
  if (!canAccessAdmin(admin ?? null)) {
    return { ok: false, error: "Administrator privileges required." };
  }
  const target = db.users.find((u) => u.id === targetUserId);
  if (!target) {
    return { ok: false, error: "User not found." };
  }
  if (target.id === admin!.id && patch.status === "suspended") {
    return { ok: false, error: "You cannot suspend your own active admin session." };
  }

  const nextRole = patch.role ?? target.role;
  const nextStatus = patch.status ?? target.status;

  return {
    ok: true,
    db: {
      ...db,
      users: db.users.map((u) =>
        u.id === targetUserId ? { ...u, role: nextRole, status: nextStatus } : u,
      ),
      auditLogs: appendAudit(
        db,
        admin!,
        "USER_UPDATED",
        target.email,
        `Updated role=${nextRole}, status=${nextStatus}.`,
      ),
    },
  };
}

export function adminCreateUser(
  db: EmpireDatabase,
  adminId: string,
  input: { name: string; email: string; role: EmpireRole },
): { ok: true; db: EmpireDatabase; user: EmpireUser } | { ok: false; error: string } {
  const admin = db.users.find((u) => u.id === adminId);
  if (!canAccessAdmin(admin ?? null)) {
    return { ok: false, error: "Administrator privileges required." };
  }
  const reg = registerUser(db, {
    name: input.name,
    email: input.email,
    password: "empire123",
    role: input.role,
  });
  if (!reg.ok) return reg;

  return {
    ok: true,
    user: reg.user,
    db: {
      ...reg.db,
      activeUserId: adminId,
      auditLogs: appendAudit(
        reg.db,
        admin!,
        "USER_CREATED",
        reg.user.email,
        `Provisioned demo user ${reg.user.name} with role ${reg.user.role}.`,
      ),
    },
  };
}

export function adminUpdateWorld(
  db: EmpireDatabase,
  adminId: string,
  worldId: string,
  patch: {
    status?: WorldOperationalStatus;
    tagline?: string;
    summaryEn?: string;
    summaryId?: string;
  },
): { ok: true; db: EmpireDatabase } | { ok: false; error: string } {
  const admin = db.users.find((u) => u.id === adminId);
  if (!canAccessAdmin(admin ?? null)) {
    return { ok: false, error: "Administrator privileges required." };
  }
  const world = db.worlds.find((w) => w.id === worldId);
  if (!world) {
    return { ok: false, error: "World not found." };
  }
  const nextStatus = patch.status ?? world.status;
  const nextTagline = patch.tagline !== undefined ? patch.tagline.trim() || world.tagline : world.tagline;
  const nextSummaryEn =
    patch.summaryEn !== undefined ? patch.summaryEn.trim() || world.summaryEn : world.summaryEn;
  const nextSummaryId =
    patch.summaryId !== undefined ? patch.summaryId.trim() || world.summaryId : world.summaryId;

  return {
    ok: true,
    db: {
      ...db,
      worlds: db.worlds.map((w) =>
        w.id === worldId
          ? {
              ...w,
              status: nextStatus,
              tagline: nextTagline,
              summaryEn: nextSummaryEn,
              summaryId: nextSummaryId,
            }
          : w,
      ),
      auditLogs: appendAudit(
        db,
        admin!,
        "WORLD_UPDATED",
        `${world.num} ${world.name}`,
        `Set status=${nextStatus}; tagline="${nextTagline}".`,
      ),
    },
  };
}

export function adminResolveModeration(
  db: EmpireDatabase,
  adminId: string,
  ticketId: string,
  decision: "approved" | "removed",
  note: string,
): { ok: true; db: EmpireDatabase } | { ok: false; error: string } {
  const admin = db.users.find((u) => u.id === adminId);
  if (!canAccessAdmin(admin ?? null)) {
    return { ok: false, error: "Administrator privileges required." };
  }
  const ticket = db.moderationQueue.find((t) => t.id === ticketId);
  if (!ticket) {
    return { ok: false, error: "Moderation ticket not found." };
  }

  const now = new Date().toISOString();
  const cleanNote =
    note.trim() ||
    (decision === "approved"
      ? "Reviewed and approved for public visibility."
      : "Removed from public feed under Protection Charter.");

  const nextPosts =
    ticket.sourceType === "post"
      ? db.posts.map((p) =>
          p.id === ticket.targetId
            ? { ...p, status: (decision === "approved" ? "published" : "removed") as PostStatus }
            : p,
        )
      : db.posts;

  const nextItems =
    ticket.sourceType === "world-item" && decision === "removed"
      ? db.worldItems.map((wi) =>
          wi.id === ticket.targetId ? { ...wi, status: "archived" as const } : wi,
        )
      : db.worldItems;

  const resolutionNotification: EmpireNotification = {
    id: makeId("ntf", Date.now() + 5),
    userId: ticket.reporterId,
    type: "moderation",
    title:
      decision === "approved"
        ? `Report reviewed: ${ticket.targetTitle.slice(0, 42)}`
        : `Content removed: ${ticket.targetTitle.slice(0, 42)}`,
    body: cleanNote,
    targetRoute: { view: "world", worldId: "angel-with-shotgun" },
    read: false,
    createdAt: now,
  };

  return {
    ok: true,
    db: {
      ...db,
      posts: nextPosts,
      worldItems: nextItems,
      moderationQueue: db.moderationQueue.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: decision,
              caseStage: "verified" as CivicCaseStage,
              resolutionNote: cleanNote,
              resolvedBy: admin!.name,
              resolvedAt: now,
            }
          : t,
      ),
      notifications: [resolutionNotification, ...db.notifications],
      auditLogs: appendAudit(
        db,
        admin!,
        decision === "approved" ? "MODERATION_APPROVED" : "MODERATION_REMOVED",
        ticket.targetTitle,
        cleanNote,
      ),
    },
  };
}

// =============================================================================
// MW5–MW10: Locale, Notifications, 9-World Studios, Search, Analytics & Backup
// =============================================================================

export function setEmpireLocale(
  db: EmpireDatabase,
  locale: EmpireLocale,
): EmpireDatabase {
  return {
    ...db,
    preferences: {
      ...db.preferences,
      locale,
    },
  };
}

export function markNotificationRead(
  db: EmpireDatabase,
  notificationId: string,
): EmpireDatabase {
  return {
    ...db,
    notifications: db.notifications.map((n) =>
      n.id === notificationId ? { ...n, read: true } : n,
    ),
  };
}

export function markAllNotificationsRead(
  db: EmpireDatabase,
  userId: string,
): EmpireDatabase {
  return {
    ...db,
    notifications: db.notifications.map((n) =>
      n.userId === userId ? { ...n, read: true } : n,
    ),
  };
}

export function getUserXpAndLevel(
  db: EmpireDatabase,
  userId: string,
): { xp: number; level: number; nextLevelXp: number; completedSteps: string[] } {
  const xp = db.userProgress.xpByUserId[userId] ?? 0;
  const level = Math.floor(xp / 100) + 1;
  const nextLevelXp = level * 100;
  const completedSteps = db.userProgress.completedQuestStepsByUserId[userId] ?? [];
  return { xp, level, nextLevelXp, completedSteps };
}

export function toggleQuestStep(
  db: EmpireDatabase,
  userId: string,
  itemId: string,
  stepIndex: number,
): EmpireDatabase {
  const user = db.users.find((u) => u.id === userId);
  if (!user) return db;
  const key = `${itemId}:${stepIndex}`;
  const currentSteps = db.userProgress.completedQuestStepsByUserId[userId] ?? [];
  const exists = currentSteps.includes(key);
  const nextSteps = exists
    ? currentSteps.filter((k) => k !== key)
    : [...currentSteps, key];
  const currentXp = db.userProgress.xpByUserId[userId] ?? 0;
  const nextXp = Math.max(0, currentXp + (exists ? -25 : 25));

  return {
    ...db,
    userProgress: {
      ...db.userProgress,
      xpByUserId: {
        ...db.userProgress.xpByUserId,
        [userId]: nextXp,
      },
      completedQuestStepsByUserId: {
        ...db.userProgress.completedQuestStepsByUserId,
        [userId]: nextSteps,
      },
    },
  };
}

export function saveCanonAnnotation(
  db: EmpireDatabase,
  userId: string,
  itemId: string,
  rawNote: string,
): EmpireDatabase {
  const note = rawNote.trim().slice(0, 1200);
  const existing = db.userProgress.canonAnnotationsByUserId[userId] ?? {};
  return {
    ...db,
    userProgress: {
      ...db.userProgress,
      canonAnnotationsByUserId: {
        ...db.userProgress.canonAnnotationsByUserId,
        [userId]: {
          ...existing,
          [itemId]: note,
        },
      },
    },
  };
}

export function addKnowledgeBranch(
  db: EmpireDatabase,
  authorId: string,
  parentNodeId: string | null,
  title: string,
  body: string,
): { ok: true; db: EmpireDatabase; item: EmpireWorldItem } | { ok: false; error: string } {
  const res = addWorldItem(db, authorId, {
    worldId: "sidra",
    title,
    category: "Branch",
    body,
  });
  if (!res.ok) return res;
  const updatedItem: EmpireWorldItem = {
    ...res.item,
    parentNodeId,
  };
  return {
    ok: true,
    item: updatedItem,
    db: {
      ...res.db,
      worldItems: res.db.worldItems.map((wi) =>
        wi.id === updatedItem.id ? updatedItem : wi,
      ),
    },
  };
}

export function advanceCivicCaseStage(
  db: EmpireDatabase,
  actorId: string,
  ticketId: string,
  stage: CivicCaseStage,
): { ok: true; db: EmpireDatabase } | { ok: false; error: string } {
  const actor = db.users.find((u) => u.id === actorId);
  if (!canAccessAdmin(actor ?? null)) {
    return { ok: false, error: "Administrator privileges required to move civic case stages." };
  }
  const ticket = db.moderationQueue.find((t) => t.id === ticketId);
  if (!ticket) {
    return { ok: false, error: "Civic case not found." };
  }
  if (stage === "verified" && ticket.status === "pending") {
    return adminResolveModeration(
      db,
      actorId,
      ticketId,
      "approved",
      "Verified via World 09 Civic Protection Case Board.",
    );
  }
  return {
    ok: true,
    db: {
      ...db,
      moderationQueue: db.moderationQueue.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              caseStage: stage,
              status: stage === "verified" ? t.status : "pending",
            }
          : t,
      ),
      auditLogs: appendAudit(
        db,
        actor!,
        "CIVIC_CASE_MOVED",
        ticket.targetTitle,
        `Updated civic board stage to ${stage}.`,
      ),
    },
  };
}

export function sanitizeSafeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("#") || trimmed.startsWith("/")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export interface EmpireSearchHit {
  id: string;
  group: "worlds" | "items" | "posts" | "users" | "docs";
  title: string;
  subtitle: string;
  route: EmpireAppRoute;
}

export function searchAcrossEmpire(
  db: EmpireDatabase,
  rawQuery: string,
  docsSections: readonly { id: string; label: string; title: string }[] = [],
  limitPerGroup = 5,
): EmpireSearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  const hits: EmpireSearchHit[] = [];

  // Worlds
  const worldHits = db.worlds
    .filter(
      (w) =>
        !q ||
        w.name.toLowerCase().includes(q) ||
        w.num.includes(q) ||
        w.tagline.toLowerCase().includes(q) ||
        w.summaryEn.toLowerCase().includes(q) ||
        w.summaryId.toLowerCase().includes(q),
    )
    .slice(0, q ? limitPerGroup : 4)
    .map<EmpireSearchHit>((w) => ({
      id: `world:${w.id}`,
      group: "worlds",
      title: `${w.num} ${w.name}`,
      subtitle: w.tagline,
      route: { view: "world", worldId: w.id },
    }));
  hits.push(...worldHits);

  // World items
  const worldLookup = new Map(db.worlds.map((w) => [w.id, w]));
  const itemHits = db.worldItems
    .filter((item) => {
      if (item.status !== "published") return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.body.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.authorName.toLowerCase().includes(q)
      );
    })
    .slice(0, q ? limitPerGroup : 4)
    .map<EmpireSearchHit>((item) => {
      const world = worldLookup.get(item.worldId);
      return {
        id: `item:${item.id}`,
        group: "items",
        title: item.title,
        subtitle: `${world ? `${world.num} ${world.name}` : item.worldId} · ${item.category}`,
        route: { view: "world", worldId: item.worldId, itemId: item.id },
      };
    });
  hits.push(...itemHits);

  // Community posts
  const postHits = db.posts
    .filter((post) => {
      if (post.status === "removed") return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.body.toLowerCase().includes(q) ||
        post.authorName.toLowerCase().includes(q)
      );
    })
    .slice(0, q ? limitPerGroup : 3)
    .map<EmpireSearchHit>((post) => ({
      id: `post:${post.id}`,
      group: "posts",
      title: post.title,
      subtitle: `${post.authorName} · ${post.likedByIds.length} supports`,
      route: { view: "community", tab: "feed", postId: post.id },
    }));
  hits.push(...postHits);

  // Citizens
  if (q) {
    const userHits = db.users
      .filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.handle.toLowerCase().includes(q) ||
          u.role.toLowerCase().includes(q),
      )
      .slice(0, limitPerGroup)
      .map<EmpireSearchHit>((u) => ({
        id: `user:${u.id}`,
        group: "users",
        title: `${u.name} (${u.handle})`,
        subtitle: `${u.role} · ${u.joinedWorldIds.length} worlds`,
        route: { view: "community", tab: "profile" },
      }));
    hits.push(...userHits);
  }

  // DOCS sections
  const docHits = docsSections
    .filter(
      (sec) =>
        !q ||
        sec.label.toLowerCase().includes(q) ||
        sec.title.toLowerCase().includes(q) ||
        sec.id.toLowerCase().includes(q),
    )
    .slice(0, q ? limitPerGroup : 3)
    .map<EmpireSearchHit>((sec) => ({
      id: `doc:${sec.id}`,
      group: "docs",
      title: sec.label,
      subtitle: sec.title,
      route: { view: "docs", sectionId: sec.id },
    }));
  hits.push(...docHits);

  return hits;
}

export interface EmpireStats {
  totalUsers: number;
  activeUsers: number;
  liveWorlds: number;
  featuredWorlds: number;
  totalWorldItems: number;
  publishedPosts: number;
  totalComments: number;
  pendingModeration: number;
}

export function computeEmpireStats(db: EmpireDatabase): EmpireStats {
  return {
    totalUsers: db.users.length,
    activeUsers: db.users.filter((u) => u.status === "active").length,
    liveWorlds: db.worlds.filter((w) => w.status !== "maintenance").length,
    featuredWorlds: db.worlds.filter((w) => w.status === "featured").length,
    totalWorldItems: db.worldItems.filter((i) => i.status === "published").length,
    publishedPosts: db.posts.filter((p) => p.status !== "removed").length,
    totalComments: db.comments.length,
    pendingModeration: db.moderationQueue.filter((t) => t.status === "pending").length,
  };
}

export interface WorldAnalyticsRow {
  worldId: string;
  num: string;
  name: string;
  status: WorldOperationalStatus;
  members: number;
  items: number;
  posts: number;
  totalVotes: number;
}

export interface EmpireAnalytics {
  worlds: WorldAnalyticsRow[];
  roles: { role: EmpireRole; count: number; percent: number }[];
  moderation: {
    total: number;
    pending: number;
    approved: number;
    removed: number;
    resolutionRatePercent: number;
  };
  topCitizens: {
    userId: string;
    name: string;
    role: EmpireRole;
    xp: number;
    level: number;
  }[];
}

export function computeEmpireAnalytics(db: EmpireDatabase): EmpireAnalytics {
  const worlds: WorldAnalyticsRow[] = db.worlds.map((world) => {
    const items = db.worldItems.filter(
      (i) => i.worldId === world.id && i.status === "published",
    );
    const posts = db.posts.filter(
      (p) => p.worldId === world.id && p.status !== "removed",
    );
    const totalVotes = items.reduce((sum, item) => sum + item.votes, 0);
    return {
      worldId: world.id,
      num: world.num,
      name: world.name,
      status: world.status,
      members: world.memberCount,
      items: items.length,
      posts: posts.length,
      totalVotes,
    };
  });

  const totalUsers = Math.max(1, db.users.length);
  const roleOrder: EmpireRole[] = ["admin", "creator", "member"];
  const roles = roleOrder.map((role) => {
    const count = db.users.filter((u) => u.role === role).length;
    return {
      role,
      count,
      percent: Math.round((count / totalUsers) * 100),
    };
  });

  const totalMod = db.moderationQueue.length;
  const pending = db.moderationQueue.filter((t) => t.status === "pending").length;
  const approved = db.moderationQueue.filter((t) => t.status === "approved").length;
  const removed = db.moderationQueue.filter((t) => t.status === "removed").length;
  const resolutionRatePercent =
    totalMod === 0 ? 100 : Math.round(((approved + removed) / totalMod) * 100);

  const topCitizens = db.users
    .map((u) => {
      const { xp, level } = getUserXpAndLevel(db, u.id);
      return { userId: u.id, name: u.name, role: u.role, xp, level };
    })
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 5);

  return {
    worlds,
    roles,
    moderation: {
      total: totalMod,
      pending,
      approved,
      removed,
      resolutionRatePercent,
    },
    topCitizens,
  };
}

const MAX_IMPORT_BYTES = 512_000;

export function exportEmpireSnapshot(db: EmpireDatabase): string {
  return JSON.stringify(
    {
      schema: "moonwitness.empire.snapshot",
      exportedAt: new Date().toISOString(),
      data: db,
    },
    null,
    2,
  );
}

export function validateAndImportEmpireSnapshot(
  rawJson: string,
): { ok: true; db: EmpireDatabase } | { ok: false; error: string } {
  if (!rawJson || rawJson.length > MAX_IMPORT_BYTES) {
    return {
      ok: false,
      error: "Snapshot JSON is empty or exceeds the 500 KB safety limit.",
    };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: "Invalid JSON syntax. Unable to parse snapshot." };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, error: "Snapshot root must be a JSON object." };
  }

  const envelope = parsed as Record<string, unknown>;
  const candidate =
    envelope.schema === "moonwitness.empire.snapshot" &&
    envelope.data &&
    typeof envelope.data === "object"
      ? (envelope.data as Partial<EmpireDatabase>)
      : (envelope as Partial<EmpireDatabase>);

  if (
    !Array.isArray(candidate.users) ||
    candidate.users.length === 0 ||
    candidate.users.length > 200
  ) {
    return { ok: false, error: "Snapshot must contain 1–200 valid user records." };
  }
  if (
    !Array.isArray(candidate.worlds) ||
    repairEmpireWorlds(candidate.worlds).length === 0
  ) {
    return {
      ok: false,
      error: "Snapshot must contain at least one valid Empire World.",
    };
  }
  if (
    !Array.isArray(candidate.worldItems) ||
    !Array.isArray(candidate.posts) ||
    !Array.isArray(candidate.comments)
  ) {
    return {
      ok: false,
      error: "Snapshot is missing required worldItems, posts, or comments arrays.",
    };
  }

  const migrated = migrateEmpireDbV1ToV2(candidate);
  return { ok: true, db: migrated };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  // Neutralize spreadsheet formula triggers on untrusted cells
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replaceAll('"', '""')}"`;
  }
  return safe;
}

export function exportAuditLogsCsv(db: EmpireDatabase): string {
  const header = ["ID", "Timestamp", "Actor", "Action", "Target", "Detail"];
  const rows = db.auditLogs.map((log) => [
    log.id,
    log.createdAt,
    log.actorName,
    log.action,
    log.target,
    log.detail,
  ]);
  return [header, ...rows]
    .map((row) => row.map(escapeCsvCell).join(","))
    .join("\n");
}

export function exportWorldMetricsCsv(db: EmpireDatabase): string {
  const analytics = computeEmpireAnalytics(db);
  const header = ["Num", "World", "Status", "Members", "Entries", "Posts", "TotalVotes"];
  const rows = analytics.worlds.map((w) => [
    w.num,
    w.name,
    w.status,
    w.members,
    w.items,
    w.posts,
    w.totalVotes,
  ]);
  return [header, ...rows]
    .map((row) => row.map(escapeCsvCell).join(","))
    .join("\n");
}

export type EmpireAppRoute =
  | { view: "portal" }
  | { view: "world"; worldId: string; itemId?: string }
  | { view: "community"; tab?: "feed" | "discussions" | "profile"; postId?: string }
  | {
      view: "admin";
      tab?: "overview" | "analytics" | "users" | "worlds" | "moderation" | "audit";
    }
  | { view: "docs"; sectionId?: string };

export function parseEmpireHash(hash: string): EmpireAppRoute {
  const clean = hash.replace(/^#/, "").trim();
  if (!clean) {
    return { view: "docs", sectionId: "foundations" };
  }
  if (clean === "portal" || clean === "top") {
    return { view: "portal" };
  }
  if (clean.startsWith("world/")) {
    const parts = clean.slice("world/".length).split("/").filter(Boolean);
    const worldId = parts[0];
    const resolvedWorldId = PURE_WORLD_SEEDS.some((w) => w.id === worldId)
      ? worldId
      : PURE_WORLD_SEEDS[0].id;
    if (parts[1] === "item" && parts[2]) {
      return { view: "world", worldId: resolvedWorldId, itemId: parts[2] };
    }
    return { view: "world", worldId: resolvedWorldId };
  }
  if (clean === "community" || clean.startsWith("community/")) {
    const parts = clean.split("/").filter(Boolean);
    if (parts[1] === "post" && parts[2]) {
      return { view: "community", tab: "feed", postId: parts[2] };
    }
    const sub = parts[1];
    const tab =
      sub === "discussions" || sub === "profile" || sub === "feed" ? sub : "feed";
    return { view: "community", tab };
  }
  if (clean === "admin" || clean.startsWith("admin/")) {
    const sub = clean.split("/")[1];
    const tab =
      sub === "analytics" ||
      sub === "users" ||
      sub === "worlds" ||
      sub === "moderation" ||
      sub === "audit" ||
      sub === "overview"
        ? sub
        : "overview";
    return { view: "admin", tab };
  }
  if (clean === "docs") {
    return { view: "docs", sectionId: "foundations" };
  }
  return { view: "docs", sectionId: clean };
}

export function serializeEmpireRoute(route: EmpireAppRoute): string {
  switch (route.view) {
    case "portal":
      return "";
    case "world":
      return route.itemId
        ? `#world/${route.worldId}/item/${route.itemId}`
        : `#world/${route.worldId}`;
    case "community":
      if (route.postId) {
        return `#community/post/${route.postId}`;
      }
      return route.tab && route.tab !== "feed"
        ? `#community/${route.tab}`
        : "#community";
    case "admin":
      return route.tab && route.tab !== "overview" ? `#admin/${route.tab}` : "#admin";
    case "docs":
      return route.sectionId ? `#${route.sectionId}` : "#foundations";
  }
}
