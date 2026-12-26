import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Layers, Pencil, Plus } from "lucide-react";

import { TopicForm } from "@/components/admin/TopicForm";
import { TopicIcon } from "@/components/TopicIcon";
import { listTopics } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Темы",
  robots: { index: false, follow: false },
};

interface AdminTopicsPageProps {
  searchParams: Promise<{ edit?: string | string[]; saved?: string | string[] }>;
}

export default async function AdminTopicsPage({ searchParams }: AdminTopicsPageProps) {
  const raw = await searchParams;
  const editRaw = Array.isArray(raw.edit) ? raw.edit[0] : raw.edit;
  const saved = (Array.isArray(raw.saved) ? raw.saved[0] : raw.saved) === "1";
  const topics = await listTopics();
  const editId = editRaw && /^\d+$/.test(editRaw) ? Number(editRaw) : null;
  const editing = editId ? topics.find((topic) => topic.id === editId) ?? null : null;
  const nextSortOrder = topics.reduce((max, topic) => Math.max(max, topic.sortOrder), 0) + 1;

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold tracking-[-0.02em] text-foreground">
            <Layers className="size-5 text-primary" aria-hidden="true" />
            Темы
          </h2>
          <p className="mt-1 text-sm text-muted">Всего тем: {topics.length}. Порядок вывода задаётся полем «Порядок».</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/questions"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-surface-muted"
          >
            К вопросам
          </Link>
          {editing ? (
            <Link
              href="/admin/topics"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
            >
              <Plus className="size-4" aria-hidden="true" />
              Новая тема
            </Link>
          ) : null}
        </div>
      </div>

      {saved ? (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>Тема сохранена. Изменения уже доступны на сайте.</p>
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
        <div className="overflow-hidden rounded-3xl border border-border bg-surface">
          {topics.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface-muted text-xs font-semibold tracking-wide text-slate-500 uppercase">
                    <th className="px-5 py-3.5 font-semibold">Тема</th>
                    <th className="px-4 py-3.5 font-semibold">Slug</th>
                    <th className="px-4 py-3.5 font-semibold">Вопросов</th>
                    <th className="px-4 py-3.5 font-semibold">Порядок</th>
                    <th className="px-5 py-3.5 text-right font-semibold">Действие</th>
                  </tr>
                </thead>
                <tbody>
                  {topics.map((topic) => {
                    const active = editing?.id === topic.id;
                    return (
                      <tr
                        key={topic.id}
                        className={`border-b border-border/70 last:border-b-0 ${
                          active ? "bg-primary-soft/60" : "hover:bg-surface-muted/60"
                        }`}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-ink text-white">
                              <TopicIcon name={topic.icon} className="size-4" />
                            </span>
                            <div className="min-w-0">
                              <Link
                                href={`/admin/topics?edit=${topic.id}`}
                                className="font-semibold text-foreground hover:text-primary"
                              >
                                {topic.title}
                              </Link>
                              <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-slate-500">{topic.description}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 font-mono text-xs text-slate-500">{topic.slug}</td>
                        <td className="px-4 py-4 text-slate-600">{topic.questionCount}</td>
                        <td className="px-4 py-4 font-mono text-xs text-slate-500">{topic.sortOrder}</td>
                        <td className="px-5 py-4 text-right">
                          <Link
                            href={`/admin/topics?edit=${topic.id}`}
                            aria-current={active ? "true" : undefined}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                              active
                                ? "border-primary bg-primary text-white"
                                : "border-border text-slate-700 hover:border-indigo-300 hover:text-primary"
                            }`}
                          >
                            <Pencil className="size-3.5" aria-hidden="true" />
                            Изменить
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-6 py-14 text-center">
              <h3 className="text-base font-bold text-foreground">Тем пока нет</h3>
              <p className="mt-2 text-sm text-muted">Создайте первую тему в форме справа — затем добавьте в неё вопросы.</p>
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-24">
          <TopicForm
            key={editing ? `edit-${editing.id}` : "new"}
            initial={
              editing
                ? {
                    id: editing.id,
                    title: editing.title,
                    slug: editing.slug,
                    description: editing.description,
                    icon: editing.icon,
                    sortOrder: editing.sortOrder,
                  }
                : null
            }
            defaultSortOrder={nextSortOrder}
          />
        </div>
      </div>
    </div>
  );
}
