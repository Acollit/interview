import { describe, expect, it } from "vitest";

import { buildDemoSeed, type DemoQuestionRef } from "@/lib/demo-seed";

const TOPIC_SLUGS = [
  "javascript",
  "typescript",
  "react",
  "nextjs",
  "html-css",
  "browser-network",
  "git",
  "testing",
  "architecture",
  "performance",
];

function makeRefs(): DemoQuestionRef[] {
  const refs: DemoQuestionRef[] = [];
  for (const topicSlug of TOPIC_SLUGS) {
    for (let question = 0; question < 8; question += 1) {
      refs.push({ id: `q-${topicSlug}-${question}`, topicSlug });
    }
  }
  return refs;
}

describe("buildDemoSeed", () => {
  const now = new Date("2026-03-10T12:00:00.000Z");

  it("детерминирован: одинаковый вход даёт одинаковое состояние", () => {
    const refs = makeRefs();
    const first = buildDemoSeed(refs, now);
    const second = buildDemoSeed(refs, new Date(now.getTime()));
    expect(second).toEqual(first);
  });

  it("заполняет 58 отметок прогресса, 10 избранных и 3 тренировки", () => {
    const state = buildDemoSeed(makeRefs(), now);
    expect(state.progress).toHaveLength(58);
    expect(state.favoriteIds).toHaveLength(10);
    expect(state.sessions).toHaveLength(3);
    expect(new Set(state.progress.map((item) => item.questionId)).size).toBe(58);
    expect(new Set(state.favoriteIds).size).toBe(10);
  });

  it("ставит в избранное только вопросы со статусом «знаю»", () => {
    const state = buildDemoSeed(makeRefs(), now);
    const knowIds = new Set(state.progress.filter((item) => item.state === "know").map((item) => item.questionId));
    for (const id of state.favoriteIds) expect(knowIds.has(id), id).toBe(true);
  });

  it("добавляет заметки только к части вопросов и в хронологическом порядке", () => {
    const state = buildDemoSeed(makeRefs(), now);
    const withNotes = state.progress.filter((item) => item.note.length > 0);
    expect(withNotes.length).toBeGreaterThan(0);
    expect(withNotes.length).toBeLessThan(state.progress.length);
    for (const item of withNotes) expect(["review", "unknown"]).toContain(item.state);

    const finishedTimes = state.sessions.map((session) => session.finishedAt.getTime());
    expect(finishedTimes).toEqual([...finishedTimes].sort((a, b) => a - b));
    for (const session of state.sessions) {
      expect(session.finishedAt.getTime()).toBeLessThanOrEqual(now.getTime());
      expect(session.startedAt.getTime()).toBeLessThan(session.finishedAt.getTime());
      expect(session.items.length).toBeGreaterThan(0);
      expect(session.items.length).toBeLessThanOrEqual(6);
      const ids = session.items.map((item) => item.questionId);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("работает с пустым списком вопросов", () => {
    const state = buildDemoSeed([], now);
    expect(state.progress).toEqual([]);
    expect(state.favoriteIds).toEqual([]);
    expect(state.sessions).toHaveLength(3);
    for (const session of state.sessions) expect(session.items).toEqual([]);
  });
});
