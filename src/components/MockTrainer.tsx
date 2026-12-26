"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Clock,
  LoaderCircle,
  RotateCcw,
  Sparkles,
  Target,
  TriangleAlert,
  Trophy,
} from "lucide-react";

import { saveMockSessionAction } from "@/actions/mock";
import type { MockQuestion } from "@/lib/queries";
import type { ProgressState, QuestionLevel } from "@/db/schema";
import { formatDuration, mockScorePercent } from "@/lib/mock";
import { Markdown } from "./Markdown";
import { TopicIcon } from "./TopicIcon";
import { LevelBadge } from "./Badge";

interface MockTrainerProps {
  questions: MockQuestion[];
  topicSlug: string | null;
  level: QuestionLevel | null;
}

interface Answer {
  questionId: string;
  assessment: ProgressState;
}

function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

const ASSESSMENT_OPTIONS: {
  value: ProgressState;
  label: string;
  hint: string;
  icon: typeof Check;
  className: string;
}[] = [
  {
    value: "know",
    label: "Знаю",
    hint: "Ответил уверенно",
    icon: CheckCircle2,
    className: "border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-500 hover:bg-emerald-100",
  },
  {
    value: "review",
    label: "Повторить",
    hint: "Ответил с подсказкой",
    icon: RotateCcw,
    className: "border-amber-200 bg-amber-50 text-amber-900 hover:border-amber-500 hover:bg-amber-100",
  },
  {
    value: "unknown",
    label: "Не знаю",
    hint: "Нужно разобраться",
    icon: CircleHelp,
    className: "border-rose-200 bg-rose-50 text-rose-800 hover:border-rose-500 hover:bg-rose-100",
  },
];

export function MockTrainer({ questions, topicSlug, level }: MockTrainerProps) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [finished, setFinished] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [finalDuration, setFinalDuration] = useState(0);
  const [saving, setSaving] = useState(false);
  const [savedSessionId, setSavedSessionId] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const startedAtRef = useRef<number>(0);

  useEffect(() => {
    startedAtRef.current = Date.now();
    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAtRef.current) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const current = questions[index];
  const total = questions.length;

  const persist = async (finalAnswers: Answer[], duration: number) => {
    setSaving(true);
    setSaveError(null);
    try {
      const result = await saveMockSessionAction({
        topicSlug,
        level,
        durationSeconds: duration,
        answers: finalAnswers,
      });
      if (result.ok) {
        setSavedSessionId(result.sessionId);
      } else {
        setSaveError(result.error);
      }
    } catch {
      setSaveError("Не удалось связаться с сервером. Проверьте соединение и попробуйте сохранить ещё раз.");
    } finally {
      setSaving(false);
    }
  };

  const handleAssess = (assessment: ProgressState) => {
    if (!current || finished) return;
    const nextAnswers = [...answers, { questionId: current.id, assessment }];
    setAnswers(nextAnswers);
    setRevealed(false);
    if (index + 1 >= total) {
      const duration = elapsed;
      setFinalDuration(duration);
      setElapsed(duration);
      setFinished(true);
      void persist(nextAnswers, duration);
    } else {
      setIndex(index + 1);
    }
  };

  if (!current) {
    return null;
  }

  if (finished) {
    const duration = finalDuration;
    const score = mockScorePercent(answers);
    const counts = {
      know: answers.filter((answer) => answer.assessment === "know").length,
      review: answers.filter((answer) => answer.assessment === "review").length,
      unknown: answers.filter((answer) => answer.assessment === "unknown").length,
    };
    const verdict =
      score >= 80
        ? { title: "Отличный результат!", text: "Вы уверенно отвечаете на большинство вопросов. Можно переходить к более сложным темам или увеличить длительность тренировки.", tone: "emerald" }
        : score >= 55
          ? { title: "Хорошая база", text: "Основу вы знаете. Загляните в вопросы с отметкой «Повторить» и «Не знаю» — и через пару дней попробуйте ещё раз.", tone: "amber" }
          : { title: "Есть над чем поработать", text: "Это нормально: тренировка показала, куда двигаться дальше. Разберите ответы и вернитесь к вопросам через день-два.", tone: "rose" };

    return (
      <div className="mx-auto max-w-3xl">
        <section className="rounded-3xl border border-border bg-surface p-6 text-center shadow-[0_24px_60px_-48px_rgba(16,19,35,0.45)] sm:p-10">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-600/20 ring-inset">
            <Trophy className="size-8" aria-hidden="true" />
          </span>
          <p className="mt-5 font-mono text-xs font-semibold tracking-[0.18em] text-primary uppercase">Тренировка завершена</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-foreground">{verdict.title}</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted">{verdict.text}</p>

          <div className="mx-auto mt-7 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="rounded-2xl bg-ink px-4 py-4 text-white">
              <p className="text-3xl font-bold tracking-[-0.03em]">{score}%</p>
              <p className="mt-0.5 text-[11px] text-slate-300">итоговая оценка</p>
            </div>
            <div className="rounded-2xl border border-border bg-surface-muted px-4 py-4">
              <p className="text-2xl font-bold text-emerald-700">{counts.know}</p>
              <p className="mt-0.5 text-[11px] text-slate-500">знаю</p>
            </div>
            <div className="rounded-2xl border border-border bg-surface-muted px-4 py-4">
              <p className="text-2xl font-bold text-amber-700">{counts.review}</p>
              <p className="mt-0.5 text-[11px] text-slate-500">повторить</p>
            </div>
            <div className="rounded-2xl border border-border bg-surface-muted px-4 py-4">
              <p className="text-2xl font-bold text-rose-700">{counts.unknown}</p>
              <p className="mt-0.5 text-[11px] text-slate-500">не знаю</p>
            </div>
            <div className="col-span-2 rounded-2xl border border-border bg-surface-muted px-4 py-4 sm:col-span-1">
              <p className="text-2xl font-bold text-foreground">{formatDuration(duration)}</p>
              <p className="mt-0.5 text-[11px] text-slate-500">время</p>
            </div>
          </div>

          <div className="mx-auto mt-6 max-w-2xl">
            {saving ? (
              <div className="flex items-center justify-center gap-2 rounded-2xl bg-indigo-50 px-4 py-3 text-sm font-medium text-indigo-800">
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                Сохраняем результат и обновляем прогресс…
              </div>
            ) : savedSessionId ? (
              <div role="status" className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Результат сохранён в истории тренировок, прогресс по вопросам обновлён.
              </div>
            ) : saveError ? (
              <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800">
                <div className="flex items-start justify-center gap-2">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <p>{saveError}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void persist(answers, duration)}
                  className="mt-3 inline-flex items-center gap-2 rounded-full bg-rose-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-800"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  Сохранить результат ещё раз
                </button>
              </div>
            ) : null}
          </div>

          <div className="mt-6 grid gap-2.5 sm:grid-cols-3">
            <Link
              href="/me"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
            >
              В личный кабинет <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/me/mock"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-surface px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-surface-muted"
            >
              <Target className="size-4" aria-hidden="true" />
              Новая настройка
            </Link>
            <Link
              href="/questions"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-surface px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-surface-muted"
            >
              Каталог вопросов
            </Link>
          </div>
        </section>

        <section className="mt-6 rounded-3xl border border-border bg-surface p-5 sm:p-6">
          <h2 className="text-base font-bold text-foreground">Разбор тренировки</h2>
          <p className="mt-1 text-sm text-muted">Вопросы, которые были в этой сессии, и ваша самооценка.</p>
          <ol className="mt-4 divide-y divide-border">
            {questions.map((question, questionIndex) => {
              const answer = answers[questionIndex];
              const state = answer?.assessment ?? "review";
              const label = state === "know" ? "Знаю" : state === "review" ? "Повторить" : "Не знаю";
              const badgeClass =
                state === "know"
                  ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                  : state === "review"
                    ? "bg-amber-50 text-amber-800 ring-amber-600/20"
                    : "bg-rose-50 text-rose-700 ring-rose-600/20";
              return (
                <li key={question.id} className="flex items-start gap-3 py-3">
                  <span className="mt-0.5 font-mono text-xs text-slate-400">{String(questionIndex + 1).padStart(2, "0")}</span>
                  <div className="min-w-0 flex-1">
                    <Link href={`/questions/${question.slug}`} className="text-sm font-semibold text-foreground hover:text-primary">
                      {question.title}
                    </Link>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                      <TopicIcon name={question.topicIcon} className="size-3.5" />
                      {question.topicTitle}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${badgeClass}`}>
                    {label}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    );
  }

  const progressPercent = Math.round((index / total) * 100);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs font-semibold tracking-[0.18em] text-primary uppercase">Mock-интервью</p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-[-0.025em] text-foreground sm:text-3xl">
            Вопрос {index + 1} из {total}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 font-mono text-sm font-semibold text-slate-700">
            <Clock className="size-4 text-primary" aria-hidden="true" />
            {formatClock(elapsed)}
          </span>
          <span className="hidden items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium text-slate-500 sm:inline-flex">
            <Sparkles className="size-3.5 text-amber-500" aria-hidden="true" />
            прогресс сохранится в конце
          </span>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-500 transition-[width] duration-300"
            style={{ width: `${Math.max(4, progressPercent)}%` }}
          />
        </div>
        <span className="font-mono text-xs font-semibold text-slate-500">{progressPercent}%</span>
      </div>

      <article className="mt-6 rounded-3xl border border-border bg-surface p-6 shadow-[0_24px_60px_-48px_rgba(16,19,35,0.45)] sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-white">
            <TopicIcon name={current.topicIcon} className="size-3.5" />
            {current.topicTitle}
          </span>
          <LevelBadge level={current.level} />
          {current.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">
              #{tag}
            </span>
          ))}
        </div>

        <h2 className="mt-5 text-2xl font-bold tracking-[-0.025em] text-balance text-foreground sm:text-[1.75rem] sm:leading-snug">
          {current.title}
        </h2>

        {!revealed ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border-strong bg-surface-muted px-5 py-8 text-center">
            <p className="mx-auto max-w-lg text-sm leading-relaxed text-muted">
              Сформулируйте ответ вслух или запишите основные тезисы. Затем откройте эталонный ответ и честно
              оцените себя.
            </p>
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover"
            >
              Показать ответ
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
            <p className="mt-3 text-[11px] text-slate-400">Таймер продолжает идти</p>
          </div>
        ) : (
          <div className="mt-7">
            <div className="rounded-2xl border border-indigo-100 bg-primary-soft/70 p-5">
              <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-primary uppercase">Короткий ответ</p>
              <p className="mt-2 text-base leading-relaxed font-medium text-slate-800">{current.shortAnswer}</p>
            </div>

            <div className="mt-6 max-h-[30rem] overflow-y-auto rounded-2xl border border-border bg-surface-muted/60 p-5 sm:p-6">
              <Markdown>{current.answerMarkdown}</Markdown>
            </div>

            <div className="mt-6 border-t border-border pt-5">
              <p className="text-center text-sm font-semibold text-foreground">Насколько уверенно вы ответили?</p>
              <p className="mt-1 text-center text-xs text-muted">
                Оценка обновит прогресс по вопросу и сохранится в истории тренировки.
              </p>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                {ASSESSMENT_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleAssess(option.value)}
                      className={`flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition ${option.className}`}
                    >
                      <Icon className="size-5 shrink-0" aria-hidden="true" />
                      <span>
                        <span className="block text-sm font-bold">{option.label}</span>
                        <span className="block text-[11px] opacity-75">{option.hint}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </article>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <Link href="/me/mock" className="font-medium hover:text-primary">
          ← Изменить настройки тренировки
        </Link>
        <span>
          Отвечено: {answers.length} из {total}. После последнего вопроса результат сохранится автоматически.
        </span>
      </div>
    </div>
  );
}
