const TRANSLIT: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "e",
  ж: "zh",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "h",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "sch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
};

/**
 * Приводит тег к URL-безопасному slug: нижний регистр, транслитерация кириллицы,
 * всё кроме латинских букв и цифр заменяется дефисом.
 */
export function normalizeTagSlug(raw: string): string {
  const lower = raw.trim().toLowerCase();
  let latin = "";
  for (const char of lower) {
    latin += TRANSLIT[char] ?? char;
  }
  return latin
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
}

export function normalizeTags(rawTags: string[]): string[] {
  const result: string[] = [];
  for (const raw of rawTags) {
    const slug = normalizeTagSlug(raw);
    if (slug && !result.includes(slug)) result.push(slug);
  }
  return result;
}
