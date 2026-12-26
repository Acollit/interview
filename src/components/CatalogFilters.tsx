import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";

import type { TopicSummary } from "@/lib/queries";
import { buildCatalogQuery, type CatalogParams } from "@/lib/catalog";
import { LEVEL_LABELS } from "@/lib/validation";

interface CatalogFiltersProps {
  params: CatalogParams;
  topics: TopicSummary[];
  tags: { slug: string; questionCount: number }[];
  basePath?: string;
}

export function CatalogFilters({ params, topics, tags, basePath = "/questions" }: CatalogFiltersProps) {
  const hasFilters = Boolean(params.q || params.topic || params.level || params.tag);
  const activeTopic = topics.find((topic) => topic.slug === params.topic);
  const activeTag = params.tag;

  return (
    <div className="rounded-3xl border border-border bg-surface p-4 shadow-[0_18px_50px_-38px_rgba(16,19,35,0.45)] sm:p-5">
      <form method="get" action={basePath} className="grid gap-3 lg:grid-cols-[1.6fr_1fr_0.9fr_auto] lg:items-end">
        <div>
          <label htmlFor="catalog-q" className="mb-1.5 block text-xs font-semibold text-slate-600">
            Поиск по вопросам и ответам
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              id="catalog-q"
              name="q"
              type="search"
              defaultValue={params.q ?? ""}
              maxLength={100}
              placeholder="Например, event loop или useMemo"
              className="h-11 w-full rounded-xl border border-border bg-surface-muted pr-3 pl-10 text-sm text-foreground placeholder:text-slate-400 focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/15 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="catalog-topic" className="mb-1.5 block text-xs font-semibold text-slate-600">
            Тема
          </label>
          <select
            id="catalog-topic"
            name="topic"
            defaultValue={params.topic ?? ""}
            className="h-11 w-full rounded-xl border border-border bg-surface-muted px-3 text-sm text-foreground focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/15 focus:outline-none"
          >
            <option value="">Все темы</option>
            {topics.map((topic) => (
              <option key={topic.slug} value={topic.slug}>
                {topic.title} ({topic.questionCount})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="catalog-level" className="mb-1.5 block text-xs font-semibold text-slate-600">
            Уровень
          </label>
          <select
            id="catalog-level"
            name="level"
            defaultValue={params.level ?? ""}
            className="h-11 w-full rounded-xl border border-border bg-surface-muted px-3 text-sm text-foreground focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/15 focus:outline-none"
          >
            <option value="">Любой уровень</option>
            <option value="junior">{LEVEL_LABELS.junior}</option>
            <option value="middle">{LEVEL_LABELS.middle}</option>
            <option value="senior">{LEVEL_LABELS.senior}</option>
          </select>
        </div>

        {params.tag ? <input type="hidden" name="tag" value={params.tag} /> : null}

        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primary-hover lg:flex-none"
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            Применить
          </button>
          {hasFilters || params.page > 1 ? (
            <Link
              href={basePath}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-border px-4 text-sm font-medium text-slate-600 transition hover:bg-surface-muted hover:text-foreground"
            >
              Сбросить
            </Link>
          ) : null}
        </div>
      </form>

      {tags.length ? (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
          <span className="mr-1 text-xs font-semibold text-slate-500">Теги:</span>
          {tags.slice(0, 14).map((tag) => {
            const active = activeTag === tag.slug;
            const href = active
              ? `${basePath}${buildCatalogQuery(params, { tag: undefined, page: 1 })}`
              : `${basePath}${buildCatalogQuery(params, { tag: tag.slug, page: 1 })}`;
            return (
              <Link
                key={tag.slug}
                href={href}
                scroll={false}
                aria-current={active ? "true" : undefined}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[11px] transition ${
                  active
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-primary"
                }`}
              >
                #{tag.slug}
                <span className={active ? "text-indigo-200" : "text-slate-400"}>{tag.questionCount}</span>
              </Link>
            );
          })}
        </div>
      ) : null}

      {hasFilters ? (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4 text-xs text-slate-600">
          <span className="font-semibold text-slate-500">Активные фильтры:</span>
          {params.q ? (
            <Link
              href={`${basePath}${buildCatalogQuery(params, { q: undefined, page: 1 })}`}
              scroll={false}
              className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700 ring-1 ring-indigo-600/15 ring-inset hover:bg-indigo-100"
            >
              «{params.q}» <X className="size-3" aria-hidden="true" />
            </Link>
          ) : null}
          {activeTopic ? (
            <Link
              href={`${basePath}${buildCatalogQuery(params, { topic: undefined, page: 1 })}`}
              scroll={false}
              className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700 ring-1 ring-indigo-600/15 ring-inset hover:bg-indigo-100"
            >
              Тема: {activeTopic.title} <X className="size-3" aria-hidden="true" />
            </Link>
          ) : null}
          {params.level ? (
            <Link
              href={`${basePath}${buildCatalogQuery(params, { level: undefined, page: 1 })}`}
              scroll={false}
              className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700 ring-1 ring-indigo-600/15 ring-inset hover:bg-indigo-100"
            >
              Уровень: {LEVEL_LABELS[params.level]} <X className="size-3" aria-hidden="true" />
            </Link>
          ) : null}
          {activeTag ? (
            <Link
              href={`${basePath}${buildCatalogQuery(params, { tag: undefined, page: 1 })}`}
              scroll={false}
              className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700 ring-1 ring-indigo-600/15 ring-inset hover:bg-indigo-100"
            >
              #{activeTag} <X className="size-3" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
