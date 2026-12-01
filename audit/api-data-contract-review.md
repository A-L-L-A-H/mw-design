# Artifact 11 — API & Data Contract Review

**Date:** 2026-12-02 · **Scope:** all data boundaries in `mw-design`: the `/api/ai/*` server proxy, client AI contract, three client persistence stores, the public package export contracts of `@moonwitness/ui` / `@moonwitness/assets` / `@moonwitness/design-tokens`, and the PixelFX component contract.
**Evidence base:** `audit/product-audit-report.md` (Artifact 1) + direct source verification below.

---

## 1. Server API surface (`server.ts` + `server/empireAiHandler.ts`)

**Verified shape:** the only dynamic API is the AI proxy. `server.ts:56-57` routes any pathname under `/api/ai/` to `handleEmpireAiRoute`; the client (`EmpireAiClient.ts:43,79,86,93`) calls exactly three endpoints: `/api/ai/research`, `/api/ai/compose`, `/api/ai/triage`.

### Strengths (verified)

- Request-body cap enforced before parse: `MAX_BODY_BYTES = 32_768` with cumulative size check (`empireAiHandler.ts:5,34`).
- Defense-in-depth sanitization of every echoed string field: `sanitizeString(value, maxLen)` applied per-field with tight per-field limits (worldName 80, prompt 1200, title 160, item fields 40/120/320) — `empireAiHandler.ts:58,126-137,160-161`.
- Structured error mapping with status codes (Artifact 1 §1).
- Method gating and path-traversal guards on the static side (`server.ts:71,85`).

### Weaknesses

| # | Finding | Evidence | Recommendation |
|---|---|---|---|
| API1 | No machine-readable contract: endpoints have no OpenAPI/JSON-schema description; client types (`AiTextResult`, `AiTriageResult`) and server shapes are duplicated by hand | `EmpireAiClient.ts` vs `empireAiHandler.ts` | Add a single shared types module consumed by both sides (no new tooling needed) |
| API2 | No request timeout/abort handling documented server-side; client passes `signal` but server-side upstream fetch behavior is unverified here | `EmpireAiClient.ts:43` | Add upstream timeout + map aborts explicitly |
| API3 | Model name hardcoded: `MODEL_NAME = "gemini-4-hydrogen"` (`empireAiHandler.ts:4`); also surfaced as UI fallback label (`EmpireAiAssistPanel.tsx:149`) | verified | Read from env with explicit default; label should not assert a model it can't confirm |
| API4 | No `/health` or `/metrics` route; CI's observability check is advisory (`ci.yml:84-87`) | verified | Add `/health` returning build info |
| API5 | Docker deployment lacks the proxy entirely — the client's three endpoints 404 under nginx | Artifact 1 §1 | Either document as demo-only or add a compose-level proxy |

## 2. Client persistence contracts (three stores)

| Store | Mechanism | Key | Versioning | Evidence |
|---|---|---|---|---|
| Empire DB | `localStorage` | `mw.empire.fake-db.v2` (legacy `v1` still read) | `EMPIRE_DB_VERSION = 2`, migration fn `migrateEmpireDbV1ToV2`, forward-`version`-mismatch falls back to seed; corrupt JSON → seed | `empireDb.ts:178-180,1490,1533-1560` |
| Crayon studio | IndexedDB | `mw-empire-crayon-studio` v1 | DB_VERSION constant; graceful `window`/indexedDB absence | `empireCrayonIdb.ts:9-21` |
| View tracking | `localStorage` | separate key | none | `viewTracker.ts:13` |

### Assessment

- **Strengths:** explicit version constant + one real migration (v1→v2) with tests; corrupt-storage fail-safe to seed rather than crash; SSR-safe guards (`typeof window === "undefined"`).
- **Weaknesses:**
  - **DATA1 (P1, security-adjacent):** the "DB" stores `EmpireUser.password` plaintext and committed demo credentials (`empireDb.ts:33,197-213,436-501`); auth is a string compare (`:1611`). Acceptable *only* if labeled as a fake demo DB everywhere it's reachable — currently the UI presents it as login. Recommendation: rename to make the fake-ness explicit in UI copy, and never reuse this pattern with real credentials.
  - **DATA2 (P2):** no cross-tab sync (`storage` events unused) — two tabs diverge silently on the same key.
  - **DATA3 (P2):** the load-time guard `parsed.worlds.length === 9` couples persistence to seed cardinality: adding a 10th world invalidates every user's stored DB and silently reseeds (data loss for demo content). Loosen to `>= 1` plus per-world repair.
  - **DATA4 (P3):** three stores with no shared facade; `viewTracker` has no version field at all.

## 3. Package export contracts

| Package | Contract | Verified state |
|---|---|---|
| `@moonwitness/ui` | Root barrel + ~76 explicit subpath exports + wildcard `./components/*`; `./components.css` and `./styles/tokens.css` point at `src/styles/*` (source, not dist — consumers need no build step) | `package.json:23,69-70`; wildcard + 76 entries (A2 drift risk); stale root `components.css`/`styles/tokens.css` are lint-only artifacts (C1) |
| `@moonwitness/assets` | Static files + `manifest.json` (939 assets) with provenance gate; fonts.css with 19 @font-face | Consistent; README link rot (AS2) and phantom scripts (AS3) are doc-level |
| `@moonwitness/design-tokens` | Re-exports `ui/dist/token-exporter.js` | Build-order coupling (A1) is the one *contract* fragility: the package's public API depends on another package's build artifact existing |

**Contract-stability verdict:** breaking-change risk is currently concentrated in (a) A1's build artifact dependency and (b) A2's hand-maintained export list. Both are mechanical to fix; no consumer-facing contract changes required.

## 4. Component contract (PixelFX + props)

- PixelFX contract is well-defined and test-covered: `useComponentPixelFx({kind, fx, placement})` → `{dataAttributes, handlers, layer}`; declarative resolvers (`resolveComponentPixelFx`, `resolveSceneParticleFx`, `resolveSceneTransitionFx`) with registry tests; reduced-motion disables FX at every entry point. **This is a genuine API design strength.**
- Gaps: (a) deprecated components (`InkFrame`, legacy `SpeechBubble` wrapper, `EffectsSpeechBubble`) are contract-tested to *exist* but not to work — a trap for consumers (`dedupe-components.test.mjs:8-35`); (b) ref forwarding is inconsistent across the 75 components (Artifact 1 K2/K3) — the Panel fix showed the failure mode is a runtime React warning; a lint law ("every forwardRef render takes exactly two params" / "exported components forward refs or document why") would close the class of bug.

## 5. Recommendations (feed Artifact 12/13)

1. **P1** — Shared AI endpoint types; env-driven model name; `/health` route.
2. **P1** — Label the demo auth loudly in UI; never extend it.
3. **P2** — Fix the `worlds.length === 9` persistence guard before adding worlds (DATA3 is a latent data-loss bug).
4. **P2** — Deprecation plan for legacy components with a documented sunset, or real test coverage for them.
5. **P2** — Ref-forwarding lint law in the constitution script.
6. **P3** — Cross-tab `storage` sync; single persistence facade.
