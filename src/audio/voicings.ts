// Характер моделей на слух. Это приближения, а не копии оригиналов.
import type { CabVoicing } from "./dsp";

export interface AmpVoicing {
  /** Насколько сильно перегружается преамп на полной ручке. */
  gain: number;
  hardness: number;
  /** Постоянная тембровая окраска, дБ. */
  bass: number;
  middle: number;
  treble: number;
}

export const AMPS: Record<string, AmpVoicing> = {
  "tweed-chap": { gain: 14, hardness: 2.2, bass: -2, middle: 4, treble: -1 },
  "tweed-lux": { gain: 18, hardness: 2.4, bass: 1, middle: 3, treble: 0 },
  "black-twin": { gain: 6, hardness: 1.6, bass: 3, middle: -4, treble: 3 },
  "black-deluxe": { gain: 11, hardness: 2, bass: 2, middle: -2, treble: 2 },
  "voxy-30": { gain: 16, hardness: 2.6, bass: -3, middle: 2, treble: 4 },
};

export const CABS: Record<string, CabVoicing> = {
  "voxy-110": { low: 110, high: 5200, body: [220, 2], presence: [2600, 3] },
  "twd-110": { low: 120, high: 4600, body: [300, 3], presence: [2200, 2] },
  "twd-112": { low: 90, high: 4800, body: [180, 3], presence: [2400, 2] },
  "black-112": { low: 80, high: 5500, body: [120, 3], presence: [3200, 3] },
  "glacian-212": { low: 70, high: 5000, body: [100, 4], presence: [3000, 1] },
};
