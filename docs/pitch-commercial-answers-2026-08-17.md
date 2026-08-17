---
type: pitch-brief
status: current
area: commercialization
canonical: false
last-reviewed: 2026-08-17
---

# Ties Break — экономика, путь к коммерческому продукту и архитектура

Срез: `origin/main` на коммите `6c7507b`, 17 августа 2026. Это датированный документ для питчей,
а не замена коду, тестам или каноническому funding memo. Исследование конкурентов вынесено в
[`research/competitor-paths-and-monetization-2026-08-17.md`](research/competitor-paths-and-monetization-2026-08-17.md).
Цены и permanent unlock ниже — экспертная рекомендация для проверки; они не становятся owner
decision, пока владелец явно их не утвердит в `docs/decisions.md`.

## Два коротких ответа для встречи

### 1. Как выглядит экономика игры и монетизация?

> Ties Break — не free-to-play сервис, а компактный premium indie с низкой стоимостью эксплуатации.
> Базовая модель — бесплатный пролог и первый законченный сезон, после которого игрок один раз
> открывает всю карьеру. Я планирую цену $12.99–14.99 для web/mobile unlock и $17.99–19.99 для
> полноценного Steam-релиза. Никаких энергий, таймеров, платного усиления или влияния платежа на
> исход матча: честная симуляция — часть бренда. Дополнительная выручка возможна позже из крупных
> расширений, саундтрека/supporter pack, портов и платформенных сделок, но базовая игра должна
> окупаться как самостоятельный продукт. Из-за offline-first архитектуры нам не нужны игровые
> серверы и дорогой live ops, поэтому даже нишевый объём продаж может быть экономически рациональным.

### 2. Какой путь от MVP до коммерческого продукта и что станет с архитектурой?

> Техническое ядро уже ближе к pre-commercial alpha, чем к прототипу: работает полная
> детерминированная карьера от четырнадцати лет до шести типов финала, матчи, экономика, рейтинги,
> травмы и безопасные версионированные сохранения. До 1.0 нужно не переписать симуляцию, а закрыть
> продуктовый и коммерческий контур: детский пролог, отношения/мораль/выгорание, темп первых сессий,
> баланс и playtests, accessibility, локализацию, store packaging, оплату, trailer/capsule и
> release operations. Архитектура принципиально не меняется: engine и Web Worker остаются локальными
> и авторитетными. На краях появляются адаптеры entitlement, Steam/mobile services, telemetry с
> согласием и опциональный cloud save. Backend нужен только для прямой web-оплаты или синхронизации,
> но не для самой карьеры.

## Честное состояние продукта сейчас

На `main` уже есть:

- полный недельный цикл с карьерой от 14 лет до поздних тридцатых;
- шестнадцатиступенчатая лестница от локальных турниров до Slam;
- point-by-point match engine и независимая от исхода 2D-визуализация;
- семейная экономика в целых центах, тренеры, экипировка, спонсоры, академия, травмы и усталость;
- шесть поддержанных завершений, включая развилку в 19, колледж, банкротство, травму и пенсию;
- эпилог-альбом и повторный старт;
- offline PWA, worker-owned state, IndexedDB, экспорт/импорт, checksums, recovery и миграции v0→v48;
- публичная source-available лицензия, privacy policy, font licenses и provenance manifest.

Это ещё не commercial 1.0. Не реализованы:

- ускоренный детский пролог 6–14;
- системные morale / bond / burnout / quit;
- коммерческий entitlement и store adapters;
- Steam/mobile packaging, achievements/cloud и platform QA;
- локализация, окончательный audio/content pass, trailer/capsule и формальная release discipline;
- доказанная внешними когортами воронка первого сезона и готовность платить.

Иными словами, **engine risk уже сильно снижен; market, onboarding и production risk ещё нужно
снять**. Это точнее и сильнее, чем называть проект “concept / planning phase”.

## Рекомендуемая бизнес-модель

### Основной продукт

| Канал | Предложение | Рекомендуемая цена | Роль |
| --- | --- | ---: | --- |
| Web | Пролог + первый сезон бесплатно, затем permanent unlock | $12.99–14.99 | Самая короткая воронка из ссылки в игру |
| Steam / itch | Отдельная бесплатная demo; полный premium build | $17.99–19.99 | Основная выручка и discovery premium-аудитории |
| iOS / Android | Free install + permanent full-career unlock | $9.99–14.99 | Второй этап после доказательства PC/web спроса |
| Web portals | Отдельный короткий free cut | ad/rev share портала | Reach, метрики и wishlist funnel, не основной P&L |

Цена $10–15 за полную игру **по смыслу верна**, но для Steam polished 1.0 нижняя половина диапазона
слишком осторожна. Прямые и смежные premium-аналоги стоят $19.99–29.99; более высокая Steam-цена
оставляет место для launch discount, региональных цен и сезонных скидок. Для web/mobile $12.99–14.99
остаётся хорошей точкой входа.

### Где должен стоять paywall

Не на случайной неделе и не в момент, когда игрок уже нажал “сыграть матч”. Правильная точка —
**после полноценного season recap**:

1. пролог быстро формирует именно эту девочку и учит тезису игры;
2. первый сезон даёт хотя бы один осмысленный турнирный и финансовый выбор;
3. игрок видит итог года, стоимость и следующий открывающийся горизонт;
4. кнопка “Continue her career” предлагает permanent unlock;
5. тот же save без конвертации продолжается в полной игре.

Это должна быть законченная бесплатная глава на 60–120 минут, а не затянутый tutorial. Если первый
сезон по данным playtests не показывает матч, экономическую боль и эмоциональную развилку, нужно
менять первый сезон, а не переносить paywall механически.

### Что нельзя продавать

- силу, талант, форму, восстановление или лучший шанс победить;
- пропуск ожидания, потому что ожиданий в premium-игре вообще не должно быть;
- “честный” результат матча или право переиграть неудобный исход;
- внутриигровую валюту, построенную вокруг искусственного дефицита;
- подписку до появления реальной регулярной услуги.

Это не только этика. Tennis Rising Star показывает коммерческий риск: когда энергия и покупки стоят
рядом с поражениями, игрок приписывает монетизации даже честную сложность.

### Вторичная выручка — только после product-market evidence

1. soundtrack / digital artbook / supporter pack без игрового преимущества;
2. крупный самостоятельный content DLC: мужской тур, историческая эпоха или новый региональный путь;
3. platform deals, bundles, Apple Arcade-подобные каталоги и порты;
4. лицензирование формата или движка только после того, как сам Ties Break доказал аудиторию.

Косметический магазин и “season pass” не соответствуют масштабу команды и не нужны для базовой
экономики.

## Unit economics: сценарий, а не обещание

Для разговора с инвестором полезнее показать прозрачную модель, чем один красивый revenue forecast.
Ниже рабочее допущение:

- Steam list price: $17.99;
- blended consumer price после региональных цен и скидок: около $14;
- developer receipts после доли площадки, косвенных налогов, возвратов и payment leakage: около 60%,
  то есть **$8.40 на paid unit** до налога на прибыль и recoup инвестора/издателя.

| Paid units | Consumer spend при blended $14 | Developer receipts при $8.40/unit |
| ---: | ---: | ---: |
| 3,000 | $42,000 | $25,200 |
| 5,000 | $70,000 | $42,000 |
| 10,000 | $140,000 | $84,000 |
| 25,000 | $350,000 | $210,000 |
| 50,000 | $700,000 | $420,000 |

При том же допущении денежный break-even выглядит так:

| Cash budget | Paid units до cash break-even |
| ---: | ---: |
| $15,000 | ~1,800 |
| $40,000 | ~4,800 |
| $65,000 | ~7,800 |
| $105,000 | ~12,500 |

Эти числа не прогнозируют продажи. Они показывают, почему проект может быть хорошим небольшим
инвестиционным кейсом и плохим классическим VC-кейсом одновременно. При низкой серверной себестоимости
несколько тысяч покупателей имеют значение; для venture return одного premium title недостаточно.

### Какой инвестиционный инструмент подходит

- **Лучший fit:** небольшой milestone-based project investment, grant или publisher advance с
  понятным recoup/revenue share.
- **Правдоподобный ask сейчас:** $30–60k на demo-ready → market-ready 1.0; $60–120k, если в сумму
  входят founder runway, несколько платформ, полноценная локализация и маркетинговый запуск.
- **Плохой fit сейчас:** большой equity seed под обещание одного premium title.
- **Когда появится VC-логика:** только если доказана повторяемая sports-sim platform — несколько
  видов спорта, общая технология, recurring content и команда. Это другая стадия и почти другая
  компания.

## Путь от текущего MVP до коммерческого продукта

Этапы — gates с измеримым результатом, а не обещание календарных дат.

### Gate 0. Зафиксировать коммерческий contract — 1–2 недели

- определить одну аудиторию первой версии и одну store promise;
- утвердить free chapter, цену и список того, чего в 1.0 не будет;
- определить funnel: landing → start → first match → week 4 → season recap → unlock/wishlist;
- утвердить target platforms и порядок: web/Steam раньше mobile;
- завершить trademark clearance для названия перед расходами на продвижение.

**Выход:** одна страница product contract, pricing hypothesis и метрики; никакого расширения scope
без явного обмена на время/деньги.

### Gate 1. Сделать demo-ready vertical career — ориентир 6–10 недель

- построить ускоренный пролог 6–14 как серию значимых сцен, не 416 пустых недель;
- добавить минимальный, но системный psyche/bond/burnout layer;
- превратить первые 30 минут в игру, а не анкету;
- отполировать pacing “до следующего решения” и season recap;
- гарантировать, что первый сезон показывает match spectacle, семейные деньги и дочь как человека;
- сохранить детерминизм и миграции старых careers.

**Выход:** бесплатная глава с началом, кульминацией и честным continuation hook.

### Gate 2. Доказать demand до большого production spend — 4–8 недель наблюдения

- 20–50 структурированных внешних playtests на фиксированных builds;
- публичная web demo и Steam page;
- короткий portal experiment, если onboarding выдерживает быстрый web traffic;
- собирать только consented/minimal events или использовать dashboard площадки;
- измерять completion и willingness to pay, а не лайки разработчику.

Минимальный dashboard:

| Метрика | Что она отвечает |
| --- | --- |
| Start rate | Понятен ли hook до игры |
| First-match rate | Доживает ли onboarding до hero feature |
| Week-4 / season completion | Работает ли недельный loop |
| Median session / return | Есть ли привычка, а не разовый curiosity |
| Demo → wishlist / purchase intent | Есть ли коммерческий спрос |
| Refund / crash / save-loss reports | Достаточно ли качество для premium |

**Выход:** решение продолжать, менять первый час или сужать production budget.

### Gate 3. Добавить platform shell — ориентир 3–6 недель

- Steam/desktop wrapper spike и выбор Tauri/аналогичного тонкого shell, а не автоматический Electron;
- entitlement interface: `demo | full | dlc[]`;
- Steam purchase ownership, achievements и cloud-save adapter;
- web checkout через merchant of record и восстановление покупки;
- mobile billing adapter только после PC/web validation;
- demo save продолжает жить в full build без fork схемы.

**Выход:** одна игра, несколько platform adapters, ни одного store API внутри engine.

### Gate 4. Commercial production — ориентир 2–4 месяца

- финальный UI/mobile/a11y pass и device matrix;
- баланс-кандидат, полный career bench и external QA;
- music/SFX/content pass;
- локализация выбранного объёма и LQA;
- capsule, screenshots, trailer, press kit и store copy;
- build id, tags, changelog, release checklist и rollback;
- support process и privacy/terms для тех каналов, где появились платежи/analytics.

**Выход:** release candidate, который можно назвать по build id, воспроизвести и откатить.

### Gate 5. Launch

- demo/festival/wishlist beat до релиза;
- согласованный web + Steam launch, mobile позже;
- первые патчи исправляют defects, а не меняют экономику в панике;
- DLC/ATP/ports открываются только после retention, reviews и unit economics.

## Архитектура: что меняется, а что нет

Тезис “пока игра single-player offline, ничего фундаментально менять не нужно” — правильный.
Коммерциализация добавляет оболочку вокруг ядра, а не сервер вместо ядра.

### Сегодня

```mermaid
flowchart LR
  UI["Vue / Pinia UI"] --> P["Typed protocol"]
  P --> W["Web Worker — authoritative WorldState"]
  W --> E["Deterministic TypeScript engine"]
  W --> S["IndexedDB saves"]
  S --> F[".tsave export / import"]
  SW["PWA service worker"] --> UI
```

Это уже правильная separation line. UI не владеет симуляцией; визуализация читает match record и
не влияет на результат; сохранения и RNG versioned.

### Коммерческая 1.0

```mermaid
flowchart LR
  Shell["Platform shell"] --> UI["Vue / Pinia UI"]
  Shell --> Ent["Entitlement adapter"]
  Shell --> Plat["Steam / Web / Mobile services"]
  UI --> P["Typed protocol"]
  P --> W["Web Worker"]
  W --> E["Deterministic engine — unchanged"]
  W --> Store["Storage adapter"]
  Store --> IDB["IndexedDB"]
  Store -. optional .-> Cloud["Steam / opt-in cloud"]
  Tele["Consent-based telemetry adapter"] -. events only .-> UI
  Backend["Tiny entitlement/sync backend"] -. web purchase only .-> Ent
```

### Четыре новых границы

1. **Entitlements.** Engine не должен знать о Stripe, Steam или App Store. UI спрашивает capability
   `canContinueCareer`; platform adapter отвечает. Право покупки живёт вне save, иначе save можно
   превратить в чек или сломать при переносе между платформами.
2. **Storage.** IndexedDB остаётся baseline. Steam Cloud или opt-in cloud — второй adapter поверх
   того же versioned save envelope, а не новая модель мира.
3. **Telemetry.** Никакой выгрузки save, имени или даты рождения. Только минимальные события воронки
   с согласием или platform dashboard. Адаптер должен полностью выключаться.
4. **Platform services.** Achievements, overlay, billing и store ownership не импортируются в
   `src/engine`; они живут в shell/integration modules.

### Нужен ли backend?

| Сценарий | Backend |
| --- | --- |
| Steam premium, локальные saves | Не нужен для gameplay; Steam подтверждает ownership |
| itch/downloadable premium | Не нужен; площадка раздаёт build |
| Mobile permanent IAP | Не нужен для simulation; receipt validation можно добавить на краю |
| Прямая web-оплата с восстановлением на другом устройстве | Нужен маленький entitlement service |
| Cloud saves между устройствами | Нужны identity + sync либо platform cloud |
| Leaderboard / асинхронное PvP | Нужен backend и модель доверия/anti-cheat |
| Real-time multiplayer | Потребуется уже другая архитектура; это не 1.0 scope |

Важно принять ограничение: полностью client-side web paywall нельзя сделать неуязвимым для piracy.
Можно разделить demo/full bundles и выдавать подписанный permanent entitlement, но нельзя превратить
браузер в защищённую консоль. Для single-player premium разумная цель — удобная покупка и честное
восстановление, а не дорогая серверная DRM.

### Save-архитектура при paywall

- demo и full используют одну schema и один `careerId`;
- entitlement не мигрирует вместе с world state;
- save из более полной версии должен давать понятную ошибку/режим чтения, а не повреждаться;
- premium assets можно докачать после покупки, но купленная игра должна затем работать offline;
- service worker обязан корректно обновлять demo/full caches без потери IndexedDB;
- cloud conflict решается revision/CAS, не “последний upload молча победил”.

## Что именно является moat

Не secrecy исходников и не backend lock-in. Защита проекта — сочетание:

- необычной parent POV и тона;
- многолетней детерминированной модели карьеры и откалиброванной экономики;
- безопасной совместимости сохранений;
- визуального point-by-point матча;
- массива контента, исследований и balance harness;
- бренда “платёж не меняет шанс победы”;
- скорости итерации и близости к аудитории.

Basketball GM подтверждает жизнеспособность source-available подхода: публичный код может быть частью
доверия, а лицензия запрещать конкурирующее распространение.

## Риски, которые следует назвать первым

1. **Прямой tennis-management рынок небольшой.** Нельзя строить base case на объёмах Football
   Manager или Retro Bowl.
2. **Уникальный parent hook ещё не доказал западный спрос.** Raising sims показывают соседний рынок,
   но не гарантируют перенос.
3. **Первый час сейчас важнее ещё одной глубокой таблицы.** Без пролога и psyche игра хуже продаёт
   собственное отличие.
4. **Discovery — главный коммерческий риск.** Premium indie не масштабируется предсказуемо paid UA;
   нужны demo, festivals, creators и shareable stories.
5. **Название требует clearance.** Рядом существует TIEBREAK — официальная ATP/WTA-игра; до крупных
   расходов надо проверить mark и сделать “Ace Parent” самостоятельным отличительным элементом.
6. **Release operations ещё не 1.0.** `package.json` остаётся v0.1.0; нужны build ids, tags,
   changelog и поддерживаемый release process.

## Формулировка инвестиционного тезиса

> Мы не обещаем построить теннисный Fortnite. Мы уже снизили технический риск: полная офлайн-карьера,
> честная экономика, детерминированные матчи и безопасные долгие saves работают. Инвестиция покупает
> не исследование “можно ли это сделать”, а переход от сильной simulation alpha к продаваемому
> premium product: первый час, эмоциональный слой, market validation, platform packaging,
> localization и launch. Благодаря отсутствию игровых серверов проекту не нужен массовый объём,
> чтобы окупить небольшой бюджет. Upside возникает, если пересечение sports management и
> parent-raising расширит игру за пределы узкого tennis-manager рынка.
