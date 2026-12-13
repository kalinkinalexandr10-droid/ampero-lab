"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";

import { LESSONS } from "@/lib/tutorial/lessons";
import { useProgress } from "@/store/progress";

/** Уроки списком, как сет-лист: номер, название, отметка о прохождении. */
export function LessonList({ locale }: { locale: string }) {
  const t = useTranslations();
  const progress = useProgress((state) => state.lessons);
  useEffect(() => {
    void useProgress.persist.rehydrate();
  }, []);

  return (
    <ol className="panel mt-8 divide-y divide-border overflow-hidden">
      {LESSONS.map((lesson, index) => {
        const done = progress[lesson.id];
        return (
          <li key={lesson.id}>
            <a
              href={`/${locale}/learn/${lesson.id}`}
              className="grid grid-cols-[3.5rem_1fr] items-center gap-x-4 gap-y-1 px-4 py-4 hover:bg-raised sm:grid-cols-[4.5rem_1fr_auto] sm:px-5"
            >
              <span
                className={`row-span-2 font-mono text-2xl font-bold sm:row-span-1 sm:text-3xl ${done?.completed ? "text-accent" : "text-muted"}`}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>
                <span className="block font-mono font-bold">{t(`lessons.${lesson.id}.title`)}</span>
                <span className="block text-muted">{t(`lessons.${lesson.id}.summary`)}</span>
              </span>
              <span className="label col-start-2 sm:col-start-3 sm:text-right">
                {t("learn.steps", { count: lesson.steps.length })}
                {done?.completed && (
                  <span className="text-accent"> · ✓ {t("learn.completed")}</span>
                )}
                {done?.quiz !== undefined && (
                  <span className="block">
                    {t("learn.quizResult", { score: done.quiz, total: lesson.quiz.length })}
                  </span>
                )}
              </span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}
