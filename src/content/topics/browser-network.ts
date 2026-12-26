import type { SeedTopic } from '../types'

export const browserNetworkTopic: SeedTopic = {
  slug: 'browser-network',
  title: 'Браузер и сеть',
  description:
    'Критический путь рендеринга, reflow и repaint, HTTP-методы и коды, CORS, cookie и хранилища, кэширование, HTTP/2 и HTTP/3, WebSocket, SSE и базовая безопасность.',
  icon: 'Globe',
  sortOrder: 6,
  questions: [
    {
      slug: 'web-critical-rendering-path',
      title: 'Что такое критический путь рендеринга?',
      shortAnswer:
        'Это последовательность шагов от получения HTML до первого пикселя: парсинг HTML в DOM, CSS в CSSOM, построение дерева рендера, layout, paint и composite. Чем раньше браузер получит критичные ресурсы, тем быстрее первая отрисовка.',
      answerMarkdown: `Критический путь рендеринга (critical rendering path) — цепочка этапов, которые браузер проходит до первого кадра:

1. **HTML → DOM.** Парсер строит дерево по мере поступления байтов, а предзагрузочный сканер заранее находит ресурсы.
2. **CSS → CSSOM.** Внешние и встроенные стили блокируют рендер: без CSSOM браузер не знает, как рисовать.
3. **Render tree.** DOM и CSSOM объединяются; узлы с \`display: none\` в него не попадают.
4. **Layout → Paint → Composite.** Вычисляются геометрия, слои и итоговое изображение.

**Что блокирует.** CSS-файлы блокируют рендер, синхронные \`<script>\` без \`defer\`/\`async\` блокируют парсинг HTML. \`defer\` сохраняет порядок и выполняет скрипты после разбора, \`async\` — как только загрузились. \`font-display: swap\` и \`preconnect\`/\`preload\` для LCP-ресурсов ускоряют первую отрисовку.

**Подводные камни.** Картинки не блокируют рендер, но могут быть LCP-элементом; без заданных размеров они вызывают сдвиг layout (CLS). Длинные задачи JavaScript откладывают отрисовку. В DevTools смотрите Performance и Coverage, а не гадайте. HTTP/2 и HTTP/3 уменьшают стоимость множества запросов, но не отменяют приоритизацию ресурсов.

**Ссылки:**
- https://web.dev/articles/critical-rendering-path
- https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path`,
      level: 'junior',
      tags: ['browser', 'rendering', 'critical-rendering-path', 'performance'],
    },
    {
      slug: 'web-reflow-repaint-layout-thrashing',
      title: 'Чем reflow отличается от repaint и как не провоцировать layout thrashing?',
      shortAnswer:
        'Reflow (layout) пересчитывает геометрию элементов, repaint перерисовывает пиксели без изменения геометрии, а composite собирает слои. Чтобы избежать layout thrashing, не чередуйте чтение геометрии и запись стилей в одном цикле и анимируйте transform и opacity.',
      answerMarkdown: `После изменения DOM или стилей браузер проходит стадии style → layout (reflow) → paint → composite. Не каждая правка запускает всё заново.

- **Reflow/layout** нужен, когда меняются геометрия и положение: \`width\`, \`height\`, \`margin\`, \`padding\`, \`font-size\`, добавление или удаление узлов. Чтение \`offsetWidth\` или \`getBoundingClientRect()\` после записи стилей тоже заставляет браузер синхронно пересчитать layout.
- **Repaint** происходит при изменении цвета, фона, \`box-shadow\`: геометрия не трогается, но пиксели перерисовываются.
- **Composite** дешевле всего: \`transform\` и \`opacity\` часто анимируются на GPU отдельным слоем.

**Layout thrashing** — это чередование записи и чтения в цикле:

\`\`\`js
// плохо: каждая итерация заставляет считать layout заново
for (const el of items) {
  el.style.width = el.offsetWidth + 10 + 'px'
}

// хорошо: сначала читаем, потом пишем
const widths = items.map((el) => el.offsetWidth)
items.forEach((el, i) => { el.style.width = widths[i] + 10 + 'px' })
\`\`\`

Группируйте чтения и записи, применяйте \`requestAnimationFrame\`, \`will-change\` точечно и не плодите слои без нужды. Анимации \`transform\` и \`opacity\` не пересчитывают layout, но не заменяют изменение реальной геометрии, если от неё зависит поток. Для длинных списков помогает \`content-visibility: auto\`. Измеряйте через Performance-панель.

**Ссылки:**
- https://web.dev/articles/rendering-performance
- https://developer.mozilla.org/en-US/docs/Web/Performance/How_browsers_work`,
      level: 'junior',
      tags: ['browser', 'reflow', 'repaint', 'layout-thrashing', 'performance'],
    },
    {
      slug: 'web-http-methods-status-codes',
      title: 'Какие HTTP-методы и коды состояния нужно знать и когда их применять?',
      shortAnswer:
        'GET читает, POST создаёт или отправляет данные, PUT заменяет ресурс целиком, PATCH меняет частично, DELETE удаляет; GET, PUT, DELETE идемпотентны, POST — нет. Коды 2xx означают успех, 3xx — редиректы и кэш, 4xx — ошибки клиента, 5xx — ошибки сервера.',
      answerMarkdown: `HTTP-методы различаются семантикой и идемпотентностью. Идемпотентность означает, что повторный запрос даёт тот же эффект на сервере, что и однократный.

- **GET** — получить представление, безопасный и идемпотентный.
- **POST** — создать ресурс или отправить данные на обработку, не идемпотентный.
- **PUT** — заменить ресурс целиком, идемпотентный; **PATCH** — частично изменить, идемпотентность не гарантируется.
- **DELETE** — удалить, идемпотентный.

**Коды состояния** группируют результат: \`200 OK\`, \`201 Created\` с заголовком \`Location\`, \`204 No Content\`; \`301\`/\`308\` — постоянный редирект, \`302\`/\`307\` — временный, \`304 Not Modified\` — кэш актуален; \`400\`, \`401\` (не аутентифицирован), \`403\` (нет прав), \`404\`, \`409 Conflict\`, \`422\`, \`429 Too Many Requests\`; \`500\`, \`502\`, \`503\`, \`504\` — проблемы сервера или шлюза.

**Подводные камни.** GET должен быть безопасным: не меняйте состояние по GET, иначе краулеры и предзагрузка всё сломают. \`401\` — про аутентификацию, \`403\` — про авторизацию. \`307\`/\`308\` сохраняют метод и тело, а \`301\`/\`302\` исторически могут превратить POST в GET. Возвращайте осмысленное тело ошибки и не отдавайте \`200\` с \`{ error }\` там, где клиент и мониторинг ждут корректный статус.

**Ссылки:**
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status`,
      level: 'junior',
      tags: ['http', 'methods', 'status-codes', 'rest'],
    },
    {
      slug: 'web-cors-preflight',
      title: 'Как работает CORS и почему запрос вызывает preflight?',
      shortAnswer:
        'Same-origin policy не даёт скрипту читать ответ чужого origin; CORS — механизм, при котором сервер заголовками разрешает это явно. Для «непростых» запросов браузер сначала отправляет preflight-запрос OPTIONS с Access-Control-Request-* и проверяет, разрешают ли их заголовки.',
      answerMarkdown: `CORS — это не защита сервера, а способ ослабить same-origin policy для конкретного получателя. Браузер отправляет обычный запрос, но не отдаёт ответ странице, если в нём нет подходящих \`Access-Control-Allow-*\` заголовков.

**Простой запрос** (GET/POST/HEAD с ограниченным набором простых заголовков и \`Content-Type\`: \`application/x-www-form-urlencoded\`, \`multipart/form-data\`, \`text/plain\`) уходит сразу. Если нужен \`application/json\`, кастомный заголовок или метод \`PUT\`/\`DELETE\`, браузер шлёт **preflight** \`OPTIONS\`:

\`\`\`http
OPTIONS /api/orders HTTP/1.1
Origin: https://app.example
Access-Control-Request-Method: POST
Access-Control-Request-Headers: content-type, authorization

HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://app.example
Access-Control-Allow-Methods: POST, OPTIONS
Access-Control-Allow-Headers: content-type, authorization
Access-Control-Max-Age: 600
\`\`\`

**Подводные камни.** Preflight браузер кэширует на срок \`Access-Control-Max-Age\`, поэтому лишний кастомный заголовок в запросе может удвоить число обращений к API. \`Access-Control-Allow-Origin: *\` несовместим с \`credentials: 'include'\` — нужен конкретный origin и \`Access-Control-Allow-Credentials: true\`. Заголовок \`Vary: Origin\` обязателен, если ответ зависит от origin, иначе CDN раздаст чужой кэш. Ошибки CORS видны в консоли, но сервер при этом мог выполнить запрос — это важно для CSRF. Настройте обработку \`OPTIONS\` в прокси и приложении одинаково.

**Ссылки:**
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS
- https://fetch.spec.whatwg.org/`,
      level: 'middle',
      tags: ['http', 'cors', 'same-origin-policy', 'preflight', 'security'],
    },
    {
      slug: 'web-cookies-localstorage-sessionstorage',
      title: 'Чем cookie отличаются от localStorage и sessionStorage и какие атрибуты cookie важны?',
      shortAnswer:
        'Cookie автоматически отправляются с каждым запросом к домену, ограничены примерно 4 КБ и управляются заголовками Set-Cookie. localStorage и sessionStorage живут только в браузере, дают около 5 МБ на origin, синхронны и не уходят на сервер; sessionStorage действует в пределах вкладки.',
      answerMarkdown: `Это разные инструменты под разные задачи.

**Cookie** хранят небольшие данные (порядка 4 КБ на cookie) и автоматически прикрепляются к HTTP-запросам. Важные атрибуты:
- \`Secure\` — передача только по HTTPS;
- \`HttpOnly\` — недоступно из \`document.cookie\`, защищает сессионные cookie от кражи при XSS;
- \`SameSite=Lax|Strict|None\` — ограничивает отправку в межсайтовых запросах и снижает риск CSRF; в современных браузерах по умолчанию Lax, а \`None\` требует \`Secure\`;
- \`Path\`, \`Domain\`, \`Max-Age\`/\`Expires\` — область и срок жизни.

**localStorage** хранит пары строк на origin (обычно около 5 МБ), синхронно, без срока жизни: данные остаются после закрытия браузера. **sessionStorage** имеет тот же API, но живёт до закрытия вкладки и не делится с другими вкладками. Оба доступны любому скрипту на странице, поэтому токены там уязвимы при XSS; не храните в них пароли и платёжные данные.

**Подводные камни.** Лишние cookie раздувают каждый запрос, а \`sessionStorage\` переживает перезагрузку вкладки, но не восстановление после сбоя браузера. Для больших данных используйте IndexedDB, а сессионные токены держите в \`HttpOnly\` cookie.

**Ссылки:**
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies
- https://web.dev/articles/samesite-cookies-explained`,
      level: 'middle',
      tags: ['cookies', 'localstorage', 'sessionstorage', 'samesite', 'httponly'],
    },
    {
      slug: 'web-xss-csrf-csp',
      title: 'Как защититься от XSS и CSRF и зачем нужна CSP?',
      shortAnswer:
        'XSS возникает при внедрении чужого скрипта в страницу; защита — экранирование вывода, безопасные DOM-API, HttpOnly-cookie и CSP. CSRF заставляет браузер пользователя отправить поддельный запрос с его cookie; защита — SameSite-cookie, CSRF-токены и проверка Origin.',
      answerMarkdown: `**XSS** — исполнение недоверенных данных как кода в контексте вашего origin. Бывает reflected, stored и DOM-based (через \`innerHTML\`, \`location.hash\`, \`eval\`).

Защита: экранируйте весь пользовательский вывод на сервере и в шаблонах; в DOM используйте \`textContent\`, а не \`innerHTML\`; не стройте HTML конкатенацией, при необходимости санитизируйте. Сессионные cookie ставьте с \`HttpOnly\`, чтобы XSS не украл их. **CSP** заголовком \`Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-...'\` запрещает инлайн-скрипты и чужие источники; начинайте с \`Content-Security-Policy-Report-Only\`.

**CSRF** использует то, что браузер сам прикладывает cookie к запросам с других сайтов. Это не про чтение ответа, а про выполнение действия. Защита: \`SameSite=Lax\`/\`Strict\` для cookie, синхронизатор-токен (double-submit cookie или серверная сессия) для state-changing запросов, проверка \`Origin\`/\`Referer\` на сервере, запрет изменений по GET.

**Подводные камни.** CSP не спасёт от уязвимостей в разрешённых скриптах и DOM-манипуляций; nonce должен быть случайным на каждый ответ. Санитизация только на клиенте — не защита, а CORS сам по себе не защищает от CSRF.

**Ссылки:**
- https://web.dev/articles/csp
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP`,
      level: 'middle',
      tags: ['security', 'xss', 'csrf', 'csp'],
    },
    {
      slug: 'web-http-caching-cache-control-etag',
      title: 'Как работают Cache-Control и ETag и как настроить кэширование ресурсов?',
      shortAnswer:
        'Cache-Control задаёт правила свежести и переиспользования ответа: max-age, public/private, no-cache, no-store, immutable. Когда срок истёк, браузер может ревалидировать ресурс условным запросом с If-None-Match и получить 304, если ETag совпал.',
      answerMarkdown: `Кэширование делится на свежесть (можно ли отдать копию без запроса) и валидацию (можно ли подтвердить, что копия актуальна).

**\`Cache-Control\`** — основной заголовок:
- \`max-age=31536000, immutable\` — для хешированных ассетов (\`app.3f9a1c.js\`): год и без перепроверки;
- \`no-cache\` — можно хранить, но перед использованием обязательно ревалидировать;
- \`no-store\` — не хранить вовсе (чувствительные страницы);
- \`private\` и \`public\` — можно ли кэшировать в общих кэшах и CDN;
- \`s-maxage\` — срок для shared-кэшей, \`stale-while-revalidate\` — отдавать устаревшее, обновляя в фоне.

**\`ETag\`** — идентификатор версии содержимого. Браузер шлёт \`If-None-Match: "abc123"\`; если ресурс не изменился, сервер отвечает \`304 Not Modified\` без тела. Слабый ETag (\`W/"..."\`) допускает семантическую эквивалентность. \`Last-Modified\`/\`If-Modified-Since\` — менее точная альтернатива.

**Подводные камни.** \`no-cache\` не значит «не кэшировать». \`max-age\` без версионирования URL приводит к залипшим ассетам. HTML обычно отдают с \`no-cache\` или коротким \`max-age\`, чтобы после деплоя подхватывались новые ссылки на JS и CSS. \`Vary: Accept-Encoding, Origin\` обязателен, если ответ зависит от заголовков. Проверяйте реальные заголовки в DevTools → Network и на CDN, а не только в коде.

**Ссылки:**
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching
- https://web.dev/articles/http-cache`,
      level: 'senior',
      tags: ['http', 'caching', 'cache-control', 'etag', 'cdn'],
    },
    {
      slug: 'web-http2-http3-websocket-sse',
      title: 'Что меняют HTTP/2 и HTTP/3 и когда выбирать WebSocket вместо SSE?',
      shortAnswer:
        'HTTP/2 добавил мультиплексирование потоков в одном TCP-соединении и сжатие заголовков, но остался подвержен блокировке на уровне TCP. HTTP/3 работает поверх QUIC/UDP и убирает эту блокировку; для реального времени WebSocket даёт двунаправленный канал, а SSE — односторонний поток событий поверх обычного HTTP.',
      answerMarkdown: `**HTTP/2** ввёл бинарный фреймовый протокол, мультиплексирование нескольких потоков по одному TCP-соединению и HPACK-сжатие заголовков. Это уменьшило накладные расходы и сделало ненужным доменный шардинг, но потеря пакета в TCP блокирует все потоки (head-of-line blocking на транспортном уровне).

**HTTP/3** использует QUIC поверх UDP: потоки независимы, потери пакетов не тормозят остальные, а TLS 1.3 встроен в handshake. Для мобильных и нестабильных сетей выигрыш заметнее. Браузеры узнают о поддержке через \`Alt-Svc\`; на сервере и в CDN протокол обычно включается флагом, но UDP может блокироваться корпоративными сетями — нужен fallback на HTTP/2.

**Реальное время:**
- **WebSocket** (\`wss://\`) — полнодуплексный канал после HTTP Upgrade. Подходит для чатов, совместного редактирования, игр. Heartbeats, переподключение, авторизацию и балансировку нужно продумать самим; прокси должны поддерживать Upgrade.
- **SSE** (\`EventSource\`) — сервер шлёт текстовые события в одном направлении по обычному HTTP, есть автореконнект и \`Last-Event-ID\`. Проще для уведомлений, прогресса и стриминга токенов LLM, но только текст, а в HTTP/1.1 ограничен пул соединений на домен.

**Ссылки:**
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Evolution_of_HTTP
- https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events`,
      level: 'senior',
      tags: ['http2', 'http3', 'quic', 'websocket', 'sse'],
    },
  ],
}
