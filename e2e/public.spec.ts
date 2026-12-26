import { expect, test } from "@playwright/test";

import { visibleText } from "./helpers";

test.describe("Публичные страницы", () => {
  test("главная показывает живые счётчики, темы и демо-вход", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Собеседования/);
    await expect(
      page.getByRole("heading", { name: /Вопросы, которые спрашивают на Frontend-собеседовании/ }),
    ).toBeVisible();
    await expect(page.getByText("вопросов в базе")).toBeVisible();
    await expect(page.locator("main")).toContainText("80");
    await expect(page.getByRole("heading", { name: "JavaScript", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Демо без регистрации" })).toBeVisible();
  });

  test("каталог фильтрует вопросы по теме и уровню, сохраняя фильтры в URL", async ({ page }) => {
    await page.goto("/questions");
    await expect(page.getByRole("heading", { name: /Вопросы для подготовки/ })).toBeVisible();
    await expect(visibleText(page, "Найдено вопросов: 80")).toBeVisible();

    await page.getByLabel("Тема").selectOption("javascript");
    await page.getByLabel("Уровень").selectOption("senior");
    await page.getByRole("button", { name: "Применить" }).click();

    await expect(page).toHaveURL(/topic=javascript/);
    await expect(page).toHaveURL(/level=senior/);
    await expect(visibleText(page, "Найдено вопросов: 2")).toBeVisible();
    await expect(visibleText(page, "Активные фильтры:")).toBeVisible();

    // Поиск по тексту сохраняет остальные фильтры.
    await page.getByLabel("Поиск по вопросам и ответам").fill("event loop");
    await page.getByRole("button", { name: "Применить" }).click();
    await expect(page).toHaveURL(/q=event/);
    await expect(page).toHaveURL(/topic=javascript/);
    await expect(page).toHaveURL(/level=senior/);
    await expect(visibleText(page, /Найден/)).toBeVisible();

    // Сброс возвращает полный каталог.
    await page.getByRole("link", { name: "Сбросить", exact: true }).click();
    await expect(page).not.toHaveURL(/topic=/);
    await expect(visibleText(page, "Найдено вопросов: 80")).toBeVisible();
  });

  test("пустой результат поиска показывает понятное состояние", async ({ page }) => {
    await page.goto("/questions?q=zzzz-no-such-question-zzzz");
    await expect(page.getByRole("heading", { name: "По этим условиям вопросов нет" })).toBeVisible();
    await page.getByRole("link", { name: "Сбросить фильтры" }).click();
    await expect(visibleText(page, "Найдено вопросов: 80")).toBeVisible();
  });

  test("пагинация каталога работает", async ({ page }) => {
    await page.goto("/questions");
    await page.getByRole("link", { name: "Страница 2" }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(visibleText(page, /страница 2 из 9/)).toBeVisible();
  });

  test("тема открывается из списка тем и показывает свои вопросы", async ({ page }) => {
    await page.goto("/topics");
    await expect(page.getByRole("heading", { name: "10 тем Frontend-собеседований" })).toBeVisible();
    await page.getByRole("link", { name: "React", exact: true }).click();
    await expect(page).toHaveURL(/\/topics\/react$/);
    await expect(page.getByRole("heading", { level: 1, name: "React" })).toBeVisible();
    await expect(visibleText(page, "Найдено вопросов: 8")).toBeVisible();
  });

  test("страница вопроса содержит короткий и развёрнутый ответ, JSON-LD и гостевые действия", async ({
    page,
    request,
  }) => {
    await page.goto("/questions/arch-auth-route-guard");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("Короткий ответ", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Развёрнутый ответ" })).toBeVisible();
    await expect(page.locator(".answer-markdown")).not.toBeEmpty();
    await expect(page.getByRole("heading", { name: "Сохраняйте прогресс" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Создать аккаунт" })).toHaveAttribute(
      "href",
      /\/register\?next=%2Fquestions%2Farch-auth-route-guard/,
    );

    const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
    expect(jsonLd).toBeTruthy();
    const parsed = JSON.parse(jsonLd ?? "{}") as Record<string, unknown>;
    expect(parsed["@type"]).toBe("QAPage");

    const response = await request.get("/questions/arch-auth-route-guard");
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain('rel="canonical"');
    expect(html).toContain("/questions/arch-auth-route-guard");
  });

  test("несуществующий вопрос отдаёт 404", async ({ page }) => {
    const response = await page.goto("/questions/no-such-question-xyz");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Страница не найдена" })).toBeVisible();
  });

  test("мобильное меню открывается и содержит навигацию", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("button", { name: "Открыть меню" }).click();
    await expect(page.getByRole("navigation", { name: "Мобильная навигация" })).toBeVisible();
    await page
      .getByRole("navigation", { name: "Мобильная навигация" })
      .getByRole("link", { name: "Каталог вопросов" })
      .click();
    await expect(page).toHaveURL(/\/questions$/);
    await expect(page.getByRole("navigation", { name: "Мобильная навигация" })).toBeHidden();
  });
});
