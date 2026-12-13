import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { use } from "react";

import { PresetEditor } from "@/components/editor/preset-editor";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/editor">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale, namespace: "presets" });
  return { title: `${t("title")} — AmperoLab` };
}

export default function EditorPage({ params }: PageProps<"/[locale]/editor">) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("presets");

  return (
    <div className="py-8 print:py-0">
      <h1 className="font-mono text-3xl font-bold tracking-tight print:hidden">{t("title")}</h1>
      <PresetEditor />
    </div>
  );
}
