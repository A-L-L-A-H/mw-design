# Detailed Plan: Fix @moonwitness/ui Test Failures

## Executive Summary
- **Total Unique Failures**: 61 tests (each appears 2x in output = 122 failure lines)
- **Root Cause**: Commit `473217b (visual-audit)` changed HTML markup, CSS classes, data attributes, and component behavior
- **Impact**: CI `verify` job fails → blocks `promote` job → dev cannot merge to main

---

## Failure Analysis by Category

### 🔴 Category A: Visual-Audit Markup Changes (22 tests)
*Direct result of commit 473217b changes to component HTML structure*

| Test | Component | Expected vs Actual |
|------|-----------|-------------------|
| bar chart provides localized values | Chart/BarChart | expects `class="mw-ui-chart-bar"` |
| charts distinguish loading/error/empty/zero | Chart | expects `role="alert">Offline` |
| line chart includes series legend | Chart/LineChart | expects `<title>API, 09.00: 4 req</title>` |
| line chart places single reading at finite x | Chart/LineChart | expects `points="32,40"` |
| PageHeader supports two-tone split brush | PageHeader | expects `class="mw-ui-page-header-title-accent"` |
| PageHeader, Table, EmptyState support treatment/density/headingLevel | PageHeader/Table/EmptyState | expects `<h2 class="mw-ui-page-header-title">` |
| pagination is controlled, bounded | Pagination | expects `Page 1 of 4` text |
| composition parts retain landmarks | Composition | expects `<h1>Users</h1>` |
| popover title renders typed heading | Popover | expects `<h2 data-slot="popover-title">` |
| table overflow wrapper labeled keyboard-focusable | Table | expects `role="region" aria-label="..." tabindex="0"` |
| table overflow semantics remain opt-in | Table | expects plain `<div class="mw-ui-table-wrap">` |
| field preserves child ARIA and native required | Field | expects `id="code" required=""` |
| labeled skeleton is status and chart scroll accessible | Skeleton/Chart | expects `aria-label="Loading..." role="status"` |
| ErrorState, Breadcrumbs, BrandMark, EmptyState, Pagination variants render cleanly | Multiple | various markup expectations |
| core controls preserve native form semantics | Input/Select/Field | various native attributes |

**Fix Strategy**: 
- **Option A**: Revert specific markup changes in 473217b that break tests
- **Option B**: Update test expectations to match new (improved) markup
- **Decision**: Use Option A for accidental changes, Option B for intentional improvements

---

### 🟡 Category B: Image/Animation Path Resolution (3 tests)

| Test | Component | Issue |
|------|-----------|-------|
| CharacterDisplay static portrait, SpritePlayer | CharacterDisplay/CharacterReaction | expects `.webp`, renders `.png` with `kuro-signal-idle-frame-01.png` |
| Phase 8: CHARACTER_REGISTRY exports 30 chars | CharacterRegistry | related to image paths |
| anime effect animations and rough grunge artwork | Anime effects | decorative attributes mismatch |

**Fix Strategy**: 
- Update CharacterDisplay image resolution logic to match test expectations
- Verify sprite/animation asset naming conventions

---

### 🟡 Category C: Semantic HTML / ARIA Compliance (8 tests)

| Test | Component | Issue |
|------|-----------|-------|
| interactive primitives retain native Radix roles | All Radix-based | role/attribute mismatch |
| new compositions expose state, count, keyboard-accessible | Compositions | keyboard/ARIA semantics |
| ink effects render as decorative shared primitives | Ink effects | `aria-hidden` expectations |
| doodle crown, smiley decorative motifs non-interactive | Doodle effects | decorative markers |
| Phase 3 raw-art primitives magenta/cyan variants | Raw art | data attributes |
| SSR animated primitives never freeze at opacity:0 | SSR animations | entrance keyframes |
| live indicator binds to active state with non-color label | LiveIndicator | accessibility label |
| useAnimationVisibility re-attaches IntersectionObserver | useAnimationVisibility | observer lifecycle |

**Fix Strategy**: 
- Verify semantic HTML still meets accessibility standards
- Update tests if markup is now MORE semantic
- Fix if regressions detected

---

### 🟡 Category D: Form Controls & Input Behavior (7 tests)

| Test | Component | Issue |
|------|-----------|-------|
| date picker associates label, description, error | DatePicker | label `for` attributes |
| date picker treats undefined as uncontrolled | DatePicker | controlled/uncontrolled logic |
| date picker treats null as controlled empty | DatePicker | null handling |
| number input renders decimal, currency, disabled | NumberInput | formatting/attributes |
| number input treats undefined/uncontrolled | NumberInput | controlled logic |
| tag input renders keyboard-accessible removable tags | TagInput | `aria-label="Remove moon"` |
| tag input serializes committed tags only | TagInput | serialization logic |
| tag input enforces committed-tag required validity | TagInput | validation |
| tag input ignores commit keys during IME | TagInput | IME handling |
| parseNumber keeps decimal normalization | parseNumber util | number parsing |

**Fix Strategy**: 
- These may be behavior changes from visual-audit refactoring
- Audit each component's form semantics

---

### 🟢 Category E: Component Logic / State Management (5 tests)

| Test | Component | Issue |
|------|-----------|-------|
| Accordion and RadioGroup toggle expanded/selected | Accordion/RadioGroup | state interaction |
| ConfirmDialog enforces busy guard, warning, consequence | ConfirmDialog | dialog state |
| CopyButton writes clipboard, updates copied state | CopyButton | clipboard + state timeout |
| Command renders static markup and filters/selects | Command | filtering logic |
| Sheet opens via trigger, exposes side, closes via SheetClose | Sheet | open/close/side |
| KanbanBoard supports ArrowLeft/Right keyboard moves | KanbanBoard | keyboard nav |
| InboxPopover renders unread badge and error retry | InboxPopover | badge/error state |
| LogConsole filters by level/source/search | LogConsole | filtering |
| LogConsole renders controls/counts/entries compact | LogConsole | compact mode |
| LogConsole supports terminal display mode | LogConsole | terminal mode |
| ModePicker keeps separate instances free of hardcoded IDs | ModePicker | ID uniqueness |
| ModePicker marks active mode and dismisses | ModePicker | active/dismiss |

**Fix Strategy**: 
- Likely state logic changes from refactoring
- Check for accidental behavior changes

---

### 🟢 Category F: Export/Module Issues (4 tests)

| Test | Issue |
|------|-------|
| package exports @moonwitness/ui/themes explicitly | Theme exports |
| package exports all visual universe subpaths | Visual universe exports |
| root barrel exports all 9 non-optional-peer modules | Root exports |
| barrel exports canonical SpeechBubble, keeps effects alias | SpeechBubble alias |

**Fix Strategy**: 
- Check if exports changed in index.ts or component files
- May relate to forwardRef wrapping changes

---

### 🟢 Category G: CSS/Style Issues (2 tests)

| Test | Issue |
|------|-------|
| component CSS contains no global element or ID selectors | CSS audit |
| effects source documents deprecations | Effect docs |

---

## Component-Level Impact Map

```
@moonwitness/ui
├── Charts (4 failures) - bar, line, loading states
├── PageHeader/Table/EmptyState (3 failures) - treatment, density, headings
├── Form Controls (7 failures) - DatePicker, NumberInput, TagInput, Field
├── Character/Animation (3 failures) - CharacterDisplay, SpritePlayer, Registry
├── Visual Universe (5 failures) - ComicPanel, SpeechBubble, StickerBadge, Effects
├── Compositions/New Components (2 failures) - keyboard semantics, landmarks
├── Feedback/Overlay (5 failures) - Popover, Sheet, ConfirmDialog, Toast, Popover
├── Navigation (3 failures) - Pagination, Breadcrumbs, ModePicker
├── Data Display (3 failures) - LogConsole, InboxPopover, KanbanBoard
├── Command/Dialog (2 failures) - Command, ConfirmDialog
├── Accordion/RadioGroup (1 failure) - state toggle
├── CopyButton (1 failure) - clipboard state
├── Skeleton/LiveIndicator (2 failures) - status roles
├── Ink/Doodle/Anime Effects (4 failures) - decorative primitives
├── SSR/Animation Visibility (2 failures) - IntersectionObserver
├── Exports/Modules (4 failures) - barrel, themes, subpaths
├── CSS (2 failures) - global selectors
└── ParseNumber util (1 failure) - number parsing
```

---

## Detailed Action Plan

### Phase 1: Diagnostic & Triage (2-3 hours)

#### 1.1 Deep Dive into Commit 473217b
```bash
# Review exact changes per file
git show 473217b -- packages/ui/src/components/button.tsx
git show 473217b -- packages/ui/src/components/comic-panel.tsx
git show 473217b -- apps/ui-catalog/src/EmpireOfLightHero.tsx
git show 473217b -- apps/ui-catalog/src/styles.css
```

#### 1.2 For Each Failing Test, Determine:
- [ ] Is the test expectation CORRECT (semantic HTML, accessibility)?
- [ ] Is the new markup BETTER, WORSE, or NEUTRAL?
- [ ] Was the change INTENTIONAL (visual improvement) or ACCIDENTAL (refactor side-effect)?

#### 1.3 Categorize Each Failure:
| Test | Category | Intentional? | Fix Type |
|------|----------|--------------|----------|
| ... | A | Yes/No | Revert Test / Update Test / Fix Component |

---

### Phase 2: Strategic Fixes (4-6 hours)

#### Priority 1: Quick Wins - Revert Accidental Changes (1-2 hrs)
Files to check for accidental markup removal:
- `button.tsx` - loading spinner wrapper changes
- `comic-panel.tsx` - structural changes
- `character-stage.tsx` - minor changes

#### Priority 2: Component-Level Fixes (2-3 hrs)

**Charts (4 tests)** - `packages/ui/src/components/chart.tsx`
- Restore `mw-ui-chart-bar` class
- Restore `role="alert">Offline` for loading state
- Fix line chart title/points rendering

**PageHeader/Table/EmptyState (3 tests)** - `page-header.tsx`, `table.tsx`, `empty-state.tsx`
- Restore `mw-ui-page-header-title` / `mw-ui-page-header-title-accent` classes
- Fix table wrapper ARIA attributes
- Verify headingLevel prop works

**Form Controls (7 tests)** - `date-picker.tsx`, `number-input.tsx`, `tag-input.tsx`, `field.tsx`
- Fix label `for` associations
- Restore controlled/uncontrolled logic
- Fix TagInput `aria-label` for remove buttons

**Character/Animation (3 tests)** - `character-display.tsx`, `character-reaction.tsx`
- Fix image path resolution to match expected `.webp` naming

**Visual Universe (5 tests)** - `comic-panel.tsx`, `speech-bubble.tsx`, `sticker-badge.tsx`, `effects`
- Restore expected markup/attributes per test

#### Priority 3: Test Updates for Intentional Improvements (1-2 hrs)
For changes that ARE improvements (better semantic HTML, better accessibility):
- Update test expectations to match new reality
- Document WHY change was made

---

### Phase 3: Verification & CI (1 hour)

```bash
# 1. Run full test suite locally
cd packages/ui && bun run test

# 2. Run all workspace tests
cd ../.. && npm run test

# 3. Check specific test files that were failing
cd packages/ui && bun test tests/batch-audit.test.mjs
cd packages/ui && bun test tests/visual-universe.test.mjs
cd packages/ui && bun test tests/audit-governance.test.mjs

# 4. Push and verify CI
git add . && git commit -m "fix(ui): resolve visual-audit test regressions"
git push origin dev
```

---

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Reverting visual improvements loses design work | Medium | High | Document what's reverted; re-apply intentionally with test updates |
| Missing semantic HTML regressions | Medium | High | Run accessibility audit after fixes |
| New test updates introduce false positives | Low | Medium | Peer review test changes |
| CI flakiness from timing-dependent tests | Low | Medium | Verify locally multiple times |

---

## Success Criteria

- [ ] All 61 unique tests pass (108+61 = 169+ total)
- [ ] CI `verify` job passes
- [ ] CI `promote` job passes  
- [ ] No accessibility regressions (manual spot-check)
- [ ] Visual improvements from 473217b preserved where intentional

---

## Estimated Timeline

| Phase | Duration | Notes |
|-------|----------|-------|
| Phase 1: Diagnostic | 2-3 hrs | Can parallelize by component |
| Phase 2: Fixes | 4-6 hrs | Depends on # of intentional vs accidental |
| Phase 3: Verification | 1 hr | CI run ~2 min |
| **Total** | **7-10 hrs** | ~1-2 work days |

---

## Immediate Next Steps

1. **Start Phase 1 now**: Analyze 473217b changes vs test expectations
2. **Create fix branch**: `fix/visual-audit-test-regressions`
3. **Work component by component** to isolate changes
4. **Commit frequently** with descriptive messages

---

*Generated: $(date)*
*Branch: dev (commit c47ddad - forwardRef fixes already applied)*