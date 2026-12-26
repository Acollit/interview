import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";

import { MockTrainer } from "@/components/MockTrainer";
import { requireUser } from "@/lib/access";
import { parseMockParams, pickMockQuestions } from "@/lib/mock";
import { getMockPool } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Тренировка",
  robots: { index: false, follow: false },
};

interface MockRunPageProps {
  searchParams: Promise<{ topic?: string | string[]; level?: string | string[]; count?: string | string[] }>;
}

export default async function MockRunPage({ searchParams }: MockRunPageProps) {
  const raw = await searchParams;
  const params = parseMockParams(raw);
  await requireUser("/me/mock");

  const pool = await getMockPool(params.topicSlug, params.level);
  // Перемешиваем на сервере, чтобы вопросы не шли в порядке базы.
  const picked = pickMockQuestions(pool, params.count);

  if (!picked.length) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="rounded-3xl border border-dashed border-border-strong bg-surface px-6 py-14 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-slate-100 text-slate-500">
            <BookOpen className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-xl font-bold text-foreground">Для такой тренировки нет вопросов</h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            В выбранной теме и уровне пока нет опубликованных вопросов. Измените настройки тренировки — например,
            выберите другой уровень или все темы.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link
              href="/me/mock"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Изменить настройки
            </Link>
            <Link
              href="/questions"
              className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-surface-muted"
            >
              Открыть каталог
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <MockTrainer questions={picked} topicSlug={params.topicSlug} level={params.level} />
    </div>
  );
}
