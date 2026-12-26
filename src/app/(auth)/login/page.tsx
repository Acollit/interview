import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/LoginForm";
import { safeNextPath } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "Вход",
  description: "Войдите в личный кабинет «Собеседования», чтобы продолжить подготовку к Frontend-собеседованию.",
  robots: { index: false, follow: true },
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string | string[]; demo?: string | string[] }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const raw = await searchParams;
  const nextRaw = Array.isArray(raw.next) ? raw.next[0] : raw.next;
  const demoRaw = Array.isArray(raw.demo) ? raw.demo[0] : raw.demo;
  return <LoginForm next={safeNextPath(nextRaw)} demoFailed={demoRaw === "failed"} />;
}
