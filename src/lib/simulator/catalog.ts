// Учебный каталог: часть моделей процессора. Ручки, их порядок, диапазоны и заводские значения сняты
// с Ampero II Editor V1.5.1 (прошивка V1.7.0).

export const BLOCK_TYPES = ["DYN", "DRV", "AMP", "CAB", "EQ", "MOD", "DLY", "RVB", "VOL"] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];

/** Длительности для Sync, в порядке редактора. */
export const DIVISIONS = [
  "1/1",
  "1/2",
  "1/2D",
  "1/2T",
  "1/4",
  "1/4D",
  "1/4T",
  "1/8",
  "1/8D",
  "1/8T",
  "1/16",
];

export type Param = (
  | {
      kind: "knob" | "slider";
      id: string;
      label: string;
      min: number;
      max: number;
      step: number;
      default: number;
      unit?: string;
      /** Значение, вместо которого на экране «Off». */
      off?: number;
    }
  | { kind: "toggle"; id: string; label: string; default: boolean }
  | { kind: "select"; id: string; label: string; options: string[]; default: string }
) & {
  /** Показывать только при таком положении переключателя. */
  when?: { id: string; is: boolean };
};

export type ParamValue = number | boolean | string;

export const isShown = (param: Param, values: Record<string, ParamValue>) =>
  !param.when || !!values[param.when.id] === param.when.is;

/** Значение ручки так, как его пишет редактор. */
export const knobText = (param: { unit?: string; off?: number }, value: ParamValue) =>
  value === param.off ? "Off" : `${value}${param.unit ?? ""}`;

export interface Model {
  id: string;
  type: BlockType;
  name: string;
  params: Param[];
}

type Extra = Partial<Range> & { off?: number; when?: Param["when"] };
type Range = { min: number; max: number; step: number; unit: string };

function knob(id: string, label: string, value = 50, extra: Extra = {}): Param {
  return { kind: "knob", id, label, min: 0, max: 100, step: 1, default: value, ...extra };
}

const toggle = (id: string, label: string, value = false): Param => ({
  kind: "toggle",
  id,
  label,
  default: value,
});

const select = (
  id: string,
  label: string,
  options: string[],
  value = options[0],
  when?: Param["when"],
): Param => ({ kind: "select", id, label, options, default: value, when });

const band = (id: string, label: string): Param => ({
  kind: "slider",
  id,
  label,
  min: -50,
  max: 50,
  step: 1,
  default: 0,
});

const cabParams: Param[] = [
  select("mic", "Mic Type", [
    "Dyn 57",
    "Dyn 421",
    "Rib 121",
    "Rib 160",
    "Con 87",
    "Con 414",
    "Mix 1",
    "Mix 2",
    "Mix 3",
    "Mix 4",
  ]),
  select("position", "Position", [
    "Center",
    "Near Center",
    "Cap Edge",
    "Cone",
    "Near Edge",
    "Edge",
  ]),
  knob("volume", "Volume"),
  knob("lowCut", "Low Cut", 19, { min: 19, max: 2000, unit: "Hz", off: 19 }),
  knob("hiCut", "Hi Cut", 20001, { min: 2000, max: 20001, unit: "Hz", off: 20001 }),
];

export const MODELS: Model[] = [
  {
    id: "comparoma",
    type: "DYN",
    name: "Comparoma 4",
    params: [
      knob("sustain", "Sustain", 20),
      knob("attack", "Attack", 60),
      knob("output", "Output"),
      knob("clipping", "Clipping", 10),
    ],
  },
  {
    id: "comprosso",
    type: "DYN",
    name: "Comprosso",
    params: [knob("sustain", "Sustain", 20), knob("output", "Output")],
  },
  {
    id: "governor",
    type: "DRV",
    name: "Governor",
    params: [
      knob("gain", "Gain"),
      knob("volume", "Volume"),
      knob("bass", "Bass"),
      knob("middle", "Middle"),
      knob("treble", "Treble"),
    ],
  },
  {
    id: "zen-garden",
    type: "DRV",
    name: "Zen Garden",
    params: [
      knob("gain", "Gain", 40),
      knob("tone", "Tone", 30),
      knob("volume", "Volume"),
      knob("voice", "Voice", 60),
    ],
  },
  {
    id: "tweed-chap",
    type: "AMP",
    name: "Tweed Chap",
    params: [knob("volume", "Volume", 20), knob("output", "Output")],
  },
  {
    id: "tweed-lux",
    type: "AMP",
    name: "Tweed Lux",
    params: [knob("volume", "Volume", 20), knob("tone", "Tone"), knob("output", "Output")],
  },
  {
    id: "black-twin",
    type: "AMP",
    name: "Black Twin",
    params: [
      knob("volume", "Volume", 20),
      knob("output", "Output"),
      knob("bass", "Bass"),
      knob("middle", "Middle", 40),
      knob("treble", "Treble", 60),
      toggle("bright", "Bright", true),
    ],
  },
  {
    id: "black-deluxe",
    type: "AMP",
    name: "Black Deluxe",
    params: [
      knob("volume", "Volume", 20),
      knob("output", "Output"),
      knob("bass", "Bass"),
      knob("treble", "Treble"),
    ],
  },
  {
    id: "voxy-30",
    type: "AMP",
    name: "Voxy 30HW Norm",
    params: [
      knob("volume", "Volume", 20),
      knob("toneCut", "Tone Cut", 60),
      knob("master", "Master"),
      toggle("bright", "Bright"),
    ],
  },
  { id: "voxy-110", type: "CAB", name: "Voxy 1x10 A", params: cabParams },
  { id: "twd-110", type: "CAB", name: "TWD 1x10", params: cabParams },
  { id: "twd-112", type: "CAB", name: "TWD 1x12", params: cabParams },
  { id: "black-112", type: "CAB", name: "Black 1x12", params: cabParams },
  { id: "glacian-212", type: "CAB", name: "Glacian 2x12 A", params: cabParams },
  {
    id: "guitar-eq",
    type: "EQ",
    name: "Guitar EQ 1",
    params: [
      band("b125", "125Hz"),
      band("b400", "400Hz"),
      band("b800", "800Hz"),
      band("b1600", "1.6kHz"),
      band("b4000", "4kHz"),
      knob("volume", "Volume"),
    ],
  },
  {
    id: "aozora",
    type: "MOD",
    name: "Aozora Chorus",
    params: [
      knob("depth", "Depth"),
      knob("rate", "Rate", 0.5, {
        min: 0.1,
        max: 10,
        step: 0.1,
        unit: "Hz",
        when: { id: "sync", is: false },
      }),
      select("rateDiv", "Rate", DIVISIONS, "1/4", { id: "sync", is: true }),
      knob("tone", "Tone"),
      toggle("sync", "Sync"),
    ],
  },
  {
    id: "bbd-delay",
    type: "DLY",
    name: "BBD Delay S",
    params: [
      knob("mix", "Mix", 20),
      knob("timeMs", "Time", 500, {
        min: 20,
        max: 4000,
        unit: "ms",
        when: { id: "sync", is: false },
      }),
      select("timeDiv", "Time", DIVISIONS, "1/4", { id: "sync", is: true }),
      knob("feedback", "Feedback", 20),
      knob("timeB", "Time B%", 61.8, { min: 1, max: 100, step: 0.1, unit: "%" }),
      knob("spread", "Spread", 100, { min: -100 }),
      knob("level", "Level"),
      toggle("sync", "Sync"),
      toggle("trail", "Trail"),
    ],
  },
  {
    id: "arena",
    type: "RVB",
    name: "Arena",
    params: [
      knob("mix", "Mix", 25),
      knob("preDelay", "Pre Delay", 100, { max: 300, unit: "ms" }),
      knob("decay", "Decay", 70),
      knob("lowDamp", "Low Damp"),
      knob("hiDamp", "Hi Damp"),
      knob("mod", "Mod"),
      toggle("trail", "Trail"),
    ],
  },
  { id: "volume", type: "VOL", name: "Volume", params: [knob("volume", "Volume", 100)] },
];

export function findModel(id: string): Model {
  const model = MODELS.find((item) => item.id === id);
  if (!model) throw new Error(`Unknown model: ${id}`);
  return model;
}
