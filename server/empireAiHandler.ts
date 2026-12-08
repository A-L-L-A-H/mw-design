import type { IncomingMessage, ServerResponse } from "node:http";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import Redis from "ioredis";

/**
 * Model id is deployment configuration, never a hardcoded product constant
 * (ARCH-01). GEMINI_MODEL selects the runtime model; the fallback is the
 * current stable production model and is overridable per deployment.
 */
const DEFAULT_MODEL_NAME = "gemini-2.5-flash";
const MAX_BODY_BYTES = 32_768;

/**
 * Rate limit for the AI proxy (SEC-05). A Redis-backed sliding window counter
 * keyed by client address keeps a single caller from burning the shared Gemini quota.
 * Falls back to in-memory Map if Redis is unavailable.
 */
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = (() => {
  const raw = process.env.AI_RATE_LIMIT_PER_MINUTE?.trim();
  const parsed = raw ? Number(raw) : 20;
  if (!Number.isFinite(parsed) || parsed < 1) return 20;
  return Math.min(parsed, 1000);
})();
const REDIS_URL = process.env.REDIS_URL?.trim();
const REDIS_KEY_PREFIX = "rate-limit:";

let redisClient: Redis | null = null;
let redisAvailable = false;

// In-memory fallback for when Redis is unavailable
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

/**
 * Initialize Redis client for rate limiting
 */
function initRedisClient(): void {
  if (!REDIS_URL) {
    console.warn("[AI Proxy] REDIS_URL not set, using in-memory rate limiting (does not scale across instances)");
    return;
  }

  try {
    redisClient = new Redis(REDIS_URL, {
      maxRetriesPerRequest: 3,
      retryStrategy: (times) => {
        if (times > 3) return null; // Stop retrying
        return Math.min(times * 200, 2000);
      },
      lazyConnect: true,
    });

    redisClient.on("error", (err) => {
      console.warn("[AI Proxy] Redis connection error, falling back to in-memory:", err.message);
      redisAvailable = false;
    });

    redisClient.on("connect", () => {
      console.info("[AI Proxy] Redis connected for rate limiting");
      redisAvailable = true;
    });

    redisClient.connect().catch((err) => {
      console.warn("[AI Proxy] Failed to connect to Redis, using in-memory fallback:", err.message);
      redisAvailable = false;
    });
  } catch (err) {
    console.warn("[AI Proxy] Failed to initialize Redis client:", err instanceof Error ? err.message : String(err));
    redisAvailable = false;
  }
}

// Initialize Redis on module load
initRedisClient();

function getClientKey(req: IncomingMessage): string {
  const trustedProxy = process.env.TRUSTED_PROXY?.trim();
  const forwarded = req.headers?.["x-forwarded-for"];
  const socketAddress = req.socket?.remoteAddress || "unknown";

  // Only trust x-forwarded-for when TRUSTED_PROXY is explicitly configured
  // and the socket remote address matches one of the trusted proxy IPs
  // This prevents IP spoofing attacks when behind untrusted proxies
  if (trustedProxy && forwarded) {
    const trustedIps = trustedProxy.split(",").map((ip) => ip.trim()).filter(Boolean);
    if (trustedIps.length > 0 && trustedIps.includes(socketAddress)) {
      const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
      // Take the rightmost untrusted hop (first in the list that is not a trusted proxy)
      const ips = raw?.split(",").map((ip) => ip.trim()).filter(Boolean) || [];
      let clientIp = "unknown";
      for (const ip of ips) {
        if (!trustedIps.includes(ip)) {
          clientIp = ip;
          break;
        }
      }
      // If all hops are trusted, fall back to the first one
      if (clientIp === "unknown" && ips.length > 0) {
        clientIp = ips[0];
      }
      return clientIp.slice(0, 64);
    }
  }

  // Fallback to socket remote address when no trusted proxy or header missing
  return socketAddress.slice(0, 64);
}

async function checkRateLimitRedis(key: string): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  if (!redisClient || !redisAvailable) {
    return checkRateLimitMemory(key);
  }

  const redisKey = `${REDIS_KEY_PREFIX}${key}`;
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  try {
    // Use Redis pipeline for atomic operations
    const pipeline = redisClient.pipeline();
    
    // Remove expired entries
    pipeline.zremrangebyscore(redisKey, 0, windowStart);

    // Count current requests in window
    pipeline.zcard(redisKey);

    const results = await pipeline.exec();
    if (!results) {
      throw new Error("Redis pipeline returned null");
    }

    const count = results[1]?.[1] as number ?? 0;

    if (count >= RATE_LIMIT_MAX_REQUESTS) {
      // Get the oldest entry to calculate retry-after
      const oldest = await redisClient.zrange(redisKey, 0, 0, "WITHSCORES");
      const oldestTimestamp = oldest.length > 1 ? parseInt(oldest[1], 10) : now;
      const retryAfter = Math.max(1, Math.ceil((oldestTimestamp + RATE_LIMIT_WINDOW_MS - now) / 1000));
      return { allowed: false, retryAfterSeconds: retryAfter };
    }

    // Add current request and set TTL atomically
    const addPipeline = redisClient.pipeline();
    addPipeline.zadd(redisKey, now, `${now}-${Math.random()}`);
    addPipeline.expire(redisKey, Math.ceil(RATE_LIMIT_WINDOW_MS / 1000) + 10);
    await addPipeline.exec();
    
    return { allowed: true, retryAfterSeconds: 0 };
  } catch (err) {
    console.warn("[AI Proxy] Redis rate limit check failed, falling back to memory:", err instanceof Error ? err.message : String(err));
    redisAvailable = false;
    return checkRateLimitMemory(key);
  }
}

function checkRateLimitMemory(key: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const bucket = rateLimitBuckets.get(key);

  if (!bucket || now >= bucket.resetAt) {
    rateLimitBuckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    pruneRateLimitBuckets(now);
    return { allowed: true, retryAfterSeconds: 0 };
  }

  bucket.count += 1;
  if (bucket.count > RATE_LIMIT_MAX_REQUESTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

async function checkRateLimit(req: IncomingMessage): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const key = getClientKey(req);
  return checkRateLimitRedis(key);
}

function pruneRateLimitBuckets(now: number): void {
  if (rateLimitBuckets.size < 500) return;
  for (const [key, bucket] of rateLimitBuckets) {
    if (now >= bucket.resetAt) rateLimitBuckets.delete(key);
  }
}

/**
 * Model id is deployment configuration, never a hardcoded product constant
 * (ARCH-01). GEMINI_MODEL selects the runtime model; the fallback is the
 * current stable production model and is overridable per deployment.
 */
function getModelName(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL_NAME;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;

    req.on("data", (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new Error("Request payload exceeds maximum allowed size."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        const parsed = raw ? JSON.parse(raw) : {};
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          reject(new Error("Request body must be a JSON object."));
          return;
        }
        resolve(parsed as Record<string, unknown>);
      } catch {
        reject(new Error("Invalid JSON payload."));
      }
    });
    req.on("error", (err) => reject(err));
  });
}

/**
 * Allowed world identifiers (SEC-05). The proxy only ever forwards a world
 * name from this list, so a caller cannot use the endpoint as an arbitrary
 * prompt relay with a fabricated context.
 */
const ALLOWED_WORLD_NAMES = new Set([
  "Empire of Light",
  "Human-Pen",
  "Empire",
  "Arsy",
  "Sidra",
  "Rocksoul DX",
  "Crayon",
  "Sin Can",
  "Mythos",
  "Angel With Shotgun",
  "Moon Witness",
  "A-L-L-A-H.COM",
]);

const ALLOWED_SOURCE_TYPES = new Set([
  "post",
  "comment",
  "profile",
  "message",
  "thread",
  "submission",
  "report",
]);

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

/**
 * Resolve a caller-supplied world name against the allowlist (SEC-05).
 * Unknown names fall back to the endpoint default instead of being forwarded.
 */
function resolveWorldName(value: unknown, fallback: string): string {
  const candidate = sanitizeString(value, 80);
  if (!candidate) return fallback;
  for (const allowed of ALLOWED_WORLD_NAMES) {
    if (allowed.toLowerCase() === candidate.toLowerCase()) return allowed;
  }
  return fallback;
}

function resolveSourceType(value: unknown): string {
  const candidate = sanitizeString(value, 40).toLowerCase();
  return ALLOWED_SOURCE_TYPES.has(candidate) ? candidate : "post";
}

/**
 * Strip stack traces and internal details from upstream error text (SEC-13).
 * Only the first line of the message survives, and only when it looks like a
 * human-readable summary rather than a file path or stack frame.
 */
function sanitizeErrorMessage(message: string): string {
  // Process ALL lines, not just the first line, to prevent information leakage
  // from multi-line error messages where sensitive data might appear on subsequent lines
  const lines = message.split(/\r?\n/);
  const cleanedLines = lines.map((line) => {
    return line
      .replace(/\s+at\s+[^\s].*$/, "")
      .replace(/[A-Za-z]:\\[^\s"']+/g, "")
      .replace(/\/(?:[\w.-]+\/){2,}[\w.-]+/g, "")
      .trim();
  });

  // Join cleaned lines and apply length limit
  const cleaned = cleanedLines.filter(Boolean).join(" | ");
  if (!cleaned || cleaned.length > 500) {
    return "Upstream AI request failed.";
  }
  if (/^\s*at\s/i.test(cleaned)) {
    return "Upstream AI request failed.";
  }
  return cleaned;
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : "Upstream AI request failed.";
  const msg = sanitizeErrorMessage(raw);
  if (/API_KEY_INVALID|PERMISSION_DENIED|403/i.test(msg)) {
    return {
      status: 502,
      message:
        "Gemini API credentials were rejected. Verify GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(msg)) {
    return {
      status: 429,
      message:
        "AI rate limit reached. Please wait a moment or verify quota in Settings > Secrets.",
    };
  }
  if (/DEADLINE_EXCEEDED|TIMEOUT|ETIMEDOUT/i.test(msg)) {
    return {
      status: 504,
      message: "The AI request timed out. Please retry.",
    };
  }
  if (/UNAVAILABLE|INTERNAL|500|503/i.test(msg)) {
    return {
      status: 502,
      message: "The AI provider is temporarily unavailable. Please retry shortly.",
    };
  }
  return {
    status: 502,
    message: msg,
  };
}

// Check if request origin is allowed (same-origin or explicitly configured CORS_ALLOWED_ORIGINS)
function isOriginAllowed(req: IncomingMessage): boolean {
  const origin = req.headers?.origin;
  if (!origin) return true; // No origin header = not a browser cross-origin request

  const allowedOrigins = process.env.CORS_ALLOWED_ORIGINS?.trim();
  if (allowedOrigins) {
    const allowedList = allowedOrigins.split(",").map((o) => o.trim()).filter(Boolean);
    if (allowedList.includes(origin)) return true;
  }

  // Same-origin check: compare origin host with request host
  const host = req.headers?.host;
  if (!host) return false;

  try {
    const originUrl = new URL(origin);
    // Allow if origin host matches request host (same-origin)
    if (originUrl.host === host) return true;
  } catch {
    return false;
  }

  return false;
}

// Check optional AI_PROXY_TOKEN bearer auth
function checkProxyAuth(req: IncomingMessage): boolean {
  const expectedToken = process.env.AI_PROXY_TOKEN?.trim();
  if (!expectedToken) return true; // No token configured = auth disabled

  const authHeader = req.headers?.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return false;

  const providedToken = authHeader.slice(7).trim();
  // Constant-time comparison to prevent timing attacks
  if (providedToken.length !== expectedToken.length) return false;
  let result = 0;
  for (let i = 0; i < providedToken.length; i++) {
    result |= providedToken.charCodeAt(i) ^ expectedToken.charCodeAt(i);
  }
  return result === 0;
}

export async function handleEmpireAiRoute(
  req: IncomingMessage,
  res: ServerResponse,
  pathname: string,
): Promise<boolean> {
  if (!pathname.startsWith("/api/ai/")) {
    return false;
  }

  // Header-less callers (contract tests, HTTP/1.1 GET) still reach the method and
  // body guards; only a declared non-JSON type is rejected here.
  const contentType = req.headers?.["content-type"];
  if (contentType && !contentType.includes("application/json")) {
    sendJson(res, 415, { error: "Content-Type must be application/json" });
    return true;
  }

  // Same-origin / CORS check
  if (!isOriginAllowed(req)) {
    sendJson(res, 403, { error: "Cross-origin request not allowed" });
    return true;
  }

  // Optional bearer token auth
  if (!checkProxyAuth(req)) {
    sendJson(res, 401, { error: "Invalid or missing AI proxy token" });
    return true;
  }

  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Method not allowed. Use POST." });
    return true;
  }

  const rateCheck = await checkRateLimit(req);
  if (!rateCheck.allowed) {
    res.setHeader("Retry-After", String(rateCheck.retryAfterSeconds));
    sendJson(res, 429, {
      error: "Rate limit exceeded. Please wait a moment before sending another AI request.",
    });
    return true;
  }

  let body: Record<string, unknown>;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    sendJson(res, 400, {
      error: err instanceof Error ? err.message : "Invalid request body.",
    });
    return true;
  }

  const ai = getGeminiClient();
  if (!ai) {
    sendJson(res, 503, {
      error:
        "Server GEMINI_API_KEY is not configured. Configure it in Settings > Secrets to enable live AI assistance.",
    });
    return true;
  }

  const locale = body.locale === "id" ? "id" : "en";
  const langInstruction =
    locale === "id"
      ? "Respond in clear, natural Bahasa Indonesia."
      : "Respond in crisp, clear English.";

  try {
    if (pathname === "/api/ai/research") {
      const worldName = resolveWorldName(body.worldName, "Empire of Light");
      const prompt = sanitizeString(body.prompt, 1200);
      if (prompt.length < 3) {
        sendJson(res, 400, { error: "Please enter a research question (at least 3 characters)." });
        return true;
      }

      const rawEntries = Array.isArray(body.contextEntries) ? body.contextEntries.slice(0, 6) : [];
      const contextBlock = rawEntries
        .map((entry, idx) => {
          const item = entry as Record<string, unknown>;
          return `${idx + 1}. [${sanitizeString(item.category, 40)}] ${sanitizeString(item.title, 120)} — ${sanitizeString(item.body, 320)}`;
        })
        .join("\n");

      const response = await ai.models.generateContent({
        model: getModelName(),
        contents: `World: ${worldName}\n\nExisting Archive Context:\n${contextBlock || "No entries provided."}\n\nUser Research Prompt:\n${prompt}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `You are the research synthesizer for A-L-L-A-H.COM — Empire of Light (${worldName}). Ground your synthesis in the provided archive context, highlight connections clearly, and keep the answer under 220 words with clean prose and bullet points. ${langInstruction}`,
        },
      });

      sendJson(res, 200, {
        text: (response.text ?? "").trim(),
        model: getModelName(),
      });
      return true;
    }

    if (pathname === "/api/ai/compose") {
      const mode =
        body.mode === "polish" || body.mode === "translate" ? body.mode : "outline";
      const worldName = resolveWorldName(body.worldName, "Human-Pen");
      const title = sanitizeString(body.title, 160);
      const draft = sanitizeString(body.draft, 4000);

      if (title.length < 2 && draft.length < 5) {
        sendJson(res, 400, {
          error: "Provide a title or draft text before running AI editorial assistance.",
        });
        return true;
      }

      const modeDirective =
        mode === "outline"
          ? "Create a clean 3-section Markdown outline with a concise thesis and opening paragraph."
          : mode === "polish"
            ? "Improve clarity, flow, and structure while preserving the author's original meaning and tone. Return clean Markdown."
            : locale === "id"
              ? "Translate and naturally adapt the draft into Bahasa Indonesia while keeping technical accuracy."
              : "Translate and naturally adapt the draft into clear English while keeping technical accuracy.";

      const response = await ai.models.generateContent({
        model: getModelName(),
        contents: `World: ${worldName}\nTitle: ${title || "(Untitled)"}\n\nDraft:\n${draft || "(Empty draft)"}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `You are an editorial co-writer for ${worldName} in Empire of Light. ${modeDirective} Keep output under 260 words and avoid HTML tags. ${langInstruction}`,
        },
      });

      sendJson(res, 200, {
        text: (response.text ?? "").trim(),
        model: getModelName(),
      });
      return true;
    }

    if (pathname === "/api/ai/triage") {
      const targetTitle = sanitizeString(body.targetTitle, 200);
      const sourceType = resolveSourceType(body.sourceType);
      const worldName = resolveWorldName(body.worldName, "Empire");
      const reason = sanitizeString(body.reason, 800);

      if (!targetTitle || !reason) {
        sendJson(res, 400, {
          error: "Target title and report reason are required for moderation triage.",
        });
        return true;
      }

      const response = await ai.models.generateContent({
        model: getModelName(),
        contents: `Source Type: ${sourceType}\nWorld: ${worldName}\nReported Title: ${targetTitle}\nReport Reason: ${reason}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `You are a moderation triage analyst for the Empire of Light Protection Charter. Assess the report objectively for human administrators. Never execute removal yourself—only recommend approve, review, or remove with a brief charter citation. ${langInstruction}`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskLevel: {
                type: Type.STRING,
                description: "One of: low, medium, high",
              },
              recommendedAction: {
                type: Type.STRING,
                description: "One of: approve, review, remove",
              },
              summary: {
                type: Type.STRING,
                description: "Concise 1-2 sentence triage summary for the human moderator.",
              },
              charterCitation: {
                type: Type.STRING,
                description: "Relevant Empire Protection Charter principle.",
              },
            },
          },
        },
      });

      let parsed: Record<string, unknown> = {};
      try {
        parsed = JSON.parse((response.text ?? "{}").trim()) as Record<string, unknown>;
      } catch {
        parsed = {};
      }

      const riskLevel =
        parsed.riskLevel === "high" || parsed.riskLevel === "medium"
          ? parsed.riskLevel
          : "low";
      const recommendedAction =
        parsed.recommendedAction === "remove" || parsed.recommendedAction === "approve"
          ? parsed.recommendedAction
          : "review";

      sendJson(res, 200, {
        riskLevel,
        recommendedAction,
        summary: sanitizeString(parsed.summary, 400) || "Requires standard moderator inspection.",
        charterCitation:
          sanitizeString(parsed.charterCitation, 160) || "Protection Charter §1 · Civic Clarity",
        model: getModelName(),
      });
      return true;
    }

    sendJson(res, 404, { error: "Unknown AI endpoint." });
    return true;
  } catch (err) {
    const mapped = mapGeminiError(err);
    sendJson(res, mapped.status, { error: mapped.message });
    return true;
  }
}