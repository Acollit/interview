import type { Metadata } from "next";
import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Clock, Tag } from "lucide-react";

import { LevelBadge } from "@/components/Badge";
import { Markdown } from "@/components/Markdown";
import { QuestionCard } from "@/components/QuestionCard";
import { QuestionUserPanel } from "@/components/QuestionUserPanel";
import { TopicIcon } from "@/components/TopicIcon";
import {
  getPublishedQuestionBySlug,
  getRelatedQuestions,
  listPublishedQuestionRefs,
} from "@/lib/queries";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import { LEVEL_LABELS } from "@/lib/validation";

export const revalidate = 300;
export const dynamicParams = true;

const getQuestion = cache(async (slug: string) => getPublishedQuestionBySlug(slug));

interface QuestionPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  try {
    const refs = await listPublishedQuestionRefs();
    return refs.map((ref) => ({ slug: ref.slug }));
  } catch (error) {
    // Если БД недоступна во время сборки, страницы вопросов будут созданы по требованию (ISR).
    console.error("generateStaticParams: failed to load questions", error);
    return [];
  }
}

export async function generateMetadata({ params }: QuestionPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const question = await getQuestion(slug);
    if (!question) return { title: "Вопрос не найден", robots: { index: false, follow: false } };
    const path = `/questions/${question.slug}`;
    const description = `${question.shortAnswer} Тема: ${question.topicTitle}, уровень: ${LEVEL_LABELS[question.level]}.`;
    return {
      title: question.title,
      description,
      alternates: { canonical: path },
      openGraph: {
        type: "article",
        url: path,
        title: question.title,
        description,
        siteName: SITE_NAME,
      },
      twitter: { card: "summary_large_image", title: question.title, description },
    };
  } catch (error) {
    console.error("generateMetadata: failed to load question", error);
    return { title: "Вопрос" };
  }
}

function formatUpdatedAt(date: Date): string {
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric" }).format(date);
}

export default async function QuestionPage({ params }: QuestionPageProps) {
  const { slug } = await params;
  const question = await getQuestion(slug);
  if (!question) notFound();

  const related = await getRelatedQuestions(question.topicId, question.id, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "QAPage",
    mainEntity: {
      "@type": "Question",
      name: question.title,
      text: question.shortAnswer,
      answerCount: 1,
      dateModified: question.updatedAt.toISOString(),
      acceptedAnswer: {
        "@type": "Answer",
        text: question.shortAnswer,
        url: absoluteUrl(`/questions/${question.slug}`),
      },
    },
    about: { "@type": "Thing", name: question.topicTitle },
    inLanguage: "ru-RU",
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <nav aria-label="Хлебные крошки" className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="transition-colors hover:text-primary">
          Главная
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/questions" className="transition-colors hover:text-primary">
          Каталог
        </Link>
        <span aria-hidden="true">/</span>
        <Link href={`/questions?topic=${question.topicSlug}`} className="transition-colors hover:text-primary">
          {question.topicTitle}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="line-clamp-1 max-w-[16rem] text-slate-700 sm:max-w-md" aria-current="page">
          {question.title}
        </span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="min-w-0">
          <article className="rounded-3xl border border-border bg-surface p-6 shadow-[0_24px_60px_-48px_rgba(16,19,35,0.45)] sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/topics/${question.topicSlug}`}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary"
              >
                <TopicIcon name={question.topicIcon} className="size-3.5" />
                {question.topicTitle}
              </Link>
              <LevelBadge level={question.level} />
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <Clock className="size-3.5" aria-hidden="true" />
                Обновлён {formatUpdatedAt(question.updatedAt)}
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-[-0.03em] text-balance text-foreground sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]">
              {question.title}
            </h1>

            <div className="mt-7 rounded-2xl border border-indigo-100 bg-primary-soft/70 p-5 sm:p-6">
              <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-primary uppercase">
                Короткий ответ
              </p>
              <p className="mt-2.5 text-base leading-relaxed font-medium text-slate-800 sm:text-[1.05rem]">
                {question.shortAnswer}
              </p>
            </div>

            <section className="mt-9" aria-label="Развёрнутый ответ">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold tracking-[-0.015em] text-foreground">
                <span className="h-5 w-1 rounded-full bg-primary" aria-hidden="true" />
                Развёрнутый ответ
              </h2>
              <Markdown>{question.answerMarkdown}</Markdown>
            </section>

            <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-border pt-6">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Tag className="size-3.5" aria-hidden="true" />
                Теги:
              </span>
              {question.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/questions?tag=${tag}`}
                  className="rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[11px] text-slate-600 transition-colors hover:bg-indigo-50 hover:text-primary"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          </article>

          {related.length ? (
            <section className="mt-10" aria-labelledby="related-heading">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-semibold tracking-[0.16em] text-primary uppercase">Рядом по теме</p>
                  <h2 id="related-heading" className="mt-1.5 text-xl font-bold tracking-[-0.02em] text-foreground">
                    Другие вопросы по теме «{question.topicTitle}»
                  </h2>
                </div>
                <Link
                  href={`/topics/${question.topicSlug}`}
                  className="hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover sm:inline-flex"
                >
                  Все вопросы темы <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-3">
                {related.map((item) => (
                  <QuestionCard key={item.id} question={item} compact />
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <QuestionUserPanel slug={question.slug} questionId={question.id} />

          <div className="rounded-2xl border border-border bg-surface-muted p-5">
            <p className="text-xs font-semibold tracking-[0.14em] text-slate-500 uppercase">Полезно знать</p>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-600">
              <li>Сначала попробуйте ответить вслух, затем сравните с коротким ответом.</li>
              <li>Отметка «Повторить» вернёт вопрос в слабые темы — к нему стоит вернуться через день.</li>
              <li>Тренажёр случайно перемешивает вопросы и засекает время.</li>
            </ul>
            <Link
              href={`/me/mock?topic=${question.topicSlug}&level=${question.level}`}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover"
            >
              Тренировать эту тему <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <Link
            href="/questions"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Вернуться в каталог
          </Link>
        </aside>
      </div>
    </div>
  );
}
