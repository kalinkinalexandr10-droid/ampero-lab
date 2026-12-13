export interface Range {
  min: number;
  max: number;
  step: number;
}

/** Ограничивает значение диапазоном и выравнивает по шагу. */
export function snap(value: number, { min, max, step }: Range): number {
  const stepped = min + Math.round((value - min) / step) * step;
  // toFixed убирает хвосты вида 0.30000000000000004
  return Number(Math.min(max, Math.max(min, stepped)).toFixed(4));
}

/** Значение после нажатия клавиши или null, если клавиша не управляет ручкой. */
export function keyValue(key: string, value: number, range: Range): number | null {
  const big = Math.max(range.step, (range.max - range.min) / 10);
  const next: Record<string, number> = {
    ArrowRight: value + range.step,
    ArrowUp: value + range.step,
    ArrowLeft: value - range.step,
    ArrowDown: value - range.step,
    PageUp: value + big,
    PageDown: value - big,
    Home: range.min,
    End: range.max,
  };
  return key in next ? snap(next[key], range) : null;
}

/** Угол указателя ручки в градусах: от -135 (минимум) до 135 (максимум). */
export function angle(value: number, { min, max }: Range): number {
  return -135 + ((value - min) / (max - min)) * 270;
}
