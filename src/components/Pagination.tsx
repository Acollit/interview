import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  pages: number;
  hrefForPage: (page: number) => string;
}

function pageWindow(page: number, pages: number): (number | "ellipsis")[] {
  const items: (number | "ellipsis")[] = [];
  for (let current = 1; current <= pages; current += 1) {
    if (current === 1 || current === pages || Math.abs(current - page) <= 1) {
      items.push(current);
    } else if (items[items.length - 1] !== "ellipsis") {
      items.push("ellipsis");
    }
  }
  return items;
}

export function Pagination({ page, pages, hrefForPage }: PaginationProps) {
  if (pages <= 1) return null;

  return (
    <nav className="mt-10 flex flex-wrap items-center justify-center gap-1.5" aria-label="Постраничная навигация">
      {page > 1 ? (
        <Link
          href={hrefForPage(page - 1)}
          scroll={false}
          className="inline-flex h-10 items-center gap-1 rounded-xl border border-border bg-surface px-3 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:text-primary"
          aria-label="Предыдущая страница"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Назад</span>
        </Link>
      ) : null}

      {pageWindow(page, pages).map((item, index) =>
        item === "ellipsis" ? (
          <span key={`ellipsis-${index}`} className="px-1.5 text-sm text-slate-400" aria-hidden="true">
            …
          </span>
        ) : (
          <Link
            key={item}
            href={hrefForPage(item)}
            scroll={false}
            aria-current={item === page ? "page" : undefined}
            aria-label={`Страница ${item}`}
            className={`inline-flex size-10 items-center justify-center rounded-xl border text-sm font-semibold transition ${
              item === page
                ? "border-primary bg-primary text-white"
                : "border-border bg-surface text-slate-700 hover:border-indigo-300 hover:text-primary"
            }`}
          >
            {item}
          </Link>
        ),
      )}

      {page < pages ? (
        <Link
          href={hrefForPage(page + 1)}
          scroll={false}
          className="inline-flex h-10 items-center gap-1 rounded-xl border border-border bg-surface px-3 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:text-primary"
          aria-label="Следующая страница"
        >
          <span className="hidden sm:inline">Вперёд</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      ) : null}
    </nav>
  );
}
