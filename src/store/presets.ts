import { create } from "zustand";
import { persist } from "zustand/middleware";

import { presetSchema, type PresetData } from "@/lib/preset/schema";

export type Preset = PresetData & { id: string };

interface PresetStore {
  presets: Preset[];
  currentId: string | null;
  add: (data: PresetData) => void;
  update: (id: string, patch: Partial<PresetData>) => void;
  remove: (id: string) => void;
  open: (id: string) => void;
}

/** Проверенная запись в нынешнем виде или ничего. */
const restore = (preset: Preset): Preset[] => {
  const { id, ...data } = preset;
  const parsed = presetSchema.safeParse(data);
  return typeof id === "string" && parsed.success ? [{ ...parsed.data, id }] : [];
};

/** Библиотека пресетов в localStorage. Аккаунты и база появятся позже. */
export const usePresets = create<PresetStore>()(
  persist(
    (set) => ({
      presets: [],
      currentId: null,
      add: (data) => {
        const id = crypto.randomUUID();
        set(({ presets }) => ({ presets: [{ ...data, id }, ...presets], currentId: id }));
      },
      update: (id, patch) =>
        set(({ presets }) => ({
          presets: presets.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        })),
      remove: (id) =>
        set(({ presets, currentId }) => {
          const rest = presets.filter((p) => p.id !== id);
          return { presets: rest, currentId: currentId === id ? (rest[0]?.id ?? null) : currentId };
        }),
      open: (id) => set({ currentId: id }),
    }),
    {
      name: "presets",
      skipHydration: true,
      // Испорченную запись пропускаем, чтобы она не роняла страницу
      merge: (saved, current) => {
        const data = saved as Partial<PresetStore> | undefined;
        return {
          ...current,
          presets: (data?.presets ?? []).flatMap(restore),
          currentId: data?.currentId ?? null,
        };
      },
    },
  ),
);
