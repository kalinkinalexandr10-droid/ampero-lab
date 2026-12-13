import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";

import { HomeSections } from "@/components/ui/home-sections";
import { Pedalboard } from "@/components/ui/pedalboard";

export default function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("home");

  return (
    <div className="py-10 sm:py-16">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div>
          <h1 className="font-mono text-3xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">
            {t("title")}
          </h1>
          <p className="mt-5 max-w-xl text-lg text-pretty text-muted">{t("subtitle")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={`/${locale}/learn/overview`} className="key key-primary min-h-12 px-5">
              {t("start")} →
            </a>
            <a href={`/${locale}/editor`} className="key min-h-12 px-5">
              {t("editor")}
            </a>
          </div>
        </div>
        <Pedalboard
          labels={{ title: t("board.title"), hint: t("board.hint"), clean: t("board.clean") }}
        />
      </div>
      <HomeSections locale={locale} />
    </div>
  );
}
