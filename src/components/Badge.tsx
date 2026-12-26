import type { ReactNode } from "react";

import type { ProgressState, QuestionLevel, QuestionStatus } from "@/db/schema";
import { LEVEL_LABELS, progressStateLabels } from "@/lib/validation";

const LEVEL_STYLES: Record<QuestionLevel, string> = {
  junior: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  middle: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  senior: "bg-amber-50 text-amber-800 ring-amber-600/25",
};

export function LevelBadge({ level, className = "" }: { level: QuestionLevel; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ring-1 ring-inset ${LEVEL_STYLES[level]} ${className}`}
    >
      {LEVEL_LABELS[level]}
    </span>
  );
}

const STATE_STYLES: Record<ProgressState | "none", string> = {
  know: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  review: "bg-amber-50 text-amber-800 ring-amber-600/25",
  unknown: "bg-rose-50 text-rose-700 ring-rose-600/20",
  none: "bg-slate-100 text-slate-600 ring-slate-500/15",
};

const STATE_DOTS: Record<ProgressState | "none", string> = {
  know: "bg-emerald-500",
  review: "bg-amber-500",
  unknown: "bg-rose-500",
  none: "bg-slate-300",
};

export function StateBadge({
  state,
  className = "",
}: {
  state: ProgressState | "none";
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${STATE_STYLES[state]} ${className}`}
    >
      <span className={`size-1.5 rounded-full ${STATE_DOTS[state]}`} aria-hidden="true" />
      {state === "none" ? "Не отмечено" : progressStateLabels[state]}
    </span>
  );
}

export function StatusBadge({ status }: { status: QuestionStatus }) {
  return status === "published" ? (
    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-600/20 ring-inset">
      Опубликован
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-500/15 ring-inset">
      Черновик
    </span>
  );
}

export function Pill({
  children,
  tone = "neutral",
  className = "",
}: {
  children: ReactNode;
  tone?: "neutral" | "primary" | "success" | "warning" | "danger";
  className?: string;
}) {
  const tones = {
    neutral: "bg-white/80 text-slate-700 ring-slate-900/10",
    primary: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
    success: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    warning: "bg-amber-50 text-amber-800 ring-amber-600/25",
    danger: "bg-rose-50 text-rose-700 ring-rose-600/20",
  } as const;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
