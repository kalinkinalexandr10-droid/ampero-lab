import { describe, expect, it } from "vitest";

import { angle, keyValue, snap } from "@/lib/knob";
import { apply, createBlock, createState, currentBlock } from "@/lib/simulator/state";

const percent = { min: 0, max: 100, step: 1 };

describe("ручка", () => {
  it("держит значение в диапазоне и по шагу", () => {
    expect(snap(150, percent)).toBe(100);
    expect(snap(-3, percent)).toBe(0);
    expect(snap(0.30000000004, { min: 0.1, max: 10, step: 0.1 })).toBe(0.3);
  });

  it("управляется клавиатурой", () => {
    expect(keyValue("ArrowRight", 50, percent)).toBe(51);
    expect(keyValue("ArrowLeft", 0, percent)).toBe(0);
    expect(keyValue("End", 50, percent)).toBe(100);
    expect(keyValue("Enter", 50, percent)).toBeNull();
  });

  it("поворачивается от -135 до 135 градусов", () => {
    expect(angle(0, percent)).toBe(-135);
    expect(angle(100, percent)).toBe(135);
  });
});

describe("симулятор", () => {
  const start = createState({ 0: createBlock("governor") });
  const selected = apply(start, { type: "select", slot: 0 });

  it("выбор слота не считается изменением патча", () => {
    expect(selected.dirty).toBe(false);
  });

  it("меняет параметр, сбрасывает его и помечает патч изменённым", () => {
    const turned = apply(selected, { type: "param", param: "gain", value: 500 });
    expect(currentBlock(turned)?.values.gain).toBe(100);
    expect(turned.dirty).toBe(true);
    const reset = apply(turned, { type: "reset", param: "gain" });
    expect(currentBlock(reset)?.values.gain).toBe(50);
    expect(apply(reset, { type: "save" }).dirty).toBe(false);
  });

  it("не трогает неизвестный параметр и пустой слот", () => {
    expect(apply(selected, { type: "param", param: "нет", value: 1 })).toBe(selected);
    expect(apply(start, { type: "toggle", slot: 5 })).toBe(start);
    expect(apply(start, { type: "move", from: 5, to: 0 })).toBe(start);
    expect(apply(start, { type: "move", from: 0, to: 12 })).toBe(start);
  });

  it("перемещает блок, меняя слоты местами", () => {
    const moved = apply(start, { type: "move", from: 0, to: 2 });
    expect(moved.slots[0]).toBeNull();
    expect(moved.slots[2]?.model).toBe("governor");
    expect(moved.selected).toBe(2);
  });

  it("выбор типа ставит первую модель, NONE убирает блок", () => {
    const empty = apply(start, { type: "select", slot: 6 });
    const added = apply(empty, { type: "category", block: "MOD" });
    expect(added.slots[6]?.model).toBe("aozora");
    expect(apply(added, { type: "category", block: null }).slots[6]).toBeNull();
  });
});
