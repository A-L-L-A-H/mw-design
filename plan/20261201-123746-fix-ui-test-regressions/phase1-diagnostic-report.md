# Phase 1 Diagnostic Report

## Executive Summary

**Total Unique Failures**: 61 tests (appears as 122 in output due to 2x runs)
**Build Status**: ✅ TypeScript compiles successfully
**Root Cause**: NOT commit 473217b alone - multiple accumulated issues

## Key Finding: 473217b Only Changed 5 Files

```
473217b --stat:
 apps/ui-catalog/src/EmpireOfLightHero.tsx      | 11 changes
 apps/ui-catalog/src/styles.css                 |  6 additions
 packages/ui/src/components/button.tsx          | 37 changes (structure, not markup)
 packages/ui/src/components/character-stage.tsx |  2 additions
 packages/ui/src/components/comic-panel.tsx     |  2 additions (data-surface)
```

**Analysis**: These changes are MINIMAL and mostly additive (adding data-surface, wrapping spinner in Fragment). They should NOT cause 61 failures.

## Actual Failure Categories

### 1. Export/Module Issues (CRITICAL - 4 tests)
These are likely from c47ddad (our forwardRef commit) removing Command/ToastHost from root:

- `package exports @moonwitness/ui/themes explicitly`
- `package exports all visual universe subpaths`
- `root barrel exports all 9 non-optional-peer visual, scene, and effect modules`
- `barrel exports the canonical SpeechBubble and keeps the effects one as an alias`

**Fix**: Check exports in index.ts

### 2. Form Control Logic Issues (CRITICAL - 7 tests)
These look like actual component behavior bugs:

- `date picker treats undefined as uncontrolled` → expects `2024-02-29`, gets `''`
- `number input treats undefined as uncontrolled` → expects `12.5`, gets `''`
- `parseNumber keeps decimal normalization` → expects `12.5`, gets `null`
- `tag input serializes committed tags`
- `tag input enforces committed-tag required validity`
- `tag input ignores commit keys during IME`
- `tag input renders keyboard-accessible removable tags`

**Fix**: Controlled/uncontrolled logic, value handling

### 3. Component State/Logic Issues (CRITICAL - 11 tests)

- `Accordion and RadioGroup toggle expanded/selected` → `data-expanded` not found
- `ModePicker marks active mode` → `data-active` not found
- `CopyButton writes clipboard` → clipboard state
- `Command renders static markup` → filtering
- `Sheet opens via trigger` → open/close/side
- `ConfirmDialog enforces busy guard` → state
- `KanbanBoard supports ArrowLeft/Right` → keyboard
- `InboxPopover renders unread badge` → badge state
- `LogConsole filters/renders` → filtering
- `useAnimationVisibility re-attaches IntersectionObserver` → observer lifecycle

**Fix**: Component state management

### 4. Markup/Attribute Issues (MODERATE - 22 tests)
HTML structure expectations:

- Charts: `mw-ui-chart-bar`, `role="alert"`, title format
- PageHeader: `mw-ui-page-header-title` class
- Table: `role="region" aria-label tabindex`
- Pagination: `Page 1 of 4` text
- Field: `id="code" required=""`
- Skeleton: `aria-label="Loading" role="status"`
- Popover: `<h2 data-slot="popover-title">`

**Fix**: Restore markup or update tests

### 5. Visual Universe Issues (MODERATE - 5 tests)

- `ComicPanel, MangaFrame, SpeechBubble, StickerBadge markup`
- `CharacterDisplay static portrait` → image path `.webp` vs `.png`
- `effects SpeechBubble renders through canonical markup`
- `Phase 8 CHARACTER_REGISTRY 30 chars`

**Fix**: Image paths, component exports

### 6. Semantic HTML/ARIA Issues (MODERATE - 8 tests)

- `interactive primitives retain native Radix roles`
- `new compositions expose state, count, keyboard-accessible`
- `ink effects render as decorative shared primitives`
- `doodle crown, smiley decorative motifs non-interactive`
- `phase 3 raw-art primitives magenta/cyan variants`
- `SSR animated primitives never freeze at opacity:0`
- `live indicator binds to active state`

**Fix**: ARIA attributes, semantic HTML

### 7. CSS Issues (LOW - 2 tests)

- `component CSS contains no global element or ID selectors`
- `effects source documents deprecations`

**Fix**: CSS audit, documentation

## Critical Issue Identified

**Export Problem**: Tests expect certain exports that may have been broken:

```javascript
// Test expects:
SpeechBubble in root barrel

// After c47ddad:
SpeechBubble might not be exported correctly
```

Let me verify this hypothesis next.