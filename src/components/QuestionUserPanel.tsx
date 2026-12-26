"use client";

import { useEffect, useState } from "react";

import type { ProgressState } from "@/db/schema";
import { GuestActions, QuestionActions } from "./QuestionActions";

interface UserStateResponse {
  authenticated: boolean;
  state: ProgressState | null;
  note: string;
  isFavorite: boolean;
}

type PanelState =
  | { phase: "loading" }
  | { phase: "guest" }
  | { phase: "user"; state: ProgressState | null; note: string; isFavorite: boolean }
  | { phase: "error" };

/**
 * Персональная панель действий. Страница вопроса остаётся статической (ISR),
 * а состояние пользователя подгружается с клиента через /api/questions/[slug]/state.
 */
export function QuestionUserPanel({ slug, questionId }: { slug: string; questionId: string }) {
  const [panel, setPanel] = useState<PanelState>({ phase: "loading" });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch(`/api/questions/${encodeURIComponent(slug)}/state`, {
          cache: "no-store",
          credentials: "same-origin",
        });
        if (!response.ok) throw new Error(`Unexpected status ${response.status}`);
        const data = (await response.json()) as UserStateResponse;
        if (cancelled) return;
        if (!data.authenticated) {
          setPanel({ phase: "guest" });
        } else {
          setPanel({ phase: "user", state: data.state, note: data.note, isFavorite: data.isFavorite });
        }
      } catch {
        if (!cancelled) setPanel({ phase: "error" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (panel.phase === "loading") {
    return (
      <div className="rounded-2xl border border-border bg-surface p-5" aria-busy="true" aria-live="polite">
        <span className="sr-only">Загружаем ваш прогресс…</span>
        <div className="h-4 w-28 animate-pulse-soft rounded-full bg-slate-200" />
        <div className="mt-4 h-3 w-full animate-pulse-soft rounded-full bg-slate-100" />
        <div className="mt-5 space-y-2">
          <div className="h-12 w-full animate-pulse-soft rounded-xl bg-slate-200" />
          <div className="h-12 w-full animate-pulse-soft rounded-xl bg-slate-100" />
          <div className="h-12 w-full animate-pulse-soft rounded-xl bg-slate-100" />
        </div>
        <div className="mt-4 h-10 w-full animate-pulse-soft rounded-xl bg-slate-100" />
      </div>
    );
  }

  if (panel.phase === "error") {
    return (
      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-sm font-bold text-foreground">Личный прогресс</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Не удалось загрузить ваш прогресс по этому вопросу. Обновите страницу — ответы и тренажёр остаются
          доступны.
        </p>
        <div className="mt-4 grid gap-2">
          <a
            href="/login"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
          >
            Войти
          </a>
        </div>
      </section>
    );
  }

  if (panel.phase === "guest") {
    return <GuestActions next={`/questions/${slug}`} />;
  }

  return (
    <QuestionActions
      key={`${slug}-${panel.state ?? "none"}-${panel.isFavorite ? "fav" : "nofav"}`}
      questionId={questionId}
      slug={slug}
      state={panel.state}
      note={panel.note}
      isFavorite={panel.isFavorite}
    />
  );
}
