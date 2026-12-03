import {
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
  type SVGProps,
} from "react";
import {
  DEFAULT_SKIN_ID,
  themeRegistry,
  type SkinDensity,
  type SkinId,
} from "@moonwitness/ui/themes";
import {
  ActivityIcon,
  AddIcon,
  ArrowRightIcon,
  AttachmentIcon,
  CalendarIcon,
  CompanyIcon,
  DeleteIcon,
  EditIcon,
  FilterIcon,
  ModelIcon,
  SearchIcon,
  SecurityIcon,
  SettingsIcon,
  UserIcon,
  ArrowLeftIcon,
  BookmarkIcon,
  CheckCircleIcon,
  ClockIcon,
  FileSpreadsheetIcon,
  HistoryIcon,
  SendIcon,
  SignalOffIcon,
  SmartphoneIcon,
} from "@moonwitness/ui/icons";
import { Avatar } from "@moonwitness/ui/components/avatar";
import { Badge } from "@moonwitness/ui/components/badge";
import { Checkbox } from "@moonwitness/ui/components/checkbox";
import { Button } from "@moonwitness/ui/components/button";
import { CopyButton } from "@moonwitness/ui/components/copy-button";
import { ArtworkFrame } from "@moonwitness/ui/components/artwork-frame";
import homeHeroDesktop from "@moonwitness/assets/illustrations/home-hero-desktop.webp";
import homeHeroMobile from "@moonwitness/assets/illustrations/home-hero-mobile.webp";
import lockupDark from "@moonwitness/assets/brand/moonwitness-lockup-dark.svg";
import lockupLight from "@moonwitness/assets/brand/moonwitness-lockup-light.svg";
import symbolDark from "@moonwitness/assets/brand/moonwitness-symbol-dark.svg";
import crownYellow from "@moonwitness/assets/illustrations/allah-brand/allah-asset-crown-yellow.png";
import tornEdgeTopUrl from "@moonwitness/assets/materials/torn-edge-top.svg";
import tornCornerTlUrl from "@moonwitness/assets/materials/torn-corner-tl.svg";
import brushStripShortUrl from "@moonwitness/assets/materials/brush-strip-short.svg";
import paperNoteUrl from "@moonwitness/assets/materials/paper-note.svg";
import tapeStripUrl from "@moonwitness/assets/materials/tape-strip.svg";
import foldedCornerUrl from "@moonwitness/assets/materials/folded-corner.svg";
import stampOutlineUrl from "@moonwitness/assets/materials/stamp-outline.svg";
import inkSplatterSmUrl from "@moonwitness/assets/materials/ink-splatter-sm.svg";
import tileHalftoneUrl from "@moonwitness/assets/materials/tile-halftone.svg";
import scuffedBorderUrl from "@moonwitness/assets/materials/scuffed-border.svg";
import { MetricTile } from "@moonwitness/ui/components/metric-tile";
import { CharacterPreview } from "@moonwitness/ui/components/character-preview";
import {
  parseEmpireHash,
  serializeEmpireRoute,
  type EmpireAppRoute,
} from "./empireDb.js";
import { EmpireStoreProvider } from "./EmpireStoreContext.js";
import { EmpireAuthDialog } from "./EmpireAuthDialog.js";
import { EmpireWorldWorkspace } from "./EmpireWorldWorkspace.js";
import { EmpireCommunityApp } from "./EmpireCommunityApp.js";
import { EmpireAdminDashboard } from "./EmpireAdminDashboard.js";
import { EmpireCommandPalette } from "./EmpireCommandPalette.js";
import { EmpireNotificationsDrawer } from "./EmpireNotificationsDrawer.js";
import { SectionErrorBoundary } from "./SectionErrorBoundary.js";
import { SkipLink } from "./SkipLink.js";
import { EmpireMobileBottomNav } from "./EmpireMobileBottomNav.js";
import { OfflineIndicator } from "./usePwaInstall.js";
import { SdkQuickstartSection } from "./SdkQuickstartSection.js";
import { ExampleCopyButton } from "./ExampleCopyButton.js";
import { applyGenreDnaAttribute, type GenreDnaPreset } from "@moonwitness/ui/themes";
import { AnimatedStudioShowcase } from "./AnimatedStudioShowcase.js";
import { VisualUniverseStudio } from "./VisualUniverseStudio.js";
import { CorePrimitivesShowcase } from "./CorePrimitivesShowcase.js";
import { TokenExportPanel } from "./TokenExportPanel.js";
import { EMPIRE_STICKER_PACK } from "./empireStickerPack.js";
const PixelFxProvider = lazy(() =>
  import("@moonwitness/ui/pixelfx").then((mod) => ({
    default: mod.PixelFxProvider,
  })),
);
const PixelFxTransitionCurtain = lazy(() =>
  import("@moonwitness/ui/pixelfx").then((mod) => ({
    default: mod.PixelFxTransitionCurtain,
  })),
);
import {
  clearSectionViews,
  getMostViewedSections,
  readSectionViews,
  recordSectionView,
  type SectionViewCounts,
} from "./viewTracker.js";
import idleFrameOne from "@moonwitness/assets/animation/crew-01-idle/crew-01-idle-frame-01.svg";
import idleFrameTwo from "@moonwitness/assets/animation/crew-01-idle/crew-01-idle-frame-02.svg";
import hairFrameOne from "@moonwitness/assets/animation/crew-01-hair/crew-01-hair-move-frame-01.svg";
import hairFrameTwo from "@moonwitness/assets/animation/crew-01-hair/crew-01-hair-move-frame-02.svg";
import walkFrameOne from "@moonwitness/assets/animation/crew-01-walk/crew-01-walk-frame-01.svg";
import walkFrameTwo from "@moonwitness/assets/animation/crew-01-walk/crew-01-walk-frame-02.svg";
const SceneLab = lazy(() =>
  import("./SceneLab.js").then((mod) => ({ default: mod.SceneLab })),
);
const ComicLab = lazy(() =>
  import("./ComicLab.js").then((mod) => ({ default: mod.ComicLab })),
);
const FXLab = lazy(() =>
  import("./FXLab.js").then((mod) => ({ default: mod.FXLab })),
);
const AssetBrowser = lazy(() =>
  import("./AssetBrowser.js").then((mod) => ({ default: mod.AssetBrowser })),
);
const AssetDiagnostics = lazy(() =>
  import("./AssetDiagnostics.js").then((mod) => ({
    default: mod.AssetDiagnostics,
  })),
);
const ExtendedControlsLab = lazy(() =>
  import("./ExtendedControlsLab.js").then((mod) => ({
    default: mod.ExtendedControlsLab,
  })),
);
const ChartsShowcase = lazy(() =>
  import("./ExtendedControlsLab.js").then((mod) => ({
    default: mod.ChartsShowcase,
  })),
);
const BoardProofShowcase = lazy(() =>
  import("./ExtendedControlsLab.js").then((mod) => ({
    default: mod.BoardProofShowcase,
  })),
);
const WorkbenchProofShowcase = lazy(() =>
  import("./ExtendedControlsLab.js").then((mod) => ({
    default: mod.WorkbenchProofShowcase,
  })),
);
const AuthCoverageShowcase = lazy(() =>
  import("./ExtendedControlsLab.js").then((mod) => ({
    default: mod.AuthCoverageShowcase,
  })),
);
const IntegrationCoverageShowcase = lazy(() =>
  import("./ExtendedControlsLab.js").then((mod) => ({
    default: mod.IntegrationCoverageShowcase,
  })),
);
const RequestCoverageShowcase = lazy(() =>
  import("./ExtendedControlsLab.js").then((mod) => ({
    default: mod.RequestCoverageShowcase,
  })),
);
const OrmStorageCoverageShowcase = lazy(() =>
  import("./ExtendedControlsLab.js").then((mod) => ({
    default: mod.OrmStorageCoverageShowcase,
  })),
);
const AiCoverageShowcase = lazy(() =>
  import("./ExtendedControlsLab.js").then((mod) => ({
    default: mod.AiCoverageShowcase,
  })),
);
const ComponentPlayground = lazy(() =>
  import("./ComponentPlayground.js").then((mod) => ({ default: mod.ComponentPlayground })),
);
const AnimeFxLab = lazy(() =>
  import("./AnimeFxLab.js").then((mod) => ({ default: mod.AnimeFxLab })),
);
const EmpireOfLightHero = lazy(() =>
  import("./EmpireOfLightHero.js").then((mod) => ({ default: mod.EmpireOfLightHero })),
);
import { PaperNote } from "@moonwitness/ui/components/paper-note";
import { SectionRibbon } from "@moonwitness/ui/components/section-ribbon";
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@moonwitness/ui/components/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@moonwitness/ui/components/dropdown-menu";
import { EmptyState } from "@moonwitness/ui/components/empty-state";
import { Field } from "@moonwitness/ui/components/field";
import { Input } from "@moonwitness/ui/components/input";
import {
  KanbanBoard,
  type KanbanColumn,
} from "@moonwitness/ui/components/kanban-board";
import {
  FilterFacetBar,
  type FilterFacet,
} from "@moonwitness/ui/components/filter-facet-bar";
import { PageHeader } from "@moonwitness/ui/components/page-header";
import { Pagination } from "@moonwitness/ui/components/pagination";
import { Panel } from "@moonwitness/ui/components/panel";
import { SelectField } from "@moonwitness/ui/components/select-field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@moonwitness/ui/components/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@moonwitness/ui/components/command";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@moonwitness/ui/components/popover";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@moonwitness/ui/components/sheet";
import { Switch } from "@moonwitness/ui/components/switch";
import { Textarea } from "@moonwitness/ui/components/textarea";
import { Skeleton } from "@moonwitness/ui/components/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@moonwitness/ui/components/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@moonwitness/ui/components/tabs";
import { toast, ToastHost } from "@moonwitness/ui/components/toast";
import {
  SoundProvider,
  SoundToggle,
  useSfx,
} from "@moonwitness/ui/components/audio";
import {
  AnimeImpactBurst,
  DecorativeMotif,
  Doodle,
  GrungeCanvas,
  GrungeDivider,
  GrungeStamp,
  InkUnderline,
  LiveIndicator,
  LoadingProgress,
  LoadingSpinner,
  MangaPanel,
  SignalOrbit,
  SpeechBubble,
  SpeedLines,
  ZineSticker,
  type DecorativeMotifKind,
} from "@moonwitness/ui/components/effects";
import { Toolbar } from "@moonwitness/ui/components/toolbar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@moonwitness/ui/components/tooltip";

const initialKanbanColumns: readonly KanbanColumn[] = [
  {
    id: "draft",
    title: "Draft",
    count: 2,
    cards: [
      {
        id: "opening-scene",
        title: "Opening scene",
        detail: "Editorial · Contoh desain",
      },
      {
        id: "field-interview",
        title: "Field interview",
        detail: "Research · Contoh desain",
      },
    ],
  },
  {
    id: "review",
    title: "In review",
    count: 1,
    cards: [
      {
        id: "closing-signal",
        title: "Closing signal",
        detail: "Review · Contoh desain",
      },
    ],
  },
  {
    id: "approved",
    title: "Approved",
    count: 0,
    emptyState: "No sample stories approved",
  },
];

const initialFacets: readonly FilterFacet[] = [
  { id: "owner", label: "Owner", value: "Editorial" },
  { id: "status", label: "Status", value: "Active" },
];

const iconSamples: {
  Component: ComponentType<SVGProps<SVGSVGElement>>;
  label: string;
}[] = [
  { Component: ActivityIcon, label: "Activity" },
  { Component: AddIcon, label: "Add" },
  { Component: AttachmentIcon, label: "Attachment" },
  { Component: CalendarIcon, label: "Calendar" },
  { Component: CompanyIcon, label: "Company" },
  { Component: DeleteIcon, label: "Delete" },
  { Component: EditIcon, label: "Edit" },
  { Component: FilterIcon, label: "Filter" },
  { Component: ModelIcon, label: "Model" },
  { Component: SearchIcon, label: "Search" },
  { Component: SecurityIcon, label: "Security" },
  { Component: SettingsIcon, label: "Settings" },
  { Component: UserIcon, label: "User" },
];

const iconScaleSizes = [16, 20, 24, 32] as const;

const iconScaleSamples: {
  Component: ComponentType<SVGProps<SVGSVGElement>>;
  label: string;
}[] = [
  { Component: ArrowLeftIcon, label: "ArrowLeft" },
  { Component: BookmarkIcon, label: "Bookmark" },
  { Component: CheckCircleIcon, label: "CheckCircle" },
  { Component: ClockIcon, label: "Clock" },
  { Component: FileSpreadsheetIcon, label: "FileSpreadsheet" },
  { Component: HistoryIcon, label: "History" },
  { Component: SendIcon, label: "Send" },
  { Component: SignalOffIcon, label: "SignalOff" },
  { Component: SmartphoneIcon, label: "Smartphone" },
];

const materialAssets = [
  { name: "torn-edge-top.svg", src: tornEdgeTopUrl },
  { name: "torn-corner-tl.svg", src: tornCornerTlUrl },
  { name: "brush-strip-short.svg", src: brushStripShortUrl },
  { name: "paper-note.svg", src: paperNoteUrl },
  { name: "tape-strip.svg", src: tapeStripUrl },
  { name: "folded-corner.svg", src: foldedCornerUrl },
  { name: "stamp-outline.svg", src: stampOutlineUrl },
  { name: "ink-splatter-sm.svg", src: inkSplatterSmUrl },
  { name: "tile-halftone.svg", src: tileHalftoneUrl },
  { name: "scuffed-border.svg", src: scuffedBorderUrl },
] as const;

const doodleKinds = ["star", "bolt", "smiley", "arrow", "crown"] as const;

const motifKinds: readonly DecorativeMotifKind[] = [
  "underline",
  "cross-out",
  "orbit",
  "globe-grid",
  "moon-phases",
  "eye-target",
];

function Example({
  title,
  description,
  wide = false,
  children,
}: {
  title: string;
  description: string;
  wide?: boolean;
  children: ReactNode;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  return (
    <article
      className={
        wide ? "catalog-example catalog-example-wide" : "catalog-example"
      }
    >
      <div className="catalog-example-copy">
        <h3>{title}</h3>
        <p>{description}</p>
        <ExampleCopyButton title={title} stageRef={stageRef} />
      </div>
      <div className="catalog-example-stage" ref={stageRef}>
        {children}
      </div>
    </article>
  );
}

function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section
      className="catalog-section"
      id={id}
      aria-labelledby={`${id}-heading`}
    >
      <header className="catalog-section-heading">
        <p className="catalog-kicker">COMPONENT SET</p>
        <h2 id={`${id}-heading`}>{title}</h2>
        <p>{description}</p>
      </header>
      <div className="catalog-examples">{children}</div>
    </section>
  );
}

type CatalogSectionDefinition = {
  label: string;
  title: string;
  description: string;
  loading: "eager" | "lazy";
  renderer: () => ReactNode;
};

type RegisteredCatalogSection = CatalogSectionDefinition & {
  id: string;
  order: number;
};

function createCatalogSectionRegistry(
  definitions: Record<string, CatalogSectionDefinition>,
): RegisteredCatalogSection[] {
  return Object.entries(definitions).map(([id, definition], order) => ({
    id,
    order,
    ...definition,
  }));
}

function resolveCatalogSectionHash(
  hash: string,
  sections: readonly RegisteredCatalogSection[],
): string | null {
  let id = hash.replace(/^#/u, "");
  try {
    id = decodeURIComponent(id);
  } catch {
    return null;
  }
  return sections.find((section) => section.id === id)?.id ?? null;
}

function CatalogSection({
  section,
  active,
}: {
  section: RegisteredCatalogSection;
  active: boolean;
}) {
  if (section.loading === "lazy" && !active) return null;
  return (
    <Section
      id={section.id}
      title={section.title}
      description={section.description}
    >
      <SectionErrorBoundary
        sectionId={section.id}
        sectionTitle={section.title}
      >
        {section.renderer()}
      </SectionErrorBoundary>
    </Section>
  );
}

type CatalogThemeMode = "light" | "dark" | "high-contrast";

const THEME_MODES: ReadonlyArray<{
  id: CatalogThemeMode;
  label: string;
  ariaLabel: string;
  title: string;
}> = [
  {
    id: "light",
    label: "Light",
    ariaLabel: "Use light theme",
    title: "Switch to light theme",
  },
  {
    id: "dark",
    label: "Dark",
    ariaLabel: "Use dark theme",
    title: "Switch to dark theme",
  },
  {
    id: "high-contrast",
    label: "High contrast",
    ariaLabel: "Use high contrast theme",
    title: "Switch to high contrast system theme",
  },
];

const DENSITY_MODES: ReadonlyArray<{
  id: SkinDensity;
  label: string;
  title: string;
}> = [
  {
    id: "comfortable",
    label: "Comfortable",
    title: "Switch preview cards to comfortable layout density",
  },
  {
    id: "compact",
    label: "Compact",
    title: "Switch preview cards to compact layout density",
  },
];

const SEMANTIC_SWATCHES: ReadonlyArray<
  readonly [label: string, token: string]
> = [
  ["Page", "--mw-background"],
  ["Surface", "--mw-surface"],
  ["Primary", "--mw-primary"],
  ["Destructive", "--mw-destructive"],
  ["Success", "--mw-success"],
  ["Info", "--mw-info"],
];

function ThemeModeGlyph({ mode }: { mode: CatalogThemeMode }) {
  if (mode === "light") {
    return (
      <svg
        className="catalog-theme-glyph"
        viewBox="0 0 16 16"
        width="13"
        height="13"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="8" cy="8" r="3.1" />
        <path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1" />
      </svg>
    );
  }
  if (mode === "dark") {
    return (
      <svg
        className="catalog-theme-glyph"
        viewBox="0 0 16 16"
        width="13"
        height="13"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12.9 9.8A5.4 5.4 0 0 1 6.2 3.1a5.5 5.5 0 1 0 6.7 6.7Z" />
      </svg>
    );
  }
  return (
    <svg
      className="catalog-theme-glyph"
      viewBox="0 0 16 16"
      width="13"
      height="13"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 2.5a5.5 5.5 0 0 1 0 11Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function DensityModeGlyph({ mode }: { mode: SkinDensity }) {
  if (mode === "comfortable") {
    return (
      <svg
        className="catalog-theme-glyph"
        viewBox="0 0 16 16"
        width="13"
        height="13"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="5" height="5" />
        <rect x="9" y="2" width="5" height="5" />
        <rect x="2" y="9" width="5" height="5" />
        <rect x="9" y="9" width="5" height="5" />
      </svg>
    );
  }
  return (
    <svg
      className="catalog-theme-glyph"
      viewBox="0 0 16 16"
      width="13"
      height="13"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      <rect x="1.75" y="1.75" width="3" height="3" />
      <rect x="6.5" y="1.75" width="3" height="3" />
      <rect x="11.25" y="1.75" width="3" height="3" />
      <rect x="1.75" y="6.5" width="3" height="3" />
      <rect x="6.5" y="6.5" width="3" height="3" />
      <rect x="11.25" y="6.5" width="3" height="3" />
      <rect x="1.75" y="11.25" width="3" height="3" />
      <rect x="6.5" y="11.25" width="3" height="3" />
      <rect x="11.25" y="11.25" width="3" height="3" />
    </svg>
  );
}

function applyThemeMode(nextMode: CatalogThemeMode) {
  const root = document.documentElement;
  root.dataset.theme = nextMode;
  root.classList.toggle("dark", nextMode === "dark");
  root.classList.toggle("high-contrast", nextMode === "high-contrast");
}

function readSemanticTokens(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const computed = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    SEMANTIC_SWATCHES.map(([, token]) => [
      token,
      computed.getPropertyValue(token).trim(),
    ]),
  );
}

const SECTION_COMPONENTS: Record<string, readonly string[]> = {
  foundations: [
    "Avatar",
    "Badge",
    "SectionRibbon",
    "Semantic colors",
    "Icons",
    "Skin switcher",
    "Density",
    "Export tokens",
    "Download CSS",
    "Download JSON",
  ],
  playground: [
    "Playground",
    "Props editor",
    "Button",
    "Badge",
    "Alert",
    "Progress",
    "Field",
    "Input",
    "Panel",
    "SectionRibbon",
    "Live JSX",
  ],
  "anime-fx-lab": [
    "FX Lab",
    "Rumble & Shake",
    "Camera shake presets",
    "Screen shake",
    "Hitstop",
    "Flash frames",
    "Impact frame",
    "Particle burst",
    "Sparks",
    "Sakura",
    "Volt arcs",
    "Ink splatter",
    "ScreenFXOverlay",
    "ImpactFlash",
    "OnomatopoeiaSFX",
  ],
  "core-primitives": [
    "Alert",
    "Progress",
    "Spinner",
    "Separator",
    "Card",
    "Accordion",
    "RadioGroup",
    "CopyButton",
    "ThemeProvider",
    "Checkbox",
    "Badge",
    "Avatar",
    "Button loading",
  ],
  "board-proof": ["Board dashboard", "MetricTile", "Panel", "Kanban"],
  brand: ["BrandMark", "Lockup", "Wordmark", "Symbol", "Logo"],
  typography: [
    "Typography",
    "Display",
    "Brush",
    "Grunge",
    "Mono",
    "Type scale",
  ],
  materials: [
    "PaperNote",
    "TapeStrip",
    "TornEdge",
    "Halftone",
    "Xerox",
    "Zine",
    "Motion",
  ],
  "icons-materials": ["Icons", "Doodle", "DecorativeMotif", "Material SVG"],
  "workbench-proof": ["Story Workbench", "Editor", "Inspector"],
  "editorial-proof": ["Editorial hero", "ArtworkFrame", "Article"],
  actions: ["Button", "Tooltip", "Toast", "Feedback"],
  forms: [
    "Field",
    "Input",
    "Textarea",
    "Select",
    "Checkbox",
    "Switch",
    "Label",
    "FilterFacetBar",
  ],
  overlays: [
    "Dialog",
    "Popover",
    "Sheet",
    "DropdownMenu",
    "Command",
    "Tabs",
    "Toolbar",
    "PageHeader",
  ],
  "data-display": [
    "Table",
    "Pagination",
    "KanbanBoard",
    "Skeleton",
    "EmptyState",
  ],
  "auth-coverage": ["Auth", "Login", "Session", "Route coverage"],
  "integration-coverage": ["Integration", "Boundary", "API"],
  "request-coverage": ["Purchase request", "Workflow", "Approval"],
  assets: ["AssetBrowser", "Asset inventory", "Media"],
  "asset-diagnostics": ["AssetDiagnostics", "Audit", "Provenance"],
  "orm-storage-coverage": ["Attachment", "Storage", "Upload"],
  "ai-coverage": ["AI Corporation", "Agent"],
  "character-preview": ["CharacterPreview", "Sprite", "Animation", "crew-01"],
  "scene-environment-inspector": [
    "SceneLab",
    "ComicLab",
    "Parallax",
    "Timeline",
    "Moon City",
  ],
  "fx-lab": ["FXLab", "PixelFxStudio", "PixelFxCanvas", "pixelfx", "Particles", "Transitions", "Soundscape", "Audio"],
  "extended-controls": [
    "BrandMark",
    "Breadcrumbs",
    "ConfirmDialog",
    "DatePicker",
    "ErrorState",
    "InboxPopover",
    "LogConsole",
    "ModePicker",
    "NumberInput",
    "SectionRibbon",
    "SmartButtonBox",
    "StatusBar",
    "TagInput",
    "UpdateBanner",
  ],
  charts: ["Chart", "BarChart", "LineChart", "Data visualization"],
  "visual-universe": [
    "ComicPanel",
    "MangaFrame",
    "SpeechBubble",
    "StickerBadge",
    "CharacterDisplay",
    "CharacterReaction",
    "QuestCard",
    "AchievementBadge",
    "RewardPanel",
    "Signal Riot",
  ],
};

const THEME_TRANSITION_MS = 280;

function CatalogContent() {
  const [route, setRoute] = useState<EmpireAppRoute>(() => {
    if (typeof window === "undefined") return { view: "docs", sectionId: "foundations" };
    return parseEmpireHash(window.location.hash);
  });
  // The repository's canonical entry is the MoonWitness design-system catalog;
  // the Empire portal remains available explicitly at #portal. Keep the
  // product preview's defaults distinct from the documentation appearance.
  const [themeMode, setThemeMode] = useState<CatalogThemeMode>(() =>
    route.view === "portal" ? "dark" : "light",
  );
  const [skin, setSkin] = useState<SkinId>(() =>
    route.view === "portal" ? "empire-of-light" : "moonwitness-ink",
  );
  const [density, setDensity] = useState<SkinDensity>("comfortable");
  const viewMode = route.view;

  useEffect(() => {
    const syncFromHash = () => {
      setRoute(parseEmpireHash(window.location.hash));
    };
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);
  const [fxReducedMotion, setFxReducedMotion] = useState(() =>
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const fxEnabled = !fxReducedMotion;
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setFxReducedMotion(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const [transitionActive, setTransitionActive] = useState<boolean>(false);
  const [transitionKey, setTransitionKey] = useState<number>(0);
  const pendingSectionRef = useRef<string | null>(null);
  const [resolvedTokens, setResolvedTokens] = useState<Record<string, string>>(
    {},
  );
  const themeTransitionTimerRef = useRef<number | null>(null);
  const sidebarSearchRef = useRef<HTMLInputElement>(null);
  const isApplePlatform =
    typeof navigator !== "undefined" &&
    /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent);

  useEffect(() => {
    document.documentElement.dataset.skin = skin;
    document.documentElement.dataset.density = density;
    applyThemeMode(themeMode);
    setResolvedTokens(readSemanticTokens());
  }, [skin, density, themeMode]);

  useEffect(() => {
    return () => {
      if (themeTransitionTimerRef.current !== null) {
        window.clearTimeout(themeTransitionTimerRef.current);
      }
      delete document.documentElement.dataset.themeTransitioning;
    };
  }, []);
  const [page, setPage] = useState(1);
  const [checked, setChecked] = useState(true);
  const [indeterminateChecked, setIndeterminateChecked] = useState<
    boolean | "indeterminate"
  >("indeterminate");
  const [autoPublish, setAutoPublish] = useState(true);
  const [assignment, setAssignment] = useState("none");
  const [notesValue, setNotesValue] = useState(
    "  First line\n    Indented detail",
  );
  const [query, setQuery] = useState("");
  const [sidebarQuery, setSidebarQuery] = useState("");
  const [sectionViews, setSectionViews] = useState<SectionViewCounts>(() =>
    readSectionViews(),
  );
  const lastTrackedHashRef = useRef<string | null>(
    typeof window !== "undefined" ? window.location.hash || null : null,
  );
  const [addonSort, setAddonSort] = useState<"ascending" | "descending" | null>(
    null,
  );
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [selectedCommand, setSelectedCommand] = useState("Create story");
  const [selectedKanbanCard, setSelectedKanbanCard] = useState<string | null>(
    null,
  );
  // ISS-0050: the specimen is stateful so the per-card "Move to lane" menu
  // demonstrates a real lane change without dragging.
  const [kanbanColumns, setKanbanColumns] =
    useState<readonly KanbanColumn[]>(initialKanbanColumns);
  const handleKanbanCardMove = (
    cardId: string,
    fromColumnId: string,
    toColumnId: string,
  ) => {
    setKanbanColumns((current) => {
      const card = current
        .find((column) => column.id === fromColumnId)
        ?.cards?.find((entry) => entry.id === cardId);
      if (!card) return current;
      return current.map((column) => {
        if (column.id !== fromColumnId && column.id !== toColumnId) {
          return column;
        }
        const cards =
          column.id === fromColumnId
            ? (column.cards ?? []).filter((entry) => entry.id !== cardId)
            : [...(column.cards ?? []), card];
        return { ...column, cards, count: cards.length };
      });
    });
  };
  const [facets, setFacets] = useState<FilterFacet[]>(() => [...initialFacets]);
  const { play } = useSfx();

  const addons = [
    ["Base", "Platform team", "Active"],
    ["CRM", "Operations", "Review"],
    ["Inventory", "Supply group", "Active"],
    ["Analytics", "Research team", "Active"],
    ["Media", "Editorial team", "Review"],
    ["Timeline", "Platform team", "Active"],
  ];
  const filteredAddons = addons
    .filter(([name]) =>
      name.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
    )
    .sort((left, right) =>
      addonSort === null
        ? 0
        : left[0].localeCompare(right[0]) *
          (addonSort === "ascending" ? 1 : -1),
    );
  const pageCount = Math.max(1, Math.ceil(filteredAddons.length / 3));
  const currentPage = Math.min(page, pageCount);
  const visibleAddons = filteredAddons.slice(
    (currentPage - 1) * 3,
    currentPage * 3,
  );
  const allVisibleAddonsSelected =
    visibleAddons.length > 0 &&
    visibleAddons.every(([name]) => selectedAddons.includes(name));

  function toggleVisibleAddons() {
    setSelectedAddons((current) =>
      allVisibleAddonsSelected
        ? current.filter(
            (name) =>
              !visibleAddons.some(([visibleName]) => visibleName === name),
          )
        : [...new Set([...current, ...visibleAddons.map(([name]) => name)])],
    );
  }

  function triggerThemeTransition() {
    if (typeof window === "undefined" || fxReducedMotion) return;
    const root = document.documentElement;
    root.dataset.themeTransitioning = "true";
    if (themeTransitionTimerRef.current !== null) {
      window.clearTimeout(themeTransitionTimerRef.current);
    }
    themeTransitionTimerRef.current = window.setTimeout(() => {
      delete root.dataset.themeTransitioning;
      themeTransitionTimerRef.current = null;
    }, THEME_TRANSITION_MS);
  }

  function selectThemeMode(nextMode: CatalogThemeMode) {
    if (nextMode !== themeMode) {
      triggerThemeTransition();
    }
    setThemeMode(nextMode);
    applyThemeMode(nextMode);
    setResolvedTokens(readSemanticTokens());
  }

  function selectSkin(nextSkin: SkinId) {
    if (nextSkin !== skin) {
      triggerThemeTransition();
    }
    setSkin(nextSkin);
    document.documentElement.dataset.skin = nextSkin;
    setResolvedTokens(readSemanticTokens());
  }

  function selectDensity(nextDensity: SkinDensity) {
    setDensity(nextDensity);
    document.documentElement.dataset.density = nextDensity;
    setResolvedTokens(readSemanticTokens());
  }

  function toggleDensity() {
    selectDensity(density === "comfortable" ? "compact" : "comfortable");
  }

  const [requestedHash, setRequestedHash] = useState(
    () => window.location.hash,
  );

  useEffect(() => {
    const resolveHash = () => setRequestedHash(window.location.hash);
    window.addEventListener("hashchange", resolveHash);
    return () => window.removeEventListener("hashchange", resolveHash);
  }, []);

  const sectionRegistry = createCatalogSectionRegistry({
    foundations: {
      label: "Foundations",
      title: "Foundations",
      description:
        "Semantic color, type, identity, and surface primitives. Switch themes to inspect both token maps.",
      loading: "eager",
      renderer: () => (
        <>
          <Example
            title="Semantic colors"
            description="Theme-aware surfaces and status colors keep meaning stable across light, dark, and high-contrast modes."
          >
            <div className="swatch-grid">
              {SEMANTIC_SWATCHES.map(([label, token]) => (
                <div className="swatch" key={label}>
                  <span style={{ backgroundColor: `var(${token})` }} />
                  <small>{label}</small>
                  <code className="swatch-token" title={token}>
                    {resolvedTokens[token] || token}
                  </code>
                </div>
              ))}
            </div>
          </Example>
          <Example
            title="Identity & status"
            description="Avatar initials stay accessible; badges retain text labels across themes."
          >
            <div className="catalog-inline">
              <Avatar name="MoonWitness" />
              <Avatar name="System Operator" />
              <Badge>Draft</Badge>
              <Badge variant="primary">Active</Badge>
              <Badge variant="magenta">Live</Badge>
              <Badge variant="cyan">Signal</Badge>
              <Badge variant="destructive">Blocked</Badge>
            </div>
          </Example>
          <Example
            title="Typed product icons"
            description="Canonical vector paths generate individually importable, tree-shakeable React icons."
          >
            <div className="icon-grid">
              {iconSamples.map(({ Component, label }) => (
                <span className="icon-sample" key={label}>
                  <Component aria-hidden="true" /> <small>{label}</small>
                </span>
              ))}
            </div>
          </Example>
          <Example
            title="Editorial composition"
            description="These reusable package components create the visual rhythm used by the homepage and Board."
          >
            <SectionRibbon title="Stories" number="01" accent="magenta" />
            <div className="catalog-inline">
              <PaperNote accent="yellow">
                Same moon. Different people.
              </PaperNote>
              <MetricTile
                label="Stories in progress"
                value="12"
                detail="Example design data"
              />
              <ArtworkFrame shape="portrait" caption="Example artwork">
                <img
                  src={homeHeroMobile}
                  alt="Illustrative night city artwork"
                />
              </ArtworkFrame>
            </div>
          </Example>
          <Example
            title="Skin & density switcher"
            description="Preview built-in MoonWitness skins and comfortable vs compact density across live specimens."
          >
            <div className="catalog-inline">
              <Select
                value={skin}
                onValueChange={(nextSkin) => selectSkin(nextSkin)}
              >
                <SelectTrigger
                  aria-label="Skin"
                  style={{
                    minHeight: "2.5rem",
                    height: "2.5rem",
                    width: "13rem",
                    maxWidth: "100%",
                  }}
                >
                  <SelectValue placeholder="Skin" style={{ color: "var(--mw-muted-foreground)" }} />
                </SelectTrigger>
                <SelectContent>
                  {themeRegistry.list().map((entry) => (
                    <SelectItem key={entry.id} value={entry.id}>
                      {entry.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                onClick={toggleDensity}
                aria-pressed={density === "compact"}
              >
                {density === "compact"
                  ? "Use comfortable density"
                  : "Use compact density"}
              </Button>
            </div>
          </Example>
          <Example
            title="Export active design tokens"
            description="Generate and download a CSS custom-property stylesheet or JSON object reflecting the currently active theme, skin, density, colors, spacing scales, and typography."
          >
            <TokenExportPanel
              themeMode={themeMode}
              skin={skin}
              density={density}
            />
          </Example>
        </>
      ),
    },
    playground: {
      label: "Interactive playground",
      title: "Interactive playground",
      description:
        "Modify live component props—variants, sizes, treatments, frames, labels, and states—to inspect rendered output and JSX in real time.",
      loading: "lazy",
      renderer: () => (
        <Suspense fallback={<p role="status">Loading interactive playground…</p>}>
          <div className="catalog-playground-section-stack">
            <AnimatedStudioShowcase
              onApplyDnaPreset={(preset: GenreDnaPreset) => {
                selectSkin(preset.skin);
                selectThemeMode(preset.mode);
                selectDensity(preset.density);
                applyGenreDnaAttribute(preset.dnaAttribute);
              }}
            />
            <ComponentPlayground />
          </div>
        </Suspense>
      ),
    },
    "anime-fx-lab": {
      label: "FX Lab",
      title: "FX Lab",
      description:
        "Interactive anime visual effects studio for damped camera shakes, hitstop freeze, 24fps impact flash frames, and radial particle bursts.",
      loading: "lazy",
      renderer: () => (
        <Suspense fallback={<p role="status">Loading FX Lab…</p>}>
          <AnimeFxLab />
        </Suspense>
      ),
    },
    "core-primitives": {
      label: "Core primitives",
      title: "Core consumer primitives",
      description:
        "Everyday UI building blocks—Alert, Progress, Spinner, Separator, Card, Accordion, RadioGroup, CopyButton, and ThemeProvider—exported from @moonwitness/ui.",
      loading: "eager",
      renderer: () => <CorePrimitivesShowcase Example={Example} />,
    },
    "board-proof": {
      label: "Board dashboard proof",
      title: "Board dashboard proof",
      description:
        "A dashboard composition inspired by the command-center reference. Values and records below are illustrative design samples, not live MoonWitness data.",
      loading: "lazy",
      renderer: () => (
        <Suspense
          fallback={<p role="status">Loading board dashboard proof…</p>}
        >
          <BoardProofShowcase />
        </Suspense>
      ),
    },
    brand: {
      label: "Brand system",
      title: "Brand system",
      description:
        "These lockups come from the canonical vector master in @moonwitness/assets. Use the crown symbol for compact rails and keep the full MoonWitness wordmark wherever it fits.",
      loading: "eager",
      renderer: () => (
        <>
          <Example
            title="Canonical lockups"
            description="The same editable master produces contrast-safe light and dark variants. The wordmark remains a vector path, not an image of text."
          >
            <div className="brand-variant-grid">
              <figure className="brand-variant brand-variant-paper">
                <img
                  src={lockupLight}
                  alt="MoonWitness crown and wordmark, dark ink on paper"
                />
                <figcaption>Paper surface · full lockup</figcaption>
              </figure>
              <figure className="brand-variant brand-variant-ink">
                <img
                  src={lockupDark}
                  alt="MoonWitness crown and wordmark, paper ink on dark"
                />
                <figcaption>Ink surface · full lockup</figcaption>
              </figure>
              <figure className="brand-variant brand-variant-paper brand-variant-symbol">
                <img src={symbolDark} alt="MoonWitness crown symbol" />
                <figcaption>Compact rail · crown symbol</figcaption>
              </figure>
            </div>
          </Example>
          <Example
            title="Empire of Light PNG Sticker Pack (16)"
            description="All 16 hand-brushed neo-manga wordmark & action stickers sliced with clean transparent alpha channels in @moonwitness/assets/illustrations/empire-pack/."
          >
            <div className="empire-sticker-pack-grid" data-testid="empire-sticker-pack-grid">
              {EMPIRE_STICKER_PACK.map((sticker) => (
                <figure key={sticker.id} className="empire-sticker-pack-card">
                  <div className="empire-sticker-pack-stage">
                    <img
                      src={sticker.src}
                      alt={`${sticker.label} transparent PNG sticker`}
                      loading="lazy"
                    />
                  </div>
                  <figcaption className="empire-sticker-pack-meta">
                    <span className="empire-sticker-pack-label">{sticker.label}</span>
                    <CopyButton
                      value={`import sticker from "${sticker.importPath}";`}
                      label="Copy"
                      size="sm"
                    />
                  </figcaption>
                </figure>
              ))}
            </div>
          </Example>
        </>
      ),
    },
    typography: {
      label: "Typography",
      title: "Typography",
      description:
        "Expressive brush lettering is reserved for short headlines. Condensed display, readable UI text, and mono metadata keep data and controls clear.",
      loading: "eager",
      renderer: () => (
        <>
          <Example
            title="Four type roles"
            description="The specimens use local package fonts and semantic typography tokens."
          >
            <div className="type-specimen-list">
              <div
                className="type-specimen type-specimen-brush"
                data-testid="typography-moonwitness-grunge"
              >
                <span>
                  MoonWitness Grunge · proprietary grunge × funky × Gen-Z
                  display font
                </span>
                <strong>RAW SIGNAL // ZERO FILTER 2026!</strong>
              </div>
              <div className="type-specimen type-specimen-brush">
                <span>Brush display · short headlines</span>
                <strong>FOLLOW THE SIGNAL</strong>
              </div>
              <div className="type-specimen type-specimen-condensed">
                <span>Condensed display · section titles and metrics</span>
                <strong>02 STORIES IN PROGRESS</strong>
              </div>
              <div className="type-specimen type-specimen-body">
                <span>Space Grotesk · product copy and controls</span>
                <strong>Different people. Shared context.</strong>
              </div>
              <div className="type-specimen type-specimen-mono">
                <span>JetBrains Mono · identifiers and metadata</span>
                <strong>MW:STORY:EDITORIAL-001 · 14:32 UTC</strong>
              </div>
              <div
                className="type-specimen type-specimen-body"
                data-testid="typography-copy-stress"
              >
                <span>
                  Space Grotesk · Indonesian copy, punctuation, numbers, and
                  long words
                </span>
                <p>
                  Kisah lintas generasi ini memuat pertanggungjawaban, angka
                  Rp1.234.567, tanggal 24/10/2026, tanda baca—termasuk
                  “kutipan”, (kurung), dan tanda tanya?—serta karakter naïve
                  yang harus tetap terbaca.
                </p>
              </div>
            </div>
          </Example>
        </>
      ),
    },
    materials: {
      label: "Materials & effects",
      title: "Materials & effects",
      description:
        "Paper, ink, torn frames, brush ribbons, and halftone texture are layered around content. They stay decorative and never replace labels, state, or focus.",
      loading: "eager",
      renderer: () => (
        <>
          <Example
            title="Editorial materials"
            description="Use stronger material in editorial moments and keep work surfaces calm and readable."
          >
            <SectionRibbon
              title="A signal worth keeping"
              number="01"
              accent="magenta"
            />
            <div className="material-specimen-grid">
              <Panel
                className="material-panel"
                title="Paper dossier"
                description="The torn frame is shared UI; content remains selectable HTML."
                surface="paper"
                frame="torn"
                density="compact"
                headingLevel={3}
              >
                <p>People. Places. Stories.</p>
              </Panel>
              <PaperNote accent="yellow">
                Same moon. Different people.
              </PaperNote>
              <div className="material-halftone" aria-hidden="true" />
            </div>
            <div className="catalog-zine-proof-grid">
              <Panel
                title="Scuffed xerox dossier"
                description="Dry-brush dashed boundary with stepped hover doodle."
                surface="ink"
                frame="scuffed"
                density="compact"
                headingLevel={3}
                className="mw-ui-interactive-surface"
                actions={
                  <Doodle kind="crown" className="catalog-accent-yellow" />
                }
              >
                <PageHeader
                  title="ZINE"
                  accentTitle="DOSSIER"
                  accent="magenta"
                  treatment="brush"
                  headingLevel={3}
                />
                <div className="catalog-live-row">
                  <LiveIndicator active label="ON AIR" variant="on-air" />
                  <LiveIndicator active={false} label="STANDBY" />
                </div>
              </Panel>
              <MetricTile
                label="Editorial violet"
                value="09"
                detail="Paper-cream torn KPI note"
                accent="violet"
                surface="paper"
                frame="torn"
                icon={<ActivityIcon />}
              />
            </div>
          </Example>
          <Example
            title="Raw-art grunge & anime kinetics"
            description="Distressed chalk frames, manga panels, ripped tape dividers, torn manifesto stickers, and stepped cel-impact bursts."
          >
            <div className="catalog-raw-art-stack">
              <MangaPanel
                surface="ink"
                accent="magenta"
                actionLines
                badge={
                  <div className="catalog-inline">
                    <GrungeStamp tone="magenta" tilt="left">
                      RAW EDITION
                    </GrungeStamp>
                    <GrungeStamp tone="yellow" tilt="right">
                      VOL. 03
                    </GrungeStamp>
                  </div>
                }
              >
                <div className="catalog-raw-art-hero">
                  <div>
                    <p className="catalog-raw-art-headline">ENTER THE SHADOW</p>
                    <p className="catalog-raw-art-copy">
                      Heavy dry-brush silhouettes, speed-streak backdrops, and
                      stepped cel energy built directly into shared UI
                      primitives.
                    </p>
                  </div>
                  <div className="catalog-inline">
                    <AnimeImpactBurst variant="impact" />
                    <AnimeImpactBurst variant="slash" />
                  </div>
                </div>
              </MangaPanel>
              <GrungeDivider label="SIGNAL BREAK" tone="magenta" />
              <div className="catalog-raw-art-row">
                <GrungeCanvas intensity="heavy" surface="paper" scratches>
                  <div className="catalog-raw-art-canvas">
                    <SectionRibbon
                      title="Field manifesto"
                      number="03"
                      frame="grunge"
                      accent="cyan"
                    />
                    <div className="catalog-inline">
                      <ZineSticker tone="yellow" tilt="left">
                        WITNESS THE REAL.
                      </ZineSticker>
                      <ZineSticker tone="magenta" tilt="right">
                        SAME SKY.
                      </ZineSticker>
                    </div>
                  </div>
                </GrungeCanvas>
                <ArtworkFrame
                  shape="portrait"
                  frame="grunge"
                  animeEffect="slash"
                  caption="Grunge anime frame"
                >
                  <img
                    src={homeHeroMobile}
                    alt="Distressed anime city artwork frame"
                  />
                </ArtworkFrame>
              </div>
            </div>
          </Example>
          <Example
            title="Motion and reduced motion"
            description="Decorative motion is brief; reduced motion keeps the mark and status visible without animation."
          >
            <div className="catalog-motion-grid">
              <div>
                <span>Live state beacon</span>
                <LiveIndicator active label="ON AIR" variant="on-air" />
              </div>
              <div>
                <span>Focus lines</span>
                <div className="catalog-motion-lines">
                  <SpeedLines count={20} />
                </div>
              </div>
              <div>
                <span>Ink underline</span>
                <InkUnderline />
              </div>
              <SignalOrbit className="catalog-motion-orbit">
                <SpeechBubble>Story saved</SpeechBubble>
              </SignalOrbit>
              <div className="catalog-motion-progress">
                <span>Loading preview…</span>
                <LoadingProgress label="Loading preview" />
              </div>
              <div className="catalog-motion-progress">
                <span>Submitting action</span>
                <Button size="sm" disabled aria-busy="true">
                  <LoadingSpinner /> Signing in…
                </Button>
              </div>
            </div>
          </Example>
        </>
      ),
    },
    "icons-materials": {
      label: "Icons & Materials",
      title: "Icons, Materials & Decorations",
      description:
        "Canonical icon scales, exported material SVGs, doodles, and decorative motifs from @moonwitness/assets and @moonwitness/ui.",
      loading: "eager",
      renderer: () => (
        <>
          <Example
            title="Icon scale contact sheet"
            description="Canonical UI icons verified at 16, 20, 24, and 32 px."
          >
            <div className="catalog-icon-scale-list">
              {iconScaleSamples.map(({ Component, label }) => (
                <div className="catalog-icon-scale-row" key={label}>
                  <span className="catalog-icon-scale-label">{label}</span>
                  <div className="catalog-icon-sizes">
                    {iconScaleSizes.map((size) => (
                      <span className="catalog-icon-size-chip" key={size}>
                        <Component
                          aria-hidden="true"
                          width={size}
                          height={size}
                        />
                        <small>{size}px</small>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Example>
          <Example
            title="Canonical material SVGs"
            description="Imported directly from @moonwitness/assets/materials/*.svg as Vite asset URLs."
          >
            <div className="catalog-material-svgs">
              {materialAssets.map(({ name, src }) => (
                <figure className="catalog-material-card" key={name}>
                  <img src={src} alt="" />
                  <figcaption>{name}</figcaption>
                </figure>
              ))}
            </div>
          </Example>
          <Example
            title="Doodles & decorative motifs"
            description="Non-interactive SVG accents rendered with aria-hidden and pointer-events: none."
          >
            <div className="catalog-decorations-grid">
              {doodleKinds.map((kind) => (
                <div className="catalog-decoration-chip" key={kind}>
                  <Doodle kind={kind} />
                  <span>Doodle · {kind}</span>
                </div>
              ))}
              {motifKinds.map((kind) => (
                <div className="catalog-decoration-chip" key={kind}>
                  <DecorativeMotif kind={kind} />
                  <span>Motif · {kind}</span>
                </div>
              ))}
            </div>
          </Example>
        </>
      ),
    },
    "workbench-proof": {
      label: "Story Workbench proof",
      title: "Story Workbench proof",
      description:
        "A 3-column Contoh desain editorial draft specimen pairing a torn paper page navigator, whitespace-preserving editor, and deterministic revision inspector.",
      loading: "lazy",
      renderer: () => (
        <Suspense
          fallback={<p role="status">Loading story workbench proof…</p>}
        >
          <WorkbenchProofShowcase />
        </Suspense>
      ),
    },
    "editorial-proof": {
      label: "Editorial proof",
      title: "Homepage hero proof",
      description:
        "A responsive composition specimen built from the same shared button, paper note, headline typography, and canonical hero artwork used by the public homepage.",
      loading: "eager",
      renderer: () => (
        <>
          <Example
            title="Editorial hero · specimen"
            description="Review the left-side text safe area, visual focal point, readable overlay, and CTA placement before changing production composition."
          >
            <div className="catalog-hero-proof">
              <picture>
                <source media="(max-width: 600px)" srcSet={homeHeroMobile} />
                <img src={homeHeroDesktop} alt="" />
              </picture>
              <div className="catalog-hero-proof-shade" aria-hidden="true" />
              <div className="catalog-hero-decor" aria-hidden="true">
                <DecorativeMotif
                  kind="moon-phases"
                  className="catalog-hero-motif-moons"
                />
                <DecorativeMotif
                  kind="orbit"
                  className="catalog-hero-motif-orbit"
                />
                <DecorativeMotif
                  kind="eye-target"
                  className="catalog-hero-motif-eye"
                />
                <DecorativeMotif
                  kind="globe-grid"
                  className="catalog-hero-motif-globe"
                />
                <Doodle kind="crown" className="catalog-hero-doodle-crown" />
                <Doodle kind="smiley" className="catalog-hero-doodle-smiley" />
                <Doodle kind="star" className="catalog-hero-doodle-star" />
                <Doodle kind="bolt" className="catalog-hero-doodle-bolt" />
              </div>
              <div className="catalog-hero-proof-copy">
                <p className="catalog-hero-proof-kicker">
                  PEOPLE · PLACES · STORIES
                </p>
                <h3>
                  MOON<span>WITNESS</span>
                </h3>
                <p className="catalog-hero-proof-ribbon">Follow the signal</p>
                <p className="catalog-hero-proof-body">
                  Different people. Shared context. A clearer view of the work
                  that connects us.
                </p>
                <Button treatment="brush" size="sm">
                  Explore stories <ArrowRightIcon aria-hidden="true" />
                </Button>
              </div>
              <PaperNote className="catalog-hero-proof-note" accent="yellow">
                Same moon.
                <br />
                Different people.
              </PaperNote>
            </div>
          </Example>
        </>
      ),
    },
    actions: {
      label: "Actions & feedback",
      title: "Actions & feedback",
      description:
        "Show the full action range, disabled states, long labels, and clear feedback.",
      loading: "eager",
      renderer: () => (
        <>
          <Example
            title="Button variants and sizes"
            description="Every Button ships with Empire of Light neo-manga jagged framing and living PixelFX energy by default—zero extra props needed. Opt out per button with treatment='solid', treatment='brush', or fx={false}."
          >
            <div className="catalog-button-grid" data-testid="pixelfx-living-buttons">
              <Button>Primary action</Button>
              <Button variant="magenta">Magenta CTA</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="destructive">Delete record</Button>
              <Button variant="ghost">Quiet action</Button>
              <Button variant="link">Documentation link</Button>
              <Button size="xs">Extra small</Button>
              <Button size="lg">Large action</Button>
              <Button loading>Casting Spell</Button>
              <Button disabled>Disabled</Button>
              <Button treatment="solid">Solid opt-out</Button>
              <Button treatment="brush">Brush opt-out</Button>
              <Button asChild variant="outline">
                <a href="#brand">Enabled link action</a>
              </Button>
              <Button asChild disabled variant="outline">
                <a
                  href="#brand"
                  data-testid="disabled-button-link"
                  onClick={() => {
                    window.location.hash = "brand";
                  }}
                >
                  Disabled link action
                </a>
              </Button>
              <Button className="catalog-long-button">
                Save these organization preferences and notify every workspace
                administrator
              </Button>
            </div>
          </Example>
          <Example
            title="Tooltip & toast"
            description="Tooltip opens on focus or hover; toast reports results, and SFX stays muted until enabled."
          >
            <div className="catalog-inline">
              <SoundToggle />
              <Button variant="outline" onClick={() => play("success")}>
                Play success cue
              </Button>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline">
                    <SearchIcon aria-hidden="true" /> Search
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Search all installed models</TooltipContent>
              </Tooltip>
              <Button
                onClick={() =>
                  toast.success("Settings saved", {
                    description: "Your workspace preferences are up to date.",
                    duration: Infinity,
                  })
                }
              >
                Show success toast
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  toast.error("Could not save", {
                    description: "Check the form and try again.",
                  })
                }
              >
                Show error toast
              </Button>
            </div>
          </Example>
        </>
      ),
    },
    forms: {
      label: "Forms",
      title: "Forms",
      description:
        "Examples include required fields, descriptions, invalid states, controlled input, and native keyboard access.",
      loading: "eager",
      renderer: () => (
        <>
          <Example
            title="Field, input & validation"
            description="Labels, help text, and errors are connected through accessible descriptions."
          >
            <div className="catalog-form-grid">
              <Field
                htmlFor="catalog-name"
                label="Display name"
                required
                description="Shown in activity and audit screens."
              >
                <Input placeholder="Ada Lovelace" />
              </Field>
              <Field
                htmlFor="catalog-email"
                label="Work email"
                error="Enter a valid work email address."
              >
                <Input type="email" defaultValue="not-an-email" />
              </Field>
              <Field
                htmlFor="catalog-search"
                label="Filter records"
                description="Type to filter the sample table below."
              >
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.currentTarget.value)}
                  placeholder="Search partners"
                />
              </Field>
              <Field htmlFor="catalog-role-native" label="Native select">
                <SelectField id="catalog-role-native" defaultValue="member">
                  <option value="admin">Administrator</option>
                  <option value="member">Member</option>
                  <option value="viewer">Viewer</option>
                </SelectField>
              </Field>
              <div className="catalog-field">
                <label id="catalog-role-label" htmlFor="catalog-role-trigger">
                  Accessible select
                </label>
                <Select defaultValue="member">
                  <SelectTrigger
                    id="catalog-role-trigger"
                    aria-labelledby="catalog-role-label"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Administrator</SelectItem>
                    <SelectItem value="member">Member</SelectItem>
                    <SelectItem value="viewer">Viewer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <label className="catalog-check-row" htmlFor="catalog-consent">
                <Checkbox
                  id="catalog-consent"
                  checked={checked}
                  onChange={(event) => setChecked(event.currentTarget.checked)}
                />
                <span>Include archived records</span>
              </label>
              <label
                className="catalog-check-row"
                htmlFor="catalog-consent-indeterminate"
              >
                <Checkbox
                  id="catalog-consent-indeterminate"
                  ref={(element) => {
                    if (element) {
                      element.indeterminate =
                        indeterminateChecked === "indeterminate";
                    }
                  }}
                  checked={indeterminateChecked === true}
                  aria-checked={
                    indeterminateChecked === "indeterminate"
                      ? "mixed"
                      : indeterminateChecked
                  }
                  onChange={(event) =>
                    setIndeterminateChecked(event.currentTarget.checked)
                  }
                />
                <span>Select partial archive batch</span>
              </label>
              <div className="catalog-field">
                <label
                  id="catalog-assignment-label"
                  htmlFor="catalog-assignment-trigger"
                >
                  Project assignment
                </label>
                <Select value={assignment} onValueChange={setAssignment}>
                  <SelectTrigger
                    id="catalog-assignment-trigger"
                    aria-labelledby="catalog-assignment-label"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Unassigned</SelectItem>
                    <SelectItem value="editorial">Editorial</SelectItem>
                    <SelectItem value="research">Research</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="catalog-switch-row">
                <label htmlFor="catalog-switch-publish">
                  Auto-publish snapshots
                </label>
                <Switch
                  id="catalog-switch-publish"
                  checked={autoPublish}
                  onCheckedChange={setAutoPublish}
                />
              </div>
              <Field
                htmlFor="catalog-notes"
                label="Editorial notes"
                description="Multiline input preserving whitespace and indentation."
              >
                <Textarea
                  rows={3}
                  value={notesValue}
                  onChange={(event) => setNotesValue(event.currentTarget.value)}
                />
              </Field>
            </div>
          </Example>
          <Example
            title="FilterFacetBar · public specimen"
            description="Contoh desain: removable active filters use the public composition; filter state stays in this Catalog consumer."
          >
            <div data-testid="filter-facet-specimen">
              <FilterFacetBar
                facets={facets}
                onFacetRemove={(id) =>
                  setFacets((current) =>
                    current.filter((facet) => facet.id !== id),
                  )
                }
              >
                <Button
                  variant="outline"
                  size="sm"
                  disabled={facets.length === 0}
                  onClick={() => setFacets([...initialFacets])}
                >
                  Reset sample filters
                </Button>
              </FilterFacetBar>
              <p role="status" aria-live="polite">
                {facets.length} active sample{" "}
                {facets.length === 1 ? "filter" : "filters"}
              </p>
            </div>
          </Example>
        </>
      ),
    },
    overlays: {
      label: "Overlays & composition",
      title: "Overlays & composition",
      description:
        "Dialog, dropdown, tabs, toolbars, and page framing support keyboard-first workflows.",
      loading: "eager",
      renderer: () => (
        <>
          <Example
            title="Dialog, popover, sheet & dropdown"
            description="Open with Enter or Space, move with arrow keys, close with Escape."
          >
            <div className="catalog-inline">
              <Dialog>
                <DialogTrigger asChild>
                  <Button>Open dialog</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Confirm workspace change</DialogTitle>
                    <DialogDescription>
                      This sample dialog traps focus, supports Escape, and
                      returns focus to its trigger.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <DialogClose asChild>
                      <Button
                        onClick={() => toast.success("Workspace updated")}
                      >
                        Confirm change
                      </Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">
                    More actions <span aria-hidden="true">⌄</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuLabel>Sample actions</DropdownMenuLabel>
                  <DropdownMenuItem>
                    <EditIcon aria-hidden="true" /> Edit record
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <AddIcon aria-hidden="true" /> Duplicate
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive">
                    <DeleteIcon aria-hidden="true" /> Delete record
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline">Open quick info</Button>
                </PopoverTrigger>
                <PopoverContent>
                  <PopoverHeader>
                    <PopoverTitle>Revision snapshot</PopoverTitle>
                    <PopoverDescription>
                      Synced across editorial and archive panels.
                    </PopoverDescription>
                  </PopoverHeader>
                </PopoverContent>
              </Popover>
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline">Open detail sheet</Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Story metadata</SheetTitle>
                    <SheetDescription>
                      Slide-over drawer for inspecting story permissions and
                      history.
                    </SheetDescription>
                  </SheetHeader>
                  <SheetFooter>
                    <SheetClose asChild>
                      <Button variant="outline">Close sheet</Button>
                    </SheetClose>
                  </SheetFooter>
                </SheetContent>
              </Sheet>
            </div>
          </Example>
          <Example
            title="Command palette"
            description="Filterable command menu with keyboard selection."
          >
            <Command className="catalog-command-frame" defaultValue="__none__">
              <CommandInput
                aria-label="Search commands"
                placeholder="Search workspace commands..."
              />
              <CommandList>
                <CommandEmpty>No commands found.</CommandEmpty>
                <CommandGroup heading="Workspace actions">
                  <CommandItem
                    onSelect={() => setSelectedCommand("Create story")}
                  >
                    <AddIcon aria-hidden="true" /> Create story
                  </CommandItem>
                  <CommandItem
                    onSelect={() => setSelectedCommand("Inspect revision")}
                  >
                    <HistoryIcon aria-hidden="true" /> Inspect revision
                  </CommandItem>
                  <CommandItem
                    onSelect={() => setSelectedCommand("Export CSV")}
                  >
                    <FileSpreadsheetIcon aria-hidden="true" /> Export CSV
                  </CommandItem>
                </CommandGroup>
              </CommandList>
            </Command>
            <small data-testid="selected-command-status">
              Selected command: {selectedCommand}
            </small>
          </Example>
          <Example
            title="Page header treatments"
            description="Compare condensed display vs brush treatment at heading level 3."
          >
            <div className="catalog-page-header-pair">
              <PageHeader
                treatment="display"
                headingLevel={3}
                title="Display header"
                description="Structured condensed display header for operational views."
                actions={<Badge>Display</Badge>}
              />
              <PageHeader
                treatment="brush"
                headingLevel={3}
                title="Brush header"
                description="Expressive brush header for editorial workspaces."
                actions={<Badge variant="primary">Brush</Badge>}
              />
            </div>
          </Example>
          <Example
            title="Tabs, toolbar & page header"
            description="Composed patterns keep related actions and content grouped."
          >
            <Tabs defaultValue="overview" className="catalog-tabs">
              <TabsList aria-label="Sample content views">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="activity">Activity</TabsTrigger>
                <TabsTrigger value="access">Access</TabsTrigger>
              </TabsList>
              <TabsContent value="overview">
                <Toolbar
                  aria-label="Sample list actions"
                  filters={
                    <Input
                      aria-label="Search items"
                      placeholder="Search items"
                    />
                  }
                  actions={<Button size="sm">Add item</Button>}
                />
                <p className="catalog-tab-copy">
                  Overview content with a useful empty border and focus state.
                </p>
              </TabsContent>
              <TabsContent value="activity">
                <p className="catalog-tab-copy">
                  Recent events are grouped by date and actor.
                </p>
              </TabsContent>
              <TabsContent value="access">
                <p className="catalog-tab-copy">
                  Role assignments and access rules belong here.
                </p>
              </TabsContent>
            </Tabs>
          </Example>
        </>
      ),
    },
    "data-display": {
      label: "Data display",
      title: "Data display",
      description:
        "Tables, pagination, loading placeholders, and empty states cover common data conditions.",
      loading: "eager",
      renderer: () => (
        <>
          <Example
            title="Table & pagination"
            description="Contoh desain: comfortable and compact density tables, native table semantics, row selection, sorting, and bounded page navigation."
          >
            <div className="catalog-table-stack">
              <Table
                style={{ minWidth: "36rem" }}
                density="comfortable"
                scrollLabel="Installed add-ons table horizontal scroll"
                aria-label="Installed add-ons"
              >
                <caption className="sr-only">
                  Sample design: installed add-ons
                </caption>
                <TableHead>
                  <TableRow>
                    <TableHeader scope="col" aria-sort={addonSort ?? "none"}>
                      <div className="catalog-inline">
                        <Checkbox
                          aria-label="Select all add-ons on this page"
                          checked={allVisibleAddonsSelected}
                          onChange={toggleVisibleAddons}
                        />
                        <Button
                          size="xs"
                          variant="ghost"
                          aria-label="Sort by addon"
                          onClick={() => {
                            setAddonSort((current) =>
                              current === "ascending"
                                ? "descending"
                                : "ascending",
                            );
                            setPage(1);
                          }}
                        >
                          Addon{" "}
                          {addonSort === "ascending"
                            ? "↑"
                            : addonSort === "descending"
                              ? "↓"
                              : "↕"}
                        </Button>
                      </div>
                    </TableHeader>
                    <TableHeader scope="col">Owner</TableHeader>
                    <TableHeader scope="col">Status</TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visibleAddons.map(([name, owner, status]) => (
                    <TableRow key={name}>
                      <TableCell>
                        <div className="catalog-inline">
                          <Checkbox
                            aria-label={`Select ${name}`}
                            checked={selectedAddons.includes(name)}
                            onChange={() =>
                              setSelectedAddons((current) =>
                                current.includes(name)
                                  ? current.filter(
                                      (selected) => selected !== name,
                                    )
                                  : [...current, name],
                              )
                            }
                          />
                          {name}
                        </div>
                      </TableCell>
                      <TableCell>{owner}</TableCell>
                      <TableCell>
                        <Badge
                          variant={status === "Active" ? "primary" : "default"}
                        >
                          {status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Pagination
                className="catalog-pagination"
                page={currentPage}
                pageCount={pageCount}
                onPageChange={setPage}
              />
              <Table
                density="compact"
                scrollLabel="Compact revision log horizontal scroll"
                aria-label="Compact revision log"
              >
                <caption className="sr-only">
                  Sample design: compact revision log
                </caption>
                <TableHead>
                  <TableRow>
                    <TableHeader scope="col">Revision</TableHeader>
                    <TableHeader scope="col">Editor</TableHeader>
                    <TableHeader scope="col">Visibility</TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell>v1.4.0</TableCell>
                    <TableCell>Editorial team</TableCell>
                    <TableCell>
                      <Badge variant="primary">INTERNAL</Badge>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>v1.3.2</TableCell>
                    <TableCell>Research team</TableCell>
                    <TableCell>
                      <Badge>DRAFT</Badge>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </Example>
          <Example
            wide
            title="KanbanBoard · public specimen"
            description="Contoh desain: the public board renders columns, cards, counts, and empty states. Every card offers a 'Move to lane' menu, so lane changes work with a single pointer or keyboard — no dragging required (WCAG 2.2 SC 2.5.7). Card actions remain local; queries and workflow stay outside @moonwitness/ui."
          >
            <div data-testid="kanban-specimen">
              <KanbanBoard
                columns={kanbanColumns}
                aria-label="Sample editorial Kanban board"
                onCardAction={(cardId, columnId) =>
                  setSelectedKanbanCard(`${cardId} · ${columnId}`)
                }
                onCardMove={handleKanbanCardMove}
              />
              <p
                role="status"
                aria-live="polite"
                data-testid="kanban-selection-status"
              >
                {selectedKanbanCard
                  ? `Selected sample card: ${selectedKanbanCard}`
                  : "No sample card selected"}
              </p>
            </div>
          </Example>
          <Example
            title="Loading & empty states"
            description="Loading state is announced; empty state supplies context and a clear next action."
          >
            <div className="catalog-state-stack">
              <Skeleton
                label="Loading a partner record"
                className="catalog-skeleton"
              />
              <EmptyState
                title="No matching records"
                description="Change your filters or create a partner to get started."
                icon={<SearchIcon />}
                action={
                  <Button size="sm" onClick={() => setQuery("")}>
                    Clear filters
                  </Button>
                }
              />
            </div>
          </Example>
        </>
      ),
    },
    "auth-coverage": {
      label: "Auth route coverage",
      title: "Auth route coverage",
      description: "Boundary specimen for sign-in and registration routes.",
      loading: "lazy",
      renderer: () => (
        <Suspense fallback={<p role="status">Loading auth route coverage…</p>}>
          <AuthCoverageShowcase />
        </Suspense>
      ),
    },
    "integration-coverage": {
      label: "Integration boundary",
      title: "Integration boundary",
      description: "Contract-only specimen for superadmin webhook models.",
      loading: "lazy",
      renderer: () => (
        <Suspense fallback={<p role="status">Loading integration boundary…</p>}>
          <IntegrationCoverageShowcase />
        </Suspense>
      ),
    },
    "request-coverage": {
      label: "Purchase request workflow",
      title: "Purchase request workflow",
      description:
        "Contract-only design specimen for request.purchase and approval.",
      loading: "lazy",
      renderer: () => (
        <Suspense
          fallback={<p role="status">Loading purchase request workflow…</p>}
        >
          <RequestCoverageShowcase />
        </Suspense>
      ),
    },
    assets: {
      label: "Asset inventory",
      title: "Canonical asset inventory",
      description:
        "Browse registered package assets without production records.",
      loading: "lazy",
      renderer: () => (
        <Suspense fallback={<p role="status">Loading asset inventory…</p>}>
          <AssetBrowser />
        </Suspense>
      ),
    },
    "asset-diagnostics": {
      label: "Asset diagnostics",
      title: "Asset & scene diagnostics",
      description: "Build-time asset QA and scene schema validation.",
      loading: "lazy",
      renderer: () => (
        <Suspense fallback={<p role="status">Loading asset diagnostics…</p>}>
          <AssetDiagnostics />
        </Suspense>
      ),
    },
    "orm-storage-coverage": {
      label: "Attachment storage (orm-storage)",
      title: "Attachment storage (orm-storage)",
      description:
        "Contract-only specimen for orm-storage attachment providers.",
      loading: "lazy",
      renderer: () => (
        <Suspense fallback={<p role="status">Loading attachment storage…</p>}>
          <OrmStorageCoverageShowcase />
        </Suspense>
      ),
    },
    "ai-coverage": {
      label: "AI Corporation (orm-ai)",
      title: "AI Corporation (orm-ai)",
      description: "Contract-only specimen for ai models and Board AI routes.",
      loading: "lazy",
      renderer: () => (
        <Suspense
          fallback={<p role="status">Loading AI Corporation coverage…</p>}
        >
          <AiCoverageShowcase />
        </Suspense>
      ),
    },
    "character-preview": {
      label: "Character preview (crew-01)",
      title: "Character preview (crew-01)",
      description:
        "Catalog-only fictional example. crew-01 is not a real crew member and has no backend record; this preview uses canonical asset IDs without production user data.",
      loading: "eager",
      renderer: () => (
        <div
          className="auth-coverage-grid"
          data-testid="character-preview-specimen"
        >
          {[
            [
              "Idle clip",
              "Subtle breathing loop with reduced-motion fallback.",
              "idle",
              [idleFrameOne, idleFrameTwo],
            ],
            [
              "Hair movement clip",
              "Subtle hair sway for back-facing figure.",
              "hair-move",
              [hairFrameOne, hairFrameTwo],
            ],
            [
              "Walk & turn prototype",
              "Movement set with static pose fallback.",
              "walk",
              [walkFrameOne, walkFrameTwo],
            ],
          ].map(([title, desc, kind, frames]) => {
            const folder = kind === "hair-move" ? "hair" : kind;
            return (
              <Panel
                key={kind as string}
                title={title as string}
                description={desc as string}
              >
                <CharacterPreview
                  clipId={`animation/crew-01-${folder}/crew-01-${kind}-clip.json`}
                  fallbackAsset={`animation/crew-01-${folder}/crew-01-${kind}-frame-01.svg`}
                  frames={frames as string[]}
                />
              </Panel>
            );
          })}
        </div>
      ),
    },
    "scene-environment-inspector": {
      label: "Environment depth inspector &amp; scene runtime",
      title: "Environment depth inspector & scene runtime",
      description:
        "Interactive Moon City multi-plane preview, responsive focal/safe-area composition rules, bounded camera/parallax, timeline orchestration, and sprite sequence playback.",
      loading: "lazy",
      renderer: () => (
        <Suspense fallback={<p role="status">Loading scene inspector…</p>}>
          <SceneLab />
          <ComicLab />
        </Suspense>
      ),
    },
    "fx-lab": {
      label: "FX Lab — Particles, Transitions & Soundscape",
      title: "FX Lab — Particles, Transitions & Soundscape",
      description:
        "Bounded scene particle presets (rain, dust, stars, sparks), interruptible comic transitions (ink-wipe, panel-reveal, cut-impact, soft), and policy-limited scene ambience controller (muted by default, gesture-gated, single-source).",
      loading: "lazy",
      renderer: () => (
        <Suspense fallback={<p role="status">Loading FX lab…</p>}>
          <FXLab />
        </Suspense>
      ),
    },
    "extended-controls": {
      label: "Extended controls lab",
      title: "Extended controls lab",
      description:
        "Consumer-experience controls: brand mark, breadcrumbs, buttons, confirm dialog, date picker, error state, inbox popover, inputs, log console, mode picker, number input, section ribbon, smart button box, status bar, tag input, and update banner.",
      loading: "lazy",
      renderer: () => (
        <Suspense
          fallback={<p role="status">Loading extended controls lab…</p>}
        >
          <ExtendedControlsLab />
        </Suspense>
      ),
    },
    charts: {
      label: "Charts",
      title: "Charts",
      description:
        "Data visualizations with loading/error/empty states and accessible tables.",
      loading: "lazy",
      renderer: () => (
        <Suspense fallback={<p role="status">Loading charts…</p>}>
          <ChartsShowcase />
        </Suspense>
      ),
    },
    "visual-universe": {
      label: "Character Universe Studio",
      title: "Character Universe Studio",
      description:
        "Registry-led character direction with live atlas playback, canon badges, riot stickers, and sketch notes.",
      loading: "eager",
      renderer: () => <VisualUniverseStudio />,
    },
    "sdk-quickstart": {
      label: "SDK Quickstart & 10-Law Guard",
      title: "MoonWitness UI SDK Quickstart",
      description:
        "Zero-config external developer integration for @moonwitness/ui, token theming, and the 10-Law MoonWitness Constitution Guard.",
      loading: "eager",
      renderer: () => <SdkQuickstartSection />,
    },
  });

  const activeSectionId = resolveCatalogSectionHash(
    requestedHash,
    sectionRegistry,
  );
  const mostViewedSections = getMostViewedSections(
    sectionViews,
    sectionRegistry,
    4,
  );
  const normalizedSidebarQuery = sidebarQuery.trim().toLocaleLowerCase();

  function trackSectionView(sectionId: string) {
    lastTrackedHashRef.current = `#${sectionId}`;
    setSectionViews(recordSectionView(sectionId));
  }

  const filteredSidebarSections = normalizedSidebarQuery
    ? sectionRegistry
        .map((section) => {
          const components = SECTION_COMPONENTS[section.id] ?? [];
          const matchedComponents = components.filter((component) =>
            component.toLocaleLowerCase().includes(normalizedSidebarQuery),
          );
          const sectionMatches =
            section.label
              .toLocaleLowerCase()
              .includes(normalizedSidebarQuery) ||
            section.title
              .toLocaleLowerCase()
              .includes(normalizedSidebarQuery) ||
            section.id.toLocaleLowerCase().includes(normalizedSidebarQuery) ||
            section.description
              .toLocaleLowerCase()
              .includes(normalizedSidebarQuery);
          if (!sectionMatches && matchedComponents.length === 0) return null;
          return { section, matchedComponents };
        })
        .filter(
          (
            entry,
          ): entry is {
            section: RegisteredCatalogSection;
            matchedComponents: string[];
          } => entry !== null,
        )
    : sectionRegistry.map((section) => ({
        section,
        matchedComponents: [] as string[],
      }));

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        !(event.ctrlKey || event.metaKey) ||
        event.altKey ||
        event.shiftKey ||
        event.key.toLowerCase() !== "k"
      ) {
        return;
      }
      const input = sidebarSearchRef.current;
      if (!input) return;
      event.preventDefault();
      input.focus();
      input.select();
      input.scrollIntoView({ block: "nearest" });
    };
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  useEffect(() => {
    if (viewMode !== "docs") return;
    const targetId = pendingSectionRef.current ?? activeSectionId;
    if (!targetId) return;
    pendingSectionRef.current = null;
    const expectedHash = `#${targetId}`;
    if (
      requestedHash === expectedHash &&
      lastTrackedHashRef.current !== expectedHash
    ) {
      lastTrackedHashRef.current = expectedHash;
      setSectionViews(recordSectionView(targetId));
    }
    const frame = window.requestAnimationFrame(() => {
      document
        .getElementById(targetId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeSectionId, requestedHash, viewMode]);

  function navigateToRoute(nextRoute: EmpireAppRoute) {
    if (nextRoute.view === "docs" && nextRoute.sectionId) {
      pendingSectionRef.current = nextRoute.sectionId;
      trackSectionView(nextRoute.sectionId);
    }

    const commitSwitch = () => {
      setRoute(nextRoute);
      const serialized = serializeEmpireRoute(nextRoute);
      if (serialized) {
        if (window.location.hash !== serialized) {
          window.location.hash = serialized;
        }
      } else {
        window.history.replaceState(
          null,
          "",
          window.location.pathname + window.location.search,
        );
      }
      if (nextRoute.view !== "docs") {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    };

    const isSameView = nextRoute.view === route.view;
    if (!fxEnabled || isSameView) {
      commitSwitch();
      if (nextRoute.view === "docs" && nextRoute.sectionId) {
        window.requestAnimationFrame(() => {
          document
            .getElementById(nextRoute.sectionId!)
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
      return;
    }

    setTransitionKey((prev) => prev + 1);
    setTransitionActive(true);
    window.setTimeout(commitSwitch, 140);
  }

  function transitionToView(nextMode: "portal" | "docs", targetSectionId?: string) {
    if (nextMode === "portal") {
      navigateToRoute({ view: "portal" });
      return;
    }
    navigateToRoute({ view: "docs", sectionId: targetSectionId ?? "foundations" });
  }

  const docsSearchSections = sectionRegistry.map((section) => ({
    id: section.id,
    label: section.label,
    title: section.title,
    description: section.description,
  }));

  return (
    <TooltipProvider>
      <Suspense fallback={null}>
        <PixelFxTransitionCurtain
          active={transitionActive}
          triggerKey={transitionKey}
          variant="transitions/glitch-wipe"
          onComplete={() => setTransitionActive(false)}
        />
      </Suspense>
      <OfflineIndicator />
      <EmpireAuthDialog />
      <EmpireCommandPalette
        docsSections={docsSearchSections}
        onNavigate={navigateToRoute}
      />
      <EmpireNotificationsDrawer onNavigate={navigateToRoute} />
      {/* ISS-0039: one global toast host for every view — docs included. */}
      <ToastHost />
      {route.view === "portal" ? (
        <>
          <SkipLink targetId="portal-main">Skip to main content</SkipLink>
          <main id="portal-main" tabIndex={-1} className="empire-portal-root">
          <Suspense fallback={<p role="status">Loading hero…</p>}>
            <EmpireOfLightHero
              searchQuery={sidebarQuery}
              onSearchChange={setSidebarQuery}
              onEnterDocs={(sectionId) =>
                navigateToRoute({ view: "docs", sectionId: sectionId ?? "foundations" })
              }
              onNavigate={navigateToRoute}
              docsSections={docsSearchSections}
            />
          </Suspense>
        </main>
      </>
      ) : route.view === "world" ? (
        <EmpireWorldWorkspace
          worldId={route.worldId}
          itemId={route.itemId}
          onNavigate={navigateToRoute}
        />
      ) : route.view === "community" ? (
        <EmpireCommunityApp
          initialTab={route.tab}
          postId={route.postId}
          onNavigate={navigateToRoute}
        />
      ) : route.view === "admin" ? (
        <EmpireAdminDashboard
          initialTab={route.tab}
          onNavigate={navigateToRoute}
        />
      ) : (
      <div className="catalog-shell">
        <SkipLink targetId="catalog-main">Skip to components</SkipLink>
        <aside className="catalog-sidebar" aria-label="Catalog navigation">
          <a
            className="catalog-brand"
            href="#top"
            aria-label="Return to A-L-L-A-H.COM Empire Portal"
            onClick={(event) => {
              event.preventDefault();
              transitionToView("portal");
            }}
          >
            <img
              className="catalog-brand-symbol catalog-brand-crown"
              src={crownYellow}
              alt=""
            />
            <span>
              <strong>A-L-L-A-H.COM</strong>
              <small>MOONWITNESS UI · DOCS</small>
            </span>
          </a>
          <div
            className="catalog-sidebar-search"
            role="search"
            aria-label="Filter catalog components"
          >
            <SearchIcon
              className="catalog-sidebar-search-icon"
              aria-hidden="true"
            />
            <input
              ref={sidebarSearchRef}
              type="search"
              className="catalog-sidebar-search-input"
              value={sidebarQuery}
              onChange={(event) => setSidebarQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && sidebarQuery) {
                  event.preventDefault();
                  setSidebarQuery("");
                } else if (
                  event.key === "Enter" &&
                  filteredSidebarSections.length > 0
                ) {
                  event.preventDefault();
                  const firstId = filteredSidebarSections[0].section.id;
                  trackSectionView(firstId);
                  window.location.hash = `#${firstId}`;
                  document
                    .getElementById(firstId)
                    ?.scrollIntoView({ block: "start" });
                }
              }}
              placeholder="Filter components..."
              aria-label="Filter components"
              aria-keyshortcuts="Control+K Meta+K"
              data-testid="sidebar-component-search"
            />
            {sidebarQuery ? (
              <button
                type="button"
                className="catalog-sidebar-search-clear"
                aria-label="Clear component filter"
                onClick={() => setSidebarQuery("")}
              >
                ×
              </button>
            ) : (
              <kbd className="catalog-sidebar-search-kbd" aria-hidden="true">
                {isApplePlatform ? "⌘K" : "Ctrl+K"}
              </kbd>
            )}
          </div>
          {!normalizedSidebarQuery && mostViewedSections.length > 0 ? (
            <section
              className="catalog-most-viewed"
              aria-label="Most viewed components"
              data-testid="sidebar-most-viewed"
            >
              <div className="catalog-most-viewed-header">
                <span className="catalog-nav-label">MOST VIEWED</span>
                <button
                  type="button"
                  className="catalog-most-viewed-clear"
                  aria-label="Clear most viewed history"
                  onClick={() => {
                    lastTrackedHashRef.current = window.location.hash || null;
                    setSectionViews(clearSectionViews());
                  }}
                >
                  Clear
                </button>
              </div>
              <div className="catalog-most-viewed-list">
                {mostViewedSections.map(({ section, count }) => (
                  <a
                    key={section.id}
                    className="catalog-most-viewed-link"
                    href={`#${section.id}`}
                    aria-current={
                      activeSectionId === section.id ? "location" : undefined
                    }
                    onClick={() => trackSectionView(section.id)}
                  >
                    <span className="catalog-most-viewed-title">
                      {section.label}
                    </span>
                    <span
                      className="catalog-most-viewed-count"
                      aria-label={`${count} ${count === 1 ? "view" : "views"}`}
                    >
                      {count}
                    </span>
                  </a>
                ))}
              </div>
            </section>
          ) : null}
          <nav className="catalog-nav" aria-label="Component sections">
            <span className="catalog-nav-label">
              {normalizedSidebarQuery
                ? `LIBRARY · ${filteredSidebarSections.length}/${sectionRegistry.length}`
                : "LIBRARY"}
            </span>
            {filteredSidebarSections.length > 0 ? (
              filteredSidebarSections.map(({ section, matchedComponents }) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  aria-current={
                    activeSectionId === section.id ? "location" : undefined
                  }
                  onClick={() => trackSectionView(section.id)}
                >
                  {normalizedSidebarQuery && matchedComponents.length > 0 ? (
                    <>
                      <span>{section.label}</span>
                      <small className="catalog-nav-match">
                        {matchedComponents.slice(0, 3).join(" · ")}
                      </small>
                    </>
                  ) : (
                    section.label
                  )}
                </a>
              ))
            ) : (
              <div className="catalog-nav-empty" role="status">
                <span>No matching components</span>
                <button
                  type="button"
                  className="catalog-nav-empty-reset"
                  onClick={() => setSidebarQuery("")}
                >
                  Clear filter
                </button>
              </div>
            )}
          </nav>
          <div className="catalog-sidebar-footer">
            <span>Shared tokens · RC.1</span>
            <span>Keyboard friendly</span>
          </div>
        </aside>

        <main id="catalog-main" tabIndex={-1} className="catalog-main">
          <header className="catalog-topbar" id="top">
            <div className="catalog-topbar-left">
              <button
                type="button"
                className="catalog-return-portal-btn"
                data-testid="docs-back-to-portal"
                onClick={() => transitionToView("portal")}
              >
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="catalog-return-portal-icon"
                  aria-hidden="true"
                >
                  <path d="M13 8H3M7.5 3.5L3 8l4.5 4.5" />
                </svg>
                <span>Empire Portal</span>
              </button>
              <nav className="catalog-topbar-quick-links" aria-label="Empire destinations">
                <button
                  type="button"
                  className="catalog-quick-link-btn"
                  onClick={() => navigateToRoute({ view: "world", worldId: "moonwitness" })}
                >
                  9 Worlds
                </button>
                <button
                  type="button"
                  className="catalog-quick-link-btn"
                  onClick={() => navigateToRoute({ view: "community", tab: "feed" })}
                >
                  Community
                </button>
                <button
                  type="button"
                  className="catalog-quick-link-btn"
                  onClick={() => navigateToRoute({ view: "admin", tab: "overview" })}
                >
                  Admin
                </button>
              </nav>
              <span className="catalog-breadcrumb">
                Design system / DOCS
              </span>
              <span className="catalog-version">v1.0.0-rc.1</span>
            </div>
            <div>
              <Select
                value={skin}
                onValueChange={(nextSkin) => selectSkin(nextSkin)}
              >
                <SelectTrigger
                  aria-label="Skin"
                  style={{
                    minHeight: "2.5rem",
                    height: "2.5rem",
                    width: "10rem",
                    maxWidth: "100%",
                  }}
                >
                  <SelectValue placeholder="Skin" style={{ color: "var(--mw-muted-foreground)" }} />
                </SelectTrigger>
                <SelectContent>
                  {themeRegistry.list().map((entry) => (
                    <SelectItem key={entry.id} value={entry.id}>
                      {entry.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div
                className="catalog-density-toggle"
                role="group"
                aria-label="Grid density"
                data-testid="grid-density-toggle"
              >
                {DENSITY_MODES.map((option) => {
                  const active = density === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      className="catalog-density-toggle-button"
                      data-active={active ? "true" : "false"}
                      aria-pressed={active}
                      title={option.title}
                      onClick={() => selectDensity(option.id)}
                    >
                      <DensityModeGlyph mode={option.id} />
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
              <div
                className="catalog-theme-toggle"
                role="group"
                aria-label="Color theme"
                data-testid="theme-mode-toggle"
              >
                {THEME_MODES.map((mode) => {
                  const active = themeMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      className="catalog-theme-toggle-button"
                      data-active={active ? "true" : "false"}
                      aria-label={mode.ariaLabel}
                      aria-pressed={active}
                      title={mode.title}
                      onClick={() => selectThemeMode(mode.id)}
                    >
                      <ThemeModeGlyph mode={mode.id} />
                      <span>{mode.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </header>

          <div className="catalog-content">
            <PageHeader
              title={
                <>
                  One system.{" "}
                  <span className="catalog-highlight">Every screen.</span>
                </>
              }
              description="A practical catalog of the shared MoonWitness UI package. Explore real components, keyboard behavior, themes, and responsive states."
              actions={
                <Badge variant="primary">120 typed icons · 30 characters</Badge>
              }
            />
            <Panel
              className="catalog-intro-panel"
              title="MoonWitness visual system"
              description="Shared assets, readable controls, and expressive editorial details are built from the public @moonwitness/ui package."
            >
              <div className="catalog-intro-meta">
                <span>
                  <strong>120</strong> typed icons
                </span>
                <span>
                  <strong>30</strong> anime &amp; game characters
                </span>
                <span>
                  <strong>5</strong> genre DNA presets
                </span>
                <span>
                  <strong>AA</strong> contrast checked
                </span>
              </div>
            </Panel>
            <details
              className="catalog-section-index"
              data-testid="section-documentation"
            >
              <summary aria-describedby="doc-desc">Section documentation</summary><p id="doc-desc" style={{ position: "absolute", width: "1px", height: "1px", padding: 0, margin: 0, overflow: "hidden", clip: "rect(0, 0, 0, 0)" }}>Section documentation buttons are accessible via tab navigation through the 29-section sidebar.</p>
              <p>
                This registry defines navigation order, direct-hash targets,
                rendered specimens, and loading policy. Heavy sections mount
                only while their hash is active.
              </p>
              <ol>
                {sectionRegistry.map((section) => (
                  <li
                    key={section.id}
                    data-section-id={section.id}
                    data-loading={section.loading}
                    data-order={section.order}
                  >
                    <a href={`#${section.id}`}>
                      <strong>{section.label}</strong> <code>{section.id}</code>
                    </a>
                    <span>
                      {section.loading === "lazy"
                        ? "Lazy mount"
                        : "Eager mount"}
                    </span>
                  </li>
                ))}
              </ol>
            </details>
            <script
              id="catalog-section-registry"
              type="application/json"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify(
                  sectionRegistry.map(
                    ({ id, label, title, description, loading, order }) => ({
                      id,
                      label,
                      title,
                      description,
                      loading,
                      order,
                    }),
                  ),
                ).replaceAll("<", "\\u003c"),
              }}
            />
            {sectionRegistry.map((section) => (
              <CatalogSection
                key={section.id}
                section={section}
                active={activeSectionId === section.id}
              />
            ))}
            <footer className="catalog-footer">
              <span>MoonWitness UI · built from public package exports</span>
              <a href="https://github.com/MoonWitness/moonwitness-design/tree/main/packages/ui">
                Browse package source
              </a>
            </footer>
          </div>
        </main>
      </div>
      )}
      <EmpireMobileBottomNav
        activeView={route.view}
        onNavigate={navigateToRoute}
      />
    </TooltipProvider>
  );
}

export function Catalog() {
  return (
    <Suspense fallback={null}>
      <PixelFxProvider>
        <SoundProvider>
          <EmpireStoreProvider>
            <CatalogContent />
          </EmpireStoreProvider>
        </SoundProvider>
      </PixelFxProvider>
    </Suspense>
  );
}


