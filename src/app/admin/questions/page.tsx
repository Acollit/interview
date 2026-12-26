import Link from "next/link";
import { Layers, Pencil, Plus } from "lucide-react";

import { LevelBadge, StatusBadge } from "@/components/Badge";
import { formatDateRu } from "@/lib/format";
import { getAdminStats, listAdminQuestions } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminQuestionsPage() {
  const [questions, stats] = await Promise.all([listAdminQuestions(), getAdminStats()]);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">Вопросы</h2>
          <p className="mt-1 text-sm text-muted">
            Всего: {stats.total} · опубликовано: {stats.published} · черновиков: {stats.drafts}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/topics"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-surface-muted"
          >
            <Layers className="size-4" aria-hidden="true" />
            Темы
          </Link>
          <Link
            href="/admin/questions/new"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
          >
            <Plus className="size-4" aria-hidden="true" />
            Новый вопрос
          </Link>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-border bg-surface">
        {questions.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  <th className="px-5 py-3.5 font-semibold">Вопрос</th>
                  <th className="px-4 py-3.5 font-semibold">Тема</th>
                  <th className="px-4 py-3.5 font-semibold">Уровень</th>
                  <th className="px-4 py-3.5 font-semibold">Статус</th>
                  <th className="px-4 py-3.5 font-semibold">Обновлён</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Действие</th>
                </tr>
              </thead>
              <tbody>
                {questions.map((question) => (
                  <tr key={question.id} className="border-b border-border/70 last:border-b-0 hover:bg-surface-muted/60">
                    <td className="max-w-md px-5 py-4">
                      <Link href={`/admin/questions/${question.id}/edit`} className="font-semibold text-foreground hover:text-primary">
                        {question.title}
                      </Link>
                      <p className="mt-1 font-mono text-[11px] text-slate-400">{question.slug}</p>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-slate-600">{question.topicTitle}</td>
                    <td className="px-4 py-4">
                      <LevelBadge level={question.level} />
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={question.status} />
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-slate-500">{formatDateRu(question.updatedAt)}</td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/admin/questions/${question.id}/edit`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-primary"
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                        Изменить
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-14 text-center">
            <h3 className="text-base font-bold text-foreground">Вопросов пока нет</h3>
            <p className="mt-2 text-sm text-muted">Создайте первый вопрос или залейте стартовый контент командой db:seed.</p>
            <Link
              href="/admin/questions/new"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="size-4" aria-hidden="true" /> Новый вопрос
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
