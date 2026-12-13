import { snap } from "@/lib/knob";

import { findModel, MODELS, type BlockType, type ParamValue } from "./catalog";

/** Две линии по шесть слотов: 0–5 это A1–A6, 6–11 это B1–B6. */
export const SLOTS_PER_LINE = 6;
export const SLOT_COUNT = SLOTS_PER_LINE * 2;

export interface Block {
  model: string;
  on: boolean;
  values: Record<string, ParamValue>;
}

/** Экран самого процессора: крупный номер патча или цепочка. */
export type Screen = "patch" | "chain";

export interface SimState {
  screen: Screen;
  slots: (Block | null)[];
  selected: number | null;
  /** Есть несохранённые изменения (звёздочка у имени патча). */
  dirty: boolean;
}

export type SimAction =
  | { type: "select"; slot: number }
  | { type: "toggle"; slot: number }
  | { type: "category"; block: BlockType | null }
  | { type: "model"; model: string }
  | { type: "param"; param: string; value: ParamValue }
  | { type: "reset"; param: string }
  | { type: "move"; from: number; to: number }
  | { type: "screen"; screen: Screen }
  | { type: "save" };

export const slotName = (slot: number) =>
  `${slot < SLOTS_PER_LINE ? "A" : "B"}${(slot % SLOTS_PER_LINE) + 1}`;

export function createBlock(
  modelId: string,
  values: Record<string, ParamValue> = {},
  on = true,
): Block {
  const defaults = Object.fromEntries(findModel(modelId).params.map((p) => [p.id, p.default]));
  return { model: modelId, on, values: { ...defaults, ...values } };
}

export function createState(blocks: Record<number, Block> = {}): SimState {
  return {
    slots: Array.from({ length: SLOT_COUNT }, (_, i) => blocks[i] ?? null),
    selected: null,
    dirty: false,
    screen: "patch",
  };
}

function setSlot(state: SimState, slot: number, block: Block | null): SimState {
  const slots = state.slots.map((old, i) => (i === slot ? block : old));
  return { ...state, slots, dirty: true };
}

function setParam(state: SimState, paramId: string, value?: ParamValue): SimState {
  if (state.selected === null) return state;
  const block = state.slots[state.selected];
  const param = block && findModel(block.model).params.find((p) => p.id === paramId);
  if (!block || !param) return state;

  let next = value ?? param.default;
  if ((param.kind === "knob" || param.kind === "slider") && typeof next === "number") {
    next = snap(next, param);
  }
  if (next === block.values[paramId]) return state;
  return setSlot(state, state.selected, {
    ...block,
    values: { ...block.values, [paramId]: next },
  });
}

/** Единственное место, где меняется состояние симулятора. */
export function apply(state: SimState, action: SimAction): SimState {
  switch (action.type) {
    case "select":
      return { ...state, selected: action.slot };
    case "toggle": {
      const block = state.slots[action.slot];
      return block ? setSlot(state, action.slot, { ...block, on: !block.on }) : state;
    }
    case "category": {
      // Как в редакторе: выбор типа сразу ставит первую модель, NONE убирает блок
      if (state.selected === null) return state;
      if (action.block === null) return setSlot(state, state.selected, null);
      if (currentType(state) === action.block) return state;
      const first = MODELS.find((m) => m.type === action.block)!;
      return setSlot(state, state.selected, createBlock(first.id));
    }
    case "model":
      return state.selected === null
        ? state
        : setSlot(state, state.selected, createBlock(action.model));
    case "param":
      return setParam(state, action.param, action.value);
    case "reset":
      return setParam(state, action.param);
    case "move": {
      const { from, to } = action;
      if (from === to || !state.slots[from] || to < 0 || to >= SLOT_COUNT) return state;
      const slots = [...state.slots];
      [slots[from], slots[to]] = [slots[to], slots[from]];
      return { ...state, slots, selected: to, dirty: true };
    }
    case "screen":
      return { ...state, screen: action.screen };
    case "save":
      return { ...state, dirty: false };
  }
}

export function currentBlock(state: SimState): Block | null {
  return state.selected === null ? null : state.slots[state.selected];
}

export function currentType(state: SimState): BlockType | null {
  const block = currentBlock(state);
  return block ? findModel(block.model).type : null;
}
