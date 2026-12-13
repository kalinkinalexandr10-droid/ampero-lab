import { describe, expect, it } from "vitest";

import en from "@/i18n/en.json";
import ru from "@/i18n/ru.json";

/** Плоский список ключей словаря: «home.sections.editor.title». */
function keys(value: object, prefix = ""): string[] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === "object" ? keys(child, `${prefix}${key}.`) : [`${prefix}${key}`],
  );
}

describe("словари", () => {
  it("ru и en содержат одинаковые ключи", () => {
    expect(keys(en).sort()).toEqual(keys(ru).sort());
  });
});
