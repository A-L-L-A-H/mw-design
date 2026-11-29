export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  type AccordionProps,
} from "./components/accordion.js";
export {
  Alert,
  AlertTitle,
  AlertDescription,
  type AlertProps,
  type AlertVariant,
} from "./components/alert.js";
export {
  ArtworkFrame,
  type ArtworkFrameProps,
} from "./components/artwork-frame.js";
export { SoundProvider, SoundToggle, useSfx } from "./components/audio.js";
export {
  Avatar,
  type AvatarProps,
  type AvatarSize,
} from "./components/avatar.js";
export {
  Badge,
  type BadgeProps,
  type BadgeSize,
  type BadgeVariant,
} from "./components/badge.js";
export { BrandMark, type BrandMarkProps } from "./components/brand-mark.js";
export {
  Breadcrumbs,
  type BreadcrumbItem,
  type BreadcrumbsProps,
} from "./components/breadcrumbs.js";
export {
  Button,
  type ButtonProps,
  type ButtonSize,
  type ButtonTreatment,
  type ButtonVariant,
} from "./components/button.js";
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  type CardProps,
  type CardVariant,
  type CardPadding,
} from "./components/card.js";
export {
  BarChart,
  LineChart,
  type ChartDatum,
  type ChartProps,
  type ChartSeries,
  type LineChartProps,
} from "./components/chart.js";
export { Checkbox, type CheckboxProps } from "./components/checkbox.js";
export {
  ComicPanel,
  MangaFrame,
  type ComicAccent,
  type ComicFrame,
  type ComicPanelProps,
  type ComicSurface,
  type MangaFrameProps,
} from "./components/comic-panel.js";
export {
  ConfirmDialog,
  type ConfirmDialogProps,
} from "./components/confirm-dialog.js";
export { CopyButton, type CopyButtonProps } from "./components/copy-button.js";
export {
  DatePicker,
  type DatePickerProps,
  type DatePickerValue,
} from "./components/date-picker.js";
export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from "./components/dialog.js";
export {
  DnaIcon,
  type DnaIconMotion,
  type DnaIconProps,
  type DnaIconSize,
  type DnaIconTone,
  type DnaIconTreatment,
} from "./components/dna-icon.js";
export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./components/dropdown-menu.js";
export { EmptyState, type EmptyStateProps } from "./components/empty-state.js";
export { ErrorState, type ErrorStateProps } from "./components/error-state.js";
export { Field, type FieldProps } from "./components/field.js";
export {
  FilterFacetBar,
  type FilterFacet,
  type FilterFacetBarProps,
} from "./components/filter-facet-bar.js";
export {
  InboxPopover,
  type InboxPopoverProps,
} from "./components/inbox-popover.js";
export { Input, type InputProps } from "./components/input.js";
export {
  KanbanBoard,
  type KanbanBoardProps,
  type KanbanCard,
  type KanbanColumn,
} from "./components/kanban-board.js";
export { Label, type LabelProps } from "./components/label.js";
export {
  LogConsole,
  type LogConsoleEntry,
  type LogConsoleProps,
  type LogDisplayMode,
  type LogLevel,
  type LogLevelFilter,
  type LogSource,
  type LogSourceFilter,
} from "./components/log-console.js";
export { MetricTile, type MetricTileProps } from "./components/metric-tile.js";
export {
  ModePicker,
  type DesktopExperienceMode,
  type ModePickerProps,
} from "./components/mode-picker.js";
export {
  MotionTimeline,
  DEFAULT_MOTION_TIMELINE_KEYFRAMES,
  MOTION_EASING_CATEGORIES,
  MOTION_EASING_PRESETS,
  type MotionEasingApplyScope,
  type MotionEasingCategory,
  type MotionEasingPreset,
  type MotionTimelineKeyframe,
  type MotionTimelineProps,
  type MotionTimelineSpeed,
  type NormalizedMotionKeyframe,
} from "./components/motion-timeline.js";
export {
  NumberInput,
  parseNumber,
  type NumberInputProps,
} from "./components/number-input.js";
export { PageHeader, type PageHeaderProps } from "./components/page-header.js";
export { Pagination, type PaginationProps } from "./components/pagination.js";
export { Panel, type PanelProps } from "./components/panel.js";
export { PaperNote, type PaperNoteProps } from "./components/paper-note.js";
export {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "./components/popover.js";
export {
  Progress,
  type ProgressProps,
  type ProgressSize,
  type ProgressVariant,
} from "./components/progress.js";
export {
  AchievementBadge,
  QuestCard,
  RewardPanel,
  type AchievementBadgeProps,
  type QuestCardProps,
  type QuestStatus,
  type RewardBadgeEntry,
  type RewardPanelProps,
} from "./components/quest-card.js";
export {
  RadioGroup,
  RadioGroupItem,
  type RadioGroupProps,
  type RadioGroupItemProps,
} from "./components/radio-group.js";
export {
  SectionRibbon,
  type SectionRibbonProps,
} from "./components/section-ribbon.js";
export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./components/select.js";
export {
  SelectField,
  type SelectFieldProps,
} from "./components/select-field.js";
export {
  Separator,
  type SeparatorOrientation,
  type SeparatorProps,
  type SeparatorVariant,
} from "./components/separator.js";
export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./components/sheet.js";
export { Skeleton, type SkeletonProps } from "./components/skeleton.js";
export {
  SmartButtonBox,
  type SmartButtonAction,
  type SmartButtonBoxProps,
} from "./components/smart-button-box.js";
export {
  SpeechBubble,
  StickerBadge,
  type SpeechBubbleProps,
  type SpeechBubbleTail,
  type SpeechBubbleVariant,
  type StickerBadgeProps,
  type StickerBadgeTilt,
  type StickerBadgeTone,
} from "./components/speech-bubble.js";
export {
  Spinner,
  type SpinnerProps,
  type SpinnerSize,
} from "./components/spinner.js";
export {
  StatusBar,
  type StatusBarProps,
  type StatusBarState,
  type StatusBarStep,
} from "./components/status-bar.js";
export {
  StatusPill,
  type StatusPillProps,
  type StatusPillVariant,
  type StatusPillSize,
} from "./components/status-pill.js";
export { Switch, type SwitchProps } from "./components/switch.js";
export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TableSummaryCell,
  type TableBodyProps,
  type TableCaptionProps,
  type TableCellProps,
  type TableFooterProps,
  type TableHeaderProps,
  type TableHeadProps,
  type TableProps,
  type TableRowProps,
  type TableSummaryCellProps,
} from "./components/table.js";
export { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/tabs.js";
export { TagInput, type TagInputProps } from "./components/tag-input.js";
export { Textarea, type TextareaProps } from "./components/textarea.js";
export { Toolbar, type ToolbarProps } from "./components/toolbar.js";
export {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./components/tooltip.js";
export {
  UpdateBanner,
  type UpdateBannerProps,
  type UpdateBannerStatus,
} from "./components/update-banner.js";
export { sanitizeUrl } from "./lib/sanitize-url.js";
export {
  CHARACTER_FACTIONS,
  CHARACTER_REGISTRY,
  filterCharacters,
  getBossCharacters,
  getCharacterById,
  getFactionById,
  getPlayableCharacters,
  rollGachaCharacter,
  type CharacterAccessory,
  type CharacterArchetype,
  type CharacterColorToken,
  type CharacterElement,
  type CharacterEyeStyle,
  type CharacterFactionId,
  type CharacterFactionMeta,
  type CharacterFilterQuery,
  type CharacterHairStyle,
  type CharacterId,
  type CharacterMood,
  type CharacterProfile,
  type CharacterRarity,
  type CharacterStats,
  type CharacterUltimateSkill,
  type CharacterVisualTraits,
} from "./lib/character-registry.js";
export {
  ThemeProvider,
  useTheme,
  applyThemeState,
  createSkinInitScript,
  DEFAULT_THEME_STORAGE_KEY,
  themeRegistry,
  createThemeRegistry,
  BUILTIN_SKINS,
  DEFAULT_SKIN_ID,
  GENRE_DNA_PRESETS,
  getGenreDnaPresetById,
  applyGenreDnaAttribute,
  type GenreDnaPreset,
  type GenreDnaPresetId,
  type ThemeContextValue,
  type ThemeMode,
  type ThemeProviderProps,
  type ThemeState,
  type SkinDensity,
  type SkinId,
  type SkinMetadata,
} from "./themes/index.js";

export {
  AccentMarker,
  AnimeActionLines,
  AnimeImpactBurst,
  DecorativeMotif,
  Doodle,
  EditorialTexture,
  GrungeCanvas,
  GrungeDivider,
  GrungeStamp,
  InkFrame,
  InkUnderline,
  LiveIndicator,
  LoadingProgress,
  LoadingSpinner,
  MangaPanel,
  SignalOrbit,
  SpeechBubble as EffectsSpeechBubble,
  SpeedLines,
  ZineSticker,
  type DecorativeMotifKind,
} from "./components/effects.js";
export {
  AppearanceMenu,
  type AppearanceMenuProps,
  type AppearanceToggleItem,
} from "./components/appearance-menu.js";
export {
  CharacterPreview,
  type CharacterPreviewProps,
} from "./components/character-preview.js";
export {
  CharacterDisplay,
  CharacterReaction,
  type CharacterDisplayProps,
  type CharacterDisplaySize,
  type CharacterReactionProps,
} from "./components/character-stage.js";
export {
  ComicTheater,
  type ComicTheaterLang,
  type ComicTheaterMode,
  type ComicTheaterPanelItem,
  type ComicTheaterProps,
} from "./components/comic-theater.js";
export {
  EpistemicBranchPanel,
  type EpistemicBranchChoice,
  type EpistemicBranchPanelProps,
} from "./components/epistemic-branch-panel.js";
export {
  LayeredScene,
  isMotionProfileOff,
  resolveSceneLayersForWidth,
  useMotionProfileOff,
  type LayeredSceneProps,
  type SceneBreakpointDescriptor,
  type SceneLayerDescriptor,
  type SceneLayerMediaKind,
  type SceneLayerOverride,
  type SceneLayerPivot,
  type SceneLayerTransform,
} from "./components/layered-scene.js";
export {
  MAX_SCENE_PARTICLES,
  SceneParticles,
  generateSceneParticles,
  type SceneParticleDatum,
  type SceneParticleIntensity,
  type SceneParticlePreset,
  type SceneParticlesProps,
} from "./components/scene-particles.js";
export {
  ComicSceneTransition,
  type ComicTransitionState,
  type ComicTransitionVariant,
  type SceneTransitionProps,
} from "./components/scene-transitions.js";
export {
  SpritePlayer,
  computeSpriteFrameIndex,
  computeSpriteSheetOffset,
  isValidSpriteSheet,
  resolveSpriteSheetFrameCount,
  type SpriteClipMetadata,
  type SpritePlayerProps,
  type SpriteSheetAtlas,
} from "./components/sprite-player.js";
export {
  RIOT_STICKER_SLUGS,
  RiotSticker,
  getRiotStickerSrc,
  type RiotStickerProps,
  type RiotStickerSize,
  type RiotStickerSlug,
  type RiotStickerTilt,
} from "./components/riot-sticker.js";
export {
  SketchAnnotation,
  type SketchAnnotationMark,
  type SketchAnnotationProps,
  type SketchAnnotationTone,
} from "./components/sketch-annotation.js";
export {
  CharacterBadge,
  type CharacterBadgeProps,
  type CharacterBadgeSize,
} from "./components/character-badge.js";
export {
  EXTENDED_LORE_CAST_IDS,
  MOONWITNESS_XII_CAST_IDS,
  ROCKSOUL_CAP_MODES,
  ROCKSOUL_LORE_CAST_IDS,
  ROCKSOUL_LORE_FACTIONS,
  ROCKSOUL_LORE_ROSTER,
  assertNoLoreAliasAutoMerge,
  filterLoreCharacters,
  getExtendedLoreCast,
  getLoreCharacterById,
  getMoonWitnessXiiCast,
  getRocksoulCapMode,
  validateLoreCharacterCanonGuards,
  validateRocksoulLoreRoster,
  type AliasAutoMergeAudit,
  type CanonGuardMetadata,
  type LoreCanonStatus,
  type LoreCanonValidationResult,
  type LoreCharacterFilterQuery,
  type LoreCharacterId,
  type LoreCharacterProfile,
  type LoreDepictionPolicy,
  type LoreFactionMeta,
  type LoreGroupId,
  type LoreVisualRenderingMode,
  type RocksoulCapModeId,
  type RocksoulCapModeSpec,
} from "./lib/character-registry.js";

export {
  MonoBadge,
  ComicSticker,
  StatTile,
  StageHeroBanner,
  SectionCard,
  CopyableSnippet,
  ToastStack,
  type XvBadgeTone,
  type XvToastTone,
  type StatTileProps,
  type StageHeroBannerProps,
  type SectionCardProps,
  type ToastNotice,
} from "./components/xv-primitives.js";
