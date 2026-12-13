// Звук гитары: струна (Карплус–Стронг) и то, что «слышат» из неё звукосниматели.
import type { Setup, Slot } from "@/lib/guitar/catalog";

import { filter, pluck } from "./dsp";

/** Открытые струны от шестой к первой, Гц. */
export const STRINGS = [82.41, 110, 146.83, 196, 246.94, 329.63];

/** Лады по струнам от шестой; null — струна не играет. */
export type Shape = (number | null)[];

export const CHORDS: Record<string, Shape> = {
  E: [0, 2, 2, 1, 0, 0],
  Em: [0, 2, 2, 0, 0, 0],
  A: [null, 0, 2, 2, 2, 0],
  Am: [null, 0, 2, 2, 1, 0],
  C: [null, 3, 2, 0, 1, 0],
  D: [null, null, 0, 2, 3, 2],
  Dm: [null, null, 0, 2, 3, 1],
  G: [3, 2, 0, 0, 0, 3],
};

export interface Note {
  string: number;
  fret: number;
  /** Когда взята, секунды. */
  at: number;
}

export function strum(shape: Shape, at = 0, up = false): Note[] {
  const strings = shape.flatMap((fret, string) => (fret === null ? [] : [{ string, fret }]));
  if (up) strings.reverse();
  // Струны берутся не одновременно
  return strings.map((note, i) => ({ ...note, at: at + i * 0.012 }));
}

export const PHRASES = ["chord", "riff", "notes"] as const;
export type Phrase = (typeof PHRASES)[number];

const BEAT = 0.6;
const power = (string: number, fret: number, beat: number) =>
  strum(
    Array.from({ length: 6 }, (_, i) => (i === string ? fret : i === string + 1 ? fret + 2 : null)),
    beat * BEAT,
  );

const scores: Record<Phrase, Note[]> = {
  chord: [...strum(CHORDS.E, 0), ...strum(CHORDS.A, 2 * BEAT)],
  riff: [
    ...power(0, 0, 0),
    ...power(0, 0, 0.5),
    ...power(0, 3, 1),
    ...power(1, 0, 2),
    ...power(0, 3, 3),
  ],
  notes: [
    [5, 0, 0],
    [5, 3, 0.5],
    [5, 5, 1],
    [5, 7, 1.5],
    [4, 15, 2],
    [5, 7, 3],
  ].map(([string, fret, beat]) => ({ string, fret, at: beat * BEAT })),
};

/** Положение звукоснимателя: доля длины открытой струны от бриджа. */
const PLACE: Record<Slot, number> = { neck: 0.25, middle: 0.155, bridge: 0.065 };
/** Половина расстояния между катушками хамбакера в тех же долях. */
const COIL = 0.013;

/** Где катушки включённого звукоснимателя. При отсечке остаётся та, что ближе к середине. */
function coils(slot: Slot, wide: boolean, split: boolean) {
  const place = PLACE[slot];
  if (!wide) return [place];
  if (split) return [slot === "bridge" ? place + COIL : place - COIL];
  return [place - COIL, place + COIL];
}

// Ручки гитары крутят живые узлы движка, а не пересчитывают запись: иначе фраза начинается заново
export const volumeGain = (volume: number) => (volume / 100) ** 2;
/** Срез фильтра тона, Гц; на максимуме фильтр открыт до предела. */
export const toneCutoff = (tone: number, rate: number) =>
  tone >= 100 ? rate / 2 : 600 * 20 ** (tone / 100);

/**
 * Сигнал на выходе гитары. Каждая катушка видит струну с гребенчатым фильтром:
 * чем ближе к бриджу, тем тоньше звук. Дальше резонанс и отдача звукоснимателя.
 */
export function renderGuitar(rate: number, notes: Note[], setup: Setup, seconds: number) {
  const length = Math.round(rate * seconds);
  const strings = notes.map((note, i) => {
    const freq = STRINGS[note.string] * 2 ** (note.fret / 12);
    return {
      start: Math.round(note.at * rate),
      period: rate / freq,
      // На зажатом ладу струна короче, и тот же датчик оказывается относительно дальше
      stretch: 2 ** (note.fret / 12),
      data: pluck(rate, freq, 2.4, note.string * 7 + note.fret + i + 1),
    };
  });

  const out = new Float32Array(length);
  for (const { slot, pickup, split } of setup.active) {
    const signal = new Float32Array(length);
    const places = coils(slot, pickup.kind === "humbucker", split);
    for (const { start, period, stretch, data } of strings) {
      for (const place of places) {
        const delay = Math.max(1, Math.round(period * place * stretch));
        for (let i = 0; i < data.length && start + i < length; i++) {
          signal[start + i] += (data[i] - (i >= delay ? data[i - delay] : 0)) / places.length;
        }
      }
    }
    filter(signal, rate, "lowpass", pickup.resonance, pickup.q);
    // Одна катушка из двух отдаёт меньше
    const level = (pickup.output * (split ? 0.7 : 1)) / setup.active.length;
    for (let i = 0; i < length; i++) out[i] += signal[i] * level;
  }

  // Постоянный множитель, а не подгонка по пику: разница отдачи датчиков должна быть слышна
  const gain = 0.14;
  // Конец плавно уходит в ноль, чтобы повтор не щёлкал
  const fade = Math.round(rate * 0.02);
  for (let i = 0; i < length; i++) out[i] *= gain * Math.min(1, (length - i) / fade);
  return out;
}

export const renderPhrase = (rate: number, kind: Phrase, setup: Setup) =>
  renderGuitar(rate, scores[kind], setup, BEAT * 4);

export const renderChord = (rate: number, chord: string, setup: Setup, up = false) =>
  renderGuitar(rate, strum(CHORDS[chord], 0, up), setup, 2.4);
