import { asc, eq } from "drizzle-orm";

import { getDb } from "@/db";
import {
  favorites,
  interviewSessionItems,
  interviewSessions,
  progress,
  questions,
  topics,
} from "@/db/schema";
import { buildDemoSeed, type DemoQuestionRef } from "./demo-seed";

/** Вопросы в стабильном порядке: тема по sortOrder, затем вопросы по slug. */
export async function loadDemoQuestionRefs(): Promise<DemoQuestionRef[]> {
  const db = getDb();
  const rows = await db
    .select({ id: questions.id, topicSlug: topics.slug })
    .from(questions)
    .innerJoin(topics, eq(questions.topicId, topics.id))
    .where(eq(questions.status, "published"))
    .orderBy(asc(topics.sortOrder), asc(questions.slug));
  return rows;
}

/**
 * Полностью пересобирает личные данные пользователя по детерминированному
 * демо-сценарию. Используется при заливке сида и кнопкой «Сбросить демо-данные».
 */
export async function applyDemoState(userId: string, now: Date = new Date()): Promise<void> {
  const db = getDb();
  const refs = await loadDemoQuestionRefs();
  const state = buildDemoSeed(refs, now);

  await db.transaction(async (tx) => {
    await tx.delete(progress).where(eq(progress.userId, userId));
    await tx.delete(favorites).where(eq(favorites.userId, userId));
    await tx.delete(interviewSessions).where(eq(interviewSessions.userId, userId));

    if (state.progress.length) {
      await tx.insert(progress).values(
        state.progress.map((item, index) => ({
          userId,
          questionId: item.questionId,
          state: item.state,
          note: item.note,
          updatedAt: new Date(now.getTime() - index * 60 * 1000),
        })),
      );
    }

    if (state.favoriteIds.length) {
      await tx.insert(favorites).values(
        state.favoriteIds.map((questionId) => ({ userId, questionId })),
      );
    }

    const topicIds = new Map<string, number>();
    const topicRows = await tx.select({ id: topics.id, slug: topics.slug }).from(topics);
    for (const row of topicRows) topicIds.set(row.slug, row.id);

    for (const session of state.sessions) {
      const knowCount = session.items.filter((item) => item.selfAssessment === "know").length;
      const reviewCount = session.items.filter((item) => item.selfAssessment === "review").length;
      const unknownCount = session.items.filter((item) => item.selfAssessment === "unknown").length;
      const [inserted] = await tx
        .insert(interviewSessions)
        .values({
          userId,
          topicId: session.topicSlug ? (topicIds.get(session.topicSlug) ?? null) : null,
          level: session.level,
          totalCount: session.items.length,
          knowCount,
          reviewCount,
          unknownCount,
          durationSeconds: session.durationSeconds,
          startedAt: session.startedAt,
          finishedAt: session.finishedAt,
        })
        .returning({ id: interviewSessions.id });
      if (!inserted) continue;
      if (session.items.length) {
        await tx.insert(interviewSessionItems).values(
          session.items.map((item) => ({
            sessionId: inserted.id,
            questionId: item.questionId,
            selfAssessment: item.selfAssessment,
            position: item.position,
          })),
        );
      }
    }
  });
}
