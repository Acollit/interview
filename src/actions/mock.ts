"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray } from "drizzle-orm";

import { getDb } from "@/db";
import {
  interviewSessionItems,
  interviewSessions,
  progress,
  questions,
  topics,
} from "@/db/schema";
import { requireUser } from "@/lib/access";
import { mockResultSchema } from "@/lib/validation";

export type SaveMockResult = { ok: true; sessionId: string } | { ok: false; error: string };

/** Сохраняет завершённую тренировку и обновляет прогресс по каждому вопросу. */
export async function saveMockSessionAction(input: unknown): Promise<SaveMockResult> {
  const user = await requireUser("/me");
  const parsed = mockResultSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Некорректные результат тренировки" };
  }
  const data = parsed.data;
  const db = getDb();

  try {
    const result = await db.transaction(async (tx) => {
      const ids = data.answers.map((answer) => answer.questionId);
      const uniqueIds = [...new Set(ids)];
      if (uniqueIds.length !== ids.length) {
        return { ok: false as const, error: "Вопросы в тренировке повторяются" };
      }

      const found = await tx
        .select({ id: questions.id, status: questions.status })
        .from(questions)
        .where(and(eq(questions.status, "published"), inArray(questions.id, uniqueIds)));
      const publishedIds = new Set(found.map((row) => row.id));
      if (ids.some((id) => !publishedIds.has(id))) {
        return { ok: false as const, error: "Один из вопросов больше не опубликован" };
      }

      let topicId: number | null = null;
      if (data.topicSlug) {
        const [topic] = await tx
          .select({ id: topics.id })
          .from(topics)
          .where(eq(topics.slug, data.topicSlug))
          .limit(1);
        topicId = topic?.id ?? null;
      }

      const knowCount = data.answers.filter((a) => a.assessment === "know").length;
      const reviewCount = data.answers.filter((a) => a.assessment === "review").length;
      const unknownCount = data.answers.filter((a) => a.assessment === "unknown").length;
      const now = new Date();
      const startedAt = new Date(now.getTime() - data.durationSeconds * 1000);

      const [session] = await tx
        .insert(interviewSessions)
        .values({
          userId: user.id,
          topicId,
          level: data.level,
          totalCount: data.answers.length,
          knowCount,
          reviewCount,
          unknownCount,
          durationSeconds: data.durationSeconds,
          startedAt,
          finishedAt: now,
        })
        .returning({ id: interviewSessions.id });
      if (!session) throw new Error("Не удалось сохранить тренировку");

      await tx.insert(interviewSessionItems).values(
        data.answers.map((answer, index) => ({
          sessionId: session.id,
          questionId: answer.questionId,
          selfAssessment: answer.assessment,
          position: index + 1,
        })),
      );

      for (const answer of data.answers) {
        await tx
          .insert(progress)
          .values({
            userId: user.id,
            questionId: answer.questionId,
            state: answer.assessment,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: [progress.userId, progress.questionId],
            set: { state: answer.assessment, updatedAt: now },
          });
      }

      return { ok: true as const, sessionId: session.id };
    });

    if (result.ok) {
      revalidatePath("/me");
      revalidatePath("/questions");
      revalidatePath("/favorites");
    }
    return result;
  } catch (error) {
    console.error("saveMockSessionAction failed", error);
    return { ok: false, error: "Не удалось сохранить тренировку. Попробуйте ещё раз." };
  }
}
