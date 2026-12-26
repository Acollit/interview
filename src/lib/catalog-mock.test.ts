import { describe, expect, it } from "vitest";

import {
  buildCatalogQuery,
  catalogPageCount,
  CATALOG_PER_PAGE,
  parseCatalogParams,
} from "@/lib/catalog";
import {
  formatDuration,
  MOCK_DEFAULT_COUNT,
  mockScorePercent,
  parseMockParams,
  pickMockQuestions,
} from "@/lib/mock";
import { isActivePath, safeNextPath } from "@/lib/navigation";
import { formatShortDateRu, pluralRu } from "@/lib/format";

describe("parseCatalogParams", () => {
  it("разбирает корректные фильтры и страницу", () => {
    expect(
      parseCatalogParams({ topic: "React", level: "middle", tag: "hooks", q: "  use   memo ", page: "3" }),
    ).toEqual({ topic: "react", level: "middle", tag: "hooks", q: "use memo", page: 3 });
  });

  it("игнорирует мусорные значения", () => {
    expect(
      parseCatalogParams({ topic: "../etc", level: "lead", tag: "плохой тег", q: "   ", page: "-5" }),
    ).toEqual({ topic: undefined, level: undefined, tag: undefined, q: undefined, page: 1 });
  });

  it("ограничивает длину запроса и номер страницы", () => {
    const params = parseCatalogParams({ q: "a".repeat(300), page: "100000" });
    expect(params.q).toHaveLength(100);
    expect(params.page).toBe(999);
  });

  it("берёт первое значение, если параметр передан массивом", () => {
    expect(parseCatalogParams({ topic: ["react", "vue"], page: ["2", "5"] })).toMatchObject({
      topic: "react",
      page: 2,
    });
  });
});

describe("buildCatalogQuery", () => {
  it("собирает query, пропуская пустые поля и первую страницу", () => {
    const params = parseCatalogParams({ topic: "react", level: "junior", q: "hooks", page: "1" });
    expect(buildCatalogQuery(params)).toBe("?topic=react&level=junior&q=hooks");
    expect(buildCatalogQuery(params, { page: 2 })).toBe("?topic=react&level=junior&q=hooks&page=2");
  });

  it("позволяет снять фильтр через undefined", () => {
    const params = parseCatalogParams({ topic: "react", level: "junior", page: "2" });
    expect(buildCatalogQuery(params, { level: undefined, page: 1 })).toBe("?topic=react");
  });

  it("возвращает пустую строку без активных фильтров", () => {
    expect(buildCatalogQuery(parseCatalogParams({}))).toBe("");
  });
});

describe("catalogPageCount", () => {
  it("считает страницы и минимум равен одной", () => {
    expect(catalogPageCount(0)).toBe(1);
    expect(catalogPageCount(CATALOG_PER_PAGE)).toBe(1);
    expect(catalogPageCount(CATALOG_PER_PAGE + 1)).toBe(2);
    expect(catalogPageCount(80, 9)).toBe(9);
  });
});

describe("parseMockParams", () => {
  it("разбирает корректные параметры тренировки", () => {
    expect(parseMockParams({ topic: "react", level: "senior", count: "15" })).toEqual({
      topicSlug: "react",
      level: "senior",
      count: 15,
    });
  });

  it("трактует all и мусор как значения по умолчанию", () => {
    expect(parseMockParams({ topic: "all", level: "all", count: "7" })).toEqual({
      topicSlug: null,
      level: null,
      count: MOCK_DEFAULT_COUNT,
    });
    expect(parseMockParams({ topic: "../secret", level: "lead", count: "abc" })).toEqual({
      topicSlug: null,
      level: null,
      count: MOCK_DEFAULT_COUNT,
    });
  });
});

describe("pickMockQuestions", () => {
  it("не мутирует исходный массив и берёт не больше count", () => {
    const pool = [1, 2, 3, 4, 5, 6];
    const picked = pickMockQuestions(pool, 3, () => 0.42);
    expect(pool).toEqual([1, 2, 3, 4, 5, 6]);
    expect(picked).toHaveLength(3);
    expect(new Set(picked).size).toBe(3);
    expect(pickMockQuestions(pool, 100, () => 0.5)).toHaveLength(6);
    expect(pickMockQuestions([], 10)).toEqual([]);
  });

  it("при rng = 0 детерминированно переставляет массив", () => {
    expect(pickMockQuestions([1, 2, 3], 2, () => 0)).toEqual([2, 3]);
  });
});

describe("mockScorePercent", () => {
  it("считает взвешенную оценку", () => {
    expect(mockScorePercent([])).toBe(0);
    expect(mockScorePercent([{ assessment: "know" }])).toBe(100);
    expect(mockScorePercent([{ assessment: "review" }])).toBe(50);
    expect(mockScorePercent([{ assessment: "unknown" }])).toBe(0);
    expect(
      mockScorePercent([{ assessment: "know" }, { assessment: "review" }, { assessment: "unknown" }]),
    ).toBe(50);
  });

  it("округляет до целого процента", () => {
    expect(
      mockScorePercent([
        { assessment: "know" },
        { assessment: "know" },
        { assessment: "review" },
      ]),
    ).toBe(83);
  });
});

describe("formatDuration", () => {
  it("форматирует секунды и минуты", () => {
    expect(formatDuration(0)).toBe("0 с");
    expect(formatDuration(59)).toBe("59 с");
    expect(formatDuration(60)).toBe("1 мин 00 с");
    expect(formatDuration(125)).toBe("2 мин 05 с");
    expect(formatDuration(-10)).toBe("0 с");
  });
});

describe("safeNextPath", () => {
  it("пропускает только относительные пути", () => {
    expect(safeNextPath("/questions/react-hooks")).toBe("/questions/react-hooks");
    expect(safeNextPath("/questions?topic=react&page=2")).toBe("/questions?topic=react&page=2");
  });

  it("отклоняет внешние адреса и инъекции", () => {
    for (const value of [
      "https://evil.example",
      "//evil.example",
      "/\\evil.example",
      "javascript:alert(1)",
      "/me\nLocation: https://evil.example",
      "",
      null,
      undefined,
      42,
    ]) {
      expect(safeNextPath(value), String(value)).toBe("/me");
    }
    expect(safeNextPath("//evil.example", "/favorites")).toBe("/favorites");
  });
});

describe("isActivePath", () => {
  it("учитывает вложенные маршруты, но не ложные префиксы", () => {
    expect(isActivePath("/questions", "/questions")).toBe(true);
    expect(isActivePath("/questions/react-hooks", "/questions")).toBe(true);
    expect(isActivePath("/me/mock/run", "/me/mock")).toBe(true);
    expect(isActivePath("/me", "/me/mock")).toBe(false);
    expect(isActivePath("/metaverse", "/me")).toBe(false);
    expect(isActivePath("/", "/")).toBe(true);
    expect(isActivePath("/me", "/")).toBe(false);
  });
});

describe("format helpers", () => {
  it("pluralRu выбирает русскую форму", () => {
    const forms: [string, string, string] = ["вопрос", "вопроса", "вопросов"];
    expect(pluralRu(1, forms)).toBe("вопрос");
    expect(pluralRu(2, forms)).toBe("вопроса");
    expect(pluralRu(5, forms)).toBe("вопросов");
    expect(pluralRu(11, forms)).toBe("вопросов");
    expect(pluralRu(21, forms)).toBe("вопрос");
    expect(pluralRu(102, forms)).toBe("вопроса");
  });

  it("formatShortDateRu форматирует дату по-русски", () => {
    const formatted = formatShortDateRu(new Date("2026-01-15T12:00:00Z"));
    expect(formatted).toMatch(/янв/i);
    expect(formatted).toContain("15");
  });
});
