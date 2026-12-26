import { expect, type Page } from "@playwright/test";

export const DEMO_EMAIL = process.env.SEED_DEMO_EMAIL ?? "demo@interview.local";
export const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD ?? "demo12345";
export const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL ?? "admin@interview.local";
export const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "admin12345";

/**
 * Вход через форму /login (Credentials + серверный action).
 * Возврат идёт на `next` (по умолчанию /me).
 */
export async function loginWithCredentials(page: Page, email: string, password: string, next?: string) {
  await page.goto(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Пароль", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Войти", exact: true }).click();
}

/**
 * Текст, который реально виден пользователю.
 * Next.js стримит Suspense-контент и оставляет скрытую копию в `<div hidden id="S:...">`,
 * поэтому обычный getByText может найти два элемента — берём видимый.
 */
export function visibleText(page: Page, text: string | RegExp) {
  return page.getByText(text).filter({ visible: true }).first();
}

/** Вход в демо-аккаунт с главной страницы. */
export async function loginAsDemo(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: /Войти в демо-аккаунт/ }).click();
  await expect(page).toHaveURL(/\/me$/);
  await expect(page.getByRole("heading", { name: "Подготовка к собеседованию" })).toBeVisible();
}

/** Выход через кнопку в шапке (десктопный пункт «Выйти»). */
export async function logout(page: Page) {
  const header = page.locator("header");
  // Ждём, пока SessionProvider подгрузит сессию и в шапке появится кнопка выхода.
  const logoutButton = header.getByRole("button", { name: "Выйти" }).filter({ visible: true }).first();
  await expect(logoutButton).toBeVisible();
  await logoutButton.click();
  await expect(page).toHaveURL(/\/$/);
  await expect(header.getByRole("link", { name: "Войти" })).toBeVisible();
}

/** Возвращает демо-аккаунт к исходному состоянию через кнопку в кабинете. */
export async function resetDemoState(page: Page) {
  await page.goto("/me");
  const resetButton = page.getByRole("button", { name: "Сбросить демо-данные" });
  await expect(resetButton).toBeVisible();
  await resetButton.click();
  await expect(page).toHaveURL(/reset=done/);
  await expect(visibleText(page, "Демо-данные сброшены")).toBeVisible();
}
