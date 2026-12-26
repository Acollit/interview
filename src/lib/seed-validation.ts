import type { SeedLevel, SeedTopic } from "@/content/types";
import { normalizeTags } from "./tags";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LEVELS: SeedLevel[] = ["junior", "middle", "senior"];

export interface SeedValidationResult {
  ok: boolean;
  issues: string[];
  topicCount: number;
  questionCount: number;
  levelCounts: Record<SeedLevel, number>;
}

/**
 * Проверяет контент перед заливкой в БД: уникальность slug, формат,
 * распределение уровней и наличие обязательных частей ответа.
 */
export function validateSeedTopics(topics: SeedTopic[]): SeedValidationResult {
  const issues: string[] = [];
  const topicSlugs = new Set<string>();
  const questionSlugs = new Set<string>();
  const levelCounts: Record<SeedLevel, number> = { junior: 0, middle: 0, senior: 0 };
  let questionCount = 0;

  for (const topic of topics) {
    if (!SLUG_RE.test(topic.slug)) issues.push(`Тема "${topic.slug}": slug должен быть в kebab-case`);
    if (topicSlugs.has(topic.slug)) issues.push(`Дублируется тема "${topic.slug}"`);
    topicSlugs.add(topic.slug);
    if (!topic.title.trim()) issues.push(`Тема "${topic.slug}": пустой заголовок`);
    if (!Number.isInteger(topic.sortOrder)) issues.push(`Тема "${topic.slug}": sortOrder должен быть целым числом`);

    const localSlugs = new Set<string>();
    for (const question of topic.questions) {
      questionCount += 1;
      if (!SLUG_RE.test(question.slug)) issues.push(`Вопрос "${question.slug}": slug должен быть в kebab-case`);
      if (questionSlugs.has(question.slug)) issues.push(`Дублируется вопрос "${question.slug}"`);
      questionSlugs.add(question.slug);
      localSlugs.add(question.slug);
      if (!LEVELS.includes(question.level)) issues.push(`Вопрос "${question.slug}": неизвестный уровень`);
      else levelCounts[question.level] += 1;
      if (question.title.trim().length < 8) issues.push(`Вопрос "${question.slug}": слишком короткий заголовок`);
      if (question.shortAnswer.trim().length < 20) issues.push(`Вопрос "${question.slug}": слишком короткий краткий ответ`);
      if (question.answerMarkdown.trim().length < 150) issues.push(`Вопрос "${question.slug}": слишком короткий развёрнутый ответ`);
      const normalizedTags = normalizeTags(question.tags);
      if (!normalizedTags.length) issues.push(`Вопрос "${question.slug}": нет тегов`);
      if (normalizedTags.length !== question.tags.length) {
        issues.push(`Вопрос "${question.slug}": теги повторяются после нормализации`);
      }
      if (normalizedTags.length > 8) issues.push(`Вопрос "${question.slug}": больше 8 тегов`);
    }
  }

  return {
    ok: issues.length === 0,
    issues,
    topicCount: topics.length,
    questionCount,
    levelCounts,
  };
}
