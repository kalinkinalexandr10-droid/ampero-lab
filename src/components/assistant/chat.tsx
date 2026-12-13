"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

import {
  ANSWER_MAX,
  parseSuggestion,
  PRESET_BLOCK,
  QUESTION_MAX,
  type ChatMessage,
} from "@/lib/ai/schema";
import type { PresetData } from "@/lib/preset/schema";
import { findModel } from "@/lib/simulator/catalog";
import { useChat } from "@/store/chat";
import { usePresets } from "@/store/presets";

const EXAMPLES = ["clean", "noise", "pickups", "delay"] as const;
const ERRORS = ["rate", "budget", "not_configured", "unavailable", "bad_request"] as const;

/** Служебный блок с пресетом не показываем, даже пока он дописывается. */
const visible = (text: string) => text.replace(PRESET_BLOCK, "").split("```preset")[0].trim();

export function Chat() {
  const t = useTranslations("assistant");
  const locale = useLocale();
  const router = useRouter();
  const { messages, set } = useChat();
  const [draft, setDraft] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [error, setError] = useState<(typeof ERRORS)[number] | null>(null);
  const [configured, setConfigured] = useState(true);
  const abort = useRef<AbortController | null>(null);
  const busy = answer !== null;

  useEffect(() => {
    void useChat.persist.rehydrate();
    fetch("/api/chat")
      .then((response) => response.json())
      .then((data) => setConfigured(data.configured))
      .catch(() => setConfigured(false));
    return () => abort.current?.abort();
  }, []);

  async function send(text: string) {
    const question = text.trim().slice(0, QUESTION_MAX);
    if (!question || busy) return;
    const history: ChatMessage[] = [...messages, { role: "user", content: question }];
    set(history);
    setDraft("");
    setError(null);
    setAnswer("");
    const controller = new AbortController();
    abort.current = controller;
    let reply = "";
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, messages: history }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) {
        const code = (await response.json().catch(() => ({}))).error;
        setError(ERRORS.find((item) => item === code) ?? "unavailable");
        return;
      }
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        reply = (reply + value).slice(0, ANSWER_MAX);
        setAnswer(reply);
      }
    } catch {
      if (!controller.signal.aborted) setError("unavailable");
    } finally {
      // Остановленный ответ сохраняем как есть; после «Новый чат» не воскрешаем
      if (reply && abort.current === controller) {
        set([...history, { role: "assistant", content: reply }]);
      }
      setAnswer(null);
    }
  }

  function reset() {
    abort.current?.abort();
    abort.current = null;
    set([]);
    setAnswer(null);
    setError(null);
  }

  async function apply(preset: PresetData) {
    // Сначала читаем библиотеку, иначе новый пресет затрёт сохранённые
    await usePresets.persist.rehydrate();
    usePresets.getState().add(preset);
    router.push(`/${locale}/editor`);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void send(draft);
  }

  function keyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) submit(event);
  }

  const shown: ChatMessage[] = busy
    ? [...messages, { role: "assistant", content: answer }]
    : messages;

  return (
    <div className="mt-6 max-w-3xl">
      {!configured && (
        <p role="status" className="panel mb-4 border-accent p-4 text-sm">
          {t("errors.not_configured")}
        </p>
      )}

      <div className="panel">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2">
          <h2 className="label">{t("history")}</h2>
          <button type="button" className="key" onClick={reset} disabled={!shown.length}>
            {t("new")}
          </button>
        </div>
        <div className="dots min-h-64 p-4">
          <ol aria-label={t("history")} aria-busy={busy} className="space-y-4">
            {shown.map((message, i) => {
              const preset = message.role === "assistant" ? parseSuggestion(message.content) : null;
              return (
                <li
                  key={i}
                  className={`panel p-4 ${message.role === "user" ? "ml-8 bg-raised" : "mr-8"}`}
                >
                  <p className="label">{t(message.role)}</p>
                  <p className="mt-1 break-words whitespace-pre-wrap">
                    {message.role === "user" ? message.content : visible(message.content) || "…"}
                  </p>
                  {preset && !(busy && i === shown.length - 1) && (
                    <div className="mt-3 border-t border-border pt-3">
                      <p className="font-mono text-sm font-bold">{preset.name}</p>
                      <p className="label mt-1">
                        {preset.chain.map((block) => findModel(block.model).name).join(" → ")}
                      </p>
                      <button
                        type="button"
                        className="key key-primary mt-3"
                        onClick={() => void apply(preset)}
                      >
                        {t("apply")}
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          {!shown.length && (
            <ul className="grid gap-3 sm:grid-cols-2">
              {EXAMPLES.map((example) => (
                <li key={example} className="flex">
                  <button
                    type="button"
                    className="key min-h-16 w-full justify-start px-4 text-left"
                    disabled={!configured}
                    onClick={() => void send(t(`examples.${example}`))}
                  >
                    {t(`examples.${example}`)}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {error && (
          <p role="alert" className="border-t border-border px-4 py-3 text-sm text-accent">
            {t(`errors.${error}`)}
          </p>
        )}

        <form onSubmit={submit} className="border-t border-border p-4">
          <label className="label" htmlFor="question">
            {t("question")}
          </label>
          <textarea
            id="question"
            rows={3}
            maxLength={QUESTION_MAX}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={keyDown}
            className="mt-1 w-full rounded-md border border-border bg-bg px-3 py-2"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="label max-w-md">{t("privacy")}</p>
            {busy ? (
              <button type="button" className="key" onClick={() => abort.current?.abort()}>
                ■ {t("stop")}
              </button>
            ) : (
              <button
                type="submit"
                className="key key-primary"
                disabled={!draft.trim() || !configured}
              >
                {t("send")}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
