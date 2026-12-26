"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { getDb } from "@/db";
import { favorites, progress, questions } from "@/db/schema";
import { requireUser } from "@/lib/access";
import { safeNextPath } from "@/lib/navigation";
import { progressStateSchema } from "@/lib/validation";

const questionIdSchema = z.string().uuid();

function requester(formData: FormData) {
  return requireUser(safeNextPath(formData.get("returnTo"), "/me"));
}

function revalidateQuestion(slug: string | null, extra: string[] = []): void {
  revalidatePath("/me");
  revalidatePath("/questions");
  revalidatePath("/topics");
  if (slug) revalidatePath(`/questions/${slug}`);
  for (const path of extra) revalidatePath(path);
}

async function assertPublishedQuestion(questionId: string): Promise<{ id: string; slug: string }> {
  const db = getDb();
  const [row] = await db
    .select({ id: questions.id, slug: questions.slug })
    .from(questions)
    .where(and(eq(questions.id, questionId), eq(questions.status, "published")))
    .limit(1);
  if (!row) throw new Error("Вопрос не найден или снят с публикации");
  return row;
}

/** Отметка прогресса: know / review / unknown. Форма содержит questionId, state, slug, returnTo. */
export async function setProgressAction(formData: FormData): Promise<void> {
  const user = await requester(formData);
  const questionId = questionIdSchema.safeParse(formData.get("questionId"));
  const state = progressStateSchema.safeParse(formData.get("state"));
  if (!questionId.success || !state.success) throw new Error("Некорректные данные прогресса");

  const question = await assertPublishedQuestion(questionId.data);
  const db = getDb();
  await db
    .insert(progress)
    .values({ userId: user.id, questionId: question.id, state: state.data, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: [progress.userId, progress.questionId],
      set: { state: state.data, updatedAt: new Date() },
    });

  revalidateQuestion(question.slug);
}

/** Снимает отметку прогресса (заметка к вопросу при этом сохраняется). */
export async function clearProgressAction(formData: FormData): Promise<void> {
  const user = await requester(formData);
  const questionId = questionIdSchema.safeParse(formData.get("questionId"));
  if (!questionId.success) throw new Error("Некорректный идентификатор вопроса");

  const question = await assertPublishedQuestion(questionId.data);
  const db = getDb();
  await db
    .delete(progress)
    .where(and(eq(progress.userId, user.id), eq(progress.questionId, question.id)));
  revalidateQuestion(question.slug);
}

/** Добавляет или убирает вопрос из избранного. */
export async function toggleFavoriteAction(formData: FormData): Promise<void> {
  const user = await requester(formData);
  const questionId = questionIdSchema.safeParse(formData.get("questionId"));
  if (!questionId.success) throw new Error("Некорректный идентификатор вопроса");
  const question = await assertPublishedQuestion(questionId.data);
  const db = getDb();

  const [existing] = await db
    .select({ questionId: favorites.questionId })
    .from(favorites)
    .where(and(eq(favorites.userId, user.id), eq(favorites.questionId, question.id)))
    .limit(1);

  if (existing) {
    await db
      .delete(favorites)
      .where(and(eq(favorites.userId, user.id), eq(favorites.questionId, question.id)));
  } else {
    await db.insert(favorites).values({ userId: user.id, questionId: question.id });
  }
  revalidateQuestion(question.slug, ["/favorites"]);
}

const noteSchema = z.string().max(1000, "Заметка должна быть не длиннее 1000 символов");

/** Сохраняет личную заметку к вопросу. Если прогресса ещё нет, создаёт отметку «Повторить». */
export async function saveNoteAction(formData: FormData): Promise<void> {
  const user = await requester(formData);
  const questionId = questionIdSchema.safeParse(formData.get("questionId"));
  const note = noteSchema.safeParse(String(formData.get("note") ?? "").trim());
  if (!questionId.success || !note.success) throw new Error("Некорректная заметка");

  const question = await assertPublishedQuestion(questionId.data);
  const db = getDb();
  await db
    .insert(progress)
    .values({ userId: user.id, questionId: question.id, state: "review", note: note.data })
    .onConflictDoUpdate({
      target: [progress.userId, progress.questionId],
      set: { note: note.data, updatedAt: new Date() },
    });
  revalidateQuestion(question.slug);
}
