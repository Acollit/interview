import Link from "next/link";
import { SearchX } from "lucide-react";

import { buildCatalogQuery, catalogPageCount, type CatalogParams } from "@/lib/catalog";
import { listPublishedQuestions } from "@/lib/queries";
import { Pagination } from "./Pagination";
import { QuestionCard } from "./QuestionCard";

interface CatalogResultsProps {
  params: CatalogParams;
  basePath?: string;
  showPagination?: boolean;
}

export async function CatalogResults({ params, basePath = "/questions", showPagination = true }: CatalogResultsProps) {
  const result = await listPublishedQuestions(params);
  const actualPage = Math.min(params.page, result.pages);
  const first = result.total === 0 ? 0 : (actualPage - 1) * result.perPage + 1;
  const last = Math.min(actualPage * result.perPage, result.total);
  const pages = catalogPageCount(result.total, result.perPage);

  if (!result.items.length) {
    return (
      <div className="rounded-3xl border border-dashed border-border-strong bg-surface px-6 py-16 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
          <SearchX className="size-6" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-lg font-bold text-foreground">По этим условиям вопросов нет</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
          Попробуйте изменить запрос или снять часть фильтров. Если вы искали конкретную тему, начните с
          полного каталога.
        </p>
        <Link
          href={basePath}
          className="mt-6 inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
        >
          Сбросить фильтры
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <p>
          {result.total === 1 ? "Найден 1 вопрос" : `Найдено вопросов: ${result.total}`}
          {pages > 1 ? (
            <>
              {" "}· страница {actualPage} из {pages}
            </>
          ) : null}
        </p>
        {result.total > result.perPage ? (
          <p className="text-xs text-slate-500">
            Показаны {first}–{last} из {result.total}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {result.items.map((question) => (
          <QuestionCard key={question.id} question={question} />
        ))}
      </div>

      {showPagination ? (
        <Pagination
          page={actualPage}
          pages={pages}
          hrefForPage={(page) => `${basePath}${buildCatalogQuery(params, { page })}`}
        />
      ) : null}
    </div>
  );
}
