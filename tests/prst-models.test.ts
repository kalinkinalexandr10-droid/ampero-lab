import { describe, expect, it } from "vitest";

import { PRST_MODELS, PRST_TYPES } from "@/lib/preset/prst-models";
import { MODELS } from "@/lib/simulator/catalog";

describe("коды моделей .prst", () => {
  it("есть код для каждой модели каталога, и они не повторяются", () => {
    expect(Object.keys(PRST_MODELS).sort()).toEqual(MODELS.map((model) => model.id).sort());
    const keys = MODELS.map((model) => `${PRST_TYPES[model.type]}:${PRST_MODELS[model.id].code}`);
    expect(new Set(keys).size).toBe(MODELS.length);
  });

  it("ручки, их порядок и заводские значения в каталоге те же, что в файле", () => {
    for (const model of MODELS) {
      // Деления Sync в файле лежат в тех же ячейках, что Time и Rate: кодировка пока не снята
      const shown = model.params.filter((p) => !p.id.endsWith("Div"));
      const catalog = shown.map((p) => {
        if (p.kind === "toggle") return [p.id, Number(p.default)];
        if (p.kind === "select") return [p.id, p.options.indexOf(p.default)];
        return [p.id, p.default];
      });
      expect(catalog, model.id).toEqual(PRST_MODELS[model.id].params);
    }
  });
});
