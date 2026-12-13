import { create } from "zustand";

import { apply, createState, type SimAction, type SimState } from "@/lib/simulator/state";

interface SimStore {
  sim: SimState;
  /** Для какого урока загружено состояние. */
  owner: string | null;
  load: (sim: SimState, owner: string) => void;
  dispatch: (action: SimAction) => void;
}

export const useSimulator = create<SimStore>((set) => ({
  sim: createState(),
  owner: null,
  load: (sim, owner) => set({ sim, owner }),
  dispatch: (action) => set(({ sim }) => ({ sim: apply(sim, action) })),
}));
