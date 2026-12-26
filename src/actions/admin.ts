"use server";

import { revalidatePath } from "next/cache";
import { eq, sql } from "drizzle-orm";

import { getDb } from "@/db";
import { questionTags, questions, tags, topics } from "@/db/schema";
import { requireEditor } from "@/lib/access";
import { isUniqueViolation } from "@/lib/db-errors";
import { questionPayloadSchema, topicPayloadSchema } from "@/lib/validation";

type DbClient = ReturnType<typeof getDb>;
type Tx = Parameters<Parameters<DbClient["transaction"]>[0]>[0];

export type AdminActionResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? { id?: string } : { id: T }))
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

function fieldErrorsFrom(issues: { path: PropertyKey[]; message: string }[]): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of issues) {
    const key = typeof issue.path[0] === "string" ? issue.path[0] : "form";
    if (!result[key]) result[key] = issue.message;
  }
  return result;
}

async function syncQuestionTags(tx: Tx, questionId: string, slugs: string[]): Promise<void> {
  const unique = [...new Set(slugs.map((slug) => slug.toLowerCase()))];
  const tagIds: number[] = [];
  for (const slug of unique) {
    const [tag] = await tx
      .insert(tags)
      .values({ slug, name: slug })
      .onConflictDoUpdate({ target: tags.slug, set: { name: slug } })
      .returning({ id: tags.id });
    if (tag) tagIds.push(tag.id);
  }
  await tx.delete(questionTags).where(eq(questionTags.questionId, questionId));
  if (tagIds.length) {
    await tx
      .insert(questionTags)
      .values(tagIds.map((tagId) => ({ questionId, tagId })));
  }
}

/** Создаёт или обновляет вопрос. Доступно только роли editor/admin. */
export async function saveQuestionAction(
  input: unknown,
): Promise<AdminActionResult<string>> {
  const editor = await requireEditor();
  const parsed = questionPayloadSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Проверьте заполнение полей",
      fieldErrors: fieldErrorsFrom(parsed.error.issues),
    };
  }
  const payload = parsed.data;
  const db = getDb();
  const now = new Date();

  try {
    const id = await db.transaction(async (tx) => {
      const [topic] = await tx
        .select({ id: topics.id })
        .from(topics)
        .where(eq(topics.id, payload.topicId))
        .limit(1);
      if (!topic) throw new TopicMissingError();

      const values = {
        slug: payload.slug,
        title: payload.title,
        shortAnswer: payload.shortAnswer,
        answerMarkdown: payload.answerMarkdown,
        level: payload.level,
        status: payload.status,
        topicId: payload.topicId,
        updatedAt: now,
      };

      let questionId: string;
      if (payload.id) {
        const [existing] = await tx
          .select({ id: questions.id })
          .from(questions)
          .where(eq(questions.id, payload.id))
          .limit(1);
        if (!existing) throw new QuestionMissingError();
        if (payload.status === "published") {
          await tx
            .update(questions)
            .set({ ...values, publishedAt: sql`coalesce(${questions.publishedAt}, now())` })
            .where(eq(questions.id, existing.id));
        } else {
          await tx.update(questions).set(values).where(eq(questions.id, existing.id));
        }
        questionId = existing.id;
      } else {
        const [inserted] = await tx
          .insert(questions)
          .values({
            ...values,
            authorId: editor.id,
            publishedAt: payload.status === "published" ? now : null,
          })
          .returning({ id: questions.id });
        if (!inserted) throw new Error("Не удалось создать вопрос");
        questionId = inserted.id;
      }

      await syncQuestionTags(tx, questionId, payload.tags);
      return questionId;
    });

    revalidatePath("/", "layout");
    return { ok: true, id };
  } catch (error) {
    if (error instanceof TopicMissingError) {
      return { ok: false, error: "Выбранная тема не найдена", fieldErrors: { topicId: "Тема не найдена" } };
    }
    if (error instanceof QuestionMissingError) {
      return { ok: false, error: "Вопрос не найден" };
    }
    if (isUniqueViolation(error)) {
      return {
        ok: false,
        error: "Вопрос с таким slug уже существует",
        fieldErrors: { slug: "Этот slug уже занят" },
      };
    }
    console.error("saveQuestionAction failed", error);
    return { ok: false, error: "Не удалось сохранить вопрос. Попробуйте ещё раз." };
  }
}

/** Создаёт или обновляет тему. */
export async function saveTopicAction(input: unknown): Promise<AdminActionResult<string>> {
  await requireEditor();
  const parsed = topicPayloadSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Проверьте заполнение полей",
      fieldErrors: fieldErrorsFrom(parsed.error.issues),
    };
  }
  const payload = parsed.data;
  const db = getDb();

  try {
    let topicId: number;
    if (payload.id) {
      const [updated] = await db
        .update(topics)
        .set({
          slug: payload.slug,
          title: payload.title,
          description: payload.description,
          icon: payload.icon,
          sortOrder: payload.sortOrder,
        })
        .where(eq(topics.id, payload.id))
        .returning({ id: topics.id });
      if (!updated) return { ok: false, error: "Тема не найдена" };
      topicId = updated.id;
    } else {
      const [inserted] = await db
        .insert(topics)
        .values({
          slug: payload.slug,
          title: payload.title,
          description: payload.description,
          icon: payload.icon,
          sortOrder: payload.sortOrder,
        })
        .returning({ id: topics.id });
      if (!inserted) return { ok: false, error: "Не удалось создать тему" };
      topicId = inserted.id;
    }
    revalidatePath("/", "layout");
    return { ok: true, id: String(topicId) };
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { ok: false, error: "Тема с таким slug уже существует", fieldErrors: { slug: "Этот slug уже занят" } };
    }
    console.error("saveTopicAction failed", error);
    return { ok: false, error: "Не удалось сохранить тему. Попробуйте ещё раз." };
  }
}

class TopicMissingError extends Error {}
class QuestionMissingError extends Error {}
