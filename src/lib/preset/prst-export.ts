// Пресет сайта → файл .prst. Основой служит пустой патч из редактора пользователя:
// чужих файлов в проекте нет. Расположение полей — docs/preset-format.md.

import { findModel } from "@/lib/simulator/catalog";

import { buildPatch, PRST_NAME_MAX, readPrst, sections, writePrst } from "./prst";
import { PRST_MODELS, PRST_TYPES } from "./prst-models";
import type { PresetData } from "./schema";

/** Распакованный пустой патч или причина, по которой файл не годится. */
export function readTemplate(text: string): Uint8Array | "bad" | "used" {
  try {
    const patch = readPrst(text);
    const size = new Map(sections(patch).map((s) => [s.id, s.data.length]));
    const expected = [
      [1, 101],
      [2, 6],
      [4, 72],
      [5, 6439],
      [6, 540],
      [7, 266],
    ];
    if (expected.some(([id, length]) => size.get(id) !== length)) return "bad";
    const chain = sections(patch).find((s) => s.id === 4)!.data;
    // Байты 12–23 — типы блоков по слотам, ff значит «пусто»
    return chain.subarray(12, 24).every((type) => type === 0xff) ? patch : "used";
  } catch {
    return "bad";
  }
}

const LATIN: Record<string, string> = Object.fromEntries(
  "а:a б:b в:v г:g д:d е:e ё:e ж:zh з:z и:i й:y к:k л:l м:m н:n о:o п:p р:r с:s т:t у:u ф:f х:h ц:ts ч:ch ш:sh щ:sch ъ: ы:y ь: э:e ю:yu я:ya"
    .split(" ")
    .map((pair) => pair.split(":")),
);

/** Процессор понимает только латиницу и не длиннее 16 знаков. */
export function prstName(name: string): string {
  const latin = [...name]
    .map((char) => {
      const found = LATIN[char.toLowerCase()];
      if (found === undefined) return char;
      return char === char.toLowerCase() ? found : found.charAt(0).toUpperCase() + found.slice(1);
    })
    .join("")
    .replace(/[^ -~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return latin.slice(0, PRST_NAME_MAX).trim() || "AmperoLab";
}

/** Ручки, в ячейке которых при включённом Sync лежит номер деления. */
const DIVIDED: Record<string, string> = { timeMs: "timeDiv", rate: "rateDiv" };

export function presetToPrst(preset: PresetData, template: Uint8Array): string {
  const blocks = preset.chain.map((block) => {
    const { params } = findModel(block.model);
    const value = (id: string) => {
      const param = params.find((item) => item.id === id)!;
      const raw = block.values[id] ?? param.default;
      return param.kind === "select" ? param.options.indexOf(raw as string) : Number(raw);
    };
    const sync = block.values.sync === true;
    return {
      slot: block.slot,
      type: PRST_TYPES[block.type],
      code: PRST_MODELS[block.model].code,
      params: PRST_MODELS[block.model].params.map(([id]) =>
        value(sync && DIVIDED[id] ? DIVIDED[id] : id),
      ),
      on: block.on,
    };
  });
  return writePrst(buildPatch(template, prstName(preset.name), blocks, preset.level));
}
