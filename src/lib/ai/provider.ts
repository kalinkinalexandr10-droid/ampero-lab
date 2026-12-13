// Groq и Gemini понимают один формат запроса (совместимый с OpenAI), поэтому клиент один.
import type { PromptMessage } from "./prompt";

const PROVIDERS = {
  groq: { url: "https://api.groq.com/openai/v1", model: "openai/gpt-oss-120b" },
  gemini: {
    url: "https://generativelanguage.googleapis.com/v1beta/openai",
    model: "gemini-3.5-flash-lite",
  },
};

export interface Provider {
  name: keyof typeof PROVIDERS;
  url: string;
  model: string;
  key: string;
}

type Env = Record<string, string | undefined>;

/** Основной и запасной провайдеры из переменных окружения; без ключа провайдера нет. */
export function providers(env: Env): Provider[] {
  return ["LLM", "LLM_FALLBACK"].flatMap((prefix) => {
    const key = env[`${prefix}_API_KEY`];
    const name = env[`${prefix}_PROVIDER`] || (prefix === "LLM" ? "groq" : "gemini");
    if (!key || (name !== "groq" && name !== "gemini")) return [];
    const preset = PROVIDERS[name];
    return [
      {
        name,
        key,
        url: env[`${prefix}_BASE_URL`] || preset.url,
        model: env[`${prefix}_MODEL`] || preset.model,
      },
    ];
  });
}

/** Из потока событий провайдера оставляет только текст ответа. */
export function textStream(body: ReadableStream<Uint8Array>): ReadableStream<Uint8Array> {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  return body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        buffer += decoder.decode(chunk, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop()!;
        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          try {
            // Рассуждения модели (reasoning) пользователю не показываем
            const text: unknown = JSON.parse(line.slice(5)).choices?.[0]?.delta?.content;
            if (typeof text === "string" && text) controller.enqueue(encoder.encode(text));
          } catch {
            // «[DONE]» и служебные строки
          }
        }
      },
    }),
  );
}

/** Сколько ждём начала ответа. Само чтение потока не ограничиваем. */
const START_TIMEOUT = 20_000;

export interface Reply {
  provider: Provider["name"];
  stream: ReadableStream<Uint8Array>;
}

/** Спрашивает провайдеров по очереди; null — не ответил никто. */
export async function ask(
  list: Provider[],
  messages: PromptMessage[],
  signal?: AbortSignal,
  request: typeof fetch = fetch,
  timeout = START_TIMEOUT,
): Promise<Reply | null> {
  for (const provider of list) {
    // Зависший сервис не должен держать пользователя и мешать запасному
    const stall = new AbortController();
    const timer = setTimeout(() => stall.abort(), timeout);
    try {
      const response = await request(`${provider.url}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${provider.key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: provider.model,
          messages,
          stream: true,
          max_tokens: 1500,
          temperature: 0.4,
          reasoning_effort: "low",
        }),
        signal: signal ? AbortSignal.any([signal, stall.signal]) : stall.signal,
      });
      if (response.ok && response.body) {
        return { provider: provider.name, stream: textStream(response.body) };
      }
      // Только код ответа: тело может повторять текст пользователя
      console.warn(
        JSON.stringify({ event: "llm_error", provider: provider.name, status: response.status }),
      );
    } catch {
      if (signal?.aborted) return null;
      const event = stall.signal.aborted ? "llm_timeout" : "llm_unreachable";
      console.warn(JSON.stringify({ event, provider: provider.name }));
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}
