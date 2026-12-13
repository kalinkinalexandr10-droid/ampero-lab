import { z } from "zod";

import { BLOCK_TYPES, MODELS, type Param } from "@/lib/simulator/catalog";
import { createBlock, createState, SLOT_COUNT, type SimState } from "@/lib/simulator/state";

export const SCHEMA_VERSION = 1;
export const NAME_MAX = 40;
export const TAG_MAX = 20;
export const TAGS_MAX = 8;
export const NOTES_MAX = 1000;
/** Файл или ссылка больше этого точно не наш пресет. */
const TEXT_MAX = 100_000;

function fits(param: Param, value: unknown): boolean {
  if (param.kind === "toggle") return typeof value === "boolean";
  if (param.kind === "select") return param.options.includes(value as string);
  return typeof value === "number" && value >= param.min && value <= param.max;
}

/** Ручки, которых на приборе нет: раньше каталог был упрощён, и они могли сохраниться в пресете. */
const RETIRED = new Map([
  ["tweed-lux", ["bass", "middle", "treble"]],
  ["black-deluxe", ["middle"]],
  ["voxy-30", ["bass", "middle", "treble"]],
]);

/** Пресет, сохранённый со старым каталогом, приводим к нынешнему. Чужой мусор не трогаем. */
function upgrade(raw: unknown): unknown {
  const block = raw as { model?: unknown; values?: unknown } | null;
  if (typeof block?.model !== "string" || !block.values || typeof block.values !== "object") {
    return raw;
  }
  const values = { ...block.values } as Record<string, unknown>;
  for (const id of RETIRED.get(block.model) ?? []) delete values[id];
  if (block.model === "voxy-30" && "output" in values) {
    values.master = values.output;
    delete values.output;
  }
  if (block.model === "bbd-delay" && "time" in values) {
    values.timeDiv = values.time;
    values.sync = true;
    delete values.time;
  }
  return { ...block, values };
}

const currentBlock = z
  .strictObject({
    slot: z
      .int()
      .min(0)
      .max(SLOT_COUNT - 1),
    type: z.enum(BLOCK_TYPES),
    model: z.string(),
    on: z.boolean(),
    values: z.record(z.string(), z.union([z.number(), z.boolean(), z.string()])),
  })
  .refine((block) => {
    const model = MODELS.find((item) => item.id === block.model);
    if (model?.type !== block.type) return false;
    return Object.entries(block.values).every(([id, value]) => {
      const param = model.params.find((item) => item.id === id);
      return !!param && fits(param, value);
    });
  });

const blockSchema = z.preprocess(upgrade, currentBlock);

export const presetSchema = z.strictObject({
  schema: z.literal(SCHEMA_VERSION),
  name: z.string().max(NAME_MAX),
  author: z.string().max(NAME_MAX),
  tags: z.array(z.string().min(1).max(TAG_MAX)).max(TAGS_MAX),
  level: z.int().min(0).max(100),
  notes: z.string().max(NOTES_MAX),
  chain: z
    .array(blockSchema)
    .max(SLOT_COUNT)
    .refine((chain) => new Set(chain.map((block) => block.slot)).size === chain.length),
});

export type PresetData = z.infer<typeof presetSchema>;

export const emptyPreset = (name: string): PresetData => ({
  schema: SCHEMA_VERSION,
  name,
  author: "",
  tags: [],
  level: 50,
  notes: "",
  chain: [],
});

export const parseTags = (text: string): string[] =>
  [...new Set(text.split(",").map((tag) => tag.trim().slice(0, TAG_MAX)))]
    .filter(Boolean)
    .slice(0, TAGS_MAX);

export function toSim(chain: PresetData["chain"]): SimState {
  return createState(
    Object.fromEntries(chain.map((b) => [b.slot, createBlock(b.model, b.values, b.on)])),
  );
}

export function toChain(sim: SimState): PresetData["chain"] {
  return sim.slots.flatMap((block, slot) => {
    if (!block) return [];
    const { type } = MODELS.find((model) => model.id === block.model)!;
    return [{ slot, type, model: block.model, on: block.on, values: block.values }];
  });
}

/** Чужой текст (файл, ссылка) превращается в пресет только после проверки схемой. */
export function parsePreset(text: string): PresetData | null {
  if (text.length > TEXT_MAX) return null;
  try {
    return presetSchema.safeParse(JSON.parse(text)).data ?? null;
  } catch {
    return null;
  }
}

export function encodeShare(data: PresetData): string {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

export function decodeShare(code: string): PresetData | null {
  if (code.length > TEXT_MAX) return null;
  try {
    const binary = atob(code.replaceAll("-", "+").replaceAll("_", "/"));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return parsePreset(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}
