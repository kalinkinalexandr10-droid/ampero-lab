import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { use } from "react";

import { Chat } from "@/components/assistant/chat";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/assistant">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale, namespace: "assistant" });
  return { title: `${t("title")} — AmperoLab` };
}

export default function AssistantPage({ params }: PageProps<"/[locale]/assistant">) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("assistant");

  return (
    <div className="py-8">
      <h1 className="font-mono text-3xl font-bold tracking-tight">{t("title")}</h1>
      <p className="mt-2 max-w-2xl text-muted">{t("subtitle")}</p>
      <Chat />
    </div>
  );
}
