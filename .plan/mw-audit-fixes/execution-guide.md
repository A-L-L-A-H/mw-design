# MW-Design Audit Fix Plan - Execution Guide

## 🎯 Goal
Complete autonomous audit fixes (T01-T10) and land changes to `dev` branch.

## 📋 Current Status (as of 2026-12-01)
- **Branch:** `dev` with 100 modified files (uncommitted)
- **Completed:** T01-T08 verified via evidence proofs
- **Remaining:** T09 (Google Fonts), T10 (skip link/id)
- **Visual Audit:** Browser subagent running at <co>localhost:5173</co: 11:[0]>

## 🔧 Immediate Actions Required

### 1. Implement T09 - Google Fonts CDN Removal
- Remove preconnect link from `apps/ui-catalog/index.html`
- Add local fonts.css reference via ASSET_PREFIXES
- Import fonts.css in main.tsx before Catalog component

### 2. Implement T10 - Skip Link & ID Fix
- Remove duplicate `id="catalog-main"` from portal branch
- Keep ID on docs branch only
- Add skip link component to portal branch top
- Verify skip link appears in both branches

### 3. Run Visual Audit Verification
- Browser subagent will report UI/UX issues
- Capture screenshots of problem areas
- Document accessibility findings

### 4. Execute Final Verification Commands
```powershell
# Line ending check
git -c core.safecrlf=false diff --stat --ignore-cr-at-eol 2>$null | Select-Object -Last 20

# Install dependencies
bun install

# Lint check
bun run lint

# Test run
bun run test --workspace=@moonwitness/ui-catalog

# Build verification
npm run build --workspace=@moonwitness/ui-catalog

# Bundle budget check
node apps/ui-catalog/scripts/check-ui-catalog-budget.mjs
```

### 5. CI Integration Updates
- Add new test to CI workflow
- Wire budget script into package.json scripts
- Update bundle-budget.json thresholds if needed

## 📊 Evidence & References
- [Plan Manifest](file:///.plan/mw-audit-fixes/manifest.json)
- [Wave Specs](file:///.plan/mw-audit-fixes/specs/)
- [Evidence Proofs](file:///.plan/mw-audit-fixes/evidence/)
- [Browser Audit](file:///C:/Users/bjo16/.gemini/antigravity/brain/6dce26dd-ecbc-4907-b744-57d007f2a75e/.system_generated/logs/transcript.jsonl)

## 🚀 Commit Strategy
1. **Stage all changes**: `git add .`
2. **Create commits**: 
   - `git commit -m "fix: remove google fonts cdn and add local fallback (T09)"`
   - `git commit -m "fix: add skip link and resolve duplicate id (T10)"`
3. **Push**: `git push origin dev`

## ⚠️ Critical Notes
- Do NOT modify line endings without confirming it's intentional
- Preserve existing uncommitted work - no checkout/reset
- Browser audit findings may require additional UI adjustments
- All changes must pass CI before merge