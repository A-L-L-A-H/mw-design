# MW-Design Audit Visual Findings Report

**Browser Audit Completed:** 2026-12-01T00:23:56Z  
**Subagent:** `6dce26dd-ecbc-4907-b744-57d007f2a75e`  
**App URL:** http://localhost:3000 (not 5173)  
**Screenshots:** [Browser Evidence](file:///C:/Users/bjo16/.gemini/antigravity/brain/9f5a7859-a0f3-49c8-b529-029f15a733d4/browser_evidence/6dce26dd-ecbc-4907-b744-57d007f2a75e/)

## ✅ Good Baseline
- SPA with hash routing, single title "A-L-L-A-H.COM — Empire of Light"
- Proper HTML lang="en", meta description, theme-color (#05060b), viewport
- **50 asset requests** - all resolved successfully, no broken images
- Hero citadel + 3 wordmark/sticker images + 9 world thumbnails + footer sanctuary load from `packages/assets`

## 🚨 Critical Issues

### 1. Accessibility & HTML Validity
- **Empty `<img>` elements:** Several `<img>` tags emit with empty `src` AND empty `alt` (placeholder nodes)
  - **Impact:** A11y violation, layout gaps, HTML-validity failure
  - **Priority:** High - affects screen reader users

### 2. Mobile Layout Bug (390px)
- **Quick studio actions overlap:** CREATE / SHARE / BUILD are **[occluded]** (covered by another layer) on hero at narrow widths
- EXPLORE / LEARN buttons work fine → **z-index stacking bug**
- **Priority:** High - blocks mobile UX for 3/5 primary actions

### 3. Semantic HTML Issues
- **World cards:** `<button>` elements containing nested `<li>` (list items inside buttons)
- **Navigation:** Uses buttons instead of links → cannot open in new tabs or be crawled by search engines
- **Mobile search:** Separate trigger instead of inline searchbox
- **Priority:** Medium - impacts SEO and UX patterns

### 4. Console Error
- **React forwardRef warning:** "forwardRef render functions accept exactly two parameters" from Vite deps
- **Impact:** Code smell in component wrapper, may affect hot reload stability
- **Priority:** Low - functional but needs cleanup

### 5. Visual Design Concerns
- **World card thumbnails:** Very small on desktop (~107px wide) in 3-column grid with 3 lines of sub-labels each
- **Low image legibility:** Visually dense, hard to distinguish thumbnails
- **Priority:** Medium - UX degradation

### 6. i18n Inconsistency
- UI chrome in English, most seeded content (posts, quest text) in Indonesian
- EN/ID toggle only flips chrome labels, not content
- **Priority:** Low - expected for bilingual prototype

## 📸 Screenshots Captured
1. `step_9_shot_1_portal-desktop.png` - Portal view 1280x720 (full page)
2. `step_20_shot_1_community-desktop.png` - Community view 1440x900 (full page)
3. `step_20_shot_2_community-mobile.png` - Community view 390x844 (full page)
4. `final_step_27.png` - [Latest screenshot](file:///C:/Users/bjo16/.gemini/antigravity/brain/9f5a7859-a0f3-49c8-b529-029f15a733d4/browser_evidence/6dce26dd-ecbc-4907-b744-57d007f2a75e/final_step_27.png)

## ⏭️ Still To Audit
- Admin console
- DOCS lab
- Explore/9 Worlds index
- 768px tablet pass
- Keyboard focus-visible check
- Contrast sampling

## 🎯 Recommended Actions
1. **Fix empty `<img>` tags** - add proper `src` or remove placeholders, always provide `alt`
2. **Debug mobile overlap** - inspect z-index stack on hero at 390px, ensure all 5 actions are clickable
3. **Convert nav buttons to links** - use `<a>` with proper `href` for crawlable navigation
4. **Review world card sizing** - increase thumbnail size or reduce label density for better legibility
5. **Fix forwardRef warning** - audit component wrappers using `React.forwardRef`

---
**Status:** Interim report - full audit pending completion of remaining pages and viewport checks.