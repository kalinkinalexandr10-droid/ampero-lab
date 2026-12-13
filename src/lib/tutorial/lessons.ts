import type { BlockType } from "@/lib/simulator/catalog";
import { createBlock, createState, slotName, type Screen } from "@/lib/simulator/state";

import type { Lesson, Step } from "./engine";

// Номера слотов: 0–5 это A1–A6, 6–11 это B1–B6
const select = (id: string, slot: number): Step => ({
  id,
  target: `slot:${slotName(slot)}`,
  condition: { type: "select", slot },
  demo: [{ type: "select", slot }],
});

const addBlock = (id: string, slot: number, block: BlockType | null): Step => ({
  id,
  target: `category:${block ?? "NONE"}`,
  condition: { type: "block", slot, block },
  demo: [{ type: "category", block }],
});

const screen = (id: string, to: Screen): Step => ({
  id,
  target: "device:mode",
  condition: { type: "screen", screen: to },
  demo: [{ type: "screen", screen: to }],
});

const save: Step = {
  id: "save",
  target: "save",
  condition: { type: "save" },
  demo: [{ type: "save" }],
};

const overview: Lesson = {
  id: "overview",
  initial: createState({
    0: createBlock("comparoma"),
    1: createBlock("governor"),
    2: createBlock("tweed-chap"),
    3: createBlock("voxy-110"),
    6: createBlock("bbd-delay"),
    7: createBlock("arena"),
  }),
  steps: [
    { id: "welcome" },
    { id: "patch", target: "patch" },
    { id: "chain", target: "chain" },
    select("select", 2),
    { id: "categories", target: "categories" },
    { id: "models", target: "models" },
    { id: "params", target: "params" },
    save,
  ],
  quiz: [
    { id: "slots", answer: "b" },
    { id: "star", answer: "a" },
  ],
};

const chain: Lesson = {
  id: "chain",
  initial: createState({
    0: createBlock("comparoma"),
    1: createBlock("governor"),
    3: createBlock("tweed-chap"),
    4: createBlock("voxy-110"),
    6: createBlock("bbd-delay"),
    7: createBlock("arena"),
  }),
  steps: [
    { id: "flow", target: "chain" },
    select("select", 0),
    {
      id: "bypass",
      target: "power:A1",
      condition: { type: "power", slot: 0, on: false },
      demo: [{ type: "toggle", slot: 0 }],
    },
    {
      id: "enable",
      target: "power:A1",
      condition: { type: "power", slot: 0, on: true },
      demo: [{ type: "toggle", slot: 0 }],
    },
    {
      id: "move",
      target: "slot:A3",
      condition: { type: "moved", slot: 2, model: "governor" },
      demo: [{ type: "move", from: 1, to: 2 }],
    },
    save,
  ],
  quiz: [
    { id: "order", answer: "c" },
    { id: "bypass", answer: "a" },
  ],
};

const blocks: Lesson = {
  id: "blocks",
  initial: createState({
    0: createBlock("governor"),
    1: createBlock("tweed-chap"),
    2: createBlock("voxy-110"),
  }),
  steps: [
    select("empty", 6),
    addBlock("chorus", 6, "MOD"),
    select("second", 7),
    addBlock("delay", 7, "DLY"),
    select("drive", 0),
    {
      id: "replace",
      target: "model:zen-garden",
      condition: { type: "model", slot: 0, model: "zen-garden" },
      demo: [{ type: "model", model: "zen-garden" }],
    },
    select("back", 6),
    addBlock("remove", 6, null),
    save,
  ],
  quiz: [
    { id: "none", answer: "b" },
    { id: "limit", answer: "c" },
  ],
};

const amp: Lesson = {
  id: "amp",
  initial: createState({
    0: createBlock("governor"),
    1: createBlock("tweed-chap"),
    2: createBlock("voxy-110"),
    3: createBlock("guitar-eq"),
  }),
  steps: [
    select("amp", 1),
    {
      id: "volume",
      target: "param:volume",
      condition: { type: "param", slot: 1, param: "volume", min: 55 },
      demo: [{ type: "param", param: "volume", value: 65 }],
    },
    {
      id: "reset",
      target: "param:volume",
      condition: { type: "reset", slot: 1, param: "volume" },
      demo: [{ type: "reset", param: "volume" }],
    },
    select("cab", 2),
    {
      id: "mic",
      target: "param:mic",
      condition: { type: "param", slot: 2, param: "mic", equals: "Dyn 421" },
      demo: [{ type: "param", param: "mic", value: "Dyn 421" }],
    },
    select("eq", 3),
    {
      id: "lows",
      target: "param:b125",
      condition: { type: "param", slot: 3, param: "b125", max: -5 },
      demo: [{ type: "param", param: "b125", value: -8 }],
    },
    save,
  ],
  quiz: [
    { id: "reset", answer: "a" },
    { id: "muddy", answer: "b" },
  ],
};

// Экран процессора: цепочка как на фото патча A28-4
const device: Lesson = {
  id: "device",
  surface: "device",
  initial: createState({
    1: createBlock("zen-garden", {}, false),
    2: createBlock("governor"),
    3: createBlock("tweed-chap"),
    4: createBlock("guitar-eq"),
    6: createBlock("bbd-delay"),
    7: createBlock("bbd-delay", {}, false),
    8: createBlock("arena"),
    9: createBlock("volume"),
  }),
  steps: [
    { id: "number", target: "device:number" },
    { id: "info", target: "device:info" },
    { id: "quick", target: "device:quick" },
    screen("toChain", "chain"),
    { id: "chain", target: "chain" },
    select("select", 2),
    { id: "load", target: "device:load" },
    screen("toPatch", "patch"),
  ],
  quiz: [
    { id: "grey", answer: "b" },
    { id: "load", answer: "a" },
  ],
};

export const LESSONS: Lesson[] = [overview, chain, blocks, amp, device];

export const findLesson = (id: string) => LESSONS.find((lesson) => lesson.id === id);
