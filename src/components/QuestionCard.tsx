import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { QuestionLevel } from "@/db/schema";
import type { QuestionCardData } from "@/lib/queries";
import { LevelBadge, StateBadge } from "./Badge";
import { TopicIcon } from "./TopicIcon";

interface QuestionCardProps {
  question: QuestionCardData;
  /** Если передан — карточка показывает текущий прогресс пользователя. */
  progressState?: "know" | "review" | "unknown" | "none";
  compact?: boolean;
}

export function QuestionCard({ question, progressState, compact = false }: QuestionCardProps) {
  return (
    <article
      className={`group relative flex h-full flex-col rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_0_rgba(21,24,33,0.03)] transition duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-[0_16px_36px_-20px_rgba(67,56,202,0.35)] sm:p-6 ${
        compact ? "p-4 sm:p-5" : ""
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/questions?topic=${question.topicSlug}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-border ring-inset transition-colors hover:bg-indigo-50 hover:text-primary"
        >
          <TopicIcon name={question.topicIcon} className="size-3.5" />
          {question.topicTitle}
        </Link>
        <LevelBadge level={question.level as QuestionLevel} />
        {progressState ? <StateBadge state={progressState} className="ml-auto" /> : null}
      </div>

      <h3 className={`mt-3 text-balance font-semibold leading-snug tracking-[-0.01em] text-foreground ${compact ? "text-base" : "text-lg"}`}>
        <Link href={`/questions/${question.slug}`} className="after:absolute after:inset-0 focus:outline-none">
          {question.title}
        </Link>
      </h3>

      {!compact ? (
        <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">{question.shortAnswer}</p>
      ) : (
        <div className="flex-1" />
      )}

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {question.tags.slice(0, 3).map((tag) => (
          <span key={tag} className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">
            #{tag}
          </span>
        ))}
        {question.tags.length > 3 ? (
          <span className="font-mono text-[11px] text-slate-400">+{question.tags.length - 3}</span>
        ) : null}
        <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-primary opacity-0 transition-opacity group-hover:opacity-100">
          Открыть <ArrowUpRight className="size-3.5" />
        </span>
      </div>
    </article>
  );
}
