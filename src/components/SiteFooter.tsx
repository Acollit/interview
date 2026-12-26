import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-900/10 bg-surface-muted">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg bg-ink text-white">
              <GraduationCap className="size-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-bold tracking-[-0.02em] text-foreground">Собеседования</span>
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            Публичная база вопросов по Frontend-собеседованиям и личный тренажёр подготовки. Личный
            pet-проект: контент и ответы написаны вручную и сверены с документацией.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-slate-500 uppercase">Подготовка</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li><Link href="/questions" className="hover:text-primary">Каталог вопросов</Link></li>
            <li><Link href="/topics" className="hover:text-primary">Темы</Link></li>
            <li><Link href="/me/mock" className="hover:text-primary">Тренажёр mock-интервью</Link></li>
            <li><Link href="/register" className="hover:text-primary">Регистрация</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-slate-500 uppercase">Аккаунт</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li><Link href="/login" className="hover:text-primary">Вход</Link></li>
            <li><Link href="/me" className="hover:text-primary">Личный кабинет</Link></li>
            <li><Link href="/favorites" className="hover:text-primary">Избранное</Link></li>
            <li><Link href="/api/health" className="hover:text-primary">Статус сервиса</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} «Собеседования». Учебный pet-проект без рекламы и платных функций.</p>
          <p>Next.js 16 · React 19 · PostgreSQL · Drizzle ORM</p>
        </div>
      </div>
    </footer>
  );
}
