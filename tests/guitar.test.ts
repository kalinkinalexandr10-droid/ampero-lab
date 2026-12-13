import { describe, expect, it } from "vitest";

import {
  CHORDS,
  PHRASES,
  renderChord,
  renderPhrase,
  strum,
  toneCutoff,
  volumeGain,
} from "@/audio/guitar";
import { DEFAULT_CHOICE, GUITARS, resolveGuitar, type GuitarChoice } from "@/lib/guitar/catalog";

const RATE = 22050;
const setup = (patch: Partial<GuitarChoice> = {}) => resolveGuitar({ ...DEFAULT_CHOICE, ...patch });
const sound = (patch: Partial<GuitarChoice>) => renderChord(RATE, "E", setup(patch));
const peak = (data: Float32Array) => data.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
/** Уровень одной частоты в первых полсекунды. */
function level(data: Float32Array, freq: number) {
  let re = 0;
  let im = 0;
  for (let i = 0; i < RATE / 2; i++) {
    const angle = (2 * Math.PI * freq * i) / RATE;
    re += data[i] * Math.cos(angle);
    im += data[i] * Math.sin(angle);
  }
  return Math.hypot(re, im);
}

describe("гитара", () => {
  it("у каждой модели заводские датчики есть для всех позиций переключателя", () => {
    for (const guitar of GUITARS) {
      guitar.positions.forEach((_, position) => {
        const result = setup({ model: guitar.id, position });
        expect(result.active.every((item) => item.pickup)).toBe(true);
      });
    }
  });

  it("чужие значения заменяет заводскими", () => {
    const result = setup({ model: "нет такой", pickups: { neck: "мусор" }, position: 9 });
    expect(result.guitar.id).toBe(GUITARS[0].id);
    expect(result.position).toBe(0);
    expect(result.pickups.neck?.id).toBe(GUITARS[0].stock.neck);
  });

  it("принимает любой датчик в любое гнездо и отсекает только хамбакер", () => {
    const mixed = setup({ pickups: { bridge: "emg-81", neck: "fender-69" } });
    expect(mixed.pickups.neck?.kind).toBe("single");
    expect(mixed.pickups.bridge?.id).toBe("emg-81");
    const prs = setup({ model: "custom-24", position: 3, pickups: { neck: "fender-69" } });
    expect(prs.active.map((item) => item.split)).toEqual([true, false]);
  });

  it("бридж звучит тоньше нека даже с одинаковыми датчиками", () => {
    // Верхние гармоники аккорда E к нижним
    const thin = (data: Float32Array) =>
      [1318, 1647, 2472].reduce((sum, f) => sum + level(data, f), 0) /
      [82.4, 123.5, 164.8].reduce((sum, f) => sum + level(data, f), 0);
    const bridge = sound({ model: "les-paul", position: 0 });
    const neck = sound({ model: "les-paul", position: 2 });
    expect(thin(bridge)).toBeGreaterThan(thin(neck) * 2);
  });

  it("позиции и датчики меняют звук", () => {
    const base = sound({});
    expect(sound({ position: 1 })).not.toEqual(base);
    expect(sound({ pickups: { bridge: "emg-81" } })).not.toEqual(base);
  });

  it("ручки гитары не меняют запись, их применяет движок на ходу", () => {
    expect(sound({ volume: 20, tone: 0 })).toEqual(sound({}));
    expect(volumeGain(100)).toBe(1);
    expect(volumeGain(50)).toBe(0.25);
    expect(toneCutoff(100, 48000)).toBe(24000);
    expect(toneCutoff(0, 48000)).toBe(600);
    expect(toneCutoff(50, 48000)).toBeLessThan(3000);
  });

  it("фразы не перегружают вход и не щёлкают на стыке", () => {
    for (const kind of PHRASES) {
      const data = renderPhrase(RATE, kind, setup({ pickups: { bridge: "sd-distortion" } }));
      expect(peak(data)).toBeGreaterThan(0.1);
      expect(peak(data)).toBeLessThan(1);
      expect(Math.abs(data[data.length - 1])).toBeLessThan(0.001);
    }
  });

  it("удар вверх берёт струны в обратном порядке", () => {
    expect(strum(CHORDS.D, 0, true).map((note) => note.string)).toEqual([5, 4, 3, 2]);
  });
});
