import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { use } from "react";

import { LessonList } from "@/components/tutorial/lesson-list";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/learn">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale, namespace: "learn" });
  return { title: `${t("title")} — AmperoLab` };
}

export default function LearnPage({ params }: PageProps<"/[locale]/learn">) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("learn");

  return (
    <div className="max-w-4xl py-10">
      <h1 className="font-mono text-3xl font-bold tracking-tight">{t("title")}</h1>
      <p className="mt-3 max-w-xl text-muted">{t("subtitle")}</p>
      <LessonList locale={locale} />
    </div>
  );
}
