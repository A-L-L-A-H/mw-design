# Artifact 9 — Component & Interaction Specification

**Date:** 2026-12-02 · **Depends on:** Artifacts 2 (APG/WCAG oracles), 8 (tokens), 3–4 (registers). **Scope:** contracts every component must satisfy, plus pattern-level interaction specs for the behaviors users actually feel. Values cite the token spec (Artifact 8).

---

## 1. The component contract (all 75 components)

Every component must declare and satisfy:

1. **States:** default · hover · focus-visible · active · disabled · loading (where applicable) · error (where applicable) · selected (where applicable). No state is conveyed by color alone.
2. **Tokens only:** colors/space/type/motion from `--mw-*`; zero literal values in component CSS (constitution law).
3. **PixelFX wiring:** `useComponentPixelFx({kind, fx, placement})` with `fx="auto"` default; reduced-motion paths disable FX (constitution law 5; 75/75 verified).
4. **Ref & props:** React 19 ref-as-prop direction; no new `forwardRef` wrappers (Artifact 2 §7). `aria-*` and `data-*` pass-through where meaningful.
5. **A11y oracles:** the component's pattern oracle from Artifact 2 §2 is asserted in tests (dialog, combobox, tabs, status, etc.).
6. **Edition behavior:** renders correctly in all 8 editions and both modes; high-contrast edition never loses focus visibility.
7. **Tests:** unit test per behavior + at least one a11y assertion; showcase example in docs.

---

## 2. Interaction patterns

### 2.1 Feedback & status

| Pattern | Spec | Evidence |
|---|---|---|
| **Toast / inline status** | Container `role="status"` (polite, atomic) present in markup, updated dynamically; never assertive for decoration | Artifact 2 §2 (status vs alert) |
| **Blocking error / destructive confirm** | `confirm-dialog` (`alertdialog`) or `role="alert"`; no interactive elements inside an alert; focus moves to the action | same |
| **Copy button** | Visual state change + polite announcement ("Copied"); reset ≤ 2 s; no motion required to perceive | NN/g feedback purpose (Artifact 2 §7) |
| **Update banner** | Persistent, dismissible; must not obscure focus (SC 2.4.11); sticky surfaces tested with keyboard scroll | Artifact 2 §2 |
| **Async result panels (AI assist)** | Loading → success/error as polite status; error copy states what was preserved (Artifact 4 §3) | — |

**Motion:** `fast` (120 ms) fade/scale-in; exit may be instant. Reduced motion: state change without transition.

### 2.2 Overlays — dialog, confirm-dialog, dropdown-menu, command, tooltip

**Dialog / confirm-dialog (APG dialog oracle):**
- Focus moves into the dialog on open; Tab/Shift+Tab wrap; Escape closes; focus returns to the invoker on close.
- `aria-labelledby` (title) + `aria-describedby` (body) required; scrim click may close only if non-destructive.
- Motion: enter `slow` (220 ms, ease-out character), exit shorter (~150–180 ms, ease-in). Reduced motion: instant.
- Initial focus: first meaningful control, not the close button (destructive confirms focus the safe action).

**Dropdown menu:** roving tabindex; Arrow keys move; Home/End; type-ahead where lists are long; Escape returns focus to trigger; `aria-expanded` on trigger.

**Command palette (combobox oracle):** `aria-expanded`, `aria-controls`, `aria-activedescendant`; Down Arrow into results; Enter activates; Escape dismisses; results grouped with accessible group labels (Artifact 6 §6). Empty state announced politely.

**Tooltip:** hover + focus triggered; Escape dismisses; never the only carrier of essential information; 24×24 px trigger minimum (SC 2.5.8).

### 2.3 Forms — field, tag-input, date-picker, select, smart-button-box

| Pattern | Spec |
|---|---|
| **Field** | `aria-describedby` merges description + error ids (verified fix); `aria-invalid` on error; error text announced politely on blur/submit; labels always present (no placeholder-as-label) |
| **TagInput** | IME composition-safe Enter handling (verified fix); Backspace removes last tag with announcement; tag removal reachable by keyboard |
| **DatePicker** | Controlled empty = null, uncontrolled = undefined (verified fix); clearing date clears time; calendar grid follows APG grid pattern; text input fallback allowed |
| **Select** | Native-select parity for keyboard; popup listbox follows combobox oracle; type-ahead |
| **SmartButtonBox** | `primaryActions` default present (verified fix); destructive actions visually distinct and never the default focus |

**Validation timing:** validate on blur and on submit; never interrupt typing; error summary at submit for multi-field forms.

### 2.4 Data display — kanban, pagination, metric-tile, log-console

- **Kanban — ISS-0050 (SC 2.5.7 AA, hard gate):** drag remains, but every card exposes a **"Move to lane" menu** (single pointer + keyboard). Menu lists lanes; moving announces via polite status. Drag is never the only path. This is the named WAI case; no exception applies.
- **Pagination:** current page `aria-current="page"`; page-size control labeled; keyboard operable; announces page change politely.
- **Metric tile:** value + label + trend; trend not color-only (arrow/text); tabular numerals via V3 where alignment matters.
- **Log console:** `role="log"` with polite announcements; pause/resume control; no autoplay motion dependency; virtualization must preserve focus and announcement.

### 2.5 Editorial & showcase — comic-panel, comic-theater, character-stage, sprite-player, speech-bubble, artwork-frame, layered-scene, scene-particles/transitions

- **Register:** World showcase surfaces (Artifact 3 §8); diegetic framing allowed; documentation chrome never uses them for content.
- **Motion:** panel transitions are *cuts* (L6); sprite animation pauses on reduced motion with a static frame; ambient loops are decorative, `aria-hidden`, and stop (not slow) under reduced motion.
- **Content:** speech-bubble and comic-panel text remain real text (no text-in-image); alt text for artwork; captions for scene changes.
- **Performance:** one shared RAF ticker + IntersectionObserver (existing `pixelfx.tsx` posture); integer canvas coordinates; pre-rendered offscreen sprites (Artifact 2 §6).

### 2.6 Navigation — breadcrumbs, tabs, skip links

- **Breadcrumbs:** `<nav aria-label="Breadcrumb">` + ordered list; current page plain text, not a link.
- **Tabs (APG):** arrow keys wrap within a horizontal tablist (Left/Right only); exactly one tab stop (roving); `aria-selected` + panel association; manual activation unless activation is latency-free.
- **Skip links:** first focusable element on every view; target `<main>` with `tabindex="-1"`; visible on focus (ISS-0042).

---

## 3. State matrix (template)

| State | Visual contract | A11y contract |
|---|---|---|
| default | tokens only | — |
| hover | ≥ 3:1 change against adjacent surfaces where it signals interactivity | never the only affordance |
| focus-visible | focus ring ≥ 2 px perimeter, ≥ 3:1 contrast change (SC 2.4.13 as design bar) | ring never removed; offset to avoid clipping |
| active | pressed feedback ≤ `fast` | `aria-pressed` where toggle |
| disabled | reduced emphasis but label ≥ 3:1 | `aria-disabled` preferred over `disabled` when discoverability matters |
| loading | skeleton or spinner + polite status | no layout shift (CLS discipline) |
| error | text + icon + border; message tied via `aria-describedby` | announced politely; focus guidance on submit |
| selected | accent + shape/label change | `aria-selected`/`aria-current` |

---

## 4. Motion table (per interaction)

| Interaction | Enter | Exit | Easing | Reduced motion |
|---|---|---|---|---|
| Micro-feedback (press, toggle, copy) | `fast` 120 ms | — | standard | none |
| Menu/popover/tooltip | `fast`–`normal` | instant–`fast` | ease-out character | none |
| Dialog / confirm | `slow` 220 ms | ~160 ms | ease-out enter / ease-in exit | none |
| Route/view change | `normal` crossfade | — | standard | none (instant swap) |
| Panel cut (comic-theater) | cut/stamp ≤ `slow` | cut | emphasis | instant cut |
| Ambient loop (scene-particles) | fade-in ≤ `slow` | fade-out | ease-in-out | static frame |

All values are principles until implemented; final values live in tokens and per-component CSS, never hardcoded.

---

## 5. Keyboard contracts (summary)

| Pattern | Keys |
|---|---|
| Dialog | Tab/Shift+Tab wrap · Escape close · focus returns |
| Menu | Arrows · Home/End · type-ahead · Escape |
| Combobox/Command | Down into list · Enter accept · Escape dismiss · `aria-activedescendant` |
| Tabs | Left/Right wrap · Home/End · manual activation default |
| Kanban | Tab to card · Enter opens move menu · arrows within menu · Escape |
| DatePicker | Grid arrows · PageUp/Down month · Enter select · Escape close |
| TagInput | Enter adds (IME-safe) · Backspace removes · arrows traverse tags |

---

## 6. A11y acceptance criteria (testable)

1. Every dialog passes the APG oracle in an integration test (focus in, wrap, Escape, return).
2. Kanban completes a lane move with keyboard and with single-pointer clicks (E2E) — ISS-0050 gate.
3. Status announcements: toasts polite; blocking errors assertive; no assertive decoration (unit tests on the announcer).
4. Skip link reaches `<main>` on all 5 views (E2E).
5. All interactive targets ≥ 24×24 px in comfortable and compact density (automated audit).
6. High-contrast edition: focus ring and text contrast pass; no component loses its outline (visual + axe pass).
7. 200 % zoom + long localized strings: no clipped labels, no horizontal scroll for reading surfaces (snapshot + manual).

---

## 7. Component inventory → pattern groups

The 75 exported components map to the docs sections (Artifact 6): Foundations (avatar, badge, icons, section-ribbon, semantic swatches), Actions (button, copy-button, smart-button-box, mode-picker, confirm-dialog), Forms (field, select, tag-input, date-picker, checkbox/radio/switch), Overlays (dialog, dropdown-menu, command, tooltip, inbox-popover), Data (kanban-board, pagination, metric-tile, log-console, charts), Editorial (comic-panel, comic-theater, character-stage, sprite-player, speech-bubble, artwork-frame, layered-scene, scene-particles, scene-transitions, paper-note, riot-sticker), Materials (effects, pixel-fx layer). Each group inherits §1's contract and the pattern rules above.

---

## 8. Test contracts

- **Unit:** state matrix behaviors + keyboard contracts per component (existing 185-test suite grows, never shrinks).
- **A11y:** axe pass per docs page + oracle assertions for dialog/combobox/tabs/kanban.
- **E2E:** J1–J7 critical paths (Artifact 7) including keyboard-only and reduced-motion emulation runs; E2E joins CI (ISS-0021).
- **Visual:** edition gallery snapshots for editorial components (8 editions × light/dark for a curated set).

## 9. Open issues this spec makes normative

ISS-0050 (kanban single-pointer — hard gate) · ISS-0030 (BrandMark alt/decorative) · ISS-0044 (ARIA coverage thin) · ISS-0042 (skip links) · ISS-0025 (legacy motion bypass) · ISS-0039 (toast host in docs) · ISS-0028 (404 state copy lives in IA).
