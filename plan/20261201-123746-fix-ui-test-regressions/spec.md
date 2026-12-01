# Specification: Test Regression Fixes

## Scope

Fix all 61 unique test failures in `@moonwitness/ui` introduced by commit `473217b (visual-audit)`.

## Requirements

### Functional Requirements

| ID | Requirement | Priority | Category |
|----|-------------|----------|----------|
| FR-01 | BarChart renders `mw-ui-chart-bar` class on bar elements | P0 | Charts |
| FR-02 | Charts show `role="alert">Offline` for loading state | P0 | Charts |
| FR-03 | LineChart title matches format `API, HH.MM: N req` | P0 | Charts |
| FR-04 | LineChart points attribute has correct SVG coordinates | P0 | Charts |
| FR-05 | PageHeader has `mw-ui-page-header-title` class | P0 | PageHeader |
| FR-06 | PageHeader two-tone variant has `mw-ui-page-header-title-accent` | P0 | PageHeader |
| FR-07 | PageHeader headingLevel prop renders correct heading tag | P0 | PageHeader |
| FR-08 | Table overflow wrapper (opt-in) has `role="region" aria-label tabindex="0"` | P0 | Table |
| FR-09 | Table overflow wrapper (opt-out) is plain `mw-ui-table-wrap` | P0 | Table |
| FR-10 | Pagination shows "Page X of Y" text | P0 | Pagination |
| FR-11 | Field merges child `required` attribute correctly | P0 | Field |
| FR-12 | Skeleton has `aria-label="Loading..." role="status"` | P0 | Skeleton |
| FR-13 | DatePicker label `for` matches input `id` | P0 | DatePicker |
| FR-14 | DatePicker `undefined` = uncontrolled, `null` = controlled empty | P0 | DatePicker |
| FR-15 | NumberInput renders decimal, currency, disabled correctly | P0 | NumberInput |
| FR-16 | TagInput remove button has `aria-label="Remove {tag}"` | P0 | TagInput |
| FR-17 | TagInput serializes committed tags only | P0 | TagInput |
| FR-18 | CharacterDisplay preloads expression `.webp` image | P0 | CharacterDisplay |
| FR-19 | ComicPanel has `data-frame="torn"` attribute | P0 | ComicPanel |
| FR-20 | SpeechBubble canonical exported from root, effects as alias | P0 | SpeechBubble |
| FR-21 | Popover title renders `<h2 data-slot="popover-title">` | P0 | Popover |
| FR-22 | Composition parts have `<h1>` landmarks | P0 | Compositions |
| FR-23 | All Radix-based components retain native roles | P0 | All |
| FR-24 | Ink/Doodle effects have `aria-hidden` decorative markers | P0 | Effects |
| FR-25 | SSR animated primitives have entrance keyframes | P0 | SSR |
| FR-26 | CopyButton clipboard + copied state timeout works | P0 | CopyButton |
| FR-27 | Command filtering/selection works | P0 | Command |
| FR-28 | Sheet open/close/side attribute works | P0 | Sheet |
| FR-29 | Accordion/RadioGroup toggle state works | P0 | Accordion/RadioGroup |
| FR-30 | ConfirmDialog busy guard + warning/consequence renders | P0 | ConfirmDialog |
| FR-31 | KanbanBoard ArrowLeft/Right keyboard moves | P0 | KanbanBoard |
| FR-32 | InboxPopover unread badge + error retry | P0 | InboxPopover |
| FR-33 | LogConsole filtering by level/source/search | P0 | LogConsole |
| FR-34 | LogConsole compact mode + terminal mode | P0 | LogConsole |
| FR-35 | ModePicker unique IDs + active/dismiss | P0 | ModePicker |
| FR-36 | Themes exported explicitly from root | P0 | Exports |
| FR-37 | Visual universe subpaths exported | P0 | Exports |
| FR-38 | Root barrel exports 9 non-optional-peer modules | P0 | Exports |
| FR-39 | No global element/ID selectors in component CSS | P0 | CSS |
| FR-40 | Effects deprecations documented | P0 | Effects |
| FR-41 | parseNumber decimal normalization + strict integer | P0 | Utils |

### Non-Functional Requirements

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-01 | All tests pass in CI verify job | 100% |
| NFR-02 | No TypeScript compilation errors | 0 errors |
| NFR-03 | No new ESLint warnings | 0 new |
| NFR-04 | Accessibility: no regression in ARIA/landmarks | PASS |
| NFR-05 | Visual catalog builds and renders | PASS |
| NFR-06 | ForwardRef on all core primitives (already done) | PASS |
| NFR-07 | Command/ToastHost scoped to subpaths (already done) | PASS |

## Test Specifications

### Existing Tests to Make Pass (61 unique)

Each test must pass with exact expectations. Key test files:

1. **batch-audit.test.mjs**
   - `core primitives support React.forwardRef` ✓ (fixed in c47ddad)
   - `root barrel exports core primitives...` ✓ (fixed in c47ddad)
   - `charts distinguish loading, error, empty, zero` → FR-02
   - `composition parts retain landmarks` → FR-22
   - `popover title renders typed heading` → FR-21
   - `table overflow wrapper labeled` → FR-08
   - `table overflow semantics opt-in` → FR-09
   - `field preserves child ARIA required` → FR-11
   - `labeled skeleton status` → FR-12
   - `interactive primitives retain Radix roles` → FR-23
   - `ink effects decorative aria-hidden` → FR-24
   - `doodle motifs non-interactive` → FR-24
   - `SSR animated primitives entrance` → FR-25
   - `useAnimationVisibility IntersectionObserver` → FR-25
   - `live indicator non-color label` → FR-25

2. **visual-universe.test.mjs**
   - `ComicPanel, MangaFrame, SpeechBubble, StickerBadge markup` → FR-19, FR-20
   - `CharacterDisplay static portrait, SpritePlayer` → FR-18
   - `barrel exports canonical SpeechBubble` → FR-20
   - `effects SpeechBubble canonical markup` → FR-20
   - `effects source documents deprecations` → FR-40
   - `Phase 8 CHARACTER_REGISTRY 30 chars` → FR-18
   - `anime effect animations decorative attributes` → FR-24
   - `phase 3 raw-art primitives magenta/cyan` → FR-24

3. **audit-governance.test.mjs**
   - `package exports themes explicitly` → FR-36
   - `package exports visual universe subpaths` → FR-37
   - `root barrel exports 9 non-optional-peer` → FR-38
   - `component CSS no global selectors` → FR-39

4. **Component-specific test files**
   - Charts tests → FR-01, FR-03, FR-04
   - PageHeader tests → FR-05, FR-06, FR-07
   - Pagination tests → FR-10
   - Form control tests → FR-13, FR-14, FR-15, FR-16, FR-17
   - CopyButton tests → FR-26
   - Command tests → FR-27
   - Sheet tests → FR-28
   - Accordion/RadioGroup tests → FR-29
   - ConfirmDialog tests → FR-30
   - KanbanBoard tests → FR-31
   - InboxPopover tests → FR-32
   - LogConsole tests → FR-33, FR-34
   - ModePicker tests → FR-35
   - parseNumber tests → FR-41

## Acceptance Criteria

### Per Component

| Component | Acceptance Criteria |
|-----------|---------------------|
| chart.tsx | All 4 chart tests pass; visual rendering unchanged |
| page-header.tsx | All 3 PageHeader tests pass; headingLevel works |
| table.tsx | Both table overflow tests pass; semantics correct |
| pagination.tsx | Pagination text test passes |
| field.tsx | Field required attribute test passes |
| skeleton.tsx | Skeleton status test passes |
| date-picker.tsx | All 3 DatePicker tests pass |
| number-input.tsx | Both NumberInput tests pass |
| tag-input.tsx | All 4 TagInput tests pass |
| character-display.tsx | CharacterDisplay tests pass; images load |
| comic-panel.tsx | ComicPanel markup test passes |
| speech-bubble.tsx | SpeechBubble canonical/alias tests pass |
| popover.tsx | Popover title heading test passes |
| compositions | Landmark tests pass |
| All Radix components | Role retention tests pass |
| ink/doodle/anime effects | Decorative marker tests pass |
| SSR animations | Entrance keyframe tests pass |
| copy-button.tsx | CopyButton clipboard test passes |
| command.tsx | Command filter/select test passes |
| sheet.tsx | Sheet open/close/side test passes |
| accordion/radio-group | Toggle state test passes |
| confirm-dialog.tsx | Busy guard test passes |
| kanban-board.tsx | Keyboard move test passes |
| inbox-popover.tsx | Badge/error test passes |
| log-console.tsx | All LogConsole tests pass |
| mode-picker.tsx | Both ModePicker tests pass |
| index.ts / themes.ts | Export tests pass |
| component CSS | No global selector test passes |
| effects docs | Deprecation doc test passes |
| utils.ts (parseNumber) | parseNumber test passes |

### CI Pipeline

```
✅ commitlint (already passing)
✅ security (gitleaks + bun audit)
✅ verify (typecheck, lint, format:check, build, test) ← MUST FIX
✅ promote (waits for verify on exact SHA) ← UNBLOCKED
✅ release (triggers after promote)
```

## Implementation Constraints

1. **Do not modify test logic** unless change is intentional improvement
2. **Preserve forwardRef wrapping** (done in c47ddad)
3. **Keep Command/ToastHost scoped to subpaths** (done in c47ddad)
4. **Use design tokens** for all visual properties
5. **Maintain TypeScript strict mode** compliance
6. **No runtime dependencies added**

## Deliverables

1. **Fixed component files** in `packages/ui/src/components/`
2. **Fixed index.ts** exports (if needed)
3. **Fixed utils.ts** (if needed)
4. **Updated test files** (only for intentional improvements)
5. **Git commits** with conventional messages
6. **PR to dev branch** with all fixes
7. **CI verify passing** screenshot/log
8. **CI promote passing** confirmation