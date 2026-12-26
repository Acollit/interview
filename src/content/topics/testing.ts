import type { SeedTopic } from "../types";

export const testingTopic: SeedTopic = {
  slug: "testing",
  title: "Тестирование",
  description:
    "Пирамида тестов, unit и интеграционные проверки, React Testing Library, Vitest, MSW, Playwright и осмысленное использование покрытия.",
  icon: "FlaskConical",
  sortOrder: 8,
  questions: [
    {
      slug: "test-pyramid",
      title: "Что такое пирамида тестирования и зачем она нужна",
      shortAnswer:
        "Пирамида тестирования — модель, в которой много быстрых unit-тестов, меньше интеграционных и совсем немного сквозных e2e-тестов. Она помогает ловить основную массу ошибок быстро и дешёво, оставляя e2e проверку ключевых сценариев.",
      answerMarkdown: `Пирамида тестирования — эвристика, которая предлагает основной объём проверок делать быстрыми unit-тестами, меньшую часть — интеграционными и совсем небольшую — сквозными e2e. Чем выше уровень, тем дороже тест, медленнее обратная связь и выше риск нестабильности.

\`\`\`bash
npm run test:unit          # Vitest: функции, хуки, редаксы — миллисекунды
npm run test:integration   # компонент + роутер + MSW
npx playwright test        # несколько критичных пользовательских сценариев
\`\`\`

Смысл не в точных процентах, а в балансе: unit-тесты быстро локализуют ошибку, интеграционные ловят проблемы склейки модулей, e2e подтверждают, что ключевые пути работают в реальном браузере.

Пирамиду часто дополняют статическим анализом (TypeScript, ESLint) и небольшим числом контрактных тестов. Для UI-библиотек иногда используют «трофей тестирования», где больше интеграционных тестов, чем unit: это нормально, если компоненты — основная единица поставки. Не превращайте пирамиду в самоцель: важнее, чтобы каждый уровень отвечал на свой вопрос и не дублировал другие.

Ссылки: [Playwright: Best Practices](https://playwright.dev/docs/best-practices), [Testing Library: Guiding Principles](https://testing-library.com/docs/guiding-principles).`,
      level: "junior",
      tags: ["testing", "пирамида", "стратегия"],
    },
    {
      slug: "test-unit-vs-integration-vs-e2e",
      title: "Чем unit-тесты отличаются от интеграционных и e2e",
      shortAnswer:
        "Unit-тест проверяет одну функцию или модуль изолированно, интеграционный — взаимодействие нескольких частей (компонент с API, стором или роутером), e2e — сценарий целиком в реальном браузере. Чем выше уровень, тем выше уверенность в системе и тем медленнее и хрупче тесты.",
      answerMarkdown: `Уровни различаются тем, что именно изолировано и насколько реально окружение.

- **Unit**: одна функция, хук или класс без сети и браузера; зависимости подменены. Быстро, но не доказывает, что модули работают вместе.
- **Интеграционный**: несколько частей вместе — компонент с роутером, стором и API (например, через MSW), либо сервис с реальной тестовой БД.
- **E2E**: сценарий целиком в настоящем браузере против развёрнутого приложения: вход, оформление заказа, оплата.

\`\`\`ts
// unit
expect(formatPrice(1299)).toBe("1 299 ₽")

// integration: компонент + перехваченный сетевой запрос
render(<ProfilePage />)
expect(await screen.findByRole("heading", { name: "Анна" })).toBeInTheDocument()
\`\`\`

E2E даёт максимальную уверенность, но стоит дороже всего и чаще падает из-за окружения. Поэтому выбирайте минимальный уровень, который ловит нужный класс ошибок: логику — unit-тестом, склейку — интеграционным, а e2e оставьте для критичных путей. Проверяйте тест на реальном баге: если он не падает при поломке, уровень выбран неверно.

Ссылки: [Playwright: Best Practices](https://playwright.dev/docs/best-practices), [Vitest: Guide](https://vitest.dev/guide/).`,
      level: "junior",
      tags: ["testing", "unit", "integration", "e2e"],
    },
    {
      slug: "test-rtl-queries",
      title: "Как правильно искать элементы в React Testing Library",
      shortAnswer:
        "RTL советует искать элементы так, как это делает пользователь: по роли и доступному имени через getByRole, затем по label и тексту. getByRole также проверяет доступность, а обращение к test id — крайний случай для элементов без семантики.",
      answerMarkdown: `React Testing Library предлагает искать элементы так, как их находит пользователь или скринридер. Основной инструмент — \`getByRole\` с доступным именем: он проверяет семантику и доступность, а не детали реализации.

\`\`\`tsx
render(<LoginForm />)

const email = screen.getByLabelText("Email")
const submit = screen.getByRole("button", { name: "Войти" })

await userEvent.type(email, "anna@example.com")
await userEvent.click(submit)
\`\`\`

Правила выбора:

- \`getByRole\` — кнопки, ссылки, заголовки, поля с явной ролью; имя берётся из текста, \`aria-label\`, \`aria-labelledby\` или связанного \`label\`.
- \`getByLabelText\` — поля формы; \`getByPlaceholderText\` — запасной вариант, плейсхолдер не заменяет label.
- \`getByText\` — статический текст, но не для кликабельных элементов.
- \`getByTestId\` — крайний случай, когда семантика недоступна.

\`getBy*\` бросает ошибку, если элемент не найден или найден не один; \`queryBy*\` возвращает \`null\` и подходит для проверки отсутствия; \`findBy*\` ждёт появления элемента. Если кнопка-иконка не имеет доступного имени, это прежде всего баг доступности, а не повод добавить test id.

Ссылки: [About Queries](https://testing-library.com/docs/queries/about/), [ByRole](https://testing-library.com/docs/queries/byrole).`,
      level: "junior",
      tags: ["testing", "rtl", "getByRole", "доступность"],
    },
    {
      slug: "test-async-findby-waitfor",
      title: "Как тестировать асинхронные изменения интерфейса в RTL",
      shortAnswer:
        "Для асинхронного появления элементов используйте findBy* (getBy + waitFor), для проверок после асинхронных событий — waitFor. findBy* повторяет запрос до таймаута или успеха, поэтому тест не зависит от случайных задержек.",
      answerMarkdown: `Асинхронные тесты в RTL строятся на ожидании, а не на фиксированных паузах. \`findByRole\` и другие \`findBy*\` — это \`getBy*\`, обёрнутый в \`waitFor\`: они повторяют запрос, пока элемент не появится или не истечёт таймаут.

\`\`\`tsx
test("показывает профиль после загрузки", async () => {
  render(<Profile />)

  expect(screen.getByText("Загрузка…")).toBeInTheDocument()
  expect(await screen.findByRole("heading", { name: "Анна" })).toBeInTheDocument()
  expect(screen.queryByText("Загрузка…")).not.toBeInTheDocument()
})
\`\`\`

\`waitFor\` нужен, когда асинхронно меняется не DOM-запрос, а утверждение:

\`\`\`ts
await waitFor(() => expect(onLoaded).toHaveBeenCalledTimes(1))
\`\`\`

Несколько советов: не пишите \`await new Promise((r) => setTimeout(r, 500))\` — тест станет медленным и нестабильным; не кладите в \`waitFor\` несколько побочных действий; для \`userEvent\` используйте \`userEvent.setup()\`. Таймаут по умолчанию — 1000 мс, его можно увеличить третьим аргументом \`findBy*\` или опцией \`waitFor\`. Если появляется предупреждение про \`act\`, ищите состояние, обновляемое вне React-события, а не глушите ошибку.

Ссылка: [Async Methods](https://testing-library.com/docs/dom-testing-library/api-async/).`,
      level: "middle",
      tags: ["testing", "rtl", "async", "waitFor"],
    },
    {
      slug: "test-mocks-msw",
      title: "Как мокировать сетевые запросы и зачем нужен MSW",
      shortAnswer:
        "Сетевые запросы в тестах лучше перехватывать на уровне сети через MSW, а не подменять модуль API: тогда компонент выполняет реальные fetch или axios и получает честные ответы, ошибки и задержки. Модульные моки (vi.mock) оставляйте для изоляции юнитов.",
      answerMarkdown: `В тестах компонентов сеть удобнее перехватывать на уровне \`fetch\`/XHR, чем подменять модуль API через \`vi.mock\`. MSW подставляет обработчики на HTTP-уровне: код приложения выполняет настоящие запросы, а тест управляет ответами, статусами и задержками.

\`\`\`ts
import { http, HttpResponse } from "msw"
import { setupServer } from "msw/node"

const server = setupServer(
  http.get("/api/user", () => HttpResponse.json({ name: "Анна" })),
)

beforeAll(() => server.listen({ onUnhandledRequest: "error" }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

test("показывает ошибку сервера", async () => {
  server.use(
    http.get("/api/user", () => HttpResponse.json({}, { status: 500 })),
  )
  render(<Profile />)
  expect(await screen.findByRole("alert")).toHaveTextContent("Не удалось загрузить")
})
\`\`\`

\`onUnhandledRequest: "error"\` не даёт тесту незаметно сходить в реальную сеть. Обработчики по умолчанию кладите в общий модуль, а в отдельных тестах переопределяйте их через \`server.use\`. Для Storybook и разработки тот же набор обработчиков работает в браузере через \`setupWorker\`.

Модульные моки (\`vi.mock\`) оставляйте для юнитов и редко используемых модулей; сетевой слой лучше проверять через MSW.

Ссылки: [Vitest: Mocking](https://vitest.dev/guide/mocking), [MDN: Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch).`,
      level: "middle",
      tags: ["testing", "msw", "моки", "fetch"],
    },
    {
      slug: "test-snapshots",
      title: "Почему snapshot-тесты переоценивают и когда они действительно полезны",
      shortAnswer:
        "Snapshot-тест сравнивает вывод с сохранённым эталоном и падает при любом изменении, даже безобидном. Он удобен для небольших стабильных данных, но для разметки компонентов часто превращается в формальность, когда разработчик бездумно обновляет снимок.",
      answerMarkdown: `Snapshot-тест сохраняет сериализованный вывод и при следующем запуске сравнивает его с эталоном. Любое изменение — даже пробел или переименованный класс — роняет тест, пока снимок не обновят через \`vitest -u\`.

\`\`\`ts
test("сериализует конфиг сборки", () => {
  expect(buildConfig({ mode: "production" })).toMatchSnapshot()
})
\`\`\`

Проблемы начинаются, когда так тестируют целые деревья компонентов. Снимок на сотни строк никто не читает при ревью, а привычка «упало — обновил» делает тест бесполезным: он фиксирует текущее поведение, а не требуемое. Для разметки это к тому же хрупко: смена обёртки или класса ломает тест без изменения пользовательского поведения.

Когда снимки уместны: небольшие стабильные структуры (сообщения об ошибках, сериализованные конфиги, ответы API-мапперов). Предпочитайте inline-снимки и явные утверждения по роли, тексту и доступному имени. Перед обновлением снимка просматривайте diff: если изменения неожиданны, вероятно, вы нашли баг.

Ссылки: [Vitest: Snapshot Testing](https://vitest.dev/guide/snapshot), [Testing Library: ByRole](https://testing-library.com/docs/queries/byrole).`,
      level: "middle",
      tags: ["testing", "snapshots", "vitest", "ревью"],
    },
    {
      slug: "test-playwright-e2e-stability",
      title: "Как сделать e2e-тесты на Playwright стабильными и быстрыми",
      shortAnswer:
        "Стабильный e2e-тест опирается на автоожидания Playwright, поиск по ролям и доступным именам, изолированные данные и независимые тесты. Откажитесь от sleep и хрупких CSS-селекторов, управляйте состоянием через API или фикстуры и запускайте тесты параллельно в CI.",
      answerMarkdown: `Стабильность e2e складывается из автоожиданий, устойчивых локаторов и независимости тестов.

- **Локаторы**: \`getByRole\`, \`getByLabel\`, \`getByText\` вместо CSS-классов и XPath. Playwright сам ждёт, пока элемент появится, станет видимым и получит событие.
- **Утверждения**: используйте web-first \`await expect(locator).toBeVisible()\` — они повторяются до таймаута. Никаких \`waitForTimeout\`.
- **Данные**: каждый тест создаёт своё состояние через API или фабрики и не зависит от порядка запуска.

\`\`\`ts
test("пользователь входит и открывает заказы", async ({ page, request }) => {
  const user = await createUser(request)
  await page.goto("/login")
  await page.getByLabel("Email").fill(user.email)
  await page.getByLabel("Пароль").fill(user.password)
  await page.getByRole("button", { name: "Войти" }).click()
  await expect(page.getByRole("heading", { name: "Заказы" })).toBeVisible()
})
\`\`\`

Авторизацию выносите в \`storageState\`, общие шаги — в фикстуры и \`test.step\`, а падения разбирайте по trace. Повторы в CI включайте ограниченно: они маскируют нестабильность, поэтому каждый flaky-тест должен быть заведён в работу. Запускайте файлы параллельно (\`workers\`, \`shards\`), чтобы сократить время прогона.

Ссылки: [Playwright: Best Practices](https://playwright.dev/docs/best-practices), [Playwright: Retries](https://playwright.dev/docs/test-retries).`,
      level: "senior",
      tags: ["testing", "playwright", "e2e", "flaky"],
    },
    {
      slug: "test-tdd-and-coverage",
      title: "Почему покрытие кода не равно качеству и как использовать TDD",
      shortAnswer:
        "Покрытие показывает, какой код исполнялся тестами, но не проверяет, что тесты содержательны: можно покрыть 100% строк без единого assert. TDD — сначала падающий тест на требование, затем минимальная реализация и рефакторинг — полезнее как инструмент проектирования, чем как гонка за процентом.",
      answerMarkdown: `Покрытие показывает, какие строки и ветки исполнялись тестами, но не то, проверяли ли тесты результат. Можно получить 100% покрытия тестами без единого \`expect\` — метрика скажет «всё покрыто», а баги останутся.

\`\`\`ts
// red: тест на поведение, которого ещё нет
test("даёт скидку 10% при заказе от 5000 ₽", () => {
  expect(calcDiscount(5000)).toBe(500)
})
// green: минимальная реализация
// refactor: улучшаем код, тест остаётся зелёным
\`\`\`

TDD — цикл «красный → зелёный → рефакторинг» — полезен не столько тестам, сколько проектированию: код рождается с удобным API и покрытием. В legacy-коде начинайте с characterization-тестов на текущее поведение, затем меняйте его.

Порог покрытия в CI разумен как защита от регресса, но не как цель для гонки. Смотрите на непокрытые ветки и мутационное тестирование: оно проверяет, падают ли тесты при внесении искусственных ошибок. И не гонитесь за покрытием геттеров и конфигов — тестируйте поведение, а не реализацию.

Ссылки: [Vitest: Coverage](https://vitest.dev/guide/coverage), [Testing Library: Guiding Principles](https://testing-library.com/docs/guiding-principles).`,
      level: "senior",
      tags: ["testing", "tdd", "coverage", "качество"],
    },
  ],
};
