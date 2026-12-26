"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";

import { resetDemoAction } from "@/actions/demo";
import { useHydrated } from "@/lib/use-hydrated";

/**
 * Кнопка сброса демо-аккаунта. После успешного server action выполняет полную
 * навигацию на /me?reset=...: так баннер и пересчитанные счётчики гарантированно
 * приходят с сервера, без гонок клиентского router cache.
 */
export function ResetDemoButton() {
  const hydrated = useHydrated();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setPending(true);
    setError(null);
    try {
      const result = await resetDemoAction();
      window.location.assign(result.status === "done" ? "/me?reset=done" : "/me?reset=forbidden");
    } catch {
      setPending(false);
      setError("Не удалось сбросить демо-данные. Попробуйте ещё раз.");
    }
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      <button
        type="button"
        onClick={handleClick}
        disabled={pending || !hydrated}
        aria-busy={pending}
        title="Вернуть демо-аккаунт к исходному состоянию"
        className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-primary disabled:opacity-60"
      >
        <RotateCcw className="size-3.5" aria-hidden="true" />
        {pending ? "Сбрасываем…" : "Сбросить демо-данные"}
      </button>
      {error ? (
        <p role="alert" className="text-xs text-rose-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
