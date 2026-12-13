import { z } from "zod";

import { routing } from "@/i18n/routing";
import { NAME_MAX, presetSchema, SCHEMA_VERSION, type PresetData } from "@/lib/preset/schema";
import { MODELS, type Param, type ParamValue } from "@/lib/simulator/catalog";
import { SLOT_COUNT } from "@/lib/simulator/state";

export const QUESTION_MAX = 1000;
export const ANSWER_MAX = 8000;
export const MESSAGES_MAX = 30;

const message = z.discriminatedUnion("role", [
  z.strictObject({ role: z.literal("user"), content: z.string().trim().min(1).max(QUESTION_MAX) }),
  z.strictObject({ role: z.literal("assistant"), content: z.string().max(ANSWER_MAX) }),
]);

/** Всё, что может прислать браузер. Роли system здесь нет: правила задаёт только сервер. */
export const chatRequestSchema = z.strictObject({
  locale: z.enum(routing.locales),
  messages: z
    .array(message)
    .min(1)
    .max(MESSAGES_MAX)
    .refine((list) => list.at(-1)?.role === "user"),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;
export type ChatMessage = ChatRequest["messages"][number];

const suggestionSchema = z.object({
  name: z.string().min(1),
  chain: z
    .array(
      z.object({
        model: z.string(),
        on: z.boolean().optional(),
        values: z.record(z.string(), z.unknown()).optional(),
      }),
    )
    .min(1)
    .max(SLOT_COUNT),
});

/** Значение из ответа модели: подходящее оставляем, число вне диапазона прижимаем к краю. */
function value(param: Param, raw: unknown): ParamValue | undefined {
  if (param.kind === "toggle") return typeof raw === "boolean" ? raw : undefined;
  if (param.kind === "select") {
    return param.options.includes(raw as string) ? (raw as string) : undefined;
  }
  if (typeof raw !== "number" || !Number.isFinite(raw)) return undefined;
  return Math.min(param.max, Math.max(param.min, raw));
}

/** Блок ```preset в ответе ассистента. */
export const PRESET_BLOCK = /```preset\s*\n([\s\S]*?)```/;

/** Предложенную цепочку превращает в пресет. Незнакомая модель или кривой JSON — ничего. */
export function parseSuggestion(answer: string): PresetData | null {
  const json = PRESET_BLOCK.exec(answer)?.[1];
  if (!json) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return null;
  }
  const suggestion = suggestionSchema.safeParse(raw).data;
  if (!suggestion) return null;
  const chain = [];
  for (const [slot, block] of suggestion.chain.entries()) {
    const model = MODELS.find((item) => item.id === block.model);
    if (!model) return null;
    const values = Object.fromEntries(
      model.params.flatMap((param) => {
        const result = value(param, block.values?.[param.id]);
        return result === undefined ? [] : [[param.id, result]];
      }),
    );
    chain.push({ slot, type: model.type, model: model.id, on: block.on ?? true, values });
  }
  return (
    presetSchema.safeParse({
      schema: SCHEMA_VERSION,
      name: suggestion.name.slice(0, NAME_MAX),
      author: "",
      tags: ["AI"],
      level: 50,
      notes: "",
      chain,
    }).data ?? null
  );
}
