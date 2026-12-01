export interface AiResearchRequest {
  worldName: string;
  prompt: string;
  contextEntries: { title: string; category: string; body: string }[];
  locale: "en" | "id";
}

export interface AiComposeRequest {
  mode: "outline" | "polish" | "translate";
  worldName: string;
  title: string;
  draft: string;
  locale: "en" | "id";
}

export interface AiTriageRequest {
  targetTitle: string;
  sourceType: string;
  worldName: string;
  reason: string;
  locale: "en" | "id";
}

export interface AiTriageResult {
  riskLevel: "low" | "medium" | "high";
  recommendedAction: "approve" | "review" | "remove";
  summary: string;
  charterCitation: string;
  model: string;
}

export interface AiTextResult {
  text: string;
  model: string;
}

async function postAiEndpoint<TResponse>(
  endpoint: string,
  payload: unknown,
  signal?: AbortSignal,
): Promise<{ ok: true; data: TResponse } | { ok: false; error: string }> {
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal,
    });
    const body = (await res.json().catch(() => ({}))) as {
      error?: string;
    } & TResponse;
    if (!res.ok) {
      return {
        ok: false,
        error:
          body.error ||
          `AI request failed (${res.status}). Check server configuration and try again.`,
      };
    }
    return { ok: true, data: body };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return { ok: false, error: "Request cancelled." };
    }
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Network error while contacting Empire AI proxy.",
    };
  }
}

export function requestWorldResearch(
  payload: AiResearchRequest,
  signal?: AbortSignal,
) {
  return postAiEndpoint<AiTextResult>("/api/ai/research", payload, signal);
}

export function requestManuscriptAssist(
  payload: AiComposeRequest,
  signal?: AbortSignal,
) {
  return postAiEndpoint<AiTextResult>("/api/ai/compose", payload, signal);
}

export function requestModerationTriage(
  payload: AiTriageRequest,
  signal?: AbortSignal,
) {
  return postAiEndpoint<AiTriageResult>("/api/ai/triage", payload, signal);
}
