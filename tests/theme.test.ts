import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { resolveTheme } from "@/lib/theme";

const css = readFileSync("src/app/globals.css", "utf8");

/** Цвета из блока CSS с указанным селектором. */
function palette(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  const block = css.slice(start, css.indexOf("}", start));
  return Object.fromEntries(
    [...block.matchAll(/--([a-z]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]),
  );
}

// Формула контраста из WCAG 2.1
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe("тема", () => {
  it("тёмная по умолчанию, светлая только по выбору", () => {
    expect(resolveTheme(null)).toBe("dark");
    expect(resolveTheme("мусор")).toBe("dark");
    expect(resolveTheme("light")).toBe("light");
  });

  it.each([":root", ':root[data-theme="light"]'])("контраст WCAG AA в %s", (selector) => {
    const colors = palette(selector);
    for (const text of ["text", "muted", "accent"]) {
      for (const background of ["bg", "surface", "raised"]) {
        expect(contrast(colors[text], colors[background])).toBeGreaterThanOrEqual(4.5);
      }
    }
    expect(contrast(colors.ink, colors.accent)).toBeGreaterThanOrEqual(4.5);
  });
});
