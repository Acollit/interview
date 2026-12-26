import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { QuestionForm } from "@/components/admin/QuestionForm";
import { listTopics } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Новый вопрос",
  robots: { index: false, follow: false },
};

export default async function NewQuestionPage() {
  const topics = await listTopics();

  return (
    <div>
      <Link href="/admin/questions" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-primary">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Ко всем вопросам
      </Link>
      <h2 className="mt-3 text-xl font-bold tracking-[-0.02em] text-foreground">Новый вопрос</h2>
      <p className="mt-1 text-sm text-muted">
        Заполните поля и выберите статус. Черновик можно опубликовать позже в любой момент.
      </p>
      {topics.length ? (
        <div className="mt-6">
          <QuestionForm
            topics={topics.map((topic) => ({ id: topic.id, title: topic.title }))}
            initial={null}
          />
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-border-strong bg-surface p-8 text-center">
          <p className="text-base font-semibold text-foreground">Сначала создайте тему</p>
          <p className="mt-2 text-sm text-muted">Вопрос не может существовать без темы.</p>
          <Link href="/admin/topics" className="mt-4 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white">
            Перейти к темам
          </Link>
        </div>
      )}
    </div>
  );
}
