import { redirect } from "next/navigation";

import { auth } from "@/auth";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: "user" | "editor" | "admin";
  isDemo: boolean;
}

/** Требует вошедшего пользователя; иначе уводит на /login с возвратом обратно. */
export async function requireUser(returnTo = "/me"): Promise<SessionUser> {
  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  }
  return {
    id: session.user.id,
    name: session.user.name ?? "Пользователь",
    email: session.user.email ?? "",
    role: session.user.role ?? "user",
    isDemo: Boolean(session.user.isDemo),
  };
}

/** Требует роль редактора или администратора; обычным пользователям отдаёт 403-страницу. */
export async function requireEditor(returnTo = "/admin"): Promise<SessionUser> {
  const user = await requireUser(returnTo);
  if (user.role !== "editor" && user.role !== "admin") {
    redirect("/forbidden");
  }
  return user;
}

export function canEdit(user: Pick<SessionUser, "role"> | null | undefined): boolean {
  return user?.role === "editor" || user?.role === "admin";
}
