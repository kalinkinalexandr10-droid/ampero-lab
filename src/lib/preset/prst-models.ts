// Коды моделей и порядок ручек в файле .prst. Сняты 13.12.2026 с экспортов Ampero II Editor V1.5.1
// (прошивка V1.7.0), значения — заводские. Подробности: docs/preset-format.md.

import type { BlockType } from "@/lib/simulator/catalog";

export const PRST_TYPES: Record<BlockType, number> = {
  DYN: 0x00,
  DRV: 0x03,
  AMP: 0x04,
  CAB: 0x06,
  EQ: 0x08,
  MOD: 0x09,
  DLY: 0x0a,
  RVB: 0x0b,
  VOL: 0x0f,
};

export interface PrstModel {
  code: number;
  /** Ручки в порядке файла: id и заводское значение. Переключатель — 0 или 1. */
  params: readonly (readonly [id: string, initial: number])[];
}

/** Mic Type и Position — номер пункта в списке; Low Cut 19 и Hi Cut 20001 — «Off». */
const cab = (code: number): PrstModel => ({
  code,
  params: [
    ["mic", 0],
    ["position", 0],
    ["volume", 50],
    ["lowCut", 19],
    ["hiCut", 20001],
  ],
});

/** Ключи — id из каталога симулятора. */
export const PRST_MODELS: Record<string, PrstModel> = {
  comprosso: {
    code: 0x00000000,
    params: [
      ["sustain", 20],
      ["output", 50],
    ],
  },
  comparoma: {
    code: 0x00000001,
    params: [
      ["sustain", 20],
      ["attack", 60],
      ["output", 50],
      ["clipping", 10],
    ],
  },
  "zen-garden": {
    code: 0x03000010,
    params: [
      ["gain", 40],
      ["tone", 30],
      ["volume", 50],
      ["voice", 60],
    ],
  },
  governor: {
    code: 0x0300002d,
    params: [
      ["gain", 50],
      ["volume", 50],
      ["bass", 50],
      ["middle", 50],
      ["treble", 50],
    ],
  },
  "tweed-chap": {
    code: 0x07000000,
    params: [
      ["volume", 20],
      ["output", 50],
    ],
  },
  "tweed-lux": {
    code: 0x07000001,
    params: [
      ["volume", 20],
      ["tone", 50],
      ["output", 50],
    ],
  },
  "black-twin": {
    code: 0x07000004,
    params: [
      ["volume", 20],
      ["output", 50],
      ["bass", 50],
      ["middle", 40],
      ["treble", 60],
      ["bright", 1],
    ],
  },
  "black-deluxe": {
    code: 0x07000005,
    params: [
      ["volume", 20],
      ["output", 50],
      ["bass", 50],
      ["treble", 50],
    ],
  },
  "voxy-30": {
    code: 0x07000011,
    params: [
      ["volume", 20],
      ["toneCut", 60],
      ["master", 50],
      ["bright", 0],
    ],
  },
  "voxy-110": cab(0x09000000),
  "twd-110": cab(0x09000002),
  "twd-112": cab(0x09000005),
  "black-112": cab(0x09000007),
  "glacian-212": cab(0x09000037),
  "guitar-eq": {
    code: 0x01000035,
    params: [
      ["b125", 0],
      ["b400", 0],
      ["b800", 0],
      ["b1600", 0],
      ["b4000", 0],
      ["volume", 50],
    ],
  },
  aozora: {
    code: 0x04000000,
    params: [
      ["depth", 50],
      ["rate", 0.5],
      ["tone", 50],
      ["sync", 0],
    ],
  },
  "bbd-delay": {
    code: 0x0b00001d,
    params: [
      ["mix", 20],
      ["timeMs", 500],
      ["feedback", 20],
      ["timeB", 61.8],
      ["spread", 100],
      ["level", 50],
      ["sync", 0],
      ["trail", 0],
    ],
  },
  arena: {
    code: 0x0c00000e,
    params: [
      ["mix", 25],
      ["preDelay", 100],
      ["decay", 70],
      ["lowDamp", 50],
      ["hiDamp", 50],
      ["mod", 50],
      ["trail", 0],
    ],
  },
  volume: { code: 0x06000003, params: [["volume", 100]] },
};
