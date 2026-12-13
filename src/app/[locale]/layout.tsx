import type { Metadata } from "next";
import { Golos_Text, JetBrains_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { LocaleSwitcher } from "@/components/ui/locale-switcher";
import { MainNav } from "@/components/ui/main-nav";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { routing } from "@/i18n/routing";
import { themeScript } from "@/lib/theme";

import "../globals.css";

const golos = Golos_Text({ variable: "--font-golos", subsets: ["latin", "cyrillic"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin", "cyrillic"] });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "meta" });
  return { title: t("title"), description: t("description") };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <html
      lang={locale}
      className={`${golos.variable} ${jetbrains.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-bg font-sans text-text">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:m-2 focus:rounded focus:bg-surface focus:px-3 focus:py-2"
        >
          {t("header.skip")}
        </a>
        <header className="border-b border-border bg-surface print:hidden">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 sm:px-6">
            <a href={`/${locale}`} className="flex items-center gap-2.5 font-mono font-bold">
              {/* Значок: ножной переключатель сверху */}
              <svg viewBox="0 0 32 32" className="size-7 text-accent" aria-hidden="true">
                <path
                  d="M16 2 28 9v14l-12 7L4 23V9z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <circle cx="16" cy="16" r="6" fill="currentColor" />
              </svg>
              AmperoLab
            </a>
            <MainNav
              items={["editor", "guitar", "learn", "assistant"].map((id) => ({
                href: `/${locale}/${id}`,
                label: t(`header.${id}`),
              }))}
            />
            <div className="flex items-center gap-2">
              <LocaleSwitcher current={locale} label={t("header.language")} />
              <ThemeToggle
                labels={{ light: t("header.lightTheme"), dark: t("header.darkTheme") }}
              />
            </div>
          </div>
        </header>
        <main id="content" className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
          <NextIntlClientProvider>{children}</NextIntlClientProvider>
        </main>
        <footer className="mt-10 border-t border-border print:hidden">
          <p className="label mx-auto max-w-6xl px-4 py-5 sm:px-6">{t("footer.disclaimer")}</p>
        </footer>
      </body>
    </html>
  );
}
