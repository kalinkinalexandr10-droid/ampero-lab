// Просмотр и сравнение пресетов:
//   node tools/prst-dump.mts один.prst            — разделы и байты
//   node tools/prst-dump.mts до.prst после.prst   — только отличия
import { readFileSync } from "node:fs";

import { readPrst, sections } from "../src/lib/preset/prst.ts";

const hex = (byte: number | undefined) => byte?.toString(16).padStart(2, "0") ?? "--";
const [first, second] = process.argv.slice(2).map((path) => readPrst(readFileSync(path, "latin1")));

if (!first) throw new Error("Укажите файл .prst");
const list = sections(first);
console.log(`байт: ${first.length}${second ? ` и ${second.length}` : ""}`);
console.log(list.map((s) => `раздел ${s.id}: с ${s.start}, ${s.data.length} байт`).join("\n"));

if (second) {
  // Номер раздела и место внутри него: так видно, какой параметр сдвинулся
  for (let i = 0; i < Math.max(first.length, second.length); i++) {
    if (first[i] === second[i]) continue;
    const section = list.findLast((s) => s.start <= i);
    const place = section ? `раздел ${section.id} +${i - section.start}` : "заголовок";
    console.log(`${i} (${place}): ${hex(first[i])} -> ${hex(second[i])}`);
  }
} else {
  for (let i = 0; i < first.length; i += 16) {
    const row = [...first.slice(i, i + 16)];
    const text = row.map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : ".")).join("");
    console.log(String(i).padStart(5), row.map(hex).join(" ").padEnd(47), text);
  }
}
