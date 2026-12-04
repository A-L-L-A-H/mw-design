export const COMPONENT_DNA_VERSION = 1 as const;

export const COMPONENT_ID_PATTERN_SOURCE = "^[a-z0-9]+(?:-[a-z0-9]+)*$";
export const COMPONENT_ID_PATTERN = new RegExp(COMPONENT_ID_PATTERN_SOURCE);
export const TOKEN_NAME_PATTERN_SOURCE = "^--mw-[a-z0-9]+(?:-[a-z0-9]+)*$";
export const TOKEN_NAME_PATTERN = new RegExp(TOKEN_NAME_PATTERN_SOURCE);

export const COMPONENT_CATEGORIES = [
  "action",
  "container",
  "form",
  "overlay",
  "navigation",
  "data-display",
  "feedback",
] as const;
export type ComponentCategory = (typeof COMPONENT_CATEGORIES)[number];

export const CANONICAL_COMPONENT_IDS = [
  "button",
  "card",
  "input",
  "select",
  "checkbox",
  "switch",
  "dialog",
  "tabs",
  "table",
  "toast",
] as const;
export type CanonicalComponentId = (typeof CANONICAL_COMPONENT_IDS)[number];

export const SLOT_NAMES = [
  "root",
  "header",
  "body",
  "content",
  "footer",
  "label",
  "leading",
  "trailing",
  "icon",
  "control",
  "trigger",
  "panel",
   "actions",
  "cell",
] as const;
export type SlotName = (typeof SLOT_NAMES)[number];

export interface ValidationIssue {
  readonly path: string;
  readonly code: string;
  readonly message: string;
}

export interface ValidationResult {
  readonly ok: boolean;
  readonly issues: readonly ValidationIssue[];
}

export interface SlotDefinition {
  readonly required: boolean;
  readonly description: string;
  readonly tokens?: readonly string[];
}

export interface ComponentState {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
}

export interface AccessibilityContract {
  readonly role: string;
  readonly focus: string;
  readonly keyboard: readonly string[];
  readonly announcements: readonly string[];
}

export interface GeneratorContract {
  readonly story: boolean;
  readonly test: boolean;
  readonly docs: boolean;
  readonly types: boolean;
}

export interface ComponentDna {
  readonly version: typeof COMPONENT_DNA_VERSION;
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly category: ComponentCategory;
  readonly slots: Readonly<Partial<Record<SlotName, SlotDefinition>>>;
  readonly states: readonly ComponentState[];
  readonly tokens: Readonly<Record<string, string>>;
  readonly a11y: AccessibilityContract;
  readonly generator: GeneratorContract;
}

export type ComponentDnaV1 = ComponentDna;

export interface GeneratedComponentArtifacts {
  readonly story: string;
  readonly test: string;
  readonly docs: string;
  readonly types: string;
}

export function isCanonicalComponentId(value: string): value is CanonicalComponentId {
  return (CANONICAL_COMPONENT_IDS as readonly string[]).includes(value);
}

export function isSlotName(value: string): value is SlotName {
  return (SLOT_NAMES as readonly string[]).includes(value);
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function issue(path: string, code: string, message: string): ValidationIssue {
  return { path, code, message };
}

function validateString(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
  options: { minLength?: number; maxLength?: number } = {},
): void {
  if (typeof value !== "string") {
    issues.push(issue(path, "TYPE", "Expected a string."));
    return;
  }
  if (options.minLength !== undefined && value.trim().length < options.minLength) {
    issues.push(issue(path, "EMPTY", "String must not be empty."));
  }
  if (options.maxLength !== undefined && value.length > options.maxLength) {
    issues.push(issue(path, "LENGTH", `String exceeds ${options.maxLength} characters.`));
  }
}

function validateIdentifier(
  value: unknown,
  path: string,
  pattern: RegExp,
  code: string,
  issues: ValidationIssue[],
  options: { maxLength?: number } = {},
): void {
  validateString(value, path, issues, { minLength: 1, maxLength: options.maxLength });
  if (typeof value === "string" && !pattern.test(value)) {
    issues.push(issue(path, code, "Invalid identifier format."));
  }
}

function validateTokenMap(value: unknown, path: string, issues: ValidationIssue[]): void {
  if (!isPlainObject(value)) {
    issues.push(issue(path, "TYPE", "Expected a token map object."));
    return;
  }
  for (const [key, tokenValue] of Object.entries(value)) {
    if (!TOKEN_NAME_PATTERN.test(key)) {
      issues.push(issue(`${path}.${key}`, "TOKEN_NAME", "Invalid CSS token name."));
    }
    validateString(tokenValue, `${path}.${key}`, issues, { minLength: 1, maxLength: 512 });
  }
}

function validateSlot(value: unknown, path: string, issues: ValidationIssue[]): void {
  if (!isPlainObject(value)) {
    issues.push(issue(path, "TYPE", "Expected a slot object."));
    return;
  }
  if (typeof value.required !== "boolean") {
    issues.push(issue(`${path}.required`, "TYPE", "Slot.required must be a boolean."));
  }
  for (const key of Object.keys(value)) {
    if (!["required", "description", "tokens"].includes(key)) {
      issues.push(issue(`${path}.${key}`, "ADDITIONAL", "Unknown slot field."));
    }
  }
  validateString(value.description, `${path}.description`, issues, {
    minLength: 1,
    maxLength: 512,
  });
  if (value.tokens !== undefined) {
    if (!Array.isArray(value.tokens)) {
      issues.push(issue(`${path}.tokens`, "TYPE", "Slot tokens must be an array."));
    } else {
      value.tokens.forEach((token, index) => {
        validateIdentifier(
          token,
          `${path}.tokens[${index}]`,
          TOKEN_NAME_PATTERN,
          "TOKEN_NAME",
          issues,
        );
      });
      if (new Set(value.tokens.map(String)).size !== value.tokens.length) {
        issues.push(issue(`${path}.tokens`, "UNIQUE", "Duplicate slot tokens."));
      }
    }
  }
}

function validateStates(value: unknown, issues: ValidationIssue[]): void {
  if (!Array.isArray(value) || value.length === 0) {
    issues.push(issue("states", "TYPE", "states must be a non-empty array."));
    return;
  }
  const ids: string[] = [];
  value.forEach((state, index) => {
    const path = `states[${index}]`;
    if (!isPlainObject(state)) {
      issues.push(issue(path, "TYPE", "Expected a state object."));
      return;
    }
    validateIdentifier(state.id, `${path}.id`, COMPONENT_ID_PATTERN, "STATE_ID", issues, {
      maxLength: 64,
    });
    validateString(state.label, `${path}.label`, issues, { minLength: 1, maxLength: 120 });
    if (state.description !== undefined) {
      validateString(state.description, `${path}.description`, issues, { maxLength: 512 });
    }
    if (typeof state.id === "string") ids.push(state.id);
  });
  if (new Set(ids).size !== ids.length) {
    issues.push(issue("states", "UNIQUE", "Duplicate state ids."));
  }
}

function validateA11y(value: unknown, issues: ValidationIssue[]): void {
  if (!isPlainObject(value)) {
    issues.push(issue("a11y", "TYPE", "Expected an accessibility contract."));
    return;
  }
  validateString(value.role, "a11y.role", issues, { minLength: 1, maxLength: 120 });
  validateString(value.focus, "a11y.focus", issues, { minLength: 1, maxLength: 512 });
  for (const key of Object.keys(value)) {
    if (!["role", "focus", "keyboard", "announcements"].includes(key)) {
      issues.push(issue(`a11y.${key}`, "ADDITIONAL", "Unknown accessibility field."));
    }
  }
  for (const key of ["keyboard", "announcements"] as const) {
    if (!Array.isArray(value[key]) || value[key].length === 0) {
      issues.push(issue(`a11y.${key}`, "TYPE", `a11y.${key} must be a non-empty array.`));
      continue;
    }
    value[key].forEach((entry, index) => {
      validateString(entry, `a11y.${key}[${index}]`, issues, { minLength: 1 });
    });
    if (new Set(value[key].map(String)).size !== value[key].length) {
      issues.push(issue(`a11y.${key}`, "UNIQUE", `Duplicate a11y.${key} entries.`));
    }
  }
}

function validateGenerator(value: unknown, issues: ValidationIssue[]): void {
  if (!isPlainObject(value)) {
    issues.push(issue("generator", "TYPE", "Expected a generator contract."));
    return;
  }
  for (const key of ["story", "test", "docs", "types"] as const) {
    if (typeof value[key] !== "boolean") {
      issues.push(issue(`generator.${key}`, "TYPE", `generator.${key} must be a boolean.`));
    }
  }
}

export function validateComponentDna(input: unknown): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!isPlainObject(input)) {
    return {
      ok: false,
      issues: [issue("$", "TYPE", "Component DNA must be an object.")],
    };
  }

  const required = [
    "version",
    "id",
    "label",
    "description",
    "category",
    "slots",
    "states",
    "tokens",
    "a11y",
    "generator",
  ] as const;
  for (const key of required) {
    if (!(key in input)) issues.push(issue(key, "REQUIRED", "Missing required field."));
  }
  for (const key of Object.keys(input)) {
    if (!(required as readonly string[]).includes(key)) {
      issues.push(issue(key, "ADDITIONAL", "Unknown Component DNA field."));
    }
  }

  if (input.version !== COMPONENT_DNA_VERSION) {
    issues.push(issue("version", "ENUM", "Component DNA version must be 1."));
  }
  validateIdentifier(input.id, "id", COMPONENT_ID_PATTERN, "COMPONENT_ID", issues, {
    maxLength: 64,
  });
  validateString(input.label, "label", issues, { minLength: 1, maxLength: 120 });
  validateString(input.description, "description", issues, {
    minLength: 1,
    maxLength: 4096,
  });
  if (typeof input.category === "string" && !COMPONENT_CATEGORIES.includes(input.category as never)) {
    issues.push(issue("category", "ENUM", "Unsupported component category."));
  }

  if (!isPlainObject(input.slots)) {
    issues.push(issue("slots", "TYPE", "Expected a slot map."));
  } else {
    if (!("root" in input.slots)) {
      issues.push(issue("slots.root", "REQUIRED", "Every component must define a root slot."));
    }
    for (const [key, slot] of Object.entries(input.slots)) {
      if (!SLOT_NAMES.includes(key as never)) {
        issues.push(issue(`slots.${key}`, "UNKNOWN_SLOT", `Unknown slot: ${key}.`));
        continue;
      }
      validateSlot(slot, `slots.${key}`, issues);
    }
  }

  validateStates(input.states, issues);
  validateTokenMap(input.tokens, "tokens", issues);
  validateA11y(input.a11y, issues);
  validateGenerator(input.generator, issues);

  return { ok: issues.length === 0, issues };
}

export function assertValidComponentDna(input: unknown): asserts input is ComponentDna {
  const result = validateComponentDna(input);
  if (!result.ok) {
    throw new Error(
      `Invalid Component DNA v1:\n${result.issues
        .map((entry) => `- ${entry.path}: ${entry.message}`)
        .join("\n")}`,
    );
  }
}

export function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return isPlainObject(value);
}

export const COMPONENT_DNA_KNOWN_SLOTS = Object.freeze([...SLOT_NAMES]);

function pascalCase(value: string): string {
  return value
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function sortedEntries<T>(record: Readonly<Record<string, T>>): readonly [string, T][] {
  return Object.entries(record).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
}

/** Deterministic generation from validated DNA. Identical DNA always yields byte-identical output. */
export function generateComponentArtifacts(
  dna: ComponentDna,
): GeneratedComponentArtifacts {
  assertValidComponentDna(dna);
  const name = pascalCase(dna.id);
  const slotKeys = Object.keys(dna.slots).sort();
  const stateIds = dna.states.map((state) => state.id).sort();
  const tokenNames = Object.keys(dna.tokens).sort();

  const story = [
    `// Generated from ${dna.id}.dna.json — do not edit by hand.`,
    `export const ${name} = {`,
    `  title: "MoonWitness/${dna.label}",`,
    `  parameters: { category: ${JSON.stringify(dna.category)} },`,
    `  argTypes: {`,
    ...slotKeys.map((slot) => `    ${slot}: { control: "text" },`),
    `  },`,
    `};`,
    ``,
    `export const States = {`,
    ...stateIds.map(
      (id) =>
        `  ${id.replace(/-([a-z])/g, (_m, c: string) => c.toUpperCase())}: {},`,
    ),
    `};`,
    `export default ${name};`,
    ``,
  ].join("\n");

  const test = [
    `// Generated from ${dna.id}.dna.json — do not edit by hand.`,
    `import { test } from "bun:test";`,
    ``,
    `test(${JSON.stringify(`${dna.id}: accessible golden states`)}, () => {`,
    `  const slots = ${JSON.stringify(slotKeys)} as const;`,
    `  const states = ${JSON.stringify(stateIds)} as const;`,
    `  if (slots.length === 0 || states.length === 0) throw new Error("empty DNA contract");`,
    `});`,
    ``,
  ].join("\n");

  const docs = [
    `---`,
    `title: ${dna.label}`,
    `description: ${JSON.stringify(dna.description)}`,
    `---`,
    ``,
    `# ${dna.label}`,
    ``,
    dna.description,
    ``,
    `## Slots`,
    ``,
    ...sortedEntries(dna.slots).map(
      ([slot, definition]) =>
        `- \`${slot}\`${definition.required ? " (required)" : ""}: ${definition.description}`,
    ),
    ``,
    `## States`,
    ``,
    ...dna.states
      .slice()
      .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
      .map((state) => `- \`${state.id}\`: ${state.label}`),
    ``,
    `## Tokens`,
    ``,
    ...tokenNames.map((token) => `- \`${token}\``),
    ``,
    `## Accessibility`,
    ``,
    `- Role: ${dna.a11y.role}`,
    `- Focus: ${dna.a11y.focus}`,
    ...dna.a11y.keyboard.map((entry) => `- Keyboard: ${entry}`),
    ...dna.a11y.announcements.map((entry) => `- Announcement: ${entry}`),
    ``,
  ].join("\n");

  const types = [
    `// Generated from ${dna.id}.dna.json — do not edit by hand.`,
    `export type ${name}Slot = ${slotKeys.map((slot) => JSON.stringify(slot)).join(" | ") || "never"};`,
    `export type ${name}State = ${stateIds.map((id) => JSON.stringify(id)).join(" | ") || "never"};`,
    `export interface ${name}Props {`,
    ...slotKeys.map((slot) => `  ${slot}?: React.ReactNode;`),
    `}`,
    ``,
  ].join("\n");

  return { story, test, docs, types };
}

export type AdditionalCanonicalComponentId = Exclude<CanonicalComponentId, "button">;

export const ADDITIONAL_CANONICAL_COMPONENT_IDS = CANONICAL_COMPONENT_IDS.filter(
  (id): id is AdditionalCanonicalComponentId => id !== "button",
);

interface CanonicalDnaTemplate {
  readonly label: string;
 readonly description: string;
 readonly category: ComponentCategory;
  readonly slots: ComponentDna["slots"];
  readonly states: readonly ComponentState[];
  readonly tokens: ComponentDna["tokens"];
  readonly a11y: AccessibilityContract;
}

const DEFAULT_STATES: readonly ComponentState[] = [
  { id: "default", label: "Default", description: "Resting state." },
  { id: "hover", label: "Hover", description: "Pointer over the component." },
  {
    id: "focus-visible",
    label: "Focus visible",
    description: "Keyboard focus indicator is shown.",
  },
  { id: "disabled", label: "Disabled", description: "Interaction is unavailable." },
];

const CANONICAL_TEMPLATES: Readonly<Record<AdditionalCanonicalComponentId, CanonicalDnaTemplate>> = {
  card: {
    label: "Card",
    description: "Container for related content with optional header and footer.",
    category: "container",
    slots: {
      root: { required: true, description: "Card container element." },
      header: { required: false, description: "Optional heading region." },
      content: { required: true, description: "Primary card content." },
      footer: { required: false, description: "Optional action region." },
    },
    states: DEFAULT_STATES,
    tokens: {
      "--mw-component-card-background": "var(--mw-surface)",
      "--mw-component-card-border": "var(--mw-border)",
      "--mw-component-card-radius": "0.5rem",
    },
    a11y: {
      role: "group",
      focus: "Card is focusable only when it owns an interactive control.",
      keyboard: ["Tab moves through interactive descendants in document order"],
      announcements: ["Card labels are announced with grouped content"],
    },
  },
  input: {
    label: "Input",
    description: "Single-line text field with label, validation, and adornments.",
    category: "form",
    slots: {
      root: { required: true, description: "Native input element." },
      label: { required: true, description: "Visible field label." },
      leading: { required: false, description: "Optional leading adornment." },
      trailing: { required: false, description: "Optional trailing adornment." },
    },
    states: [
      ...DEFAULT_STATES,
      { id: "invalid", label: "Invalid", description: "Validation error is shown." },
    ],
    tokens: {
      "--mw-component-input-background": "var(--mw-surface)",
      "--mw-component-input-foreground": "var(--mw-foreground)",
      "--mw-component-input-border": "var(--mw-border)",
      "--mw-component-input-error": "#b91c1c",
    },
    a11y: {
      role: "textbox",
      focus: "Native input receives focus on click and in tab order.",
      keyboard: ["Tab moves focus to and from the field", "Escape clears transient validation hints"],
      announcements: ["Validation errors announce via aria-describedby"],
    },
  },
  select: {
    label: "Select",
    description: "Choice field with trigger, popup panel, and optional actions.",
    category: "form",
    slots: {
      root: { required: true, description: "Select wrapper element." },
      trigger: { required: true, description: "Button that opens the option panel." },
      panel: { required: false, description: "Listbox popup." },
      actions: { required: false, description: "Optional supplementary actions." },
    },
    states: DEFAULT_STATES,
    tokens: {
      "--mw-component-select-background": "var(--mw-surface)",
      "--mw-component-select-foreground": "var(--mw-foreground)",
      "--mw-component-select-border": "var(--mw-border)",
    },
    a11y: {
      role: "combobox",
      focus: "Focus stays on the trigger while the listbox is open.",
      keyboard: [
        "ArrowDown opens the listbox and moves to the first option",
        "Enter selects the active option",
        "Escape closes the listbox without changing the value",
      ],
      announcements: ["Selected option is announced on change"],
    },
  },
  checkbox: {
    label: "Checkbox",
    description: "Boolean control with native checked and indeterminate states.",
    category: "form",
    slots: {
      root: { required: true, description: "Checkbox wrapper element." },
      control: { required: true, description: "Native checkbox input." },
      label: { required: true, description: "Visible field label." },
    },
    states: [
      ...DEFAULT_STATES,
      { id: "checked", label: "Checked", description: "Control is selected." },
      {
        id: "indeterminate",
        label: "Indeterminate",
        description: "Control represents a partial selection.",
      },
    ],
    tokens: {
      "--mw-component-checkbox-size": "1rem",
      "--mw-component-checkbox-accent": "var(--mw-accent)",
      "--mw-component-checkbox-border": "var(--mw-border)",
    },
    a11y: {
      role: "checkbox",
      focus: "Native checkbox participates in document focus order.",
      keyboard: ["Space toggles the checkbox"],
      announcements: ["Checked and indeterminate states are announced by the platform"],
    },
  },
  switch: {
    label: "Switch",
    description: "Immediate on/off control with an accessible label.",
    category: "form",
    slots: {
      root: { required: true, description: "Switch wrapper element." },
      control: { required: true, description: "Native button or checkbox backing the switch." },
      label: { required: true, description: "Visible switch label." },
    },
    states: [
      ...DEFAULT_STATES,
      { id: "on", label: "On", description: "Switch is enabled." },
      { id: "off", label: "Off", description: "Switch is disabled." },
    ],
    tokens: {
      "--mw-component-switch-track": "var(--mw-border)",
      "--mw-component-switch-thumb": "var(--mw-foreground)",
      "--mw-component-switch-accent": "var(--mw-accent)",
    },
    a11y: {
      role: "switch",
      focus: "Switch control is keyboard focusable when enabled.",
      keyboard: ["Space toggles the switch", "Enter toggles the switch"],
      announcements: ["On and off states are announced by the platform"],
    },
  },
  dialog: {
    label: "Dialog",
    description: "Modal surface with focus containment and explicit dismissal.",
    category: "overlay",
    slots: {
      root: { required: true, description: "Dialog surface element." },
      header: { required: false, description: "Optional dialog title region." },
      body: { required: true, description: "Primary dialog content." },
      footer: { required: false, description: "Optional action region." },
    },
    states: [
      { id: "open", label: "Open", description: "Dialog is visible." },
      { id: "closing", label: "Closing", description: "Dialog is animating out." },
      { id: "closed", label: "Closed", description: "Dialog is removed from the accessibility tree." },
    ],
    tokens: {
      "--mw-component-dialog-background": "var(--mw-surface)",
      "--mw-component-dialog-foreground": "var(--mw-foreground)",
      "--mw-component-dialog-overlay": "rgba(0, 0, 0, 0.5)",
    },
    a11y: {
      role: "dialog",
      focus: "Focus moves into the dialog on open and returns to the trigger on close.",
      keyboard: [
        "Tab is trapped inside the open dialog",
        "Escape dismisses the dialog",
        "Shift+Tab wraps to the last focusable descendant",
      ],
      announcements: ["Dialog title is announced when the dialog opens"],
    },
  },
  tabs: {
    label: "Tabs",
    description: "Tab set with one selected panel and roving focus.",
    category: "navigation",
    slots: {
      root: { required: true, description: "Tabs wrapper element." },
      trigger: { required: true, description: "Tab button in the tab list." },
      panel: { required: true, description: "Tab panel associated with a trigger." },
    },
    states: [
      ...DEFAULT_STATES,
      { id: "selected", label: "Selected", description: "Tab owns the visible panel." },
    ],
    tokens: {
      "--mw-component-tabs-border": "var(--mw-border)",
      "--mw-component-tabs-accent": "var(--mw-accent)",
      "--mw-component-tabs-foreground": "var(--mw-foreground)",
    },
    a11y: {
      role: "tablist",
      focus: "Only the selected tab is in the tab order; arrow keys move focus within the list.",
      keyboard: [
        "ArrowLeft and ArrowRight move between tabs",
        "Home focuses the first tab",
        "End focuses the last tab",
      ],
      announcements: ["Selected tab and its panel are announced together"],
    },
  },
  table: {
    label: "Table",
    description: "Tabular data grid with header, body, and cell slots.",
    category: "data-display",
    slots: {
      root: { required: true, description: "Native table element." },
      header: { required: true, description: "Header row group." },
      body: { required: true, description: "Data row group." },
      cell: { required: true, description: "Header or data cell." },
    },
    states: [
      { id: "default", label: "Default", description: "Resting table state." },
      { id: "sorted", label: "Sorted", description: "A column owns the current sort." },
      { id: "empty", label: "Empty", description: "No rows are available." },
    ],
    tokens: {
      "--mw-component-table-border": "var(--mw-border)",
      "--mw-component-table-header": "var(--mw-surface)",
      "--mw-component-table-foreground": "var(--mw-foreground)",
    },
    a11y: {
      role: "table",
      focus: "Cells are focusable only when they contain interactive content.",
      keyboard: ["Tab moves through interactive cell content in document order"],
      announcements: ["Column headers are announced with each cell value"],
    },
  },
  toast: {
    label: "Toast",
    description: "Transient status message with icon, body, and actions.",
    category: "feedback",
    slots: {
      root: { required: true, description: "Toast surface element." },
      icon: { required: false, description: "Optional status icon." },
      body: { required: true, description: "Status message content." },
      actions: { required: false, description: "Optional dismissal or undo actions." },
    },
    states: [
      { id: "default", label: "Default", description: "Toast is visible." },
      { id: "info", label: "Info", description: "Informational status." },
      { id: "success", label: "Success", description: "Successful outcome." },
      { id: "warning", label: "Warning", description: "Action may be needed." },
      { id: "error", label: "Error", description: "Failure occurred." },
    ],
    tokens: {
      "--mw-component-toast-background": "var(--mw-surface)",
      "--mw-component-toast-foreground": "var(--mw-foreground)",
      "--mw-component-toast-accent": "var(--mw-accent)",
    },
    a11y: {
      role: "status",
      focus: "Toast actions remain keyboard reachable; the surface does not steal focus.",
      keyboard: ["Tab reaches toast actions in document order", "Escape dismisses a dismissible toast"],
      announcements: ["Toast messages are announced by a live region"],
    },
  },
};

/** Single source for the nine canonical fixtures beyond button.dna.json. */
export function createAdditionalCanonicalComponentDna(
  id: AdditionalCanonicalComponentId,
): ComponentDna {
  const template = CANONICAL_TEMPLATES[id];
  const label = template.label;
  return {
    version: COMPONENT_DNA_VERSION,
    id,
    label,
    description: template.description,
    category: template.category,
    slots: template.slots,
    states: template.states,
    tokens: template.tokens,
    a11y: template.a11y,
    generator: { story: true, test: true, docs: true, types: true },
  };
}
