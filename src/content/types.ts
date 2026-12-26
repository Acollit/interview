export type SeedLevel = 'junior' | 'middle' | 'senior'

export interface SeedQuestion {
  /** Уникальный slug в kebab-case, например react-useeffect-dependencies. */
  slug: string
  title: string
  /** Короткий ответ на 1–3 предложения для карточки и режима тренировки. */
  shortAnswer: string
  /** Развёрнутый ответ в Markdown: пояснение, пример кода, подводные камни, ссылки. */
  answerMarkdown: string
  level: SeedLevel
  tags: string[]
}

export interface SeedTopic {
  slug: string
  title: string
  description: string
  /** Имя иконки lucide-react, например Code2. */
  icon: string
  sortOrder: number
  questions: SeedQuestion[]
}
