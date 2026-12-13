"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import type { AudioEngine } from "@/audio/engine";
import { CHORDS, PHRASES, renderChord, renderPhrase, type Phrase } from "@/audio/guitar";
import { resolveGuitar } from "@/lib/guitar/catalog";
import type { PresetData } from "@/lib/preset/schema";
import { useGuitar } from "@/store/guitar";

import { LiveInput } from "./live-input";

/** Прослушивание: выбранная гитара играет через цепочку пресета. */
export function Player({ chain, level }: { chain: PresetData["chain"]; level: number }) {
  const t = useTranslations("player");
  const engine = useRef<AudioEngine | null>(null);
  const [playing, setPlaying] = useState(false);
  const [kind, setKind] = useState<Phrase>("chord");
  const [upstroke, setUpstroke] = useState(false);
  const [volume, setVolume] = useState(50);
  const [peak, setPeak] = useState(-60);
  const [failed, setFailed] = useState(false);
  const choice = useGuitar();
  const { model, pickups, position, tone } = choice;
  const guitarVolume = choice.volume;

  useEffect(() => {
    void useGuitar.persist.rehydrate();
    return () => engine.current?.close();
  }, []);

  useEffect(() => {
    engine.current?.setChain(chain, level);
  }, [chain, level]);

  useEffect(() => {
    engine.current?.setGuitar(guitarVolume, tone);
  }, [guitarVolume, tone]);

  // Переключили датчик или сменили гитару — повтор звучит уже по-новому
  useEffect(() => {
    if (!playing || !engine.current) return;
    // Volume и Tone сюда не входят: их меняет сам движок, без перезапуска фразы
    const setup = resolveGuitar({ model, pickups, position, tone: 100, volume: 100 });
    engine.current.play(renderPhrase(engine.current.rate, kind, setup), true);
  }, [playing, kind, model, pickups, position]);

  useEffect(() => {
    // Индикатор живёт, пока есть движок: аккорд звучит и без повтора
    const timer = setInterval(() => {
      if (engine.current) setPeak(Math.round(engine.current.peak()));
    }, 80);
    return () => clearInterval(timer);
  }, []);

  /** Движок грузим только по нажатию: страница открывается без него. */
  async function ready() {
    if (!engine.current) {
      const { AudioEngine } = await import("@/audio/engine");
      engine.current = new AudioEngine();
    }
    engine.current.setVolume(volume);
    engine.current.setGuitar(guitarVolume, tone);
    engine.current.setChain(chain, level);
    await engine.current.resume();
    return engine.current;
  }

  async function start() {
    try {
      await ready();
      setPlaying(true);
    } catch {
      setFailed(true);
    }
  }

  async function chord(name: string) {
    try {
      const audio = await ready();
      setPlaying(false);
      audio.play(renderChord(audio.rate, name, resolveGuitar(choice), upstroke), false);
    } catch {
      setFailed(true);
    }
  }

  function stop() {
    engine.current?.stop();
    setPlaying(false);
  }

  return (
    <div className="panel p-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          className={`key min-w-28 ${playing ? "" : "key-primary"}`}
          onClick={() => (playing ? stop() : void start())}
        >
          {playing ? `■ ${t("stop")}` : `▶ ${t("play")}`}
        </button>
        <label className="label flex items-center gap-2">
          {t("signal")}
          <select
            value={kind}
            onChange={(event) => setKind(event.target.value as Phrase)}
            className="rounded-md border border-border bg-bg px-2 py-1.5 text-text"
          >
            {PHRASES.map((item) => (
              <option key={item} value={item}>
                {t(`phrases.${item}`)}
              </option>
            ))}
          </select>
        </label>
        <label className="label flex items-center gap-2">
          {t("volume")}
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={(event) => {
              const next = Number(event.target.value);
              setVolume(next);
              engine.current?.setVolume(next);
            }}
            className="w-32 accent-[var(--accent)]"
          />
        </label>
        <div
          role="meter"
          aria-label={t("meter")}
          aria-valuemin={-60}
          aria-valuemax={0}
          aria-valuenow={peak}
          className="h-3 min-w-32 flex-1 overflow-hidden rounded-sm border border-border bg-bg"
        >
          <div
            className="h-full origin-left"
            style={{
              transform: `scaleX(${(peak + 60) / 60})`,
              background: peak > -6 ? "var(--block-drv)" : "var(--block-mod)",
            }}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
        <span className="label mr-1">{t("chords")}</span>
        {Object.keys(CHORDS).map((name) => (
          <button
            key={name}
            type="button"
            className="key min-w-11"
            onClick={() => void chord(name)}
          >
            {name}
          </button>
        ))}
        <label className="label ml-2 flex min-h-10 items-center gap-2">
          <input
            type="checkbox"
            checked={upstroke}
            onChange={(event) => setUpstroke(event.target.checked)}
            className="size-4 accent-[var(--accent)]"
          />
          {t("upstroke")}
        </label>
      </div>

      <LiveInput engine={ready} />

      <p role="status" className="label mt-3">
        {failed ? t("failed") : t("note")}
      </p>
    </div>
  );
}
