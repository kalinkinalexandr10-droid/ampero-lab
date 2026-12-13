import { describe, expect, it } from "vitest";

import { readPrst, sections, writePrst } from "@/lib/preset/prst";
import { presetToPrst, prstName, readTemplate } from "@/lib/preset/prst-export";
import { emptyPreset, toChain } from "@/lib/preset/schema";
import { createBlock, createState } from "@/lib/simulator/state";

// Пустой патч собираем сами: только те разделы и места, которые читает сборка
function blank() {
  const part = (id: number, size: number, fill: number) => [
    id,
    0,
    0,
    0,
    size & 255,
    size >> 8,
    0,
    0,
    ...new Array<number>(size).fill(fill),
  ];
  return Uint8Array.from([
    ...part(1, 101, 0),
    ...part(2, 6, 0xff),
    ...part(4, 72, 0xff),
    ...part(5, 6439, 0),
    ...part(6, 540, 0xff),
    ...part(7, 266, 0xff),
  ]);
}

describe("экспорт пресета в .prst", () => {
  it("принимает основой только пустой патч", () => {
    expect(readTemplate(writePrst(blank()))).toEqual(blank());
    expect(readTemplate("мусор")).toBe("bad");
    expect(readTemplate(writePrst(Uint8Array.from([1, 0, 0, 0, 1, 0, 0, 0, 5])))).toBe("bad");
    const used = blank();
    // Начало данных раздела 4 (8 + 101 + 8 + 6 + 8) и тип первого слота
    used[131 + 12] = 3;
    expect(readTemplate(writePrst(used))).toBe("used");
  });

  it("делает имя латиницей до 16 знаков", () => {
    expect(prstName("Чистый звук")).toBe("Chistyy zvuk");
    expect(prstName("  Solo «тёплое» и очень длинное")).toBe("Solo teploe i oc");
    expect(prstName("🎸")).toBe("AmperoLab");
  });

  it("раскладывает ручки, списки, переключатели и Sync по своим ячейкам", () => {
    const chain = toChain(
      createState({
        0: createBlock("voxy-110", { mic: "Rib 121", position: "Cone", lowCut: 100 }),
        7: createBlock("bbd-delay", { sync: true, timeDiv: "1/8D", mix: 33 }, false),
      }),
    );
    const patch = readPrst(presetToPrst({ ...emptyPreset("Тест"), level: 70, chain }, blank()));
    const values = sections(patch).find((s) => s.id === 5)!.data;
    const view = new DataView(values.buffer, values.byteOffset);
    const block = (slot: number, size: number) =>
      Array.from({ length: size }, (_, i) => view.getFloat32(100 * slot + 4 * i, true));
    expect(block(0, 5)).toEqual([2, 3, 50, 100, 20001]);
    expect(block(7, 8).map(Math.round)).toEqual([33, 8, 20, 62, 100, 50, 1, 0]);
    expect([values[6000], values[6007]]).toEqual([1, 0]);
    // Пятая сцена заполнена так же, как первая
    expect(view.getFloat32(4800 + 700, true)).toBe(33);
    expect(values[6048]).toBe(1);
    // Линия B поставлена следом за A
    const part = (id: number) => sections(patch).find((s) => s.id === id)!.data;
    expect([...part(2)]).toEqual([255, 255, 255, 0, 0, 0]);
    expect([...part(6).subarray(0, 8)]).toEqual([0, 0, 5, 0, 2, 0, 0, 0]);
    expect([...part(6).subarray(456, 458)]).toEqual([6, 255]);
    // Незаполненный служебный блок заменён: сначала нули, дальше числа 600
    const extra = part(7);
    expect([...extra.subarray(170, 218)]).toEqual(new Array(48).fill(0));
    expect(new DataView(extra.buffer, extra.byteOffset).getFloat32(262, true)).toBe(600);
    expect(extra[2]).toBe(255);
    expect(view.getUint16(6060 + 8, true)).toBe(70);
  });
});
