import { routing } from "@/i18n/routing";

export function LocaleSwitcher({ current, label }: { current: string; label: string }) {
  return (
    <nav aria-label={label} className="flex rounded-md border border-border p-0.5">
      {routing.locales.map((locale) => (
        // Обычная ссылка: полная перезагрузка, чтобы тема и <html lang> применились заново
        <a
          key={locale}
          href={`/${locale}`}
          hrefLang={locale}
          aria-current={locale === current ? "page" : undefined}
          className="flex min-h-8 items-center rounded px-2.5 font-mono text-xs text-muted uppercase hover:text-text aria-[current=page]:bg-accent aria-[current=page]:font-bold aria-[current=page]:text-ink"
        >
          {locale}
        </a>
      ))}
    </nav>
  );
}
