import type { Metadata } from "next";

import { RegisterForm } from "@/components/auth/RegisterForm";
import { safeNextPath } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "Регистрация",
  description: "Создайте бесплатный аккаунт «Собеседования»: прогресс, заметки, избранное и тренажёр mock-интервью.",
  robots: { index: false, follow: true },
};

interface RegisterPageProps {
  searchParams: Promise<{ next?: string | string[] }>;
}

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const raw = await searchParams;
  const nextRaw = Array.isArray(raw.next) ? raw.next[0] : raw.next;
  return <RegisterForm next={safeNextPath(nextRaw)} />;
}
