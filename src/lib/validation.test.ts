import { describe, expect, it } from "vitest";

import {
  loginSchema,
  mockResultSchema,
  parseTagsInput,
  questionFormSchema,
  registerSchema,
  topicFormSchema,
} from "@/lib/validation";

describe("loginSchema", () => {
  it("нормализует email и принимает корректные данные", () => {
    const result = loginSchema.safeParse({ email: "  User@Example.COM ", password: "secret" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe("user@example.com");
  });

  it("отклоняет некорректный email и пустой пароль", () => {
    const result = loginSchema.safeParse({ email: "not-an-email", password: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((issue) => issue.path[0]);
      expect(fields).toContain("email");
      expect(fields).toContain("password");
    }
  });
});

describe("registerSchema", () => {
  const valid = {
    name: "Анна",
    email: "anna@example.com",
    password: "password1",
    confirmPassword: "password1",
  };

  it("принимает корректную регистрацию", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it("требует совпадения паролей", () => {
    const result = registerSchema.safeParse({ ...valid, confirmPassword: "password2" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes("confirmPassword"))).toBe(true);
    }
  });

  it.each([
    ["короткий пароль", { ...valid, password: "pa1", confirmPassword: "pa1" }],
    ["пароль без цифры", { ...valid, password: "password", confirmPassword: "password" }],
    ["пароль без буквы", { ...valid, password: "12345678", confirmPassword: "12345678" }],
    ["короткое имя", { ...valid, name: "А" }],
  ])("отклоняет: %s", (_label, input) => {
    expect(registerSchema.safeParse(input).success).toBe(false);
  });
});

describe("questionFormSchema", () => {
  const valid = {
    title: "Как работает event loop в JavaScript?",
    slug: "event-loop-javascript",
    level: "senior",
    topicId: "1",
    status: "published",
    shortAnswer: "Event loop забирает задачи из очередей, когда стек вызовов пуст.",
    answerMarkdown: "## Суть\n\n" + "Развёрнутое объяснение с примером кода. ".repeat(6),
    tags: "javascript, event-loop, async",
  };

  it("принимает корректную форму вопроса", () => {
    expect(questionFormSchema.safeParse(valid).success).toBe(true);
  });

  it("отклоняет небезопасный slug и пустую тему", () => {
    const result = questionFormSchema.safeParse({ ...valid, slug: "Event_Loop", topicId: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((issue) => issue.path[0]);
      expect(fields).toContain("slug");
      expect(fields).toContain("topicId");
    }
  });

  it("проверяет теги: уникальность, формат и количество", () => {
    for (const tags of ["", "hooks, hooks", "Hooks!", "a, b, c, d, e, f, g, h, i", "плохой тег"]) {
      expect(questionFormSchema.safeParse({ ...valid, tags }).success, tags).toBe(false);
    }
    expect(questionFormSchema.safeParse({ ...valid, tags: "react, hooks, state" }).success).toBe(true);
  });
});

describe("parseTagsInput", () => {
  it("разбивает строку, обрезает пробелы и приводит к нижнему регистру", () => {
    expect(parseTagsInput(" React, Hooks , , state ")).toEqual(["react", "hooks", "state"]);
  });
});

describe("topicFormSchema", () => {
  const valid = { title: "React", slug: "react", description: "Хуки и рендеринг", icon: "Atom", sortOrder: "5" };

  it("принимает корректную тему", () => {
    expect(topicFormSchema.safeParse(valid).success).toBe(true);
  });

  it("отклоняет нечисловой порядок и пустую иконку", () => {
    expect(topicFormSchema.safeParse({ ...valid, sortOrder: "-1" }).success).toBe(false);
    expect(topicFormSchema.safeParse({ ...valid, sortOrder: "abc" }).success).toBe(false);
    expect(topicFormSchema.safeParse({ ...valid, icon: "" }).success).toBe(false);
  });
});

describe("mockResultSchema", () => {
  it("принимает результат тренировки", () => {
    const result = mockResultSchema.safeParse({
      topicSlug: "react",
      level: "middle",
      durationSeconds: 120,
      answers: [{ questionId: "00000000-0000-4000-8000-000000000001", assessment: "know" }],
    });
    expect(result.success).toBe(true);
  });

  it("отклоняет пустой список ответов и слишком долгую длительность", () => {
    const result = mockResultSchema.safeParse({
      topicSlug: null,
      level: null,
      durationSeconds: 999999,
      answers: [],
    });
    expect(result.success).toBe(false);
  });
});
