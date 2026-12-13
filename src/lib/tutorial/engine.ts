import type { BlockType, ParamValue } from "@/lib/simulator/catalog";
import {
  apply,
  currentType,
  type Screen,
  type SimAction,
  type SimState,
} from "@/lib/simulator/state";

export type Condition =
  | { type: "select"; slot: number }
  | { type: "power"; slot: number; on: boolean }
  | { type: "block"; slot: number; block: BlockType | null }
  | { type: "model"; slot: number; model: string }
  | { type: "moved"; slot: number; model: string }
  | { type: "param"; slot: number; param: string; min?: number; max?: number; equals?: ParamValue }
  | { type: "reset"; slot: number; param: string }
  | { type: "screen"; screen: Screen }
  | { type: "save" };

export interface Step {
  /** Ключ текста в словаре: lessons.<урок>.steps.<id> */
  id: string;
  /** Что подсветить (значение data-tour). */
  target?: string;
  /** Без условия шаг ознакомительный. */
  condition?: Condition;
  /** Действия режима «покажи». */
  demo?: SimAction[];
}

export interface Quiz {
  id: string;
  answer: "a" | "b" | "c";
}

export interface Lesson {
  id: string;
  /** Что показывать: редактор на компьютере или экран самого процессора. */
  surface?: "device";
  initial: SimState;
  steps: Step[];
  quiz: Quiz[];
}

/** Выполнил ли пользователь шаг: смотрим на последнее действие и на то, что получилось. */
export function isMet(condition: Condition, state: SimState, action: SimAction): boolean {
  switch (condition.type) {
    case "select":
      return action.type === "select" && action.slot === condition.slot;
    case "power":
      return (
        action.type === "toggle" &&
        action.slot === condition.slot &&
        state.slots[condition.slot]?.on === condition.on
      );
    case "block":
      return (
        action.type === "category" &&
        state.selected === condition.slot &&
        currentType(state) === condition.block
      );
    case "model":
      return (
        (action.type === "model" || action.type === "category") &&
        state.slots[condition.slot]?.model === condition.model
      );
    case "moved":
      return action.type === "move" && state.slots[condition.slot]?.model === condition.model;
    case "param": {
      if (action.type !== "param" && action.type !== "reset") return false;
      const value = state.slots[condition.slot]?.values[condition.param];
      if (value === undefined) return false;
      if (condition.equals !== undefined) return value === condition.equals;
      return (
        typeof value === "number" &&
        value >= (condition.min ?? -Infinity) &&
        value <= (condition.max ?? Infinity)
      );
    }
    case "reset":
      return (
        action.type === "reset" &&
        action.param === condition.param &&
        state.selected === condition.slot
      );
    case "screen":
      return action.type === "screen" && state.screen === condition.screen;
    case "save":
      return action.type === "save";
  }
}

/** Эталонное состояние перед шагом с номером index. */
export function stateAt(lesson: Lesson, index: number): SimState {
  return lesson.steps
    .slice(0, index)
    .flatMap((step) => step.demo ?? [])
    .reduce(apply, lesson.initial);
}

export function scoreQuiz(quiz: Quiz[], answers: Record<string, string>): number {
  return quiz.filter((question) => answers[question.id] === question.answer).length;
}
