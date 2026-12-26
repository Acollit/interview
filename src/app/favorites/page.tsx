import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Star } from "lucide-react";

import { toggleFavoriteAction } from "@/actions/progress";
import { LevelBadge } from "@/components/Badge";
import { PendingButton } from "@/components/PendingButton";
import { TopicIcon } from "@/components/TopicIcon";
import { requireUser } from "@/lib/access";
import { pluralRu } from "@/lib/format";
import { getFavoriteQuestions } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Избранное",
  robots: { index: false, follow: false },
};

export default async function FavoritesPage() {
  const user = await requireUser("/favorites");
  const items = await getFavoriteQuestions(user.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs font-semibold tracking-[0.18em] text-primary uppercase">Личный кабинет</p>
          <h1 className="mt-2 flex items-center gap-3 text-3xl font-bold tracking-[-0.03em] text-foreground">
            <span className="grid size-11 place-items-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-600/20 ring-inset">
              <Star className="size-5 fill-amber-400 text-amber-500" aria-hidden="true" />
            </span>
            Избранное
          </h1>
          <p className="mt-2 text-sm text-muted">
            {items.length
              ? `${items.length} ${pluralRu(items.length, ["вопрос", "вопроса", "вопросов"])} для повторения и разбора`
              : "Вопросы, которые вы отметили звёздочкой, появятся здесь."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/me"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-surface-muted"
          >
            В кабинет
          </Link>
          <Link
            href="/questions"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <BookOpen className="size-4" aria-hidden="true" />
            В каталог
          </Link>
        </div>
      </div>

      {items.length ? (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_0_rgba(21,24,33,0.03)] sm:p-6"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/questions?topic=${item.topicSlug}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-border ring-inset transition hover:bg-indigo-50 hover:text-primary"
                >
                  <TopicIcon name={item.topicIcon} className="size-3.5" />
                  {item.topicTitle}
                </Link>
                <LevelBadge level={item.level} />
              </div>

              <h2 className="mt-3 text-lg font-bold leading-snug tracking-[-0.01em] text-foreground">
                <Link href={`/questions/${item.slug}`} className="hover:text-primary">
                  {item.title}
                </Link>
              </h2>
              <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">{item.shortAnswer}</p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <Link
                  href={`/questions/${item.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover"
                >
                  Открыть вопрос <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <form action={toggleFavoriteAction}>
                  <input type="hidden" name="questionId" value={item.id} />
                  <input type="hidden" name="slug" value={item.slug} />
                  <input type="hidden" name="returnTo" value="/favorites" />
                  <PendingButton
                    pendingLabel="Убираем…"
                    className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-900 disabled:opacity-60"
                  >
                    <Star className="size-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                    Убрать из избранного
                  </PendingButton>
                </form>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-border-strong bg-surface px-6 py-16 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-amber-50 text-amber-600">
            <Star className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-foreground">В избранном пока пусто</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            Открывайте вопросы в каталоге и нажимайте «Добавить в избранное» — сюда попадут те, к которым
            хочется вернуться перед собеседованием.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link
              href="/questions"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
            >
              Перейти в каталог <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/me/mock"
              className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-surface-muted"
            >
              Пройти тренировку
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
