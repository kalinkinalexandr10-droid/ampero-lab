import { describe, expect, it } from "vitest";

import { createHistory, record } from "@/lib/preset/history";
import {
  decodeShare,
  emptyPreset,
  encodeShare,
  parsePreset,
  parseTags,
  toChain,
  toSim,
  type PresetData,
} from "@/lib/preset/schema";
import { createBlock, createState } from "@/lib/simulator/state";

const preset: PresetData = {
  ...emptyPreset("Соло «тёплое»"),
  tags: ["worship"],
  chain: toChain(createState({ 2: createBlock("governor", { gain: 70 }, false) })),
};

const block = preset.chain[0];
const parse = (data: object) => parsePreset(JSON.stringify(data));

describe("пресет", () => {
  it("переживает экспорт, ссылку и симулятор без потерь", () => {
    expect(parse(preset)).toEqual(preset);
    expect(decodeShare(encodeShare(preset))).toEqual(preset);
    expect(toChain(toSim(preset.chain))).toEqual(preset.chain);
  });

  it("не принимает чужие и испорченные данные", () => {
    expect(parsePreset("не json")).toBeNull();
    expect(decodeShare("%%%")).toBeNull();
    expect(parse({ ...preset, extra: 1 })).toBeNull();
    expect(parse({ ...preset, schema: 2 })).toBeNull();
    expect(parse({ ...preset, chain: [{ ...block, model: "нет такой" }] })).toBeNull();
    expect(parse({ ...preset, chain: [{ ...block, type: "AMP" }] })).toBeNull();
    expect(parse({ ...preset, chain: [{ ...block, values: { gain: 500 } }] })).toBeNull();
    expect(parse({ ...preset, chain: [{ ...block, values: { nope: 1 } }] })).toBeNull();
    expect(parse({ ...preset, chain: [block, block] })).toBeNull();
  });

  it("открывает пресеты, сохранённые со старым каталогом", () => {
    const old = (type: string, model: string, values: object) =>
      parse({ ...preset, chain: [{ slot: 0, type, model, on: true, values }] })?.chain[0].values;
    expect(old("AMP", "voxy-30", { volume: 40, bass: 60, output: 70 })).toEqual({
      volume: 40,
      master: 70,
    });
    expect(old("AMP", "black-deluxe", { middle: 10, treble: 55 })).toEqual({ treble: 55 });
    expect(old("DLY", "bbd-delay", { mix: 30, time: "1/8D" })).toEqual({
      mix: 30,
      timeDiv: "1/8D",
      sync: true,
    });
    expect(old("AMP", "black-twin", { nope: 1 })).toBeUndefined();
  });

  it("разбирает теги", () => {
    expect(parseTags(" соло, worship,, соло ")).toEqual(["соло", "worship"]);
  });
});

describe("отмена", () => {
  const start = record(
    createHistory(createState({ 0: createBlock("governor") })),
    { type: "select", slot: 0 },
    0,
  );
  const gain = (value: number) => ({ type: "param", param: "gain", value }) as const;
  const value = (history: typeof start) => history.present.slots[0]?.values.gain;

  it("выбор слота в историю не идёт", () => {
    expect(start.past).toHaveLength(0);
  });

  it("повороты ручки подряд отменяются разом и возвращаются", () => {
    const turned = record(record(start, gain(60), 1000), gain(70), 1100);
    expect(turned.past).toHaveLength(1);
    const undone = record(turned, { type: "undo" }, 1200);
    expect(value(undone)).toBe(50);
    expect(value(record(undone, { type: "redo" }, 1300))).toBe(70);
  });

  it("после паузы это новое действие, а после отмены повтор сбрасывается", () => {
    const turned = record(record(start, gain(60), 1000), gain(70), 5000);
    expect(turned.past).toHaveLength(2);
    const changed = record(record(turned, { type: "undo" }, 5100), gain(10), 9000);
    expect(changed.future).toHaveLength(0);
    expect(value(changed)).toBe(10);
  });
});
