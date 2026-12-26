import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, LayoutDashboard, ShieldOff } from "lucide-react";

export const metadata: Metadata = {
  title: "Доступ ограничен",
  robots: { index: false, follow: false },
};

export default function ForbiddenPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6 lg:py-28">
      <span className="grid size-16 place-items-center rounded-2xl bg-amber-50 text-amber-700 ring-1 ring-amber-600/20 ring-inset">
        <ShieldOff className="size-8" aria-hidden="true" />
      </span>
      <p className="mt-6 font-mono text-xs font-semibold tracking-[0.18em] text-primary uppercase">403</p>
      <h1 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">Доступ ограничен</h1>
      <p className="mt-3 max-w-lg text-base leading-relaxed text-muted">
        Раздел редактора доступен только пользователям с ролью editor или admin. Если вы считаете, что это
        ошибка, войдите под аккаунтом редактора или вернитесь в личный кабинет.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/me"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
        >
          <LayoutDashboard className="size-4" aria-hidden="true" />
          В личный кабинет
        </Link>
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-surface px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-surface-muted"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          На главную
        </Link>
      </div>
    </div>
  );
}
