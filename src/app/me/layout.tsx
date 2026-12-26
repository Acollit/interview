import type { Metadata } from "next";

import { AccountNav } from "@/components/AccountNav";
import { requireUser } from "@/lib/access";

export const metadata: Metadata = {
  title: "Личный кабинет",
  robots: { index: false, follow: false },
};

export default async function MeLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/me");
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="flex flex-col gap-4 border-b border-border pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-xs font-semibold tracking-[0.18em] text-primary uppercase">Личный кабинет</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-foreground">Подготовка к собеседованию</h1>
          <p className="mt-2 text-sm text-muted">
            {user.name} · {user.email}
            {user.isDemo ? (
              <span className="ml-2 inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-600/20 ring-inset">
                демо-аккаунт
              </span>
            ) : null}
          </p>
        </div>
        <AccountNav />
      </div>
      <div className="pt-7">{children}</div>
    </div>
  );
}
