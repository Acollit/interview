import type { SeedTopic } from "../types";

export const typescriptTopic: SeedTopic = {
  slug: "typescript",
  title: "TypeScript",
  description:
    "Статическая типизация поверх JavaScript: дженерики, сужение типов, утилитарные типы и моделирование предметной области. Вопросы, которые проверяют реальное понимание системы типов, а не заучивание синтаксиса.",
  icon: "FileCode2",
  sortOrder: 2,
  questions: [
    {
      slug: "ts-type-vs-interface",
      title: "В чём разница между type и interface?",
      shortAnswer:
        "Оба задают тип объекта, но interface открыт для declaration merging и лучше подходит для публичных контрактов, а type умеет именовать объединения, кортежи, примитивы и условные типы. В большинстве случаев выбор — вопрос стиля.",
      answerMarkdown: `\`interface\` описывает объект (и функции) и поддерживает declaration merging: несколько объявлений с одним именем объединяются. Это удобно для расширения типов библиотек и глобальных объектов. \`type\` — псевдоним для любого типа: объединения, пересечения, кортежа, примитива, условного или mapped-типа.

\`\`\`ts
interface User {
  id: number;
  name: string;
}

type Status = "idle" | "loading" | "error";
type Point = [x: number, y: number];
type Admin = User & { role: "admin" };

interface User {
  email?: string; // merging: теперь у User есть email
}
\`\`\`

Ключевые отличия:

- \`interface\` можно расширять через \`extends\`, \`type\` — через пересечение \`&\`.
- \`type\` не участвует в declaration merging; повторное объявление с тем же именем вызовет ошибку.
- \`interface\` не может расширять union-тип, поэтому публичные API, которые могут стать объединением, чаще описывают через \`type\`.
- Оба варианта структурны: совпадение формы важнее имени.

**Подводные камни**

- Сообщения об ошибках у \`interface\` обычно читабельнее, но это не причина выбирать его везде.
- Declaration merging — легальный приём, однако в прикладном коде он чаще усложняет понимание, чем помогает.

**Источники**

- [TypeScript Handbook: Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
- [TypeScript Handbook: Objects](https://www.typescriptlang.org/docs/handbook/2/objects.html)`,
      level: "junior",
      tags: ["types", "interfaces", "declaration-merging"],
    },
    {
      slug: "ts-any-unknown",
      title: "Чем any отличается от unknown и почему unknown предпочтительнее?",
      shortAnswer:
        "any полностью отключает проверку типов и позволяет делать со значением что угодно. unknown — безопасный аналог top type: значение можно получить откуда угодно, но использовать его напрямую нельзя, пока не сузишь тип проверкой.",
      answerMarkdown: `\`any\` и \`unknown\` принимают значения любого типа, но по-разному с ними работают.

\`any\` отключает проверку типов для значения: с ним можно вызывать методы, обращаться к свойствам, присваивать его куда угодно. Ошибка тогда всплывёт только в рантайме.

\`unknown\` — безопасный \`top type\`. Значение типа \`unknown\` нельзя передать в функцию с конкретным параметром, вызвать или прочитать у него свойство без предварительного сужения: проверки \`typeof\`, \`instanceof\`, \`Array.isArray\` или пользовательского type guard. Зато \`unknown\` присваивается только в \`unknown\` или \`any\`.

\`\`\`ts
async function request(url: string): Promise<unknown> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Request failed");
  return response.json();
}

const data = await request("/api/user");
if (typeof data === "object" && data !== null && "name" in data) {
  console.log(data.name);
}
\`\`\`

**Подводные камни**

- \`any\` «заражает» выражения: стоит ему появиться в цепочке, и проверки типов для результата уже не будет.
- \`noImplicitAny\` в \`strict\` запрещает неявный \`any\`, но не мешает писать его явно; на внешних границах данных лучше использовать \`unknown\`.
- \`unknown\` не мешает использовать дженерики и сужение — это полноценный тип, а не «выключенный» \`any\`.

**Источники**

- [TypeScript Handbook: Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
- [TypeScript 3.0 Release Notes: unknown](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html)`,
      level: "junior",
      tags: ["any", "unknown", "type-safety"],
    },
    {
      slug: "ts-type-inference",
      title: "Что такое вывод типов (type inference) и когда стоит указывать типы явно?",
      shortAnswer:
        "TypeScript выводит типы из значений, присваиваний, возвратов функций и контекста использования. Явно типы пишут на границах контрактов — параметрах публичных функций, экспортируемых API и пустых коллекциях.",
      answerMarkdown: `Вывод типов — механизм, при котором TypeScript определяет тип выражения без явной аннотации. Он работает снизу вверх (от значения к переменной) и сверху вниз (контекстная типизация: например, тип параметра callback берётся из сигнатуры метода массива).

\`\`\`ts
const count = 42; // литеральный тип 42
let name = "Ada"; // string
const items = [1, 2, 3]; // number[]

function sum(a: number, b: number) {
  return a + b; // возвращаемый тип number выведется сам
}

const lengths = ["a", "bb"].map((s) => s.length); // number[]
const empty: string[] = []; // аннотация задаёт тип элементов
\`\`\`

Явные аннотации обязательны для параметров функций (если их тип не выводится из контекста) и полезны:

- на публичных границах модулей и компонентов — это документирует контракт;
- для объединений и дженериков, где вывод может оказаться шире задуманного;
- для пустых массивов и объектов, которые заполняются позже;
- когда ошибка вывода «утекает» в сигнатуру и сообщения становятся хуже.

**Подводные камни**

- \`const\` сохраняет литеральный тип для примитивов, а \`let\` расширяет его до \`string\` или \`number\`.
- Избыточные аннотации там, где тип очевиден из значения, шумят: \`const n: number = 1\` ничего не даёт.
- \`as const\` фиксирует литералы и делает свойства \`readonly\` — полезно для конфигов и кортежей.

**Источники**

- [TypeScript Handbook: Type Inference](https://www.typescriptlang.org/docs/handbook/type-inference.html)
- [TypeScript Handbook: Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)`,
      level: "junior",
      tags: ["type-inference", "annotations", "types"],
    },
    {
      slug: "ts-generics",
      title: "Что такое дженерики и зачем они нужны?",
      shortAnswer:
        "Дженерики позволяют описывать функции, классы и типы с параметрами-типами, сохраняя связь между входом и выходом. Они дают переиспользуемый код без потери типовой информации и без приведения через any.",
      answerMarkdown: `Дженерик (generic) — это параметр типа. Он объявляется в угловых скобках и подставляется конкретным типом в месте вызова, позволяя компонентам быть переиспользуемыми и при этом типобезопасными.

\`\`\`ts
function first<T>(items: T[]): T | undefined {
  return items[0];
}

const n = first([1, 2, 3]); // number | undefined
const s = first(["a", "b"]); // string | undefined

function pick<T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const key of keys) {
    result[key] = obj[key];
  }
  return result;
}

const user = pick({ id: 1, name: "Ada", role: "admin" }, ["id", "name"]);
// { id: number; name: string }
\`\`\`

Ограничения через \`extends\` сужают допустимые типы: \`K extends keyof T\` гарантирует, что ключ существует. Значения по умолчанию (\`<T = string>\`) задают тип, если его не удалось вывести из аргументов.

**Подводные камни**

- Без \`extends\` внутри функции с \`T\` нельзя работать как с объектом или вызывать у него методы.
- Вывод типа из аргументов обычно надёжнее ручного указания \`foo<string>(...)\`; явный аргумент может оказаться шире, чем нужно.
- Дженерики в TypeScript стираются при компиляции (type erasure): во время выполнения \`T\` не существует, поэтому нельзя написать \`new T()\` или проверить \`x instanceof T\` без передачи конструктора или рантайм-проверки.

**Источники**

- [TypeScript Handbook: Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)
- [TypeScript Handbook: More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html)`,
      level: "middle",
      tags: ["generics", "type-parameters", "constraints"],
    },
    {
      slug: "ts-narrowing",
      title: "Как работает сужение типов (type narrowing) и какие способы есть?",
      shortAnswer:
        "TypeScript сужает тип значения внутри веток, где проверка гарантирует более конкретный тип. Основные способы — typeof, проверка на null/undefined, in, instanceof, дискриминантное поле, type predicates и asserts.",
      answerMarkdown: `Сужение (narrowing) — это вывод более конкретного типа внутри условной конструкции. TypeScript анализирует поток управления: если проверка прошла, в соответствующей ветке тип уточняется.

\`\`\`ts
type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; side: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2; // здесь shape — circle
    case "square":
      return shape.side ** 2; // здесь shape — square
  }
}

function format(value: string | number | null): string {
  if (value === null) return "—";
  if (typeof value === "number") return value.toFixed(2);
  return value.trim();
}

function isDate(value: unknown): value is Date {
  return value instanceof Date;
}
\`\`\`

Способы сужения: \`typeof\` для примитивов, проверка на \`null\`/\`undefined\` и truthiness, оператор \`in\` для свойств, \`instanceof\` для классов, литеральные поля-дискриминанты, пользовательские type predicates (\`value is Date\`) и функции-утверждения (\`asserts value is Date\`). Анализ потока управления также учитывает ранние \`return\` и \`throw\`.

**Подводные камни**

- Type predicate — обещание разработчика компилятору: если проверка внутри лжёт, ошибка проявится только в рантайме.
- Сужение не сохраняется внутри замыканий и \`setTimeout\`, если переменная объявлена через \`let\`: к моменту вызова она может измениться.
- Для discriminated union нужен общий литеральный дискриминант; без него компилятор не свяжет варианты между собой.

**Источники**

- [TypeScript Handbook: Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [TypeScript Handbook: Unions and Intersection Types](https://www.typescriptlang.org/docs/handbook/unions-and-intersections.html)`,
      level: "middle",
      tags: ["narrowing", "type-guards", "control-flow"],
    },
    {
      slug: "ts-utility-types",
      title: "Какие утилитарные типы есть в TypeScript и когда их применять?",
      shortAnswer:
        "Утилитарные типы — встроенные дженерики для преобразования типов: Partial, Required, Readonly, Pick, Omit, Record, Exclude, Extract, NonNullable, ReturnType, Parameters и другие. Они избавляют от ручного дублирования производных типов.",
      answerMarkdown: `Утилитарные типы — это встроенные дженерики, которые создают новый тип на основе существующего.

- \`Partial<T>\` / \`Required<T>\` — все свойства опциональны / обязательны.
- \`Readonly<T>\` — свойства только для чтения.
- \`Pick<T, K>\` / \`Omit<T, K>\` — выбрать / исключить перечисленные ключи.
- \`Record<K, T>\` — объект с ключами типа \`K\` и значениями \`T\`.
- \`Exclude<T, U>\` / \`Extract<T, U>\` — отфильтровать union-типы.
- \`NonNullable<T>\` — убрать \`null\` и \`undefined\`.
- \`ReturnType<F>\` / \`Parameters<F>\` / \`Awaited<T>\` — вывести тип из функции или промиса.

\`\`\`ts
interface User {
  id: number;
  name: string;
  email: string;
}

type UserDraft = Omit<User, "id">;
type UserPatch = Partial<UserDraft>;
type UserMap = Record<string, User>;
type UserUpdater = (patch: UserPatch) => void;
type PatchArg = Parameters<UserUpdater>[0]; // UserPatch
\`\`\`

**Подводные камни**

- \`Partial\` делает опциональным только верхний уровень: вложенные объекты остаются обязательными. Для глубокой опциональности нужен собственный рекурсивный тип.
- \`Omit\` не проверяет, что удаляемые ключи существуют: опечатка в имени ключа не даст ошибку.
- \`ReturnType\` и \`Parameters\` не работают с перегрузками: берётся сигнатура последней перегрузки.
- \`Exclude\` работает с union-типами, а не с объектными типами; для объектов применяйте \`Omit\` или \`Pick\`.

**Источники**

- [TypeScript Handbook: Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
- [TypeScript Handbook: Mapped Types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)`,
      level: "middle",
      tags: ["utility-types", "mapped-types", "generics"],
    },
    {
      slug: "ts-discriminated-unions",
      title: "Что такое discriminated union и как он помогает моделировать состояния?",
      shortAnswer:
        "Discriminated union — объединение типов с общим литеральным полем-дискриминантом. По его значению TypeScript сужает тип до конкретного варианта, а проверка исчерпываемости через never не даёт забыть о новом состоянии.",
      answerMarkdown: `Discriminated union (размеченное объединение) — это union объектных типов, у каждого из которых есть общее поле с литеральным значением. Это поле называют дискриминантом. Компилятор связывает значение дискриминанта с конкретным вариантом и сужает тип в \`switch\` и \`if\`.

\`\`\`ts
type RequestState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: string };

function assertNever(value: never): never {
  throw new Error(\`Unexpected value: \${JSON.stringify(value)}\`);
}

function render(state: RequestState<string>): string {
  switch (state.status) {
    case "idle":
      return "Готово к загрузке";
    case "loading":
      return "Загрузка…";
    case "success":
      return state.data;
    case "error":
      return \`Ошибка: \${state.error}\`;
    default:
      return assertNever(state);
  }
}
\`\`\`

Здесь важно, что \`data\` доступен только в ветке \`success\`, а \`error\` — только в \`error\`. \`assertNever\` в \`default\` гарантирует ошибку компиляции, когда добавится новый статус.

**Подводные камни**

- Дискриминант должен быть литеральным типом (\`"success"\`), а не \`string\`, иначе сужение не сработает.
- Не используйте \`boolean\` как два значения дискриминанта без нужды: это работает, но литеральные строки читабельнее и расширяемы.
- Для проверки исчерпываемости включите \`strictNullChecks\` и типизируйте функцию возвращаемым типом, чтобы пропущенный \`case\` стал ошибкой.

**Источники**

- [TypeScript Handbook: Discriminated Unions](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions)
- [TypeScript Handbook: Unions and Intersection Types](https://www.typescriptlang.org/docs/handbook/unions-and-intersections.html)`,
      level: "senior",
      tags: ["discriminated-unions", "narrowing", "state-modeling"],
    },
    {
      slug: "ts-conditional-types",
      title: "Как работают условные типы, ключевое слово infer и mapped types?",
      shortAnswer:
        "Условный тип выбирает один из двух типов по условию T extends U ? X : Y и распределяется по union-типам, если T — «голый» параметр. infer объявляет тип-переменную внутри extends-ветки, а mapped types строят новый объектный тип, перебирая ключи исходного.",
      answerMarkdown: `Условный тип записывается как \`T extends U ? X : Y\`. Если \`T\` — «голый» параметр типа, условие распределяется по union: \`IsString<"a" | 1>\` даст \`true | false\`. Кортеж \`[T] extends [U]\` отключает распределение.

\`infer\` объявляет переменную типа внутри \`extends\` и позволяет извлечь часть структуры: из массива, промиса, функции или кортежа.

\`\`\`ts
type Unwrap<T> = T extends Promise<infer U> ? U : T;
type ElementOf<T> = T extends readonly (infer U)[] ? U : never;

type AwaitedDeep<T> = T extends Promise<infer U> ? AwaitedDeep<U> : T;

type Box<T> = {
  [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K];
};

type Getters = Box<{ id: number }>; // { getId: () => number }

type U1 = Unwrap<Promise<number>>; // number
type U2 = ElementOf<string[]>; // string
\`\`\`

Mapped type перебирает ключи \`K in keyof T\` и может переименовывать их через \`as\` (remapping), добавлять \`readonly\` и модификаторы опциональности \`+?\`/\`-?\`.

**Подводные камни**

- Рекурсивные условные типы мощны, но на больших union-типах компилятор может стать медленным или упереться в лимит глубины.
- Внутри mapped type ключ \`K\` может включать \`string | number | symbol\`, поэтому перед строковыми операциями вроде \`Capitalize\` его пересекают с \`string\`.
- Распределение срабатывает только для «голого» параметра: \`T & {}\` или \`[T]\` его выключают.

**Источники**

- [TypeScript Handbook: Conditional Types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html)
- [TypeScript Handbook: Mapped Types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)`,
      level: "senior",
      tags: ["conditional-types", "infer", "mapped-types"],
    },
  ],
};
