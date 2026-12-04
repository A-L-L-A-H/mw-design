/** Opt-in, data-minimized MoonWitness telemetry. INV-028: off unless explicitly enabled. No network I/O. */
import { randomUUID } from "node:crypto";
export const TELEMETRY_SCHEMA_VERSION = 1 as const;
export const TELEMETRY_CONSENT_VERSION = "v1" as const;
export const TELEMETRY_SDK_VERSION = "1.0.0" as const;
export const EVENT_TYPES = ["skin.selected","dna-preset.selected","catalog.page-viewed","docs.page-viewed"] as const;
export const APP_IDS = ["ui-catalog","docs"] as const;
export const PLATFORMS = ["web","node"] as const;
export const THEME_MODES = ["light","dark","high-contrast"] as const;
export const DENSITIES = ["comfortable","compact"] as const;
export const TELEMETRY_FIELDS = ["schemaVersion","eventId","occurredAt","eventType","app","appVersion","skinId","dnaPresetId","themeMode","density","durationMs","platform","sdkVersion","consentVersion"] as const;
export type EventType = (typeof EVENT_TYPES)[number];
export type AppId = (typeof APP_IDS)[number];
export type Platform = (typeof PLATFORMS)[number];
export type ThemeMode = (typeof THEME_MODES)[number];
export type Density = (typeof DENSITIES)[number];
export type TelemetryPayload = {
  schemaVersion: 1;
  eventId: string;
  occurredAt: string;
  eventType: EventType;
  app: AppId;
  appVersion: string;
  skinId?: string;
  dnaPresetId?: string;
  themeMode?: ThemeMode;
  density?: Density;
  durationMs?: number;
  platform: Platform;
  sdkVersion: string;
  consentVersion: "v1";
};
export type TelemetrySink = (payload: TelemetryPayload) => void;
export type TelemetryConfig = { enabled?: boolean; sandbox?: boolean; app: AppId; appVersion: string; platform?: Platform; sink: TelemetrySink; };
export type TelemetryEvent = { eventType: EventType; skinId?: string; dnaPresetId?: string; themeMode?: ThemeMode; density?: Density; durationMs?: number; };
export type TelemetryController = { readonly enabled: boolean; readonly sandbox: boolean; emit: (event: TelemetryEvent) => boolean; disable: () => void; };
const VERSION_PATTERN = /^[0-9]+\.[0-9]+\.[0-9]+(?:[-+][a-z0-9.-]{1,32})?$/;
const ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/;
const EVENT_ID_PATTERN = /^[a-z0-9][a-z0-9-]{7,63}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
function isOneOf<T extends string>(value: unknown, values: readonly T[]): value is T { return typeof value === "string" && (values as readonly string[]).includes(value); }
function isNonNegativeSafeInt(value: unknown): value is number { return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= 2147483647; }
function isIsoMillisecondUtc(value: unknown): value is string {
  if (typeof value !== "string" || !DATE_PATTERN.test(value)) return false;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) && new Date(parsed).toISOString() === value;
}
export function validateTelemetryPayload(input: unknown): { ok: true; payload: TelemetryPayload } | { ok: false; issues: string[] } {
  if (typeof input !== "object" || input === null || Array.isArray(input)) return { ok: false, issues: ["PAYLOAD_NOT_OBJECT"] };
  const value = input as Record<string, unknown>;
  const issues: string[] = [];
  for (const key of Object.keys(value)) if (!(TELEMETRY_FIELDS as readonly string[]).includes(key)) issues.push("UNKNOWN_FIELD:" + key);
  if (value.schemaVersion !== TELEMETRY_SCHEMA_VERSION) issues.push("BAD_SCHEMA_VERSION");
  if (typeof value.eventId !== "string" || !EVENT_ID_PATTERN.test(value.eventId)) issues.push("BAD_EVENT_ID");
  if (!isIsoMillisecondUtc(value.occurredAt)) issues.push("BAD_OCCURRED_AT");
  if (!isOneOf(value.eventType, EVENT_TYPES)) issues.push("BAD_EVENT_TYPE");
  if (!isOneOf(value.app, APP_IDS)) issues.push("BAD_APP");
  if (typeof value.appVersion !== "string" || !VERSION_PATTERN.test(value.appVersion)) issues.push("BAD_APP_VERSION");
  if (!isOneOf(value.platform, PLATFORMS)) issues.push("BAD_PLATFORM");
  if (typeof value.sdkVersion !== "string" || !VERSION_PATTERN.test(value.sdkVersion)) issues.push("BAD_SDK_VERSION");
  if (value.consentVersion !== TELEMETRY_CONSENT_VERSION) issues.push("BAD_CONSENT_VERSION");
  for (const key of ["skinId","dnaPresetId"] as const) {
    const field = value[key];
    if (field === undefined) continue;
    if (typeof field !== "string" || !ID_PATTERN.test(field)) issues.push("BAD_" + key.toUpperCase());
  }
  if (value.themeMode !== undefined && !isOneOf(value.themeMode, THEME_MODES)) issues.push("BAD_THEME_MODE");
  if (value.density !== undefined && !isOneOf(value.density, DENSITIES)) issues.push("BAD_DENSITY");
  if (value.durationMs !== undefined && !isNonNegativeSafeInt(value.durationMs)) issues.push("BAD_DURATION_MS");
  if (issues.length > 0) return { ok: false, issues };
  return { ok: true, payload: value as unknown as TelemetryPayload };
}
export function buildTelemetryPayload(config: TelemetryConfig, event: TelemetryEvent, now: Date = new Date(), eventId: string = randomUUID().replaceAll("-", "")): TelemetryPayload {
  const payload: TelemetryPayload = { schemaVersion: TELEMETRY_SCHEMA_VERSION, eventId, occurredAt: now.toISOString(), eventType: event.eventType, app: config.app, appVersion: config.appVersion, platform: config.platform ?? "web", sdkVersion: TELEMETRY_SDK_VERSION, consentVersion: TELEMETRY_CONSENT_VERSION };
  if (event.skinId !== undefined) payload.skinId = event.skinId;
  if (event.dnaPresetId !== undefined) payload.dnaPresetId = event.dnaPresetId;
  if (event.themeMode !== undefined) payload.themeMode = event.themeMode;
  if (event.density !== undefined) payload.density = event.density;
  if (event.durationMs !== undefined) payload.durationMs = event.durationMs;
  const checked = validateTelemetryPayload(payload);
  if (!checked.ok) throw new Error("Invalid telemetry payload: " + checked.issues.join(", "));
  return checked.payload;
}
export function createTelemetryController(config: TelemetryConfig): TelemetryController {
  let active = config.enabled === true && config.sandbox !== true;
  const sandbox = config.sandbox === true;
  return {
    get enabled() { return active; },
    sandbox,
    emit(event) {
      if (!active || sandbox) return false;
      const checked = validateTelemetryPayload(buildTelemetryPayload(config, event));
      if (!checked.ok) return false;
      config.sink(checked.payload);
      return true;
    },
    disable() { active = false; },
  };
}
export function createSandboxTelemetryController(config: Omit<TelemetryConfig, "sandbox">): TelemetryController {
  return createTelemetryController({ ...config, sandbox: true, sink: () => {} });
}
