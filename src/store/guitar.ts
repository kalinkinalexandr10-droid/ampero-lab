import { create } from "zustand";
import { persist } from "zustand/middleware";

import { DEFAULT_CHOICE, type GuitarChoice, type Slot } from "@/lib/guitar/catalog";

interface GuitarStore extends GuitarChoice {
  set: (patch: Partial<GuitarChoice>) => void;
  setPickup: (slot: Slot, id: string) => void;
}

/** Выбранная гитара общая для страницы гитары и конструктора. */
export const useGuitar = create<GuitarStore>()(
  persist(
    (set) => ({
      ...DEFAULT_CHOICE,
      set: (patch) => set(patch),
      setPickup: (slot, id) => set(({ pickups }) => ({ pickups: { ...pickups, [slot]: id } })),
    }),
    { name: "guitar", skipHydration: true },
  ),
);
