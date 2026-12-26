"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, LoaderCircle, Save, TriangleAlert } from "lucide-react";
import { useForm } from "react-hook-form";

import { saveQuestionAction } from "@/actions/admin";
import { LEVEL_LABELS, parseTagsInput, questionFormSchema, type QuestionFormInput } from "@/lib/validation";

interface TopicOption {
  id: number;
  title: string;
}

export interface QuestionFormInitial {
  id: string;
  title: string;
  slug: string;
  level: QuestionFormInput["level"];
  topicId: string;
  status: QuestionFormInput["status"];
  shortAnswer: string;
  answerMarkdown: string;
  tags: string;
}

interface QuestionFormProps {
  topics: TopicOption[];
  initial: QuestionFormInitial | null;
}

const DEFAULTS: QuestionFormInput = {
  title: "",
  slug: "",
  level: "middle",
  topicId: "",
  status: "draft",
  shortAnswer: "",
  answerMarkdown: "",
  tags: "",
};

const fieldClass =
  "w-full rounded-xl border border-border bg-surface-muted px-3.5 text-sm text-foreground placeholder:text-slate-400 focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/15 focus:outline-none aria-[invalid=true]:border-rose-400";

export function QuestionForm({ topics, initial }: QuestionFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<QuestionFormInput>({
    resolver: zodResolver(questionFormSchema),
    defaultValues: initial
      ? {
          title: initial.title,
          slug: initial.slug,
          level: initial.level,
          topicId: initial.topicId,
          status: initial.status,
          shortAnswer: initial.shortAnswer,
          answerMarkdown: initial.answerMarkdown,
          tags: initial.tags,
        }
      : { ...DEFAULTS, topicId: topics[0] ? String(topics[0].id) : "" },
  });

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      try {
        const result = await saveQuestionAction({
          ...(initial ? { id: initial.id } : {}),
          title: values.title,
          slug: values.slug,
          level: values.level,
          topicId: Number(values.topicId),
          status: values.status,
          shortAnswer: values.shortAnswer,
          answerMarkdown: values.answerMarkdown,
          tags: parseTagsInput(values.tags),
        });
        if (!result.ok) {
          if (result.fieldErrors) {
            for (const [field, message] of Object.entries(result.fieldErrors)) {
              if (
                field === "title" ||
                field === "slug" ||
                field === "level" ||
                field === "topicId" ||
                field === "status" ||
                field === "shortAnswer" ||
                field === "answerMarkdown" ||
                field === "tags"
              ) {
                setError(field, { type: "server", message });
              }
            }
          }
          setServerError(result.error);
          return;
        }
        const savedId = result.id ?? initial?.id;
        router.push(savedId ? `/admin/questions/${savedId}/edit?saved=1` : "/admin/questions");
        router.refresh();
      } catch {
        setServerError("Не удалось выполнить запрос. Проверьте соединение и попробуйте ещё раз.");
      }
    });
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start"
    >
      <div className="space-y-6">
        {serverError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>{serverError}</p>
          </div>
        ) : null}

        <section className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
          <h3 className="text-base font-bold text-foreground">Основное</h3>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="question-title" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Заголовок вопроса
              </label>
              <input
                id="question-title"
                type="text"
                maxLength={200}
                placeholder="Например, Как работает event loop в JavaScript?"
                aria-invalid={errors.title ? true : undefined}
                aria-describedby={errors.title ? "question-title-error" : undefined}
                className={`${fieldClass} h-11`}
                {...register("title")}
              />
              {errors.title ? (
                <p id="question-title-error" className="mt-1.5 text-xs font-medium text-rose-700">
                  {errors.title.message}
                </p>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="question-slug" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Slug
                </label>
                <input
                  id="question-slug"
                  type="text"
                  maxLength={80}
                  placeholder="event-loop-javascript"
                  aria-invalid={errors.slug ? true : undefined}
                  aria-describedby={errors.slug ? "question-slug-error" : "question-slug-hint"}
                  className={`${fieldClass} h-11 font-mono`}
                  {...register("slug")}
                />
                {errors.slug ? (
                  <p id="question-slug-error" className="mt-1.5 text-xs font-medium text-rose-700">
                    {errors.slug.message}
                  </p>
                ) : (
                  <p id="question-slug-hint" className="mt-1.5 text-xs text-slate-500">
                    Латиница в нижнем регистре, цифры и дефис. Используется в адресе страницы.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="question-tags" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Теги
                </label>
                <input
                  id="question-tags"
                  type="text"
                  placeholder="javascript, event-loop, async"
                  aria-invalid={errors.tags ? true : undefined}
                  aria-describedby={errors.tags ? "question-tags-error" : "question-tags-hint"}
                  className={`${fieldClass} h-11 font-mono`}
                  {...register("tags")}
                />
                {errors.tags ? (
                  <p id="question-tags-error" className="mt-1.5 text-xs font-medium text-rose-700">
                    {errors.tags.message}
                  </p>
                ) : (
                  <p id="question-tags-hint" className="mt-1.5 text-xs text-slate-500">
                    От 1 до 8 уникальных slug&apos;ов через запятую.
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="question-topic" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Тема
                </label>
                <select
                  id="question-topic"
                  aria-invalid={errors.topicId ? true : undefined}
                  className={`${fieldClass} h-11`}
                  {...register("topicId")}
                >
                  <option value="">Выберите тему</option>
                  {topics.map((topic) => (
                    <option key={topic.id} value={String(topic.id)}>
                      {topic.title}
                    </option>
                  ))}
                </select>
                {errors.topicId ? (
                  <p className="mt-1.5 text-xs font-medium text-rose-700">{errors.topicId.message}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="question-level" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Уровень
                </label>
                <select id="question-level" className={`${fieldClass} h-11`} {...register("level")}>
                  {(Object.keys(LEVEL_LABELS) as (keyof typeof LEVEL_LABELS)[]).map((level) => (
                    <option key={level} value={level}>
                      {LEVEL_LABELS[level]}
                    </option>
                  ))}
                </select>
                {errors.level ? (
                  <p className="mt-1.5 text-xs font-medium text-rose-700">{errors.level.message}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="question-status" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Статус
                </label>
                <select id="question-status" className={`${fieldClass} h-11`} {...register("status")}>
                  <option value="draft">Черновик</option>
                  <option value="published">Опубликован</option>
                </select>
                {errors.status ? (
                  <p className="mt-1.5 text-xs font-medium text-rose-700">{errors.status.message}</p>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
          <h3 className="text-base font-bold text-foreground">Ответы</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Короткий ответ показывается в карточке вопроса и в блоке «Короткий ответ» на странице. Развёрнутый —
            в Markdown: заголовки, списки, таблицы, блоки кода с тройными обратными кавычками.
          </p>

          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="question-short" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Короткий ответ
              </label>
              <textarea
                id="question-short"
                rows={4}
                maxLength={700}
                placeholder="2–4 предложения, которые можно уверенно сказать на собеседовании"
                aria-invalid={errors.shortAnswer ? true : undefined}
                aria-describedby={errors.shortAnswer ? "question-short-error" : undefined}
                className={`${fieldClass} resize-y py-2.5 leading-relaxed`}
                {...register("shortAnswer")}
              />
              {errors.shortAnswer ? (
                <p id="question-short-error" className="mt-1.5 text-xs font-medium text-rose-700">
                  {errors.shortAnswer.message}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="question-answer" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Развёрнутый ответ (Markdown)
              </label>
              <textarea
                id="question-answer"
                rows={18}
                maxLength={20000}
                spellCheck={false}
                placeholder={"## Суть\n\nРазвёрнутое объяснение...\n\n```js\n// пример кода\n```"}
                aria-invalid={errors.answerMarkdown ? true : undefined}
                aria-describedby={errors.answerMarkdown ? "question-answer-error" : undefined}
                className={`${fieldClass} resize-y py-3 font-mono text-[13px] leading-relaxed`}
                {...register("answerMarkdown")}
              />
              {errors.answerMarkdown ? (
                <p id="question-answer-error" className="mt-1.5 text-xs font-medium text-rose-700">
                  {errors.answerMarkdown.message}
                </p>
              ) : null}
            </div>
          </div>
        </section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24">
        <div className="rounded-3xl border border-border bg-surface p-5">
          <h3 className="text-sm font-bold text-foreground">{initial ? "Сохранение изменений" : "Создание вопроса"}</h3>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            {initial
              ? "После сохранения опубликованный вопрос сразу обновится на сайте, а черновик останется скрытым от посетителей."
              : "Новый вопрос можно сначала сохранить черновиком и опубликовать, когда ответ будет готов."}
          </p>
          <button
            type="submit"
            disabled={pending}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-70"
          >
            {pending ? (
              <>
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                Сохраняем…
              </>
            ) : (
              <>
                <Save className="size-4" aria-hidden="true" />
                Сохранить вопрос
              </>
            )}
          </button>
          <Link
            href="/admin/questions"
            className="mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-medium text-slate-600 transition hover:bg-surface-muted hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Ко всем вопросам
          </Link>
        </div>

        <div className="rounded-2xl border border-border bg-surface-muted p-4 text-xs leading-relaxed text-slate-500">
          <p className="font-semibold text-slate-700">Подсказки по контенту</p>
          <ul className="mt-2 list-disc space-y-1.5 pl-4">
            <li>Короткий ответ — 2–4 предложения, без воды.</li>
            <li>В развёрнутом ответе дайте пример кода и типичные ошибки.</li>
            <li>Ссылки в Markdown ведут на официальную документацию.</li>
            <li>Теги — латиницей через дефис, без пробелов.</li>
          </ul>
        </div>
      </aside>
    </form>
  );
}
