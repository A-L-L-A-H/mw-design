import type { IncomingMessage, ServerResponse } from "node:http";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const DEFAULT_MODEL_NAME = "gemini-4-hydrogen";
const MAX_BODY_BYTES = 32_768;

/**
 * Model id comes from the deployment (GEMINI_MODEL) so a model rename or a
 * preview rollout does not require a code change and redeploy.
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

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : "Upstream AI request failed.";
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
  return {
    status: 502,
    message: msg,
  };
}

export async function handleEmpireAiRoute(
  req: IncomingMessage,
  res: ServerResponse,
  pathname: string,
): Promise<boolean> {
  if (!pathname.startsWith("/api/ai/")) {
    return false;
  }

  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Method not allowed. Use POST." });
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
      const worldName = sanitizeString(body.worldName, 80) || "Empire of Light";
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
      const worldName = sanitizeString(body.worldName, 80) || "Human-Pen";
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
      const sourceType = sanitizeString(body.sourceType, 40) || "post";
      const worldName = sanitizeString(body.worldName, 80) || "Empire";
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

      const parsed = JSON.parse((response.text ?? "{}").trim()) as Record<string, unknown>;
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
