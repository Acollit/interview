import type { Metadata } from "next";
import { Suspense } from "react";
import { BookOpen, Layers } from "lucide-react";

import { CatalogFilters } from "@/components/CatalogFilters";
import { CatalogResults } from "@/components/CatalogResults";
import { parseCatalogParams, type RawSearchParams } from "@/lib/catalog";
import { getPublicStats, listAllTags, listTopics } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Каталог вопросов",
  description:
    "Все вопросы для подготовки к Frontend-собеседованию: поиск по тексту, фильтры по теме, уровню и тегу. JavaScript, TypeScript, React, Next.js, CSS, браузер, Git, тесты, архитектура и производительность.",
  alternates: { canonical: "/questions" },
};

function CatalogSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Загружаем вопросы…</span>
      <div className="mb-5 h-5 w-56 animate-pulse-soft rounded-full bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="rounded-2xl border border-border bg-surface p-6">
            <div className="flex gap-2">
              <span className="h-6 w-28 animate-pulse-soft rounded-full bg-slate-200" />
              <span className="h-6 w-16 animate-pulse-soft rounded-full bg-slate-200" />
            </div>
            <div className="mt-4 h-5 w-11/12 animate-pulse-soft rounded-full bg-slate-200" />
            <div className="mt-2 h-5 w-2/3 animate-pulse-soft rounded-full bg-slate-200" />
            <div className="mt-4 h-4 w-full animate-pulse-soft rounded-full bg-slate-100" />
            <div className="mt-2 h-4 w-10/12 animate-pulse-soft rounded-full bg-slate-100" />
            <div className="mt-2 h-4 w-7/12 animate-pulse-soft rounded-full bg-slate-100" />
            <div className="mt-5 flex gap-2">
              <span className="h-5 w-16 animate-pulse-soft rounded-md bg-slate-100" />
              <span className="h-5 w-14 animate-pulse-soft rounded-md bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface QuestionsPageProps {
  searchParams: Promise<RawSearchParams>;
}

export default async function QuestionsPage({ searchParams }: QuestionsPageProps) {
  const raw = await searchParams;
  const params = parseCatalogParams(raw);
  const [topics, tags, stats] = await Promise.all([listTopics(), listAllTags(), getPublicStats()]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            <BookOpen className="size-3.5" aria-hidden="true" />
            Каталог вопросов
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-balance text-foreground sm:text-4xl">
            Вопросы для подготовки к Frontend-собеседованию
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted">
            {stats.questions} опубликованных вопросов по {stats.topics} темам. Ищите по ключевым словам,
            фильтруйте по теме, уровню и тегу — фильтры сохраняются в адресе страницы.
          </p>
        </div>
        <dl className="flex shrink-0 gap-3 text-sm">
          <div className="rounded-2xl border border-border bg-surface px-4 py-3">
            <dt className="text-xs text-slate-500">Junior</dt>
            <dd className="mt-0.5 text-lg font-bold text-emerald-700">{stats.junior}</dd>
          </div>
          <div className="rounded-2xl border border-border bg-surface px-4 py-3">
            <dt className="text-xs text-slate-500">Middle</dt>
            <dd className="mt-0.5 text-lg font-bold text-indigo-700">{stats.middle}</dd>
          </div>
          <div className="rounded-2xl border border-border bg-surface px-4 py-3">
            <dt className="text-xs text-slate-500">Senior</dt>
            <dd className="mt-0.5 text-lg font-bold text-amber-700">{stats.senior}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-8">
        <CatalogFilters params={params} topics={topics} tags={tags} />
      </div>

      <div className="mt-8">
        <Suspense key={JSON.stringify(params)} fallback={<CatalogSkeleton />}>
          <CatalogResults params={params} />
        </Suspense>
      </div>

      <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-3xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:p-7">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
            <Layers className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-bold text-foreground">Хотите проверить себя, а не просто читать?</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Тренажёр соберёт случайные вопросы по выбранной теме и уровню, засечёт время и обновит прогресс.
            </p>
          </div>
        </div>
        <a
          href="/me/mock"
          className="inline-flex shrink-0 items-center justify-center rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Перейти к тренажёру
        </a>
      </div>
    </div>
  );
}
