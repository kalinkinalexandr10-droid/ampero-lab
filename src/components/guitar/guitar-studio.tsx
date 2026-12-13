"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { Player } from "@/components/editor/player";
import { Knob } from "@/components/ui/knob";
import {
  GUITARS,
  PICKUPS,
  resolveGuitar,
  type PickupKind,
  type Position,
  type Slot,
} from "@/lib/guitar/catalog";
import { useGuitar } from "@/store/guitar";
import { usePresets } from "@/store/presets";

import { GuitarDrawing } from "./guitar-drawing";

const field = "w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-text";
const KINDS: PickupKind[] = ["humbucker", "single", "p90"];
const BRANDS = [...new Set(GUITARS.map((guitar) => guitar.brand))];

export function GuitarStudio() {
  const t = useTranslations("guitar");
  const choice = useGuitar();
  const presets = usePresets((state) => state.presets);
  const [presetId, setPresetId] = useState("");
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    void useGuitar.persist.rehydrate();
    void usePresets.persist.rehydrate();
  }, []);

  const setup = resolveGuitar(choice);
  const { guitar, pickups, position, volume, tone } = setup;
  const preset = presets.find((item) => item.id === presetId);

  const describe = (parts: Position) =>
    parts
      .map(({ slot, split }) =>
        split && pickups[slot]?.kind === "humbucker"
          ? `${t(`slots.${slot}`)} (${t("split")})`
          : t(`slots.${slot}`),
      )
      .join(" + ");

  return (
    <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_26rem]">
      <div className="min-w-0 space-y-4">
        <div className="panel grid gap-3 p-4 sm:grid-cols-2">
          <label className="label sm:col-span-2">
            {t("model")}
            <select
              value={guitar.id}
              // Новая гитара приходит со своими датчиками
              onChange={(event) =>
                choice.set({ model: event.target.value, pickups: {}, position: 0 })
              }
              className={`${field} mt-1`}
            >
              {BRANDS.map((brand) => (
                <optgroup key={brand} label={brand}>
                  {GUITARS.filter((item) => item.brand === brand).map((item) => (
                    <option key={item.id} value={item.id}>
                      {brand} {item.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>

          {(Object.keys(pickups) as Slot[]).map((slot) => (
            <label key={slot} className="label">
              {t(`slots.${slot}`)}
              <select
                value={pickups[slot]!.id}
                onChange={(event) => choice.setPickup(slot, event.target.value)}
                className={`${field} mt-1`}
              >
                {KINDS.map((kind) => (
                  <optgroup key={kind} label={t(`kinds.${kind}`)}>
                    {PICKUPS.filter((item) => item.kind === kind).map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.brand} {item.name}
                        {item.active ? ` (${t("active")})` : ""}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
          ))}
        </div>

        <div className="panel p-4">
          <p className="label">{t("switch")}</p>
          <div role="group" aria-label={t("switch")} className="mt-2 flex flex-wrap gap-3">
            {guitar.positions.map((parts, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={i === position}
                onClick={() => choice.set({ position: i })}
                className={`key ${i === position ? "key-primary" : ""}`}
              >
                {i + 1}. {describe(parts)}
              </button>
            ))}
          </div>
          <div className="mt-4 flex gap-6">
            <Knob
              label="Volume"
              value={volume}
              min={0}
              max={100}
              step={1}
              onChange={(value) => choice.set({ volume: value })}
              onReset={() => choice.set({ volume: 100 })}
            />
            <Knob
              label="Tone"
              value={tone}
              min={0}
              max={100}
              step={1}
              onChange={(value) => choice.set({ tone: value })}
              onReset={() => choice.set({ tone: 100 })}
            />
          </div>
        </div>

        <label className="label block">
          {t("through")}
          <select
            value={preset ? presetId : ""}
            onChange={(event) => setPresetId(event.target.value)}
            className={`${field} mt-1`}
          >
            <option value="">{t("clean")}</option>
            {presets.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name || t("untitled")}
              </option>
            ))}
          </select>
        </label>
        <Player chain={preset?.chain ?? []} level={preset?.level ?? 50} />
      </div>

      <figure className="panel dots order-first p-3 lg:order-last">
        <button type="button" className="key mb-2 w-full" onClick={() => setZoom(!zoom)}>
          {t(zoom ? "whole" : "closer")}
        </button>
        <GuitarDrawing
          zoom={zoom}
          setup={setup}
          label={`${guitar.brand} ${guitar.name}, ${describe(guitar.positions[position])}`}
        />
        <figcaption className="label mt-2 text-center">
          <span className="block font-bold text-text">
            {guitar.brand} {guitar.name}
          </span>
          {(Object.keys(pickups) as Slot[]).map((slot) => (
            <span key={slot} className="block">
              {t(`slots.${slot}`)}: {pickups[slot]!.brand} {pickups[slot]!.name}
            </span>
          ))}
        </figcaption>
      </figure>
    </div>
  );
}
