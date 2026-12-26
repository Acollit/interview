const dateFormatter = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric" });
const shortDateFormatter = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" });
const dateTimeFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDateRu(date: Date | string): string {
  return dateFormatter.format(new Date(date));
}

export function formatShortDateRu(date: Date | string): string {
  return shortDateFormatter.format(new Date(date));
}

export function formatDateTimeRu(date: Date | string): string {
  return dateTimeFormatter.format(new Date(date));
}

/** Русская форма множественного числа: pluralRu(5, ["вопрос", "вопроса", "вопросов"]). */
export function pluralRu(count: number, forms: [string, string, string]): string {
  const abs = Math.abs(count) % 100;
  const lastDigit = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (lastDigit > 1 && lastDigit < 5) return forms[1];
  if (lastDigit === 1) return forms[0];
  return forms[2];
}
