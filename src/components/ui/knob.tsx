"use client";

import { useEffect, useRef } from "react";

import { angle, keyValue, snap, type Range } from "@/lib/knob";
import { knobText } from "@/lib/simulator/catalog";

interface KnobProps extends Range {
  label: string;
  value: number;
  unit?: string;
  /** Значение, вместо которого пишем «Off». */
  off?: number;
  color?: string;
  onChange: (value: number) => void;
  onReset: () => void;
}

/** Пикселей вертикального перетаскивания на весь диапазон. */
const DRAG_DISTANCE = 180;

export function Knob({
  label,
  value,
  unit = "",
  off,
  color,
  onChange,
  onReset,
  ...range
}: KnobProps) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; value: number } | null>(null);
  const latest = useRef({ value, range, onChange });
  useEffect(() => {
    latest.current = { value, range, onChange };
  });

  // Колесо вешаем вручную: React делает его passive, и страница прокручивалась бы вместе с ручкой
  useEffect(() => {
    const node = ref.current!;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const { value, range, onChange } = latest.current;
      onChange(snap(value - Math.sign(event.deltaY) * range.step, range));
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, []);

  const turn = angle(value, range);
  const text = knobText({ unit, off }, value);

  return (
    <div className="flex w-20 flex-col items-center gap-1 text-center">
      <span className="text-xs text-muted">{label}</span>
      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={range.min}
        aria-valuemax={range.max}
        aria-valuenow={value}
        aria-valuetext={text}
        className="size-16 cursor-ns-resize touch-none rounded-full select-none"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { y: event.clientY, value };
        }}
        onPointerMove={(event) => {
          if (!drag.current) return;
          const delta =
            ((drag.current.y - event.clientY) / DRAG_DISTANCE) * (range.max - range.min);
          onChange(snap(drag.current.value + delta, range));
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onDoubleClick={onReset}
        onKeyDown={(event) => {
          const next = keyValue(event.key, value, range);
          if (next === null) return;
          event.preventDefault();
          onChange(next);
        }}
      >
        <svg viewBox="0 0 64 64" aria-hidden="true" style={{ color }} className="text-accent">
          <path
            d="M 13 51 A 27 27 0 1 1 51 51"
            fill="none"
            stroke="var(--border)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M 13 51 A 27 27 0 1 1 51 51"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            pathLength="270"
            strokeDasharray={`${turn + 135} 360`}
          />
          {/* Колпачок ручки: тень снизу и насечка-указатель */}
          <circle cx="32" cy="35" r="20" fill="var(--edge)" />
          <circle cx="32" cy="32" r="20" fill="var(--raised)" stroke="var(--border)" />
          <circle cx="32" cy="32" r="14" fill="none" stroke="var(--border)" />
          <line
            x1="32"
            y1="23"
            x2="32"
            y2="14"
            stroke="var(--text)"
            strokeWidth="3"
            strokeLinecap="round"
            transform={`rotate(${turn} 32 32)`}
          />
        </svg>
      </div>
      <span className="text-sm tabular-nums">{text}</span>
    </div>
  );
}
