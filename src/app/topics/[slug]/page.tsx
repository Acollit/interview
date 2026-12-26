import type { Metadata } from "next";
import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Target } from "lucide-react";

import { CatalogResults } from "@/components/CatalogResults";
import { TopicIcon } from "@/components/TopicIcon";
import { parseCatalogParams, type RawSearchParams } from "@/lib/catalog";
import { listTopics, type TopicSummary } from "@/lib/queries";

export const dynamic = "force-dynamic";

const getTopics = cache(async (): Promise<TopicSummary[]> => listTopics());

interface TopicPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
}

export async function generateMetadata({ params }: TopicPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const topics = await getTopics();
    const topic = topics.find((item) => item.slug === slug);
    if (!topic) return { title: "Тема не найдена", robots: { index: false, follow: false } };
    return {
      title: `${topic.title} — вопросы с ответами`,
      description: `${topic.description} Вопросы по теме «${topic.title}» с короткими и развёрнутыми ответами.`,
      alternates: { canonical: `/topics/${topic.slug}` },
      openGraph: {
        title: `${topic.title} — вопросы с ответами`,
        description: topic.description,
        url: `/topics/${topic.slug}`,
      },
    };
  } catch {
    return { title: "Тема" };
  }
}

export default async function TopicPage({ params, searchParams }: TopicPageProps) {
  const { slug } = await params;
  const raw = await searchParams;
  const topics = await getTopics();
  const topic = topics.find((item) => item.slug === slug);
  if (!topic) notFound();

  const page = parseCatalogParams(raw).page;

  return (
    <div>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <nav aria-label="Хлебные крошки" className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
            <Link href="/" className="hover:text-primary">
              Главная
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/topics" className="hover:text-primary">
              Темы
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="text-slate-700">
              {topic.title}
            </span>
          </nav>

          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-ink text-white">
                <TopicIcon name={topic.icon} className="size-7" />
              </span>
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-semibold tracking-[0.18em] text-primary uppercase">
                  Тема · {topic.questionCount} вопросов
                </p>
                <h1 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-balance text-foreground sm:text-4xl">
                  {topic.title}
                </h1>
                <p className="mt-3 text-base leading-relaxed text-muted">{topic.description}</p>
              </div>
            </div>
            <Link
              href={`/me/mock?topic=${topic.slug}`}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
            >
              <Target className="size-4" aria-hidden="true" />
              Тренировать тему
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <CatalogResults params={{ topic: topic.slug, page }} basePath={`/topics/${topic.slug}`} />

        <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-3xl border border-border bg-surface p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-foreground">Другие темы</h2>
            <p className="mt-1 text-sm text-muted">Посмотрите соседние темы или вернитесь к полному списку.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/topics"
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-surface-muted"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Все темы
            </Link>
            <Link
              href="/questions"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Каталог вопросов
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
