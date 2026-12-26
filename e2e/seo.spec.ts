import { expect, test } from "@playwright/test";

test.describe("SEO, метаданные и служебные маршруты", () => {
  test("sitemap содержит публичные страницы, темы и вопросы", async ({ request }) => {
    const response = await request.get("/sitemap.xml");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("xml");
    const xml = await response.text();
    expect(xml).toContain("<urlset");
    expect(xml).toContain("/questions/arch-auth-route-guard");
    expect(xml).toContain("/topics/react");
    expect(xml).not.toContain("/admin");
    expect(xml).not.toContain("/me");
    const locCount = (xml.match(/<loc>/g) ?? []).length;
    expect(locCount).toBeGreaterThanOrEqual(93);
  });

  test("robots закрывает приватные разделы и указывает sitemap", async ({ request }) => {
    const response = await request.get("/robots.txt");
    expect(response.status()).toBe(200);
    const body = await response.text();
    expect(body).toContain("Disallow: /admin");
    expect(body).toContain("Disallow: /me");
    expect(body).toContain("Disallow: /api/");
    expect(body).toContain("Sitemap:");
    expect(body).toContain("/sitemap.xml");
  });

  test("healthcheck отвечает статусом ok и проверяет базу", async ({ request }) => {
    const response = await request.get("/api/health");
    expect(response.status()).toBe(200);
    const json = (await response.json()) as Record<string, unknown>;
    expect(json.status).toBe("ok");
    expect(json.database).toBe("up");
    expect(json.service).toBe("interview-prep");
  });

  test("приватные и служебные страницы закрыты от индексации", async ({ request }) => {
    for (const path of ["/login", "/register", "/forbidden"]) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      const html = await response.text();
      expect(html, path).toMatch(/<meta name="robots" content="noindex/);
    }
  });

  test("каталог отдаёт canonical и Open Graph, OG-картинка генерируется", async ({ request }) => {
    const page = await request.get("/questions");
    expect(page.status()).toBe(200);
    const html = await page.text();
    expect(html).toContain('rel="canonical"');
    expect(html).toContain("/questions");
    expect(html).toContain('property="og:title"');

    const image = await request.get("/opengraph-image");
    expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toContain("image/png");
    expect((await image.body()).byteLength).toBeGreaterThan(10_000);
  });

  test("API состояния без сессии не раскрывает персональные данные", async ({ request }) => {
    const response = await request.get("/api/questions/arch-auth-route-guard/state");
    expect(response.status()).toBe(200);
    const json = (await response.json()) as Record<string, unknown>;
    expect(json.authenticated).toBe(false);
    expect(json.state).toBeNull();
    expect(json.isFavorite).toBe(false);

    const missing = await request.get("/api/questions/no-such-question-xyz/state");
    expect(missing.status()).toBe(200);
    expect(((await missing.json()) as Record<string, unknown>).authenticated).toBe(false);
  });
});
