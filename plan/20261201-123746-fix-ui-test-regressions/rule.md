# Rules & Constraints for Test Regression Fix

## Git & Branching Rules

1. **Branch**: Work on `fix/visual-audit-test-regressions` branched from `dev`
2. **Commits**: Atomic, one component or logical fix per commit
3. **Messages**: Conventional commits format
   - `fix(ui): restore mw-ui-chart-bar class for bar chart`
   - `fix(ui): update CharacterDisplay image path resolution`
   - `test(ui): update expectations for intentional visual-audit improvements`
4. **PR**: Single PR targeting `dev` branch
5. **CI**: Must pass `verify` (commitlint, security, verify) before merge

## Code Quality Rules

1. **No test deletions** - Only update expectations if markup is genuinely improved
2. **Semantic HTML preserved** - All ARIA roles, landmarks, labels must remain valid
3. **Accessibility first** - If test expects accessible markup, component MUST provide it
4. **ForwardRef maintained** - All core primitives already wrapped (done in c47ddad)
5. **TypeScript strict** - No `any` unless absolutely necessary with comment

## Testing Rules

1. **Run locally first** - `bun run test` in packages/ui must pass before push
2. **Full suite** - `npm run test` at root must pass (all workspaces)
3. **Targeted verification** - Run specific test files that were failing
4. **No flaky tests** - If test is timing-dependent, fix the test not the timeout

## Visual-Audit Preservation Rules

1. **Document every revert** - If reverting 473217b change, note WHY in commit
2. **Preserve intentional improvements** - Better spacing, z-index, semantic HTML kept
3. **Update tests for kept changes** - If new markup is better, update test expectations
4. **Design token compliance** - All visual changes must use design tokens, not hardcoded values

## Component-Specific Rules

### Charts (chart.tsx)
- Must render `mw-ui-chart-bar` class on bar elements
- Must have `role="alert">Offline` for loading state
- Line chart titles must match expected format
- Points attribute must be correct SVG coordinates

### PageHeader (page-header.tsx)
- Must have `mw-ui-page-header-title` class on heading
- Must have `mw-ui-page-header-title-accent` for two-tone variant
- headingLevel prop must work correctly

### Table (table.tsx)
- Overflow wrapper: opt-in gets `role="region" aria-label tabindex="0"`
- Overflow wrapper: opt-out stays plain `mw-ui-table-wrap`
- Semantic table markup (`<table><thead><tbody>`) preserved

### Forms (date-picker, number-input, tag-input, field)
- Label `for` must match input `id`
- Controlled/uncontrolled logic: `undefined` = uncontrolled, `null` = controlled empty
- TagInput remove button: `aria-label="Remove {tag}"`
- Required attribute properly merged

### CharacterDisplay (character-display.tsx)
- Image path resolution must match test expectations
- Static portrait: `.webp` preload expected
- SpritePlayer: frame-by-frame PNG sequence acceptable

### Visual Universe (comic-panel, speech-bubble, sticker-badge)
- Canonical SpeechBubble exported from root
- Effects SpeechBubble kept as alias
- Markup attributes match test expectations exactly

## CI/CD Rules

1. **verify job** must pass (typecheck, lint, format:check, build, test)
2. **commitlint** must pass (already passing)
3. **security** must pass (gitleaks, bun audit)
4. **promote job** waits for verify on exact SHA
5. **No manual intervention** - fully automated pipeline

## Definition of Done

- [ ] All 61 unique failing tests pass
- [ ] CI verify: ✅ typecheck, ✅ lint, ✅ format:check, ✅ build, ✅ test
- [ ] CI promote: ✅ passes and merges dev→main
- [ ] No new TypeScript errors
- [ ] No new ESLint warnings
- [ ] Accessibility spot-check: keyboard nav, screen reader labels, landmarks
- [ ] Visual regression check: catalog builds and renders correctly

## Rollback Plan

If fixes introduce new regressions:
1. `git revert` individual fix commits
2. Or `git reset --hard origin/dev` and restart with smaller increments
3. Maximum 2 commits per push to isolate failures