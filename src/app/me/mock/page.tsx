import type { Metadata } from "next";
import { Clock, ListChecks, Play, ShieldCheck, Target, Trophy } from "lucide-react";

import { TopicIcon } from "@/components/TopicIcon";
import { requireUser } from "@/lib/access";
import { MOCK_COUNT_OPTIONS } from "@/lib/mock";
import { listTopics } from "@/lib/queries";
import { LEVEL_LABELS } from "@/lib/validation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Тренажёр mock-интервью",
  robots: { index: false, follow: false },
};

const LEVELS = [
  { value: "all", label: "Любой уровень", hint: "junior, middle и senior вперемешку" },
  { value: "junior", label: LEVEL_LABELS.junior, hint: "базовые вопросы" },
  { value: "middle", label: LEVEL_LABELS.middle, hint: "практика и глубина" },
  { value: "senior", label: LEVEL_LABELS.senior, hint: "сложные и дискуссионные" },
];

const COUNT_HINTS: Record<number, string> = {
  5: "Быстрая разминка",
  10: "Оптимальный формат",
  15: "Обстоятельная проверка",
  20: "Полноценное mock-интервью",
};

export default async function MockSetupPage() {
  await requireUser("/me/mock");
  const topics = (await listTopics()).filter((topic) => topic.questionCount > 0);

  return (
    <div>
      <div className="max-w-3xl">
        <p className="font-mono text-xs font-semibold tracking-[0.18em] text-primary uppercase">Тренажёр</p>
        <h1 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
          Mock-интервью: проверьте себя перед настоящим собеседованием
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted">
          Выберите тему, уровень и количество вопросов. Тренажёр случайно выберет вопросы, покажет их по одному
          и засечёт время. После ответа вы сами оцениваете себя — оценка обновит прогресс и попадёт в историю
          тренировок.
        </p>
      </div>

      <form action="/me/mock/run" method="get" className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="space-y-6">
          <fieldset className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
            <legend className="sr-only">Тема тренировки</legend>
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-primary-soft text-primary">
                <Target className="size-4.5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-bold text-foreground">1. Тема</h2>
                <p className="text-xs text-muted">Можно тренировать одну тему или сразу все</p>
              </div>
            </div>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-surface p-3.5 transition hover:border-indigo-300 has-[:checked]:border-primary has-[:checked]:bg-primary-soft">
                <input type="radio" name="topic" value="all" defaultChecked className="size-4 shrink-0 accent-indigo-600" />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-foreground">Все темы</span>
                  <span className="block text-xs text-muted">Случайные вопросы из всей базы</span>
                </span>
              </label>
              {topics.map((topic) => (
                <label
                  key={topic.slug}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-surface p-3.5 transition hover:border-indigo-300 has-[:checked]:border-primary has-[:checked]:bg-primary-soft"
                >
                  <input type="radio" name="topic" value={topic.slug} className="size-4 shrink-0 accent-indigo-600" />
                  <TopicIcon name={topic.icon} className="size-4.5 shrink-0 text-slate-500" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-foreground">{topic.title}</span>
                    <span className="block text-xs text-muted">{topic.questionCount} вопросов</span>
                  </span>
                </label>
              ))}
            </div>
            {!topics.length ? (
              <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
                Опубликованных вопросов пока нет — тренировка станет доступна после наполнения базы.
              </p>
            ) : null}
          </fieldset>

          <fieldset className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
            <legend className="sr-only">Уровень вопросов</legend>
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-primary-soft text-primary">
                <ListChecks className="size-4.5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-bold text-foreground">2. Уровень</h2>
                <p className="text-xs text-muted">Сложность вопросов в тренировке</p>
              </div>
            </div>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {LEVELS.map((level) => (
                <label
                  key={level.value}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-surface p-3.5 transition hover:border-indigo-300 has-[:checked]:border-primary has-[:checked]:bg-primary-soft"
                >
                  <input
                    type="radio"
                    name="level"
                    value={level.value}
                    defaultChecked={level.value === "all"}
                    className="size-4 shrink-0 accent-indigo-600"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-foreground">{level.label}</span>
                    <span className="block text-xs text-muted">{level.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
            <legend className="sr-only">Количество вопросов</legend>
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-primary-soft text-primary">
                <Trophy className="size-4.5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-bold text-foreground">3. Количество вопросов</h2>
                <p className="text-xs text-muted">Сколько вопросов войдёт в тренировку</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {MOCK_COUNT_OPTIONS.map((count) => (
                <label
                  key={count}
                  className="cursor-pointer rounded-xl border border-border bg-surface p-3.5 text-center transition hover:border-indigo-300 has-[:checked]:border-primary has-[:checked]:bg-primary-soft"
                >
                  <input
                    type="radio"
                    name="count"
                    value={count}
                    defaultChecked={count === 10}
                    className="sr-only"
                  />
                  <span className="block text-2xl font-bold tracking-[-0.03em] text-foreground">{count}</span>
                  <span className="mt-1 block text-[11px] leading-snug text-muted">{COUNT_HINTS[count]}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="band-ink rounded-3xl p-6 text-white">
            <h2 className="text-lg font-bold tracking-[-0.02em]">Как проходит тренировка</h2>
            <ol className="mt-4 space-y-3.5 text-sm text-slate-300">
              <li className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/10 font-mono text-[11px] font-semibold text-indigo-200">1</span>
                <span>Вопрос появляется на экране. Сначала попробуйте ответить вслух или на бумаге.</span>
              </li>
              <li className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/10 font-mono text-[11px] font-semibold text-indigo-200">2</span>
                <span>Нажмите «Показать ответ» и сверьтесь с коротким и развёрнутым ответом.</span>
              </li>
              <li className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/10 font-mono text-[11px] font-semibold text-indigo-200">3</span>
                <span>Оцените себя: «Знаю», «Повторить» или «Не знаю». Оценка обновит прогресс.</span>
              </li>
            </ol>
            <button
              type="submit"
              disabled={!topics.length}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Play className="size-4" aria-hidden="true" />
              Начать тренировку
            </button>
            <p className="mt-2.5 text-center text-[11px] text-slate-400">
              Таймер запустится сразу после перехода к вопросам
            </p>
          </div>

          <div className="rounded-3xl border border-border bg-surface p-5 text-sm">
            <p className="flex items-center gap-2 font-bold text-foreground">
              <Clock className="size-4 text-primary" aria-hidden="true" />
              Время и оценка
            </p>
            <p className="mt-2 leading-relaxed text-muted">
              Время тренировки фиксируется автоматически. Итоговая оценка: «Знаю» — 1 балл, «Повторить» — 0,5,
              «Не знаю» — 0.
            </p>
            <p className="mt-3 flex items-start gap-2 leading-relaxed text-muted">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden="true" />
              Если закрыть страницу до завершения, тренировка не сохранится — прогресс обновится только после
              последнего ответа.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
