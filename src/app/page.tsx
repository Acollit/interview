import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  CircleHelp,
  Clock,
  GraduationCap,
  RotateCcw,
  Shield,
  Sparkles,
  Star,
  Target,
} from "lucide-react";

import { demoLoginAction } from "@/actions/auth";
import { PendingButton } from "@/components/PendingButton";
import { TopicIcon } from "@/components/TopicIcon";
import { getPublicStats, listTopics, type PublicStats, type TopicSummary } from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Собеседования — вопросы и тренажёр для Frontend-собеседований",
  description:
    "80 вопросов по 10 темам Frontend-собеседований: короткие и развёрнутые ответы, личный прогресс, избранное и тренажёр mock-интервью. Бесплатный pet-проект.",
  alternates: { canonical: "/" },
};

const EMPTY_STATS: PublicStats = { questions: 0, topics: 0, junior: 0, middle: 0, senior: 0 };

async function loadHomeData(): Promise<{ stats: PublicStats; topics: TopicSummary[]; dbReady: boolean }> {
  try {
    const [stats, topics] = await Promise.all([getPublicStats(), listTopics()]);
    return { stats, topics, dbReady: true };
  } catch (error) {
    console.error("Home page: failed to load data", error);
    return { stats: EMPTY_STATS, topics: [], dbReady: false };
  }
}

const FEATURES = [
  {
    icon: BookOpen,
    title: "Ответы, а не просто список вопросов",
    text: "У каждого вопроса есть короткий ответ для быстрого повторения и развёрнутый — с примерами кода, подводными камнями и ссылками на официальную документацию.",
  },
  {
    icon: Target,
    title: "Тренажёр mock-интервью",
    text: "Соберите тренировку по теме, уровню и количеству вопросов. Таймер, карточки, самооценка и история результатов — как на настоящем собеседовании, только без стресса.",
  },
  {
    icon: BarChart3,
    title: "Прогресс и слабые темы",
    text: "Отмечайте «Знаю», «Повторить» или «Не знаю». Кабинет показывает покрытие по темам, слабые места и вопросы, к которым стоит вернуться.",
  },
  {
    icon: Shield,
    title: "Редактор с черновиками и публикацией",
    text: "Контент ведётся через админку: темы, вопросы, теги, черновики и публикация. Роли user / editor / admin разделяют доступ к редактированию.",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Разберитесь в вопросе",
    text: "Прочитайте короткий ответ, затем развёрнутый: примеры кода, частые ошибки и ссылки на документацию.",
  },
  {
    number: "02",
    title: "Отметьте свой уровень",
    text: "«Знаю», «Повторить» или «Не знаю» — прогресс, заметки и избранное сохраняются в личном кабинете.",
  },
  {
    number: "03",
    title: "Пройдите mock-интервью",
    text: "Тренажёр случайно выберет вопросы, засечёт время и обновит прогресс по вашей самооценке.",
  },
];

export default async function HomePage() {
  const { stats, topics, dbReady } = await loadHomeData();
  const totalQuestions = stats.questions;

  return (
    <>
      {/* Hero */}
      <section className="hero-surface relative overflow-hidden text-white">
        <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl gap-14 px-4 pt-14 pb-24 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10 lg:px-8 lg:pt-20 lg:pb-28">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-indigo-100 ring-1 ring-white/15 ring-inset">
              <Sparkles className="size-3.5 text-amber-300" aria-hidden="true" />
              Frontend · React · TypeScript · Next.js
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-[-0.035em] text-balance sm:text-5xl xl:text-[3.65rem] xl:leading-[1.04]">
              Вопросы, которые спрашивают на Frontend-собеседовании —{" "}
              <span className="text-indigo-300">с ответами и тренажёром</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {totalQuestions > 0 ? `${totalQuestions} вопросов` : "База вопросов"} по {stats.topics || 10} темам:
              JavaScript, TypeScript, React, Next.js, HTML и CSS, браузер и сеть, Git, тестирование, архитектура
              и производительность. Учите, отмечайте прогресс и тренируйтесь на mock-интервью.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink shadow-lg shadow-indigo-950/30 transition hover:bg-indigo-50"
              >
                Начать подготовку
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/questions"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Смотреть каталог
              </Link>
              <form action={demoLoginAction}>
                <PendingButton
                  pendingLabel="Входим в демо…"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-indigo-200 transition hover:bg-white/5 hover:text-white sm:w-auto"
                >
                  <Sparkles className="size-4" aria-hidden="true" />
                  Демо без регистрации
                </PendingButton>
              </form>
            </div>

            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400">
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-emerald-400" aria-hidden="true" /> Бесплатно и без рекламы
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-emerald-400" aria-hidden="true" /> Демо-аккаунт с готовым прогрессом
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-emerald-400" aria-hidden="true" /> Ответы сверены с документацией
              </li>
            </ul>
          </div>

          {/* Декоративный превью вопроса */}
          <div className="animate-fade-up animate-delay-2 relative mx-auto w-full max-w-lg lg:mx-0" aria-hidden="true">
            <div className="absolute -top-6 -right-4 hidden w-72 rotate-6 rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur sm:block">
              <div className="h-2.5 w-20 rounded-full bg-white/20" />
              <div className="mt-4 h-3.5 w-48 rounded-full bg-white/15" />
              <div className="mt-2 h-3.5 w-36 rounded-full bg-white/10" />
            </div>
            <div className="absolute -bottom-8 -left-4 hidden h-36 w-60 -rotate-3 rounded-3xl border border-white/10 bg-indigo-400/10 backdrop-blur sm:block" />

            <div className="relative rounded-[1.75rem] border border-white/15 bg-white p-6 text-ink shadow-2xl shadow-black/40 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                  <span className="size-1.5 rounded-full bg-amber-400" />
                  JavaScript
                </span>
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-600/20 ring-inset">
                  Senior
                </span>
                <span className="ml-auto font-mono text-[11px] text-slate-400">senior · 8 из 8</span>
              </div>
              <h2 className="mt-4 text-xl font-bold tracking-[-0.015em] text-slate-900">
                Как работает event loop в JavaScript?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Event loop постоянно забирает задачи из очередей и выполняет их, когда стек вызовов пуст.
                Сначала — микрозадачи (промисы, queueMicrotask), затем — макрозадачи (таймеры, события)…
              </p>
              <div className="mt-5 grid grid-cols-3 gap-2">
                <span className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-2 py-2.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/20 ring-inset">
                  <CheckCircle2 className="size-3.5" /> Знаю
                </span>
                <span className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-50 px-2 py-2.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-600/20 ring-inset">
                  <RotateCcw className="size-3.5" /> Повторить
                </span>
                <span className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-2 py-2.5 text-xs font-semibold text-slate-500 ring-1 ring-slate-200 ring-inset">
                  <CircleHelp className="size-3.5" /> Не знаю
                </span>
              </div>
              <div className="mt-5 flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5 ring-1 ring-slate-200/70 ring-inset">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-ink text-white">
                  <GraduationCap className="size-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                    <span>Ваш прогресс</span>
                    <span className="font-semibold text-slate-800">60%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full w-[60%] rounded-full bg-gradient-to-r from-indigo-600 to-violet-500" />
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-3.5" /> 3 минуты на повторение
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-700">
                  <Star className="size-3.5" /> В избранном
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Живые счётчики */}
      <section className="relative z-10 mx-auto -mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-border bg-border shadow-[0_24px_60px_-36px_rgba(16,19,35,0.45)] lg:grid-cols-4">
          {[
            { label: "вопросов в базе", value: stats.questions, hint: "с коротким и развёрнутым ответом" },
            { label: "тем", value: stats.topics, hint: "от JavaScript до архитектуры" },
            { label: "уровня junior", value: stats.junior, hint: "базовые вопросы для старта" },
            { label: "уровней middle и senior", value: stats.middle + stats.senior, hint: "глубокие темы для роста" },
          ].map((item) => (
            <div key={item.label} className="bg-surface px-5 py-6 sm:px-7 sm:py-7">
              <p className="text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">{item.value}</p>
              <p className="mt-1 text-sm font-semibold text-slate-700">{item.label}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{item.hint}</p>
            </div>
          ))}
        </div>
        {!dbReady ? (
          <p className="mt-3 rounded-xl bg-amber-50 px-4 py-2.5 text-sm text-amber-800 ring-1 ring-amber-600/20 ring-inset">
            База данных временно недоступна — счётчики и темы появятся после восстановления подключения.
          </p>
        ) : null}
      </section>

      {/* Что внутри */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold tracking-[0.18em] text-primary uppercase">Что внутри</p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-balance text-foreground sm:text-4xl">
            Не просто список вопросов, а полный цикл подготовки
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted">
            Сначала разбираетесь в теме, затем проверяете себя на тренажёре и возвращаетесь к слабым местам.
            Всё в одном месте — без конспектов в заметках и разрозненных вкладок.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="flex flex-col rounded-2xl border border-border bg-surface p-6 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-28px_rgba(16,19,35,0.4)]"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-primary-soft text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-bold tracking-[-0.01em] text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{feature.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Темы */}
      <section className="border-y border-border bg-surface-muted/70">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold tracking-[0.18em] text-primary uppercase">Темы</p>
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-balance text-foreground sm:text-4xl">
                {stats.topics || 10} тем — от основ языка до архитектуры
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted">
                Каждая тема — это вопросы разных уровней: junior, middle и senior. Выбирайте тему и переходите
                к вопросам или сразу к тренировке.
              </p>
            </div>
            <Link
              href="/topics"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover"
            >
              Все темы <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          {topics.length ? (
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {topics.map((topic) => (
                <Link
                  key={topic.slug}
                  href={`/questions?topic=${topic.slug}`}
                  className="group flex flex-col rounded-2xl border border-border bg-surface p-5 transition duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-[0_18px_40px_-28px_rgba(67,56,202,0.4)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid size-10 place-items-center rounded-xl bg-ink text-white transition-colors group-hover:bg-primary">
                      <TopicIcon name={topic.icon} className="size-5" />
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                      {topic.questionCount} вопр.
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold tracking-[-0.01em] text-foreground">{topic.title}</h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{topic.description}</p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-2xl border border-dashed border-border-strong bg-surface p-10 text-center">
              <p className="text-base font-semibold text-foreground">Темы пока не загружены</p>
              <p className="mt-2 text-sm text-muted">
                Выполните миграции и сид базы данных — после этого здесь появится каталог.
              </p>
              <Link href="/questions" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                Перейти в каталог <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Как это работает + CTA */}
      <section className="band-ink relative overflow-hidden text-white">
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-[0.18em] text-indigo-300 uppercase">Как это работает</p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-balance sm:text-4xl">
              Три шага от «читаю ответы» до «уверенно отвечаю»
            </h2>
          </div>

          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((step) => (
              <li key={step.number} className="relative border-t border-white/15 pt-6">
                <span className="font-mono text-xs font-semibold tracking-[0.2em] text-amber-300">{step.number}</span>
                <h3 className="mt-3 text-xl font-bold tracking-[-0.015em]">{step.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{step.text}</p>
              </li>
            ))}
          </ol>

          <div className="mt-16 grid gap-8 rounded-3xl border border-white/10 bg-white/[0.06] p-7 backdrop-blur sm:p-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/20 ring-inset">
                <Sparkles className="size-3.5" aria-hidden="true" />
                Демо-аккаунт
              </div>
              <h2 className="mt-4 text-2xl font-bold tracking-[-0.025em] text-balance sm:text-3xl">
                Посмотрите продукт изнутри за одну минуту
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
                Демо-пользователь уже прошёл часть вопросов: в кабинете есть прогресс по темам, избранное,
                заметки и история тренировок. Данные можно сбросить одной кнопкой — они не затрагивают других
                пользователей.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <form action={demoLoginAction}>
                  <PendingButton
                    pendingLabel="Входим в демо…"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-indigo-50 sm:w-auto"
                  >
                    Войти в демо-аккаунт
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </PendingButton>
                </form>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Создать свой аккаунт
                </Link>
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-ink/60 p-5 font-mono text-xs leading-relaxed text-slate-300 sm:p-6">
              <p className="text-slate-500">{"// что уже есть в демо"}</p>
              <p className="mt-3">
                <span className="text-indigo-300">progress</span>: 58 отмечено{" "}
                <span className="text-slate-500">{"// знаю / повторить / не знаю"}</span>
              </p>
              <p>
                <span className="text-indigo-300">favorites</span>: 10 вопросов
              </p>
              <p>
                <span className="text-indigo-300">sessions</span>: 3 завершённые тренировки
              </p>
              <p>
                <span className="text-indigo-300">notes</span>: личные заметки к вопросам
              </p>
              <p className="mt-3 text-emerald-300">→ можно сбросить в кабинете в любой момент</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
