import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CircleHelp,
  Clock,
  History,
  NotebookPen,
  Play,
  RotateCcw,
  Star,
  Target,
  TriangleAlert,
  Trophy,
} from "lucide-react";

import { LevelBadge } from "@/components/Badge";
import { ResetDemoButton } from "@/components/ResetDemoButton";
import { TopicIcon } from "@/components/TopicIcon";
import { requireUser } from "@/lib/access";
import { formatDateTimeRu, pluralRu } from "@/lib/format";
import { formatDuration } from "@/lib/mock";
import { getDashboardData, type TopicProgress } from "@/lib/queries";
import { LEVEL_LABELS } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Обзор подготовки",
  robots: { index: false, follow: false },
};

interface MePageProps {
  searchParams: Promise<{ reset?: string | string[] }>;
}

function TopicBar({ topic }: { topic: TopicProgress }) {
  const total = Math.max(1, topic.total);
  return (
    <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
      <span className="bg-emerald-500" style={{ width: `${(topic.know / total) * 100}%` }} />
      <span className="bg-amber-400" style={{ width: `${(topic.review / total) * 100}%` }} />
      <span className="bg-rose-400" style={{ width: `${(topic.unknown / total) * 100}%` }} />
    </div>
  );
}

function WeakTopicLink({ topic, score }: { topic: TopicProgress; score: number }) {
  return (
    <li key={topic.slug} className="rounded-2xl border border-border bg-surface-muted p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-ink text-white">
            <TopicIcon name={topic.icon} className="size-4" />
          </span>
          <Link
            href={`/questions?topic=${topic.slug}`}
            className="truncate text-sm font-bold text-foreground hover:text-primary"
          >
            {topic.title}
          </Link>
        </div>
        <span className="shrink-0 rounded-full bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 ring-1 ring-border ring-inset">
          {score}%
        </span>
      </div>
      <div className="mt-3">
        <TopicBar topic={topic} />
      </div>
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          Знаю {topic.know} из {topic.total}
          {topic.review > 0 ? ` · повторить ${topic.review}` : ""}
          {topic.unknown > 0 ? ` · не знаю ${topic.unknown}` : ""}
        </span>
        <Link
          href={`/me/mock?topic=${topic.slug}`}
          className="inline-flex items-center gap-1 font-semibold text-primary hover:text-primary-hover"
        >
          Тренировать <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </li>
  );
}

export default async function MePage({ searchParams }: MePageProps) {
  const user = await requireUser("/me");
  const raw = await searchParams;
  const reset = Array.isArray(raw.reset) ? raw.reset[0] : raw.reset;
  const data = await getDashboardData(user.id);
  const total = data.totalPublished;
  const topicScores = data.weakTopics.map((topic) => ({
    topic,
    score: topic.total ? Math.round(((topic.know + topic.review * 0.5) / topic.total) * 100) : 0,
  }));

  const summaryCards = [
    {
      label: "Знаю",
      value: data.know,
      hint: "Отвечу уверенно",
      icon: CheckCircle2,
      accent: "bg-emerald-50 text-emerald-700",
      bar: "bg-emerald-500",
    },
    {
      label: "Повторить",
      value: data.review,
      hint: "Нужно закрепить",
      icon: RotateCcw,
      accent: "bg-amber-50 text-amber-800",
      bar: "bg-amber-400",
    },
    {
      label: "Не знаю",
      value: data.unknown,
      hint: "Разобраться с нуля",
      icon: CircleHelp,
      accent: "bg-rose-50 text-rose-700",
      bar: "bg-rose-400",
    },
    {
      label: "Не отмечено",
      value: data.untouched,
      hint: "Ещё не проходили",
      icon: Target,
      accent: "bg-slate-100 text-slate-600",
      bar: "bg-slate-200",
    },
  ];

  return (
    <div className="space-y-8">
      {reset === "done" ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>Демо-данные сброшены к исходному состоянию: прогресс, избранное, заметки и тренировки восстановлены.</p>
        </div>
      ) : null}
      {reset === "forbidden" ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>Сбросить данные можно только у демо-аккаунта. Ваш прогресс останется без изменений.</p>
        </div>
      ) : null}

      <section aria-labelledby="summary-heading">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="summary-heading" className="text-xl font-bold tracking-[-0.02em] text-foreground">
              Ваш прогресс
            </h2>
            <p className="mt-1 text-sm text-muted">
              {user.name}, вы отметили {data.touched} из {total}{" "}
              {pluralRu(total, ["вопроса", "вопросов", "вопросов"])}. Уверенно знаете — {data.coveragePercent}%.
            </p>
          </div>
          {user.isDemo ? (
            <div className="shrink-0">
              <ResetDemoButton />
            </div>
          ) : null}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <article key={card.label} className="rounded-2xl border border-border bg-surface p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-600">{card.label}</p>
                    <p className="mt-1.5 text-3xl font-bold tracking-[-0.03em] text-foreground">{card.value}</p>
                  </div>
                  <span className={`grid size-10 place-items-center rounded-xl ${card.accent}`}>
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500">{card.hint}</p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <span
                    className={`block h-full rounded-full ${card.bar}`}
                    style={{ width: `${total ? Math.round((card.value / total) * 100) : 0}%` }}
                  />
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-4 rounded-2xl border border-border bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <p className="font-semibold text-slate-700">Покрытие базы вопросов</p>
            <p className="text-xs text-slate-500">
              {data.touched} из {total} · избранное: {data.favoritesCount} · заметки: {data.notesCount}
            </p>
          </div>
          <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
            <span className="bg-emerald-500" style={{ width: `${total ? (data.know / total) * 100 : 0}%` }} />
            <span className="bg-amber-400" style={{ width: `${total ? (data.review / total) * 100 : 0}%` }} />
            <span className="bg-rose-400" style={{ width: `${total ? (data.unknown / total) * 100 : 0}%` }} />
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-emerald-500" /> Знаю — {data.know}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-amber-400" /> Повторить — {data.review}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-rose-400" /> Не знаю — {data.unknown}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-slate-200" /> Не отмечено — {data.untouched}
            </span>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
        <section className="rounded-3xl border border-border bg-surface p-5 sm:p-6" aria-labelledby="topics-progress-heading">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="topics-progress-heading" className="text-lg font-bold tracking-[-0.02em] text-foreground">
                Прогресс по темам
              </h2>
              <p className="mt-1 text-sm text-muted">Видно, где вы уверены, а где стоит вернуться к вопросам.</p>
            </div>
            <Link
              href="/topics"
              className="hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover sm:inline-flex"
            >
              Все темы <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <ul className="mt-5 space-y-4">
            {data.topics.map((topic) => {
              const percent = topic.total ? Math.round((topic.know / topic.total) * 100) : 0;
              return (
                <li key={topic.slug} className="rounded-2xl border border-border bg-surface-muted p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/questions?topic=${topic.slug}`}
                      className="inline-flex min-w-0 items-center gap-2.5 text-sm font-bold text-foreground hover:text-primary"
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-primary ring-1 ring-border ring-inset">
                        <TopicIcon name={topic.icon} className="size-4" />
                      </span>
                      <span className="truncate">{topic.title}</span>
                    </Link>
                    <span className="text-xs text-slate-500">
                      знаю {topic.know} из {topic.total} · {percent}%
                    </span>
                  </div>
                  <div className="mt-3">
                    <TopicBar topic={topic} />
                  </div>
                  <p className="mt-2 text-[11px] text-slate-500">
                    Повторить: {topic.review} · Не знаю: {topic.unknown} · Не отмечено: {topic.untouched}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>

        <aside className="space-y-6">
          <section className="band-ink overflow-hidden rounded-3xl p-6 text-white">
            <span className="grid size-11 place-items-center rounded-2xl bg-white/10 text-indigo-200 ring-1 ring-white/15 ring-inset">
              <Target className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-xl font-bold tracking-[-0.02em]">Mock-интервью</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Случайные вопросы по выбранной теме и уровню, таймер и самооценка. Результат попадёт в историю и
              обновит прогресс.
            </p>
            <Link
              href="/me/mock"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-indigo-50"
            >
              <Play className="size-4" aria-hidden="true" />
              Начать тренировку
            </Link>
          </section>

          <section className="rounded-3xl border border-border bg-surface p-5" aria-labelledby="weak-topics-heading">
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-xl bg-amber-50 text-amber-700">
                <Trophy className="size-4.5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="weak-topics-heading" className="text-base font-bold text-foreground">
                  Слабые темы
                </h2>
                <p className="text-xs text-muted">Куда вернуться в первую очередь</p>
              </div>
            </div>

            {topicScores.length ? (
              <ul className="mt-4 space-y-3">
                {topicScores.map(({ topic, score }) => (
                  <WeakTopicLink key={topic.slug} topic={topic} score={score} />
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-muted">Пока нет данных — начните с нескольких вопросов из каталога.</p>
            )}
          </section>

          <section className="rounded-3xl border border-border bg-surface p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-xl bg-primary-soft text-primary">
                  <Star className="size-4.5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-foreground">Избранное</h2>
                  <p className="text-xs text-muted">
                    {data.favoritesCount} {pluralRu(data.favoritesCount, ["вопрос", "вопроса", "вопросов"])}
                  </p>
                </div>
              </div>
              <Link
                href="/favorites"
                className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-hover"
              >
                Открыть <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-4 flex items-center gap-2 border-t border-border pt-3.5 text-xs text-slate-500">
              <NotebookPen className="size-4" aria-hidden="true" />
              Личных заметок: {data.notesCount}. Их можно редактировать на странице вопроса.
            </div>
          </section>
        </aside>
      </div>

      <section className="rounded-3xl border border-border bg-surface p-5 sm:p-6" aria-labelledby="history-heading">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="history-heading" className="flex items-center gap-2 text-lg font-bold tracking-[-0.02em] text-foreground">
              <History className="size-5 text-primary" aria-hidden="true" />
              История тренировок
            </h2>
            <p className="mt-1 text-sm text-muted">
              Оценка тренировки: «Знаю» — 1, «Повторить» — 0,5, «Не знаю» — 0.
            </p>
          </div>
          <Link
            href="/me/mock"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Новая тренировка <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {data.sessions.length ? (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  <th className="py-2.5 pr-4 font-semibold">Дата</th>
                  <th className="py-2.5 pr-4 font-semibold">Тренировка</th>
                  <th className="py-2.5 pr-4 font-semibold">Вопросов</th>
                  <th className="py-2.5 pr-4 font-semibold">Результат</th>
                  <th className="py-2.5 pr-4 font-semibold">Время</th>
                  <th className="py-2.5 text-right font-semibold">Оценка</th>
                </tr>
              </thead>
              <tbody>
                {data.sessions.map((session) => (
                  <tr key={session.id} className="border-b border-border/70 last:border-b-0">
                    <td className="py-3.5 pr-4 whitespace-nowrap text-slate-600">
                      {formatDateTimeRu(session.finishedAt)}
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-foreground">
                          {session.topicTitle ?? "Все темы"}
                        </span>
                        {session.level ? <LevelBadge level={session.level} /> : null}
                      </div>
                      {session.topicTitle ? (
                        <span className="mt-0.5 block text-[11px] text-slate-400">
                          {LEVEL_LABELS[session.level ?? "junior"]} · {session.topicTitle}
                        </span>
                      ) : null}
                    </td>
                    <td className="py-3.5 pr-4 text-slate-600">{session.totalCount}</td>
                    <td className="py-3.5 pr-4 whitespace-nowrap text-xs text-slate-600">
                      <span className="text-emerald-700">знаю {session.knowCount}</span>
                      {" · "}
                      <span className="text-amber-700">повторить {session.reviewCount}</span>
                      {" · "}
                      <span className="text-rose-700">не знаю {session.unknownCount}</span>
                    </td>
                    <td className="py-3.5 pr-4 whitespace-nowrap text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="size-3.5 text-slate-400" aria-hidden="true" />
                        {formatDuration(session.durationSeconds)}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <span
                        className={`inline-flex min-w-14 justify-center rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${
                          session.scorePercent >= 75
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                            : session.scorePercent >= 50
                              ? "bg-amber-50 text-amber-800 ring-amber-600/20"
                              : "bg-rose-50 text-rose-700 ring-rose-600/20"
                        }`}
                      >
                        {session.scorePercent}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-dashed border-border-strong bg-surface-muted px-6 py-10 text-center">
            <p className="text-base font-semibold text-foreground">Тренировок пока нет</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              Пройдите первое mock-интервью: тренажёр выберет вопросы, засечёт время и сохранит результат здесь.
            </p>
            <Link
              href="/me/mock"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
            >
              <Play className="size-4" aria-hidden="true" /> Начать тренировку
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
