import { useRef, useState } from "react";
import { Alert, Button, Input, Panel } from "@moonwitness/ui";
import {
  requestManuscriptAssist,
  requestWorldResearch,
} from "./EmpireAiClient.js";
import { useEmpireStore } from "./EmpireStoreContext.js";

export interface EmpireAiAssistPanelProps {
  mode: "research" | "compose";
  worldName: string;
  contextEntries?: { title: string; category: string; body: string }[];
  draftTitle?: string;
  draftBody?: string;
  onInsertText?: (text: string) => void;
}

export function EmpireAiAssistPanel({
  mode,
  worldName,
  contextEntries = [],
  draftTitle = "",
  draftBody = "",
  onInsertText,
}: EmpireAiAssistPanelProps) {
  const { locale, t } = useEmpireStore();
  const [prompt, setPrompt] = useState("");
  const [composeAction, setComposeAction] = useState<"outline" | "polish" | "translate">(
    "outline",
  );
  const [loading, setLoading] = useState(false);
  const [resultText, setResultText] = useState<string | null>(null);
  const [modelUsed, setModelUsed] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  async function handleRun() {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(null);

    const res =
      mode === "research"
        ? await requestWorldResearch(
            {
              worldName,
              prompt:
                prompt.trim() ||
                `Summarize key insights and cross-connections in ${worldName}.`,
              contextEntries,
              locale,
            },
            controller.signal,
          )
        : await requestManuscriptAssist(
            {
              mode: composeAction,
              worldName,
              title: draftTitle || prompt.trim(),
              draft: draftBody || prompt.trim(),
              locale,
            },
            controller.signal,
          );

    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setResultText(res.data.text);
    setModelUsed(res.data.model);
  }

  function handleCancel() {
    abortRef.current?.abort();
    setLoading(false);
  }

  return (
    <Panel
      title={mode === "research" ? t("ai.researchTitle") : t("ai.composeTitle")}
      description={`${worldName} · ${t("ai.modelBadge")}`}
      className="empire-ai-panel"
      data-testid={`empire-ai-panel-${mode}`}
    >
      {mode === "compose" && (
        <div className="empire-ai-mode-strip" role="group" aria-label="Editorial mode">
          {(["outline", "polish", "translate"] as const).map((opt) => (
            <Button
              key={opt}
              size="xs"
              variant={composeAction === opt ? "default" : "outline"}
              onClick={() => setComposeAction(opt)}
            >
              {opt === "outline"
                ? "Outline"
                : opt === "polish"
                  ? "Polish Clarity"
                  : locale === "id"
                    ? "Terjemahkan ke ID"
                    : "Translate to EN"}
            </Button>
          ))}
        </div>
      )}

      <div className="empire-ai-input-row">
        <Input
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder={t("ai.promptPlaceholder")}
          aria-label={t("ai.panelTitle")}
          data-testid="empire-ai-prompt-input"
        />
        {loading ? (
          <Button size="sm" variant="destructive" onClick={handleCancel}>
            {t("ai.cancel")}
          </Button>
        ) : (
          <Button
            size="sm"
            onClick={() => void handleRun()}
            data-testid="empire-ai-run-btn"
          >
            {t("ai.run")}
          </Button>
        )}
      </div>

      {loading && (
        <p className="empire-muted-note" role="status">
          {t("ai.running")}
        </p>
      )}

      {error && (
        <Alert variant="warning" title="AI Co-Pilot Notice">
          {error}
        </Alert>
      )}

      {resultText && (
        <div className="empire-ai-output" data-testid="empire-ai-output">
          <div className="empire-ai-output-text">{resultText}</div>
          <div className="empire-ai-output-actions">
            <span className="empire-meta-line">{modelUsed ?? "gemini-4-hydrogen"}</span>
            <div className="empire-inline-actions">
              {onInsertText && (
                <Button
                  size="xs"
                  variant="secondary"
                  onClick={() => onInsertText(resultText)}
                >
                  {t("ai.insert")}
                </Button>
              )}
              <Button
                size="xs"
                variant="ghost"
                onClick={() => {
                  setResultText(null);
                  setError(null);
                }}
              >
                {t("ai.clear")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </Panel>
  );
}
