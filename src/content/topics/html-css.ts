import type { SeedTopic } from '../types'

export const htmlCssTopic: SeedTopic = {
  slug: 'html-css',
  title: 'HTML и CSS',
  description:
    'Семантика и доступность, каскад и специфичность, блочная модель, Flexbox и Grid, позиционирование, адаптивность и современные возможности CSS.',
  icon: 'Palette',
  sortOrder: 5,
  questions: [
    {
      slug: 'html-semantic-accessibility',
      title: 'Зачем нужна семантическая вёрстка и как она связана с доступностью?',
      shortAnswer:
        'Семантические теги описывают смысл и роль контента, поэтому скринридеры, поисковики и вспомогательные технологии понимают структуру страницы без визуальных подсказок. Доступность начинается с правильных элементов и порядка заголовков, а ARIA нужна только там, где нативных решений не хватает.',
      answerMarkdown: `Семантика — это не про внешний вид, а про контракт: браузер и вспомогательные технологии получают из разметки роли, состояния и структуру документа.

**Что даёт на практике**

- Навигация по заголовкам и ориентирам (\`header\`, \`nav\`, \`main\`, \`footer\`) позволяет скринридеру прыгать по странице.
- Кнопки и ссылки изначально фокусируемы, реагируют на Enter/Пробел и имеют правильную роль. \`<div onclick>\` этого не умеет: придётся вручную добавлять \`tabindex\`, \`role\` и обработку клавиатуры.
- Формы с \`<label for>\` и \`<fieldset>\`/\`<legend>\` связывают подпись с полем и группируют радиокнопки.
- Язык страницы и иерархия заголовков помогают SEO и переводу.

**Подводные камни.** Не «лечите» плохую разметку атрибутами \`role\` и \`aria-*\`: ARIA не меняет поведение элемента, а неверные атрибуты вредят сильнее, чем их отсутствие. Ссылка должна вести на URL, кнопка — выполнять действие. Элементы, скрытые только визуально, не прячьте через \`display: none\`, если они должны озвучиваться. Декоративные иконки помечайте \`alt=""\` или \`aria-hidden="true"\`.

**Ссылки:**
- https://developer.mozilla.org/en-US/docs/Glossary/Semantics
- https://web.dev/learn/accessibility/`,
      level: 'junior',
      tags: ['html', 'semantics', 'accessibility', 'aria'],
    },
    {
      slug: 'css-specificity-cascade',
      title: 'Как специфичность селекторов и каскад определяют итоговые стили?',
      shortAnswer:
        'Каскад сравнивает правила по происхождению и важности, затем по слоям, специфичности и порядку объявления. Специфичность считается по количеству ID, классов с атрибутами и псевдоклассов, а также тегов; инлайн-стиль сильнее любого селектора, но слабее !important.',
      answerMarkdown: `Каскад — алгоритм выбора победителя среди правил, применимых к элементу. Он сравнивает по порядку: происхождение и \`!important\`, затем \`@layer\`, специфичность и порядок появления в коде.

**Специфичность** — это кортеж из трёх чисел: ID, классы/атрибуты/псевдоклассы, теги/псевдоэлементы. Побеждает большее значение слева направо; \`#app .btn\` (1,1,0) сильнее, чем \`.card .btn:hover\` (0,3,0). Универсальный селектор \`*\` и комбинаторы вклад не дают.

\`\`\`css
.btn { color: #333; }
.card .btn { color: #111; }          /* (0,2,0) */
#app .btn { color: #000; }           /* (1,1,0) — победит */
:where(.card) .btn { color: #555; }  /* (0,1,0): :where() обнуляет */
\`\`\`

**Подводные камни.** Инлайн-стиль \`style="..."\` перебивает обычные правила, но проигрывает \`!important\` из таблицы. \`:is()\` и \`:has()\` берут специфичность самого тяжёлого аргумента, \`:where()\` — нулевую. Порядок важен только при равной специфичности: правило ниже по таблице перебивает раннее. Наследование и ключевые слова \`inherit\`, \`initial\`, \`unset\`, \`revert\` — часть каскада, а не специфичности. Не гоняйтесь за специфичностью через \`!important\`: используйте \`@layer\` и единый нейминг.

**Ссылки:**
- https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Specificity
- https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Cascade`,
      level: 'junior',
      tags: ['css', 'specificity', 'cascade', 'selectors'],
    },
    {
      slug: 'css-box-model-box-sizing',
      title: 'Как устроена блочная модель и зачем нужен box-sizing: border-box?',
      shortAnswer:
        'Размер блока складывается из контента, padding, border и margin; по умолчанию width задаёт только ширину контента (content-box). С border-box width и height включают padding и border, поэтому ширина колонки совпадает с заданным значением.',
      answerMarkdown: `Блочная модель описывает прямоугольник элемента через четыре области: content, padding, border и margin. По умолчанию \`box-sizing: content-box\`: \`width: 300px\` означает 300px именно контента, а итог выходит \`300 + padding-left/right + border\`.

\`\`\`css
*, *::before, *::after { box-sizing: border-box; }

.card {
  width: 300px;
  padding: 16px;
  border: 1px solid #ccc;
} /* итоговая ширина рамки — ровно 300px */
\`\`\`

**Почему \`border-box\` — практичный дефолт.** Вёрстка становится предсказуемой: \`width: 100%\` с \`padding\` не вызывает горизонтальный скролл, а проценты и \`gap\` считаются от одной величины. Большинство reset-ов и фреймворков включают его глобально, но не забывайте про псевдоэлементы.

**Подводные камни.** \`box-sizing\` не влияет на \`margin\`: внешние отступы всегда добавляются снаружи и могут схлопываться у соседних блоков. В Flexbox и Grid размеры считаются по тем же правилам, а \`box-sizing\` продолжает действовать на элементы. Для заменяемых (\`img\`, \`input\`) и процентного \`padding-bottom\` есть исторические особенности — проверяйте в DevTools.

**Ссылки:**
- https://developer.mozilla.org/en-US/docs/Web/CSS/box-sizing
- https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_box_model/Introduction_to_the_CSS_box_model`,
      level: 'junior',
      tags: ['css', 'box-model', 'box-sizing'],
    },
    {
      slug: 'css-flexbox-vs-grid',
      title: 'Когда выбирать Flexbox, а когда CSS Grid?',
      shortAnswer:
        'Flexbox — одномерная раскладка вдоль одной оси: элементы распределяются в строке или колонке и подстраиваются под контент. Grid — двумерная сетка со строками и колонками для общей структуры. На практике их комбинируют: Grid для каркаса, Flexbox для выравнивания внутри компонентов.',
      answerMarkdown: `Главное различие — размерность. Flexbox управляет распределением вдоль одной оси (main axis) и переносом на следующую линию, Grid — одновременно строками и колонками.

**Flexbox** хорош, когда размеры задаёт контент: панель кнопок, шапка «логотип слева, меню справа», строка тегов с переносом. \`flex: 1 1 auto\` и \`gap\` покрывают большинство задач выравнивания, но вложенными flex-контейнерами неудобно описывать общую сетку страницы.

**Grid** задаёт каркас до появления контента: \`grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))\` даёт адаптивные карточки без медиазапросов. Именованные области читаемо описывают раскладку:

\`\`\`css
.layout {
  display: grid;
  grid-template-columns: 240px 1fr;
  grid-template-areas: "sidebar main";
  gap: 24px;
}
\`\`\`

**Подводные камни.** \`1fr\` — это не «свободное место» в чистом виде: минимальный размер трека по умолчанию \`auto\`, поэтому длинный контент может распереть колонку; лечится \`minmax(0, 1fr)\`. Grid и Flexbox не конкуренты: делайте Grid для страницы и Flexbox для содержимого компонентов. Селектор \`:has()\` позволяет стилизовать сетку по состоянию дочерних элементов без лишних классов.

**Ссылки:**
- https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout/Basic_concepts_of_flexbox
- https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout/Basic_concepts_of_grid_layout`,
      level: 'middle',
      tags: ['css', 'flexbox', 'grid', 'layout'],
    },
    {
      slug: 'css-positioning',
      title: 'Как работают position: relative, absolute, fixed и sticky?',
      shortAnswer:
        'relative смещает элемент визуально, сохраняя место в потоке; absolute вырывает из потока и позиционируется относительно ближайшего предка с не static-позиционированием; fixed — относительно viewport (или ближайшего трансформированного предка); sticky фиксируется при прокрутке внутри своего контейнера.',
      answerMarkdown: `\`position\` определяет, участвует ли элемент в нормальном потоке и от чего отсчитываются \`top/right/bottom/left\`.

- **\`relative\`** — элемент остаётся в потоке и смещается на заданные значения, а исходное место сохраняется. Часто используется как containing block для \`absolute\`-потомков.
- **\`absolute\`** — элемент выпадает из потока и позиционируется относительно ближайшего предка с \`position\`, отличным от \`static\`. Если такого нет — относительно начального containing block документа.
- **\`fixed\`** — как \`absolute\`, но относительно viewport. Подводный камень: предок с \`transform\`, \`filter\`, \`perspective\` или \`contain: paint\` становится containing block и ломает прилипание к экрану.
- **\`sticky\`** — ведёт себя как \`relative\`, пока не достигнет порога \`top/left\`, затем фиксируется в пределах родителя. Работает, только если контейнер прокручивается или достаточно высок, а предки не прячут overflow.

**\`z-index\`** действует на позиционированные элементы и flex/grid-детей. Контекст наложения создают также \`transform\`, \`opacity < 1\`, \`filter\` и \`isolation: isolate\`, и внутри такого контекста \`z-index\` потомков не выходит наружу. Следите за stacking context, иначе модалка окажется под соседним блоком.

**Ссылки:**
- https://developer.mozilla.org/en-US/docs/Web/CSS/position
- https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_positioned_layout/Stacking_context`,
      level: 'middle',
      tags: ['css', 'position', 'z-index', 'stacking-context'],
    },
    {
      slug: 'css-responsive-container-queries',
      title: 'Как строить адаптивную вёрстку с медиазапросами и container queries?',
      shortAnswer:
        'Адаптивность начинается с мобильного макета и гибких сеток, а медиазапросы меняют стили по параметрам viewport. Container queries позволяют компоненту реагировать на ширину собственного контейнера, поэтому один и тот же компонент работает и в сайдбаре, и на всю ширину.',
      answerMarkdown: `Адаптивность — это не набор брейкпоинтов, а гибкая основа: \`width: 100%\`, \`max-width\`, \`minmax()\`, \`clamp()\` и переносы в Flexbox/Grid. Медиазапросы лишь добавляют изменения, когда основы не хватает.

**Mobile-first.** Базовые стили пишем для узкого экрана, затем расширяем через \`min-width\`. Так меньше переопределений. Брейкпоинты выбирают по содержанию (где ломается макет), а не по конкретным устройствам. Не забудьте про \`<meta name="viewport" content="width=device-width, initial-scale=1">\` и запросы вроде \`(hover: hover)\`.

**Container queries** меняют точку отсчёта с viewport на контейнер:

\`\`\`css
.card-wrap { container-type: inline-size; }

@container (min-width: 420px) {
  .card { display: grid; grid-template-columns: 120px 1fr; }
}
\`\`\`

Компонент становится по-настоящему переиспользуемым: в сайдбаре он компактный, в основной колонке — широкий. \`container-name\` помогает при большой вложенности, а \`container-type: inline-size\` создаёт containment и может влиять на внутреннюю раскладку.

**Подводные камни.** Не дублируйте сотни медиазапросов — выносите токены в кастомные свойства. Используйте \`100dvh\` вместо \`100vh\` на мобильных и отдельно проверяйте \`@media print\` и высокую контрастность.

**Ссылки:**
- https://web.dev/learn/design/media-queries
- https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries`,
      level: 'middle',
      tags: ['css', 'responsive', 'media-queries', 'container-queries'],
    },
    {
      slug: 'css-custom-properties',
      title: 'Как работают CSS-переменные и чем они отличаются от препроцессорных?',
      shortAnswer:
        'CSS-переменные (--token) — обычные свойства, которые наследуются по DOM и вычисляются в рантайме, поэтому их можно менять медиазапросами, состояниями и из JavaScript. В отличие от переменных Sass, они не существуют на этапе компиляции и подчиняются каскаду.',
      answerMarkdown: `Кастомные свойства объявляются как обычные CSS-свойства и читаются через \`var()\`:

\`\`\`css
:root {
  --space: 16px;
  --brand: #2563eb;
}

.button {
  padding: var(--space);
  background: var(--brand, #1d4ed8); /* fallback */
}
\`\`\`

**Ключевые отличия от Sass.** Переменные препроцессора подставляются на этапе сборки и не видны в браузере. CSS-переменные живут в каскаде: наследуются, переопределяются на любом уровне, меняются медиазапросами и инлайн-стилями. Через \`element.style.setProperty('--brand', color)\` можно делать темы и динамику без пересборки. Темы описываются декларативно: \`@media (prefers-color-scheme: dark) { :root { --brand: #60a5fa; } }\` — и все компоненты обновляются разом.

**Подводные камни.** Значение по умолчанию в \`var(--x, 10px)\` срабатывает только при отсутствующем или невалидном свойстве — пустая строка считается валидной. Кастомное свойство без \`@property\` имеет тип \`*\` и не анимируется плавно; с \`@property\` можно задать \`syntax: '<color>'\` и \`inherits: false\`, тогда работают transitions и типобезопасные значения. Помните про наследование: токен с \`:root\` попадёт во все компоненты.

**Ссылки:**
- https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascading_variables/Using_CSS_custom_properties
- https://developer.mozilla.org/en-US/docs/Web/CSS/@property`,
      level: 'senior',
      tags: ['css', 'custom-properties', 'css-variables', 'at-property'],
    },
    {
      slug: 'css-has-focus-visible-reduced-motion',
      title: 'Что дают :has(), :focus-visible и prefers-reduced-motion в современном CSS?',
      shortAnswer:
        ':has() позволяет стилизовать родителя по наличию или состоянию потомков; :focus-visible показывает кольцо фокуса только там, где оно нужно пользователю; prefers-reduced-motion даёт уважать настройку уменьшения анимации.',
      answerMarkdown: `**\`:has()\`** — «родительский» селектор: он выбирает элемент, у которого есть подходящий потомок или состояние. Специфичность такая же, как у \`:is()\`, — по максимальному аргументу.

\`\`\`css
.field:has(input:invalid) { border-color: #dc2626; }
.card:has(> img) { padding-top: 0; }
body:has(dialog[open]) { overflow: hidden; }
\`\`\`

В отличие от JS-переключателей классов, \`:has()\` реагирует на состояние форм (\`checked\`, \`invalid\`), атрибуты и вложенность в реальном времени. Не стоит заменять им сложную бизнес-логику, и помните про производительность на огромных DOM: селектор перепроверяется при изменениях в поддереве.

**\`:focus-visible\`** — псевдокласс, который браузер применяет к фокусу с клавиатуры или программному фокусу, но не после клика мышью. Он позволяет убрать \`outline\` у мышиного фокуса, не ломая навигацию с клавиатуры: \`:focus:not(:focus-visible) { outline: none; }\`, но обязательно оставляйте видимый \`:focus-visible\`.

**\`prefers-reduced-motion\`** сообщает, что пользователь просил уменьшить анимацию:

\`\`\`css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
\`\`\`

Отключайте параллакс и автопрокрутку, но не убирайте информативные переходы полностью. Проверяйте поведение в разных браузерах.

**Ссылки:**
- https://developer.mozilla.org/en-US/docs/Web/CSS/:has
- https://web.dev/articles/prefers-reduced-motion`,
      level: 'senior',
      tags: ['css', 'has', 'focus-visible', 'prefers-reduced-motion', 'accessibility'],
    },
  ],
}
