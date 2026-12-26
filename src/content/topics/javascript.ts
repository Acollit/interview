import type { SeedTopic } from "../types";

export const javascriptTopic: SeedTopic = {
  slug: "javascript",
  title: "JavaScript",
  description:
    "Язык, на котором работает весь фронтенд: от типов и замыканий до event loop и промисов. Здесь собраны вопросы, которые чаще всего задают на технических собеседованиях.",
  icon: "Braces",
  sortOrder: 1,
  questions: [
    {
      slug: "js-data-types",
      title: "Какие типы данных есть в JavaScript и чем примитивы отличаются от объектов?",
      shortAnswer:
        "В JavaScript восемь типов данных: семь примитивов (string, number, bigint, boolean, undefined, symbol, null) и объекты. Примитивы неизменяемы и сравниваются по значению, а объекты — по ссылке.",
      answerMarkdown: `В JavaScript восемь типов данных. Семь примитивных: \`string\`, \`number\`, \`bigint\`, \`boolean\`, \`undefined\`, \`symbol\` и \`null\`. Восьмой — \`object\`: к нему относятся обычные объекты, массивы, функции, даты, регулярные выражения и другие встроенные структуры. Отдельного типа для массивов или функций нет: функция — это объект, который можно вызвать. При этом \`typeof\` для функций возвращает \`"function"\` — это удобное исключение в поведении оператора, а не отдельный тип из спецификации.

Примитивы неизменяемы: строку нельзя «поменять на месте», любая операция возвращает новое значение. Объекты хранятся по ссылке, поэтому две переменные могут указывать на один и тот же объект.

\`\`\`js
const a = { count: 0 };
const b = a;
b.count = 1;
console.log(a.count); // 1 — это один и тот же объект

console.log(typeof null); // "object" — историческая особенность языка
console.log(typeof (() => {})); // "function"
\`\`\`

**Подводные камни**

- \`typeof null\` возвращает \`"object"\`, поэтому null проверяют через \`value === null\`.
- \`NaN\` — это \`number\`, а \`Number.isNaN\` надёжнее глобального \`isNaN\`.
- Для примитивов работает автоупаковка: \`"abc".length\` временно создаёт объект-обёртку \`String\`.

**Источники**

- [MDN: Data structures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures)
- [javascript.info: Типы данных](https://javascript.info/types)`,
      level: "junior",
      tags: ["types", "primitives", "objects"],
    },
    {
      slug: "js-equality",
      title: "В чём разница между == и ===?",
      shortAnswer:
        "=== сравнивает без приведения типов: значения должны совпасть и по типу, и по значению. == перед сравнением приводит операнды к общему типу, поэтому его поведение менее предсказуемо; по умолчанию используют ===.",
      answerMarkdown: `Оператор \`===\` (строгое равенство) не выполняет приведение типов. Если типы операндов различаются, результат сразу \`false\`. Для объектов сравниваются ссылки, а не содержимое. Для \`NaN\` строгое равенство всегда даёт \`false\`, в том числе \`NaN === NaN\`.

Оператор \`==\` (нестрогое равенство) сначала приводит операнды к общему типу по алгоритму \`IsLooselyEqual\`, и только потом сравнивает. Из-за этого \`null == undefined\` истинно, а \`0 == ""\` и \`0 == false\` тоже истинны.

\`\`\`js
console.log(0 === ""); // false
console.log(0 == ""); // true
console.log(null == undefined); // true
console.log(null === undefined); // false
console.log(NaN === NaN); // false
console.log(Object.is(NaN, NaN)); // true
\`\`\`

**Подводные камни**

- Для проверки на \`NaN\` используйте \`Number.isNaN(x)\` или \`Object.is\`.
- \`Object.is\` отличается от \`===\` только для \`NaN\` и \`-0\`: \`Object.is(-0, 0)\` возвращает \`false\`.
- \`==\` уместен в основном для идиомы \`value == null\`, которая отлавливает и \`null\`, и \`undefined\`. В остальных случаях выбирайте \`===\`.

**Источники**

- [MDN: Equality (==)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Equality)
- [MDN: Strict equality (===)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality)`,
      level: "junior",
      tags: ["equality", "coercion", "operators"],
    },
    {
      slug: "js-hoisting",
      title: "Как работает hoisting (поднятие) в JavaScript?",
      shortAnswer:
        "Объявления переменных и функций обрабатываются до выполнения кода: var поднимается со значением undefined, а let, const и class — без инициализации, поэтому обращение к ним до объявления даёт ReferenceError. Function declaration при этом доступна целиком.",
      answerMarkdown: `Hoisting — это не буквальный перенос кода наверх, а следствие того, как движок создаёт окружение на этапе компиляции. Перед выполнением блока он регистрирует в нём объявления.

- \`var\` поднимается и инициализируется \`undefined\`, поэтому к переменной можно обратиться до строки с объявлением.
- \`let\`, \`const\` и \`class\` тоже регистрируются, но остаются неинициализированными до момента объявления. Это состояние называют temporal dead zone (TDZ); обращение к переменной в нём бросает \`ReferenceError\`.
- Объявления функций (\`function foo() {}\`) доступны целиком, включая тело. Функциональные выражения и стрелочные функции подчиняются правилам \`var\`/\`const\`.

\`\`\`js
console.log(a); // undefined
var a = 1;

console.log(b); // ReferenceError: Cannot access 'b' before initialization
let b = 2;

sayHi(); // "hi" — объявление функции поднято целиком
function sayHi() {
  return "hi";
}
\`\`\`

**Подводные камни**

- TDZ — это не просто «до объявления»: она заканчивается ровно в момент выполнения объявления.
- В модулях и функциях \`let\`/\`const\` ограничены блоком, а \`var\` всплывает до функции.
- Ошибка с TDZ часто всплывает в тестах и при рефакторинге: код выглядит рабочим, но падает при запуске.

**Источники**

- [MDN: Hoisting](https://developer.mozilla.org/en-US/docs/Glossary/Hoisting)
- [javascript.info: Переменные var](https://javascript.info/var)`,
      level: "junior",
      tags: ["hoisting", "scope", "tdz"],
    },
    {
      slug: "js-closures",
      title: "Что такое замыкание и где оно применяется на практике?",
      shortAnswer:
        "Замыкание — это функция вместе с лексическим окружением, в котором она была создана. Благодаря замыканию функция помнит внешние переменные после завершения родительской функции; на этом строятся модули, обработчики событий, каррирование и приватное состояние.",
      answerMarkdown: `Замыкание (closure) — это способность функции обращаться к переменным из внешнего лексического окружения после того, как внешняя функция завершила работу. Замыкание возникает в момент создания функции: она запоминает ссылку на текущее окружение, и эта ссылка живёт, пока функция доступна. Важно: замыкается не значение, а сама привязка (binding), поэтому переменная читается в момент вызова.

\`\`\`js
function createCounter() {
  let count = 0;
  return {
    increment: () => ++count,
    get value() {
      return count;
    },
  };
}

const counter = createCounter();
counter.increment();
counter.increment();
console.log(counter.value); // 2
console.log(counter.count); // undefined — состояние приватное
\`\`\`

Практическое применение: приватное состояние в фабриках и модулях, каррирование и частичное применение, мемоизация, обработчики событий, которые помнят свои параметры.

**Подводные камни**

- В цикле \`for (var i = 0; ...)\` все обработчики увидят одно и то же \`i\`. С \`let\` у каждой итерации своя привязка, поэтому проблема исчезает.
- Замыкание, удерживающее большой объект или DOM-узел, не даёт сборщику мусора его освободить. Если подписка больше не нужна, снимайте её.
- Замыкание держит привязку, а не снимок значения: если внешняя переменная меняется, функция увидит новое значение.

**Источники**

- [MDN: Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures)
- [javascript.info: Замыкания](https://javascript.info/closure)`,
      level: "middle",
      tags: ["closures", "scope", "functions"],
    },
    {
      slug: "js-this",
      title: "Как определяется this в JavaScript?",
      shortAnswer:
        "Значение this зависит от способа вызова функции, а не от места её объявления. В обычной функции это объект перед точкой или undefined в strict mode, а стрелочная функция берёт this из внешнего окружения.",
      answerMarkdown: `\`this\` определяется в момент вызова функции. Основные правила:

1. **Метод объекта**: \`obj.method()\` — \`this\` равен \`obj\`.
2. **Обычный вызов функции**: в строгом режиме \`this\` равен \`undefined\`, в нестрогом — глобальному объекту.
3. **Конструктор или класс**: \`new Foo()\` создаёт новый объект, на который и указывает \`this\`.
4. **Явная привязка**: \`call\`, \`apply\` и \`bind\` задают \`this\` вручную.
5. **Стрелочная функция**: своего \`this\` не имеет и берёт его из внешнего лексического окружения.

\`\`\`js
const user = {
  name: "Ada",
  regular() {
    return this.name;
  },
  arrow: () => this.name, // в модуле this === undefined
};

console.log(user.regular()); // "Ada"
const fn = user.regular;
console.log(fn()); // undefined в strict mode
console.log(fn.call(user)); // "Ada"
\`\`\`

**Подводные камни**

- Метод, переданный как callback (например, в \`setTimeout\`), теряет контекст — привязывайте его через \`bind\` или стрелочную функцию-обёртку.
- Стрелочную функцию нельзя использовать как конструктор, и бессмысленно привязывать к ней \`this\` через \`call\`.
- В классах методы не привязаны автоматически: если нужен метод-обработчик, используйте поле класса со стрелочной функцией или \`bind\` в конструкторе.

**Источники**

- [MDN: this](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this)
- [javascript.info: Методы объекта, «this»](https://javascript.info/object-methods)`,
      level: "middle",
      tags: ["this", "context", "functions"],
    },
    {
      slug: "js-prototypes",
      title: "Как устроено прототипное наследование в JavaScript?",
      shortAnswer:
        "У каждого объекта есть скрытая ссылка [[Prototype]] на другой объект или null. При обращении к свойству движок ищет его в самом объекте, затем по цепочке прототипов до Object.prototype; на этом механизме основаны классы и наследование.",
      answerMarkdown: `Каждый объект в JavaScript имеет внутреннюю ссылку \`[[Prototype]]\` на другой объект или \`null\`. При чтении свойства движок сначала ищет его в самом объекте, затем в его прототипе, затем в прототипе прототипа — и так до конца цепочки. Если свойства нет нигде, возвращается \`undefined\`.

В современном коде прототип задают через \`Object.create(proto)\` или \`Object.setPrototypeOf\`, а у функций и классов есть свойство \`prototype\`, которое становится прототипом созданных через \`new\` экземпляров. Базовый прототип почти всех объектов — \`Object.prototype\`, а \`Object.prototype\` в конце цепочки ссылается на \`null\`.

\`\`\`js
const animal = { eats: true };
const rabbit = Object.create(animal);
rabbit.jumps = true;

console.log(rabbit.jumps); // true — собственное свойство
console.log(rabbit.eats); // true — из прототипа
console.log(Object.hasOwn(rabbit, "eats")); // false
console.log(rabbit.hasOwnProperty("eats")); // false — метод из Object.prototype
\`\`\`

**Подводные камни**

- Присваивание создаёт собственное свойство и не меняет прототип; изменение объекта-прототипа видно всем его наследникам.
- Свойства-примитивы и методы в \`prototype\` разделяются между экземплярами, поэтому мутабельное состояние лучше хранить в самом экземпляре.
- Частая смена прототипа (\`setPrototypeOf\`) — дорогая операция; задавайте его при создании объекта.

**Источники**

- [MDN: Inheritance and the prototype chain](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain)
- [javascript.info: Прототипное наследование](https://javascript.info/prototype-inheritance)`,
      level: "middle",
      tags: ["prototypes", "inheritance", "objects"],
    },
    {
      slug: "js-event-loop",
      title: "Как работает event loop и чем микрозадачи отличаются от макрозадач?",
      shortAnswer:
        "Event loop забирает по одной макрозадаче из очереди и после каждой полностью опустошает очередь микрозадач. Промисы, queueMicrotask и MutationObserver — микрозадачи, setTimeout, события и I/O — макрозадачи; рендеринг происходит между макрозадачами.",
      answerMarkdown: `JavaScript однопоточный: код выполняется в одном стеке вызовов, а event loop координирует очереди задач. Схема одной итерации (tick) такая:

1. Берётся одна самая старая макрозадача (таймер, событие, сетевой ответ) и выполняется до конца стека.
2. Полностью опустошается очередь микрозадач — включая те, что появились во время их выполнения.
3. При необходимости выполняется рендеринг (в браузере — в рамках кадра), затем цикл повторяется.

Промисы, \`queueMicrotask\` и \`MutationObserver\` планируют микрозадачи. \`setTimeout\`, \`setInterval\`, обработчики событий и I/O — макрозадачи. Поэтому \`then\` срабатывает раньше следующего \`setTimeout(..., 0)\`.

\`\`\`js
setTimeout(() => console.log("timeout"), 0);

Promise.resolve()
  .then(() => console.log("promise 1"))
  .then(() => console.log("promise 2"));

console.log("sync");

// sync → promise 1 → promise 2 → timeout
\`\`\`

**Подводные камни**

- Бесконечная цепочка микрозадач (например, рекурсивный \`Promise.resolve().then\`) не даёт event loop перейти к рендерингу и «вешает» страницу.
- \`await\` приостанавливает функцию и возобновляет её как микрозадачу, даже если справа не промис.
- Задержка \`setTimeout(fn, 0)\` не равна нулю: у вложенных таймеров есть минимальная задержка, а сама задача ждёт своей очереди.

**Источники**

- [MDN: Event loop](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop)
- [javascript.info: Event loop](https://javascript.info/event-loop)`,
      level: "senior",
      tags: ["event-loop", "async", "promises"],
    },
    {
      slug: "js-promise-combinators",
      title: "Чем Promise.all отличается от allSettled, race и any?",
      shortAnswer:
        "all ждёт все промисы и отклоняется при первой ошибке, allSettled всегда возвращает статусы всех результатов, race завершается первым исходом, а any ждёт первый успешный промис или отклоняется с AggregateError, если упали все.",
      answerMarkdown: `Все четыре метода принимают итерируемое с промисами и возвращают новый промис, но обрабатывают ошибки по-разному.

- \`Promise.all\` — ждёт все промисы; результат — массив значений в исходном порядке. Первый reject сразу отклоняет общий промис, остальные результаты игнорируются.
- \`Promise.allSettled\` — всегда ждёт завершения всех и возвращает массив объектов \`{ status: "fulfilled", value }\` или \`{ status: "rejected", reason }\`. Удобен для независимых запросов.
- \`Promise.race\` — возвращает первый **завершившийся** промис: как успех, так и ошибку. Часто используется для таймаута.
- \`Promise.any\` — возвращает первый **успешный** промис; если отклонены все, бросает \`AggregateError\` со списком ошибок в \`errors\`.

\`\`\`js
const results = await Promise.allSettled([
  fetch("/api/user").then((r) => r.json()),
  fetch("/api/settings").then((r) => r.json()),
]);

for (const result of results) {
  if (result.status === "fulfilled") console.log(result.value);
  else console.error(result.reason);
}
\`\`\`

**Подводные камни**

- \`Promise.all\` не отменяет оставшиеся запросы при ошибке — они продолжают выполняться.
- Пустой массив: \`all\` и \`allSettled\` сразу выполняются, \`race\` и \`any\` навсегда остаются в ожидании.
- В \`async\`-функции ошибку из \`Promise.all\` ловят через \`try/catch\`, а не через \`.catch\` на каждом промисе.

**Источники**

- [MDN: Promise.all](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all)
- [javascript.info: Promise API](https://javascript.info/promise-api)`,
      level: "senior",
      tags: ["promises", "async", "error-handling"],
    },
  ],
};
