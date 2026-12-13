import { useTranslations } from "next-intl";

import { blockColor, BlockIcon } from "@/components/editor/block-icon";

/** Что есть на сайте: у каждого раздела — кусочек того, что за ним стоит. */
export function HomeSections({ locale }: { locale: string }) {
  const t = useTranslations("home.sections");

  const previews = {
    editor: (
      <span className="flex items-center gap-1.5">
        {(["DRV", "AMP", "CAB", "DLY", "RVB"] as const).map((type) => (
          <span
            key={type}
            style={{ color: blockColor(type) }}
            className="flex size-11 items-center justify-center rounded-md border border-border bg-bg"
          >
            <BlockIcon type={type} />
          </span>
        ))}
      </span>
    ),
    guitar: (
      // Шесть струн над двумя звукоснимателями
      <svg viewBox="0 0 160 48" className="h-12 w-40 text-muted" fill="none">
        <g className="fill-bg stroke-border" strokeWidth="1.5">
          <rect x="34" y="3" width="22" height="42" rx="4" />
          <rect x="104" y="3" width="22" height="42" rx="4" />
        </g>
        {[9, 15, 21, 27, 33, 39].map((y, i) => (
          <path key={y} d={`M0 ${y}H160`} stroke="currentColor" strokeWidth={1.6 - i * 0.2} />
        ))}
      </svg>
    ),
    learn: (
      <span className="flex gap-1.5 font-mono text-sm font-bold text-muted">
        {[1, 2, 3, 4, 5].map((step) => (
          <span
            key={step}
            className="flex size-9 items-center justify-center rounded-md border border-border bg-bg"
          >
            {step}
          </span>
        ))}
      </span>
    ),
    assistant: (
      <span className="inline-block max-w-64 rounded-md border border-border bg-bg px-3 py-2 text-sm text-muted">
        {t("assistant.sample")}
      </span>
    ),
  };

  return (
    <section className="mt-14">
      <h2 className="font-mono text-xl font-bold">{t("title")}</h2>
      <ul className="panel mt-4 divide-y divide-border">
        {(["editor", "guitar", "learn", "assistant"] as const).map((id) => (
          <li key={id}>
            <a
              href={`/${locale}/${id}`}
              className="group grid items-center gap-x-6 gap-y-3 p-4 hover:bg-raised sm:grid-cols-[minmax(0,1fr)_auto] sm:p-5"
            >
              <span>
                <span className="block font-mono font-bold group-hover:text-accent">
                  {t(`${id}.title`)} →
                </span>
                <span className="mt-1 block max-w-lg text-muted">{t(`${id}.text`)}</span>
              </span>
              <span aria-hidden="true">{previews[id]}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
