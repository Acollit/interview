import { LEVEL_VALUES } from "./validation";
import type { QuestionLevel } from "@/db/schema";

export const CATALOG_PER_PAGE = 9;

export type RawSearchParams = Record<string, string | string[] | undefined>;

export interface CatalogParams {
  topic?: string;
  level?: QuestionLevel;
  tag?: string;
  q?: string;
  page: number;
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function cleanSlug(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const normalized = value.trim().toLowerCase();
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalized) ? normalized : undefined;
}

/** Разбирает searchParams каталога: мусорные значения игнорируются, страница нормализуется. */
export function parseCatalogParams(raw: RawSearchParams): CatalogParams {
  const levelRaw = first(raw.level);
  const level = LEVEL_VALUES.find((item) => item === levelRaw);
  const qRaw = first(raw.q)?.replace(/\s+/g, " ").trim() ?? "";
  const q = qRaw ? qRaw.slice(0, 100) : undefined;
  const pageRaw = Number.parseInt(first(raw.page) ?? "1", 10);
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? Math.min(Math.floor(pageRaw), 999) : 1;

  return {
    topic: cleanSlug(first(raw.topic)),
    level,
    tag: cleanSlug(first(raw.tag)),
    q,
    page,
  };
}

/** Собирает query-string каталога, сохраняя активные фильтры и подменяя отдельные поля. */
export function buildCatalogQuery(
  params: CatalogParams,
  overrides: Partial<CatalogParams> = {},
): string {
  const merged = { ...params, ...overrides };
  const search = new URLSearchParams();
  if (merged.topic) search.set("topic", merged.topic);
  if (merged.level) search.set("level", merged.level);
  if (merged.tag) search.set("tag", merged.tag);
  if (merged.q) search.set("q", merged.q);
  if (merged.page && merged.page > 1) search.set("page", String(merged.page));
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function catalogPageCount(total: number, perPage = CATALOG_PER_PAGE): number {
  return Math.max(1, Math.ceil(total / perPage));
}
