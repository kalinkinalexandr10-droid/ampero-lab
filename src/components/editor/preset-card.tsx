import { useTranslations } from "next-intl";

import { findModel, isShown, knobText } from "@/lib/simulator/catalog";
import { slotName } from "@/lib/simulator/state";
import type { Preset } from "@/store/presets";

/** Лист для ручного переноса пресета в процессор. Виден только при печати. */
export function PresetCard({ preset }: { preset: Preset }) {
  const t = useTranslations("presets");
  const chain = [...preset.chain].sort((a, b) => a.slot - b.slot);

  return (
    <section className="hidden text-sm print:block">
      <h2 className="font-mono text-2xl font-bold">{preset.name || t("untitled")}</h2>
      <p className="mt-1">
        {[
          preset.author && `${t("author")}: ${preset.author}`,
          preset.tags.join(", "),
          t("level", { value: preset.level }),
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {preset.notes && <p className="mt-2 whitespace-pre-wrap">{preset.notes}</p>}
      <table className="mt-4 w-full border-collapse text-left">
        <thead>
          <tr className="border-b-2 border-black">
            <th className="py-1 pr-3">{t("card.slot")}</th>
            <th className="py-1 pr-3">{t("card.block")}</th>
            <th className="py-1 pr-3">{t("card.state")}</th>
            <th className="py-1">{t("card.params")}</th>
          </tr>
        </thead>
        <tbody>
          {chain.map((block) => (
            <tr key={block.slot} className="break-inside-avoid border-b border-black/30 align-top">
              <td className="py-2 pr-3 font-mono font-bold">{slotName(block.slot)}</td>
              <td className="py-2 pr-3">
                {block.type} · {findModel(block.model).name}
              </td>
              <td className="py-2 pr-3">{t(block.on ? "card.on" : "card.off")}</td>
              <td className="py-2">
                {findModel(block.model)
                  .params.filter((param) => isShown(param, block.values))
                  .map((param) => {
                    const value = block.values[param.id] ?? param.default;
                    const text =
                      typeof value === "boolean"
                        ? t(value ? "card.on" : "card.off")
                        : knobText("off" in param || "unit" in param ? param : {}, value);
                    return `${param.label} ${text}`;
                  })
                  .join(", ")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!chain.length && <p className="mt-3">{t("card.emptyChain")}</p>}
    </section>
  );
}
