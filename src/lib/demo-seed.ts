import type { ProgressState } from "@/db/schema";

export interface DemoQuestionRef {
  id: string;
  topicSlug: string;
}

export interface DemoProgressEntry {
  questionId: string;
  state: ProgressState;
  note: string;
}

export interface DemoSessionEntry {
  topicSlug: string | null;
  level: "junior" | "middle" | "senior" | null;
  startedAt: Date;
  finishedAt: Date;
  durationSeconds: number;
  items: { questionId: string; selfAssessment: ProgressState; position: number }[];
}

export interface DemoSeedState {
  progress: DemoProgressEntry[];
  favoriteIds: string[];
  sessions: DemoSessionEntry[];
}

/**
 * Матрица «демо-прогресса»: строка на тему в порядке sortOrder, столбец на вопрос.
 * `null` — вопрос ещё не проходили. Детерминированно и не зависит от случайности,
 * поэтому демо-аккаунт и кнопка «Сбросить демо-данные» всегда дают одинаковую картину.
 */
const DEMO_MATRIX: (ProgressState | null)[][] = [
  ["know", "know", "review", "know", "unknown", "review", null, null],
  ["know", "review", "know", "unknown", "review", "know", null, null],
  ["unknown", "review", "know", "know", "review", null, null, "unknown"],
  ["know", "unknown", "review", "review", "know", null, "unknown", null],
  ["know", "know", "know", "review", null, null, "unknown", "review"],
  ["review", "unknown", "know", "review", "know", null, null, "review"],
  ["know", "review", "unknown", "unknown", "review", null, null, null],
  ["review", "know", "review", null, "unknown", "know", null, null],
  ["unknown", "review", "review", "know", null, null, "unknown", null],
  ["know", "review", "know", "unknown", "review", "know", "unknown", null],
];

const NOTES: Partial<Record<ProgressState, string>> = {
  review: "Повторить перед собеседованием: без подсказки объясняю неуверенно.",
  unknown: "Пока не понимаю тему — начну с официальной документации.",
};

/**
 * Собирает детерминированное состояние демо-пользователя по списку вопросов.
 * `questions` должны идти в порядке sortOrder темы, затем порядок вопросов внутри темы.
 */
export function buildDemoSeed(questions: DemoQuestionRef[], now: Date = new Date()): DemoSeedState {
  const progress: DemoProgressEntry[] = [];
  const favoriteIds: string[] = [];

  const byTopic = new Map<string, DemoQuestionRef[]>();
  const topicOrder: string[] = [];
  for (const question of questions) {
    if (!byTopic.has(question.topicSlug)) {
      byTopic.set(question.topicSlug, []);
      topicOrder.push(question.topicSlug);
    }
    byTopic.get(question.topicSlug)?.push(question);
  }

  topicOrder.forEach((topicSlug, topicIndex) => {
    const row = DEMO_MATRIX[topicIndex % DEMO_MATRIX.length];
    const topicQuestions = byTopic.get(topicSlug) ?? [];
    topicQuestions.forEach((question, questionIndex) => {
      const state = row?.[questionIndex] ?? null;
      if (!state) return;
      progress.push({
        questionId: question.id,
        state,
        note: NOTES[state] && questionIndex % 2 === 0 ? (NOTES[state] ?? "") : "",
      });
      // В избранное попадает первый вопрос темы, который пользователь уже знает.
      if (state === "know" && !favoriteIds.some((id) => topicQuestions.slice(0, questionIndex + 1).some((q) => q.id === id))) {
        favoriteIds.push(question.id);
      }
    });
  });

  // Три завершённые тренировки, чтобы в истории и на графике были реальные данные.
  const sessions: DemoSessionEntry[] = [];
  const makeSession = (
    topicSlug: string | null,
    count: number,
    pattern: ProgressState[],
    daysAgo: number,
    durationSeconds: number,
  ) => {
    const pool = topicSlug
      ? (byTopic.get(topicSlug) ?? [])
      : ([] as DemoQuestionRef[]).concat(...topicOrder.map((slug) => byTopic.get(slug) ?? []));
    const picked: DemoQuestionRef[] = [];
    for (let i = 0; i < count && i < pool.length; i += 1) {
      picked.push(pool[(i * 2 + daysAgo) % pool.length]);
    }
    const unique = picked.filter((item, index) => picked.findIndex((q) => q.id === item.id) === index);
    const finishedAt = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
    const startedAt = new Date(finishedAt.getTime() - durationSeconds * 1000);
    sessions.push({
      topicSlug,
      level: null,
      startedAt,
      finishedAt,
      durationSeconds,
      items: unique.map((question, index) => ({
        questionId: question.id,
        selfAssessment: pattern[index % pattern.length],
        position: index + 1,
      })),
    });
  };

  makeSession("javascript", 5, ["know", "review", "know", "unknown", "review"], 7, 540);
  makeSession("react", 4, ["review", "know", "review", "unknown"], 3, 420);
  makeSession(null, 6, ["know", "unknown", "review", "know", "review", "know"], 1, 690);

  return { progress, favoriteIds, sessions };
}
