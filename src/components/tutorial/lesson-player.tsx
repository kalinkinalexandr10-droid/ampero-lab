"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { DeviceScreen } from "@/components/editor/device-screen";
import { Simulator } from "@/components/editor/simulator";
import type { SimAction } from "@/lib/simulator/state";
import { isMet, stateAt } from "@/lib/tutorial/engine";
import { findLesson, LESSONS } from "@/lib/tutorial/lessons";
import { useProgress } from "@/store/progress";
import { useSimulator } from "@/store/simulator";

import { Quiz } from "./quiz";

type Mode = "try" | "show";

/** Паузы режима «покажи»: до действия и до перехода к следующему шагу. */
const ACT_DELAY = 1500;
const NEXT_DELAY = 5000;

export function LessonPlayer({ lessonId, locale }: { lessonId: string; locale: string }) {
  const lesson = findLesson(lessonId)!;
  const t = useTranslations();
  const { sim, owner, load, dispatch } = useSimulator();
  const complete = useProgress((state) => state.complete);
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<Mode>("try");
  const [playing, setPlaying] = useState(true);
  const [met, setMet] = useState(false);

  const step = lesson.steps[index];
  const finished = !step;
  const passed = met || !step?.condition;
  const total = lesson.steps.length;

  useEffect(() => {
    load(lesson.initial, lesson.id);
    void useProgress.persist.rehydrate();
  }, [lesson, load]);

  function goTo(next: number) {
    // Вперёд на один шаг сохраняет то, что сделал пользователь; иначе берём эталон
    if (next !== index + 1) load(stateAt(lesson, next), lesson.id);
    if (next === total) complete(lesson.id);
    setIndex(next);
    setMet(false);
  }

  function act(action: SimAction) {
    dispatch(action);
    if (step?.condition && isMet(step.condition, useSimulator.getState().sim, action)) setMet(true);
  }

  function showStep() {
    load(stateAt(lesson, index), lesson.id);
    step.demo?.forEach(act);
  }

  const running = mode === "show" && playing && !finished;

  useEffect(() => {
    if (!running) return;
    const actTimer = setTimeout(() => load(stateAt(lesson, index + 1), lesson.id), ACT_DELAY);
    const nextTimer = setTimeout(() => {
      if (index + 1 === lesson.steps.length) complete(lesson.id);
      setIndex(index + 1);
      setMet(false);
    }, NEXT_DELAY);
    return () => {
      clearTimeout(actTimer);
      clearTimeout(nextTimer);
    };
  }, [running, index, lesson, load, complete]);

  const nextLesson = LESSONS[LESSONS.indexOf(lesson) + 1];
  const key = `lessons.${lesson.id}`;
  const Surface = lesson.surface === "device" ? DeviceScreen : Simulator;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
      <aside className="panel overflow-hidden lg:col-start-2 lg:row-span-2 lg:row-start-1">
        {finished ? (
          <div className="p-5">
            <Quiz lesson={lesson} />
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className="key" onClick={() => goTo(0)}>
                {t("learn.again")}
              </button>
              {nextLesson && (
                <a className="key" href={`/${locale}/learn/${nextLesson.id}`}>
                  {t("learn.nextLesson")} →
                </a>
              )}
            </div>
          </div>
        ) : (
          <>
            <div
              role="group"
              aria-label={t("learn.mode")}
              className="grid grid-cols-2 border-b border-border"
            >
              {(["try", "show"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={mode === item}
                  onClick={() => {
                    setMode(item);
                    setPlaying(true);
                    setMet(false);
                    load(stateAt(lesson, index), lesson.id);
                  }}
                  className="min-h-11 border-b-2 border-transparent font-mono text-xs text-muted hover:text-text aria-pressed:border-accent aria-pressed:text-text"
                >
                  {t(item === "try" ? "learn.modeTry" : "learn.modeShow")}
                </button>
              ))}
            </div>
            <div className="p-5">
              <p className="label">{t("learn.step", { current: index + 1, total })}</p>
              <div aria-live="polite" className="min-h-40">
                <h2 className="mt-2 font-mono text-lg leading-snug font-bold">
                  {t(`${key}.steps.${step.id}.title`)}
                </h2>
                <p className="mt-3">{t(`${key}.steps.${step.id}.text`)}</p>
                {mode === "try" && met && (
                  <p className="mt-3 inline-block border-l-2 border-accent pl-3 text-accent">
                    {t("learn.done")}
                  </p>
                )}
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  className="key"
                  disabled={index === 0}
                  onClick={() => goTo(index - 1)}
                >
                  {t("learn.prev")}
                </button>
                {mode === "show" ? (
                  <button type="button" className="key" onClick={() => setPlaying(!playing)}>
                    {t(playing ? "learn.pause" : "learn.play")}
                  </button>
                ) : (
                  step.condition &&
                  !met && (
                    <button type="button" className="key" onClick={showStep}>
                      {t("learn.showMe")}
                    </button>
                  )
                )}
                <button
                  type="button"
                  className="key key-primary ml-auto"
                  disabled={mode === "try" && !passed}
                  onClick={() => goTo(index + 1)}
                >
                  {t(index + 1 === total ? "learn.finish" : "learn.next")}
                </button>
              </div>
            </div>
          </>
        )}
      </aside>

      {/* Пока стор не заполнен (первая отрисовка), показываем начальное состояние урока */}
      <div className="min-w-0 lg:col-start-1 lg:row-start-1">
        <Surface
          sim={owner === lesson.id ? sim : lesson.initial}
          dispatch={act}
          highlight={step?.target ?? null}
        />
      </div>

      <nav
        aria-label={t("learn.path")}
        className="panel overflow-x-auto px-4 py-3 lg:col-start-1 lg:row-start-2"
      >
        <ol className="flex min-w-max items-center">
          {lesson.steps.map((item, i) => (
            <li key={item.id} className="flex items-center">
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className={`h-px w-4 sm:w-7 ${i <= index ? "bg-accent" : "bg-border"}`}
                />
              )}
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-current={i === index ? "step" : undefined}
                aria-label={t(`${key}.steps.${item.id}.title`)}
                title={t(`${key}.steps.${item.id}.title`)}
                className={`size-8 rounded-full border font-mono text-xs aria-[current=step]:bg-accent aria-[current=step]:font-bold aria-[current=step]:text-ink ${i < index ? "border-accent text-accent" : "border-border text-muted"}`}
              >
                {i + 1}
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
