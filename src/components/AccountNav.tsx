"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, LayoutDashboard, Star, Target } from "lucide-react";

const TABS = [
  { href: "/me", label: "Обзор", icon: LayoutDashboard, exact: true },
  { href: "/me/mock", label: "Тренажёр", icon: Target, exact: false },
  { href: "/favorites", label: "Избранное", icon: Star, exact: false },
  { href: "/questions", label: "Каталог", icon: BookOpen, exact: false },
];

export function AccountNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Навигация по кабинету" className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      {TABS.map((tab) => {
        const active = tab.exact ? pathname === tab.href : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
              active
                ? "bg-ink text-white"
                : "border border-border bg-surface text-slate-600 hover:border-indigo-300 hover:text-primary"
            }`}
          >
            <Icon className="size-4" aria-hidden="true" />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
