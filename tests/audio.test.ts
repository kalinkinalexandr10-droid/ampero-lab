import { describe, expect, it } from "vitest";

import { cabImpulse, driveCurve, noteSeconds, reverbImpulse } from "@/audio/dsp";
import { AMPS, CABS } from "@/audio/voicings";
import { MODELS } from "@/lib/simulator/catalog";

const RATE = 48000;
const peak = (data: Float32Array) => data.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
const energy = (data: Float32Array) => data.reduce((sum, v) => sum + v * v, 0);

/** Уровень частоты в импульсе (дискретное преобразование Фурье в одной точке). */
function magnitude(data: Float32Array, freq: number) {
  let re = 0;
  let im = 0;
  data.forEach((value, i) => {
    const angle = (2 * Math.PI * freq * i) / RATE;
    re += value * Math.cos(angle);
    im += value * Math.sin(angle);
  });
  return Math.hypot(re, im);
}

describe("звук", () => {
  it("кривая насыщения проходит через ноль и не выходит за ±1", () => {
    const curve = driveCurve(3, 0.15);
    expect(curve[1024]).toBeCloseTo(0);
    expect(peak(curve)).toBeCloseTo(1);
    expect(curve.every((v, i) => i === 0 || v >= curve[i - 1])).toBe(true);
  });

  it("кабинет режет самый низ и самый верх", () => {
    const impulse = cabImpulse(RATE, CABS["black-112"]);
    const middle = magnitude(impulse, 1000);
    expect(magnitude(impulse, 30)).toBeLessThan(middle / 4);
    expect(magnitude(impulse, 12000)).toBeLessThan(middle / 4);
  });

  it("микрофон меняет звук кабинета", () => {
    const bright = cabImpulse(RATE, CABS["voxy-110"], "Con 414");
    const dark = cabImpulse(RATE, CABS["voxy-110"], "Rib 121");
    const ratio = (data: Float32Array) => magnitude(data, 5000) / magnitude(data, 500);
    expect(ratio(bright)).toBeGreaterThan(ratio(dark));
    const edge = cabImpulse(RATE, CABS["voxy-110"], "Con 414", "Edge");
    expect(ratio(bright)).toBeGreaterThan(ratio(edge));
  });

  it("реверберация затухает", () => {
    const tail = reverbImpulse(RATE, 1);
    expect(tail).toHaveLength(RATE);
    expect(energy(tail.slice(0, RATE / 4))).toBeGreaterThan(energy(tail.slice(-RATE / 4)) * 100);
  });

  it("считает длительности по темпу", () => {
    expect(noteSeconds("1/4")).toBe(0.5);
    expect(noteSeconds("1/8D")).toBe(0.375);
    expect(noteSeconds("1/1")).toBe(2);
    expect(noteSeconds("1/4T")).toBeCloseTo(1 / 3);
  });

  it("у каждого усилителя и кабинета из каталога есть характер", () => {
    for (const model of MODELS) {
      if (model.type === "AMP") expect(AMPS).toHaveProperty(model.id);
      if (model.type === "CAB") expect(CABS).toHaveProperty(model.id);
    }
  });
});
