#!/usr/bin/env node
/**
 * Generated docs builder for mw-design (T26 / UG-026).
 *
 * Reads the repository's real data sources (JSON Schemas, canonical component
 * list, skin catalog, DNA presets and any per-component DNA contracts) and
 * emits deterministic MDX reference pages into the Starlight content tree.
 *
 * No Astro runtime is required: this file is pure Node ESM so it can be
 * executed by the root `docs:build` bridge before (or instead of) an Astro
 * build in environments where Starlight is not installed.
 */

import { readFile, readdir, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const DOCS_ROOT = join(ROOT, "mw-docs", "apps", "docs", "src", "content", "docs");

const SCHEMA_SKIN_SPEC = join(ROOT, "schemas", "skin-spec", "v2.json");
const SCHEMA_COMPONENT_DNA = join(ROOT, "schemas", "component-dna", "v1.json");
const SCHEMA_DNA = join(ROOT, "schemas", "dna", "v2.json");
const DESIGN_COMPONENTS = join(ROOT, "design", "components");
const SKIN_CATALOG = join(ROOT, "packages", "ui", "dist", "skin-catalog.js");
const DNA_PRESETS = join(ROOT, "packages", "ui", "dist", "themes", "dna-presets.js");
const VISUAL_MATRIX = join(ROOT, "scripts", "visual-matrix.mjs");

/** Stable fallback metadata for canonical components without a DNA file yet. */
const COMPONENT_FALLBACK = Object.freeze({
  button: { category: "action", summary: "Primary action component with keyboard activation and explicit disabled state." },
  card: { category: "container", summary: "Surface container for grouping related content and actions." },
  input: { category: "form", summary: "Single-line text entry control with validation and disabled states." },
  select: { category: "form", summary: "Single-choice control that reveals a list of options." },
  checkbox: { category: "form", summary: "Binary form control with checked, unchecked and indeterminate states." },
  switch: { category: "form", summary: "Binary toggle control with an on/off visual state." },
  dialog: { category: "overlay", summary: "Modal overlay for focused tasks or confirmation." },
  tabs: { category: "navigation", summary: "Tabbed navigation that switches between related panels." },
  table: { category: "data-display", summary: "Structured data grid with head, body and cell slots." },
  toast: { category: "feedback", summary: "Transient status message for non-blocking feedback." },
});

async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

async function importModule(path) {
  return import(pathToFileURL(path).href);
}

function escapeCell(value) {
  if (value === undefined || value === null) return "—";
  if (Array.isArray(value)) return value.map((v) => `\`${String(v)}\``).join(", ");
  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  return text.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

function schemaType(property) {
  if (property.const !== undefined) return `const \`${escapeCell(property.const)}\``;
  if (Array.isArray(property.enum)) return `enum ${property.enum.map((v) => `\`${v}\``).join(" | ")}`;
  if (property.$ref) return `\`${property.$ref}\``;
  if (Array.isArray(property.type)) return property.type.map((v) => `\`${v}\``).join(" | ");
  return property.type ? `\`${property.type}\`` : "—";
}

function schemaConstraints(property) {
  const parts = [];
  for (const key of [
    "minLength",
    "maxLength",
    "minItems",
    "maxItems",
    "minProperties",
    "maxProperties",
    "pattern",
    "uniqueItems",
    "additionalProperties",
  ]) {
    if (property[key] !== undefined) parts.push(`${key}: ${escapeCell(property[key])}`);
  }
  if (property.items) parts.push(`items: ${schemaType(property.items)}`);
  if (property.properties) parts.push(`properties: ${Object.keys(property.properties).length}`);
  if (property.required) parts.push(`required: ${property.required.length}`);
  return parts.length ? parts.join("; ") : "—";
}

function renderSchemaPage({ schema, sourceLabel, pageTitle, description, extraSections = [] }) {
  const lines = [];
  lines.push("---");
  lines.push(`title: ${JSON.stringify(pageTitle)}`);
  lines.push(`description: ${JSON.stringify(description)}`);
  lines.push("---");
  lines.push("");
  lines.push(`# ${pageTitle}`);
  lines.push("");
  lines.push(schema.description || description);
  lines.push("");
  lines.push(`Schema identifier: \`${schema.$id ?? "unknown"}\`. Source: \`${sourceLabel}\`.`);
  lines.push("");
  lines.push("## Top-level contract");
  lines.push("");
  lines.push(`- Type: ${schemaType(schema)}`);
  lines.push(`- Additional properties: ${schema.additionalProperties === false ? "rejected" : "allowed"}`);
  lines.push(`- Required fields: ${schema.required?.length ? schema.required.map((f) => `\`${f}\``).join(", ") : "none"}`);
  lines.push("");
  lines.push("| Field | Type | Required | Constraints |");
  lines.push("| --- | --- | --- | --- |");
  const required = new Set(schema.required ?? []);
  for (const [name, property] of Object.entries(schema.properties ?? {})) {
    lines.push(
      `| \`${name}\` | ${schemaType(property)} | ${required.has(name) ? "yes" : "no"} | ${schemaConstraints(property)} |`,
    );
  }
  lines.push("");

  if (schema.$defs && Object.keys(schema.$defs).length) {
    lines.push("## Definitions");
    lines.push("");
    lines.push("| Definition | Type | Required | Constraints |");
    lines.push("| --- | --- | --- | --- |");
    for (const [name, definition] of Object.entries(schema.$defs)) {
      lines.push(
        `| \`${name}\` | ${schemaType(definition)} | ${(definition.required ?? []).length} | ${schemaConstraints(definition)} |`,
      );
    }
    lines.push("");
  }

  for (const section of extraSections) {
    lines.push(section);
    lines.push("");
  }

  lines.push("## Related pages");
  lines.push("");
  lines.push("- [Documentation home](/)");
  lines.push("- [Skin & DNA showcase](/showcase/)");
  lines.push("");
  return lines.join("\n");
}

function renderComponentPage({ id, name, dna, schema, fallback, sourceLabel }) {
  const label = dna?.label ?? name;
  const description = dna?.description ?? fallback.summary;
  const category = dna?.category ?? fallback.category;
  const isFallback = !dna;

  const lines = [];
  lines.push("---");
  lines.push(`title: ${JSON.stringify(`${label} API`)}`);
  lines.push(`description: ${JSON.stringify(description)}`);
  lines.push("---");
  lines.push("");
  lines.push(`# ${label} API`);
  lines.push("");
  lines.push(description);
  lines.push("");
  if (isFallback) {
    lines.push(
      `> This canonical component has no \`design/components/${id}.dna.json\` contract yet. The fields below are derived from the Component DNA v1 schema and the canonical component registry; they will be replaced by the authored contract when one is added.`,
    );
    lines.push("");
  } else {
    lines.push(`Authored contract: \`${sourceLabel}\`.`);
    lines.push("");
  }
  lines.push(`- Component ID: \`${id}\``);
  lines.push(`- Category: \`${category}\``);
  lines.push(
    `- Contract version: \`${dna?.version ?? (schema.properties?.version?.const ?? 1)}\` (Component DNA v1)`,
  );
  lines.push("");

  lines.push("## Slots");
  lines.push("");
  const slots = dna?.slots ?? { root: { required: true, description: "Component root element." } };
  lines.push("| Slot | Required | Description | Tokens |");
  lines.push("| --- | --- | --- | --- |");
  for (const [slotName, slot] of Object.entries(slots)) {
    lines.push(
      `| \`${slotName}\` | ${slot.required ? "yes" : "no"} | ${escapeCell(slot.description)} | ${slot.tokens?.length ? slot.tokens.map((t) => `\`${t}\``).join(", ") : "—"} |`,
    );
  }
  lines.push("");

  lines.push("## States");
  lines.push("");
  const states = dna?.states ?? [
    { id: "default", label: "Default", description: "Initial rendered state." },
  ];
  for (const state of states) {
    lines.push(`- **${state.label}** (\`${state.id}\`)${state.description ? ` — ${state.description}` : ""}`);
  }
  lines.push("");

  lines.push("## Tokens");
  lines.push("");
  const tokens = dna?.tokens ?? {};
  if (Object.keys(tokens).length) {
    lines.push("| Token | Default value |");
    lines.push("| --- | --- |");
    for (const [token, value] of Object.entries(tokens)) {
      lines.push(`| \`${token}\` | \`${escapeCell(value)}\` |`);
    }
  } else {
    lines.push(
      `Token names must match \`${schema.$defs?.tokenName?.pattern ?? "^--mw-[a-z0-9]+(?:-[a-z0-9]+)*$"}\` and values must satisfy the Component DNA v1 \`tokenMap\` definition.`,
    );
  }
  lines.push("");

  lines.push("## Accessibility");
  lines.push("");
  const a11y = dna?.a11y;
  if (a11y) {
    lines.push(`- Role: \`${a11y.role}\``);
    lines.push(`- Focus: ${a11y.focus}`);
    lines.push(`- Keyboard: ${a11y.keyboard.map((k) => `\`${k}\``).join(", ")}`);
    lines.push(`- Announcements: ${a11y.announcements?.length ? a11y.announcements.map((a) => `\`${a}\``).join(", ") : "none"}`);
  } else {
    const a11yDef = schema.$defs?.a11y ?? {};
    lines.push(
      `A per-component \`a11y\` object is required with fields ${Object.keys(a11yDef.properties ?? {}).map((f) => `\`${f}\``).join(", ")}.`,
    );
  }
  lines.push("");

  lines.push("## Generator contract");
  lines.push("");
  const generator = dna?.generator ?? { story: true, test: true, docs: true, types: true };
  lines.push("| Artifact | Required |");
  lines.push("| --- | --- |");
  for (const [key, value] of Object.entries(generator)) {
    lines.push(`| \`${key}\` | ${value ? "yes" : "no"} |`);
  }
  lines.push("");

  lines.push("## Related pages");
  lines.push("");
  lines.push("- [Documentation home](/)");
  lines.push("- [Component DNA v1 schema](/schemas/component-dna-v1/)");
  lines.push("- [SkinSpec v2 schema](/schemas/skin-spec-v2/)");
  lines.push("- [DnaSpec v2 schema](/schemas/dna-v2/)");
  lines.push("- [Skin & DNA showcase](/showcase/)");
  lines.push("");
  return lines.join("\n");
}

function renderComponentDnaSchemaPage(schema) {
  return renderSchemaPage({
    schema,
    sourceLabel: "schemas/component-dna/v1.json",
    pageTitle: "Component DNA v1 schema",
    description: "Machine-readable per-component contract used to generate component API documentation.",
  });
}

function skinSummary(skin) {
  return `| \`${skin.id}\` | ${escapeCell(skin.label)} | ${(skin.supportedModes ?? []).join(", ")} | ${(skin.supportedDensities ?? []).join(", ")} | \`${skin.defaultMode ?? "—"}\` | \`${skin.defaultDensity ?? "—"}\` |`;
}

function presetSummary(preset) {
  return `| \`${preset.id}\` | ${escapeCell(preset.label)} | \`${preset.skin}\` | \`${preset.mode}\` | \`${preset.density}\` | \`${preset.motionProfile}\` |`;
}

async function main() {
  const skinSpec = await readJson(SCHEMA_SKIN_SPEC);
  const componentDnaSchema = await readJson(SCHEMA_COMPONENT_DNA);
  const dnaSchema = await readJson(SCHEMA_DNA);

  const { CANONICAL_COMPONENTS } = await importModule(VISUAL_MATRIX);
  const { BUILTIN_SKINS } = await importModule(SKIN_CATALOG);
  const { GENRE_DNA_PRESETS } = await importModule(DNA_PRESETS);

  const dnaFiles = existsSync(DESIGN_COMPONENTS)
    ? (await readdir(DESIGN_COMPONENTS)).filter((name) => name.endsWith(".dna.json"))
    : [];
  const authoredDna = new Map();
  for (const file of dnaFiles) {
    const contract = await readJson(join(DESIGN_COMPONENTS, file));
    authoredDna.set(contract.id, { contract, sourceLabel: `design/components/${file}` });
  }

  const outputs = new Map();

  for (const component of CANONICAL_COMPONENTS) {
    const authored = authoredDna.get(component.id);
    outputs.set(
      `api/${component.id}.mdx`,
      renderComponentPage({
        id: component.id,
        name: component.name,
        dna: authored?.contract,
        schema: componentDnaSchema,
        fallback: COMPONENT_FALLBACK[component.id] ?? { category: "component", summary: `Canonical component \`${component.id}\`.` },
        sourceLabel: authored?.sourceLabel ?? "",
      }),
    );
  }

  const skinSections = [
    "## Registered skins",
    "",
    "These are the live skins exported by `packages/ui/dist/skin-catalog.js`.",
    "",
    "| ID | Label | Modes | Densities | Default mode | Default density |",
    "| --- | --- | --- | --- | --- | --- |",
    ...BUILTIN_SKINS.map(skinSummary),
    "",
  ].join("\n");

  outputs.set(
    "schemas/skin-spec-v2.mdx",
    renderSchemaPage({
      schema: skinSpec,
      sourceLabel: "schemas/skin-spec/v2.json",
      pageTitle: "SkinSpec v2 schema",
      description: "Declarative skin definition schema for MoonWitness.",
      extraSections: [skinSections],
    }),
  );

  outputs.set(
    "schemas/component-dna-v1.mdx",
    renderComponentDnaSchemaPage(componentDnaSchema),
  );

  const presetSections = [
    "## Registered DNA presets",
    "",
    "These are the live genre DNA presets exported by `packages/ui/dist/themes/dna-presets.js`.",
    "",
    "| ID | Label | Required skin | Mode | Density | Motion profile |",
    "| --- | --- | --- | --- | --- | --- |",
    ...GENRE_DNA_PRESETS.map(presetSummary),
    "",
  ].join("\n");

  outputs.set(
    "schemas/dna-v2.mdx",
    renderSchemaPage({
      schema: dnaSchema,
      sourceLabel: "schemas/dna/v2.json",
      pageTitle: "DnaSpec v2 schema",
      description: "Declarative genre-DNA definition schema for MoonWitness.",
      extraSections: [presetSections],
    }),
  );

  let written = 0;
  for (const [relativePath, content] of outputs) {
    const absolutePath = join(DOCS_ROOT, relativePath);
    await mkdir(dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, content, "utf8");
    written += 1;
  }

  console.log(`generate-docs: wrote ${written} MDX files to ${relative(ROOT, DOCS_ROOT)}`);
  console.log(
    `generate-docs: ${CANONICAL_COMPONENTS.length} component pages, ${BUILTIN_SKINS.length} skins, ${GENRE_DNA_PRESETS.length} DNA presets`,
  );
}

main().catch((error) => {
  console.error("generate-docs failed:", error);
  process.exitCode = 1;
});
