// Лимиты в памяти сервера. На бесплатном хостинге память сбрасывается при простое,
// поэтому это защита от случайного перерасхода, а не точный учёт: точный появится с базой.

export interface Limits {
  /** Запросов одного пользователя за окно. */
  perWindow: number;
  windowMs: number;
  /** Запросов одного пользователя за сутки. */
  perDay: number;
  /** Общий бюджет всех пользователей за сутки. */
  totalPerDay: number;
}

export const LIMITS: Limits = {
  perWindow: 8,
  windowMs: 10 * 60_000,
  perDay: 40,
  totalPerDay: 300,
};

const DAY = 24 * 60 * 60_000;

export type Verdict = { ok: true } | { ok: false; reason: "rate" | "budget"; retryAfter: number };

export function createLimiter(limits: Limits = LIMITS) {
  const users = new Map<string, number[]>();
  let total: number[] = [];

  return function take(user: string, now = Date.now()): Verdict {
    const fresh = (times: number[]) => times.filter((time) => now - time < DAY);
    const wait = (from: number, span: number) => Math.ceil((from + span - now) / 1000);
    total = fresh(total);
    if (total.length >= limits.totalPerDay) {
      return { ok: false, reason: "budget", retryAfter: wait(total[0], DAY) };
    }
    const mine = fresh(users.get(user) ?? []);
    if (mine.length >= limits.perDay) {
      return { ok: false, reason: "rate", retryAfter: wait(mine[0], DAY) };
    }
    const recent = mine.filter((time) => now - time < limits.windowMs);
    if (recent.length >= limits.perWindow) {
      return { ok: false, reason: "rate", retryAfter: wait(recent[0], limits.windowMs) };
    }
    users.set(user, [...mine, now]);
    total.push(now);
    return { ok: true };
  };
}
