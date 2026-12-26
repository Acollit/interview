import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

import { QuestionForm } from "@/components/admin/QuestionForm";
import { getAdminQuestion, listTopics } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Редактирование вопроса",
  robots: { index: false, follow: false },
};

interface EditQuestionPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string | string[] }>;
}

export default async function EditQuestionPage({ params, searchParams }: EditQuestionPageProps) {
  const { id } = await params;
  const raw = await searchParams;
  const saved = (Array.isArray(raw.saved) ? raw.saved[0] : raw.saved) === "1";
  const [question, topics] = await Promise.all([getAdminQuestion(id), listTopics()]);
  if (!question) notFound();

  return (
    <div>
      <Link href="/admin/questions" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-primary">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Ко всем вопросам
      </Link>
      <h2 className="mt-3 text-xl font-bold tracking-[-0.02em] text-foreground">Редактирование вопроса</h2>
      <p className="mt-1 text-sm text-muted">
        Изменения сразу попадут на сайт, если вопрос опубликован. Черновики видны только в админке.
      </p>
      {saved ? (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>Вопрос сохранён. {question.status === "published" ? "Изменения уже доступны на сайте." : "Вопрос остаётся черновиком и не виден посетителям."}</p>
        </div>
      ) : null}
      <div className="mt-6">
        <QuestionForm
          key={`${question.id}-${question.slug}`}
          topics={topics.map((topic) => ({ id: topic.id, title: topic.title }))}
          initial={{
            id: question.id,
            title: question.title,
            slug: question.slug,
            level: question.level,
            topicId: String(question.topicId),
            status: question.status,
            shortAnswer: question.shortAnswer,
            answerMarkdown: question.answerMarkdown,
            tags: question.tags.join(", "),
          }}
        />
      </div>
    </div>
  );
}
