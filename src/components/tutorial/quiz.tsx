"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { scoreQuiz, type Lesson } from "@/lib/tutorial/engine";
import { useProgress } from "@/store/progress";

export function Quiz({ lesson }: { lesson: Lesson }) {
  const t = useTranslations();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const saveQuiz = useProgress((state) => state.saveQuiz);

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        setChecked(true);
        saveQuiz(lesson.id, scoreQuiz(lesson.quiz, answers));
      }}
    >
      <h2 className="font-mono text-lg font-bold">{t("learn.quizTitle")}</h2>
      {lesson.quiz.map((question) => {
        const key = `lessons.${lesson.id}.quiz.${question.id}`;
        const correct = answers[question.id] === question.answer;
        return (
          <fieldset key={question.id} className="space-y-2">
            <legend className="mb-2 font-medium">{t(`${key}.question`)}</legend>
            {(["a", "b", "c"] as const).map((option) => (
              <label key={option} className="flex items-start gap-2 text-sm">
                <input
                  type="radio"
                  name={question.id}
                  required
                  disabled={checked}
                  onChange={() => setAnswers({ ...answers, [question.id]: option })}
                  className="mt-1 accent-(--accent)"
                />
                {t(`${key}.options.${option}`)}
              </label>
            ))}
            {checked && (
              <p className={correct ? "text-sm text-accent" : "text-sm text-muted"}>
                {correct
                  ? `✓ ${t("learn.correct")}`
                  : `✗ ${t("learn.wrong")}: ${t(`${key}.options.${question.answer}`)}`}
              </p>
            )}
          </fieldset>
        );
      })}
      {checked ? (
        <p role="status" className="font-medium">
          {t("learn.quizResult", {
            score: scoreQuiz(lesson.quiz, answers),
            total: lesson.quiz.length,
          })}
        </p>
      ) : (
        <button type="submit" className="key key-primary">
          {t("learn.check")}
        </button>
      )}
    </form>
  );
}
