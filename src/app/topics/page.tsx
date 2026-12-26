import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Target } from "lucide-react";

import { TopicIcon } from "@/components/TopicIcon";
import { listTopics, type TopicSummary } from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Темы вопросов",
  description:
    "Все темы Frontend-собеседований: JavaScript, TypeScript, React, Next.js, HTML и CSS, браузер и сеть, Git, тестирование, архитектура и производительность.",
  alternates: { canonical: "/topics" },
};

async function loadTopics(): Promise<{ topics: TopicSummary[]; dbReady: boolean }> {
  try {
    return { topics: await listTopics(), dbReady: true };
  } catch (error) {
    console.error("Topics page: failed to load topics", error);
    return { topics: [], dbReady: false };
  }
}

export default async function TopicsPage() {
  const { topics, dbReady } = await loadTopics();
  const totalQuestions = topics.reduce((sum, topic) => sum + topic.questionCount, 0);

  return (
    <div>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold tracking-[0.18em] text-primary uppercase">Темы</p>
              <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-balance text-foreground sm:text-4xl">
                {topics.length || 10} тем Frontend-собеседований
              </h1>
              <p className="mt-3 text-base leading-relaxed text-muted">
                {totalQuestions > 0 ? `${totalQuestions} вопросов` : "Вопросы"} от основ языка до архитектуры и
                производительности. Каждая тема содержит вопросы уровней junior, middle и senior — выбирайте
                тему и переходите к изучению или тренировке.
              </p>
            </div>
            <Link
              href="/me/mock"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <Target className="size-4" aria-hidden="true" />
              Тренажёр по всем темам
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        {!dbReady ? (
          <p className="mb-6 rounded-2xl bg-amber-50 px-5 py-3.5 text-sm text-amber-800 ring-1 ring-amber-600/20 ring-inset">
            Не удалось загрузить темы: база данных временно недоступна. Попробуйте обновить страницу чуть позже.
          </p>
        ) : null}

        {topics.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {topics.map((topic, index) => (
              <article
                key={topic.slug}
                className="group relative flex flex-col rounded-3xl border border-border bg-surface p-6 transition duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-[0_24px_50px_-36px_rgba(67,56,202,0.45)] sm:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="grid size-12 place-items-center rounded-2xl bg-ink text-white transition-colors group-hover:bg-primary">
                    <TopicIcon name={topic.icon} className="size-6" />
                  </span>
                  <span className="font-mono text-xs font-semibold tracking-[0.16em] text-slate-400">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h2 className="mt-5 text-xl font-bold tracking-[-0.02em] text-foreground sm:text-2xl">
                  <Link href={`/topics/${topic.slug}`} className="after:absolute after:inset-0 focus:outline-none">
                    {topic.title}
                  </Link>
                </h2>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">{topic.description}</p>
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4 text-sm">
                  <span className="font-semibold text-slate-700">
                    {topic.questionCount} {topic.questionCount === 1 ? "вопрос" : "вопросов"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
                    Открыть тему <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        ) : dbReady ? (
          <div className="rounded-3xl border border-dashed border-border-strong bg-surface p-12 text-center">
            <p className="text-base font-semibold text-foreground">Тем пока нет</p>
            <p className="mt-2 text-sm text-muted">Залейте контент командой npm run db:seed.</p>
          </div>
        ) : null}
      </section>
    </div>
  );
}
