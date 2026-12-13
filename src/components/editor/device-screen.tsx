"use client";

import { useTranslations } from "next-intl";

import { findModel } from "@/lib/simulator/catalog";
import { slotName, SLOTS_PER_LINE, type SimAction, type SimState } from "@/lib/simulator/state";

import { blockColor, BlockIcon } from "./block-icon";
import { tour } from "./tour";

interface DeviceScreenProps {
  sim: SimState;
  dispatch: (action: SimAction) => void;
  highlight?: string | null;
}

const chip = "rounded-md border border-border px-2 py-1 tabular-nums";

/** Рисунок экрана Ampero II Stage по фото: экран патча и экран цепочки. */
export function DeviceScreen({ sim, dispatch, highlight = null }: DeviceScreenProps) {
  const t = useTranslations("device");
  const chainView = sim.screen === "chain";

  const renderSlot = (slot: number) => {
    const block = sim.slots[slot];
    const type = block && findModel(block.model).type;
    const color = type && block.on ? blockColor(type) : "var(--muted)";

    return (
      <li key={slot} {...tour(`slot:${slotName(slot)}`, highlight)} className="rounded">
        <button
          type="button"
          onClick={() => dispatch({ type: "select", slot })}
          aria-pressed={sim.selected === slot}
          aria-label={`${slotName(slot)}: ${type ?? "+"}`}
          style={{ color, borderColor: block ? color : undefined }}
          className="flex size-10 flex-col items-center justify-center rounded border border-border aria-pressed:ring-2 aria-pressed:ring-accent sm:size-14"
        >
          {type ? (
            <>
              <span className="text-[8px] font-semibold sm:text-[10px]">{type}</span>
              <BlockIcon type={type} />
            </>
          ) : (
            <span className="text-xl text-muted">+</span>
          )}
        </button>
      </li>
    );
  };

  const line = (index: number) => (
    <ol className="flex gap-1 sm:gap-2">
      {Array.from({ length: SLOTS_PER_LINE }, (_, i) => renderSlot(index * SLOTS_PER_LINE + i))}
    </ol>
  );

  return (
    <div className="panel min-w-0 p-3">
      {/* Экран прибора всегда тёмный, даже в светлой теме сайта */}
      <div className="device-screen mx-auto flex max-w-2xl flex-col gap-3 overflow-x-auto rounded-md border-8 border-edge bg-bg p-3 text-text sm:aspect-[5/3]">
        <div className="flex items-center gap-2 font-mono text-xs">
          <button
            type="button"
            {...tour("device:mode", highlight)}
            onClick={() => dispatch({ type: "screen", screen: chainView ? "patch" : "chain" })}
            aria-label={t("mode")}
            className="size-9 rounded-md border border-accent text-lg font-bold text-accent"
          >
            {chainView ? "P" : "S"}
          </button>
          <p {...tour("device:info", highlight)} className="flex gap-1 rounded-md">
            {chainView && <span className={chip}>A28-4</span>}
            <span className={chip}>♩ 120</span>
            <span className={chip}>🔊 100</span>
          </p>
          {chainView && (
            <p {...tour("device:load", highlight)} className={`${chip} ml-auto`}>
              {t("load")} 99%
            </p>
          )}
        </div>

        {chainView ? (
          <div
            {...tour("chain", highlight)}
            className="m-auto flex w-max flex-col gap-3 rounded-lg"
          >
            <div className="flex items-center gap-2">
              <span className="w-8 text-xs text-muted">{t("input")}</span>
              {line(0)}
              <span className="w-8" />
            </div>
            <div className="flex items-center gap-2">
              <span className="w-8" />
              {line(1)}
              <span className="w-8 text-xs text-muted">{t("output")}</span>
            </div>
          </div>
        ) : (
          <>
            <div
              {...tour("device:number", highlight)}
              className="flex flex-1 items-center justify-between rounded-lg py-4"
            >
              <span className="text-3xl text-accent" aria-hidden="true">
                ‹
              </span>
              <p className="text-center">
                <span className="block font-mono text-5xl font-bold sm:text-8xl">A28-4</span>
                <span className="text-sm text-muted">{t("patchName")}</span>
              </p>
              <span className="text-3xl text-accent" aria-hidden="true">
                ›
              </span>
            </div>
            <ul
              {...tour("device:quick", highlight)}
              aria-label={t("quick")}
              className="grid grid-cols-3 gap-2 rounded-lg text-center text-sm"
            >
              {[1, 2, 3].map((knob) => (
                <li key={knob} className="border-y border-accent py-2">
                  {t("off")}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <div aria-hidden="true" className="mx-auto mt-4 flex max-w-2xl justify-around">
        {[1, 2, 3].map((knob) => (
          <span
            key={knob}
            className="size-12 rounded-full border border-border bg-raised shadow-[0_4px_0_var(--edge)]"
          />
        ))}
      </div>
      <p className="label px-1 pt-4">{t("simplified")}</p>
    </div>
  );
}
