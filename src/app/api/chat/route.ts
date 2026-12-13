import { createLimiter } from "@/lib/ai/limits";
import { buildMessages } from "@/lib/ai/prompt";
import { ask, providers } from "@/lib/ai/provider";
import { chatRequestSchema } from "@/lib/ai/schema";

/** Тело больше этого не может быть обычной перепиской. */
const BODY_MAX = 100_000;

const take = createLimiter();

const fail = (error: string, status: number, headers?: HeadersInit) =>
  Response.json({ error }, { status, headers });

/** Настроен ли ассистент: ключ есть только на сервере. */
export function GET() {
  return Response.json(
    { configured: providers(process.env).length > 0 },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  // Чужие сайты не должны тратить наш лимит из браузеров своих посетителей
  if (request.headers.get("sec-fetch-site") === "cross-site") return fail("forbidden", 403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return fail("bad_request", 400);
  }
  const list = providers(process.env);
  if (!list.length) return fail("not_configured", 503);

  const text = await request.text();
  let body: unknown;
  try {
    body = text.length > BODY_MAX ? null : JSON.parse(text);
  } catch {
    body = null;
  }
  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) return fail("bad_request", 400);

  // Адрес нужен только для счётчика в памяти, никуда не пишется.
  // На Vercel заголовок x-real-ip ставит сам хостинг.
  const user =
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "local";
  const verdict = take(user);
  if (!verdict.ok) {
    return fail(verdict.reason, 429, { "Retry-After": String(verdict.retryAfter) });
  }

  const reply = await ask(list, buildMessages(parsed.data), request.signal);
  if (!reply) return fail("unavailable", 502);
  console.log(JSON.stringify({ event: "chat", provider: reply.provider }));
  return new Response(reply.stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
