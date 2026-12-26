import {
  and,
  asc,
  count,
  desc,
  eq,
  exists,
  ilike,
  inArray,
  ne,
  or,
  sql,
  type SQL,
} from "drizzle-orm";

import { getDb } from "@/db";
import {
  favorites,
  interviewSessions,
  progress,
  questions,
  questionTags,
  tags,
  topics,
  type ProgressState,
  type QuestionLevel,
  type QuestionStatus,
} from "@/db/schema";
import { CATALOG_PER_PAGE, catalogPageCount, type CatalogParams } from "./catalog";

export interface TopicSummary {
  id: number;
  slug: string;
  title: string;
  description: string;
  icon: string;
  sortOrder: number;
  questionCount: number;
}

export interface QuestionCardData {
  id: string;
  slug: string;
  title: string;
  shortAnswer: string;
  level: QuestionLevel;
  topicSlug: string;
  topicTitle: string;
  topicIcon: string;
  tags: string[];
}

export interface QuestionDetailData extends QuestionCardData {
  answerMarkdown: string;
  status: QuestionStatus;
  updatedAt: Date;
  topicId: number;
}

export interface CatalogResult {
  items: QuestionCardData[];
  total: number;
  page: number;
  pages: number;
  perPage: number;
}

export interface PublicStats {
  questions: number;
  topics: number;
  junior: number;
  middle: number;
  senior: number;
}

const levelRank = sql`case ${questions.level} when 'junior' then 1 when 'middle' then 2 else 3 end`;

const tagsAggregate = sql<string[]>`coalesce(array_agg(distinct ${tags.slug}) filter (where ${tags.slug} is not null), '{}')`;

function buildPublishedConditions(filters: CatalogParams): SQL[] {
  const db = getDb();
  const conditions: SQL[] = [eq(questions.status, "published")];
  if (filters.topic) conditions.push(eq(topics.slug, filters.topic));
  if (filters.level) conditions.push(eq(questions.level, filters.level));
  if (filters.tag) {
    const tagCondition = exists(
      db
        .select({ one: sql`1` })
        .from(questionTags)
        .innerJoin(tags, eq(questionTags.tagId, tags.id))
        .where(and(eq(questionTags.questionId, questions.id), eq(tags.slug, filters.tag))),
    );
    conditions.push(tagCondition);
  }
  if (filters.q) {
    const safe = filters.q.replace(/[%_\\]/g, " ").replace(/\s+/g, " ").trim();
    if (safe) {
      const pattern = `%${safe}%`;
      const search = or(
        ilike(questions.title, pattern),
        ilike(questions.shortAnswer, pattern),
        ilike(questions.answerMarkdown, pattern),
      );
      if (search) conditions.push(search);
    }
  }
  return conditions;
}

export async function listTopics(): Promise<TopicSummary[]> {
  const db = getDb();
  const rows = await db
    .select({
      id: topics.id,
      slug: topics.slug,
      title: topics.title,
      description: topics.description,
      icon: topics.icon,
      sortOrder: topics.sortOrder,
      questionCount: sql<number>`count(${questions.id})::int`,
    })
    .from(topics)
    .leftJoin(questions, and(eq(questions.topicId, topics.id), eq(questions.status, "published")))
    .groupBy(topics.id)
    .orderBy(asc(topics.sortOrder), asc(topics.title));
  return rows.map((row) => ({ ...row, questionCount: Number(row.questionCount) }));
}

export async function listAllTags(): Promise<{ slug: string; questionCount: number }[]> {
  const db = getDb();
  const rows = await db
    .select({
      slug: tags.slug,
      questionCount: sql<number>`count(${questions.id})::int`,
    })
    .from(tags)
    .innerJoin(questionTags, eq(questionTags.tagId, tags.id))
    .innerJoin(questions, eq(questionTags.questionId, questions.id))
    .where(eq(questions.status, "published"))
    .groupBy(tags.slug)
    .orderBy(desc(sql`count(${questions.id})`), asc(tags.slug))
    .limit(40);
  return rows.map((row) => ({ ...row, questionCount: Number(row.questionCount) }));
}

export async function listPublishedQuestions(filters: CatalogParams): Promise<CatalogResult> {
  const db = getDb();
  const conditions = buildPublishedConditions(filters);
  const where = and(...conditions);

  const [{ total } = { total: 0 }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(questions)
    .innerJoin(topics, eq(questions.topicId, topics.id))
    .where(where);

  const pages = catalogPageCount(Number(total), CATALOG_PER_PAGE);
  const page = Math.min(Math.max(1, filters.page), pages);

  const items = await db
    .select({
      id: questions.id,
      slug: questions.slug,
      title: questions.title,
      shortAnswer: questions.shortAnswer,
      level: questions.level,
      topicSlug: topics.slug,
      topicTitle: topics.title,
      topicIcon: topics.icon,
      tags: tagsAggregate,
    })
    .from(questions)
    .innerJoin(topics, eq(questions.topicId, topics.id))
    .leftJoin(questionTags, eq(questionTags.questionId, questions.id))
    .leftJoin(tags, eq(questionTags.tagId, tags.id))
    .where(where)
    .groupBy(questions.id, topics.id)
    .orderBy(asc(topics.sortOrder), levelRank, asc(questions.title))
    .limit(CATALOG_PER_PAGE)
    .offset((page - 1) * CATALOG_PER_PAGE);

  return { items, total: Number(total), page, pages, perPage: CATALOG_PER_PAGE };
}

async function loadQuestionTags(questionId: string): Promise<string[]> {
  const db = getDb();
  const rows = await db
    .select({ slug: tags.slug })
    .from(questionTags)
    .innerJoin(tags, eq(questionTags.tagId, tags.id))
    .where(eq(questionTags.questionId, questionId))
    .orderBy(asc(tags.slug));
  return rows.map((row) => row.slug);
}

export async function getPublishedQuestionBySlug(slug: string): Promise<QuestionDetailData | null> {
  const db = getDb();
  const [row] = await db
    .select({
      id: questions.id,
      slug: questions.slug,
      title: questions.title,
      shortAnswer: questions.shortAnswer,
      answerMarkdown: questions.answerMarkdown,
      level: questions.level,
      status: questions.status,
      updatedAt: questions.updatedAt,
      topicId: questions.topicId,
      topicSlug: topics.slug,
      topicTitle: topics.title,
      topicIcon: topics.icon,
    })
    .from(questions)
    .innerJoin(topics, eq(questions.topicId, topics.id))
    .where(and(eq(questions.slug, slug), eq(questions.status, "published")))
    .limit(1);
  if (!row) return null;
  const tagSlugs = await loadQuestionTags(row.id);
  return { ...row, tags: tagSlugs };
}

export interface PublishedQuestionRef {
  slug: string;
  updatedAt: Date;
}

export async function listPublishedQuestionRefs(): Promise<PublishedQuestionRef[]> {
  const db = getDb();
  return db
    .select({ slug: questions.slug, updatedAt: questions.updatedAt })
    .from(questions)
    .where(eq(questions.status, "published"))
    .orderBy(asc(questions.slug));
}

export async function getRelatedQuestions(
  topicId: number,
  excludeId: string,
  limit = 3,
): Promise<QuestionCardData[]> {
  const db = getDb();
  const rows = await db
    .select({
      id: questions.id,
      slug: questions.slug,
      title: questions.title,
      shortAnswer: questions.shortAnswer,
      level: questions.level,
      topicSlug: topics.slug,
      topicTitle: topics.title,
      topicIcon: topics.icon,
      tags: tagsAggregate,
    })
    .from(questions)
    .innerJoin(topics, eq(questions.topicId, topics.id))
    .leftJoin(questionTags, eq(questionTags.questionId, questions.id))
    .leftJoin(tags, eq(questionTags.tagId, tags.id))
    .where(
      and(
        eq(questions.topicId, topicId),
        ne(questions.id, excludeId),
        eq(questions.status, "published"),
      ),
    )
    .groupBy(questions.id, topics.id)
    .orderBy(levelRank, asc(questions.title))
    .limit(limit);
  return rows;
}

/** Возвращает id темы по slug (нужно для соседних вопросов и метаданных). */
export async function getTopicIdByQuestionSlug(slug: string): Promise<number | null> {
  const db = getDb();
  const [row] = await db
    .select({ topicId: questions.topicId })
    .from(questions)
    .where(eq(questions.slug, slug))
    .limit(1);
  return row?.topicId ?? null;
}

export async function getPublicStats(): Promise<PublicStats> {
  const db = getDb();
  const [row] = await db
    .select({
      questions: sql<number>`count(*)::int`,
      junior: sql<number>`count(*) filter (where ${questions.level} = 'junior')::int`,
      middle: sql<number>`count(*) filter (where ${questions.level} = 'middle')::int`,
      senior: sql<number>`count(*) filter (where ${questions.level} = 'senior')::int`,
    })
    .from(questions)
    .where(eq(questions.status, "published"));
  const [{ topics: topicsCount } = { topics: 0 }] = await db
    .select({ topics: sql<number>`count(*)::int` })
    .from(topics);
  return {
    questions: Number(row?.questions ?? 0),
    topics: Number(topicsCount),
    junior: Number(row?.junior ?? 0),
    middle: Number(row?.middle ?? 0),
    senior: Number(row?.senior ?? 0),
  };
}

/* ----------------------------- Данные пользователя ----------------------------- */

export interface ProgressEntry {
  state: ProgressState;
  note: string;
}

export async function getProgressMap(userId: string): Promise<Map<string, ProgressEntry>> {
  const db = getDb();
  const rows = await db
    .select({ questionId: progress.questionId, state: progress.state, note: progress.note })
    .from(progress)
    .where(eq(progress.userId, userId));
  return new Map(rows.map((row) => [row.questionId, { state: row.state, note: row.note }]));
}

export async function getFavoriteIds(userId: string): Promise<Set<string>> {
  const db = getDb();
  const rows = await db
    .select({ questionId: favorites.questionId })
    .from(favorites)
    .where(eq(favorites.userId, userId));
  return new Set(rows.map((row) => row.questionId));
}

export async function getQuestionUserState(
  userId: string,
  questionId: string,
): Promise<{ state: ProgressState | null; note: string; isFavorite: boolean }> {
  const db = getDb();
  const [[progressRow], [favoriteRow]] = await Promise.all([
    db
      .select({ state: progress.state, note: progress.note })
      .from(progress)
      .where(and(eq(progress.userId, userId), eq(progress.questionId, questionId)))
      .limit(1),
    db
      .select({ questionId: favorites.questionId })
      .from(favorites)
      .where(and(eq(favorites.userId, userId), eq(favorites.questionId, questionId)))
      .limit(1),
  ]);
  return {
    state: progressRow?.state ?? null,
    note: progressRow?.note ?? "",
    isFavorite: Boolean(favoriteRow),
  };
}

export interface TopicProgress {
  id: number;
  slug: string;
  title: string;
  icon: string;
  sortOrder: number;
  total: number;
  know: number;
  review: number;
  unknown: number;
  untouched: number;
}

export interface SessionSummary {
  id: string;
  topicTitle: string | null;
  topicSlug: string | null;
  level: QuestionLevel | null;
  totalCount: number;
  knowCount: number;
  reviewCount: number;
  unknownCount: number;
  durationSeconds: number;
  finishedAt: Date;
  scorePercent: number;
}

export interface DashboardData {
  stats: PublicStats;
  totalPublished: number;
  know: number;
  review: number;
  unknown: number;
  touched: number;
  untouched: number;
  favoritesCount: number;
  notesCount: number;
  coveragePercent: number;
  topics: TopicProgress[];
  sessions: SessionSummary[];
  weakTopics: TopicProgress[];
}

export async function getDashboardData(userId: string): Promise<DashboardData> {
  const db = getDb();
  const [stats, stateRows, topicRows, sessionRows, favoriteCountRows, noteCountRows] =
    await Promise.all([
      getPublicStats(),
      db
        .select({ state: progress.state, total: sql<number>`count(*)::int` })
        .from(progress)
        .innerJoin(questions, eq(progress.questionId, questions.id))
        .where(and(eq(progress.userId, userId), eq(questions.status, "published")))
        .groupBy(progress.state),
      db
        .select({
          id: topics.id,
          slug: topics.slug,
          title: topics.title,
          icon: topics.icon,
          sortOrder: topics.sortOrder,
          total: sql<number>`count(${questions.id})::int`,
          know: sql<number>`count(${questions.id}) filter (where ${progress.state} = 'know')::int`,
          review: sql<number>`count(${questions.id}) filter (where ${progress.state} = 'review')::int`,
          unknown: sql<number>`count(${questions.id}) filter (where ${progress.state} = 'unknown')::int`,
        })
        .from(topics)
        .leftJoin(
          questions,
          and(eq(questions.topicId, topics.id), eq(questions.status, "published")),
        )
        .leftJoin(
          progress,
          and(eq(progress.questionId, questions.id), eq(progress.userId, userId)),
        )
        .groupBy(topics.id)
        .orderBy(asc(topics.sortOrder), asc(topics.title)),
      db
        .select({
          id: interviewSessions.id,
          topicTitle: topics.title,
          topicSlug: topics.slug,
          level: interviewSessions.level,
          totalCount: interviewSessions.totalCount,
          knowCount: interviewSessions.knowCount,
          reviewCount: interviewSessions.reviewCount,
          unknownCount: interviewSessions.unknownCount,
          durationSeconds: interviewSessions.durationSeconds,
          finishedAt: interviewSessions.finishedAt,
        })
        .from(interviewSessions)
        .leftJoin(topics, eq(interviewSessions.topicId, topics.id))
        .where(eq(interviewSessions.userId, userId))
        .orderBy(desc(interviewSessions.finishedAt))
        .limit(8),
      db
        .select({ total: sql<number>`count(*)::int` })
        .from(favorites)
        .innerJoin(questions, eq(favorites.questionId, questions.id))
        .where(and(eq(favorites.userId, userId), eq(questions.status, "published"))),
      db
        .select({ total: sql<number>`count(*)::int` })
        .from(progress)
        .innerJoin(questions, eq(progress.questionId, questions.id))
        .where(
          and(
            eq(progress.userId, userId),
            eq(questions.status, "published"),
            sql`length(trim(${progress.note})) > 0`,
          ),
        ),
    ]);

  const counts: Record<ProgressState, number> = { know: 0, review: 0, unknown: 0 };
  for (const row of stateRows) counts[row.state] = Number(row.total);
  const totalPublished = stats.questions;
  const topicProgress: TopicProgress[] = topicRows.map((row) => {
    const total = Number(row.total);
    const know = Number(row.know);
    const review = Number(row.review);
    const unknown = Number(row.unknown);
    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      icon: row.icon,
      sortOrder: row.sortOrder,
      total,
      know,
      review,
      unknown,
      untouched: Math.max(0, total - know - review - unknown),
    };
  });
  const touched = counts.know + counts.review + counts.unknown;
  const weakTopics = [...topicProgress]
    .filter((topic) => topic.total > 0)
    .sort((a, b) => {
      const aScore = a.total ? (a.know * 2 + a.review) / (a.total * 2) : 1;
      const bScore = b.total ? (b.know * 2 + b.review) / (b.total * 2) : 1;
      return aScore - bScore || a.sortOrder - b.sortOrder;
    })
    .slice(0, 3);

  const sessions: SessionSummary[] = sessionRows.map((row) => {
    const total = row.totalCount || 1;
    const score = (row.knowCount + row.reviewCount * 0.5) / total;
    return { ...row, scorePercent: Math.round(score * 100) };
  });

  return {
    stats,
    totalPublished,
    know: counts.know,
    review: counts.review,
    unknown: counts.unknown,
    touched,
    untouched: Math.max(0, totalPublished - touched),
    favoritesCount: Number(favoriteCountRows[0]?.total ?? 0),
    notesCount: Number(noteCountRows[0]?.total ?? 0),
    coveragePercent: totalPublished ? Math.round((counts.know / totalPublished) * 100) : 0,
    topics: topicProgress,
    sessions,
    weakTopics,
  };
}

export interface FavoriteQuestion {
  id: string;
  slug: string;
  title: string;
  shortAnswer: string;
  level: QuestionLevel;
  topicSlug: string;
  topicTitle: string;
  topicIcon: string;
  createdAt: Date;
}

export async function getFavoriteQuestions(userId: string): Promise<FavoriteQuestion[]> {
  const db = getDb();
  return db
    .select({
      id: questions.id,
      slug: questions.slug,
      title: questions.title,
      shortAnswer: questions.shortAnswer,
      level: questions.level,
      topicSlug: topics.slug,
      topicTitle: topics.title,
      topicIcon: topics.icon,
      createdAt: favorites.createdAt,
    })
    .from(favorites)
    .innerJoin(questions, eq(favorites.questionId, questions.id))
    .innerJoin(topics, eq(questions.topicId, topics.id))
    .where(and(eq(favorites.userId, userId), eq(questions.status, "published")))
    .orderBy(desc(favorites.createdAt));
}

/* --------------------------------- Тренажёр --------------------------------- */

export interface MockQuestion {
  id: string;
  slug: string;
  title: string;
  shortAnswer: string;
  answerMarkdown: string;
  level: QuestionLevel;
  topicSlug: string;
  topicTitle: string;
  topicIcon: string;
  tags: string[];
}

export async function getMockPool(
  topicSlug: string | null,
  level: QuestionLevel | null,
): Promise<MockQuestion[]> {
  const db = getDb();
  const conditions: SQL[] = [eq(questions.status, "published")];
  if (topicSlug) conditions.push(eq(topics.slug, topicSlug));
  if (level) conditions.push(eq(questions.level, level));

  return db
    .select({
      id: questions.id,
      slug: questions.slug,
      title: questions.title,
      shortAnswer: questions.shortAnswer,
      answerMarkdown: questions.answerMarkdown,
      level: questions.level,
      topicSlug: topics.slug,
      topicTitle: topics.title,
      topicIcon: topics.icon,
      tags: tagsAggregate,
    })
    .from(questions)
    .innerJoin(topics, eq(questions.topicId, topics.id))
    .leftJoin(questionTags, eq(questionTags.questionId, questions.id))
    .leftJoin(tags, eq(questionTags.tagId, tags.id))
    .where(and(...conditions))
    .groupBy(questions.id, topics.id)
    .orderBy(asc(topics.sortOrder), asc(questions.slug));
}

export async function getQuestionsByIds(ids: string[]) {
  if (!ids.length) return [];
  const db = getDb();
  return db
    .select({
      id: questions.id,
      slug: questions.slug,
      topicId: questions.topicId,
      status: questions.status,
    })
    .from(questions)
    .where(inArray(questions.id, ids));
}

/* ---------------------------------- Админка ---------------------------------- */

export interface AdminQuestionRow {
  id: string;
  slug: string;
  title: string;
  level: QuestionLevel;
  status: QuestionStatus;
  updatedAt: Date;
  topicTitle: string;
  topicSlug: string;
  authorName: string;
}

export async function listAdminQuestions(): Promise<AdminQuestionRow[]> {
  const db = getDb();
  return db
    .select({
      id: questions.id,
      slug: questions.slug,
      title: questions.title,
      level: questions.level,
      status: questions.status,
      updatedAt: questions.updatedAt,
      topicTitle: topics.title,
      topicSlug: topics.slug,
      authorName: sql<string>`(select name from users where users.id = ${questions.authorId})`,
    })
    .from(questions)
    .innerJoin(topics, eq(questions.topicId, topics.id))
    .orderBy(desc(questions.updatedAt), asc(questions.title));
}

export interface AdminQuestionDetail {
  id: string;
  slug: string;
  title: string;
  shortAnswer: string;
  answerMarkdown: string;
  level: QuestionLevel;
  status: QuestionStatus;
  topicId: number;
  tags: string[];
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getAdminQuestion(id: string): Promise<AdminQuestionDetail | null> {
  if (!UUID_RE.test(id)) return null;
  const db = getDb();
  const [row] = await db
    .select({
      id: questions.id,
      slug: questions.slug,
      title: questions.title,
      shortAnswer: questions.shortAnswer,
      answerMarkdown: questions.answerMarkdown,
      level: questions.level,
      status: questions.status,
      topicId: questions.topicId,
    })
    .from(questions)
    .where(eq(questions.id, id))
    .limit(1);
  if (!row) return null;
  return { ...row, tags: await loadQuestionTags(row.id) };
}

export async function getAdminStats(): Promise<{ total: number; published: number; drafts: number }> {
  const db = getDb();
  const [row] = await db
    .select({
      total: count(),
      published: sql<number>`count(*) filter (where ${questions.status} = 'published')::int`,
    })
    .from(questions);
  const total = Number(row?.total ?? 0);
  const published = Number(row?.published ?? 0);
  return { total, published, drafts: total - published };
}
