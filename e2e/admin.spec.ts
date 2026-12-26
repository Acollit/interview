import { expect, test } from "@playwright/test";

import { ADMIN_EMAIL, ADMIN_PASSWORD, loginWithCredentials, logout } from "./helpers";

test.describe("Админка редактора", () => {
  test("редактор видит вопросы, редактирует тему и сохраняет вопрос", async ({ page }) => {
    await loginWithCredentials(page, ADMIN_EMAIL, ADMIN_PASSWORD);
    await expect(page).toHaveURL(/\/me$/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/questions$/);
    await expect(page.getByRole("heading", { name: "Редактор контента" })).toBeVisible();
    await expect(page.getByText("Всего: 80 · опубликовано: 80 · черновиков: 0")).toBeVisible();

    // Редактирование существующего вопроса: форма заполнена, сохранение без изменений проходит.
    await page.goto("/admin/questions");
    const firstEdit = page.getByRole("link", { name: "Изменить" }).first();
    await expect(firstEdit).toBeVisible();
    await firstEdit.click();
    await expect(page).toHaveURL(/\/admin\/questions\/[0-9a-f-]+\/edit$/);
    const titleInput = page.locator("#question-title");
    await expect(titleInput).not.toHaveValue("");
    const title = await titleInput.inputValue();
    await expect(page.locator("#question-slug")).not.toHaveValue("");
    await expect(page.locator("#question-short")).not.toHaveValue("");
    await expect(page.locator("#question-answer")).not.toHaveValue("");

    // Небезопасный slug отклоняется клиентской валидацией.
    await page.locator("#question-slug").fill("Bad Slug!");
    await page.getByRole("button", { name: "Сохранить вопрос" }).click();
    await expect(page.getByText(/Slug: строчные латинские буквы/)).toBeVisible();
    await expect(page).toHaveURL(/\/edit$/);

    await page.locator("#question-slug").fill(
      (await page.locator("#question-slug").inputValue()).replace("Bad Slug!", ""),
    );
    await page.goto(page.url());
    await expect(page.locator("#question-title")).toHaveValue(title);
    await page.getByRole("button", { name: "Сохранить вопрос" }).click();
    await expect(page).toHaveURL(/\/edit\?saved=1$/);
    await expect(page.getByText(/Вопрос сохранён/)).toBeVisible();

    // Список тем и форма редактирования темы.
    await page.goto("/admin/topics");
    await expect(page.getByRole("heading", { name: "Темы", exact: true }).first()).toBeVisible();
    await expect(page.locator("table tbody tr")).toHaveCount(10);
    await page.locator("table tbody tr").first().getByRole("link", { name: "Изменить" }).click();
    await expect(page).toHaveURL(/\/admin\/topics\?edit=\d+/);
    await expect(page.locator("#topic-title")).not.toHaveValue("");
    await expect(page.getByRole("button", { name: "Сохранить тему" })).toBeVisible();

    // Форма нового вопроса открывается.
    await page.goto("/admin/questions/new");
    await expect(page.getByRole("heading", { name: "Новый вопрос" })).toBeVisible();
    await expect(page.locator("#question-title")).toHaveValue("");
    await expect(page.getByRole("button", { name: "Сохранить вопрос" })).toBeVisible();

    await page.goto("/me");
    await logout(page);
  });
});
