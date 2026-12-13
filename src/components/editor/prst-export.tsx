"use client";

import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

import { presetToPrst, prstName, readTemplate } from "@/lib/preset/prst-export";
import type { PresetData } from "@/lib/preset/schema";

/** Пустой патч пользователя хранится только в его браузере. */
const STORE = "prst-template";

interface PrstExportProps {
  preset: PresetData;
  onMessage: (text: string) => void;
}

export function PrstExport({ preset, onMessage }: PrstExportProps) {
  const t = useTranslations("presets.prst");
  const input = useRef<HTMLInputElement>(null);
  const [saved, setSaved] = useState("");

  function download(template: Uint8Array) {
    const blob = new Blob([presetToPrst(preset, template)], { type: "application/octet-stream" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${prstName(preset.name).replace(/[\\/:*?"<>|]/g, "_")}.prst`;
    link.click();
    URL.revokeObjectURL(link.href);
    setSaved(link.download);
  }

  function start() {
    const template = readTemplate(localStorage.getItem(STORE) ?? "");
    if (typeof template === "string") input.current?.click();
    else download(template);
  }

  async function pick(file: File) {
    // Настоящий патч — пара килобайт, большие файлы даже не читаем
    const text = file.size < 100_000 ? await file.text() : "";
    const template = readTemplate(text);
    if (typeof template === "string") return onMessage(t(template));
    localStorage.setItem(STORE, text);
    download(template);
  }

  return (
    <>
      <button type="button" className="key" onClick={start}>
        {t("button")}
      </button>
      <input
        ref={input}
        type="file"
        accept=".prst"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void pick(file);
        }}
      />
      <details className="order-last basis-full text-sm text-muted">
        <summary className="cursor-pointer py-1 font-mono text-xs">{t("about")}</summary>
        <p className="mt-1 max-w-prose">{t("note")}</p>
      </details>
      <p role="status" className="order-last basis-full text-sm font-semibold empty:hidden">
        {saved && t("done", { file: saved })}
      </p>
    </>
  );
}
