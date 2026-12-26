export const SITE_NAME = "Собеседования";
export const SITE_DESCRIPTION =
  "База вопросов по JavaScript, TypeScript, React, Next.js, CSS, браузеру, Git, тестам, архитектуре и производительности. Короткие и развёрнутые ответы, личный прогресс и тренажёр mock-интервью.";

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "https://interview.acollit.ru").replace(/\/+$/, "");
}

export function absoluteUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${getSiteUrl()}${normalized}`;
}
