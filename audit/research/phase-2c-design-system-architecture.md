# Phase 2C — Verified Research: Open-Source Design System Architecture

**Research date:** 2026-12-02 · **Status:** raw agent report (pre-consolidation into Artifact 2)
**Verification rule:** every URL below was fetched successfully on 2026-12-02. URLs that returned 404/redirect-without-content were dropped, not cited.

**Scope note:** Quotes are verbatim from fetched pages; where the page returned only partial text, this is stated. Claims about MoonWitness are explicitly marked INTERPRETATION or EXPERIMENTAL IDEA.

---

## 1. React 19 — `ref` as a prop and `forwardRef` ([FACT])

- **URL:** https://react.dev/blog/2024/12/05/react-19
- **Publication date:** "December 05, 2024 by The React Team"
- **Research date:** 2026-12-02
- **What it actually says:**

  > "Starting in React 19, you can now access `ref` as a prop for function components"
  >
  > "New function components will no longer need `forwardRef`, and we will be publishing a codemod to automatically update your components to use the new `ref` prop. In future versions we will deprecate and remove `forwardRef`."

- **Relevance to MoonWitness:** [INTERPRETATION] 75 UI components written for React 19 can simplify their signatures by taking `ref` as a prop; this is a codemod-supported migration path rather than an urgent rewrite. [EXPERIMENTAL IDEA] Adopt a "no new `forwardRef`" rule alongside a future lint layer (see refs 13–14), rather than mass-editing all components at once.

## 2. React `forwardRef` API reference — deprecation notice ([FACT])

- **URL:** https://react.dev/reference/react/forwardRef
- **Publication/update date:** date not stated; links to the blog post dated 2024/04/25 anchor (as reported by the fetched page)
- **Research date:** 2026-12-02
- **What it actually says:**

  > "In React 19, `forwardRef` is no longer necessary. Pass `ref` as a prop instead."
  >
  > "`forwardRef` will be deprecated in a future release."

- **Relevance to MoonWitness:** [INTERPRETATION] Confirms ref 1 from the API-reference side: wrapper components do not need `forwardRef` to expose DOM refs under React 19, relevant to the catalog's React 19 runtime.

## 3. Radix Primitives — introduction ([FACT])

- **URL:** https://www.radix-ui.com/primitives/docs/overview/introduction
- **Publication/update date:** date not stated
- **Research date:** 2026-12-02
- **What it actually says:**

  > "Radix Primitives is a low-level UI component library with a focus on accessibility, customization and developer experience."
  >
  > "Components ship without styles, giving you complete control over the look and feel."
  >
  > "Components adhere to the WAI-ARIA design patterns where possible."
  >
  > "We've also implemented an `asChild` prop, giving users full control over the rendered element."

- **Relevance to MoonWitness:** [INTERPRETATION] A model for the zero-runtime-dependency `packages/ui`: unstyled behavior primitives plus consumer-owned CSS avoids bundling a styling framework (peer-only deps pain point). [EXPERIMENTAL IDEA] Use `asChild`-style polymorphism as the single sanctioned escape hatch instead of ad-hoc wrapper components.

## 4. Radix Primitives — Dialog anatomy and data attributes ([FACT])

- **URL:** https://www.radix-ui.com/primitives/docs/components/dialog
- **Publication/update date:** date not stated
- **Research date:** 2026-12-02
- **What it actually says:**

  > "Import all parts and piece them together."

  Anatomy lists `Dialog.Root`, `Dialog.Trigger`, `Dialog.Portal`, `Dialog.Overlay`, `Dialog.Content`, `Dialog.Title`, `Dialog.Description`, `Dialog.Close`. The state table documents `"[data-state]": "open" | "closed"` for Trigger, Overlay, and Content. Accessibility notes: "Adheres to the Dialog WAI-ARIA design pattern", "Focus is automatically trapped within modal.", "Esc closes the component automatically."

- **Relevance to MoonWitness:** [INTERPRETATION] Bankable patterns for the many dialog/overlay components in `packages/ui`: compound parts plus `data-state` attributes give styling a stable API without exporting CSS. [EXPERIMENTAL IDEA] If two motion or style systems must coexist, gate them on `data-*` state attributes rather than separate component trees — this is a concrete path to consolidating dual motion systems.

## 5. Radix Primitives repository ([FACT])

- **URL:** https://github.com/radix-ui/primitives
- **Publication/update date:** date not stated; page footer "© 2026"; license line "Copyright © 2022-present WorkOS"
- **Research date:** 2026-12-02
- **What it actually says:**

  > "Radix Primitives is a low-level UI component library with a focus on accessibility, customization and developer experience."
  >
  > "You can use these components either as the base layer of your design system, or adopt them incrementally."

  (The fetched README excerpt did not include package-structure or data-attribute detail.)

- **Relevance to MoonWitness:** [INTERPRETATION] "Base layer" positioning matches the intent of `packages/ui` as a peer-only, zero-runtime-dependency package.

## 6. shadcn/ui — docs landing page ([FACT])

- **URL:** https://ui.shadcn.com/docs
- **Publication/update date:** date not stated
- **Research date:** 2026-12-02
- **What it actually says:**

  > "This is not a component library. It is how you build your component library."
  >
  > "Open Code: The top layer of your component code is open for modification."
  >
  > "shadcn/ui hands you the actual component code."
  >
  > "shadcn/ui is also a code distribution system."
  >
  > "It defines a schema for components and a CLI to distribute them."

- **Relevance to MoonWitness:** [INTERPRETATION] Distributing source/code rather than a versioned runtime package is one answer to peer-only dependency friction — consumers own the code. [EXPERIMENTAL IDEA] Publish generated per-component source files to the catalog as an alternative entry point for the most customized components; this is a distribution experiment, not a change to the existing package.

## 7. shadcn/ui repository README ([FACT])

- **URL:** https://github.com/shadcn-ui/ui
- **Publication/update date:** date not stated
- **Research date:** 2026-12-02
- **What it actually says:**

  > "A set of beautifully designed components that you can customize, extend, and build on."
  >
  > "Start here then make it your own" / "Open Source. Open Code" / "Use this to build your own component library."

- **Relevance to MoonWitness:** [INTERPRETATION] Reinforces ref 6; the fetched README did not state versioning details, so none are claimed here.

## 8. Adobe React Spectrum monorepo ([FACT])

- **URL:** https://github.com/adobe/react-spectrum
- **Publication/update date:** date not stated; footer "© 2026"; architecture doc link `rfcs/2019-v3-architecture.md`
- **Research date:** 2026-12-02
- **What it actually says:**

  > "A React implementation of Spectrum, Adobe's design system."
  >
  > "unstyled React components and hooks that helps you build accessible, high quality UI components" (React Aria)
  >
  > "A library of React Hooks that provides cross-platform state management for your design system." (React Stately)
  >
  > "Accessibility and behavior is implemented according to WAI-ARIA Authoring Practices"
  >
  > "full screen reader and keyboard navigation support"

  Repository structure includes `packages/`, `rfcs/`, `specs/`, `scripts/`, `docs/contributing`, plus `lerna.json`, `yarn.lock`, SVGO/oxlint/oxfmt configs.

- **Relevance to MoonWitness:** [INTERPRETATION] A three-layer split (styled components → unstyled accessible behavior → state hooks) is a precedent for separating `packages/ui` behavior from theme/token packages; the presence of both `specs/` and `rfcs/` supports documenting the "10-law constitution" rules in-repo. [EXPERIMENTAL IDEA] Add a lightweight `rfcs/` directory before unifying the two icon/motion systems so the decision is recorded.

## 9. Ark UI repository README ([FACT])

- **URL:** https://github.com/chakra-ui/ark
- **Publication/update date:** date not stated
- **Research date:** 2026-12-02
- **What it actually says:**

  > "Unstyled, accessible UI components for your design System. Works in React, Vue, Solid, and Svelte."
  >
  > "Zero styling opinions. Bring your own styles with CSS-in-JS, Tailwind, vanilla CSS, or any styling solution."
  >
  > "Same API across React, Solid, Vue, and Svelte - write once, use everywhere."
  >
  > Framework-specific install example: "npm install @ark-ui/react"

- **Relevance to MoonWitness:** [INTERPRETATION] Another peer-friendly, unstyled-primitives precedent; the framework-prefixed package naming is a pattern for avoiding a single monolithic `ui` entry point. [EXPERIMENTAL IDEA] If dual systems persist temporarily, scope them as distinct subpath exports instead of mixing them in one barrel.

## 10. Chakra UI installation docs ([FACT])

- **URL:** https://chakra-ui.com/docs/get-started/installation
- **Publication/update date:** version shown "3.38.0"; date not stated
- **Research date:** 2026-12-02
- **What it actually says:**

  > "npm i @chakra-ui/react @emotion/react" and CLI package "@chakra-ui/cli".
  >
  > "Emotion at runtime"; future direction: "zero-runtime styling model".
  >
  > Node floor: "20.x".

- **Relevance to MoonWitness:** [INTERPRETATION] A mature library explicitly moving toward zero-runtime styling aligns with MoonWitness's zero-runtime-dependency UI package. [EXPERIMENTAL IDEA] None needed; note as a direction, not a prescription.

## 11. GitHub Primer Primitives ([FACT])

- **URL:** https://github.com/primer/primitives
- **Publication/update date:** date not stated; footer "© 2026 GitHub, Inc."
- **Research date:** 2026-12-02
- **What it actually says:**

  > "Color, typography, and spacing primitives in json."
  >
  > "Data is served from the `dist/` folder:" and "`dist/css` contains CSS files with values available as CSS variables"
  >
  > "Design token data is stored in the `src/tokens` directory."
  >
  > "`Overrides` are created in `src/tokens/functional/color/[light|dark]/overrides/`"
  >
  > "These tokens are compiled with style dictionary"
  >
  > Checks reference "`npm run lint:tokens`"; imports shown include "`functional/themes/light.css`" and "`functional/themes/dark-high-contrast.css`".

- **Relevance to MoonWitness:** [INTERPRETATION] Directly relevant to the fragile `src→dist` dependency: source tokens live in `src/tokens`, generated artifacts in `dist/`, with a build step and a token lint. [EXPERIMENTAL IDEA] Mirror this boundary: keep authored tokens in `src/`, publish `dist/` CSS/JSON, and add a `lint:tokens` check so consumers never depend on generated files directly.

## 12. Material Tokens repository ([FACT])

- **URL:** https://github.com/material-foundation/material-tokens
- **Publication/update date:** repository archived "Oct 17, 2024"; date not stated in README body
- **Research date:** 2026-12-02
- **What it actually says:**

  > "After inspecting the DSP you can generate code in the form of tokens to be used in your application."
  >
  > "Opening up the `variables.css` for example you will see the following flat list of tokens used to theme your application." (file named `variables.css` in a generated `dist` folder)

  Tooling note: "notification to install Style Dictionary".

- **Relevance to MoonWitness:** [INTERPRETATION] A second verified example of generated CSS-variable token output in `dist/` rather than hand-maintained CSS. The archive status means treat its workflow as historical context, not a recommended current toolchain.

## 13. W3C Design Tokens Format draft ([FACT — draft spec, not recommendation])

- **URL:** https://www.designtokens.org/TR/drafts/format/
- **Publication/update date:** "Draft Community Group Report", "08 September 2026"; explicitly "This is a **preview draft** of in progress changes." and "Do not attempt to implement this version of the specification." (fetched text covered first 100k characters only)
- **Research date:** 2026-12-02
- **What it actually says:**

  > "Design token files are JSON"
  >
  > "An object with a **`$value`** property is a token."
  >
  > "A token's type can be specified by the optional `$type` property."
  >
  > "Groups organize design tokens into logical collections and provide a hierarchical structure for token files."

  No theme/mode quote appeared in the fetched portion.

- **Relevance to MoonWitness:** [INTERPRETATION] `$value`/`$type` JSON shape is the interoperable interchange layer a token package can export alongside CSS variables. [EXPERIMENTAL IDEA] Add a JSON token export conforming to a *stable* published spec version — not this preview draft, per its own warning.

## 14. ESLint getting started ([FACT])

- **URL:** https://eslint.org/docs/latest/use/getting-started
- **Publication/update date:** version selector shows "v10.16.0" (also v9.39.5, v8.57.1); article date not stated
- **Research date:** 2026-12-02
- **What it actually says:**

  > "You can install and configure ESLint using this command:" → `npm init @eslint/config@latest`
  >
  > "you'll have an `eslint.config.js` (or `eslint.config.mjs`) file created in your directory."
  >
  > "After that, you can run ESLint on any file or directory like this:" → `npx eslint yourfile.js`
  >
  > Manual packages: "npm install --save-dev eslint@latest @eslint/js@latest"; listing includes "Migration to Flat Config".

- **Relevance to MoonWitness:** [INTERPRETATION] The repo currently has no ESLint; flat config is the documented current setup path and can coexist with the bespoke 10-law constitution script. [EXPERIMENTAL IDEA] Add `eslint.config.mjs` + one CI lint command; keep the constitution script as a separate, explicitly named check rather than replacing it on day one.

## 15. eslint-plugin-jsx-a11y ([FACT])

- **URL:** https://github.com/jsx-eslint/eslint-plugin-jsx-a11y
- **Publication/update date:** date not stated; badges shown without numbers
- **Research date:** 2026-12-02
- **What it actually says:**

  > "Static AST checker for accessibility rules on JSX elements."
  >
  > "This plugin does a static evaluation of the JSX to spot accessibility issues in React apps."
  >
  > "Because it only catches errors in static code"; "use it in combination with @axe-core/react" and "always test your apps with assistive technology."
  >
  > Presets: "plugin:jsx-a11y/recommended", "plugin:jsx-a11y/strict"; flat config shown as "`jsx-a11y/alt-text': 'error'`".
  >
  > "one step of a larger a11y testing process" and "test the accessibility of the rendered DOM."

- **Relevance to MoonWitness:** [INTERPRETATION] The first concrete CI layer for the missing-ESLint pain point, with a recommended preset for JSX accessibility in 75 components. [EXPERIMENTAL IDEA] Start with `flatConfigs.recommended`, then add targeted rules; document that runtime testing remains required per the plugin's own caveat.

## 16. WCAG 2.2 (W3C Recommendation) ([FACT])

- **URL:** https://www.w3.org/TR/WCAG22/
- **Publication date:** "12 December 2024"
- **Research date:** 2026-12-02
- **What it actually says:**

  > "text alternatives for any non-text content"
  >
  > Success Criterion 1.1.1: "has a text alternative that serves the equivalent purpose"
  >
  > (fetched text covered first 100k of ~270k characters)

- **Relevance to MoonWitness:** [INTERPRETATION] A normative anchor for the catalog's 939-asset manifest: icon assets need alternative-text metadata or decorative marking; this is the standard behind alt-text lint rules.

## 17. GitHub Octicons ([FACT])

- **URL:** https://github.com/primer/octicons
- **Publication/update date:** date not stated; footer "© 2026"
- **Research date:** 2026-12-02
- **What it actually says:**

  > "Octicons are a set of SVG icons built by GitHub for GitHub."
  >
  > "This repository contains several libraries." / "Each of them is in the `lib/` folder and gives access to Octicons on a different platform/language."
  >
  > "Each provides 16px and 24px artwork."
  >
  > "An `aliasOf` property identifies the canonical name in icon data; `deprecated: true` separately marks a deprecated alias."
  >
  > "Compatibility names retain their exports, CSS classes, symbol IDs, and published `build/svg` paths."
  >
  > "Catalogues can filter `aliasOf` entries without removing legacy lookups."

- **Relevance to MoonWitness:** [INTERPRETATION] Directly applicable to the 939-asset manifest: canonical names plus `aliasOf`/deprecation flags are a concrete deprecation mechanism for retiring a duplicate icon system without breaking consumers. [EXPERIMENTAL IDEA] Mark one of the two icon systems as aliases in the manifest and filter them from the catalog while keeping lookup compatibility.

## 18. Iconify ([FACT])

- **URL:** https://github.com/iconify/iconify
- **Publication/update date:** "2020-PRESENT" shown; date not stated for README
- **Research date:** 2026-12-02
- **What it actually says:**

  > "Unified icon framework"
  >
  > "200+ icon sets"
  >
  > "loaded on demand from Iconify API"
  >
  > Tool packages listed: "iconify/icon-sets"; "iconify/tools".

- **Relevance to MoonWitness:** [INTERPRETATION] On-demand icon loading is an alternative to shipping all 939 assets through a single bundle; relevant to the catalog's bundle budget. [EXPERIMENTAL IDEA] Evaluate an icon-data manifest + lazy API as a catalog-only optimization; no runtime dependency would be added to `packages/ui`.

## 19. Changesets README ([FACT])

- **URL:** https://github.com/changesets/changesets/blob/main/README.md
- **Publication/update date:** date not stated; README says "This is development branch for Changesets v3."; footer "© 2026 GitHub, Inc."
- **Research date:** 2026-12-02
- **What it actually says:**

  > "Changesets is designed to help manage and describe changes, all the way through to publishing."
  >
  > "It lets contributors declare how their changes should be released, and it'll handle updating package versions, changelogs, and publishing based on the provided changesets."
  >
  > "Changesets has a focus on solving these problems for monorepos", "keeping packages that rely on each other up to date"

- **Relevance to MoonWitness:** [INTERPRETATION] A direct fit for the fragile token→UI dependency: changesets tracks dependent package versions automatically. [EXPERIMENTAL IDEA] Choose *one* release tool; if changesets wins, remove the release-please config so version bumps have a single source of truth.

## 20. pnpm contributing guide — changesets in practice ([FACT])

- **URL:** https://github.com/pnpm/pnpm/blob/main/CONTRIBUTING.md
- **Publication/update date:** date not stated; footer "© 2026 GitHub, Inc."
- **Research date:** 2026-12-02
- **What it actually says:**

  > "Run `pnpm change` in the root of the repository and describe your changes."
  >
  > "The resulting files should be committed as they will be used during release."
  >
  > "Write the description for pnpm users and keep it concise — it becomes a release note."
  >
  > "Implementation rationale belongs in the commit message, not the changeset."

- **Relevance to MoonWitness:** [INTERPRETATION] A real large monorepo's contributor workflow: changeset files are committed with the PR, giving traceable per-package release notes. [EXPERIMENTAL IDEA] Adopt this contributor-facing convention if changesets is selected.

## 21. release-please README ([FACT])

- **URL:** https://github.com/googleapis/release-please
- **Publication/update date:** date not stated
- **Research date:** 2026-12-02
- **What it actually says:**

  > "generate release PRs based on the conventionalcommits.org spec"
  >
  > "Release Please automates CHANGELOG generation, the creation of GitHub releases, and version bumps for your projects. It does so by parsing your git history, looking for Conventional Commit messages, and creating release PRs."
  >
  > "Rather than continuously releasing what's landed to your default branch, release-please maintains Release PRs... When you're ready to tag a release, simply merge the release PR."
  >
  > "Release Please assumes you are using Conventional Commit messages." Prefixes: "`fix:`" (patch), "`feat:`" (minor), "`feat!:`, or `fix!:`, `refactor!:`" (major).

- **Relevance to MoonWitness:** [INTERPRETATION] Recent commits here use conventional prefixes (`feat(assets)`, `fix(ui)`), so the commit history already fits release-please's input model. [EXPERIMENTAL IDEA] If release-please wins, the dual-tooling fix is to drop changesets config and keep one automated Release PR flow.

## 22. release-please manifest releaser docs ([FACT])

- **URL:** https://github.com/googleapis/release-please/blob/main/docs/manifest-releaser.md
- **Publication/update date:** date not stated; footer "© 2026 GitHub, Inc."
- **Research date:** 2026-12-02
- **What it actually says:**

  > "support for monorepos"
  >
  > "a combined [Release PR]" "will be created for all configured packages."
  >
  > "release configuration for potentially hundreds of libraries is combined in two configuration files."
  >
  > "release-please-config.json" for "releaser specific configuration" and ".release-please-manifest.json" for "package version tracking."
  >
  > "At a minimum, a manifest file must exist at the tip of the `--target-branch`."

- **Relevance to MoonWitness:** [INTERPRETATION] Verifies that release-please can handle a multi-package repo (tokens, ui, assets, catalog) — the dual-tooling decision is not forced by monorepo scale. [EXPERIMENTAL IDEA] None needed.

## 23. Fluent UI monorepo README ([FACT])

- **URL:** https://github.com/microsoft/fluentui
- **Publication/update date:** date not stated; states "Fluent UI React Northstar ... reached End Of Life in July 2025"; Web Components shows "3.0.0-beta.15"
- **Research date:** 2026-12-02
- **What it actually says:**

  > "3 separate projects today" with `packages/react-components`, `./packages/react`, and `./packages/web-components`
  >
  > Table labels: "React Components (v9)", "React (v8)", "Web Components"
  >
  > "Fluent UI v8 is still widely used." / "You can view the complete list of additions, fixes, and changes in the CHANGELOG.md file for each package."
  >
  > File list includes `beachball.config.js`; styling/theming labels "EP02: Styling", "EP03: Griffel", "EP05: Theming" (README itself gives no token guidance).

- **Relevance to MoonWitness:** [INTERPRETATION] A verified example of a system carrying multiple generations of components in one repo with per-package changelogs — relevant to managing parallel systems during a migration. [EXPERIMENTAL IDEA] Treat the dual icon/motion systems like Fluent's generations: explicit package boundaries and a published end-of-life note for the deprecated one.

## 24. PatternFly README ([FACT])

- **URL:** https://github.com/patternfly/patternfly
- **Publication/update date:** date not stated; README requires "Node v20.18.3" or newer
- **Research date:** 2026-12-02
- **What it actually says:**

  > "When you install PatternFly, the package includes:" followed by base/full styles, utility add-ons, per-utility files, and chart CSS.
  >
  > "global variables" with a pointer to customization guidance.

  The fetched excerpt mentions PF-React follow-up issues but no further styling detail.

- **Relevance to MoonWitness:** [INTERPRETATION] A precedent for shipping granular CSS entry points (base/full/per-utility) — useful framing for the stale duplicate CSS files. [EXPERIMENTAL IDEA] Define one canonical CSS entry per concern and delete duplicates only after catalog bundle checks pass.

---

## Comparison table — verified facts across systems actually read

| System (source refs) | Distribution model | Styling / tokens | Component API | Release tooling (verified) | A11y / assets |
|---|---|---|---|---|---|
| Radix (3, 4, 5) | Low-level unstyled primitives, incremental adoption | "without styles"; `data-state` attrs | Compound parts; `asChild` | not stated in fetched pages | WAI-ARIA patterns; focus trap |
| shadcn/ui (6, 7) | "code distribution system", CLI + schema; code ownership | "carefully chosen default styles", overridable | source code handed to consumers | not stated in fetched pages | not stated in fetched pages |
| Adobe React Spectrum (8) | Layered: Spectrum / Aria / Stately in `packages/` | theming + dark mode mentioned; details not fetched | hooks + components | `lerna.json`, yarn.lock (repo files only) | WAI-ARIA Authoring Practices; screen readers |
| Ark UI (9) | Framework-prefixed npm packages | "Zero styling opinions" | same API across 4 frameworks | not stated | "accessible" (claim verbatim) |
| Chakra (10) | npm packages + CLI | Emotion at runtime → "zero-runtime styling model" | not stated | version 3.38.0 shown | not stated |
| Primer tokens (11) + Octicons (17) | JSON source → `dist/` CSS variables; icons in `lib/` | Style Dictionary; light / dark-high-contrast themes; `lint:tokens` | not applicable | not stated in fetched pages | `aliasOf` / `deprecated` icon metadata |
| Material Tokens (12) | generated `dist/` + `variables.css` | Style Dictionary prompt | not applicable | repo archived Oct 17, 2024 | not stated |
| PatternFly (24) | package with base/full/per-utility CSS | "global variables" | PF-React coordination noted | not stated | not stated |
| Fluent UI (23) | 3 parallel projects with per-package changelogs | Griffel/theming labels only | v8/v9/web-components | `beachball.config.js` present | not stated |
| MoonWitness (local check) cf. Artifact 1 | `packages/tokens` exports `./src/index.ts` directly; UI `1.0.0-rc.1`, peer-only | CSS variables + exporters (package description) | React 19 components; `forwardRef` legacy | both changesets and release-please configured | manifest-governed 939 assets; bespoke 10-law lint |

---

## FACT / INTERPRETATION / EXPERIMENTAL IDEA summary

**FACT (verified from fetched sources):**
- React 19 supports `ref` as a prop; `forwardRef` will be deprecated in a future release (refs 1–2).
- Unstyled, accessible primitives with `data-*` state attributes and compound parts are the documented pattern for Radix and Ark (refs 3–5, 9).
- shadcn/ui describes itself as a code distribution system with a schema and CLI (refs 6–7).
- Primer tokens compile `src/tokens` JSON via Style Dictionary into `dist/css` CSS variables with light/dark-high-contrast themes and a `lint:tokens` check (ref 11); Material Tokens similarly generates `variables.css` into `dist` (ref 12).
- The Design Tokens Format fetched is an explicitly non-implementable preview draft dated 08 September 2026 (ref 13).
- ESLint's documented setup uses flat config; jsx-a11y provides static JSX rules and presets but explicitly requires runtime/AT testing (refs 14–15). WCAG 2.2 is a W3C Recommendation dated 12 December 2024 with SC 1.1.1 alt-text text (ref 16).
- Octicons uses `aliasOf`/`deprecated` metadata and multi-size artwork; Iconify loads icon sets on demand (refs 17–18).
- Changesets manages versions/changelogs/publishing with monorepo focus; release-please generates Release PRs from Conventional Commits and supports monorepos via two config files; pnpm commits changeset files (refs 19–22).
- Fluent and PatternFly show real multi-generation / granular-CSS structures (refs 23–24).

**INTERPRETATION (my mapping to MoonWitness, not source claims):**
- The `src→dist` token fragility has a documented analogue (Primer): generated output should be the published artifact, not an authored source import.
- Dual icon/motion systems and stale CSS duplicates are migration problems; alias metadata, subpath boundaries, and one canonical CSS entry are source-backed mechanisms for handling them.
- Peer-only/zero-runtime-dependency goals align with the unstyled-primitives approach across Radix/Ark.
- Both release tools are technically viable here: the repo's conventional commits fit release-please, while dependent-package versioning fits changesets. The sources do not pick a winner.

**EXPERIMENTAL IDEA (proposals, unverified by sources):**
- Add a flat ESLint config with `jsx-a11y` recommended rules as a separate CI check; retain the constitution script.
- Ban new `forwardRef` usage in React 19 components; migrate incrementally with the documented codemod.
- Mark one icon system as deprecated aliases in the manifest and filter it from the catalog while preserving lookups.
- Introduce a single canonical CSS entry point and run the catalog bundle budget before deleting duplicate CSS.
- Select exactly one release tool (drop the other config) and record the decision in an `rfcs/` note; use changesets contributor conventions or release-please Release PRs consistently.
- Export a stable-version JSON token format (not the 2026 preview draft) alongside CSS variables.

**Dropped sources (not cited):** Ark UI docs site, Park UI, Material Web, SVGO, React Aria "get-started", changesets docs subpages, Fluent tokens page, and Primer tokens landing page — each returned 404, an unfetched redirect, or no usable content. No URL was cited without a successful fetch.
