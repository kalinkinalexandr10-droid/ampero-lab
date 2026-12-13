import { describe, expect, it } from "vitest";

import ru from "@/i18n/ru.json";
import { findModel } from "@/lib/simulator/catalog";
import { apply, createBlock, createState } from "@/lib/simulator/state";
import { isMet, scoreQuiz, stateAt } from "@/lib/tutorial/engine";
import { LESSONS } from "@/lib/tutorial/lessons";

type Texts = Record<string, { steps: object; quiz: object }>;
const texts = ru.lessons as Texts;

describe("движок уроков", () => {
  it("условие параметра смотрит на значение после действия", () => {
    const condition = { type: "param", slot: 0, param: "gain", min: 60 } as const;
    const state = apply(createState({ 0: createBlock("governor") }), { type: "select", slot: 0 });
    const low = { type: "param", param: "gain", value: 55 } as const;
    const high = { type: "param", param: "gain", value: 70 } as const;
    expect(isMet(condition, apply(state, low), low)).toBe(false);
    expect(isMet(condition, apply(state, high), high)).toBe(true);
    // чужое действие шаг не засчитывает
    expect(isMet(condition, apply(state, high), { type: "save" })).toBe(false);
  });

  it("считает верные ответы квиза", () => {
    const quiz = [
      { id: "x", answer: "a" },
      { id: "y", answer: "b" },
    ] as const;
    expect(scoreQuiz([...quiz], { x: "a", y: "c" })).toBe(1);
  });
});

describe.each(LESSONS)("урок $id", (lesson) => {
  it("каждый шаг проходится своим демо", () => {
    lesson.steps.forEach((step, index) => {
      if (!step.condition) return;
      let state = stateAt(lesson, index);
      const met = (step.demo ?? []).some((action) => {
        state = apply(state, action);
        return isMet(step.condition!, state, action);
      });
      expect(met, `шаг ${step.id}`).toBe(true);
    });
  });

  it("шаг не выполнен заранее и даёт изменение или выбор", () => {
    lesson.steps.forEach((step) => {
      if (step.condition) expect(step.demo?.length, `шаг ${step.id}`).toBeGreaterThan(0);
    });
  });

  it("у всех шагов и вопросов есть тексты, и лишних нет", () => {
    expect(Object.keys(texts[lesson.id].steps).sort()).toEqual(
      lesson.steps.map((step) => step.id).sort(),
    );
    expect(Object.keys(texts[lesson.id].quiz).sort()).toEqual(lesson.quiz.map((q) => q.id).sort());
  });

  it("стартовые блоки есть в каталоге", () => {
    lesson.initial.slots.forEach((block) => {
      if (block) expect(findModel(block.model)).toBeDefined();
    });
  });
});
