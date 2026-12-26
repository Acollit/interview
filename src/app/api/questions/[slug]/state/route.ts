import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { getPublishedQuestionBySlug, getQuestionUserState } from "@/lib/queries";

export const dynamic = "force-dynamic";

interface StateRouteProps {
  params: Promise<{ slug: string }>;
}

/** Персональное состояние вопроса для статической (ISR) страницы: запрашивается с клиента. */
export async function GET(_request: Request, { params }: StateRouteProps) {
  const { slug } = await params;
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return NextResponse.json(
      { authenticated: false, state: null, note: "", isFavorite: false },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const question = await getPublishedQuestionBySlug(slug);
    if (!question) {
      return NextResponse.json({ error: "Вопрос не найден" }, { status: 404 });
    }
    const userState = await getQuestionUserState(userId, question.id);
    return NextResponse.json(
      { authenticated: true, ...userState },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Question state route failed", error);
    return NextResponse.json({ error: "Не удалось загрузить состояние" }, { status: 500 });
  }
}
