"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  CircleHelp,
  LoaderCircle,
  Lock,
  NotebookPen,
  RotateCcw,
  Star,
  TriangleAlert,
  X,
} from "lucide-react";

import { clearProgressAction, saveNoteAction, setProgressAction, toggleFavoriteAction } from "@/actions/progress";
import type { ProgressState } from "@/db/schema";

interface QuestionActionsProps {
  questionId: string;
  slug: string;
  state: ProgressState | null;
  note: string;
  isFavorite: boolean;
}

const OPTIONS: {
  value: ProgressState;
  label: string;
  hint: string;
  icon: typeof CheckCircle2;
  active: string;
  idle: string;
}[] = [
  {
    value: "know",
    label: "Знаю",
    hint: "Отвечу уверенно",
    icon: CheckCircle2,
    active: "border-emerald-500 bg-emerald-50 text-emerald-800",
    idle: "border-border bg-surface text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/60",
  },
  {
    value: "review",
    label: "Повторить",
    hint: "Отвечу с подсказкой",
    icon: RotateCcw,
    active: "border-amber-500 bg-amber-50 text-amber-900",
    idle: "border-border bg-surface text-slate-700 hover:border-amber-300 hover:bg-amber-50/60",
  },
  {
    value: "unknown",
    label: "Не знаю",
    hint: "Нужно разобраться",
    icon: CircleHelp,
    active: "border-rose-500 bg-rose-50 text-rose-800",
    idle: "border-border bg-surface text-slate-700 hover:border-rose-300 hover:bg-rose-50/60",
  },
];

export function QuestionActions({ questionId, slug, state: initialState, note: initialNote, isFavorite: initialFavorite }: QuestionActionsProps) {
  const router = useRouter();
  const [state, setState] = useState<ProgressState | null>(initialState);
  const [note, setNote] = useState(initialNote);
  const [isFavorite, setIsFavorite] = useState(initialFavorite);
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState<"progress" | "favorite" | "note" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const returnTo = `/questions/${slug}`;

  const run = (kind: "progress" | "favorite" | "note", action: () => Promise<void>, onSuccess?: () => void) => {
    if (pending) return;
    setError(null);
    setBusy(kind);
    startTransition(async () => {
      try {
        await action();
        onSuccess?.();
        router.refresh();
      } catch {
        setError("Не удалось сохранить изменения. Проверьте соединение и попробуйте ещё раз.");
      } finally {
        setBusy(null);
      }
    });
  };

  const handleProgress = (next: ProgressState) => {
    const formData = new FormData();
    formData.set("questionId", questionId);
    formData.set("state", next);
    formData.set("slug", slug);
    formData.set("returnTo", returnTo);
    run("progress", () => setProgressAction(formData), () => setState(next));
  };

  const handleClear = () => {
    const formData = new FormData();
    formData.set("questionId", questionId);
    formData.set("slug", slug);
    formData.set("returnTo", returnTo);
    run("progress", () => clearProgressAction(formData), () => setState(null));
  };

  const handleFavorite = () => {
    const formData = new FormData();
    formData.set("questionId", questionId);
    formData.set("slug", slug);
    formData.set("returnTo", returnTo);
    run("favorite", () => toggleFavoriteAction(formData), () => setIsFavorite((value) => !value));
  };

  const handleNote = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const saved = note.trim();
    const formData = new FormData();
    formData.set("questionId", questionId);
    formData.set("slug", slug);
    formData.set("returnTo", returnTo);
    formData.set("note", saved);
    run("note", () => saveNoteAction(formData), () => setNote(saved));
  };

  return (
    <div className="space-y-4">
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      ) : null}

      <section className="rounded-2xl border border-border bg-surface p-5 shadow-[0_16px_40px_-32px_rgba(16,19,35,0.4)]">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-foreground">Ваш прогресс</h2>
          {state ? (
            <button
              type="button"
              onClick={handleClear}
              disabled={pending}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-foreground disabled:opacity-60"
            >
              {busy === "progress" ? (
                <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <X className="size-3.5" aria-hidden="true" />
              )}
              Сбросить
            </button>
          ) : null}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Оцените ответ честно — по этим отметкам строится прогресс и подбор слабых тем.
        </p>

        <div className="mt-4 space-y-2">
          {OPTIONS.map((option) => {
            const active = state === option.value;
            const Icon = option.icon;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleProgress(option.value)}
                disabled={pending}
                aria-pressed={active}
                className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition disabled:opacity-70 ${
                  active ? option.active : option.idle
                }`}
              >
                <Icon className="size-4.5 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{option.label}</span>
                  <span className="block text-[11px] opacity-70">{option.hint}</span>
                </span>
                {active ? (
                  busy === "progress" ? (
                    <LoaderCircle className="size-4 shrink-0 animate-spin" aria-hidden="true" />
                  ) : (
                    <Check className="size-4 shrink-0" aria-hidden="true" />
                  )
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="mt-4 border-t border-border pt-4">
          <button
            type="button"
            onClick={handleFavorite}
            disabled={pending}
            aria-pressed={isFavorite}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition disabled:opacity-70 ${
              isFavorite
                ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                : "border-border bg-surface text-slate-700 hover:border-amber-300 hover:bg-amber-50"
            }`}
          >
            {busy === "favorite" ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Star className={`size-4 ${isFavorite ? "fill-amber-400 text-amber-500" : ""}`} aria-hidden="true" />
            )}
            {isFavorite ? "В избранном" : "Добавить в избранное"}
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
          <NotebookPen className="size-4 text-primary" aria-hidden="true" />
          Личная заметка
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Видна только вам. Например: «Забыл про microtask после await — повторить пример с setTimeout».
        </p>
        <form onSubmit={handleNote} className="mt-3">
          <label htmlFor="question-note" className="sr-only">
            Заметка к вопросу
          </label>
          <textarea
            id="question-note"
            name="note"
            rows={4}
            maxLength={1000}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Что запомнить по этому вопросу?"
            className="w-full resize-y rounded-xl border border-border bg-surface-muted px-3.5 py-2.5 text-sm leading-relaxed text-foreground placeholder:text-slate-400 focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/15 focus:outline-none"
          />
          <button
            type="submit"
            disabled={pending}
            className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {busy === "note" ? (
              <>
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                Сохраняем…
              </>
            ) : (
              "Сохранить заметку"
            )}
          </button>
        </form>
      </section>
    </div>
  );
}

/** Заглушка для гостей: мотивирует войти или зарегистрироваться. */
export function GuestActions({ next }: { next: string }) {
  const encoded = encodeURIComponent(next);
  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-[0_16px_40px_-32px_rgba(16,19,35,0.4)]">
      <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary">
        <Lock className="size-5" aria-hidden="true" />
      </span>
      <h2 className="mt-3 text-base font-bold text-foreground">Сохраняйте прогресс</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Войдите или создайте аккаунт, чтобы отмечать вопросы, писать заметки, добавлять их в избранное и
        проходить тренажёр. Ответы доступны без регистрации.
      </p>
      <ul className="mt-4 space-y-2 text-sm text-slate-700">
        <li className="flex items-center gap-2">
          <CheckCircle2 className="size-4 text-emerald-600" aria-hidden="true" /> Прогресс по темам и уровням
        </li>
        <li className="flex items-center gap-2">
          <CheckCircle2 className="size-4 text-emerald-600" aria-hidden="true" /> Заметки и избранное
        </li>
        <li className="flex items-center gap-2">
          <CheckCircle2 className="size-4 text-emerald-600" aria-hidden="true" /> История mock-интервью
        </li>
      </ul>
      <div className="mt-5 grid gap-2">
        <a
          href={`/register?next=${encoded}`}
          className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
        >
          Создать аккаунт
        </a>
        <a
          href={`/login?next=${encoded}`}
          className="inline-flex items-center justify-center rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-surface-muted"
        >
          Войти
        </a>
      </div>
    </section>
  );
}
