import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Shield } from "lucide-react";

import { AccountNav } from "@/components/AccountNav";
import { requireEditor } from "@/lib/access";

export const metadata: Metadata = {
  title: "Редактор контента",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireEditor("/admin");
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="flex flex-col gap-4 border-b border-border pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            <Shield className="size-3.5" aria-hidden="true" />
            Админка · роль {user.role}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-foreground">Редактор контента</h1>
          <p className="mt-2 text-sm text-muted">
            {user.name} · {user.email}. Здесь можно создавать и редактировать вопросы, темы и теги.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/questions"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover"
          >
            Открыть сайт <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
          <AccountNav />
        </div>
      </div>
      <div className="pt-7">{children}</div>
    </div>
  );
}
