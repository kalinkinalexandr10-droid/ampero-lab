// Чистая математика звука: без Web Audio и React, чтобы проверять тестами.

export const dbToGain = (db: number) => 10 ** (db / 20);

/** Ручка 0–100: на 50 усиление 1, на 0 тишина, на 100 около +12 дБ. */
export const knobGain = (value: number) => (value / 50) ** 2;

/** Длительности нот в секундах при заданном темпе. */
export function noteSeconds(division: string, bpm = 120): number {
  const beat = 60 / bpm;
  const [, part, mark] = /^1\/(\d+)([DT]?)$/.exec(division) ?? [];
  if (!part) return beat;
  return ((beat * 4) / Number(part)) * (mark === "D" ? 1.5 : mark === "T" ? 2 / 3 : 1);
}

/**
 * Кривая насыщения для WaveShaper. bias делает клиппинг несимметричным, как у лампы;
 * в нуле всегда ноль, значения не выходят за ±1.
 */
export function driveCurve(hardness: number, bias = 0, size = 2049): Float32Array<ArrayBuffer> {
  const shape = (x: number) => Math.tanh(hardness * (x + bias)) - Math.tanh(hardness * bias);
  const peak = Math.max(Math.abs(shape(1)), Math.abs(shape(-1)));
  return Float32Array.from({ length: size }, (_, i) => shape((i / (size - 1)) * 2 - 1) / peak);
}

type FilterKind = "lowpass" | "highpass" | "peak";

/** Биквадратный фильтр по формулам RBJ Audio EQ Cookbook, применяется на месте. */
export function filter(
  data: Float32Array,
  rate: number,
  kind: FilterKind,
  freq: number,
  q = 0.7,
  db = 0,
) {
  const w = (2 * Math.PI * freq) / rate;
  const cos = Math.cos(w);
  const alpha = Math.sin(w) / (2 * q);
  const a = 10 ** (db / 40);
  let b0, b1, b2, a0, a1, a2;
  if (kind === "peak") {
    [b0, b1, b2] = [1 + alpha * a, -2 * cos, 1 - alpha * a];
    [a0, a1, a2] = [1 + alpha / a, -2 * cos, 1 - alpha / a];
  } else {
    const side = kind === "lowpass" ? 1 - cos : 1 + cos;
    [b0, b1, b2] = [side / 2, kind === "lowpass" ? side : -side, side / 2];
    [a0, a1, a2] = [1 + alpha, -2 * cos, 1 - alpha];
  }
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < data.length; i++) {
    const x = data[i];
    const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    [x2, x1, y2, y1] = [x1, x, y1, y];
    data[i] = y;
  }
}

/** Приводит импульс к единичной энергии, чтобы модели не различались по громкости в разы. */
function normalize(data: Float32Array<ArrayBuffer>) {
  const energy = Math.sqrt(data.reduce((sum, value) => sum + value * value, 0));
  if (energy > 0) for (let i = 0; i < data.length; i++) data[i] /= energy;
  return data;
}

export interface CabVoicing {
  /** Нижняя и верхняя границы динамика, Гц. */
  low: number;
  high: number;
  /** Корпусной резонанс и «присутствие»: частота и подъём в дБ. */
  body: [number, number];
  presence: [number, number];
}

/** Микрофон меняет верх: сдвиг присутствия в дБ и множитель верхней границы. */
export const MICS: Record<string, { presence: number; high: number }> = {
  "Dyn 57": { presence: 3, high: 1 },
  "Dyn 421": { presence: 1, high: 1.1 },
  "Rib 121": { presence: -3, high: 0.8 },
  "Rib 160": { presence: -2, high: 0.85 },
  "Con 87": { presence: 0, high: 1.25 },
  "Con 414": { presence: 2, high: 1.3 },
  "Mix 1": { presence: 2, high: 1.05 },
  "Mix 2": { presence: 0, high: 0.9 },
  "Mix 3": { presence: 1, high: 1.1 },
  "Mix 4": { presence: -1, high: 1 },
};

/** Чем дальше микрофон от центра динамика, тем меньше верха. */
export const POSITIONS: Record<string, { presence: number; high: number }> = {
  Center: { presence: 0, high: 1 },
  "Near Center": { presence: -1, high: 0.95 },
  "Cap Edge": { presence: -2, high: 0.9 },
  Cone: { presence: -3.5, high: 0.8 },
  "Near Edge": { presence: -4.5, high: 0.72 },
  Edge: { presence: -5.5, high: 0.65 },
};

/** Свой синтетический импульс кабинета: чужие IR не используем. */
export function cabImpulse(rate: number, cab: CabVoicing, mic = "Dyn 57", position = "Center") {
  const data = new Float32Array(2048);
  data[0] = 1;
  const capsule = MICS[mic] ?? MICS["Dyn 57"];
  const place = POSITIONS[position] ?? POSITIONS.Center;
  const presence = capsule.presence + place.presence;
  const high = capsule.high * place.high;
  filter(data, rate, "highpass", cab.low);
  filter(data, rate, "peak", cab.body[0], 1.2, cab.body[1]);
  filter(data, rate, "peak", cab.presence[0], 1, cab.presence[1] + presence);
  // Два среза подряд: динамик гасит верх круто
  filter(data, rate, "lowpass", cab.high * high);
  filter(data, rate, "lowpass", cab.high * high);
  return normalize(data);
}

/** Повторяемый генератор случайных чисел (mulberry32). */
export function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Хвост реверберации: затухающий шум, за seconds падает на 60 дБ. */
export function reverbImpulse(rate: number, seconds: number, seed = 1) {
  const noise = random(seed);
  const data = new Float32Array(Math.round(rate * seconds));
  for (let i = 0; i < data.length; i++) {
    data[i] = (noise() * 2 - 1) * 10 ** ((-3 * i) / data.length);
  }
  return normalize(data);
}

/** Щипок струны по Карплусу–Стронгу. */
export function pluck(rate: number, freq: number, seconds: number, seed = 1) {
  const noise = random(seed);
  const period = Math.round(rate / freq);
  const data = new Float32Array(Math.round(rate * seconds));
  for (let i = 0; i < data.length; i++) {
    data[i] =
      i < period
        ? noise() * 2 - 1
        : 0.498 * (data[i - period] + data[i - period + 1 < i ? i - period + 1 : i - period]);
  }
  return data;
}
