# Собеседования — подготовка к Front-end интервью

Публичная база вопросов с ответами и личный тренажёр для подготовки к техническим собеседованиям
на Front-end (React / Next.js) позиции. Проект показывает полноценное SSR/ISR-приложение на Next.js 16:
каталог с фильтрами в URL и streaming, персональный прогресс, mock-интервью с таймером и самооценкой,
ролевая админка редактора, Auth.js, PostgreSQL + Drizzle ORM и SEO-разметку.

**Репозиторий:** [Acollit/interview](https://github.com/Acollit/interview) · **CI:** GitHub Actions, зелёный
(51 unit-тест, 23 e2e, сборка и сид на сервисном PostgreSQL).
**Планируемый адрес:** `https://interview.acollit.ru/` (Vercel + облачный PostgreSQL; см. раздел «Деплой»).

## Возможности

- **Каталог вопросов** `/questions` — поиск по тексту, фильтры по теме и уровню (junior / middle / senior),
  пагинация; состояние фильтров хранится в query-параметрах, результаты стримятся через Suspense.
- **Страница вопроса** `/questions/[slug]` — короткий и развёрнутый ответ в Markdown (GFM, таблицы,
  блоки кода с подсветкой), теги, ссылки на официальную документацию, JSON-LD `QAPage`,
  кнопки «Знаю / Повторить / Не знаю», избранное и личная заметка.
- **Темы** `/topics` и `/topics/[slug]` — 10 направлений: JavaScript, TypeScript, React, Next.js,
  HTML/CSS, браузер и сети, тесты, Git, архитектура, производительность.
- **Личный кабинет** `/me` — сводка прогресса (знаю / повторить / не знаю, покрытие базы),
  прогресс по темам, последние тренировки, быстрые ссылки; `/favorites` — избранные вопросы.
- **Mock-интервью** `/me/mock` → `/me/mock/run` — выбор темы, уровня и количества вопросов
  (есть быстрый пресет), таймер, показ ответа, самооценка каждого вопроса, итоговый процент
  и сохранение результата в историю.
- **Админка редактора** `/admin` — таблица вопросов со статусами, создание и редактирование
  вопросов и тем, публикация черновиков; изменения сразу ревалидируют публичные страницы.
- **Демо-режим** — кнопка входа в демо-аккаунт на главной и кнопка сброса его прогресса в кабинете.
- **SEO и служебные маршруты** — `metadata` и Open Graph, генерируемая OG-картинка `/opengraph-image`,
  `robots.txt` с закрытыми приватными разделами, `sitemap.xml`, canonical, `/api/health`.

## Стек

| Слой | Технологии |
|---|---|
| Framework | Next.js 16 (App Router, RSC, Server Actions, ISR/SSG, Suspense streaming) |
| UI | React 19, TypeScript (strict), Tailwind CSS 4, lucide-react |
| Данные | PostgreSQL 17, Drizzle ORM, Drizzle Kit (SQL-миграции) |
| Аутентификация | Auth.js v5 (Credentials, JWT-сессии), bcryptjs, роли `user` / `editor` / `admin` |
| Формы и валидация | React Hook Form, Zod (общие схемы на клиенте и сервере) |
| Контент | Markdown-ответы, react-markdown + remark-gfm + rehype-highlight |
| Тесты | Vitest + Testing Library + jsdom, Playwright (Chromium) |
| Инфраструктура | Docker Compose (локальный Postgres), GitHub Actions, Vercel |

## Контент

- 10 тем × 8 вопросов = **80 вопросов**: по 3 junior, 3 middle и 2 senior в каждой теме.
- Исходники контента — `src/content/topics/*.ts` (по файлу на тему), типы — `src/content/types.ts`.
  Каждый вопрос содержит slug, заголовок, короткий ответ, развёрнутый Markdown-ответ, уровень, теги
  и ссылки на официальные источники.
- `scripts/seed.ts` валидирует контент (`validateSeedTopics`: уникальность slug, полнота ответов,
  допустимые уровни и теги), создаёт/обновляет темы, вопросы, теги и демо-пользователей.
- Сид идемпотентен по slug: повторный запуск обновляет контент, не создавая дублей.

## Архитектура

### Маршруты и рендеринг

| Маршрут | Режим | Назначение |
|---|---|---|
| `/` | ISR, `revalidate = 300` | Лендинг с живыми счётчиками, темами, демо-входом |
| `/questions` | Dynamic (SSR) + Suspense | Каталог: фильтры в URL, streaming результатов |
| `/questions/[slug]` | ISR, `revalidate = 300`, `generateStaticParams` | Вопрос: статический контент + клиентская панель прогресса |
| `/topics`, `/topics/[slug]` | ISR / Dynamic | Список тем и вопросы темы |
| `/login`, `/register` | Dynamic | Формы входа и регистрации (редирект авторизованных) |
| `/me`, `/me/mock`, `/me/mock/run`, `/favorites` | Dynamic, только для авторизованных | Кабинет, тренажёр, история, избранное |
| `/admin`, `/admin/questions`, `/admin/questions/new`, `/admin/questions/[id]/edit`, `/admin/topics` | Dynamic, только `editor`/`admin` | Редактор контента |
| `/api/auth/[...nextauth]` | Route Handler | Auth.js |
| `/api/questions/[slug]/state` | Route Handler, `no-store` | Состояние прогресса/избранного/заметки для текущего пользователя |
| `/api/health` | Route Handler, `no-store` | Проверка приложения и подключения к БД (200 / 503) |
| `/sitemap.xml`, `/robots.txt`, `/opengraph-image` | Generated | SEO |

Личные данные не участвуют в ISR: страница вопроса статически/инкрементально отдаёт контент,
а `QuestionUserPanel` на клиенте запрашивает `/api/questions/[slug]/state` и монтирует интерактивные
кнопки. Гость получает гостевые действия и призыв войти; для несуществующего вопроса API возвращает 404.

### База данных

Схема — `src/db/schema.ts`, миграция — `drizzle/0000_abnormal_cloak.sql`:

- `users` — пользователи, bcrypt-хеш пароля, роль, флаг `is_demo`;
- `topics` — темы с slug, описанием, иконкой и порядком сортировки;
- `questions` — вопросы (uuid), уровень, статус `draft` / `published`, Markdown-ответ, автор, тема;
- `tags`, `question_tags` — теги и связь many-to-many;
- `progress` — оценка вопроса пользователем (`know` / `review` / `unknown`) и заметка, PK `(user_id, question_id)`;
- `favorites` — избранные вопросы, PK `(user_id, question_id)`;
- `interview_sessions`, `interview_session_items` — история тренировок и оценки по каждому вопросу.

### Аутентификация и доступ

- `src/auth.ts` — конфигурация Auth.js v5 (Credentials + JWT), экспортирует `handlers`, `auth`, `signIn`, `signOut`.
- `src/lib/access.ts` — `requireUser` (гостя уводит на `/login?next=...`), `requireEditor` (роль ниже
  редактора получает `/forbidden`), `canEdit`.
- Защита дублируется: layout/страницы проверяют сессию, и **каждый Server Action** повторно проверяет
  авторизацию, роль и валидирует вход через Zod. Ownership прогресса, избранного и тренировок
  обеспечивается привязкой к `user.id` из сессии.
- Пароли хранятся только как bcrypt-хеши; в JWT/сессии — id, имя, email, роль и `isDemo`.

### Server Actions

`src/actions/*`: `auth.ts` (вход, регистрация, демо-вход, выход), `progress.ts` (оценка, избранное,
заметка), `mock.ts` (сохранение тренировки), `admin.ts` (вопросы и темы), `demo.ts` (сброс демо-данных).
После мутаций вызываются `revalidatePath` для затронутых публичных страниц и кабинета.
Сброс демо-аккаунта возвращает статус и выполняет полную навигацию на `/me?reset=done`.

### Демо-аккаунт

| Роль | Email | Пароль |
|---|---|---|
| Демо-пользователь | `demo@interview.local` | `demo12345` |
| Администратор/редактор | `admin@interview.local` | `admin12345` |

Демо-аккаунт (`is_demo = true`) заполнен детерминированными данными: 58 записей прогресса,
10 избранных вопросов, 3 тренировки в истории. Кнопка «Сбросить демо-данные» в `/me` возвращает
аккаунт к этому состоянию; обычным пользователям действие недоступно. В продакшене обязательно
переопределите `SEED_ADMIN_PASSWORD` (сид откажется запускаться в production с дефолтным паролем).

## Локальный запуск

Требования: Node.js 24, npm, Docker (для PostgreSQL через Docker Compose).

```bash
cp .env.example .env.local        # в PowerShell: Copy-Item .env.example .env.local
docker compose up -d db           # PostgreSQL на localhost:5433
npm ci
npm run db:setup                  # миграции + сид (10 тем, 80 вопросов, демо и админ)
npm run dev                       # http://localhost:3000
```

Если PostgreSQL уже доступен, укажите свой `DATABASE_URL` в `.env.local`.
Для сборки продакшена: `npm run build`, затем `npm run start`.

### Переменные окружения

| Переменная | Назначение |
|---|---|
| `DATABASE_URL` | Строка подключения PostgreSQL; локально — `postgresql://interview:interview@localhost:5433/interview` |
| `AUTH_SECRET` | Секрет Auth.js; сгенерировать: `npx auth secret` или `openssl rand -base64 32` |
| `AUTH_URL` | Публичный URL приложения (например, `https://interview.acollit.ru`) |
| `AUTH_TRUST_HOST` | `true` при работе за доверенным прокси/Vercel |
| `NEXT_PUBLIC_SITE_URL` | Канонический URL для metadata, JSON-LD, sitemap и robots |
| `SEED_DEMO_EMAIL`, `SEED_DEMO_PASSWORD` | Учётные данные демо-аккаунта для сида |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Учётные данные администратора для сида |

## Скрипты

| Команда | Что делает |
|---|---|
| `npm run dev` | Dev-сервер Next.js |
| `npm run build` / `npm run start` | Production-сборка / запуск |
| `npm run lint` | ESLint (flat config) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Unit- и компонентные тесты (Vitest, один прогон) |
| `npm run test:e2e` | Playwright-сценарии против `http://localhost:3000` |
| `npm run db:generate` | Генерация SQL-миграции Drizzle Kit по изменениям схемы |
| `npm run db:migrate` | Применение миграций (`scripts/migrate.ts`) |
| `npm run db:seed` | Валидация контента и сид БД (`scripts/seed.ts`) |
| `npm run db:setup` | `db:migrate` + `db:seed` |

## Тесты

- **Unit/компонентные (Vitest + RTL + jsdom):** 5 файлов, 51 тест — Zod-схемы форм и payload,
  пагинация/фильтры/сортировка каталога, mock-тренировка и подсчёт результата, валидация контента,
  детерминированность демо-сида, UI-компоненты (карточка, бейджи, пагинация, пустые состояния).
- **E2E (Playwright, Chromium):** 23 сценария в `e2e/`:
  - `public.spec.ts` — лендинг, фильтры и пагинация каталога, пустая выдача, тема, страница вопроса
    (ответы, JSON-LD, гостевые действия), 404, мобильное меню;
  - `auth.spec.ts` — регистрация, неверный/верный пароль, возврат на исходный вопрос после входа,
    редирект гостя с защищённых страниц;
  - `learning.spec.ts` — демо-кабинет, сохранение оценки/избранного/заметки после перезагрузки,
    полный цикл mock-интервью (настройка → таймер → самооценка → результат → история),
    пустой набор вопросов;
  - `admin.spec.ts` — редактор видит админку, меняет тему и сохраняет вопрос;
  - `seo.spec.ts` — sitemap, robots, healthcheck, noindex приватных страниц, canonical/OG,
    отсутствие персональных данных в API состояния без сессии.

Перед E2E нужны запущенный PostgreSQL, применённые миграции/сид и production-сборка:

```bash
npm run build
npm run start          # в отдельном терминале; либо Playwright поднимет сервер сам
npm run test:e2e
```

E2E меняют локальную БД (создают тестового пользователя, правят тему/вопрос, сбрасывают демо-аккаунт),
поэтому запускайте их только на локальной базе.

## CI и деплой

- **GitHub Actions** (`.github/workflows/ci.yml`): на push/PR — `lint` → `typecheck` → unit-тесты →
  миграции и сид → `build` → Playwright (с сервисным контейнером `postgres:17-alpine`).
- **Vercel + облачный PostgreSQL:** импортировать репозиторий в Vercel, задать `DATABASE_URL`,
  `AUTH_SECRET`, `AUTH_URL=https://interview.acollit.ru`, `AUTH_TRUST_HOST=true`,
  `NEXT_PUBLIC_SITE_URL=https://interview.acollit.ru`, а также `SEED_*` для первичного сида.
  Миграции и сид выполнить на облачной БД: `npm run db:setup` с production-`DATABASE_URL`.
- **DNS:** в панели reg.ru добавить CNAME `interview` на значение, выданное Vercel; SSL выпускается
  автоматически. После деплоя проверить `/api/health`, `/sitemap.xml`, `/robots.txt` и демо-сценарий.

## Решения и компромиссы

- **ISR для страницы вопроса + клиентская панель прогресса.** Контент вопроса одинаков для всех и
  хорошо индексируется, а персональные данные подгружаются отдельным `no-store`-запросом. Это сохраняет
  статическую производительность и корректность персонализации без отказа от кэша.
- **Фильтры каталога в URL + streaming.** SSR-страница сразу отдаёт оболочку и фильтры, а список
  вопросов приходит из Suspense-потока; ссылками с фильтрами можно делиться, кнопка «Назад» работает.
- **Auth.js v5 Credentials + JWT.** В проекте нет OAuth-провайдеров, поэтому достаточно email/пароля
  и stateless-сессии в JWT; роль и `isDemo` прокинуты в токен и сессию.
- **Server Actions с повторной проверкой прав.** Каждое действие валидирует вход и сессию заново,
  не доверяя UI; после мутаций точечно ревалидируются пути.
- **Единые Zod-схемы.** Формы RHF на клиенте и Server Actions используют одни схемы из
  `src/lib/validation.ts`, поэтому ошибки и ограничения не расходятся.
- **Детерминированный демо-сид.** Демо-данные строятся по формулам от slug/порядка вопросов
  (без случайности и текущего времени), поэтому демо и тесты воспроизводимы.
- **Компромисс по контенту.** 80 вопросов — стартовый набор; качество и источники важнее объёма,
  база расширяется через админку и `src/content`.
- **Сброс демо-аккаунта полной навигацией.** После Server Action выполняется `window.location.assign`
  на `/me?reset=done`: так баннер и счётчики гарантированно приходят с сервера без гонок клиентского
  router cache (редирект из action на тот же путь с другим query периодически зависал).

## Что бы улучшил

- Добавить OAuth (GitHub/Yandex) и восстановление пароля, а также rate limiting на вход и регистрацию.
- Расширить базу до 120+ вопросов, добавить тематические подборки и интервальное повторение
  (spaced repetition) на основе оценок «повторить».
- Добавить заметки/прогресс в mock-режиме в реальном времени, экспорт истории тренировок и графики
  динамики по неделям.
- Покрыть админку и mock-тренажёр компонентными тестами с MSW-моками и добавить e2e на восстановление
  после ошибок БД (сейчас `/api/health` и error-boundaries покрыты только частично).
- Настроить preview-деплои Vercel с отдельной веткой БД и автоматические Lighthouse-проверки в CI.
- Добавить i18n (английская версия) и тёмную тему с учётом `prefers-color-scheme`.
