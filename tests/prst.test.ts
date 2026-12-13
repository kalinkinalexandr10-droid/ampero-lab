import { describe, expect, it } from "vitest";

import {
  buildPatch,
  lzoCompress,
  lzoDecompress,
  readPrst,
  sections,
  writePrst,
} from "@/lib/preset/prst";

const bytes = (text: string) => [...text].map((char) => char.charCodeAt(0));
const file = (list: number[]) => btoa(JSON.stringify(list));

// Поток собран вручную: 8 литералов, повтор 6 байт на 8 назад, литерал «2», конец
const scenes = [25, ...bytes("Scene 1\0"), 0xbd, 0x00, ...bytes("2"), 0x11, 0, 0];

describe("файл .prst", () => {
  it("распаковывает литералы и повторы", () => {
    expect([...readPrst(file(scenes))]).toEqual(bytes("Scene 1\0Scene 2"));
  });

  it("разворачивает длинный повтор одного байта", () => {
    // 4 литерала 0xff, затем повтор длиной 2 + 31 + 7 на расстоянии 1
    const out = lzoDecompress(Uint8Array.from([21, 255, 255, 255, 255, 32, 7, 0, 0, 0x11, 0, 0]));
    expect(out).toEqual(new Uint8Array(44).fill(255));
  });

  it("отклоняет мусор и обрезанный поток", () => {
    expect(() => readPrst("не base64")).toThrow();
    expect(() => readPrst(file([999]))).toThrow();
    expect(() => readPrst(file(scenes.slice(0, -3)))).toThrow();
    // Повтор из того, чего ещё не было
    expect(() => lzoDecompress(Uint8Array.from([18, 1, 0xbd, 5, 0x11, 0, 0]))).toThrow();
  });

  it("делит патч на разделы", () => {
    const patch = Uint8Array.from([0, 0, 0, 0, 2, 0, 0, 0, 7, 1, 9, 0, 0, 0, 0, 0, 0, 0]);
    expect(sections(patch).map((s) => [s.id, s.start, [...s.data]])).toEqual([
      [0, 8, [7, 1]],
      [9, 18, []],
    ]);
    expect(() => sections(patch.subarray(0, 9))).toThrow();
  });

  it("записывает так, что читается обратно", () => {
    // Повторы разной длины и расстояния вперемешку с неповторяющимися байтами
    let seed = 1;
    const random = () => (seed = (seed * 48271) % 2147483647);
    for (const size of [1, 3, 4, 19, 20, 21, 40, 300, 5000, 16384]) {
      const data = Uint8Array.from({ length: size }, (_, i) =>
        (i >> 6) % 3 === 0 ? random() & 255 : (i >> 4) & 3,
      );
      expect(lzoDecompress(lzoCompress(data))).toEqual(data);
    }
    const zeros = new Uint8Array(7701);
    expect(lzoCompress(zeros).length).toBeLessThan(100);
    expect(readPrst(writePrst(zeros))).toEqual(zeros);
    expect(() => lzoCompress(new Uint8Array(20_000))).toThrow();
  });

  it("собирает патч из пустого: имя, блоки, ручки", () => {
    const part = (id: number, size: number) => [
      id,
      0,
      0,
      0,
      size & 255,
      size >> 8,
      0,
      0,
      ...new Array<number>(size).fill(0),
    ];
    const empty = Uint8Array.from(
      [
        [1, 101],
        [2, 6],
        [4, 72],
        [5, 6439],
        [6, 540],
        [7, 266],
      ].flatMap(([id, size]) => part(id, size)),
    );
    const built = buildPatch(empty, "Test", [
      { slot: 1, type: 3, code: 0x03000001, params: [65, 55], on: true },
    ]);
    const [name, , chain, values] = sections(built).map((section) => section.data);
    expect([...name.subarray(4, 9)]).toEqual(bytes("Test\0"));
    expect([chain[13], ...chain.subarray(28, 32)]).toEqual([3, 1, 0, 0, 3]);
    expect(new DataView(values.buffer, values.byteOffset).getFloat32(104, true)).toBe(55);
    expect(values[6001]).toBe(1);
    expect(() => buildPatch(empty, "Слишком", [])).toThrow();
    expect(() =>
      buildPatch(empty, "a", [{ slot: 12, type: 0, code: 0, params: [], on: true }]),
    ).toThrow();
  });
});
