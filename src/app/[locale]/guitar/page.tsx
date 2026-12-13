import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { use } from "react";

import { GuitarStudio } from "@/components/guitar/guitar-studio";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/guitar">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale, namespace: "guitar" });
  return { title: `${t("title")} — AmperoLab` };
}

export default function GuitarPage({ params }: PageProps<"/[locale]/guitar">) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("guitar");

  return (
    <div className="py-8">
      <h1 className="font-mono text-3xl font-bold tracking-tight">{t("title")}</h1>
      <p className="mt-2 max-w-2xl text-muted">{t("subtitle")}</p>
      <GuitarStudio />
    </div>
  );
}
