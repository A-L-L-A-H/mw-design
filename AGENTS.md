---
contract: "DOCUMENTATION_CONTRACT.md"
id: "AGENTS"
version: "1.0.0"
owner: "design-team"
status: "implemented"
last_verified: "2026-12-07"
---
# AGENTS.md

mw-design — Visual Design Studio.

## Exec

| Key | Value |
|---|---|
| Mode | Autonomous. Zero micro-confirmations on safe tasks. |
| Repo | `A-L-L-A-H/mw-design` · branch `main` |
| Stack | TypeScript/Bun |
| Profile | saas |
| Loop | `DISCOVER → PLAN → AUDIT → IMPLEMENT → VERIFY → DOCUMENT → PUSH → EVOLVE` |

## Language Standards

- **TypeScript validation**: `tsc --noEmit`
- **ESLint**: `eslint .`
- **Prettier**: `prettier --check .`
- **Dependency auditing**: `npm audit` + Renovate/Dependabot

## Design Tokens

- **Primitive tokens**: Found in `design/` directory
- **Semantic tokens**: Color, typography, spacing, radius, shadow tokens
- **Themes**: Light and dark theme definitions
- **Shared components**: Reusable UI components under design system ownership

## Design Standards

- Design tokens follow Design Tokens Community Group specifications
- Token naming convention: `category-property-value`
- Semantic aliases reference primitive tokens
- Accessibility: WCAG 2.2 AA target for all generated components
- Token transformation: deterministic output via design-token-validator

## Commands

- `bun run build` — build the design system
- `bun test` — run all tests

## Documentation

- See `README.md` for design system overview
- Token documentation in `docs/`
- See `architecture/` for design decisions and ADRs

## Forbidden in Apps

- Raw `<button>` / `<input>` / `<select>` / `<textarea>` / `<a>` / `<form>` / `<label>` / `<table>`
- Hand-written `mw-*` component class names
- Local type redefinition
- Direct DB calls

The design system is the only place a native control may appear. `@moonwitness/ui` owns `Button`, `Input`, `Textarea`, `Select`, `SelectField`, `Field`, `Label`, `Checkbox`, `RadioGroup`, `Table`, `Dialog`, `Sheet`, `Popover`, `Tabs`, `Tooltip`, `DropdownMenu`, and `Link`. `Button asChild` and `Link asChild` turn any router link into a styled control. There is no `Form`/`FormField` component — compose a form from `Field` plus `Input`/`Select`/`Textarea` (see the Forms section of the catalog).
