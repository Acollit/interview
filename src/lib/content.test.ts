import { describe, expect, it } from "vitest";

import { seedTopics } from "@/content";
import { validateSeedTopics } from "@/lib/seed-validation";
import { normalizeTags, normalizeTagSlug } from "@/lib/tags";

describe("normalizeTagSlug", () => {
  it("приводит латинские теги к kebab-case", () => {
    expect(normalizeTagSlug("  Event Loop ")).toBe("event-loop");
    expect(normalizeTagSlug("useMemo")).toBe("usememo");
    expect(normalizeTagSlug("next.js")).toBe("next-js");
    expect(normalizeTagSlug("C++")).toBe("c");
  });

  it("транслитерирует кириллицу", () => {
    expect(normalizeTagSlug("События")).toBe("sobytiya");
    expect(normalizeTagSlug("Производительность")).toBe("proizvoditelnost");
    expect(normalizeTagSlug("Ёжик")).toBe("ezhik");
  });

  it("обрезает до 40 символов и убирает висящие дефисы", () => {
    const slug = normalizeTagSlug("a".repeat(60));
    expect(slug).toHaveLength(40);
    expect(slug.endsWith("-")).toBe(false);
    expect(normalizeTagSlug("---")).toBe("");
  });
});

describe("normalizeTags", () => {
  it("удаляет пустые значения и дубли после нормализации", () => {
    expect(normalizeTags(["React Hooks", "react hooks", "", "---", "State"])).toEqual([
      "react-hooks",
      "state",
    ]);
  });
});

describe("validateSeedTopics", () => {
  it("стартовый контент валиден: 10 тем, 80 вопросов, 30/30/20 по уровням", () => {
    const result = validateSeedTopics(seedTopics);
    expect(result.issues).toEqual([]);
    expect(result.ok).toBe(true);
    expect(result.topicCount).toBe(10);
    expect(result.questionCount).toBe(80);
    expect(result.levelCounts).toEqual({ junior: 30, middle: 30, senior: 20 });
  });

  it("в каждой теме по 8 вопросов, slug тем и вопросов уникальны", () => {
    const topicSlugs = new Set(seedTopics.map((topic) => topic.slug));
    expect(topicSlugs.size).toBe(10);
    for (const topic of seedTopics) expect(topic.questions, topic.slug).toHaveLength(8);

    const questionSlugs = seedTopics.flatMap((topic) => topic.questions.map((question) => question.slug));
    expect(new Set(questionSlugs).size).toBe(80);

    for (const topic of seedTopics) {
      for (const question of topic.questions) {
        expect(question.shortAnswer.trim().length, question.slug).toBeGreaterThanOrEqual(20);
        expect(question.answerMarkdown.trim().length, question.slug).toBeGreaterThanOrEqual(150);
        expect(normalizeTags(question.tags).length, question.slug).toBeGreaterThan(0);
      }
    }
  });

  it("сообщает о дублях и слишком коротких ответах", () => {
    const broken = [
      {
        slug: "demo",
        title: "Демо",
        description: "",
        icon: "BookOpen",
        sortOrder: 1,
        questions: [
          {
            slug: "same-slug",
            title: "Кратко",
            level: "junior" as const,
            shortAnswer: "мало",
            answerMarkdown: "мало",
            tags: ["ok"],
          },
          {
            slug: "same-slug",
            title: "Ещё один вопрос",
            level: "middle" as const,
            shortAnswer: "Достаточно длинный краткий ответ для проверки.",
            answerMarkdown: "x".repeat(160),
            tags: ["ok"],
          },
        ],
      },
      {
        slug: "demo",
        title: "",
        description: "",
        icon: "BookOpen",
        sortOrder: 2,
        questions: [],
      },
    ];
    const result = validateSeedTopics(broken);
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => issue.includes("Дублируется тема"))).toBe(true);
    expect(result.issues.some((issue) => issue.includes("Дублируется вопрос"))).toBe(true);
    expect(result.issues.some((issue) => issue.includes("слишком короткий заголовок"))).toBe(true);
    expect(result.issues.some((issue) => issue.includes("слишком короткий краткий ответ"))).toBe(true);
    expect(result.issues.some((issue) => issue.includes("слишком короткий развёрнутый ответ"))).toBe(true);
  });
});
