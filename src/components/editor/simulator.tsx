"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { BLOCK_TYPES, findModel, MODELS } from "@/lib/simulator/catalog";
import {
  currentBlock,
  currentType,
  slotName,
  type SimAction,
  type SimState,
} from "@/lib/simulator/state";

import { blockColor } from "./block-icon";
import { Chain } from "./chain";
import { Params } from "./params";
import { tour } from "./tour";

interface SimulatorProps {
  sim: SimState;
  dispatch: (action: SimAction) => void;
  highlight?: string | null;
  /** Замена шапки с номером патча и кнопкой сохранения. */
  header?: ReactNode;
  note?: string;
}

const listButton =
  "w-full rounded px-2 py-1.5 text-left font-mono text-xs text-muted enabled:hover:text-text disabled:opacity-40 aria-pressed:bg-raised aria-pressed:text-accent";

export function Simulator({ sim, dispatch, highlight = null, header, note }: SimulatorProps) {
  const t = useTranslations("editor");
  const block = currentBlock(sim);
  const type = currentType(sim);
  const selected = sim.selected;

  return (
    <div className="panel min-w-0 overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-border px-3 py-2.5">
        {header ?? (
          <>
            <p {...tour("patch", highlight)} className="rounded font-mono text-sm">
              <span className="font-bold text-accent">A01-1</span> {t("patchName")}
              {sim.dirty && <span className="text-accent"> *</span>}
            </p>
            <button
              type="button"
              {...tour("save", highlight)}
              onClick={() => dispatch({ type: "save" })}
              className="key"
            >
              {t("save")}
            </button>
          </>
        )}
      </div>

      <div className="bg-bg p-2">
        <Chain sim={sim} dispatch={dispatch} highlight={highlight} />
      </div>

      <div className="grid border-t border-border sm:grid-cols-[7rem_10rem_1fr] sm:divide-x sm:divide-border">
        <ul {...tour("categories", highlight)} className="flex flex-wrap gap-1 p-2 sm:block">
          {[null, ...BLOCK_TYPES].map((item) => (
            <li key={item ?? "none"}>
              <button
                type="button"
                {...tour(`category:${item ?? "NONE"}`, highlight)}
                disabled={selected === null}
                aria-pressed={selected !== null && type === item}
                onClick={() => dispatch({ type: "category", block: item })}
                className={listButton}
              >
                <span
                  aria-hidden="true"
                  className="mr-2 inline-block h-3 w-1 rounded-sm align-middle"
                  style={{ background: item ? blockColor(item) : "var(--border)" }}
                />
                {item ?? "NONE"}
              </button>
            </li>
          ))}
        </ul>

        <ul {...tour("models", highlight)} className="p-2">
          {MODELS.filter((model) => model.type === type).map((model) => (
            <li key={model.id}>
              <button
                type="button"
                {...tour(`model:${model.id}`, highlight)}
                aria-pressed={block?.model === model.id}
                onClick={() => dispatch({ type: "model", model: model.id })}
                className={listButton}
              >
                {model.name}
              </button>
            </li>
          ))}
        </ul>

        <div {...tour("params", highlight)} className="min-h-44 p-3">
          {block && selected !== null ? (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-sm font-bold">
                  {slotName(selected)} · {findModel(block.model).name}
                </p>
                <span {...tour("move", highlight)} className="flex gap-2 rounded">
                  <button
                    type="button"
                    className="key min-h-8 px-2 text-xs"
                    disabled={selected === 0}
                    onClick={() => dispatch({ type: "move", from: selected, to: selected - 1 })}
                  >
                    ← {t("moveLeft")}
                  </button>
                  <button
                    type="button"
                    className="key min-h-8 px-2 text-xs"
                    disabled={selected === sim.slots.length - 1}
                    onClick={() => dispatch({ type: "move", from: selected, to: selected + 1 })}
                  >
                    {t("moveRight")} →
                  </button>
                </span>
              </div>
              <Params block={block} dispatch={dispatch} highlight={highlight} />
            </>
          ) : (
            <p className="label">{selected === null ? t("selectHint") : t("typeHint")}</p>
          )}
        </div>
      </div>
      <p className="label border-t border-border px-3 py-2">{note ?? t("simplified")}</p>
    </div>
  );
}
