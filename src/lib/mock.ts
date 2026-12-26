import type { QuestionLevel } from "@/db/schema";
import { LEVEL_VALUES } from "./validation";
import type { RawSearchParams } from "./catalog";

export const MOCK_COUNT_OPTIONS = [5, 10, 15, 20] as const;
export const MOCK_DEFAULT_COUNT = 10;

export interface MockParams {
  topicSlug: string | null;
  level: QuestionLevel | null;
  count: number;
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Параметры тренировки из URL: topic=all|<slug>, level=all|junior|middle|senior, count=5|10|15|20. */
export function parseMockParams(raw: RawSearchParams): MockParams {
  const topicRaw = first(raw.topic)?.trim().toLowerCase();
  const topicSlug =
    topicRaw && topicRaw !== "all" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(topicRaw) ? topicRaw : null;
  const levelRaw = first(raw.level);
  const level = LEVEL_VALUES.find((item) => item === levelRaw) ?? null;
  const countRaw = Number.parseInt(first(raw.count) ?? "", 10);
  const count = (MOCK_COUNT_OPTIONS as readonly number[]).includes(countRaw)
    ? countRaw
    : MOCK_DEFAULT_COUNT;
  return { topicSlug, level, count };
}

/** Перемешивает копию массива (Fisher–Yates) и берёт не больше count элементов. */
export function pickMockQuestions<T>(
  pool: T[],
  count: number,
  rng: () => number = Math.random,
): T[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const current = copy[i] as T;
    copy[i] = copy[j] as T;
    copy[j] = current;
  }
  const limit = Math.max(0, Math.min(Math.floor(count), copy.length));
  return copy.slice(0, limit);
}

export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (minutes === 0) return `${rest} с`;
  return `${minutes} мин ${String(rest).padStart(2, "0")} с`;
}

/** Оценка результата тренировки в процентах: «знаю» — 1, «повторить» — 0.5, «не знаю» — 0. */
export function mockScorePercent(answers: { assessment: "know" | "review" | "unknown" }[]): number {
  if (!answers.length) return 0;
  const score = answers.reduce((sum, answer) => {
    if (answer.assessment === "know") return sum + 1;
    if (answer.assessment === "review") return sum + 0.5;
    return sum;
  }, 0);
  return Math.round((score / answers.length) * 100);
}
