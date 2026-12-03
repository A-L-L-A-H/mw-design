/**
 * Contract tests for the Empire AI proxy.
 *
 * These exercise the request pipeline that runs before any Gemini call
 * (routing, method, body parsing, configuration) so a refactor of the handler
 * cannot silently turn a 400 into a 500 or make /api/ai/* answer GET.
 * No network access and no API key are required.
 */
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import test from "node:test";

import { handleEmpireAiRoute } from "./empireAiHandler";

type CapturedResponse = {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
};

function captureResponse(): {
  response: {
    statusCode: number;
    setHeader: (name: string, value: string) => void;
    end: (chunk?: string) => void;
  };
  captured: CapturedResponse;
} {
  const captured: CapturedResponse = { statusCode: 0, headers: {}, body: "" };
  const response = {
    statusCode: 0,
    setHeader(name: string, value: string) {
      captured.headers[name.toLowerCase()] = value;
    },
    end(chunk?: string) {
      captured.statusCode = this.statusCode;
      captured.body = chunk ?? "";
    },
  };
  return { response, captured };
}

function request(
  method: string,
  payload?: string,
): Readable & { method: string } {
  const stream = Readable.from(payload === undefined ? [] : [Buffer.from(payload)]);
  return Object.assign(stream, { method });
}

async function call(
  pathname: string,
  method = "POST",
  payload?: string,
): Promise<{ handled: boolean; captured: CapturedResponse }> {
  const { response, captured } = captureResponse();
  const handled = await handleEmpireAiRoute(
    request(method, payload) as never,
    response as never,
    pathname,
  );
  return { handled, captured };
}

test("ignores requests outside the /api/ai namespace", async () => {
  const { handled, captured } = await call("/health");
  assert.equal(handled, false);
  assert.equal(captured.statusCode, 0);
});

test("rejects non-POST methods with 405", async () => {
  const { handled, captured } = await call("/api/ai/research", "GET");
  assert.equal(handled, true);
  assert.equal(captured.statusCode, 405);
  assert.match(captured.body, /Method not allowed/);
});

test("rejects a malformed JSON body with 400", async () => {
  const { captured } = await call("/api/ai/research", "POST", "{not json");
  assert.equal(captured.statusCode, 400);
  assert.match(captured.body, /Invalid JSON payload/);
});

test("rejects a JSON array body with 400", async () => {
  const { captured } = await call("/api/ai/research", "POST", "[]");
  assert.equal(captured.statusCode, 400);
  assert.match(captured.body, /must be a JSON object/);
});

test("rejects an oversized body with 400 and no upstream call", async () => {
  const { captured } = await call(
    "/api/ai/research",
    "POST",
    JSON.stringify({ prompt: "x".repeat(40_000) }),
  );
  assert.equal(captured.statusCode, 400);
  assert.match(captured.body, /maximum allowed size/);
});

test("answers 503 when GEMINI_API_KEY is absent", async () => {
  const previous = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const { captured } = await call(
      "/api/ai/research",
      "POST",
      JSON.stringify({ prompt: "moonwitness" }),
    );
    assert.equal(captured.statusCode, 503);
    assert.match(captured.body, /GEMINI_API_KEY/);
  } finally {
    if (previous !== undefined) process.env.GEMINI_API_KEY = previous;
  }
});

test("validates prompt length before touching the client", async () => {
  const previous = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "test-key-not-used";
  try {
    const { captured } = await call(
      "/api/ai/research",
      "POST",
      JSON.stringify({ prompt: "hi" }),
    );
    assert.equal(captured.statusCode, 400);
    assert.match(captured.body, /at least 3 characters/);
  } finally {
    if (previous === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previous;
  }
});

test("every JSON response is marked no-store", async () => {
  const { captured } = await call("/api/ai/research", "GET");
  assert.equal(captured.headers["cache-control"], "no-store");
  assert.match(captured.headers["content-type"] ?? "", /application\/json/);
});
