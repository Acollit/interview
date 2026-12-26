import { CheckCircle2, GraduationCap, Sparkles } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:px-8 lg:py-14">
      <div>{children}</div>
      <aside className="band-ink order-first overflow-hidden rounded-3xl p-6 text-white sm:p-7 lg:order-last">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-indigo-100 ring-1 ring-white/15 ring-inset">
          <Sparkles className="size-3.5 text-amber-300" aria-hidden="true" />
          Бесплатно · без рекламы
        </span>
        <h2 className="mt-5 text-2xl font-bold tracking-[-0.025em] text-balance">
          Подготовка к Frontend-собеседованию без хаоса в заметках
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          80 вопросов по 10 темам, развёрнутые ответы со ссылками на документацию, личный прогресс и тренажёр
          mock-интервью — в одном аккаунте.
        </p>
        <ul className="mt-6 space-y-3 text-sm text-slate-200">
          {[
            "Короткий и развёрнутый ответ к каждому вопросу",
            "Отметки «Знаю», «Повторить», «Не знаю» и заметки",
            "Избранное и слабые темы в личном кабинете",
            "Тренажёр со случайными вопросами и таймером",
            "История тренировок и прогресс по темам",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <div className="mt-7 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-ink">
            <GraduationCap className="size-5" aria-hidden="true" />
          </span>
          <p className="text-xs leading-relaxed text-slate-300">
            Личный pet-проект. Данные аккаунта используются только для работы прогресса, избранного и
            тренировок.
          </p>
        </div>
      </aside>
    </div>
  );
}
