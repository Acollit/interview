"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, LoaderCircle, Plus, Save, TriangleAlert } from "lucide-react";
import { useForm } from "react-hook-form";

import { saveTopicAction } from "@/actions/admin";
import { TOPIC_ICON_NAMES } from "@/components/TopicIcon";
import { topicFormSchema, type TopicFormInput } from "@/lib/validation";

export interface TopicFormInitial {
  id: number;
  title: string;
  slug: string;
  description: string;
  icon: string;
  sortOrder: number;
}

interface TopicFormProps {
  initial: TopicFormInitial | null;
  defaultSortOrder: number;
}

const fieldClass =
  "w-full rounded-xl border border-border bg-surface-muted px-3.5 text-sm text-foreground placeholder:text-slate-400 focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/15 focus:outline-none aria-[invalid=true]:border-rose-400";

export function TopicForm({ initial, defaultSortOrder }: TopicFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<TopicFormInput>({
    resolver: zodResolver(topicFormSchema),
    defaultValues: initial
      ? {
          title: initial.title,
          slug: initial.slug,
          description: initial.description,
          icon: initial.icon,
          sortOrder: String(initial.sortOrder),
        }
      : { title: "", slug: "", description: "", icon: "BookOpen", sortOrder: String(defaultSortOrder) },
  });

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      try {
        const result = await saveTopicAction({
          ...(initial ? { id: initial.id } : {}),
          title: values.title,
          slug: values.slug,
          description: values.description,
          icon: values.icon,
          sortOrder: Number(values.sortOrder),
        });
        if (!result.ok) {
          if (result.fieldErrors) {
            for (const [field, message] of Object.entries(result.fieldErrors)) {
              if (
                field === "title" ||
                field === "slug" ||
                field === "description" ||
                field === "icon" ||
                field === "sortOrder"
              ) {
                setError(field, { type: "server", message });
              }
            }
          }
          setServerError(result.error);
          return;
        }
        router.push("/admin/topics?saved=1");
        router.refresh();
      } catch {
        setServerError("Не удалось выполнить запрос. Проверьте соединение и попробуйте ещё раз.");
      }
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-foreground">
            {initial ? "Редактирование темы" : "Новая тема"}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {initial
              ? "Изменения названия и описания появятся на сайте после сохранения."
              : "Тема сразу появится в списке тем и станет доступна для новых вопросов."}
          </p>
        </div>
        {initial ? (
          <button
            type="button"
            onClick={() => router.push("/admin/topics")}
            className="shrink-0 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-surface-muted"
          >
            Отменить
          </button>
        ) : null}
      </div>

      {serverError ? (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{serverError}</p>
        </div>
      ) : null}

      <div className="mt-4 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="topic-title" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Название
            </label>
            <input
              id="topic-title"
              type="text"
              maxLength={80}
              placeholder="Например, JavaScript"
              aria-invalid={errors.title ? true : undefined}
              className={`${fieldClass} h-11`}
              {...register("title")}
            />
            {errors.title ? (
              <p className="mt-1.5 text-xs font-medium text-rose-700">{errors.title.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="topic-slug" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Slug
            </label>
            <input
              id="topic-slug"
              type="text"
              maxLength={80}
              placeholder="javascript"
              aria-invalid={errors.slug ? true : undefined}
              className={`${fieldClass} h-11 font-mono`}
              {...register("slug")}
            />
            {errors.slug ? (
              <p className="mt-1.5 text-xs font-medium text-rose-700">{errors.slug.message}</p>
            ) : (
              <p className="mt-1.5 text-xs text-slate-500">Латиница в нижнем регистре, цифры и дефис.</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="topic-description" className="mb-1.5 block text-sm font-semibold text-slate-700">
            Описание
          </label>
          <textarea
            id="topic-description"
            rows={3}
            maxLength={400}
            placeholder="О чём эта тема и какие вопросы в неё входят"
            aria-invalid={errors.description ? true : undefined}
            className={`${fieldClass} resize-y py-2.5 leading-relaxed`}
            {...register("description")}
          />
          {errors.description ? (
            <p className="mt-1.5 text-xs font-medium text-rose-700">{errors.description.message}</p>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="topic-icon" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Иконка
            </label>
            <select
              id="topic-icon"
              aria-invalid={errors.icon ? true : undefined}
              className={`${fieldClass} h-11`}
              {...register("icon")}
            >
              {TOPIC_ICON_NAMES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            {errors.icon ? (
              <p className="mt-1.5 text-xs font-medium text-rose-700">{errors.icon.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="topic-sort" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Порядок вывода
            </label>
            <input
              id="topic-sort"
              type="text"
              inputMode="numeric"
              maxLength={4}
              aria-invalid={errors.sortOrder ? true : undefined}
              className={`${fieldClass} h-11`}
              {...register("sortOrder")}
            />
            {errors.sortOrder ? (
              <p className="mt-1.5 text-xs font-medium text-rose-700">{errors.sortOrder.message}</p>
            ) : (
              <p className="mt-1.5 text-xs text-slate-500">Чем меньше число, тем выше тема в списке.</p>
            )}
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-70 sm:w-auto"
      >
        {pending ? (
          <>
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            Сохраняем…
          </>
        ) : initial ? (
          <>
            <Save className="size-4" aria-hidden="true" />
            Сохранить тему
          </>
        ) : (
          <>
            <Plus className="size-4" aria-hidden="true" />
            Создать тему
          </>
        )}
      </button>
      {initial ? (
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-500">
          <CheckCircle2 className="size-3.5 text-emerald-600" aria-hidden="true" />
          После сохранения вы вернётесь к списку тем.
        </p>
      ) : null}
    </form>
  );
}
