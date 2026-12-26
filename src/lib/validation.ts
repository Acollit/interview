import { z } from "zod";

export const LEVEL_LABELS = {
  junior: "Junior",
  middle: "Middle",
  senior: "Senior",
} as const;

export const progressStateLabels = {
  know: "Знаю",
  review: "Повторить",
  unknown: "Не знаю",
} as const;

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Введите корректный email" }));

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, { error: "Введите пароль" }).max(72, { error: "Слишком длинный пароль" }),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, { error: "Имя должно быть не короче 2 символов" })
      .max(60, { error: "Имя должно быть не длиннее 60 символов" }),
    email: emailField,
    password: z
      .string()
      .min(8, { error: "Пароль должен быть не короче 8 символов" })
      .max(72, { error: "Пароль должен быть не длиннее 72 символов" })
      .regex(/[A-Za-zА-Яа-я]/, { error: "Пароль должен содержать хотя бы одну букву" })
      .regex(/\d/, { error: "Пароль должен содержать хотя бы одну цифру" }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Пароли не совпадают",
    path: ["confirmPassword"],
  });
export type RegisterInput = z.infer<typeof registerSchema>;

export const LEVEL_VALUES = ["junior", "middle", "senior"] as const;
export const STATUS_VALUES = ["draft", "published"] as const;

const slugField = z
  .string()
  .trim()
  .min(2, { error: "Slug слишком короткий" })
  .max(80, { error: "Slug слишком длинный" })
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    error: "Slug: строчные латинские буквы, цифры и дефис (например, react-hooks)",
  });

/** Строка тегов через запятую → массив slug'ов; проверяется в questionFormSchema. */
export function parseTagsInput(value: string): string[] {
  return value
    .split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);
}

export const questionFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(8, { error: "Заголовок должен быть не короче 8 символов" })
      .max(200, { error: "Заголовок должен быть не длиннее 200 символов" }),
    slug: slugField,
    level: z.enum(LEVEL_VALUES, { error: "Выберите уровень" }),
    topicId: z.string().regex(/^\d+$/, { error: "Выберите тему" }),
    status: z.enum(STATUS_VALUES, { error: "Выберите статус" }),
    shortAnswer: z
      .string()
      .trim()
      .min(20, { error: "Краткий ответ должен быть не короче 20 символов" })
      .max(700, { error: "Краткий ответ должен быть не длиннее 700 символов" }),
    answerMarkdown: z
      .string()
      .trim()
      .min(150, { error: "Развёрнутый ответ должен быть не короче 150 символов" })
      .max(20000, { error: "Развёрнутый ответ слишком длинный" }),
    tags: z
      .string()
      .trim()
      .min(2, { error: "Укажите хотя бы один тег" })
      .refine((value) => {
        const tags = parseTagsInput(value);
        return (
          tags.length >= 1 &&
          tags.length <= 8 &&
          new Set(tags).size === tags.length &&
          tags.every((tag) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tag))
        );
      }, { error: "Теги: 1–8 уникальных slug'ов через запятую (например, hooks, state)" }),
  });
export type QuestionFormInput = z.infer<typeof questionFormSchema>;

export const questionPayloadSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(8).max(200),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  level: z.enum(LEVEL_VALUES),
  topicId: z.coerce.number().int().positive(),
  status: z.enum(STATUS_VALUES),
  shortAnswer: z.string().trim().min(20).max(700),
  answerMarkdown: z.string().trim().min(150).max(20000),
  tags: z
    .array(z.string().trim().min(1).max(40).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/))
    .min(1)
    .max(8),
});
export type QuestionPayload = z.infer<typeof questionPayloadSchema>;

export const topicFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, { error: "Название должно быть не короче 2 символов" })
    .max(80, { error: "Название должно быть не длиннее 80 символов" }),
  slug: slugField,
  description: z
    .string()
    .trim()
    .max(400, { error: "Описание должно быть не длиннее 400 символов" }),
  icon: z
    .string()
    .trim()
    .min(1, { error: "Укажите иконку" })
    .max(40, { error: "Слишком длинное имя иконки" }),
  sortOrder: z
    .string()
    .trim()
    .regex(/^\d{1,4}$/, { error: "Порядок — целое число от 0 до 9999" }),
});
export type TopicFormInput = z.infer<typeof topicFormSchema>;

export const topicPayloadSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  title: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(400),
  icon: z.string().trim().min(1).max(40),
  sortOrder: z.coerce.number().int().min(0).max(9999),
});
export type TopicPayload = z.infer<typeof topicPayloadSchema>;

export const progressStateSchema = z.enum(["know", "review", "unknown"]);

export const mockResultSchema = z.object({
  topicSlug: z.string().nullable(),
  level: z.enum(LEVEL_VALUES).nullable(),
  durationSeconds: z.number().int().min(0).max(86400),
  answers: z
    .array(
      z.object({
        questionId: z.string().uuid(),
        assessment: progressStateSchema,
      }),
    )
    .min(1)
    .max(50),
});
export type MockResultInput = z.infer<typeof mockResultSchema>;
