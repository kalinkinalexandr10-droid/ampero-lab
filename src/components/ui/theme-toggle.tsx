"use client";

import { useSyncExternalStore } from "react";

import { resolveTheme, THEME_KEY, type Theme } from "@/lib/theme";

// Текущая тема хранится в атрибуте <html data-theme>, следим за ним
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const readTheme = () => resolveTheme(document.documentElement.dataset.theme ?? null);
const serverTheme = (): Theme => "dark";

export function ThemeToggle({ labels }: { labels: Record<Theme, string> }) {
  const theme = useSyncExternalStore(subscribe, readTheme, serverTheme);
  const next: Theme = theme === "dark" ? "light" : "dark";

  function toggle() {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // приватный режим: тема просто не запомнится
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={labels[next]}
      title={labels[next]}
      className="key w-10 px-0"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        {next === "light" ? (
          <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5" />
        ) : (
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.500 10.500z" />
        )}
      </svg>
    </button>
  );
}
