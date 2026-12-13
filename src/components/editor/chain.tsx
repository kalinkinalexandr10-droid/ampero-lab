"use client";

import { useTranslations } from "next-intl";

import { findModel } from "@/lib/simulator/catalog";
import { slotName, SLOTS_PER_LINE, type SimAction, type SimState } from "@/lib/simulator/state";

import { blockColor, BlockIcon } from "./block-icon";
import { tour } from "./tour";

interface ChainProps {
  sim: SimState;
  dispatch: (action: SimAction) => void;
  highlight: string | null;
}

export function Chain({ sim, dispatch, highlight }: ChainProps) {
  const t = useTranslations("editor");

  const renderSlot = (slot: number) => {
    const block = sim.slots[slot];
    const type = block && findModel(block.model).type;
    const selected = sim.selected === slot;
    const color = type && block.on ? blockColor(type) : "var(--muted)";

    return (
      <li
        key={slot}
        {...tour(`slot:${slotName(slot)}`, highlight)}
        className="relative flex flex-col items-center gap-1.5 rounded-md"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          const from = Number(event.dataTransfer.getData("text/plain"));
          if (event.dataTransfer.getData("text/plain") && Number.isInteger(from))
            dispatch({ type: "move", from, to: slot });
        }}
      >
        <button
          type="button"
          draggable={!!block}
          onDragStart={(event) => event.dataTransfer.setData("text/plain", String(slot))}
          onClick={() => dispatch({ type: "select", slot })}
          aria-pressed={selected}
          aria-label={
            block
              ? `${slotName(slot)}: ${type}, ${findModel(block.model).name}`
              : `${slotName(slot)}: ${t("emptySlot")}`
          }
          style={{ color }}
          className={`corners flex size-16 flex-col items-center justify-center gap-0.5 rounded-md ${
            block
              ? "border border-border bg-raised shadow-[0_3px_0_var(--edge)]"
              : "border border-dashed border-border bg-bg hover:border-muted"
          }`}
        >
          {type ? (
            <>
              {/* Цветная планка сверху, как лампочка педали */}
              <span
                aria-hidden="true"
                className="absolute inset-x-2 top-0 h-[3px] rounded-b"
                style={{ background: block.on ? color : "var(--border)" }}
              />
              <span className="font-mono text-[10px] font-bold">{type}</span>
              <BlockIcon type={type} />
            </>
          ) : (
            <span className="font-mono text-xs text-muted" aria-hidden="true">
              {slotName(slot)}
            </span>
          )}
        </button>
        {block ? (
          <button
            type="button"
            {...tour(`power:${slotName(slot)}`, highlight)}
            onClick={() => dispatch({ type: "toggle", slot })}
            aria-pressed={block.on}
            aria-label={t("power", { slot: slotName(slot) })}
            style={{ color }}
            className="flex h-7 w-12 items-center justify-center rounded bg-surface"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M12 4v8M7.5 7a7 7 0 1 0 9 0" />
            </svg>
          </button>
        ) : (
          <span className="h-7" />
        )}
      </li>
    );
  };

  return (
    <div {...tour("chain", highlight)} className="dots overflow-x-auto rounded-md p-3">
      {[0, 1].map((line) => (
        <div key={line} className="flex min-w-max items-center gap-3 py-1">
          <span className="label w-4 pb-8 font-bold">{line ? "B" : "A"}</span>
          <div className="relative">
            {/* Сигнальный провод за блоками */}
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-8 h-0.5 bg-accent opacity-40"
            />
            <ol className="flex gap-2 sm:gap-3">
              {Array.from({ length: SLOTS_PER_LINE }, (_, i) =>
                renderSlot(line * SLOTS_PER_LINE + i),
              )}
            </ol>
          </div>
          <span className="label pb-8" aria-hidden="true">
            {line ? "OUT" : "↓"}
          </span>
        </div>
      ))}
    </div>
  );
}
