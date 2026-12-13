import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { use } from "react";

import { LessonPlayer } from "@/components/tutorial/lesson-player";
import { findLesson, LESSONS } from "@/lib/tutorial/lessons";

export const dynamicParams = false;

export function generateStaticParams() {
  return LESSONS.map((lesson) => ({ lesson: lesson.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/learn/[lesson]">): Promise<Metadata> {
  const { locale, lesson } = await params;
  if (!findLesson(lesson)) notFound();
  const t = await getTranslations({ locale, namespace: "lessons" });
  return { title: `${t(`${lesson}.title`)} — AmperoLab` };
}

export default function LessonPage({ params }: PageProps<"/[locale]/learn/[lesson]">) {
  const { locale, lesson } = use(params);
  setRequestLocale(locale);
  if (!findLesson(lesson)) notFound();
  const t = useTranslations();
  const number = LESSONS.findIndex((item) => item.id === lesson) + 1;

  return (
    <div className="py-6">
      <p className="label">
        <a href={`/${locale}/learn`} className="underline underline-offset-4 hover:text-text">
          {t("learn.back")}
        </a>
        {" / "}
        {t("learn.number", { current: number, total: LESSONS.length })}
      </p>
      <h1 className="mt-2 mb-5 font-mono text-2xl font-bold tracking-tight sm:text-3xl">
        {t(`lessons.${lesson}.title`)}
      </h1>
      <LessonPlayer key={lesson} lessonId={lesson} locale={locale} />
    </div>
  );
}
