# Design Document: Test Regression Fix Strategy

## Problem Statement

Commit `473217b (fix(visual-audit): resolve mobile z-index, thumbnails, semantic HTML, spacing)` introduced 61 unique test failures by changing:
- HTML markup structure
- CSS class names
- Data attributes
- Component behavior (controlled/uncontrolled, image paths)
- Export patterns

These changes broke test expectations while attempting visual improvements.

## Current Architecture

### Test Structure
```
packages/ui/tests/
├── audit-governance.test.mjs    # Root exports, forwardRef, CSS audit
├── batch-audit.test.mjs         # Core primitives, form semantics, compositions
├── visual-universe.test.mjs     # ComicPanel, SpeechBubble, CharacterDisplay, Effects
├── scene-components.test.mjs    # Scene/animation components
├── scene-fx-audio.test.mjs      # Audio/FX runtime
├── scene-runtime.test.mjs       # SSR, IntersectionObserver
├── signal-riot-a11y.test.mjs    # Accessibility for Signal/Riot components
└── component-specific tests     # Charts, Forms, Navigation, etc.
```

### Component Categories Affected

| Category | Files | Tests Failing |
|----------|-------|---------------|
| Charts | `chart.tsx` | 4 |
| PageHeader/Table/EmptyState | `page-header.tsx`, `table.tsx`, `empty-state.tsx` | 3 |
| Form Controls | `date-picker.tsx`, `number-input.tsx`, `tag-input.tsx`, `field.tsx` | 7 |
| Character/Animation | `character-display.tsx`, `character-reaction.tsx` | 3 |
| Visual Universe | `comic-panel.tsx`, `speech-bubble.tsx`, `sticker-badge.tsx`, `effects` | 5 |
| Compositions | `compositions/*.tsx` | 2 |
| Feedback/Overlay | `popover.tsx`, `sheet.tsx`, `confirm-dialog.tsx` | 5 |
| Navigation | `pagination.tsx`, `breadcrumbs.tsx`, `mode-picker.tsx` | 3 |
| Data Display | `log-console.tsx`, `inbox-popover.tsx`, `kanban-board.tsx` | 3 |
| Command/Dialog | `command.tsx`, `confirm-dialog.tsx` | 2 |
| Accordion/RadioGroup | `accordion.tsx`, `radio-group.tsx` | 1 |
| CopyButton | `copy-button.tsx` | 1 |
| Skeleton/LiveIndicator | `skeleton.tsx`, `live-indicator.tsx` | 2 |
| Ink/Doodle/Anime Effects | `ink-effects`, `doodle-effects`, `anime-effects` | 4 |
| SSR/Animation Visibility | `useAnimationVisibility` | 2 |
| Exports/Modules | `index.ts`, `speech-bubble.tsx`, `themes.ts` | 4 |
| CSS/Style | component CSS | 2 |
| ParseNumber util | `utils.ts` | 1 |

## Fix Strategy Design

### Decision Framework: Intentional vs Accidental

For each failing test, apply this decision tree:

```
Test Fails
    │
    ├─► Was the change in 473217b INTENTIONAL?
    │       │
    │       ├─ YES (deliberate visual/accessibility improvement)
    │       │     │
    │       │     ├─ Is new markup BETTER (more semantic, accessible, performant)?
    │       │     │     │
    │       │     │     ├─ YES → UPDATE TEST expectations
    │       │     │     │     Document rationale in test comment
    │       │     │     │
    │       │     │     └─ NO (subjective) → REVERT to passing state
    │       │     │           Keep improvement in separate PR with new tests
    │       │     │
    │       │     └─ Document decision in commit message
    │       │
    │       └─ NO (accidental side-effect of refactoring)
    │             │
    │             └─ REVERT the specific change
    │                 Keep other intentional changes from same file
    │
    └─► Is test expectation WRONG (outdated)?
            │
            ├─ YES → UPDATE TEST to match correct behavior
            └─ NO → FIX COMPONENT to match expectation
```

### Component-Level Fix Designs

#### 1. Charts (`chart.tsx`)

**Issues:**
- Missing `mw-ui-chart-bar` class on bar elements
- Missing `role="alert">Offline` for loading state
- Line chart title format mismatch
- Points attribute incorrect

**Fix Design:**
```tsx
// BarChart - restore class
<rect className="mw-ui-chart-bar" ... />

// Loading state - restore role="alert"
{loading && (
  <div role="alert" className="mw-ui-chart-loading">
    Offline
  </div>
)}

// LineChart - fix title format
<title>{`API, ${timeLabel}: ${value} req`}</title>

// Points - ensure correct coordinate format
points={`${x1},${y1} ${x2},${y2} ...`}
```

#### 2. PageHeader (`page-header.tsx`)

**Issues:**
- Missing `mw-ui-page-header-title` class
- Missing `mw-ui-page-header-title-accent` for two-tone
- headingLevel prop not applied

**Fix Design:**
```tsx
const HeadingTag = `h${headingLevel}` as keyof JSX.IntrinsicElements;
<HeadingTag className={cn("mw-ui-page-header-title", twoTone && "mw-ui-page-header-title-accent")}>
  {title}
</HeadingTag>
```

#### 3. Table (`table.tsx`)

**Issues:**
- Overflow wrapper: opt-in missing ARIA attributes
- Overflow wrapper: opt-out has extra attributes

**Fix Design:**
```tsx
// Opt-in (with horizontal scroll)
<div 
  className="mw-ui-table-wrap" 
  data-slot="table-wrap"
  role="region" 
  aria-label={ariaLabel}
  aria-describedby={describedBy}
  tabIndex={0}
>

// Opt-out (no horizontal scroll)
<div className="mw-ui-table-wrap" data-slot="table-wrap">
```

#### 4. Form Controls

**DatePicker (`date-picker.tsx`):**
```tsx
// Label association
<label htmlFor={inputId}>{label}</label>
<input id={inputId} ... />

// Controlled logic
const isControlled = value !== undefined;
const handleChange = (newVal) => {
  if (!isControlled) setInternalValue(newVal);
  onChange?.(newVal);
};
```

**TagInput (`tag-input.tsx`):**
```tsx
// Remove button aria-label
<button aria-label={`Remove ${tag}`} ... >
```

#### 5. CharacterDisplay (`character-display.tsx`)

**Issues:**
- Image path resolution expects `.webp` preload
- Currently renders `.png` with frame suffix

**Fix Design:**
```tsx
// Preload expression-specific webp
const expressionImage = `/cdn/animation/${characterId}-${expression}/${characterId}-expression-${expression}.webp`;

// Fallback to idle frame PNG for animation
const idleFrame = `/cdn/animation/${characterId}-idle/${characterId}-idle-frame-01.png`;
```

#### 6. Visual Universe Components

**ComicPanel (`comic-panel.tsx`):**
- Restore expected `data-frame="torn"` attribute
- Restore manga frame structure

**SpeechBubble (`speech-bubble.tsx`):**
- Canonical export from root barrel
- Effects variant as alias

**StickerBadge (`sticker-badge.tsx`):**
- Restore expected markup attributes

#### 7. Exports (`index.ts`)

**Already Fixed (c47ddad):**
- Command, ToastHost removed from root (scoped to subpaths)

**Remaining:**
- Verify SpeechBubble canonical + effects alias
- Verify themes explicit export
- Verify visual universe subpaths

## Risk Mitigation Design

### Accessibility Regression Prevention

1. **Automated**: Tests already check ARIA roles, landmarks, labels
2. **Manual**: After fixes, spot-check with:
   - Keyboard-only navigation
   - Screen reader (NVDA/VoiceOver) on key components
   - axe-core audit on catalog pages

### Visual Regression Prevention

1. **Catalog build**: `npm run catalog:build` must succeed
2. **Storybook/Visual tests**: If available, run visual regression
3. **Design token compliance**: All colors, spacing via tokens

### Incremental Delivery

```
Commit 1: Fix Category A (Charts, PageHeader, Table) - highest impact
Commit 2: Fix Category D (Forms) - user-facing inputs
Commit 3: Fix Category B (CharacterDisplay) - visual universe
Commit 4: Fix Category C (Semantic HTML/ARIA) - accessibility
Commit 5: Fix Category E (Component Logic) - interactions
Commit 6: Fix Category F/G (Exports, CSS) - infrastructure
Commit 7: Update tests for intentional improvements
```

Each commit: run `bun run test` locally, verify subset passes.

## Success Metrics

| Metric | Target |
|--------|--------|
| Unique tests passing | 61/61 (100%) |
| Total tests passing | 169+/169+ |
| CI verify job | ✅ pass |
| CI promote job | ✅ pass |
| TypeScript errors | 0 |
| ESLint warnings | 0 (or pre-existing only) |
| Accessibility score | No regression |
| Visual catalog | Builds & renders |