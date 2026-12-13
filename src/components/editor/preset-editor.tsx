"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState, type ChangeEvent } from "react";

import { createHistory, record, type HistoryAction } from "@/lib/preset/history";
import {
  decodeShare,
  emptyPreset,
  encodeShare,
  NAME_MAX,
  NOTES_MAX,
  parsePreset,
  parseTags,
  toChain,
  toSim,
  type PresetData,
} from "@/lib/preset/schema";
import { usePresets, type Preset } from "@/store/presets";

import { Player } from "./player";
import { PrstExport } from "./prst-export";
import { PresetCard } from "./preset-card";
import { Simulator } from "./simulator";

const field = "w-full rounded-md border border-border bg-bg px-3 py-2 text-sm";
const SHARE_PREFIX = "#preset=";

const dataOf = (preset: Preset): PresetData => {
  const data: PresetData & { id?: string } = { ...preset };
  delete data.id;
  return data;
};

export function PresetEditor() {
  const t = useTranslations("presets");
  const { presets, currentId, add, open } = usePresets();
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);

  useEffect(() => {
    async function start() {
      await usePresets.persist.rehydrate();
      // Пресет из ссылки добавляется копией в библиотеку
      if (location.hash.startsWith(SHARE_PREFIX)) {
        const data = decodeShare(location.hash.slice(SHARE_PREFIX.length));
        history.replaceState(null, "", location.pathname);
        if (data) usePresets.getState().add(data);
        setMessage(t(data ? "imported" : "badLink"));
      }
      setReady(true);
    }
    void start();
  }, [t]);

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const data = parsePreset(await file.text());
    if (data) add(data);
    setMessage(t(data ? "imported" : "badFile"));
  }

  if (!ready) return <p className="label mt-8">{t("loading")}</p>;

  const current = presets.find((preset) => preset.id === currentId);
  const tags = [...new Set(presets.flatMap((preset) => preset.tags))].sort();
  const activeTag = tag && tags.includes(tag) ? tag : null;
  const needle = query.trim().toLowerCase();
  const shown = presets.filter(
    (preset) =>
      (!activeTag || preset.tags.includes(activeTag)) &&
      [preset.name, preset.author, ...preset.tags].join(" ").toLowerCase().includes(needle),
  );

  return (
    <>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[16rem_minmax(0,1fr)] print:hidden">
        <aside className="panel p-3">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="key key-primary"
              onClick={() => add(emptyPreset(t("newName")))}
            >
              {t("new")}
            </button>
            <label className="key cursor-pointer focus-within:outline-2 focus-within:outline-accent">
              {t("import")}
              <input
                type="file"
                accept=".json,application/json"
                className="sr-only"
                onChange={importFile}
              />
            </label>
          </div>
          <p role="status" className="label mt-3">
            {message}
          </p>
          {presets.length > 0 && (
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("search")}
              aria-label={t("search")}
              className={`${field} mt-2`}
            />
          )}
          {tags.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1">
              {tags.map((item) => (
                <li key={item}>
                  <button
                    type="button"
                    aria-pressed={activeTag === item}
                    onClick={() => setTag(activeTag === item ? null : item)}
                    className="rounded border border-border px-2 py-1 font-mono text-xs text-muted aria-pressed:border-accent aria-pressed:text-accent"
                  >
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <ul className="mt-3 max-h-96 overflow-y-auto">
            {shown.map((preset) => (
              <li key={preset.id}>
                <button
                  type="button"
                  aria-current={preset.id === currentId}
                  onClick={() => open(preset.id)}
                  className="w-full rounded px-2 py-2 text-left hover:bg-raised aria-[current=true]:bg-raised aria-[current=true]:text-accent"
                >
                  <span className="block truncate font-mono text-sm font-bold">
                    {preset.name || t("untitled")}
                  </span>
                  <span className="label block truncate">{preset.tags.join(", ")}</span>
                </button>
              </li>
            ))}
          </ul>
          {presets.length > 0 && shown.length === 0 && <p className="label">{t("notFound")}</p>}
          <p className="label mt-3 border-t border-border pt-3">{t("local")}</p>
        </aside>

        {current ? (
          <Draft key={current.id} preset={current} onMessage={setMessage} />
        ) : (
          <p className="panel dots p-8 text-center text-muted">{t("empty")}</p>
        )}
      </div>
      {current && <PresetCard preset={current} />}
    </>
  );
}

/** Редактирование одного пресета. Всё сохраняется сразу, ошибки откатываются отменой. */
function Draft({ preset, onMessage }: { preset: Preset; onMessage: (text: string) => void }) {
  const t = useTranslations("presets");
  const { add, update, remove } = usePresets();
  const [chain, setChain] = useState(() => createHistory(toSim(preset.chain)));
  const [tagText, setTagText] = useState(preset.tags.join(", "));
  const [confirmDelete, setConfirmDelete] = useState(false);

  const change = (patch: Partial<PresetData>) => update(preset.id, patch);

  function dispatch(action: HistoryAction) {
    const next = record(chain, action, Date.now());
    setChain(next);
    if (next.present.slots !== chain.present.slots) change({ chain: toChain(next.present) });
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      // В текстовых полях Ctrl+Z отменяет набор, а не цепочку
      const target = event.target as HTMLElement;
      if (!(event.ctrlKey || event.metaKey) || target.closest("input, textarea")) return;
      const key = event.key.toLowerCase();
      const redo = key === "y" || (key === "z" && event.shiftKey);
      if (!redo && key !== "z") return;
      event.preventDefault();
      dispatch({ type: redo ? "redo" : "undo" });
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function download() {
    const blob = new Blob([JSON.stringify(dataOf(preset), null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${preset.name.replace(/[\\/:*?"<>|]/g, "_") || "preset"}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  async function copyLink() {
    const url = `${location.origin}${location.pathname}${SHARE_PREFIX}${encodeShare(dataOf(preset))}`;
    try {
      await navigator.clipboard.writeText(url);
      onMessage(t("linkCopied"));
    } catch {
      onMessage(t("linkFailed"));
    }
  }

  return (
    <div className="min-w-0 space-y-4">
      <div className="panel grid items-end gap-x-5 gap-y-3 p-4 sm:grid-cols-[minmax(0,1fr)_14rem]">
        <label className="label min-w-0">
          {t("name")}
          <input
            value={preset.name}
            maxLength={NAME_MAX}
            onChange={(event) => change({ name: event.target.value })}
            className={`${field} mt-1 font-mono text-lg font-bold text-text`}
          />
        </label>
        <label className="label">
          {t("level", { value: preset.level })}
          <input
            type="range"
            min={0}
            max={100}
            value={preset.level}
            onChange={(event) => change({ level: Number(event.target.value) })}
            className="mt-3 block w-full accent-[var(--accent)]"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="flex gap-2">
          <button
            type="button"
            className="key"
            disabled={!chain.past.length}
            onClick={() => dispatch({ type: "undo" })}
          >
            ↶ {t("undo")}
          </button>
          <button
            type="button"
            className="key"
            disabled={!chain.future.length}
            onClick={() => dispatch({ type: "redo" })}
          >
            ↷ {t("redo")}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="key"
            onClick={() =>
              add({
                ...dataOf(preset),
                name: t("copyName", { name: preset.name }).slice(0, NAME_MAX),
              })
            }
          >
            {t("duplicate")}
          </button>
          <button type="button" className="key" onClick={copyLink}>
            {t("link")}
          </button>
          <button type="button" className="key" onClick={() => window.print()}>
            {t("print")}
          </button>
        </div>
        <button
          type="button"
          className="key ml-auto"
          onClick={() => (confirmDelete ? remove(preset.id) : setConfirmDelete(true))}
          onBlur={() => setConfirmDelete(false)}
        >
          {t(confirmDelete ? "confirmDelete" : "delete")}
        </button>
      </div>

      <Simulator
        sim={chain.present}
        dispatch={dispatch}
        header={<p className="font-mono text-sm font-bold">{preset.name || t("untitled")}</p>}
        note={t("note")}
      />

      <Player chain={preset.chain} level={preset.level} />

      <section className="panel p-4">
        <h2 className="font-mono text-sm font-bold">{t("files")}</h2>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <PrstExport preset={dataOf(preset)} onMessage={onMessage} />
          <button type="button" className="key" onClick={download}>
            {t("export")}
          </button>
        </div>
      </section>

      <section className="panel p-4">
        <h2 className="font-mono text-sm font-bold">{t("about")}</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="label">
            {t("author")}
            <input
              value={preset.author}
              maxLength={NAME_MAX}
              onChange={(event) => change({ author: event.target.value })}
              className={`${field} mt-1 text-text`}
            />
          </label>
          <label className="label">
            {t("tags")}
            <input
              value={tagText}
              onChange={(event) => {
                setTagText(event.target.value);
                change({ tags: parseTags(event.target.value) });
              }}
              placeholder={t("tagsHint")}
              className={`${field} mt-1 text-text`}
            />
          </label>
          <label className="label sm:col-span-2">
            {t("notes")}
            <textarea
              value={preset.notes}
              maxLength={NOTES_MAX}
              rows={2}
              onChange={(event) => change({ notes: event.target.value })}
              className={`${field} mt-1 text-text`}
            />
          </label>
        </div>
      </section>
    </div>
  );
}
