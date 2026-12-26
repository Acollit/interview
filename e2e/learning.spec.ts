import { expect, test } from "@playwright/test";

import { loginAsDemo, logout, resetDemoState, visibleText } from "./helpers";

test.describe.configure({ mode: "serial" });

test.describe("Личный кабинет и тренажёр", () => {
  test("демо-аккаунт открывает кабинет с прогрессом, темами и историей", async ({ page }) => {
    await loginAsDemo(page);
    await resetDemoState(page);

    await expect(page.getByRole("heading", { name: "Ваш прогресс" })).toBeVisible();
    await expect(visibleText(page, /вы отметили 58 из 80 вопросов/)).toBeVisible();
    await expect(visibleText(page, "58 из 80 · избранное: 10")).toBeVisible();
    await expect(visibleText(page, "Демо-данные сброшены")).toBeVisible();

    // Прогресс по темам и история тренировок заполнены демо-данными.
    await expect(page.getByRole("heading", { name: "Прогресс по темам" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "История тренировок" })).toBeVisible();
    await expect(page.locator("table tbody tr").filter({ visible: true })).toHaveCount(3);
    await expect(visibleText(page, "Избранное").first()).toBeVisible();

    // В кабинете ровно 10 строк прогресса по темам.
    await expect(page.locator('[aria-labelledby="topics-progress-heading"] li').filter({ visible: true })).toHaveCount(10);
  });

  test("на странице вопроса сохраняются оценка, избранное и заметка", async ({ page }) => {
    await loginAsDemo(page);
    await resetDemoState(page);

    await page.goto("/questions/arch-auth-route-guard");
    await expect(page.getByRole("heading", { name: "Ваш прогресс" })).toBeVisible();

    // Оценка «Повторить».
    const reviewButton = page.getByRole("button", { name: /^Повторить/ });
    await reviewButton.click();
    await expect(reviewButton).toHaveAttribute("aria-pressed", "true");

    // Избранное: приводим к состоянию «В избранном».
    const favoriteButton = page.getByRole("button", { name: /избранн/i });
    if (((await favoriteButton.textContent()) ?? "").includes("В избранном")) {
      await favoriteButton.click();
      await expect(favoriteButton).toContainText("Добавить в избранное");
    }
    await favoriteButton.click();
    await expect(favoriteButton).toContainText("В избранном");

    // Личная заметка.
    const note = `E2E-заметка ${Date.now()}: повторить пример с event loop.`;
    await page.getByLabel("Заметка к вопросу").fill(note);
    await page.getByRole("button", { name: "Сохранить заметку" }).click();
    await expect(page.getByRole("button", { name: "Сохранить заметку" })).toBeEnabled();

    // После перезагрузки состояние подгружается из API и сохраняется.
    await page.reload();
    await expect(page.getByRole("heading", { name: "Ваш прогресс" })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Повторить/ })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("button", { name: /избранн/i })).toContainText("В избранном");
    await expect(page.getByLabel("Заметка к вопросу")).toHaveValue(note);

    // Вопрос появляется в избранном.
    await page.goto("/favorites");
    await expect(page.getByRole("heading", { name: "Избранное" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Архитектура|authorization|маршрут/i }).first()).toBeVisible();
    await expect(page.locator("article").first()).toContainText(/auth|маршрут|guard|доступ/i);

    await resetDemoState(page);
    await logout(page);
  });

  test("mock-интервью: настройка, таймер, самооценка, результат и история", async ({ page }) => {
    await loginAsDemo(page);
    await resetDemoState(page);

    await page.goto("/me/mock");
    await expect(
      page.getByRole("heading", { name: /Mock-интервью: проверьте себя/ }),
    ).toBeVisible();

    await page.getByRole("radio", { name: /React / }).check();
    await page.getByRole("radio", { name: /Junior/ }).check();
    await visibleText(page, "Быстрая разминка").click();
    await page.getByRole("button", { name: "Начать тренировку" }).click();

    await expect(page).toHaveURL(/\/me\/mock\/run\?topic=react&level=junior&count=5/);
    await expect(page.getByRole("heading", { name: "Вопрос 1 из 3" })).toBeVisible();

    for (let index = 0; index < 3; index += 1) {
      await expect(page.getByRole("heading", { name: `Вопрос ${index + 1} из 3` })).toBeVisible();
      await page.getByRole("button", { name: "Показать ответ" }).click();
      await expect(page.getByText("Короткий ответ", { exact: true })).toBeVisible();
      if (index < 2) {
        await page.getByRole("button", { name: /^Знаю/ }).click();
      } else {
        await page.getByRole("button", { name: /^Повторить/ }).click();
      }
    }

    await expect(visibleText(page, "Тренировка завершена")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Отличный результат!" })).toBeVisible();
    const resultSection = page.locator("section").filter({ visible: true }).first();
    await expect(resultSection).toContainText("83%");
    await expect(page.getByText(/Результат сохранён в истории тренировок/)).toBeVisible();
    await expect(resultSection.getByText("знаю", { exact: true })).toBeVisible();
    await expect(resultSection.getByText("повторить", { exact: true })).toBeVisible();
    await expect(resultSection.getByText("не знаю", { exact: true })).toBeVisible();

    // Новая тренировка появляется первой в истории кабинета.
    await page.getByRole("link", { name: /В личный кабинет/ }).click();
    await expect(page).toHaveURL(/\/me$/);
    const firstRow = page.locator("table tbody tr").filter({ visible: true }).first();
    await expect(firstRow).toContainText("React");
    await expect(firstRow).toContainText("83%");
    await expect(firstRow).toContainText("3");

    await resetDemoState(page);
    await logout(page);
  });

  test("тренировка с недоступным набором показывает пустое состояние", async ({ page }) => {
    await loginAsDemo(page);
    await page.goto("/me/mock/run?topic=react&level=senior&count=20");
    // senior-вопросов в React два — тренировка на 20 вопросов всё равно содержит 2 вопроса.
    await expect(page.getByRole("heading", { name: "Вопрос 1 из 2" })).toBeVisible();

    await page.goto("/me/mock/run?topic=no-such-topic&level=junior&count=5");
    await expect(page.getByRole("heading", { name: "Для такой тренировки нет вопросов" })).toBeVisible();
    await logout(page);
  });
});
