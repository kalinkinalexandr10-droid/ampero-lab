export type Theme = "dark" | "light";

export const THEME_KEY = "theme";

/** Тёмная тема по умолчанию: светлая только если её явно выбрали. */
export function resolveTheme(stored: string | null): Theme {
  return stored === "light" ? "light" : "dark";
}

// Выполняется в <head> до первой отрисовки, чтобы страница не мигала тёмной темой
export const themeScript = `try{if(localStorage.getItem("${THEME_KEY}")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;
