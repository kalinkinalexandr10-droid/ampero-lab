"use client";

import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

import type { AudioEngine } from "@/audio/engine";

/** Настоящая гитара через аудиовход: микрофон просим только по нажатию. */
export function LiveInput({ engine }: { engine: () => Promise<AudioEngine> }) {
  const t = useTranslations("player.input");
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [device, setDevice] = useState("");
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [denied, setDenied] = useState(false);
  const audio = useRef<AudioEngine | null>(null);

  async function connect(id: string) {
    setBusy(true);
    setDenied(false);
    try {
      audio.current = await engine();
      await audio.current.startInput(id);
      // Названия устройств браузер отдаёт только после разрешения
      const list = await navigator.mediaDevices.enumerateDevices();
      setDevices(list.filter((item) => item.kind === "audioinput"));
      setActive(true);
    } catch {
      audio.current?.stopInput();
      setActive(false);
      setDenied(true);
    } finally {
      setBusy(false);
    }
  }

  function disconnect() {
    audio.current?.stopInput();
    setActive(false);
  }

  return (
    <div className="mt-4 border-t border-border pt-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="label">{t("title")}</span>
        <button
          type="button"
          className="key"
          aria-pressed={active}
          disabled={busy}
          onClick={() => (active ? disconnect() : void connect(device))}
        >
          {active ? t("disconnect") : t("connect")}
        </button>
        {devices.length > 1 && (
          <label className="label flex min-w-0 items-center gap-2">
            {t("device")}
            <select
              value={device}
              onChange={(event) => {
                setDevice(event.target.value);
                if (active) void connect(event.target.value);
              }}
              className="max-w-56 rounded-md border border-border bg-bg px-2 py-1.5 text-text"
            >
              <option value="">—</option>
              {devices.map((item, i) => (
                <option key={item.deviceId} value={item.deviceId}>
                  {item.label || t("fallbackName", { n: i + 1 })}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <p role="status" className="label mt-2">
        {denied ? t("denied") : active ? t("active") : t("warning")}
      </p>
      {active && <p className="label mt-1">{t("warning")}</p>}
    </div>
  );
}
