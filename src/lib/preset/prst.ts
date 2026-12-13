// Разбор файла .prst из Ampero II Editor V1.5.1: base64 → JSON-список байтов → сжатие LZO1X.
// Подробности и открытые вопросы — docs/preset-format.md. Распаковщик написан по описанию формата LZO1X.

/** Настоящий патч занимает несколько килобайт; всё крупнее не наш файл. */
const SIZE_MAX = 1_000_000;

export function lzoDecompress(source: Uint8Array): Uint8Array {
  const out: number[] = [];
  let at = 0;
  const broken = () => new Error("Повреждённый поток LZO");
  const next = () => {
    if (at >= source.length) throw broken();
    return source[at++];
  };
  const literals = (count: number) => {
    for (let i = 0; i < count; i++) out.push(next());
  };
  const copy = (distance: number, length: number) => {
    let from = out.length - distance;
    if (from < 0 || out.length + length > SIZE_MAX) throw broken();
    for (let i = 0; i < length; i++) out.push(out[from++]);
  };
  // Длинные числа: каждый нулевой байт добавляет 255
  const long = (base: number) => {
    let byte = next();
    let sum = base;
    for (; byte === 0 && sum <= SIZE_MAX; byte = next()) sum += 255;
    return sum + byte;
  };

  /** Сколько литералов скопировала прошлая команда: от этого зависит смысл коротких команд. */
  let state = 0;
  if (source[0] > 17) {
    const count = next() - 17;
    literals(count);
    state = Math.min(count, 4);
  }
  for (;;) {
    const code = next();
    if (code < 16 && state === 0) {
      literals((code || long(15)) + 3);
      state = 4;
      continue;
    }
    let length: number;
    let distance: number;
    let tail = code & 3;
    if (code >= 64) {
      length = (code >> 5) + 1;
      distance = ((code >> 2) & 7) + (next() << 3) + 1;
    } else if (code >= 16) {
      const far = code < 32;
      const mask = far ? 7 : 31;
      length = (code & mask || long(mask)) + 2;
      const value = next() | (next() << 8);
      tail = value & 3;
      distance = (value >> 2) + (far ? 16384 + ((code & 8) << 11) : 1);
      if (far && distance === 16384) {
        if (at !== source.length) throw broken();
        return Uint8Array.from(out);
      }
    } else {
      length = state === 4 ? 3 : 2;
      distance = (code >> 2) + (next() << 2) + (state === 4 ? 2049 : 1);
    }
    copy(distance, length);
    literals(tail);
    state = tail;
  }
}

/** Содержимое файла .prst в виде распакованных байтов патча. */
export function readPrst(text: string): Uint8Array {
  if (text.length > SIZE_MAX) throw new Error("Слишком большой файл");
  const list: unknown = JSON.parse(atob(text.trim()));
  if (
    !Array.isArray(list) ||
    !list.every((byte) => Number.isInteger(byte) && byte >= 0 && byte <= 255)
  ) {
    throw new Error("Это не файл .prst");
  }
  return lzoDecompress(Uint8Array.from(list as number[]));
}

export interface Section {
  id: number;
  /** Смещение данных раздела в распакованном патче. */
  start: number;
  data: Uint8Array;
}

/** Патч состоит из разделов подряд: номер и длина (по 4 байта, младший первым), затем данные. */
export function sections(patch: Uint8Array): Section[] {
  const view = new DataView(patch.buffer, patch.byteOffset, patch.byteLength);
  const result: Section[] = [];
  let at = 0;
  while (at < patch.length) {
    if (at + 8 > patch.length) throw new Error("Обрезанный раздел");
    const id = view.getUint32(at, true);
    const start = at + 8;
    at = start + view.getUint32(at + 4, true);
    if (at > patch.length) throw new Error("Обрезанный раздел");
    result.push({ id, start, data: patch.subarray(start, at) });
  }
  return result;
}

/**
 * Сжатие LZO1X тем же приёмом, что у быстрого варианта lzo1x_1 (словарь на 16384 позиции):
 * на настоящих экспортах результат сверяется байт в байт.
 */
export function lzoCompress(source: Uint8Array): Uint8Array {
  // Дальние ссылки (больше 16 КБ назад) не нужны: патч меньше 8 КБ
  if (source.length > 0x4000) throw new Error("Слишком большой патч");
  const out: number[] = [];
  const word = (i: number) =>
    (source[i] | (source[i + 1] << 8) | (source[i + 2] << 16) | (source[i + 3] << 24)) >>> 0;
  const dictionary = new Uint16Array(1 << 14);
  const long = (rest: number) => {
    for (; rest > 255; rest -= 255) out.push(0);
    out.push(rest);
  };
  const literals = (from: number, count: number, last = false) => {
    if (count === 0) return;
    if (last && out.length === 0 && count <= 238) out.push(17 + count);
    // До трёх литералов помещаются в младшие биты предыдущей команды
    else if (count <= 3) out[out.length - 2] |= count;
    else if (count <= 18) out.push(count - 3);
    else {
      out.push(0);
      long(count - 18);
    }
    for (let i = from; i < from + count; i++) out.push(source[i]);
  };

  const end = source.length - 20;
  let written = 0;
  let at = 4;
  at += 1 + (at >> 5);
  while (at < end) {
    const value = word(at);
    const slot = Math.imul(0x1824429d, value) >>> 18;
    const found = dictionary[slot];
    dictionary[slot] = at;
    if (value !== word(found)) {
      at += 1 + ((at - written) >> 5);
      continue;
    }
    literals(written, at - written);
    let length = 4;
    // Длина растёт словами по 8 байт, как в оригинале: у конца данных проверка идёт после шага
    for (;;) {
      let same = 0;
      while (same < 8 && source[at + length + same] === source[found + length + same]) same++;
      length += same;
      if (same < 8 || at + length >= end) break;
    }
    let distance = at - found;
    at += length;
    written = at;
    distance -= 1;
    if (length <= 8 && distance < 0x800) {
      out.push(((length - 1) << 5) | ((distance & 7) << 2), distance >> 3);
    } else {
      if (length <= 33) out.push(32 | (length - 2));
      else {
        out.push(32);
        long(length - 33);
      }
      out.push((distance << 2) & 255, (distance >> 6) & 255);
    }
  }
  literals(written, source.length - written, true);
  out.push(0x11, 0, 0);
  return Uint8Array.from(out);
}

/** Распакованный патч обратно в содержимое файла .prst. */
export function writePrst(patch: Uint8Array): string {
  return btoa(JSON.stringify([...lzoCompress(patch)]));
}

export const PRST_NAME_MAX = 16;
const SCENES = 5;

export interface PatchBlock {
  /** 0–5 линия A, 6–11 линия B. */
  slot: number;
  type: number;
  code: number;
  /** Ручки по порядку, как на экране редактора. */
  params: number[];
  on: boolean;
}

/**
 * Заполняет пустой патч: имя, блоки и их ручки (во всех пяти сценах одинаково), а если занята
 * линия B — ставит её следом за линией A. Расположение полей — docs/preset-format.md.
 */
export function buildPatch(
  empty: Uint8Array,
  name: string,
  blocks: PatchBlock[],
  volume?: number,
): Uint8Array {
  if (!/^[ -~]+$/.test(name) || name.length > PRST_NAME_MAX) {
    throw new Error("Имя патча: латиница, до 16 знаков");
  }
  const patch = empty.slice();
  const part = new Map(sections(patch).map((section) => [section.id, section.data]));
  const [names, lineB, chain, values, route, extra] = [1, 2, 4, 5, 6, 7].map((id) => {
    const data = part.get(id);
    if (!data) throw new Error("Это не патч Ampero II");
    return data;
  });
  // data — кусочки patch, поэтому запись идёт сразу в него
  names.set([...new TextEncoder().encode(name), 0], 4);
  const chainView = new DataView(chain.buffer, chain.byteOffset, chain.byteLength);
  const view = new DataView(values.buffer, values.byteOffset, values.byteLength);
  for (const block of blocks) {
    if (!Number.isInteger(block.slot) || block.slot < 0 || block.slot > 11) {
      throw new Error("Нет такого слота");
    }
    if (block.params.length > 25) throw new Error("У блока не больше 25 ручек");
    chain[12 + block.slot] = block.type;
    chainView.setUint32(24 + 4 * block.slot, block.code, true);
    for (let scene = 0; scene < SCENES; scene++) {
      const start = 1200 * scene + 100 * block.slot;
      block.params.forEach((value, i) => view.setFloat32(start + 4 * i, value, true));
      values[6000 + 12 * scene + block.slot] = block.on ? 1 : 0;
    }
  }
  // Бывают пустые патчи, где этот блок не заполнен (все байты ff): с ним патч на процессоре молчит
  const unset = extra.subarray(170, 266);
  if (unset.every((byte) => byte === 0xff)) {
    unset.fill(0);
    const floats = new DataView(extra.buffer, extra.byteOffset, extra.byteLength);
    for (let at = 218; at < 266; at += 4) floats.setFloat32(at, 600, true);
  }
  // Без этого линия B открывается отдельной цепочкой без входа и выхода
  if (blocks.some((block) => block.slot >= 6)) {
    lineB.fill(0, 3, 6);
    route.set([0, 0, 5, 0, 2, 0, 0, 0], 0);
    route.set([6, 0xff], 456);
  }
  // Громкость патча своя у каждой сцены
  if (volume !== undefined) {
    for (let scene = 0; scene < SCENES; scene++) view.setUint16(6060 + 2 * scene, volume, true);
  }
  return patch;
}
