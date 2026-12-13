import { apply, type SimAction, type SimState } from "@/lib/simulator/state";

/** Повороты одной ручки подряд считаем одним действием. */
const MERGE_MS = 800;
const LIMIT = 100;

export interface History {
  past: SimState[];
  present: SimState;
  future: SimState[];
  lastKey: string | null;
  lastAt: number;
}

export type HistoryAction = SimAction | { type: "undo" } | { type: "redo" };

export const createHistory = (present: SimState): History => ({
  past: [],
  present,
  future: [],
  lastKey: null,
  lastAt: 0,
});

export function record(history: History, action: HistoryAction, now: number): History {
  const { past, present, future } = history;

  if (action.type === "undo") {
    const previous = past.at(-1);
    if (!previous) return history;
    return {
      ...createHistory(previous),
      past: past.slice(0, -1),
      future: [present, ...future],
    };
  }
  if (action.type === "redo") {
    const [next, ...rest] = future;
    if (!next) return history;
    return { ...createHistory(next), past: [...past, present], future: rest };
  }

  const next = apply(present, action);
  // Выбор слота и т. п. цепочку не меняют и в историю не идут
  if (next.slots === present.slots) return { ...history, present: next, lastKey: null };

  const key = action.type === "param" ? `${present.selected}:${action.param}` : null;
  const merge = key !== null && key === history.lastKey && now - history.lastAt < MERGE_MS;
  return {
    past: merge ? past : [...past, present].slice(-LIMIT),
    present: next,
    future: [],
    lastKey: key,
    lastAt: now,
  };
}
