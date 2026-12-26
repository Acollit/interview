"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

import { requireUser } from "@/lib/access";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { applyDemoState } from "@/lib/demo-state";

export type ResetDemoResult = { status: "done" | "forbidden" };

/**
 * Сбрасывает прогресс, избранное и историю тренировок только у демо-аккаунта.
 * Не вызывает redirect(): возвращает статус, а клиентская кнопка сама переходит на /me?reset=...
 * (redirect из action на тот же путь иногда зависал в клиентском router cache).
 */
export async function resetDemoAction(): Promise<ResetDemoResult> {
  const user = await requireUser("/me");
  const db = getDb();
  const [row] = await db
    .select({ isDemo: users.isDemo })
    .from(users)
    .where(eq(users.id, user.id))
    .limit(1);
  if (!row?.isDemo) {
    return { status: "forbidden" };
  }
  await applyDemoState(user.id);
  revalidatePath("/me");
  revalidatePath("/favorites");
  return { status: "done" };
}
