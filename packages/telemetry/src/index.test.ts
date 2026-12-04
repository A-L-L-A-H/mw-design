import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { buildTelemetryPayload, createSandboxTelemetryController, createTelemetryController, TELEMETRY_FIELDS, validateTelemetryPayload } from "./index.js";
const REPO = new URL("../../../", import.meta.url);
const schema = JSON.parse(readFileSync(new URL("schemas/telemetry/v1.json", REPO), "utf8"));
const page = readFileSync(new URL("mw-docs/apps/docs/src/content/docs/privacy.mdx", REPO), "utf8");
const event = { eventType: "skin.selected", skinId: "moonwitness-riot", themeMode: "dark", durationMs: 1200 };
const config = { app: "ui-catalog", appVersion: "7.1.1", sink: () => {} };
describe("UG-028 opt-in telemetry", () => {
 test("default off; explicit opt-in only; disable works", () => {
  const seen = []; const c = { ...config, sink: (p) => seen.push(p) };
  const off = createTelemetryController(c);
  expect(off.enabled).toBe(false); expect(off.emit(event)).toBe(false); expect(seen).toEqual([]);
  const on = createTelemetryController({ ...c, enabled: true });
  expect(on.enabled).toBe(true); expect(on.emit(event)).toBe(true); expect(seen).toHaveLength(1);
  on.disable(); expect(on.emit(event)).toBe(false); expect(seen).toHaveLength(1);
 });
 test("payload validates against v1 schema contract", () => {
  const payload = buildTelemetryPayload(config, event, new Date("2026-12-04T03:00:00.000Z"), "0123456789abcdef");
  expect(validateTelemetryPayload(payload).ok).toBe(true);
  expect(payload.schemaVersion).toBe(1); expect(payload.eventId).toBe("0123456789abcdef");
  expect(Object.keys(payload).every((k) => k in schema.properties)).toBe(true);
  expect(schema.additionalProperties).toBe(false);
  expect(schema.required.every((k) => k in payload)).toBe(true);
 });
 test("no raw PII fields or value shapes accepted", () => {
  const payload = buildTelemetryPayload(config, event);
  const serialized = JSON.stringify(payload).toLowerCase();
  for (const forbidden of ["@", "http", "/", "name", "email", "user", "address"]) expect(serialized.includes(forbidden)).toBe(false);
  for (const key of ["email","userId","name","ip","address","freeText","url","notes"]) expect(validateTelemetryPayload({ ...payload, [key]: "x" }).ok).toBe(false);
 });
 test("sandbox emits no network request and no sink call", () => {
  const originalFetch = globalThis.fetch; let networkCalls = 0;
  globalThis.fetch = (() => { networkCalls += 1; return Promise.reject(new Error("network forbidden")); }) as typeof fetch;
  try {
   let sinkCalls = 0; const sink = () => { sinkCalls += 1; };
   const sandbox = createSandboxTelemetryController({ ...config, sink });
   expect(sandbox.enabled).toBe(false); expect(sandbox.emit(event)).toBe(false);
   const forced = createTelemetryController({ ...config, enabled: true, sandbox: true, sink });
   expect(forced.emit(event)).toBe(false);
   expect(sinkCalls).toBe(0); expect(networkCalls).toBe(0);
  } finally { globalThis.fetch = originalFetch; }
 });
 test("privacy page lists every v1 field", () => {
  for (const field of TELEMETRY_FIELDS) expect(page, "missing " + field).toContain("`" + field + "`");
 });
});
