// Гитары и звукосниматели. Цифры звука приблизительные: они передают характер, а не замеры.

export type PickupKind = "humbucker" | "single" | "p90";
export type Slot = "neck" | "middle" | "bridge";

export interface Pickup {
  id: string;
  brand: string;
  name: string;
  kind: PickupKind;
  /** Активный (с батарейкой): ровный пик и высокий выход. */
  active?: boolean;
  /** Частота и острота резонансного пика, относительная отдача. */
  resonance: number;
  q: number;
  output: number;
}

const pickup = (
  id: string,
  brand: string,
  name: string,
  kind: PickupKind,
  resonance: number,
  q: number,
  output: number,
  active?: boolean,
): Pickup => ({ id, brand, name, kind, resonance, q, output, active });

export const PICKUPS: Pickup[] = [
  pickup("gibson-490r", "Gibson", "490R", "humbucker", 3200, 1.6, 1),
  pickup("gibson-498t", "Gibson", "498T", "humbucker", 3000, 1.6, 1.25),
  pickup("gibson-burstbucker", "Gibson", "Burstbucker", "humbucker", 3800, 1.8, 0.95),
  pickup("sd-59", "Seymour Duncan", "SH-1 '59", "humbucker", 3800, 1.6, 0.95),
  pickup("sd-jazz", "Seymour Duncan", "SH-2 Jazz", "humbucker", 4400, 1.7, 0.9),
  pickup("sd-jb", "Seymour Duncan", "SH-4 JB", "humbucker", 2800, 2.2, 1.3),
  pickup("sd-distortion", "Seymour Duncan", "SH-6 Distortion", "humbucker", 3600, 1.6, 1.5),
  pickup("dimarzio-super", "DiMarzio", "Super Distortion", "humbucker", 2900, 1.5, 1.4),
  pickup("emg-81", "EMG", "81", "humbucker", 4000, 0.8, 1.45, true),
  pickup("emg-85", "EMG", "85", "humbucker", 3300, 0.8, 1.4, true),
  pickup("gretsch-filtertron", "Gretsch", "Filter'Tron", "humbucker", 5000, 1.8, 0.75),
  pickup("fender-69", "Fender", "Custom Shop '69", "single", 6500, 2.2, 0.65),
  pickup("sd-ssl1", "Seymour Duncan", "SSL-1", "single", 6000, 2, 0.75),
  pickup("dimarzio-area67", "DiMarzio", "Area 67", "single", 5000, 1.5, 0.65),
  pickup("emg-sa", "EMG", "SA", "single", 5000, 0.8, 1, true),
  pickup("gibson-p90", "Gibson", "P-90", "p90", 3600, 2, 1.05),
  pickup("sd-sp90", "Seymour Duncan", "SP90-1", "p90", 3400, 2.1, 1.1),
];

/** Что включено в одной позиции переключателя. split — только одна катушка хамбакера. */
export type Position = { slot: Slot; split?: boolean }[];

const B = { slot: "bridge" } as const;
const M = { slot: "middle" } as const;
const N = { slot: "neck" } as const;
const b = { slot: "bridge", split: true } as const;
const n = { slot: "neck", split: true } as const;

const THREE_WAY: Position[] = [[B], [B, N], [N]];
const FIVE_WAY: Position[] = [[B], [B, M], [M], [M, N], [N]];
const HSH: Position[] = [[B], [b, M], [M], [M, n], [N]];
const PRS_FIVE: Position[] = [[B], [B, n], [B, N], [b, n], [N]];

export interface Guitar {
  id: string;
  brand: string;
  name: string;
  color: string;
  positions: Position[];
  /** Звукосниматели «с завода», от грифа к бриджу. */
  stock: Partial<Record<Slot, string>>;
}

export const GUITARS: Guitar[] = [
  {
    id: "les-paul",
    brand: "Gibson",
    name: "Les Paul Standard",
    color: "#b9772b",
    positions: THREE_WAY,
    stock: { neck: "gibson-burstbucker", bridge: "gibson-burstbucker" },
  },
  {
    id: "sg",
    brand: "Gibson",
    name: "SG Standard",
    color: "#8d1b22",
    positions: THREE_WAY,
    stock: { neck: "gibson-490r", bridge: "gibson-498t" },
  },
  {
    id: "es-335",
    brand: "Gibson",
    name: "ES-335",
    color: "#7c2417",
    positions: THREE_WAY,
    stock: { neck: "gibson-burstbucker", bridge: "gibson-burstbucker" },
  },
  {
    id: "flying-v",
    brand: "Gibson",
    name: "Flying V",
    color: "#e6dfca",
    positions: THREE_WAY,
    stock: { neck: "gibson-490r", bridge: "gibson-498t" },
  },
  {
    id: "stratocaster",
    brand: "Fender",
    name: "Stratocaster",
    color: "#2f5f8f",
    positions: FIVE_WAY,
    stock: { neck: "fender-69", middle: "fender-69", bridge: "fender-69" },
  },
  {
    id: "telecaster",
    brand: "Fender",
    name: "Telecaster",
    color: "#dcb46a",
    positions: THREE_WAY,
    stock: { neck: "fender-69", bridge: "sd-ssl1" },
  },
  {
    id: "jazzmaster",
    brand: "Fender",
    name: "Jazzmaster",
    color: "#7fae9c",
    positions: THREE_WAY,
    stock: { neck: "gibson-p90", bridge: "gibson-p90" },
  },
  {
    id: "rg550",
    brand: "Ibanez",
    name: "RG550",
    color: "#e3cc2f",
    positions: HSH,
    stock: { neck: "sd-jazz", middle: "fender-69", bridge: "dimarzio-super" },
  },
  {
    id: "custom-24",
    brand: "PRS",
    name: "Custom 24",
    color: "#23528f",
    positions: PRS_FIVE,
    stock: { neck: "sd-59", bridge: "sd-jb" },
  },
  {
    id: "g6120",
    brand: "Gretsch",
    name: "G6120",
    color: "#cf6a1b",
    positions: THREE_WAY,
    stock: { neck: "gretsch-filtertron", bridge: "gretsch-filtertron" },
  },
  {
    id: "duojet",
    brand: "Gretsch",
    name: "Duo Jet",
    color: "#1f4a40",
    positions: THREE_WAY,
    stock: { neck: "gretsch-filtertron", bridge: "gretsch-filtertron" },
  },
  {
    id: "silver-sky",
    brand: "PRS",
    name: "Silver Sky",
    color: "#f2e6a2",
    positions: FIVE_WAY,
    stock: { neck: "fender-69", middle: "fender-69", bridge: "fender-69" },
  },
  {
    id: "iceman",
    brand: "Ibanez",
    name: "Iceman",
    color: "#9c1424",
    positions: THREE_WAY,
    stock: { neck: "sd-59", bridge: "dimarzio-super" },
  },
];

/** Что выбрал пользователь; всё остальное берётся из модели гитары. */
export interface GuitarChoice {
  model: string;
  pickups: Partial<Record<Slot, string>>;
  position: number;
  volume: number;
  tone: number;
}

export const DEFAULT_CHOICE: GuitarChoice = {
  model: "sg",
  pickups: {},
  position: 0,
  volume: 100,
  tone: 100,
};

export const findPickup = (id: string | undefined) => PICKUPS.find((item) => item.id === id);

/** Достраивает выбор до полной гитары; незнакомые значения заменяет заводскими. */
export function resolveGuitar(choice: GuitarChoice) {
  const guitar = GUITARS.find((item) => item.id === choice.model) ?? GUITARS[0];
  const pickups = Object.fromEntries(
    (Object.keys(guitar.stock) as Slot[]).map((slot) => [
      slot,
      findPickup(choice.pickups[slot]) ?? findPickup(guitar.stock[slot])!,
    ]),
  ) as Partial<Record<Slot, Pickup>>;
  const position = guitar.positions[choice.position] ? choice.position : 0;
  // Отсечь катушку можно только у хамбакера
  const active = guitar.positions[position].map(({ slot, split }) => ({
    slot,
    pickup: pickups[slot]!,
    split: !!split && pickups[slot]!.kind === "humbucker",
  }));
  return { guitar, pickups, position, active, volume: choice.volume, tone: choice.tone };
}

export type Setup = ReturnType<typeof resolveGuitar>;
