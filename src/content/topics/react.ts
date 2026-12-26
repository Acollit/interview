import type { SeedTopic } from "../types";

export const reactTopic: SeedTopic = {
  slug: "react",
  title: "React",
  description: "Хуки, состояние, ререндеры, согласование и возможности React 19 — от базовых правил до оптимизации и конкурентных паттернов.",
  icon: "Atom",
  sortOrder: 3,
  questions: [
    {
      slug: "react-rules-of-hooks",
      title: "Какие правила хуков действуют в React и почему их нельзя нарушать",
      shortAnswer: "Хуки можно вызывать только на верхнем уровне компонента или кастомного хука и только безусловно — не в циклах, условиях и вложенных функциях. React сопоставляет состояния хуков по порядку вызовов, поэтому нарушение правил ломает соответствие и приводит к ошибкам.",
      answerMarkdown:
        "React хранит состояние хуков не по именам, а по порядку вызовов внутри компонента: у каждого хука своя ячейка в списке, привязанном к экземпляру компонента. Если пропустить вызов на одном рендере, следующий хук прочитает чужую ячейку — отсюда ошибка «Rendered fewer hooks than expected».\n\nПравила:\n- вызывать хуки только на верхнем уровне тела компонента или кастомного хука;\n- не вызывать в условиях, циклах и после раннего `return`;\n- не вызывать в обычных функциях и обработчиках событий;\n- включить `eslint-plugin-react-hooks` — он ловит нарушения и неверные зависимости.\n\n```tsx\nfunction Profile({ user }: { user: User }) {\n  // ✅ всегда одинаковый порядок вызовов\n  const [open, setOpen] = useState(false)\n  const theme = useContext(ThemeContext)\n\n  // ❌ так нельзя: хук внутри условия\n  // if (user.isAdmin) { const [x] = useState(0) }\n\n  return <button onClick={() => setOpen(!open)}>{user.name}</button>\n}\n```\n\nИсключение — хук `use` для чтения промисов и контекста: его можно вызывать условно, но не в `try/catch`. Правила проверяются линтером, а не рантаймом.\n\n[Правила хуков](https://react.dev/reference/rules/rules-of-hooks) · [useState](https://react.dev/reference/react/useState)",
      level: "junior",
      tags: ["hooks","rules","rules-of-hooks"],
    },
    {
      slug: "react-useeffect-dependencies",
      title: "Как работают зависимости useEffect и какие ошибки приводят к бесконечному циклу",
      shortAnswer: "React сравнивает элементы массива зависимостей с предыдущими через Object.is и запускает эффект после рендера, если хотя бы один изменился. Пустой массив означает запуск только после монтирования, а отсутствие массива — после каждого рендера.",
      answerMarkdown:
        "Эффект синхронизирует компонент с внешней системой: подпиской, таймером, сетью. После рендера React сравнивает зависимости с предыдущими через `Object.is` и, если что-то изменилось, запускает эффект; перед следующим запуском и при размонтировании вызывается cleanup.\n\n```tsx\nuseEffect(() => {\n  let cancelled = false\n  fetchUser(userId).then((data) => {\n    if (!cancelled) setUser(data)\n  })\n  return () => {\n    cancelled = true\n  }\n}, [userId])\n```\n\nЧастые ошибки:\n- пустой массив `[]` при чтении пропсов или состояния — эффект «застывает» со старыми значениями (stale closure);\n- объект, массив или функция в зависимостях, создаваемые при каждом рендере, — эффект перезапускается бесконечно;\n- `setUser` внутри эффекта, который зависит от `user`, — классический цикл;\n- подавление `eslint-disable exhaustive-deps` вместо исправления логики.\n\nЕсли эффект нужен только как реакция на действие пользователя, перенесите логику в обработчик события. В StrictMode режима разработки эффекты монтируются дважды, чтобы проверить корректность cleanup, — это не баг.\n\n[useEffect](https://react.dev/reference/react/useEffect) · [Жизненный цикл эффектов](https://react.dev/learn/lifecycle-of-reactive-effects)",
      level: "junior",
      tags: ["hooks","useEffect","dependencies"],
    },
    {
      slug: "react-controlled-forms",
      title: "Чем контролируемые формы отличаются от неконтролируемых и как их реализовать",
      shortAnswer: "В контролируемой форме значение поля хранится в состоянии React и передаётся в value или checked, а каждое изменение идёт через onChange. Неконтролируемая форма хранит значение в самом DOM, и React читает его через ref или FormData при отправке.",
      answerMarkdown:
        "Контролируемый `input` — источник правды в состоянии React: значение приходит из `value`, а ввод без обновления состояния просто не отобразится. Это удобно для валидации, зависимых полей и мгновенной реакции UI.\n\n```tsx\nimport { useState, type ChangeEvent } from 'react'\n\nfunction LoginForm() {\n  const [form, setForm] = useState({ email: '', remember: false })\n\n  function handleChange(e: ChangeEvent<HTMLInputElement>) {\n    const { name, value, type, checked } = e.target\n    setForm((prev) => ({\n      ...prev,\n      [name]: type === 'checkbox' ? checked : value,\n    }))\n  }\n\n  return (\n    <form onSubmit={(e) => { e.preventDefault(); submit(form) }}>\n      <input name=\"email\" value={form.email} onChange={handleChange} />\n      <input name=\"remember\" type=\"checkbox\" checked={form.remember} onChange={handleChange} />\n      <button type=\"submit\">Войти</button>\n    </form>\n  )\n}\n```\n\nОсобенности: у `<textarea>` значение задаётся через `value`, у `<select>` — через `value` на самом селекте, у чекбокса — через `checked`. Один объект состояния и атрибут `name` упрощают форму с десятками полей.\n\nНеконтролируемые поля читают через `useRef` или `new FormData(form)`. В React 19 `<form action={fn}>` автоматически сбрасывает неконтролируемую форму после успешного действия; контролируемые поля так не сбрасываются.\n\n[React DOM: form](https://react.dev/reference/react-dom/components/form) · [useState](https://react.dev/reference/react/useState)",
      level: "junior",
      tags: ["forms","controlled-components","state"],
    },
    {
      slug: "react-state-updates-and-rerenders",
      title: "Как обновление состояния приводит к ререндеру, что такое batching и зачем нужен функциональный апдейтер",
      shortAnswer: "Вызов setState планирует повторный рендер компонента; React объединяет несколько обновлений в один рендер (automatic batching), в том числе внутри промисов и таймеров. Если новое значение зависит от предыдущего, нужен функциональный апдейтер setState(prev => next), иначе можно потерять обновления из-за устаревшего замыкания.",
      answerMarkdown:
        "`useState` возвращает снимок состояния для конкретного рендера. Когда вы вызываете сеттер, React планирует обновление и после завершения текущего обработчика перерисовывает компонент и его детей, если они не защищены `memo`. Несколько вызовов в одном обработчике объединяются в один рендер — это automatic batching.\n\n```tsx\nfunction Counter() {\n  const [count, setCount] = useState(0)\n\n  function handleClick() {\n    setCount((c) => c + 1) // 0 → 1\n    setCount((c) => c + 1) // 1 → 2\n    // setCount(count + 1); setCount(count + 1) дало бы 1\n  }\n\n  return <button onClick={handleClick}>{count}</button>\n}\n```\n\nФункциональный апдейтер получает актуальное предыдущее значение из очереди обновлений, поэтому два вызова выше дают `+2`, а не `+1`. Апдейтеры должны быть чистыми: в StrictMode React может вызывать их дважды, чтобы выявить побочные эффекты.\n\nБатчинг сокращает число ререндеров, но не отменяет их. Не мутируйте объекты состояния на месте: создавайте новые (`setUser({ ...user, name })`), иначе сравнение через `Object.is` не увидит изменений и компонент не обновится.\n\n[Состояние как снимок](https://react.dev/learn/state-as-a-snapshot) · [Очереди обновлений состояния](https://react.dev/learn/queueing-a-series-of-state-updates)",
      level: "middle",
      tags: ["state","batching","rerender"],
    },
    {
      slug: "react-usememo-usecallback",
      title: "Когда useMemo и useCallback действительно полезны, а когда только вредят",
      shortAnswer: "useMemo кэширует результат вычисления, useCallback — стабильную ссылку на функцию. Они помогают при дорогих вычислениях, в зависимостях эффектов и при передаче колбэков в компоненты, обёрнутые в memo; в остальных случаях добавляют накладные расходы и усложняют код.",
      answerMarkdown:
        "`useMemo` и `useCallback` — оптимизация, а не способ сделать код «правильным». Они сохраняют значение между рендерами, пока не изменились зависимости.\n\n```tsx\nconst Row = memo(function Row({ item, onSelect }: RowProps) {\n  return <li onClick={() => onSelect(item.id)}>{item.name}</li>\n})\n\nfunction List({ items, onSelect }: ListProps) {\n  const sorted = useMemo(\n    () => [...items].sort((a, b) => a.name.localeCompare(b.name)),\n    [items],\n  )\n  return (\n    <ul>\n      {sorted.map((item) => (\n        <Row key={item.id} item={item} onSelect={onSelect} />\n      ))}\n    </ul>\n  )\n}\n```\n\nЗдесь `useMemo` оправдан, если сортировка действительно дорогая или `sorted` участвует в зависимостях другого хука. `memo` бесполезен, когда родитель при каждом рендере передаёт новую функцию или объект: тогда нужны `useCallback`/`useMemo` либо перенос состояния вниз.\n\nКогда оптимизация не нужна: простые вычисления, примитивы, изначально быстрые рендеры. Сравнение зависимостей и хранение кэша тоже стоят времени, а зависимость от часто меняющихся значений обнуляет пользу.\n\nСначала измерьте проблему в React DevTools Profiler, потом оптимизируйте. React Compiler может автоматизировать часть мемоизации, но понимание хуков всё равно спрашивают.\n\n[useMemo](https://react.dev/reference/react/useMemo) · [useCallback](https://react.dev/reference/react/useCallback)",
      level: "middle",
      tags: ["performance","useMemo","useCallback","memo"],
    },
    {
      slug: "react-context-rerenders",
      title: "Почему контекст вызывает лишние ререндеры и как их уменьшить",
      shortAnswer: "При изменении значения контекста перерисовываются все потребители, даже если выбранная ими часть данных не изменилась. Цену уменьшают так: передают стабильные ссылки, разделяют контексты по частоте изменений и не кладут в один контекст всё состояние приложения.",
      answerMarkdown:
        "Контекст — механизм передачи данных через дерево, а не инструмент управления состоянием. Когда провайдер получает новое значение, React перерисовывает все компоненты, вызвавшие `useContext` для этого контекста. Если компонент читает `{ user, theme }`, а меняется только `theme`, потребитель `user` всё равно обновится.\n\n```tsx\nconst ThemeContext = createContext<Theme>('light')\nconst UserContext = createContext<User | null>(null)\n\nfunction Providers({ user, theme, children }: Props) {\n  return (\n    <UserContext value={user}>\n      <ThemeContext value={theme}>{children}</ThemeContext>\n    </UserContext>\n  )\n}\n```\n\nПрактики:\n- разделяйте контексты: редкие данные (`user`) отдельно от часто меняющихся (`theme`, `cart`);\n- стабилизируйте значение: `useMemo` для объекта или передавайте примитивы;\n- не кладите в контекст весь `useState`-объект, если потребителю нужен только сеттер;\n- данные для одного поддерева передавайте пропсами или держите во внешнем store;\n- помните, что `memo` не спасает компонент, который сам вызывает `useContext`.\n\nВ React 19 провайдер можно писать как `<ThemeContext value={theme}>`, без `.Provider`. Сам по себе контекст не вызывает ререндер — только новое значение у провайдера.\n\n[useContext](https://react.dev/reference/react/useContext) · [Передача данных глубоко в дерево](https://react.dev/learn/passing-data-deeply-with-context)",
      level: "middle",
      tags: ["context","useContext","rerender","performance"],
    },
    {
      slug: "react-reconciliation",
      title: "Как устроен reconciliation в React и какую роль играют ключи и типы элементов",
      shortAnswer: "При обновлении React сравнивает новое дерево элементов с предыдущим: при другом типе элемента поддерево размонтируется, при том же — переиспользуются DOM-узлы и экземпляры компонентов. В списках ключи задают соответствие детей между рендерами, и нестабильные ключи ломают это соответствие.",
      answerMarkdown:
        "После изменения состояния или пропсов React рендерит новое дерево элементов и во время рендера сопоставляет его с предыдущим — это согласование (reconciliation), а в фазе commit применяет изменения к DOM. Сопоставление опирается на эвристики, чтобы работать за O(n):\n\n- элемент другого типа (`<div>` → `<span>`, `Button` → `Link`) — старое поддерево размонтируется, новое монтируется с нуля;\n- тот же тип DOM-элемента — React обновляет только изменившиеся атрибуты и переиспользует узел;\n- тот же тип компонента — сохраняются экземпляр, состояние и ref, компонент просто перерисовывается;\n- дети-списки сопоставляются по `key`. Ключ должен быть стабильным и уникальным среди соседей, а не индексом.\n\n```tsx\nfunction TodoList({ todos, onToggle }: Props) {\n  return (\n    <ul>\n      {todos.map((todo) => (\n        <TodoItem key={todo.id} todo={todo} onToggle={onToggle} />\n      ))}\n    </ul>\n  )\n}\n```\n\nЕсли использовать индекс при вставке в начало, React свяжет состояние и DOM-узлы по позиции: текст обновится, а локальное состояние и фокус «переедут» на другую задачу. `key` не передаётся в пропсы — для доступа к значению передайте отдельный проп. Для фрагментов используйте `<Fragment key={...}>`.\n\n[Сохранение и сброс состояния](https://react.dev/learn/preserving-and-resetting-state) · [Рендеринг списков](https://react.dev/learn/rendering-lists)",
      level: "senior",
      tags: ["reconciliation","fiber","keys"],
    },
    {
      slug: "react-19-actions",
      title: "Что такое Actions в React 19 и как useActionState и useOptimistic меняют работу с формами",
      shortAnswer: "Action — это функция, которую можно передать в атрибут action у form; React сам сбрасывает неконтролируемую форму после успеха и поддерживает прогрессивное улучшение. useActionState хранит результат действия и pending-состояние, а useOptimistic показывает оптимистичное состояние до ответа сервера.",
      answerMarkdown:
        "Actions появились в React 19 как способ привязать асинхронную мутацию к форме или transition. Действие получает `FormData` (либо предыдущее состояние и `FormData` для `useActionState`), а React берёт на себя сброс неконтролируемой формы и pending-состояние.\n\n```tsx\n// app/actions.ts\n'use server'\nexport async function rename(prev: string, formData: FormData) {\n  const name = String(formData.get('name') ?? '')\n  if (!name) return 'Имя не может быть пустым'\n  await db.user.rename(name)\n  return `Сохранено: ${name}`\n}\n\n// app/rename-form.tsx\n'use client'\nimport { useActionState } from 'react'\nimport { rename } from './actions'\n\nexport function RenameForm() {\n  const [message, formAction, isPending] = useActionState(rename, '')\n  return (\n    <form action={formAction}>\n      <input name=\"name\" disabled={isPending} />\n      <button disabled={isPending}>Сохранить</button>\n      <p>{message}</p>\n    </form>\n  )\n}\n```\n\n`useOptimistic(actual, reducer)` возвращает оптимистичное значение и функцию добавления; вызывать её нужно внутри action или `startTransition`. Если запрос упадёт, React откатит оптимистичное значение к фактическому. Server Components в React 19 рендерятся только на сервере и не попадают в клиентский бандл, а директивы `'use server'` и `'use client'` задают границу. Для индикатора в дочернем компоненте формы есть `useFormStatus` из `react-dom`.\n\n[useActionState](https://react.dev/reference/react/useActionState) · [useOptimistic](https://react.dev/reference/react/useOptimistic)",
      level: "senior",
      tags: ["react-19","actions","useActionState","useOptimistic","server-components"],
    },
  ],
};
