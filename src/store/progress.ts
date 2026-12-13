import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface LessonProgress {
  completed: boolean;
  /** Лучший результат мини-квиза, число верных ответов. */
  quiz?: number;
}

interface ProgressStore {
  lessons: Record<string, LessonProgress>;
  complete: (lesson: string) => void;
  saveQuiz: (lesson: string, score: number) => void;
}

/** Прогресс гостя в localStorage. Для вошедших перенесём в БД на этапе 3. */
export const useProgress = create<ProgressStore>()(
  persist(
    (set) => ({
      lessons: {},
      complete: (id) =>
        set(({ lessons }) => ({
          lessons: { ...lessons, [id]: { ...lessons[id], completed: true } },
        })),
      saveQuiz: (id, score) =>
        set(({ lessons }) => ({
          lessons: {
            ...lessons,
            [id]: { completed: true, quiz: Math.max(score, lessons[id]?.quiz ?? 0) },
          },
        })),
    }),
    // Читаем localStorage после гидрации, иначе разметка сервера и клиента разойдётся
    { name: "lessons-progress", skipHydration: true },
  ),
);
