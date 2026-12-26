import { expect, test } from "@playwright/test";

import { loginWithCredentials, logout } from "./helpers";

test.describe("Аутентификация", () => {
  test("регистрация создаёт аккаунт, открывает кабинет и закрывает админку", async ({ page }) => {
    const email = `e2e-${Date.now()}@example.com`;
    const password = "testpass123";
    const name = "E2E Пользователь";

    await page.goto("/register");
    await page.getByLabel("Имя").fill(name);
    await page.getByLabel("Email").fill(email);

    // Клиентская валидация: несовпадение паролей не отправляет форму.
    await page.getByLabel("Пароль", { exact: true }).fill(password);
    await page.getByLabel("Повторите пароль").fill("another123");
    await page.getByRole("button", { name: "Создать аккаунт" }).click();
    await expect(page.getByText("Пароли не совпадают")).toBeVisible();
    await expect(page).toHaveURL(/\/register$/);

    await page.getByLabel("Повторите пароль").fill(password);
    await page.getByRole("button", { name: "Создать аккаунт" }).click();

    await expect(page).toHaveURL(/\/me$/);
    await expect(page.getByRole("heading", { name: "Подготовка к собеседованию" })).toBeVisible();
    await expect(page.locator("header")).toContainText(name);
    await expect(page.getByText("Не отмечено — 80")).toBeVisible();

    // Обычный пользователь не попадает в админку.
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/forbidden$/);
    await expect(page.getByRole("heading", { name: "Доступ ограничен" })).toBeVisible();

    // Выход из аккаунта через шапку.
    await page.goto("/me");
    await logout(page);
  });

  test("неверный пароль показывает ошибку, верный — пускает в кабинет", async ({ page }) => {
    await loginWithCredentials(page, "demo@interview.local", "wrong-password-123");
    await expect(page.getByRole("alert").filter({ hasText: "Неверный email или пароль" })).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);

    await page.getByLabel("Email").fill("demo@interview.local");
    await page.getByLabel("Пароль", { exact: true }).fill("demo12345");
    await page.getByRole("button", { name: "Войти", exact: true }).click();
    await expect(page).toHaveURL(/\/me$/);
    await expect(page.getByText("демо-аккаунт", { exact: true })).toBeVisible();
    await expect(page.locator("header")).toContainText("Демо");
    await logout(page);
  });

  test("после входа с страницы вопроса возврат ведёт обратно на вопрос", async ({ page }) => {
    await page.goto("/questions/arch-auth-route-guard");
    await page.locator("aside").getByRole("link", { name: "Войти", exact: true }).click();
    await expect(page).toHaveURL(/\/login\?next=%2Fquestions%2Farch-auth-route-guard/);

    await page.getByLabel("Email").fill("demo@interview.local");
    await page.getByLabel("Пароль", { exact: true }).fill("demo12345");
    await page.getByRole("button", { name: "Войти", exact: true }).click();

    await expect(page).toHaveURL(/\/questions\/arch-auth-route-guard$/);
    await expect(page.getByRole("heading", { name: "Ваш прогресс" })).toBeVisible({ timeout: 20_000 });
    await logout(page);
  });

  test("защищённые страницы перенаправляют гостя на вход", async ({ page }) => {
    for (const path of ["/me", "/me/mock", "/favorites", "/admin"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login\?next=/);
    }
  });
});
