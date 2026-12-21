---
type: decision-log
status: current
area: governance
canonical: true
last-reviewed: 2026-08-26
---

# Design decisions log

## Current truth

- This is the chronological owner-decision record; the newest applicable explicit decision wins.
- Decisions express product and working intent. Current code and tests still define shipped
  behavior, and any divergence should be reported rather than silently reconciled.
- Use [the context index](context-index.md) to load only the decision area relevant to a task.

Owner decisions, newest last. Working agreements – revisit explicitly, don't silently drift.

<!-- BEGIN GENERATED: current-decision index – `npm run decisions` -->

## Where the current answer lives

**Generated** by `npm run decisions` from the headings below – 184 dated entries, newest 2026-12-21. Do not hand-edit this block; `npm run decisions:check` fails when it is stale.

This is a ROUTE, not a ruling. "Current" means the newest entry in that area – open it and read the
entry itself, which is the record. An entry can revise part of an earlier one without replacing it,
and the area column is a hand-maintained keyword map (see `scripts/decision-index.mjs`), not a claim
the owner made. Nothing below the block has been edited: the archive is append-only and stays exact.

| Area | Entries | Current entry | Date |
| --- | ---: | --- | --- |
| age-and-eligibility | 4 | [⭐⭐ THE AGE-ELIGIBILITY RULE BINDS THE FIELD, NOT THE KID ALONE](#19082026---the-age-eligibility-rule-binds-the-field-not-the-kid-alone-waveround22) | 2026-08-19 |
| calendar-and-season | 4 | [ROUND 31: THE DRAW BECOMES A FACT, AND THE DECLINE GETS A VOICE](#31082026--round-31-the-draw-becomes-a-fact-and-the-decline-gets-a-voice) | 2026-08-31 |
| coach-and-staff | 7 | [FOURTH BATCH: THE SUPPORTS' REFUSALS BANK LIKE THE COACH'S, AT THEIR OWN SCALE](#02102026--fourth-batch-the-supports-refusals-bank-like-the-coachs-at-their-own-scale) | 2026-10-02 |
| college | 17 | [THE COLLEGE WAVE'S SEVEN, RULED IN ONE LINE: «ПО ТВОИМ РЕКОМЕНДАЦИЯМ»](#24092026--the-college-waves-seven-ruled-in-one-line-по-твоим-рекомендациям) | 2026-09-24 |
| economy-and-money | 17 | [THE TARIFF IS HIS LEVER: J 1-2-3, W BY STAGE, THE SHOOT PAYS PER DAY](#02102026--the-tariff-is-his-lever-j-1-2-3-w-by-stage-the-shoot-pays-per-day) | 2026-10-02 |
| general | 40 | [THE REPO TIDY](#07122026--the-repo-tidy) | 2026-12-07 |
| injury-and-condition | 3 | [RECOVERY VARIANT C: THE PRO TOUR GRINDS HARDER, JUNIORS UNTOUCHED](#22082026--recovery-variant-c-the-pro-tour-grinds-harder-juniors-untouched) | 2026-08-22 |
| kid-life-and-school | 1 | [School ends, and "training doubles" did not survive the check](#2026-08-05--school-ends-and-training-doubles-did-not-survive-the-check-featschool-ends-at-18) | 2026-08-05 |
| life-and-morale | 13 | [THE FORM WAVE IS RULED IN ONE PASS (O1–O8), AND THE PSYCHOLOGIST TURNS OUT TO WORK BY CALL](#16092026--the-form-wave-is-ruled-in-one-pass-o1o8-and-the-psychologist-turns-out-to-work-by-call) | 2026-09-16 |
| narrative-and-endings | 2 | [The rose stops reading as a verdict](#2026-08-11--the-rose-stops-reading-as-a-verdict-waveflags-grant) | 2026-08-11 |
| process-and-git | 37 | [ROUND 54: «СТРОИМ» ON STEPS 2–8](#19122026--round-54-строим-on-steps-28) | 2026-12-19 |
| product-and-scope | 8 | [LOCALIZATION: THE NINE QUESTIONS RULED, PLUS THREE ORDERS – THE STACK LANDS WITH THE INTAKE](#07102026--localization-the-nine-questions-ruled-plus-three-orders--the-stack-lands-with-the-intake) | 2026-10-07 |
| ranking-and-ladder | 10 | [ROUND 46 OPENS: THE LADDER TARGETS, HOUSE INFLATION, NO IN-BROWSER LLM, THE EVENT PICTURES, AND THE SUCCESSION SEED](#05102026--round-46-opens-the-ladder-targets-house-inflation-no-in-browser-llm-the-event-pictures-and-the-succession-seed) | 2026-10-05 |
| saves-and-schema | 5 | [PROTECTED ENTRIES: THE COUNTER BEFORE BOOKING, THE EXACT REFUND, NO WAITING FOR A SCHEMA MOVE](#21122026--protected-entries-the-counter-before-booking-the-exact-refund-no-waiting-for-a-schema-move) | 2026-12-21 |
| simulation-and-balance | 8 | [THE FEEDBACK CHANNEL BUILT, AND THE SHARE TYPE MEASURED RATHER THAN GUESSED](#30092026--the-feedback-channel-built-and-the-share-type-measured-rather-than-guessed) | 2026-09-30 |
| ui-and-copy | 6 | [THE SECOND MORNING BATCH: FONTS GO, COPY RULINGS, TWO EMBEDS](#10102026--the-second-morning-batch-fonts-go-copy-rulings-two-embeds) | 2026-10-10 |
| world-and-field | 2 | [⚠⚠ THE LIVE PROFESSIONAL TABLE, CORRECTED: WINNINGS REPLACE A SHARE OF THE BOOK](#19082026---the-live-professional-table-corrected-winnings-replace-a-share-of-the-book-waveround22) | 2026-08-19 |

<!-- END GENERATED: current-decision index -->

## 2026-07-22 – Initial concept round

**Match presentation**
- Viewing modes: **skip (instant result) / key points (30–60 s) / full match (2–3 min)**, with speed control. Digital-ADHD-aware: full match is capped at ~2–3 minutes, not 15.
- **Between-set coaching is gated by setup**: only available if the parent *is* the coach (Bublik-style). With an academy/pro-coach setup (Sharapova-style), the parent watches like a real parent.
- **Shouts from the stands** in key points: yes, engagement feature; affect morale at most (maybe nothing – deliberately uncertain, like real life).

**Campaign**
- Childhood (age ~5–14) = **accelerated prologue** (fast ticks, a few defining choices), detailed weekly simulation from junior age (~14–16+). Possibly offer start-age choice later (5–6 / 12–14 / 16).
- Full run = one child's whole career, to retirement (~30–35) or career-ending injury.
- Restart choice on failure/end: start fresh **or "raise a new star"** (second child meta).

**Gender / tours**
- Leaning **WTA-first** (the reference game has boys only – differentiation). Keep everything data-driven so the second tour is content, not code.

**Realism**
- Real currencies and real orders of magnitude for costs/prizes.
- Start country: **any, player's choice** (emoji flags), affects starting conditions (federation strength, costs, calendar distance).
- Tournament/organization names: **fictional but recognizable** analogues (ITF/ATP/Grand Slams are trademarks).

**Parent role**
- Parent is a **full character**: own job/income/time budget (work more = more money, less presence). Helps land first equipment contracts (racket/apparel product deals).

**Platform**
- Sim core: pure JS, framework-free, runs in a Web Worker (decided regardless of UI layer).
- UI layer: owner prefers vanilla JS (scaling experience from Tense Titans), knows Vue; final call pending tech research.
- Hosting: GitHub Pages, offline-first PWA.
- Language: **EN only** for now.
- Monetization: **none at launch**; later DesktopDrift-style ad hooks at match/season end. Design the hook points early, keep them dormant.

## 2026-07-22 – Stack confirmed, Phase 0 built

- **Stack approved by owner**: Vue 3.5 + Pinia + Vite. TypeScript chosen by Claude (delegated): "boring TS" style — strict mode, no generic gymnastics/enums/decorators; types exist to document the save schema and engine parameters, not to show off.
- **Cloud backup**: Google Drive (appDataFolder scope, client-side OAuth) accepted as an *optional, opt-in* backup channel — backlog, after MVP. Export/import to file stays the baseline; portal cloud saves also optional per-portal.
- **Google Play (future)**: via TWA (Bubblewrap/PWABuilder). It's real Chrome under the hood — same memory profile, but storage persistence is solid there (no Safari ITP) and it gives a store presence. Doesn't help iOS; not a reason to change architecture now.
- Phase 0 skeleton shipped: worker-owned world, deterministic seeded sim, IndexedDB save slots (gzip + SHA-256 + 3-slot autosave rotation), export/import `.tsave`, PWA (installable, offline precache), CI workflow for GitHub Pages. 17 unit tests green; browser-verified end-to-end incl. determinism replay.

## 2026-07-22 – Phase 1 gate notes (engine conventions)

- Delivery model confirmed by owner: architect (Fable) writes contracts/specs + gates; implementation by Opus/Sonnet subagents, strict TDD.
- Hold/breaks convention: a set tiebreak counts as one game that is neither hold nor break (7-6 set = 12 regular service games); `breakPointsFaced` counted per point (box-score convention).
- `contextOf` stays the sole authority for set/match-point flags; the engine's guarded fast path (probe only on game points at ≥5 games, or in tiebreaks) is protected by a byte-equivalence test replaying full matches through pure `contextOf`.
- Momentum is UI-visible but math-subtle by design: measured on/off effect ≈ 0.0001 on equal players; composure 0→100 swings ≈ 53/47 — matches the Klaassen–Magnus evidence.
- Icons: `public/ball.svg` (owner-supplied) is the canonical mark — favicon + in-app; PNGs for manifest are generated in its style via `npm run icons` (transparent any + dark maskable/apple).

## 2026-07-22 – Phase 2 gate notes (visualization)

- Playback reality: full match at 1× ≈ 3.5–7 min (mean ≈ 167 points; physics of per-shot timings). Resolution: UI defaults to **2× speed and 'key' mode** — full playback lands in the owner's 2–3.5 min target, 1×/4× remain a choice. Spec band updated to the honest [100, 470] s at 1×.
- Rally realism rulings: symmetric ±1 parity fix-up (≤4-shot share 0.556 on ATP hard, clay 6.2 > grass 4.4 mean shots), double faults decided before the first-serve draw at 0.09 conditional (df ≈ 3.4% of service points — real tour range). Rallies are presentation only, generated from `seed#pointNumber`, provably consistent with engine outcomes.
- `MatchViewer` props extended beyond the one-prop contract: `match, playerA, playerB, surface` (names/surface live in neither AnnotatedMatch nor MatchResult). Accepted; consider folding players+surface into AnnotatedMatch when the career screen arrives.
- Owner-supplied character art appeared in `public/images/fem-euro-brunnet/` (archetype × age-stage × emotion naming, ~37 MB source PNGs). Excluded `images/**` from the PWA precache (install stays ~140 KB); art loads on demand. TODO later: content pipeline to compress/downscale portraits (webp, ≤512 px) before shipping.

## 2026-07-22 – UI detour (owner-directed)

- **Mobile-first, landscape court**: court is horizontal (net = vertical center line), full panel width, aspect 2:1 — saves vertical space like the reference. Surfaces differ in play AND look (already in engine: grass serve +1.5 pp & aces ×1.5, clay −1.5 pp & ×0.6, rally length clay > hard > grass; renderer tints per surface).
- **Screen structure**: onboarding (full-screen) → 5 bottom tabs: Home (week loop), Play (matches), Kid (profile/portrait, later skills), Money (funds, later ledger), More (saves, new career, about). Auto-load most recent save on start.
- **Onboarding = identity + circumstances, NOT point-buy stats.** Owner-approved design: numeric stats never appear at creation; talent is discovered, not configured. Three future layers: hidden talent roll with hints (Phase 4), childhood-prologue choices shaping stats (Phase 6), traits/perks (Phase 4+). The only build-identity pick at creation is **play style** (aggressive / counterpuncher / serve-first / all-court) — an inclination that weights future growth, save schema v3.
- **Asset canon**: owner pngquant-compressed all portraits (`-fs8.png` suffix, 37→22 MB) and named the adult set (adult-norm/sad/serious/tired + jun-happy/sad/norm/injury) — portrait naming scheme: `{archetype}-{age-stage}-{emotion}`. Kid screen uses jun-norm.

## 2026-07-22 – Detour follow-ups (owner feedback round 2)

- Desktop: tab bar constrained to the 520 px content column (rounded top corners ≥560 px) — was full-window.
- After onboarding the shell now always lands on Home (was: whatever tab was active before reset, i.e. More).
- **Avatars**: face crops from each age-stage `norm` portrait live in `public/avatars/{jun,adult}.png` (256², sips crop offsets: jun 445/165 @340, adult 560/120 @320 from the 1254² sources; regenerate on new art). Header layout = avatar (round, accent ring), then name. Avatars sit outside `images/` so they ARE precached.
- Home-screen redesign proposed to owner (Tennis Star hub as reference, honesty-adjusted); pending owner feedback before Phase 3.

## 2026-07-22 – Name decided + Home hub direction (owner round 3)

- **Name: "Ties Break: Ace Parent"** (full, stores/web) / **"Ties Break"** (short, app icon/screen). Owner's pick; the pun stack: tiebreak + family ties breaking + ace parent. Originated from the owner's own art easter eggs. Manifest/index/docs updated; GitHub repo + Pages will use the new slug.
- **Play tab → Season tab** (📅): matches come from the calendar (tournament entries), not from a bare "play" button; exhibition demoted to "Friendly match" inside Season.
- **Weekly time allocation** (owner: "80-20, 70-30"): `WeekPlan {train, rest}` in save schema v4, presets Grind 85/15 · Balanced 75/25 · Light 60/40; affects weekly spend (factor 0.55 + 0.006·train) and log flavor now; real effects (growth/fatigue/injury/burnout) land in Phases 4/6. RNG draw-count invariance preserved (plan changes never alter draws per tick).
- **Next week** = the one big button (sticky above tabs on Home): resolves the planned week instantly — no timers, ever.
- Home hub v2 per approved mockup: player card with Coach's-eye quote (by play style) instead of an Overall number; season-tier strip; This-week card with plan presets + planned-spend range; news feed with typed emoji.

## 2026-07-22 – Owner Q&A round (19 items, all approved)

1. **Seed**: removed from onboarding (always generated); shown in More for sharing/repro.
2. **Kid tab** → named after the kid (tab icon = stage avatar); **Team card** (coach, later physio) lives there.
3. **Ages**: 5 stages per the art (5-7 / 11-12 / 18 / 28 / 35). Stages 1-2 = accelerated prologue (Phase 6); weekly detail from ~13-14. START_AGE=14 is a Phase-0 stub, not a decision.
4. **News = events/milestones; Money = ledger.** Log becomes structured events `{type, week, data}` (Phase 3). Old items collapse into season digests; flagged milestones persist → gallery.
5. **Fast-forward = 1 month (4w) with auto-stop on events** (tournament, deadline, injury…). «52» becomes a dev tool in More.
6. **Header money pill taps through to Money**; the Money tab slot will later become Stats/World (when Phase 3 has content for it).
7. **Saves**: one visible autosave (2 generations under the hood — iOS corruption insurance, "Restore previous") + named manual saves; confirm popups on Load/Delete/Overwrite.
8. **Gallery ("Moments")**: significant events generate posts (stage×emotion art + caption + age). In-game Instagram; also the archive for pruned News. Phase 6 (framework earlier).
9. **Career profiles**: saves get careerId; More lists careers (name, photo, age, week) with per-career saves; new career never evicts another's. Must land BEFORE Phase 3 world data. Popup copy made honest.
10. **Match viz polish** (mini-package): player dots run to the ball on both axes, server highlight, real side changes (odd games + every 6 TB points) with a beat.
11. **Radar chart** (Phase 4): axes without numbers; contour sharpens as coach confidence grows (fog-of-war stats) — radar that respects "talent is discovered".
12. **Match results commit before playback** (Phase 3 resolves the week first; viewing is optional cinema). **Replays = {seed, players, opts} ≈ 100 bytes** — store freely, shareable links later.
13. Dependency graph (mermaid) added to plan.md, maintained.
14. **Weather** (Phase 3/4 backlog): rain on outdoor (reschedule → fatigue), heat (stamina weight), wind (both p toward mean); indoor/outdoor flag on events.
15. **Age curves for accuracy/power**: junior shot-level data barely exists; we generate our own age-based parameter curves, calibrated via our test harness (Phase 4).
16. **Birth month = relative age effect** (real phenomenon): onboarding pick; temporary edge/deficit in age-group cohorts, fades toward the pro tour (Phase 4/6).
17. **Mom or dad** at onboarding: tone presets for event texts and later dialog options (Phase 6); both loving, no caricature. Parent art needed.
18. **Spacing discipline**: 4/8/12/16/24 scale; outer gaps ≥ inner gaps. Applied as a pass in the next UI package, then a standing rule.
19. **Levers change as she grows** (core principle): childhood = direct training control → juniors = choosing people (coach prefs = build-by-proxy), calendar, money → adulthood = influence through relationship (advice acceptance scales with trust), finances, legacy. Every lever taken away is replaced by a new system. This arc IS the game.

## 2026-07-23 – Git process (owner directive, permanent)

**Nothing is ever committed or pushed to `main` by Claude/agents.** All work happens on feature branches (`feat/…`, `fix/…`, `chore/…`); after the architect gate, the owner reviews and merges the PR himself. `main` = production (Pages deploys on push to main), so the owner's merge IS the release. `ci.yml` runs tests+build on every PR so review starts from a green check.

## 2026-07-23/24 – Round 5 (owner playtest to W53, 37 items)

- **"Points bug" was best-6 opacity**, not math: summary events now show the effective ranking delta; Kid screen lists the six counting results; regression tests replicate the owner's exact numbers.
- Career's first event ≥ W3 (no born-closed deadlines). Off-season = last 3 weeks of each year (maps to Dec 15–Jan 4 of the real-date epoch, career start Mon Jan 6, 2031) with a Season wrap-up milestone.
- **Sound was globally mute**: the audio unlock was gated on the viewer Play button while matches autoplay; unlock now arms on the first click anywhere. Quiet app-wide button clicks (vol 0.25).
- Tournament flow: pre-splash on serious art, full-draw view (winner-first scores), champion/runner-up(silver-framed serious)/eliminated finales; MatchViewer live mode drops Restart.
- **App identity: the owner's logo** (girl's face close-up) replaces the ball across all PWA icons — "мы не теннис, а сторител про девчушку". Typography: Sora headings / Manrope body, self-hosted.
- Header avatar mirrors her state (win→happy, loss→sad, else norm) until Condition exists (Phase 4).
- Class-flavored weekly costs v1 (working: no video analysis, ×0.8; wealthy: physio/massage, ×1.25) — full economy rework stays Phase 5. Parent income added earlier in the round (800/450/200 per week).
- Owner shipped the FULL life-arc art: jun/teen/young/adult/milf × emotions + bride/funeral/graduated/retired/farewell (35 jpeg sources in art-src; all served as webp).
- Balance snapshot at W53: working $953, middle $12.9k, wealthy $128k (+8k/yr — needs a sink). **Accepted direction**: academy invitation (~$55k/yr) as the wealthy sink; scholarship-chance event for working/middle after a strong season with a hard family choice (Phase 5).
- Backlog additions: player-uuid friendly exchange (offline PvP), vacations as a class differentiator affecting recovery (Phase 4/5), relationship/trust UI (Phase 6), attend-vs-watch-on-TV parenting mechanic — shouts only work in person, "кричите в телевизор сколько хотите – её там не слышно" (Phase 6), equipment wear line-items (Phase 5).

**Fairness principle (brand-level)**
- Never rig outcomes against the player. The reference game's most damaging reviews are about pay-to-win rubber-banding ("if you pay, you win"). Transparent, deterministic-ish sim math is a marketing feature.

## 2026-07-23 – Round 4 quick fixes (`fix/quick-round4`)

- **Art format**: all raster art ships as webp (longest side ≤ 512 px, quality 82); SVG stays SVG. PNG sources are kept in git under `art-src/` (not served) and re-encoded via `npm run art`. See docs/specs/round4-quick.md for the full round-4 item list (schema v7, golden saves, parent income, surnames, PWA update prompt, sticky header, Home rank card).

## 2026-07-24 – Phase 4/5/6 design decisions (captured in discussion)

- **Экономика – философия «больно, но можно»**: давление фиксировано, КЛАПАНЫ зарабатываются
  игрой. Клапаны по фазам: (1) продуктовый спонсор по рангу [round-7, done]; (2) грант федерации
  рейтинг-зависимый отзывной [Ф5]; (3) работа родителя, больше смен = деньги, меньше присутствия
  [Ф5]; (4) академия-стипендия ПРОГРЕССИВНАЯ (working ~80% покрытия, middle ~50%, wealthy
  неприемлемо – обратно пропорц. достатку, реально: ITF GSDF / федерации / IMG) [Ф5]; (5) инвестор
  за % [Ф5]; (6) призовые с ITF/Futures ~16 лет [Ф5+]. Провалил сезон → долина смерти → рестарт, но
  игрок всегда видит недостижимый рычаг.
- **UI-ручки кошелька** [follow-up после round-7 эконом-прохода]: секция Budget – тир экипировки
  Budget/Standard/Premium per категория (бэкграунд = дефолт, игрок override), тренер едет с ней/нет
  (−форма/мораль), физио вкл/выкл (риск травмы), ближние турниры лететь/ехать. Бэклог доп.расходов:
  физио+медстраховка ~$400/мес, S&C-тренер, психолог, реабилитация травм (Ф4), репетитор,
  межд.выезды, взносы федерации.
- **Система случайных событий** [каркас = опенер Ф4, контент Ф4/6]: недельный бросок из
  purpose-scoped RNG (seed:life:week, ноль основных бросков, реплей-safe); крутилка
  eventChancePerWeek (~8% дефолт, потом ползунок сложности); взвешенная таблица, эффекты в ОБЕ
  стороны {деньги/мораль/кондиция/готовность}, часть = мини-развилки родителя; двусторонние
  (+подарок/клиник/скачок роста, −простуда/кража/поломка/школа). ФЛАГМАН – сломанная в сердцах
  ракетка: триггер серия поражений × низкая мораль × нет психолога; эффект трата+провал
  морали+развилка родителя (обнять/надавить/выходной → мотивация ИЛИ сломленность). Полная версия
  Ф6.
- **Выбор стартового возраста** [Ф6, детский пролог; НЕ добавлять мёртвое поле сейчас]: онбординг
  «С 6 – весь путь / С 12 – юниорский подъём / С 16 – сразу в бой», 14 = дефолт. Лестница ворот:
  академии ~12, Tennis Europe U12, ITF Juniors 13-14, ITF World Tennis Tour (призовые) 15-16, профи
  17-18. Младшие стадии = упрощённая логика (нет турниров, формирующие выборы, ускоренные тики),
  формируют потолки.
- **Арт-стадии по возрасту** (канон владельца, УТОЧНЁН 27.07): **jun <11, young 11-16, teen 17-22,
  adult 23-30, milf 31+**. Прежняя запись (jun <12, young 12-15, teen 16-22, adult 23-28, milf 29+)
  расходилась с кодом по трём границам из четырёх; владелец подтвердил цифры выше, и они же стоят в
  `portraitStage()` с тестом на весь диапазон. Граница young опущена до 11 под будущий детский
  пролог. ВАЖНО: старт 14 = young (не jun); онбординг-кадр «первый раз на корт» остаётся jun
  намеренно, как флешбэк. Портрет = стадия(ageYears)+эмоция(состояние) — ПРОВЯЗАНО 27.07, включая
  собственные 256px кропы для adult и milf (до этого adult заимствовал лицо teen). Эмоции:
  norm/happy/sad/serious/injury/tired/**angry** + вехи bride/funeral/graduated/retired/farewell/
  pregnant-early/pregnant-last. `angry` есть как тип и как арт, но НИЧТО его пока не выбирает —
  триггер сознательно не придуман, см. открытый вопрос.

## 2026-08-04 — W2-ENDINGS: what got MEASURED, and the two places the measurement changed the design

Implementation record for career-contract-v1.md §4/§9. The contract is the decision; these are the
numbers it turned into, and the two shapes that had to move because the measurement said so. Full
tables: `docs/specs/endings-and-the-album.md`.

- **Bankruptcy's grace window is 12 weeks, not the candidate 8.** Swept over {4,6,8,12,16,24}
  against career-outcome-targets.md's own row (60-80% survival, 14→18) on both bench entry policies.
  8 leaves the reckless parent surviving 62.2%, one seed set away from failing the target; 12 puts
  both policies mid-band (74.4% / 80.0%). It is also three times the reckless policy's median debt
  spell (4w) and a fifth of the careful policy's (60w), and it is exactly the 12-week window the
  Money screen already draws – so the warning phase needed no new surface.
- **⚠ THE CAREER-ENDING INJURY'S PROPOSED RULE WAS UNREACHABLE, not merely rare.** P1's «a fresh
  severe on ≥2 prior major-or-severe layoffs» predicted 1-2%; instrumented over 90 full careers it
  fires **0.0%** – `severe` is 2.5% of injuries and `major` 7.5%, so three of them in one career is a
  coincidence the model cannot produce. Re-aimed to WEEKS LOST (a fresh severe on a body that has
  already lost ≥20 weeks): **7.8%**, median age 31. Physical rather than bookkeeping, and a number
  the epilogue can print.
- **⚠ SLOT 6's CROSSING HAPPENS TO NOBODY, and the copy is written to that.** «Break-even» names two
  events years apart. A WEEK whose prize money beat that week's costs: **46.7% of careers, median
  age 17** – which is where the owner watched his own career cross it. The CUMULATIVE crossing §9.2
  asks the album for – prize money past everything the family ever spent: **0 careers in 180**.
  Prize/spend at the end of a career is a median 8.0%. So the empty page is the COMMON case; both
  crossings are captured as milestones and the empty face carries the week when there was one («one
  week, it paid for itself – and in the end $4,120 won against $61,000 spent»). Honest rather than
  consoling, which is the bar §9.2 sets.
- **All six endings are reachable and benched**: bankruptcy 51.1% (median age 17), plateau 48.9%
  (24), natural 41.1% (38), injury 7.8% (31), and the fork's other two answers on 6/9 seeds each.
  The natural/plateau split is a PLAYER CHOICE and not a game rate, so the bench reports both arms.
- **Album slot 1 is week zero, not «her first entered event»** – a stated departure from §9.2. No
  save can answer the latter (milestones keep only the first INTERNATIONAL entry; events, results and
  bestFinishByTier all lose it), and buying it would have cost a second MilestoneType that no migrated
  save could back-fill honestly.
- **The second career starts from a FRESH capital fork**, not the mother's final balance (§5.6's open
  question, the architect's recommendation taken): carrying the balance is exactly the meta-currency
  §5.6 rules out.
- Supersedes adult-tour-and-endings.md §6 call 3 («no play after the ending, in v1») – contract §5.6,
  05.08, replaced the credits roll with an offer.

## 2026-08-04 – W3-ONRAMP: the AI juniors get the kid's own door

Owner: «Замкнутый круг у ИИ-юниорок - да, надо чинить». Full spec and every measurement in
`docs/specs/ai-w-onramp.md`; the entry it closes is `living-field.md` §8.3.

- **The loop, measured rather than argued.** `feat/field-in-brackets` put 364 derived professionals
  into the canonical W draws against a points-sorted merged table, so every point-less cohort player
  sat at position 364+ of 563 and position-biased entry never reached her. **LIVE W ledger rows: 0.0
  a season, on every seed** – against 3,170 at the wave's own parent commit. The only player in the
  world who could ever hold a W point was the kid.
- **The fix is a HELD SLOT, never a fabricated standing.** A W draw keeps `ON_RAMP.slots` (2 of 32)
  for LIVE players who clear the rung's own acceptance door – `tierFloorOpen`'s W arm asked of a cohort id (`proDoors`). Junior
  points open the entry rung; a professional result plus the rung's rank cut open the ones above.
  `topBandForPercentile`'s ruling that the professional table starts empty for everyone is intact.
- **It is filled AFTER the week is resolved, and that was a measured correction.** The first build
  ran the lottery at draw time, so a held slot could land on a junior the same week's J300 had also
  drawn; `resolveDoubleBookings` then correctly gave her to the higher rung and backfilled the junior
  event **best standing first** – i.e. every held slot quietly UPGRADED a junior draw, ~100 times a
  season. Filling from the players the resolved week has left free makes "one body, one week" true of
  the held slots by construction.
- **The taper is in the rule, not in ten numbers.** Measured per rung: w15–w75 fill both held slots,
  W100 0.38, **and nothing at all above it.** No cohort player walks into a WTA 125 or a major.
- **Her trajectory does not move.** 8 prospect careers × 10 seasons, `--slots 0` vs `4`: events
  entered 21.3 → 20.7 a season, titles 4.2 → 3.9, mean condition 72.0 → 72.2. She is ~15–20 places
  worse in seasons 0–1 (she is genuinely behind more people now) and inside the noise thereafter.
  ⚠ The late career drifts slightly IN HER FAVOUR – best rank reached #209 → #191, and WTA 250 opens
  for 7 of 8 careers instead of 2 – which 8 careers cannot separate from seed luck. Flagged, not
  claimed.
- **The cost is stated, not hidden.** The wave's ledger saving keeps 92% of itself (2,080 → 2,325
  rows against 5,270 before it). C2's restored knee claim is not spent at all: W rows per rival
  0.00 → 0.45 against the 6.79 that broke it, and the cohort's median condition is 95–100 either way.
- **⚠⚠ TWO SIM TRIPWIRES FIRED AND ARE RE-AIMED IN PLACE, AND THIS IS THE PART FOR THE OWNER.** The
  C3 corridor (`fatigue-bench-policy`) went 2.538 → 2.067 against a floor of 2.5, and the domestic
  reach proxy (`econ-reach`) 10 → 4 of 30 against a band floor of 6. Swept against the on-ramp's own
  knob, NEITHER responds to the size of the change (C3 reads 2.538/2.067/1.813/2.067 and reach
  10/4/5/9 at slots 0/4/6/8), so no setting buys them back and tuning to one would be a number chosen
  to make a test pass. C3 goes back to the INVERTED pin its own block uses for a lost corridor (so
  restoring the field's freshness fails the line and brings somebody back); reach keeps both branch
  assertions and re-aims only its drift band, with the sweep as evidence that the band was derived
  from the target's plateau rather than the world's. Full argument in the spec §4f.
- **No schema bump.** The kid's on-ramp latch (`onRampCleared`, v34) is replaced for the cohort by
  `latchOnRamps`' own second proof – a W-track row inside the 52-week window – so the door costs zero
  persisted bytes. `SAVE_SCHEMA_VERSION` stays at 39.

## 2026-08-05 – The wallet that read zero, and the wrap-up's rank line (`fix/wallet-and-wrapup`)

Owner, playing into season 2038 at twenty-one on the W tour, three symptoms on one card. Full
reproduce-then-fix numbers in `docs/specs/wallet-and-wrapup.md`; the rulings, for the log:

- **The rank line follows where she plays, and this is the rule chosen.** His ask: «Это тоже надо
  как-то динамично делать в зависимости от текущего уровня турнира, ну или доминирующего в этом
  году.» The wrap-up now names **the track that carried the most competitive matches this season**
  (`world.seasonRecord`, read at the wrap before it resets), ties broken by the points earned on each
  track and by the ladder's order last, falling back to `activeLadderOf` for a season she did not
  play at all. Matches and not entries, because a result row is award-only and would under-count the
  rung a struggling professional plays most. So a 21-14 W season reads `Professional #288` where it
  used to read *"Unranked – she has not played a Junior Tour event yet."*
- **Nothing was lost and nothing was recovered, because nothing was missing.** `financeWeeks`,
  `careerTotals`, `results` and `seasonHistory` were all correct in his save throughout. Every one of
  the three symptoms is a SCREEN reading a store that cannot answer its question.
- **The event feed's cap is spent by class, and that was the defect.** Ordinary rows are a flow and
  her matches were a protected stock, so the protected class grew until it owned the whole 400 rows
  (382 + 18 = 400 in his save) and every money row was deleted by the tick that wrote it.
  `EVENTS_ORDINARY_FLOOR = 120` bounds it. The radar bench is byte-identical (its horizon is 208
  weeks and cannot see this), and the structural argument is that the radar's confidence COUNT comes
  from durable counters – the feed only ever supplied a per-match rate.
- **No schema bump.** `SeasonSummary` gains `rankTrack?` / `rankInTrack?`, both optional with
  defaulting readers – the `weeksInjured` precedent. `SAVE_SCHEMA_VERSION` stays at 40.
- **⚠ AND THE ANSWER TO «что делают наши тесты и почему не ловят таких вещей»: the caps are the
  untested region.** The two longest careers in the suite (520 and 500 weeks) enter no tournaments at
  all, so the failure mode is unreachable in them by construction; the longest career that actually
  plays is 260-300 weeks and the regime begins around week 430. Our tests only ever looked at young
  careers, and the ones that looked at old careers did not play tennis in them.
  `tests/long-career-ledgers.test.ts` closes it, mutation-verified against all four fixes.

## 2026-08-05 – School ends, and "training doubles" did not survive the check (`feat/school-ends-at-18`)

Owner, from his own playtest, twice: «Школа должна когда-то закончиться, ей уже 21, а тренировки и
прогресс должны удвоиться, соответственно, как мне кажется. Школа уже после 18 вроде не должна быть.»
and, a day later, «и школа с уроками в 22 года всё еще со мной». Full numbers in
`docs/specs/school-ends-2026-08.md` and `docs/research/real-training-hours.md`; the rulings, for the
log:

- **School ends at the end of the school year, and that is his own ruling** – «Конец школы – в конце
  учебного года.» Measured over all twelve birth months it lands at career week **242** (born
  January-August) or **294** (September-December), always on the 1 September the school year turns
  over on, and always at a REAL age between **18.00 and 18.92**. Never before eighteen, never at
  nineteen, so it clears the act-3 fork (`ENDINGS.forkAgeYears` = 19) before that fork is raised –
  she leaves school, then is asked whether to turn professional, which is the order those questions
  come in for a real player.
- **The school calendar was already there and nothing read it.** `kidLife.ts`'s `gradeOf` has
  modelled a 1-September school year with twelve grades since the School tile shipped, and already
  returned "School's done" past the last one. `isExamWeek` was a pure function of the season week, so
  every other surface disagreed with it. The fix is that the rest of the game now reads the one
  calendar that existed rather than a new one being invented.
- **It is a MOMENT, not a flag.** A new `MilestoneType: 'school'` fires the week it happens – "School
  is behind her. From Monday the mornings are hers too." – and joins the album's scroll. The calendar
  drops the eight-o'clock lesson block and the evening homework hour from that Monday (`weekGrid.ts`
  gained the `full-time` band its own header reserved for exactly this decision).
- **⚠ «Тренировки должны удвоиться» is a claim about the world and it is measurably wrong.** He asked
  to have it checked – «это про то, как реальные спортсменки тренируются, на сколько я знаю.
  Проверь.» – and the answer is **1.2-1.4x, not 2x**. The school-age baseline is already high: the
  LTA's own TERM-TIME standard for an 18U girl is 18 h on court + 5 in the gym = 23 h/week, against
  measured professional weeks of 17-23. Every same-institution comparison lands between 1.0x and
  1.6x. What genuinely steps up at eighteen is COMPETITION – the WTA age rule caps a seventeen-year-
  old at 16 events and lifts to unlimited – and more tournaments means LESS training, not more.
- **And the bench agrees for a different reason.** Doubling the load buys **+0.69 peak skill, 0.29 of
  one junior year**, because `docs/specs/skill-model-audit-2026-08.md` had already measured
  realisation at 94% and the dial is fighting over the six points of headroom left. 1.4 buys +0.36.
  The gap between his number and the researched one is a third of a skill point over twenty-four
  seasons. **Shipped at 1.4** – which is `ECONOMY.summerBlock.loadFactor`'s own number, because a
  school-free week in July at sixteen and one in October at nineteen are the same week.
- **⚠ AND THE CONDITION COST IS ZERO, on the ruling.** Charging the summer block's 3 points
  year-round buys **+0.00 skill** at either multiplier and costs **+3.1 weeks in the treatment room
  per career**, five points of mean condition, six at the off-season door and a season's worth of
  entries. A change that makes her more injured BECAUSE she left school is the game punishing her for
  growing up: «мы ни за что не наказываем» governs, and there was nothing on the other side of the
  bill to weigh against it.
- **Schema v43, and the migration is the part he sees first.** The FACT needs no migration –
  `schoolIsOver(week, birthMonth)` is a pure function of two numbers every save has carried – so his
  twenty-two-year-old career is out of school the moment the build reads it. What v43 back-fills is
  the MOMENT: without it the album's scroll has a hole where a life changed. ⚠ v42 is a deliberate
  no-op bridge reserved for a concurrent wave; the merge instruction is written at the rung itself.

## 2026-08-05 – The entry she had already taken (`fix/outgrown-entry`)

Owner, at twenty-two on the W tour: «моя уже 22 летняя выиграла 2 w50 подряд и ее автоматом сняли с
3-го письмом без объяснения причины – я понимаю, что она переросла, но это ощущается очень странно.
Надо поправить.» Full reproduce-then-measure in `docs/specs/honouring-the-entry-2026-08.md`; the
rulings, for the log:

- **An entry already taken is honoured.** In the sport, acceptance into a draw is not revoked because
  your ranking improved between the entry deadline and the tournament: she plays, and it is her last
  event at that level. A rung closing governs what she may enter NEXT – it removes the rung from the
  feed and the offer list, never from her schedule. `releaseOutgrownEntries` is retired.
- **The two ceilings still agree, and now the two sides of the deadline do too.** `outgrewTier` and
  `tierOutgrown` had the same consequence as a release and have the same consequence as no release.
  What went away is the asymmetry a player could actually feel: the PRE-deadline entry was cancelled
  while the POST-deadline one played on (R12-3), so which of two identical commitments survived
  depended on a date he was not thinking about.
- **⚠ THE LETTER WAS THE WORSE HALF, AND HE UNDERSTATED IT.** He said «без объяснения причины». The
  letter he was shown said *"Your withdrawal from the World Tour 50 is confirmed – in time, free of
  charge, and nothing is recorded against her"* – a receipt for a decision he never took, reassuring
  him about the consequences of a choice he had not made. The feed row beside it said *"Withdrew
  from World Tour 50"*, the same misattribution. A letter that cannot say who acted is worse than no
  letter. `releaseEntry` now carries an `EntryReleaseReason` and the desk's paper has a third arm –
  entered / withdrew / **released** – which names the actor first and the cause second.
- **The injury auto-withdraw had been sending that same wrong letter since it shipped**, on every
  W-rung entry a layoff swallowed. It is the one automatic release left, and it is now the released
  arm's whole reachable surface.
- **He did not miss the feed row.** Measured over 76 releases on 90 full careers: the `info` row is
  inside the 60-row snapshot the News list is built from on the week it lands, at +1 and at +4 weeks.
  It reached him; the letter simply contradicted it, and the letter is the surface with the dot.
- **No schema bump.** `EntryLetterTerms` gains `releasedBy?`, additive and optional with a defaulting
  reader – the `wallet-and-wrapup` precedent of three days earlier, and the entry-letter family's own
  (commit `2763caa` added the whole `entry` kind at `SAVE_SCHEMA_VERSION` 36 and left it there).
  v44 was reserved for this wave, is not used, and remains free.
- **⚠ Nothing can SETTLE on an outgrown rung, but the tail is longer than one event and the number
  is worth knowing.** `entryStatus` still refuses a NEW entry at a closed rung, so the only draws
  playable there are ones committed before the crossing – the run is bounded by how far ahead the
  parent commits and it cannot be topped up. On the bench's own 3-week horizon the longest unbroken
  run is unchanged at 2. For a parent who books a quarter ahead it reaches **6**, i.e. he can spend
  six weeks finishing commitments at a rung he has walked past. It pays 20.1 points a draw, it runs
  down on its own, and `cancelEntry` still hands the fee back and frees the week – the decision is
  his now, which is the ruling. Watch for it in playtest; if six weeks reads as a stall, the lever is
  the commitment horizon, not the entry.

**...and the same shape from the other side, same day: the dead weeks.** «у меня сейчас там висит 5
w-серий подряд, т.е. я вообще 5 недель не могу нигде играть, хотя j30, j60, j300 мне вполне
доступны.» Measured with `tools/dead-week-probe.ts` (`npm run bench:deadweek`, 54 careers) before
proposing anything, because display and supply have completely different repairs:

- **It is common, not a corner.** 13–16% of card-bearing weeks show a card she cannot act on; the
  longest run on one screen reaches 8 (median 6); 51 of 54 careers hit 3 or more in a row.
- **The PICK was a real defect and it is the smaller half – taken.** Both feed surfaces collapse a
  stacked week through `preferredWeekEvent`, which asked only which rung was taller. It now asks
  entered, then **enterable**, then tallest. Of the weeks whose card refused her for a spent pro
  allowance, 16% (grinder) and 38% (player) had an enterable event on that same week being hidden –
  "w35 hid j60", "w15 hid j30", "w50 hid j300". After the change the display column is 0 everywhere.
  A week where nothing is enterable still shows its tallest card: a re-order, never a filter.
- **The larger half is SUPPLY and is NOT taken.** On those weeks the calendar is not empty – only
  13–27 of several hundred carried no other event – it is full of rungs she has not reached
  (`locked`) or has passed on points (`outgrown`).
- **⚠ And the `outgrown` slice is backlog #84's own case, with a named cause.** Ruling 2's boredom
  guard lifts the LADDER ceiling when the pro allowance is spent (`tierOutgrown`), but the DOMESTIC
  POINT BAND is a second ceiling in a different function and is not lifted – so «если не w-серии то
  где-то еще» is delivered for the J rungs and not for local/regional/national. Same "two ceilings
  must agree" argument as the entry ruling above, but an ENGINE gate change with balance
  consequences, so it is filed rather than taken.

## 2026-08-08 – Round 14 Group D: the coach is on a retainer, and the sponsor pays the till (`fix/coach-and-cover`)

Three items from the 06.08 playtest, and the owner corrected the framing on two of them. Full
measurement and every figure: `docs/specs/coach-retainer-2026-08.md`.

**1. ⚠ R4 IS REVERSED – a competition week IS a coaching week.** «я не отрицаю, мы общались про
поездки тренера с игроком (кстати можно наверное какое-то уведомление игроку давать, что поездки
теперь возможны), а сейчас я говорю про еженедельное списание тренерских сумм на неделях турниров –
тренер продолжает работать там и давать прогресс».

R4 (29.07) had run TWO questions together and this separates them for good:
- **does he travel with her** – `coachOnEventWeeks`, still a persisted stance, still the locked row on
  screen T, mechanic still cancelled (30.07). It no longer moves any money.
- **is the weekly retainer owed while she is away** – yes, always. A retainer does not stop being owed
  because she is at an event, and he does not stop working.

This is the model the owner had already stated on 30.07 and nobody implemented: «Здесь просто пусть
списывается недельный кост и капает навык – всё.» The only exemptions left are college and a booked
family holiday, both of which are his own earlier rulings.

⚠ **It is an expensive fix and it shipped anyway.** 108 careers per arm, 14→20: bankruptcy 40.7% →
52.8%, career coaching spend +56.6% (+$4,197 on the median season), for +0.285 peak skill points and
**no rank movement at all**. Shipped because it is a correctness fix, not a tuning choice – the family
was being told it employed a coach and was employing one for 57% of the year.

⚠ **Do NOT build a "he contributes differently at a tournament" mechanic.** All three versions of that
idea were built and measured on 30.07 and all three failed (the boolean: +$21k for +0.6 skill; a run-
fatigue discount: 2 condition points out of ~36; a match-strength edge: elite results got WORSE, 12.7
wins → 5.8). The record is in commit `77e08aa`.

⚠ **STILL OPEN – the travel notification he suggested.** It cannot be built yet: travel never becomes
possible (the row is hardcoded `disabled` and the mechanic is cancelled), so a notice saying it is now
available would be false. Needs the unlock ruled on first.

> ⚠⚠ **CLOSED 14-15.08 – HE RULED THE UNLOCK, ON THE THIRD ASK.** «Тренер всё ещё не едет на
> соревнования, как так? Уже 3й раз прошу сделать» (round-21 #2). Round 20 had answered this with an
> explanation instead of a build, and asking a third time overruled the 30.07 cancellation. Three
> things changed and this entry is stale in all three:
>
> * **Travel happens.** `setCoachOnEventWeeks` has a caller at last, the row is a live switch, and
>   the fare is charged on the play week – gated to the rungs that PAY, which is this very entry's
>   own argument («в юниорах нет призовых») kept as code. The junior tour opened as a SEPARATE opt-in
>   on 15.08 («делаем тогда»), warned before the first fare with the measured bankruptcy figures.
> * **The notification is built** – it is true now, so it could be.
> * **⚠ "Do NOT build a 'he contributes differently at a tournament' mechanic" IS OVERTURNED, and by
>   measurement rather than by preference.** He asked the right question – «это на старых измерениях?
>   мы построили новый стенд, надо актуализировать данные» – and he was right: all three arms were
>   measured on the bench `the-wall-2026-08.md` §6-§7 later proved never got anyone ranked. Re-run on
>   the rebuilt policy the match-strength edge REVERSES: 47 better / 13 worse over 60 paired careers
>   at +3.0pp, and the confound was PROMOTION (a better rank moves her to a rung banking fewer
>   points, which on a broken bench was pure loss). Shipped tied to `COACH_EDGE_CORRIDOR_PP` at his
>   own suggestion, measured at n=250: −4.1 rank places [−7.2, −1.0], p=0.010. The run-fatigue arm
>   stayed dead. Full record: `docs/specs/coach-travel-2026-08.md`.

**2. The coach's falling percentage was honest AND over-quoted 1.76x.** «У выбранного тренера
поменялся % через некоторое время, сначала было 0,5–1,0, потом стало 0,4–0,9, сейчас уже 0,3–0,7.»
The fall is real – growth is a share of remaining headroom and the age curve eases – and the model
reproduces his three sightings from his own save. But the projection assumed 52 COACHED weeks while
R4 stood the coach down for 43% of his season, so it quoted a rung it delivered 57% of. `coachedWeeks`
is now an input. A one-line engine-computed note also says how much room is left in her, because at
93.4% realised the whole ladder collapses into four tenths of a point and nothing said so. It never
quotes a figure – her ceiling stays behind the radar's fog of war.

**3. The sponsor now pays at the till, and the allowance is per SEASON.** «ну надо что-то с этим
сделать, а то совсем непонятный механизм сейчас. Еще вообще хорошо бы дать понять что разные тиры
шмота дают вообще.» `setKitGrade` never consulted the deal – the one place in the game that spent
money on kit without asking who had promised to pay. And `coveredCents` was zeroed only at signature,
so «up to $3,000 over the season» was $3,000 over a two- or three-season TERM. Both fixed, with no
schema change: the reset hangs on the season-boundary week, which happens exactly once.

⚠ **A tuning question this exposed:** with a per-season pot, `global.seasonCents` ($5,000) is now
larger than a wealthy family's whole annual covered-lines bill ($4,446 measured), so the top rung
covers everything she buys on cadence and only bites when she also buys UP the ladder.

**And the kit tiers say what they give.** A rung buys TIME, never power – `equipment.ts` is explicit
that fresh kit is exactly neutral at every rung and wear only ever subtracts. The screen said "plays
truer", which was the one thing it does not do; it now shows weeks-before-Worn per rung.

## 2026-08-08 – The bill splits in two: the coach, and the court (`feat/split-the-bill`)

> «на неделях всё еще списывается какая-то рандомная сумма и как будто не за тренера, мне кажется нам
> нужно отдельной строчкой списывать тренера, а отдельной рент залов и прочего с разным тиром для
> разного уровня семей или вынести снова отдельной ручкой выбора наравне с экипом»

**Both halves of his report were true, and one of them was a recorded decision rather than a bug.**
`coach-tiers.md` §3 ruled that court rental stays folded into every tier price – "simpler to keep the
tier price inclusive and say so". What the ruling missed is who it charged: §2 of the same spec prices
`self` at *exactly* the court rental, so a self-coached family's line labelled **Coaching** was 100%
court rental for a parent who works free, and every other family saw coach + court in one figure
nobody could decompose. **Reversed, and the reversal is recorded in §3 next to the sentence it
overturns** – a decision that lives only in a new document is one the next reader makes again.

**It is a partition, not a re-price, and that is measured rather than asserted.** `weeklyBillSplit`
runs the same expression the tick always charged and then divides it; the coach line is the remainder,
so the two sum exactly. Verified in a worktree at the unmodified `HEAD` against this branch: **3,120
weekly figures across 15 corridor/rung arms, zero mismatches**, and `bench:econ` per-seed identical on
seventeen columns across all **1,620 careers**, including gross expense, net, end funds and the week
each one went red. **Bankruptcies 538/1,620 before, 538/1,620 after** – the rate the brief said must
move by zero moved by zero.

**`self` is honest now** – no coach line at all. And the corridor needed nothing added: it multiplies
the whole bill, so it multiplies the court with it, which is his second ask already satisfied by
arithmetic that was in the model.

⚠ **The finding worth his attention: two thirds of a Budget family's training bill is the court.** A
Budget coach's own labour is $8/h against a $20/h court at 14. Not new – it is what "inclusive" always
meant – but never visible, and it explains why the cheapest rung feels expensive for what it gives.
Reported, not patched.

**The jitter stays and now explains itself.** ±8% is the week varying, not a bug; the Money screen says
so in one line, with the engine's own quote and envelope. ⚠ But its provenance is a slot rather than a
reason – the roll became jitter to preserve the draw position when the coach ladder replaced the old
expense band – so it should justify itself on its merits or go. The merit is stated in the spec §6 for
the owner to accept or reject; not decided here.

⚠ **His second option – the facility as a CHOICE, «отдельной ручкой наравне с экипом» – is measured
and NOT built.** It is a real decision with the model already behind it, but it adds a screen to a wave
that has just added four, the corridor prices five things and forking one of them drifts, and the room
at the rung that would use it is ±$25/wk. Recommendation in spec §7: ship the split, hold the handle,
and if he still wants it after a week with the visible line, build it as one row on the Coach Market
rather than a fourth screen. **His call, not mine.**

Save schema **v44** (`WorldEventCategory` `+facility`); the migration back-fills nothing, on purpose –
nothing in a v43 save can say which cents of a coaching row were the court, and a reconstruction would
be a guess wearing a ledger's clothes.

## 2026-08-10 – A 25k family that buys a high coach should go broke; the tripwire moves cell (`fix/reach-fixture`)

`docs/specs/compound-cost-2026-08.md` §7 put one question to the owner and he took the first answer:

> «Первый: семья за 25к, покупающая высокого тренера, и ДОЛЖНА разоряться – по-моему да, мы на их
> выбор не влияем.»

**So the balance is right and the FIXTURE was wrong.** Nothing in the engine moves – not the coach
retainer, not the ladder floor, not `REACH_PRO_RANK` / `REACH_PRO_POINTS`. What moves is which family
`tests/econ-reach.test.ts`'s 14→18 arm asks about, because a PRO proxy that is decided by the bank
balance is measuring the wrong thing whichever way the balance is ruled: §5 of that spec found eleven
of `middleHigh`'s fifteen lost careers were the family going bankrupt and four were the tennis.

**Re-pointed at `25k · middle · self-coached`, chosen by `tools/reach-sweep.ts` across all nine
presets exactly as `middleHigh` was.** It reads **13 of 30**, and the same 13 with a wallet that
cannot empty – so all seventeen misses are the tennis, two careers of thirty ever go red and none
goes bankrupt. Band re-measured on that cell by the file's own rule (half the distance to each
degenerate answer): **[7, 21]**. **`[12, 27]` was not re-based to fit 1 of 30** – that was the one
option §7 forbade, and 1 of 30 stands as a true reading of the cell it was taken on.

⚠ **The cost of the choice, recorded because it is a real loss:** a self-coached family pays no
coaching bill, so this arm can no longer notice a wave that re-prices coaches. That is what makes it
durable and it is also what it gives up; the money question now lives entirely in
`tools/compound-cost.ts`, `endings-bench` and the survival rows of `bench:econ`. Full write-up,
tables and the solvency-versus-tennis split for all nine presets: `compound-cost-2026-08.md` §9.

## 2026-08-11 – The calendar re-anchors every season, and the drift is over (`wave/flags-grant`)

The owner approved the shape on 11.08: re-anchor per season instead of running continuously.

`shared/dates.ts` mapped a career week to a real date as `epoch + 7*week days` – one unbroken
364-day cycle against a Gregorian 365.2425, sliding **~1.24 days earlier every season, for ever**.
The game had already paid for that three times without naming it: season 5 vanishing out of the Stats
table (`weekYear(208) === weekYear(260) === 2035`, worked around with a season-index re-key and a
scan), school drawn in August (round-16 #16, fixed for one window in `7dd25d8`), and the surface
blocks quietly outgrowing the months their own comments name.

Each season now hangs off the **first Monday of its own year**. No drift, ever; the slack lands at
New Year, where two boundaries in twelve seasons skip a real calendar week that nobody plays.
`weekYear(week)` is now identically `seasonYear(floor(week / 52))`, so **the season-5 collision is
unexpressible rather than scanned around**.

**Shipped as a pure re-derivation – NO migration, and that is measured rather than assumed.** Nothing
about the mapping is persisted; the question was only whether re-deriving changes a live career, and
the answer on the owner's seven real saves (weeks 104-412, four birth months, read through the
engine's own import door by `tools/season-anchor-read.ts` – the saves are personal and nothing is
derived from one beyond the aggregates) is **no**:

* **not one of sixteen age gates moves its opening week**, on any save;
* **no season gains or loses a birthday**, and the age announced on every birthday is identical;
* **no birthday crosses a save's current week** – 8 behind her before, 8 after, on the deepest career
  on file, so a load can neither skip nor repeat one.

And because four birth months cannot cover a change that lands at New Year, **all 365 birth dates**
were swept as well, twelve seasons each. Ten differ, and the net is positive: 22-30 December (nine
dates) had **eleven** birthdays in twelve seasons on the old calendar and now have twelve, and one
date – 31 December – loses one, in season 9 only. The other 355 are identical. Whether a
31-December girl should be given that birthday early rather than not at all is a policy question and
**his**, not decided here.

The frozen MAIN capture (41550 draws / `e6b0c709`) **does not move**, verified rather than assumed:
`shared/dates.ts` taps no stream and `ageInjuryFactor` is a post-draw multiply.

⚠ **One place the ENGINE's behaviour moves, not just what it prints.** `isSummerWeek`'s ceiling reads
`weekMonth`, so the set of summer weeks moves with the calendar – and a summer week develops and
fatigues differently. It touches exactly one offset (34) in three seasons of twelve (5, 10, 11), and
in all three that week genuinely IS September on the re-anchored calendar, so losing it is his own
rule being obeyed: «после экзаменов каникулы и удвоенные тренировки до сентября». The round-16
measurement (72 -> 81 school-free weeks over eight seasons) is unchanged over its own window.

⚠ **Two things stay, and both are load-bearing.** `isSummerWeek`'s calendar ceiling (`7dd25d8`) is
NOT redundant – re-anchoring bounds the school-year offset to Aug 27 – Sep 2 but it is still August
in nine seasons of twelve, so that line is what keeps school out of it. And `migrations.ts`'s v16
scan cannot collapse to `year - 2031`: it inverts what the OLD writer wrote, so the historical
arithmetic is frozen beside it as `legacyWeekYear`. Full measurement, tables and the
migration-or-not reasoning: `docs/specs/season-anchor.md`.

## 2026-08-11 – The rose stops reading as a verdict (`wave/flags-grant`)

Three owner rulings on the skills radar in one sitting, all of them the same complaint: **the chart
made a live career look finished.** On his own save at seventeen the girl had between 1.3 and 7.3
points of headroom left on her five wings – she was born with 7.5 – and the picture drew that sliver
and nothing else. She is 255th in the world and bringing prize money home. The chart was wrong about
her.

1. **Draw where she started.** «на розе как раз показывать "старт" – т.е. с чего начала, может быть
   так будет приятнее и нагляднее». Her return had gone 50.7 → 62.8 and the rose said nothing about
   it. `RadarAxis.startValue`, derived at snapshot time from the seed – no storage, no schema, no
   migration – and read through the SAME misreading as `shownValue`, so the start contour is always
   inside the current one and the gap between them is a real distance.
2. **The dashed ceiling edge goes; the blurred zone stays.** «контур "безнадежности" текущий надо
   убрать… мы знаем в игре её потолок, потому что он запрограммирован нами, но в жизни потолок можно
   только по прогрессу в играх увидеть. Заблюренная зона это ок.» A soft region reads as "somewhere
   out there"; a drawn line reads as a number the game has already decided.
3. **The axis ends where the game ends.** «если мы до 100 вообще не можем дорасти, то явно имеет
   смысл цену деления пересмотреть на графике, чтобы максимумы упирались в максимумы… Блюр при этом
   может и за границы оверлапом выходить, не вижу проблем». Nothing can exceed 86 – the top of the
   starting band (60) plus the top of `potentialBand` (26), two constants nobody picked together – so
   the outer seventh of every rose was unreachable. **Derived, not hard-coded**, so widening the band
   moves the picture on the same commit.

⚠ **One thing moved that he did not ask for, and it is a correctness fix.** The radar's view of
"where she began" was the BIRTH build, without the relative-age head start – so the Weekly Story's
Training card was charging up to 1.1 points of "being eleven months older than your band" to the
coach's work. It is now the week-one build both readers share. Full argument and measurements:
`docs/specs/skills-radar.md` §6.

## 2026-08-16 – The age grid is the sport's, not ours (`wave/round21`, P2)

**The owner, on `docs/specs/junior-access-2026-08.md`'s note that `w15.minAgeYears: 16` was kept
against the sport's 14+ as a deliberate deviation:** «мы же вроде наресерчили четкую возрастную сетку
с количеством доступных турниров каждого тира на каждом возрасте, мне кажется надо использовать.»

**Shipped: `w15.minAgeYears` 16 → 14**, and with it the rest of the researched grid finally reads as a
live rule rather than an honest table nobody consults – the ITF junior reserved place at W15 is 14+,
and the WTA AER rows start at 14 (8 events, at most 3 at W75+) precisely because a fourteen-year-old
can play one.

⚠ **IT COLLIDES WITH A STATED PILLAR AND THE COLLISION IS HIS TO SETTLE.**
`docs/specs/adult-tour-and-endings.md` §4.1 makes the 16-18 two-tour overlap load-bearing and calls a
W15 field an adult one. Measured (`tools/two-tour-overlap.ts`, 27 careers, identical seeds): the
overlap widens to **14-18**, but only in weight at fifteen – at 14, 26% of careers now hold both tours
on a mean of 1.7 professional events beside 7.3 junior ones; at 15 it is 67% on 6.1. 16-18 is
unchanged. ~~The two documents now disagree about what a W15 field is; amending one of them is his
call.~~ ✅ **SETTLED 16.08 – he made the call twice more and then closed the whole class of problem.
`adult-tour-and-endings.md` §4.1 is amended and the grid is now written out in exactly one place.**
See the entry below.

**Also in P2, and the reason the ruling is survivable:** the entry allowances are counted
**birthday-to-birthday** now, as both rulebooks say. Before, the window was the season block while the
limit was her age, so her sixteenth year straddled two allowances and she played **19.0** professional
events against a rulebook **12**. After: **10.6**. `docs/specs/age-eligibility-window-2026-08.md`.

⚠ **AND ONE THING NEEDS HIM.** The boredom guard – «мы ни за что не наказываем», she must always have
tennis – **fails, and failed before P2 too**: 29 measured weeks (of 354 where the cap refuses a W
entry) carry a W event and no junior or domestic one at all. It is a CALENDAR-coverage hole, not a cap
number: no value of `proPerYearByAge` can fix a week with nothing else on it. The remedies both move
every field in the world (co-phase the W rungs with their J mirrors, or densify the domestic/J
calendar), so they need their own phase and their own measurement. §7a of the spec has the numbers.

---

## 2026-08-16 – The acceptance cuts are the sport's, and the audit's verdict expired (`wave/round21`, P3)

**Shipped, from `docs/specs/acceptance-cuts-2026-08.md`'s own recommendation and §P3 of the staged
plan:** the sourced chain **w50 550 → 330 · w75 450 → 300 · w100 350 → 240 · wta125 250 → 180**, and
**`j300.enterPct` 0.40 → 0.20**. ⚠ **`w35` 700 and `slam` 104 were NOT touched – the audit verified
both correct**, and every `minAgeYears` is where it was.

⚠⚠ **THE AUDIT'S HEADLINE VERDICT DID NOT SURVIVE, WHICH IS WHAT THIS PHASE WAS ORDERED TO FIND OUT.**
It measured this chain **Pareto-positive** in isolation (end rank 280 → 204, prize **+$28k**). Re-run
on the population P1 and P2 built, on the audit's own tool, n and horizon: the money gain shrinks
**fifteenfold to +$1.9k**, **end funds flip sign** (−$1.0k), and the college column **flips direction**
– the audit's most-quoted secondary finding was that a realistic ladder makes the college ending
*rarer* (9% → 4%); here it makes it **commoner, 76% → 93%**. The mechanism it named – she stops wasting
entries at W75+ she loses early – was a substitution **P1 had already banked** by moving her first W75
from 17.2 to 19.0.

⭐ **BUT IT IS NOT A PURE COST EITHER, AND THE AUDIT'S 312-WEEK HORIZON IS WHY NOBODY COULD SEE IT.**
Run to 26.6 on P0's frozen battery (n = 90) the chain reads as a **delay she is repaid for**: worse at
seventeen to nineteen (−$9.4k banked by 19, fourteen fewer careers holding a ranking at 17), better
from twenty-one (#199 → **#174** at 21, #176 → **#158** at 25, career prize **+$57k**, and 42 careers
of 90 hold a full eighteen counting slots at 21 against 9). **The same delay-not-tax shape P1 and P2
each measured, arriving a third time.** ⭐ It also **repairs P1's W35 collapse** – reach 63/90 → 82/90.

### ⚠ FOUR THINGS NEED HIM

1. **The sponsor economy moved and nobody decided that.** Both professional sponsor gates are *defined*
   as `TIERS.w100.acceptsRank`, so `national.maxWtaRank` went **350 → 240** and `global.maxWtaRank`
   **87 → 60** – and global's band narrowed from ranks **51–87 to 51–60, ten places wide**. The rule
   did not change a word; its input did. Accept it, or give the sponsor gates their own numbers.
2. **The WTA 125 now sits below the WTA 250.** The chain's top link is **180** against `wta250`'s
   **200**, so the smaller event is harder to enter than the bigger one – visible in behaviour, not
   only in the table (2.1 WTA 250s a career against 0.5 WTA 125s). Placing `wta125` at **210** would
   restore monotonicity across the whole ladder.
3. **J300: a tenfold gap closed to fivefold, and the rest is genuinely contested.** The sport cuts at
   the top ~2%; 0.20 is the top 20%. Everything closer deletes the rung – and since P1 made the junior
   ranking load-bearing for professional access, deleting it costs **~110 rank places** rather than the
   ~1 the audit measured. ⚠ 0.20 also inverts a second direction: the cut is now stricter than the band
   its own field is drawn from. **0.25 is the value that would restore it.**
4. **Two of the four links carry no evidence.** W100's 240 and WTA 125's 180 are **placed to keep the
   ladder monotone**, not sourced – no acceptance list exists for either rung. The provenance now sits
   in `calendar.ts` beside the numbers so nobody repeats the 02.08 mistake of reading them as real.

Full measurement, predictions scored, and the guard work:
`docs/specs/acceptance-cuts-corrected-2026-08.md`.

---

## 2026-08-16 – The college gate reads its own rule, and the entry that costs it says so first (`wave/round21`, P4)

**Re-measured first, and the number cancelled most of the phase.** `docs/plans/college-and-the-junior-ladder.md`
§P4 asked for exactly this: *"if a normal junior can no longer reach W75, `collegeClosedFromTier` may
already be doing approximately the right thing for the wrong reason – and the honest fix is then to
say so in the comment rather than to add machinery."*

⭐ **THE DOOR IS OPEN AT THE DECISION IN 86 OF 90 CAREERS NOW – IT WAS 7 OF 90 BEFORE P1.** So the
owner's round-21 complaint (no college option at nineteen, only pro or stop) **is already fixed**, by
P1-P3 and not by anything built here.

⚠⚠ **BUT THE DOOR DID NOT STOP SHUTTING – IT MOVED TO THE OTHER SIDE OF THE QUESTION.** 83 of 90
careers still lose it, at **median 19.1** against P0's 17.3, and the fork is at **19.0**. The rule
that used to fire two years BEFORE the decision now fires a few weeks AFTER it, where it changes
nothing. **It removes an answer from the card in 4 careers of 90; it used to remove it in 83.**
The gate did not become correct, it became **late**.

⚠ **AND MY OWN PREDICTION WAS WRONG IN AN INSTRUCTIVE WAY.** I predicted the plan's hypothesis – that
she can no longer reach W75. She reaches it in **82 of 90** careers. P1 changed not *whether* but
*when*: first entry moved to a median of **19.0**, first counting result to **19.2**. The whole
professional ladder now opens on her nineteenth birthday.

**SHIPPED:** the comment corrected in both places it was wrong; the warning before the entry, on both
entry paths; the result arm as a figure; the coupling broken. **NOT BUILT:** the money arm (cancelled
15.08), and any mechanism to re-close a door the world no longer closes. **No constant moved.**

### ⚠ THE FALSE FACT WAS ON SCREEN, NOT ONLY IN A COMMENT

`ENDINGS.collegeClosedFromTier` justified itself with *"a player who has taken professional prize
money has spent her college eligibility"*, and **`ForkDialog` printed the same claim to the player**:
*"Prize money at that level spends her college eligibility, and nothing gives it back."* Both are
false and have been for the whole life of the project – the NCAA allowed $10,000 a year plus expenses
before enrolment, and since **15 April 2026** allows prize money before enrolment **without any cap**.
The rung is unchanged; it rests on the owner's own argument now, which needs no rulebook: *a girl who
is already a professional does not go to college.*

### ⭐ THE COUPLING WAS WORSE THAN THE BRIEF SAID

The known half: `w75.acceptsRank` and `collegeClosedFromTier` name one rung, so P3's 450 → 300 moved
the college door and nothing objected. **The half nobody had named: `collegeStillOpen` was reading
`TIERS[tier].points` – the ladder's prize column – to decide what "a result that counted" meant.** The
rule is a leaf now that imports no calendar constant at all, and four tests move `acceptsRank` over
450/300/1/5000 and `points` to and from zero and assert the door does not follow. ⚠ It shipped as a
decoupling and not a balance change because the clause removed was **dead**: it can only bite on an
interior zero and no rung at or above W75 has one, which is itself pinned against the live table.

### ⚠⚠ ONE THING NEEDS HIM, AND IT IS A DESIGN QUESTION RATHER THAN A NUMBER

**If college can never be closed, the third door is always open and what varies is only whether it is
a good idea.** The money arm is cancelled because the sport has no money rule; the result rung fires
six weeks after the question it was meant to gate. A gate that fires after the decision is not a gate.
Three coherent answers – **(A)** leave it (what ships today, the do-nothing option), **(B)** delete
the gate outright and match the sport exactly (⚠ this also deletes round-21 #8's shut-door sentence,
which he asked for), **(C)** move it earlier so it bites again (⚠ our invention, and it re-creates the
round-21 complaint). **No agent should pick between these.**

⚠ **And the six weeks are an accident.** Nothing arranged that the door survives the fork and nothing
holds it there: **any future tuning that speeds her up by a month closes it again in most careers**,
silently, because the two rules still name the same rung even though they no longer share a constant.

Full measurement, predictions scored, and the guard work:
`docs/specs/college-gate-decoupled-2026-08.md`.

## 2026-08-16 – Four years become four decisions, and the third answer finally has a price (`wave/round21`, P5)

**The phase that was sent to put the national-team competitions on the college calendar, found that
the two the research recommends are five years too young for it, and measured that the door they sit
behind was the cheapest option in the game.**

### ⚠⚠ THE AGE FACT THAT MOVED THE SCOPE BEFORE A LINE WAS WRITTEN

The research's own recommendation is to build the 14-and-under world team championship *"or its 16U
twin"*, and on its own terms that is right. **But those bands are 11-14 and 13-16, and the fork is at
nineteen.** The only national-team competition whose real age band covers a college player is the
SENIOR one – the one the research puts last, and whose objection is to its *shape* (four levels,
promotion, relegation, a Nations Ranking), not its existence. None of that shape is built. What
shipped is the research's own recommended object – *"the letter"*, one week a year, arriving rather
than chosen – aimed at the age band college actually occupies.

### WHAT IS BEHIND THE DOOR NOW

College is four years she LIVES THROUGH, one at a time. Each year ends with two answers of equal
weight – another year, or back on tour – because the sport's own case is the early return: Diana
Shnaider left NC State after about a season and is inside the WTA top 15. The card states the year in
the engine's own numbers (what the family banked, where her rank went, whether her country called)
and states no opinion about it. One week of each year is a national-team call-up she did not choose
and cannot decline, which pays **no prize money and no ranking points** – because the sport awards
neither.

### ⭐⭐ AND THE MEASUREMENT THAT MATTERS MOST IS NOT ABOUT THE CONTENT

Four years at college against four years on tour, same 52 seeds:

| | COLLEGE | ON TOUR |
| --- | --- | --- |
| the family's balance | **+$152,243** | +$45,544 |
| professional rank after | **#290** | **#169** |

**The third answer costs 121 ranking places and pays $106,699** – more than the wealthiest starting
capital in the game, nineteen times the working-class one. Nobody had ever put those two numbers
beside each other, because until this phase the answer was a skip. **Nothing was tuned**: P6 owns the
balance, and if this wants an answer the honest lever is the points table, not a quiet cost added to
a scholarship.

### ⚠ TWO PREDICTIONS WERE WRONG AND BOTH ERRORS ARE MORE USEFUL THAN THE FEATURE

* **«Four years at college cost her half her development.»** They cost **10%** – 0.12 of one skill
  point on a base of 58.6 – because at nineteen she is nearly done growing. The card does not claim
  otherwise, which is the sentence a guess would have shipped.
* **«She comes back with no ranking at all.»** Her professional rank is **#290 before the freeze and
  #290 after it, identical** – she was already off the list the week she walked in. The four years
  took nothing from her because there was nothing there to take. The epilogue line that asserted the
  loss (and promised four years and a degree, unconditionally) is gone.

Full measurement, predictions scored, and the seven things deliberately not built:
`docs/specs/college-as-a-second-act-2026-08.md`.

## 2026-08-16 – The chain is added up, and it costs two years and pays them back with interest (`wave/round21`, P6)

**The re-measure the owner asked for before the plan was written: «после этой правки у нас нужны
будут отдельные перемеры карьер… скорость и продвижение точно упадут». He was right for six years of
her life and wrong for the rest. NO BALANCE CONSTANT MOVED IN THIS PHASE.**

### ⭐ THE ANSWER, IN FOUR NUMBERS

P0's frozen battery re-run unchanged on the finished build, n = 90, same seeds, 13.6 → 26.6:

| her rank at | before the chain | after it | |
| --- | --- | --- | --- |
| 17 | #246 | **#423** | **+177 – the cost** |
| 19 | #177 | **#270** | +93 – still behind at the fork |
| **21** | #185 | **#174** | **−11 – the curves cross** |
| **25** | #172 | **#158** | **−14** |

**The career prize finishes level to one per cent** ($654,430 → $646,795), the ceiling is unchanged,
and **every survival column improved**: bankruptcies 1 → 0, the earliest career-ending event 15.3 →
24.9, the worst career high in ninety **#870 → #176**. The chain did not lower the ceiling, it raised
the floor.

### ⚠⚠ AND THE FIRST THING IT FOUND IS THAT NOBODY HAD BEEN MEASURING AGAINST THE BASELINE

Each of P1–P5 compared itself with the phase before it. **P2 reported the cost at seventeen as
"#300 → #426"; against P0 it is #246 → #423 – +177, not +126.** P2 also reported the cost "unwound by
nineteen": against P0 she is still **93 places and 45% of her money** behind at the fork, and it
unwinds between 19 and 21. Neither phase was wrong; they were measuring a different subtraction. That
is the entire reason the plan demanded a frozen ruler.

### ⭐⭐ SHE DOES NOT PLAY LESS. SHE PLAYS MORE, ON ONE RUNG.

**265 entries a career against 239** – up in every year from fifteen. The rank falls because from
fifteen to eighteen the only professional rung open to her is the bottom one, and **at eighteen 20.6
of her 23.9 entries are W15s: 86% of a season on the lowest rung in the game.** Then W35, W50 and
W75 all admit her for the first time at a median of **exactly 19.0** – three doors on one birthday.

**And the counting book did not thin, which was the plan's prediction.** It FILLED: 74 careers of 90
hold all eighteen slots at nineteen against P0's 20 – each worth **13.4 points against ~26**. By
twenty-one the slot is worth 27.2 again. *Fullness stopped being a proxy for strength, and no frozen
column was watching the price of a result.*

### ⚠⚠ THE ONE THING THAT NEEDS HIM – AND IT IS THE LEVER THE PLAN WARNED AGAINST

The plan named two honest levers and **both are wrong for what was measured**: density is already up,
and restoring the book at nineteen needs +73% on the points that fill it, which would spend exactly
the gains P3 bought at twenty-one and twenty-five.

**What is actually causing it is one clause.** `juniorAccessOpen` refuses a junior every W rung above
W15 unless the Accelerator's junior table admits her – *whatever professional ranking she holds* – and
`isJuniorAge` is `age <= 18`, so it governs her whole eighteenth year. **62 careers of 90 hold a rank
at seventeen inside W35's own #700 cut and are refused by their birthday rather than by merit.**
P1's own comment says the opposite is intended (*"a junior's route, not a ceiling on a professional"*)
and the regulation it quotes describes reserved access, not a bar.

**The proposal, not pulled:** make the Accelerator additive – she enters if the Accelerator admits her
**OR** her ranking clears that rung's own cut. One clause. **The size is bounded between #246 and
#423 at seventeen and has not been measured; measuring it is a phase, not a paragraph.** ⚠ This is
in effect "loosening a rule we just added", which the plan calls the dishonest lever – the argument
for it is correctness, and the ruling is his.

⚠⚠ **AND P1 ALREADY CONSIDERED THIS AND REJECTED IT ON A NUMBER THAT P3 HAS SINCE MOVED.** The clause
carries its own reason: *"It is an AND rather than an OR, and the reason is measured rather than
chosen: read as an extra door it would change nothing, **because our acceptance cut already admits 93%
of careers to a W75**."* The argument was that the cuts were loose enough that a junior would clear
them anyway, so an extra door opens nothing. **Two things have moved since and they compound: P3
tightened the cuts (W75 #450 → #300, W50 #550 → #330) and P1+P2 slowed her (median rank at seventeen
#246 → #423).** A median seventeen-year-old used to clear W75 by 204 places; she now misses it by 123.
**What admits her at seventeen is no longer the cut – it is her birthday.** With the tightened cuts an
OR reading would open W35 to **69%** of seventeen-year-olds and W50/W75 to only **8%** and **3%** –
not the flood the comment guarded against, but **a gradient, which is precisely what the ladder lost
when three doors started opening on one birthday.** Nobody erred: P1 measured its own tree, and P3 was
tuning cuts rather than reading a comment in `ladder.ts` that depended on them. It is only visible
from a phase that reads the whole chain at once, which is what P6 is.

### ⭐ THE THIRD ANSWER'S PRICE IS NOT A FINDING ABOUT COLLEGE

P5's numbers replicate to within $716 – college +$151,527 over four years against the tour's +$44,974.
**But the scholarship pays $0, and both arms earn the same family income. 100% of college's advantage
is avoided spend.** Netting the tennis out: **the tour takes in $265,320 of prize and spends $380,436
to get it – it loses this family $115,116 between nineteen and twenty-three.** College loses $4,830.

**So there is no college knob.** Closing the gap needs a college year to cost $26,638 (a cost the
sport does not have), or **prize +40%**, or **cost −28%** – all global. **My recommendation is to pull
nothing: a #165 player losing money on tour is the sport, not a bug.** The one cheap thing is a
sentence – nothing anywhere tells the player the tour is loss-making at her rank.

### AND THREE SMALLER THINGS

* **The domestic ladder is not being bypassed.** 90 careers of 90 earn a domestic ranking, all at
  **13.6**, and it is her **first** ranking in 90 of 90. `tools/e2e-fixtures.ts`'s comment that *"her
  first ranking is now the ITF one"* is wrong – what it measured is a **decay** of a 52-week window
  (100% hold it at 14.6, 50% at 15.8), not a bypass.
* **The strong-out rules finally bite.** On P1's 416-week horizon the top-50 limb fired in **0 careers
  of 27**; at 676 weeks it fires in **14 of 90**, and the rule refuses something in **84%** of careers
  for a median of 90 weeks. **Zero empty weeks across all ninety** – the boredom risk still does not
  materialise.
* **The 14.8 bankruptcy is at zero – by side effect, not by fix.** `w15.minAgeYears: 14` still ships
  and a fourteen-year-old still enters W15s. P3's cuts changed what she could reach; the failure mode
  is intact and this is the row to re-read after any change to the junior economy.

Full battery, all six questions with numbers, and the retune sized:
`docs/specs/the-remeasure-2026-08.md`.

## 2026-08-16 – Two rulings on one evening: the real age grid, and college as its own branch (`wave/round21`, P8)

**The owner read the code an hour after P7 reported and removed two things we had invented.** Neither
ruling adds a mechanism; both delete one.

> **1.** «у W35 стоит minAgeYears: 16, у W50 – 16, у W75 и W100 – 17. По той же цитате из регламента,
> которой вы были правы, настоящих порогов только два – 14 и 18. – вот как есть в регламенте, так и у
> нас. Возрастное есть только по количеству сыгранных в год, так и делаем.»
>
> **2.** «collegeClosedFromTier – так ведь нет же там никакой связи с w75, мы же всё узнали. Колледж –
> это независимая ветка карьеры с отдельным функционалом и турнирами, альтернативная.»

### ⭐⭐ THE AGE FLOORS WERE DOING ALMOST NOTHING, AND THAT IS THE MEASUREMENT

Five rungs' floors came off at once – W35/W50 16 → 14, W75/W100/Slam 17 → 14, the four WTA rungs
17 → **15** (WTA Rulebook II.D: an under-15 has no direct acceptance to a WTA event at all, so the
grid has three numbers and not one). P0's frozen battery, n = 90, 676 weeks, identical seeds:

| first entry, median | P0 | P6 | correction | **now** | predicted |
| --- | --- | --- | --- | --- | --- |
| W35 | 16.3 | 19.0 | 16.3 | **16.1** | 15.0 ⚠ |
| W50 | 16.5 | 19.0 | 17.3 | **17.2** | 17.0 ✅ |
| W75 | 17.0 | 19.0 | 18.0 | **17.9** | 17.5 ⚠ |
| W100 | – | 19.0 | 18.6 | **18.3** | 18.3 ✅ |

Rank at 19 **#154 → #160**, at 21 **#174 → #160**, at 25 **#160 → #156**; career prize $709,030 →
**$685,960**; entries 265 → **267**. **The predictions were written first and were too large, in the
same direction every time** – because the acceptance cut was already the gate and the age floor was
sitting behind it. Every W35 entry in all 90 careers is by a RANKED girl: unranked is #1601 of that
table and #700 refuses her, so no floor could have admitted a fourteen-year-old. What the ruling
actually moves is the bottom of the distribution – W35's p25 16.0 → 15.6, and 1.0 W35 a year at
fifteen where there were none – i.e. the early developers, who are who the rule is about.

⚠ **Two bankruptcies at 15.8, where there were none** (P0 had one at 15.3). Same mechanism: a
fifteen-year-old can now afford a W35 trip she could not previously enter. Within one career of noise,
reported rather than acted on.

⚠ **And the frozen careers say it more sharply than the battery does.** The per-key diff moved 27 keys
on all three – **and `entries` is not one of them. She did not enter one different event.** What moved
is `results`, because `selectEntrants` filters a draw's CANDIDATES on the same age gate: different
cohort players fill the fields she meets. `rngMain` unmoved for the fifth wave running, so the frozen
MAIN capture is untouched (41550 / `e6b0c709`).

### THE COLLEGE ANSWER IS NOW ALWAYS ON THE CARD, AND NOT BY A MEASUREMENT

`ENDINGS.collegeClosedFromTier`, `collegeDoorOpen`, `collegeStillOpen`, `entryCostsCollege`, the
`answerFork` guard, both protocol fields and P4's warning on both entry paths are gone. The three
previous columns read 8% / 96% / 18% open at the fork; it is **100% by construction** now.

⚠ **What did NOT go: everything behind the door.** P5's four years lived one at a time, the call-up,
`leaveCollege`, the third answer itself – all untouched. What went is only the rule that could REMOVE
the choice.

⚠ **P4's §6.1 is closed by this.** It stated three options and refused to pick; he picked **(B)**.
Its own note that (B) *"deletes round-21 #8's shut-door sentence"* is exactly what happened – **#8 is
retired by his own later ruling, and the spec says so rather than letting an answered request
disappear.** He asked why the college answer was missing at nineteen; it is never missing now.

⚠ **P4's warning went because it became FALSE, which is a stronger reason than "unused".** A sentence
saying a result here can cost the college place, on the card where the player is spending an entry
fee, prices a cost into a decision that does not carry it.

### AND THE HARD ACCEPTANCE CUTS ARE NOW A DATED RULING

Asked the same day whether the regulation's soft tail should replace our hard cuts:
**«пусть остануться жесткие отсечки, доделывайте всё остальное».** No `acceptsRank` or `enterPct`
moved. ⚠ Worth recording because the age ruling makes the cuts MORE load-bearing – below eighteen they
are now the only gate – so the next reader of research §4-A finds the decision instead of the question.

### THE 375px STRIP – THE HYPOTHESIS WAS WRONG AND THE CAP IS THE LEVER

Ruling 1 did **not** shrink the row: `🔒 Opens at 16` became `Used 10 of 10` on one chip and
`🔒 Opens in the top 330` on the other, a net **+8 characters**. Measured in a real Chromium
(`tools/strip-wrap-probe.mjs`, new) at the card's real 315px: five rungs wrap to four rows, four to
three, one row is 29.4px against an 8.28px overshoot. **`STRIP_MAX_RUNGS` 5 → 4.** The ceiling is
untouched. ⚠ `e2e/responsive.spec.ts` itself is the owner's to run.

Predicted vs measured in full, every guard that moved, and the per-key diff:
`docs/specs/college-is-its-own-branch-2026-08.md`.

## 2026-08-16 – One source of truth for the age grid (`wave/round21`, documentation)

**Verbatim, and he had been handed this same contradiction twice:** «Два документа спорят о поле W15 –
уже дважды обсуждали: у нас есть регламент, точка. Разрули противоречия и оставь один источник истины,
хватит мне это возвращать.»

**The fix is not the sentence, it is the copying.** The grid was RESTATED IN PROSE, in its own words,
in roughly a dozen specs – each one honest on the day it was written, none of them wrong on purpose,
and every ruling since has had to find and move all of them. That is why the same disagreement reached
him twice.

⭐ **THE GRID IS NOW WRITTEN OUT ONCE**, at `docs/specs/college-is-its-own-branch-2026-08.md` §0a:
the table, the AER counts, the constants it describes (`TIERS[*].minAgeYears` / `maxAgeYears`,
`ECONOMY.entryCap.proPerYearByAge`) and the regulation behind them. `docs/context-index.md` and the
simulation context pack route to it. **Every other document either does not state the grid, or names
one number with the pointer attached** – so a future ruling has exactly one place to land.

**What was false and is corrected, each keeping its old text above the line that reverses it:**
`adult-tour-and-endings.md` §4.1 (*"a W15 field is adults"* – it is not; the overlap runs **14-18**),
`junior-access-2026-08.md` §2a (the deliberate-deviation note he was answering),
`birthday-and-gifts.md` (the W series does not open at 16), `points-by-the-book`, `ranking-ceiling`,
`college-fork`, `endings-and-the-album`, `ladder-baseline`, `world-strength-audit`,
`fatigue-injury-audit`, `human-arm-forward`, `what-money-buys`, and both acceptance-cut audits, whose
`w75.minAgeYears` rows read **ANSWERED** instead of *needs the owner*.

⚠ **AND THE PILLAR THAT STARTED IT HAD NO ORIGINAL.** *"A sixteen-to-eighteen-year-old holds both
tours at once and arrives at nineteen having seen what each one costs and pays"* was quoted in three
documents and one engine comment as `adult-tour-and-endings.md` §4.1's own words. **§4.1 never
contained that sentence.** It was written as a paraphrase in `junior-access-2026-08.md` §2a and
re-quoted from there – the same failure as the repealed NCAA rule in `college-gate-decoupled` §5, and
the reason a design pillar could be defended for two weeks without anybody being able to read it.

⚠ **STILL OUTSTANDING, IN CODE, AND REPORTED RATHER THAN TOUCHED** (this was a documentation wave):
`src/engine/season/types.ts`'s `maxAgeYears` note still asserts the 16-18 overlap as current fact;
`src/engine/economy.ts`'s `proSubCapByAge` note still says the sub-cap *"cannot bind"* while
`world/entryCaps.ts` says the opposite about the same rule; `tests/tier-window.test.ts` has an
assertion whose subject is a rung a fourteen-year-old is no longer too young for; and three tools
carry stale doorway ages in their headers.

## 2026-08-16 – Empty weeks are a number, not a gate; and two constants stop deciding for two others (`wave/round21`)

> **The owner, on the empty weeks, verbatim:** «вообще не страшно, если иногда в сетке есть пустые
> недели, не вижу ничего плохого. Так что просто надо понять сколько пустых недель у нас есть вообще
> и оттуда отталкиваясь делать логику. До этого я играл – всё было нормально с календарем, меня более
> чем устраивало. Если сейчас так же – то это ок.»

Spec: `docs/specs/the-ladder-is-monotone-2026-08.md`.

### ⭐⭐ THE "SHE MUST ALWAYS HAVE TENNIS" ACCEPTANCE TEST IS NO LONGER A HARD GATE

Empty weeks are acceptable. What is wanted is the COUNT and a comparison against the build he played.
`tools/empty-week-census.ts` is that census and exits 0 always. ⚠ `tools/boredom-guard.ts` could not
answer it: it only inspects weeks where the AER cap REFUSED a W entry, so a week that is simply blank
is invisible to it.

**MEASURED, 18 careers x 676 weeks, ages 14-26, `POLICIES[1]`, `6c7507b` (what he played) against
this branch: 11.9% → 12.6% of her non-blackout weeks, 4.9 → 5.0 empty weeks a season.** It is the same
calendar. Off-season, exams, a booked family week and an injury layoff are counted separately as
blackouts – they are the calendar working, not empty weeks.

Three things for him: **age fourteen is the thin one (~11 empty weeks) and is identical on both
builds**; ages 15-18 improved and 20-23 gave back 2-3 points; and **the dominant cause is the
acceptance cuts, not the entry caps** – 56% of empty weeks had events on them she was not ranked high
enough for, 21% had nothing scheduled at all, and everything involving the AER allowance is 6%.

### THE SPONSOR GATES GET THEIR OWN CONSTANTS – national 350, global 87

`ECONOMY.sponsorship.national.maxWtaRank` was *defined as* `TIERS.w100.acceptsRank`, so P3's
acceptance-cut work dragged both sponsor rungs with it (350 → 240, 87 → 60, narrowing global's band
from 37 ranks to ten). **Nobody decided that.** Same defect P4 fixed for the college door: one
constant, two unrelated jobs. An acceptance cut is a rule of the tour; a sponsor's interest is a fact
about visibility. Both restored to the values the coupling took, the equality pin replaced by a
mutation-verified decoupling guard, `TIERS.w100.acceptsRank` left at 240.

⚠ **FOR THE OWNER: is 87 still right?** Its argument – a quarter of national's 350 – is exactly the
derivation this retires, and the band is #51-87 in a table of 1,800 while the median career high is
#104. Not moved; restoring what a side effect took is a revert, choosing a new figure is his.

### TWO LADDER INVERSIONS FIXED ON A STRUCTURAL CRITERION, AND A GUARD

`wta125.acceptsRank` **180 → 210** (it was tighter than the WTA 250 above it) and `j300.enterPct`
**0.20 → 0.25** (it was tighter than the rung's own field band, so the rung refused the population its
draw is made of). ⚠ **Neither 180 nor 210 is sourced, and nor is `wta250`'s 200 or `w100`'s 240** – so
the criterion is that a ladder which inverts is not a ladder, not an appeal to evidence. The durable
half is `tests/ladder.test.ts` L6b, which walks the whole chain and is mutation-verified three ways.

⚠ **A THIRD INVERSION, FOR HIM:** `slam.acceptsRank` **104** is looser than `wta1000`'s **65**. Left
alone – 104 is the one sourced number in the family (the Grand Slam Rule Book's own count) and it is
only an inversion because our Slam draws 32 where a real one draws 128. Held as the guard's single
declared exemption, asserted to be the only one and asserted to be live.

### ⭐⭐ AND THE MEASUREMENT SAYS THE MEDIAN GOT WORSE WHILE THE GAME GOT BETTER

n = 90 on `tools/ladder-baseline.ts`. Every median moved the wrong way (rank at 19 #160 → #178, career
prize $685,960 → $623,820) and **fifteen of eighteen predictions were wrong**. The column that
explains it: **careers ever reaching a J300 went 72/90 → 87/90 and careers ever holding a professional
ranking 81/90 → 87/90.** The career-high p25 is #75 in BOTH arms; p75 moved #131 → #142 and the worst
#160 → #180. Six careers that were never ranked now are, and they join the median at the bottom of it.
A median over a population that grew by 7% is not a comparison.

⚠ **AND A THIRD COUPLING, FOUND BY THE MEASUREMENT RATHER THAN PREDICTED:** `tierOutgrown` reads the
rung THREE above, so moving `wta125.acceptsRank` also moved when a W50 stops being worth entering
(W50 entries 30.3 → 22.1 a career). Deliberate, documented on `TIER_LADDER`, reported not changed –
and the two fixes landed together, so this pair of arms cannot attribute any single rung to one of
them.

⭐ **AND THE ACCEPTANCE FIX PAID SOMEWHERE NOBODY WAS AIMING.** `tools/boredom-guard.ts`, 12 careers x
260 weeks, before and after: cap refusals **1,145 → 448**, the non-blackout weeks they cover
**674 → 354**, and **weeks with no playable junior or domestic alternative 88 → 29**. A prestige junior
rung that accepts to 0.25 instead of 0.20 is one more answer on one more week. ⚠ The guard still exits
1 and is no longer a hard gate; its exit code is deliberately unchanged, and softening it is his call.

## 16.08.2026 – WHAT THE COLLEGE PLACE COSTS, AND WHO PAYS FOR IT (v51)

`docs/specs/what-the-college-place-costs-2026-08.md`. His question, verbatim: «Что у нас будет с
оплатами? едины для всех или тоже от достатка на момент прихода будем мерять?»

### THE COST SIDE IS SOURCED FOR THE FIRST TIME, AND THE ENGINE WAS CHARGING ZERO

`docs/research/college-and-the-junior-exit.md` §1d, new: a year costs **$30,990** in-state, **$50,920**
out-of-state, **$65,470** private nonprofit `[S]` (College Board, Trends 2025, Figure CP-1) – a 2.1×
spread, and residence moves it more than the programme does. The NCAA's own page: *"Most scholarships
are partial, but student-athletes can combine them with academic awards, NCAA-funded aid programs, and
need-based assistance like Federal Pell Grants."* ⚠ **And a correction to §1a from the primary source:**
the word *"equivalency"* appears **zero times** in Article 15 of the live 2026-27 Division I Manual –
the team limits are gone, replaced by a **roster limit of 10** (Bylaw 17.2, the manual itself) plus a
money cap (16.13.1.5). Partial awards happen because a programme's budget is finite, not because a
bylaw divides eight scholarships.

### THE ANSWER: TWO LAYERS, AND THEY POINT OPPOSITE WAYS

The **athletics award is merit-only** – there is no means test anywhere in Bylaw 15 on athletics aid,
and `athleticShareOf` is not handed a family, which is the proof rather than the promise. The
**need-based layer beside it is means-tested** and is the only thing in the engine that reads
`profile.background`. Bylaw 15.1 caps the two together at the bill, and 15.1.3's own remedy is why the
trim falls on the need layer and never on the award.

**Measured, n = 90, denominator 90/90 reaching the fork:**

| background | athletic % | need % | **4-year bill** |
| --- | --- | --- | --- |
| working | 53.6 | 36.0 | **$8,701** |
| middle | 57.1 | 9.6 | **$38,164** |
| wealthy | 65.9 | 0.0 | **$42,304** |

⭐ **The bill tips college towards the POOR family, 4.9 to 1** – the right way round. ⚠⚠ **But the
award itself shows a 12.3-point wealth gradient**, because a wealthy family buys the coach that buys
the junior record the award reads. **The award does not read wealth; wealth buys the record it reads.**

⚠⚠ **AND THE BENEFIT INVERTS THE BILL.** Over four years college beats the tour by **$12,821** for a
working family and **$211,653** for a wealthy one – because the tour's outgoing is what college avoids,
and a wealthy family was spending far more of it. **College is the biggest financial win for the family
that needed it least.** FOR HIM: if college should be the poor family's route, the lever is the TOUR's
cost, not the award.

### THE OFFER IS A PRICE, NEVER A GATE

87 of 90 careers are offered a funded place; 3 are walk-ons who still enrol and still pay. **The third
answer is on the card in 100% of careers** – his ruling of the same morning is untouched – and the
measure is her JUNIOR record, carried on a view with no professional rank, finish or prize money on it
at all, so the deleted rule cannot be re-created from either side. For contrast, the retired rule would
have left a college answer in **14 of 90**.

### ⭐ THE ERROR WAS THE FINDING, TWICE

Run 1 put **88 of 90 careers in one band** and measured a median family bill of **$0**. Two causes: the
finish scale is **zero-based** (`kidFinish === 0` is a title) and my table was one-based, so every row
was a round too generous; and even corrected, a high-water mark on J30/J60 **saturates** – she wins
those rungs routinely, and `best j60`/`best j30` are 0 at the median AND at p75. Re-shaped onto the
prestige rung plus title volume, banded on the score's own measured quartiles, run 2 hit **9 of 11
predictions**, including the median four-year bill at **$28,316 against $28,000 predicted**.

⚠ **The battery's other columns are byte-identical to `the-ladder-is-monotone` §3b** – the tool never
answers the fork – and the three frozen career hashes moved by exactly `schemaVersion` and nothing
else. v51 does not reach the world outside college.

⚠ **FOR HIM: `npm run e2e:fixtures` needs running.** The schema bumped, so `tests/e2e-fixtures.test.ts`
is red until the corpus is regenerated. The e2e corpus and the browser suite are his.

## 17.08.2026 – ROUND 21, THE MEASURED HALF: seven questions, six "not a defect", and one he did not ask about (`wave/round21`, audit)

**AUDIT ONLY. No balance constant moved, no engine file changed.** Five measurement tools ship, one is
extended, and the whole of the evidence is `docs/specs/round21-measured-2026-08.md`.

### THE VERDICTS, SHORTEST FIRST

| his question | verdict | the number that settles it |
| --- | --- | --- |
| Ines' two seasons – right for her level? | **not a defect – she is UNDER-ranked** | core **57.1** against **50.4** mean for the band #101-#150 she stands in |
| no QF at a big event in two seasons? | **not a defect – the unlucky fifth** | model gives **15.0%** per WTA 250, **13.0%** per WTA 500; over her 14 big events **P(no QF) = 20.5%** |
| an 18-year-old at #2? | **not a defect – the head is OLDER than the field** | teens are **11.4%** of the field, **5.4%** of the top 50, **1.25%** of #1s |
| barred from the Slam at #116? | **arithmetic exact; the cost is 19 weeks** | 12/14 careers pass the band, **12/12 cross it, 0/14 stall** |
| "college beats the tour"? | ⭐ **HE IS RIGHT AND THE FAILING WAS MINE** | the tour passes college at the **74th percentile**; **30%** of careers do better on tour |
| is 1,600 enough? | **the table is right; the CHAIRS are not** | **2.12** W chairs per professional per season against a real ~20 events a year |

### ⭐⭐ THE ONE DEFECT, AND HE HAS BEEN READING IT ALL ALONG

He quoted his seasons as **"endRank 87 → 79 → 81"**. **Those are not her ranking.**
`SeasonHistoryEntry.endRank` is written from `world.kidRank` – the **ITF** fold – and she has held
**zero ITF points since season 5**. A dense rank over a table whose tail all ties on zero hands every
member of that tie the head of the tie's place, which is exactly the failure `kidLadderRank` guards
against (*"UNRANKED IS NOT A NUMBER"*) and the raw `kidRank*` fields do not. Her real professional
trajectory over those seasons is **#86 → #86 → #121**. It reaches `StatsScreen.vue` too, whose
career-best fold reports **#5** – a junior ranking from season 1.

⭐⭐ **AND THE GOOD NEWS: THE RIGHT NUMBER IS ALREADY IN THE SAVE.** `byTrack` has carried a per-track
rank since v46 and already obeys "absent means NOT RECORDED" – her ITF cell for those seasons is
correctly empty, and `byTrack.wta.endRank` reads **#91 → #151 → #86 → #86 → #121**. **So this is a
READER bug, not a schema one: no bump, no migration, no fixture.** `StatsScreen.vue`'s career-best
fold should prefer `byTrack[track].endRank` and fall back to the legacy field only for pre-v46 rows –
the shape `SeasonHistoryTable.vue` already uses. ⚠ Retiring the legacy field itself would be
schema-visible and is NOT needed to fix what he is seeing. **FOR HIM to schedule.**

### ⭐ AND THE ANSWER TO "WHY DID SHE FALL" IS HER CALENDAR, NOT A BUG

Thirteen of her twenty-five events in season 8 – **52% of the calendar** – were WTA 500s and Slams,
where she went **4-13**. Expected points per event say the schedule is upside down: **W100 pays her
57.7 and she played two; the WTA 500 pays 37.8 and she played ten; the WTA 250 pays 20.1, the worst
thing she can enter, below even a W50.** Nothing is mispriced – but no screen tells her this.

⚠ **The round-21 #4 seeding fix (`b790ea0`, 15.08) is on this branch and NOT on `main`**, so unless he
is on a build cut from this branch his two seasons carry the bug. Measured, it cost her seeding at
**W50, W75 and W100 only** – at WTA 125 and above she is unseeded either way. **So the record he is
asking about is clean evidence.**

### ⚠⚠ AND THE ASYMMETRY I WAS TOLD TO LOOK FOR IS THERE – but it is the FIELD, not the seeding

**The WTA 250, 500 and 1000 draw fields of the same strength** – mean core **68.4 / 68.9 / 68.4**, and
94-97% of each stronger than she is. The Grand Slam draws a *weaker* one (63.2). Their bands open at
**#32 · #22 · #11** of a 1,799-row table – three windows onto one head. **That is the same defect
shape `fieldPros.ts` records for the old top three rungs**, fixed then by adding a storey and never by
re-spacing the bands.

⚠ **And the sport runs the other way**: research §4c-C is explicit – *"Reality gates the strong OUT; we
gate the weak IN."* We ship half of it (`playDownBars` gates HER out of outgrown rungs; nothing keeps
the field's top 40 out of a WTA 250). **Consequence: a WTA 250 is worth 20.1 expected points an event
to her, the worst rung in the game, below a W50's 29.7 – a 1000-strength field for 250-level points.**

**KNOB, NAMED AND NOT PULLED**, two options: re-space `wta250.entrantPctBand[0]` (0.018 against 0.012
and 0.006 above it), or extend the play-down ceiling to the entrant pool, which is what reality runs.
**Both are balance changes with their own bench. FOR HIM.**

### HIS SLAM PROPOSAL – defensible, and it drags one number with it

«раз у нас нет квалы, может быть просто тогда брать "+16 из таблицы"?» → `slam.acceptsRank` 104 → 120.
**Measured, it works**: the median career's refusal falls from **23.5 weeks to 9** and two of fourteen
careers stop meeting the door at all. ⚠ **But `TIERS.wta500.acceptsRank` is already 120**, so at 120
the hardest draw in the game shares a door with the rung two storeys below it. ⚠ **And the rulebook
offers a cheaper version**: §4-D permits **104/108/112** direct acceptances – **112 is inside the
regulation** (refusal 23.5 → 15.5 weeks) and 120 is a modelling choice outside it.
⚠⚠ **The same argument does NOT transfer to the W rungs** – they have no threshold to add to (one
"System of Merit" ordering, no cut anywhere in it), so there the honest version of his idea is the
**soft tail he already deferred on 16.08**. The wild-card half is a real mechanic needing three
rulings and is flagged, not sketched.

### THE POPULATION: DO NOT WIDEN

1,600 pointed rows against a real list of ~1,550, and the points curve is within a few per cent of the
real anchors to #500. But the deepest band floor in the game is **#1295 of 1,799**, so **504
professionals (28%) are in nobody's draw, ever** – and there are only **2.12 W main-draw chairs per
professional per season.** **Widening makes that ratio worse.** If he wants a fuller bottom of the
ladder the lever is **more W15/W35 weeks**, not more people.

### COLLEGE VERSUS THE TOUR – the distribution I owed him

| funds delta over 4y | p10 | p25 | median | p75 | p90 | **max** |
| --- | --- | --- | --- | --- | --- | --- |
| COLLEGE | $74,898 | $87,823 | $106,995 | $141,234 | $225,811 | **$260,410** |
| ON TOUR | -$3,819 | $4,184 | $31,959 | $169,294 | $494,677 | **$5,573,608** |

**3 of 53 careers clear a million in four years and the best banks $5.57M; the college arm has no tail
at all.** ⚠ And the old row was a **difference of medians**, which is not the median of the difference –
both are printed now, and the arms are paired.

⭐⭐ **THE NON-AMERICAN NUMBER, OUT OF THE FOOTNOTE**: **$80,090** over four years against **$25,592**,
and **0 free rides of 53**. Worse, a non-American **working** family pays **$95,240** – MORE than a
non-American **wealthy** one at **$65,405** – because the need layer is US-only law (34 CFR §668.33)
and the merit channel then runs unopposed.

⭐⭐⭐ **AND THE TWO STATISTICS DISAGREE IN SIGN, WHICH IS THE WHOLE LESSON.** For a non-American the
difference-of-medians still says college wins by **$35,119**; the PAIRED median – the honest one for
two arms forked from one world – says it **LOSES by $8,070**, and **27 of 53 careers (51%) do better
on tour**. **"College beats the tour" is an American sentence.** Reachable in ordinary play: onboarding
lets the player pick a country and his own career is IT. Flagged, not tuned – both stickers and the
absence of the layer are primary-sourced.

## 2026-08-17 – Round 21, items 4 and 2: the WTA 250, and the Slam door

### ⭐⭐ ITEM 4 – THE ENTRY LIST GETS A HEAD, AND THE WORST RUNG IN THE GAME STOPS BEING THE WORST

**Verbatim:** «с этим точно надо что-то делать, еще раз обращаю внимание, что Инес за 2 года не смогла
вообще никуда сдвинуться в 250+, да еще и на нижних вылетала периодически, а мы говорим о 86 ракетке с
хорошими статами.»

**BUILT.** `TierDef.acceptsFromRank` – the HEAD of a rung's entry list, the other end of `acceptsRank`,
and `wta250` is the only rung that carries one. A player ranked inside it is not refused a WTA 250, she
is at a 1000 or a major that week. **`wta250.acceptsFromRank = 64` – exactly `FIELD.tiers[0].count`,
the `tourElite` storey: the top storey does not play a WTA 250.**

Research runs this way and we already shipped half of it: the ITF bars WTA #1-50 from every W-series
event and we ship that as `PLAY_DOWN.fromAllW` **for her**; the field had no equivalent anywhere, which
is why one sixty-four-chair storey filled all three rungs above the 125.

| | before | **after** |
| --- | --- | --- |
| a WTA 250's field, mean core | 68.4 – **a WTA 1000's field** | **60.6** |
| % of it stronger than a #121 player | 97% | **69%** |
| her P(QF+) at a WTA 250 | 12.8% | **27.5%** |
| **expected points, a WTA 250** | **17.1 – below a W50's 30.8** | **33.3** |
| every other rung | – | **identical to the digit** |

**The number was swept, not chosen**: OFF 17.1 · #40 18.4 · #50 26.2 · **#64 37.0** · #80 65.6, with
the criteria written and committed before the run. #50 leaves the 250 still below a W50; #80 makes it
the best event in the game for a #121 player, which is a worse defect than the one being fixed.

⚠⚠ **AND THE POPULATION EFFECT IS SMALLER AND MIXED – CORRECTED AFTER A COORDINATOR'S ARM
CONTRADICTED MINE.** The table above is a **fixed-rank replay**: her build, her #121, only the field
moved. That is his actual save and his actual complaint, and there it is large and clean. Over 54
DRIVEN careers, where her rank moves too, the observed ledger says:

| | before | after |
| --- | --- | --- |
| careers ever past round one at a 250 | 81.6% | **88.0%** |
| careers ever reaching a QF there | 67.3% | **72.0%** |
| ⚠ careers ever reaching a final there | 30.6% | **24.0%** |
| ⚠ **per ENTRY, past round one** | 51.6% | **45.1%** |

⚠ **Per entry she gets past round one LESS often** – because she now plays **9% more** WTA 250s and
the extra entries are made at worse ranks. Per career the direction is the one he asked for; per entry
it is not, and deep runs got rarer. **Both are reported.**

⚠⚠ **AND THE HEADLINE I FIRST GAVE WAS THE WRONG STATISTIC.** Career high median moved **#112 → #94
at n=90 but only #115 → #110 at n=54** – the same careers plus four per preset. The stable number is
the **p25: #75 → #48 and #72 → #50** at the two sizes, and rank at 21 **#178 → #162 / #181 → #156**.
**The change helps the careers that actually reach a 250 often and barely moves the median career.**
I quoted a median without checking it against a second n – the same error as the college report.
⚠ **AND ONE ROW WENT THE WRONG WAY: 87/90 → 84/90 careers ever hold a professional ranking** – three
marginal careers lost the only points they had. ⚠ **The mechanism is a hypothesis, not a measurement**:
it cannot be the 250's value (that only adds points to her), so it is most likely her CALENDAR – every
W acceptance cut reads her position in the MERGED table, and the cohort's own 250 results moved it.
**3 of 90, at the bottom of the distribution, against a median career high eighteen places better.**
Flagged, not tuned away. **FOR HIM.**

⚠ **The frozen careers moved on ONE key of sixty-three – `events` – in all three**, and the per-key
diff is the receipt: no frozen career played a different match (the freeze ends at 16.6 and the
baseline measures 0.0 WTA 250 entries before 17). What changed is the tour NEWS. `rngMain` unmoved for
the seventh wave running; the MAIN capture needed no re-pin.

⚠ **THE SYMMETRIC HALF IS NOT TAKEN AND IS HIS TO RULE ON**: nothing stops HER entering a WTA 250 once
she is inside #64. The machinery exists (`playDownBars`), the sport does gate her out one rung below,
and it would REMOVE content from a player rather than add it – so it is flagged rather than shipped.

### HIS SECOND CLAUSE – «на нижних вылетала периодически» – measured, and it is not a second defect

The field-strength shape does **not** reach below the WTA 125: field core rises smoothly 44.6 · 46.5 ·
50.1 · 55.0 and only then jumps to 68.4. Her own record, reconstructed exactly from the per-rung W-L
and named by the counting window: **9 events below the 125, exactly 2 exits before the quarter-final,
both at W75, and both R16 – she won her opening match and lost the second.** The model predicts
**1.92**. ⭐ **Below the WTA 125 she did not lose a single opening match all season.** The one first
round she did lose was her one WTA 250, for 1 point – which is item 4 from the other side. A 32-draw
is five rounds; a 78%-QF player goes out early one event in five. "Periodically" is the right word and
the right rate, and there is no second defect underneath item 4.

### ITEM 2 – THE SLAM DOOR: 104 → 112

**Verbatim:** «112 и надо подумать про wild card 8». **BUILT.** Still the rulebook's own number – it
publishes **three** permitted compositions, 104/16/8 · 108/12/8 · **112/8/8** – and it creates no
collision, which is why he took it over his own earlier "+16 = 120" (`wta500.acceptsRank` is already
120, and a Slam must not share a door with the rung two storeys below).

| cut | careers refused | median weeks refused |
| --- | --- | --- |
| #104 (old) | 13/14 | **29** |
| **#112 (shipped)** | 13/14 | **14** |
| #120 (his earlier idea) | 11/14 | 6 |

**0 of 14 stall at either setting** – the door was a speed bump and is now a smaller one.
⚠ **Measured separately, it moves the n=90 battery by NOTHING** – three medians identical to the
place, career high identical, denominator identical. Only 34 of 90 careers ever enter a major.

⚠⚠ **THE "+16" ARGUMENT DOES NOT TRANSFER TO THE W RUNGS AND THIS IS THE RECORD OF WHY.** There is
nothing to add sixteen to: the 2026 ITF WTT Regulations are ONE "System of Merit" ordering with no
published cut anywhere in it – an unranked player is not refused a W75, she is placed at the bottom of
the list. The Slam is the one rung whose regulation states a count. At the W rungs the honest version
is the **soft tail**, ruled against on 16.08, and **the acceptance cuts stay hard.**

### THE WILD CARDS – SHAPED AND COSTED, DELIBERATELY NOT BUILT. **FOR HIM.**

⚠ **The frame first: a wild card is not a fix for a stall, because there is no stall** (0 of 14). It
buys a story, not progress. Three rulings he owes:

1. **WHO.** Reality uses three grounds and we can express two. **A home player** needs a host nation on
   the event – there is no venue machinery anywhere in `src/` – but that is derivable from
   `(seed, event.id)` at zero persisted bytes, and `AiPlayer.nation` already exists. **A young
   prospect** is free (`juniorReservedPlace` is the same idea one ladder down). **A returning name is
   NOT expressible and should be dropped explicitly**: field pros persist zero bytes, so "she used to
   be #12 and has been away" has nowhere to live.
2. **CAN SHE GET ONE.** ⭐ **Recommended: the home-nation card only** – it reads as a reward rather
   than a gift, and it is the only shape with a cap inside its own definition (at most one major a
   season can be her home major). A form threshold is a second acceptance rule with its own tuning; a
   random card will be read as the engine deciding her career for her.
3. **THE MARKER.** A badge on the event row in `SeasonScreen.vue` plus one line in
   `TourBriefingDialog.vue`. ⚠ Another agent is in `SeasonScreen.vue` this week, and CLAUDE.md's
   round-20 rule makes the 375x667 mounted assertion on that dialog a hard cost line.

**Cost:** the eight held places are **`fillOnRamp`'s exact shape** – that mechanism already holds and
fills slots in a W draw – so the AI half is S/M. **Her own card is M-L**: it is a new acceptance rule
and owes its own bench. ⚠ **And it does not close the refused band** – only #128 does, and #128 is
"everybody in the draw gets in", which is not a door.

### ITEM 2b – THE WILD CARDS: **BUILT** (17.08)

**Verbatim:** «2b. Wild card ×8». The shape is the one costed the day before and recorded in the
section above – **home-nation cards only**, she can receive one on the same rule as everybody else, a
marker on the tournament card. `docs/specs/the-wild-cards-2026-08.md` is the spec.

**What a wild card is now.** Eight of a Slam's 128 are held and given to players of the event's HOST
NATION whom the acceptance list refused – outside `slam.acceptsRank` (112) and inside the rung's own
entrant band ceiling, roughly **#113–#333**. The host nation is derived from `(seed, event.id)` on its
own sub-stream at **zero persisted bytes**; no schema moves, no migration, no golden fixture.
Qualifying is still unmodelled and stays that way: a qualifier earns a place in a draw we do not run.

⚠ **One mechanism, two configurations.** The eight held places are `fillOnRamp` called a second time,
not a second held-slot mechanism – the pool filtered to the host nation, the door inverted to
"the rung refused her", and its own `seed:wildcard:` stream so the field the week already selected is
bit-for-bit unchanged. **Nothing is added to MAIN.**

⚠ **A RETURNING NAME IS DROPPED EXPLICITLY, and it is written into the code so the next reader does
not try.** Field pros are re-derived per season and persist zero bytes, so a former ranking has
nowhere to live. Unrepresentable, not unbuilt.

⚠ **THE GAP THE BUILD FOUND, and it would have been a silent dead branch.** The onboarding wizard
offers twenty-four countries; the population's `NATION_WEIGHTS` has thirty-six and **`BY` is in the
first and not the second** – so a player from there would have had a mechanic that never fires and no
way to learn why. `HOST_NATIONS` is the population's pool plus the playable codes it lacks, and a
source pin now holds the two lists together across a boundary the engine may not import across.

⚠ **The one guard re-aimed, and it was strengthened rather than loosened.** The wild card is the first
door on this ladder that is a fact about ONE TOURNAMENT rather than about a rung, so
`tierOpenFor` gained an optional event id and `tests/rankingGate.test.ts` now names the event on BOTH
sides. Asked without one, every existing caller reads exactly the acceptance cut it read before –
`Snapshot.tierOpen` still says "the Slam takes the top 112", which is the honest per-rung summary.

⚠ **It is not a fix for a stall, because there is no stall** (0 of 14, §5b of the round-21 spec). The
measurement was aimed at the opposite question – *did it move anything it should not have* – and the
answer is in the spec's §4.

---

## 17.08.2026 – The college tariff: legible rungs, an annual drawdown, and a bill priced on what the family actually has

Spec: [`docs/specs/the-college-tariff-2026-08.md`](specs/the-college-tariff-2026-08.md). The owner:
«По колледжу надо собрать понятные ступени с прозрачной оплатой и годовым списанием с учетом доходов
семьи на момент поступления и прочего. Копят деньги и оплачивают. Какая дельта? Может она
околонулевая будет или всё-таки расходы перевесят.»

⭐⭐ **THE ANNUAL DRAWDOWN ALREADY EXISTED AND THE GAME DENIED IT.** `resolveCollegeBill` has debited
the family's share weekly since v51 and written a `tuition` ledger row every time. Nothing about the
flow was built. What was missing was every surface: `tuition` was absent from the Money screen's
category table, so the largest single outgoing of four years fell into **Other** – and **three shipped
lines said "the family stops paying" / "the family still pays nothing"**, including the button that
commits her to another year of the bill. When v51 priced college it fixed the one copy of that claim
on the card it was editing and left the other three.

⭐⭐ **THE NEED LAYER STOPPED READING A LABEL.** `needShareByBackground` was three constants keyed on a
value chosen at onboarding, five seasons before she enrols. It is now a phase-out over her family's
real position that week: annualised parent income plus savings above a shield, spread over the four
years. **The label was measurably wrong** – at the fork a *working* family has saved **$57,555 at p75**
against a *wealthy* one's **$21,297**, because the wealthy career burned its capital on the tennis.
⚠ The SHAPE is sourced (federal aid has a floor band, a taper and a cut; *Trends 2025* names incomes
**and assets** in one clause); **the two knots are ours** and the spec says why at length – our income
axis is a contribution to the tennis, not a household income, so a real federal threshold laid over it
would hand every family the full layer and delete the question.

⚠⚠ **THE MERIT-ONLY AWARD SURVIVED AND IS NOW MEASURED, NOT ONLY TESTED.** Athletic share by
background, control vs change: **53.2 / 59.0 / 67.4** against **53.2 / 59.0 / 67.4** – identical to the
decimal, programme split identical. The sweep that guards it **gained** two axes (income, savings) and
is mutation-proved.

⭐⭐⭐ **THE DELTA, AND IT IS REPORTED AS A DISTRIBUTION BECAUSE A MEDIAN CANNOT ANSWER IT.** Paired
college-minus-tour over four years, n = 53: median **+$4,114** – near zero – over a spread of
**−$1.09M at p10 to +$172,950 at p90**, with **25 of 53 (47%) better off on tour**. By background,
median / share better on tour: **working −$94,537 / 61%**, **middle +$15,304 / 48%**, **wealthy
+$29,108 / 25%**. ⚠ **«Расходы перевесят» is true for most working careers – but the thing outweighing
college is what the tour would have paid her, not what the degree cost:** the whole four-year bill is
$15k–$48k inside a delta that spreads over a million.

⚠⚠ **A NON-AMERICAN IS NEGATIVE IN EVERY BACKGROUND AND 70% DO BETTER ON TOUR** – and a non-American
**working** family is negative at every quantile from p10 to p90, **17 of 18 careers better off on
tour**. Both halves are primary law (the out-of-state sticker; 34 CFR §668.33), so it is flagged and
not tuned. The card states the figures and does not advise – ruling 4 of 30.07 stands.

⚠⚠ **AND THE TARIFF IS NOT WHAT MOVED THE DELTA – THE WILD CARDS WERE.** Three arms, each named by
commit: pre-wild-card median **+$26,152** (43% better on tour) → wild cards, same tariff **+$4,114**
(47%) → wild cards, new tariff **+$4,114** (47%). **Somebody else's wave cost the college arm $22,038
of median advantage; this one moved it by $0.** Measured in passing and handed over, not a complaint.

⚠⚠ **THE PROVENANCE LESSON, AND IT IS A NEW WAY TO GET A BROKEN ARM.** The first pair of arms was
built at "the commit before mine" and "my commit" – and another agent had landed the wild cards in
between, so the pair measured my change **plus theirs**. It announced itself as a merit-only award
appearing to move with family wealth. **In a shared checkout the control is not the previous commit,
it is MY COMMIT WITH MY CHANGE REVERTED**, and the arms were rebuilt that way (reader checks both
directions: `needTest` absent on the control, present on the change; wild cards present on both).

⚠ **The bill takes more than the table it replaces** – four years cost a working family **$15,431**
against **$4,751**, a middle one **$47,558** against **$36,201**, wealthy unchanged. The cause is the
asset term, which is the half the label could never see. Reported with the two knobs named
(`assetShieldCents`, `noNeedAboveCents`); nothing measured refutes the values, so they ship.

**No schema change.** The funding band is derived from two fields the offer already carries and
`billPerYearCents` is a wire field read off the persisted `fork.offer`, so a career mid-course keeps
the contract it agreed to at nineteen. ⚠ `tests/coach-travel-edge.test.ts` is red on three frozen
hashes – **verified already red at the wild-card commit, in a clean worktree, before any commit here
existed**, so it belongs to that wave.

**MEASURED, and both instruments named their commit.** A = `5737c40` with the engine commit
`fd66d52` reverted; B = `5737c40`. ⚠ The obvious A – the branch head before I started – would have
been WRONG: another agent committed college work in between, so "before and after" would have
credited the wild cards with their change. Written up in `the-wild-cards-2026-08.md` §4a.

* **`ladder-baseline.ts --seeds 10`**: Slam entry RATE flat, career-high median **#94 → #95**,
  survival and college unchanged in shape. Careers *reaching* a Slam 44 → 51 of 90 – but the rank at
  first entry stayed inside the cut (#105 → #106 median), so that is the population reshuffling, not
  the wild card letting anybody in.
* **`big-rung-finishes.ts --seeds 6`**: per ENTRY the Slam got harder (lost her first match 41.8% →
  **44.3%**); per CAREER more got there (16/54 → 20/54). **The two moved in opposite directions, as
  predicted.** No Slam title and no Slam final in either arm.
* **`wild-card-reach.ts --seeds 6`** – ⭐ the number he asked for: **49 of 54 careers are offered at
  least one, median 2 per career over thirteen seasons, about one every five seasons**, and every
  offer landed between **#113 and #323, median #174**. A story, not a remedy.

⚠⚠ **AND THE FINDING THAT OUTLIVES THIS ITEM: both shipped instruments are BLIND to her half.**
`tools/econ-bench.ts`'s entry loop pre-filters the week with `tierOpenFor(world, e.tier)` – the
per-rung gate, no event id – so a Slam a wild card opens is skipped before `enterEvent`, which would
have accepted it, is asked. The fix is one argument and is **deliberately not made here**: that file
is shared measurement infrastructure and another agent was mid-run against it. It needs its own
re-measure. ⚠ **The game is unaffected** – `snapshot.ts` and `enterEvent` both gate per event.

⚠ **Frozen careers: ONE of three moved** (`selfTravelling`), per-key diff taken first, and the A arm
reproduces all three shipped constants at all three schema versions – so none of it is the other
agent's. `rngMain` unmoved; the frozen MAIN capture 41550 / `e6b0c709` still verifies.

---

## 17.08.2026 – ⭐⭐ COLLEGE, REBUILT TO HIS OWN SCHEME: a tier is a PLACE with a PRICE, and the player picks it

**He read yesterday's college report and did not understand it, and he was right not to.** What it
reported was a DELTA AGAINST THE TOUR – inherited from the old plan where college was "the third
answer at the fork". He does not want a comparison:

> «Есть стоимость в год, она складывается из 52 недельных платежей семьи простым суммированием, плюс
> может быть ситуация, что есть деньги на счете и семья хочет выбрать колледж дороже… И всё. мы больше
> ничего ни с чем не сравниваем.»

And he could not find where **$8,673 a year** came from under a sourced **$30,990** sticker – because
it is the family's RESIDUAL after the award and nothing on screen said so.

**THE SCHEME, BUILT AS HE APPROVED IT** (`docs/specs/the-college-choice-2026-08.md`). Three places on
the three sourced College Board stickers – **$30,990 · $50,920 · $65,470** `[S]` – a merit-only award
that is a share of the price of **the place she chose**, the family paying the rest in 52 weekly
payments, and **the choice is the player's**. The old `strong`/`solid`/`small` were funding SHARES
(0.85/0.55/0.30) derived from her results over one price; the player chose nothing and the tiers were
not places. **Schema v52**, append-only migration, golden fixture.

⚠ **He guessed the ceiling rule exactly and should be told so.** A scholarship cannot exceed the
price – that is **NCAA Bylaw 15.1**, and the trim falls on the NEED layer (15.1.3), never on the
award, because trimming the award would make a merit number move with family wealth.

⚠⚠ **WHAT IS SOURCED AND WHAT IS OURS.** The three PRICES and the residence split are sourced.
**The squad (55/65/75), the recruiting bar (11/18/23) and the dual-match season are OURS**, labelled
as ours in the code and in the spec's §0a. The recruiting bar at least sits on a MEASUREMENT – the
median/p75/p90 of our own junior score – rather than on taste.

**MEASURED, and both arms named their commit.** A = `9dca805` with `9dca805` reverted in a dedicated
worktree; B = `9dca805`. ⚠ The obvious A would have been wrong: another agent is committing wild-card
work on this branch, so "the head before mine" measures both waves. `git grep COLLEGE_TIERS -- src/`
returns nothing on A and three files on B, so neither arm is a tree where the change sits without its
reader. n = 53 both sides, same policy and seeds.

* **The choice is real and it spans $23,128 a year.** Median family bill: **state $0 · national
  $14,144 · private $23,128**. Arm A's single offer sits almost exactly on the new NATIONAL place
  (72.4% covered against 72.2%) – so the rebuild did not make college dearer, it **put a spread around
  the one price there used to be**.
* **⚠⚠ AND THE DEAR PLACE CAN NOW END A CAREER. 6 of 53 go bankrupt inside the four years at
  `private`, 1 at `national`, none at `state`. Arm A: 0 of 53.** Nothing removes the college ANSWER –
  all three places are on the card and a family that cannot pay goes into debt – but the debt can now
  run to bankruptcy. **Reported, not tuned away: §5 of the spec has the three levers and it is his
  call.**
* **⚠ THE THIRD DIMENSION I PROPOSED IS TINY, AND THAT IS THE HONEST ANSWER.** Four years of the dear
  squad's match play against the cheap squad's is **+0.06 of one skill point** (+1.11 / +1.14 / +1.17).
  The mechanism works and is monotone; the amount is invisible, because at nineteen she is nearly out
  of headroom – P5 measured the whole coached/un-coached gap at 0.12. **Predicted before the build
  (P4) and it held by a factor of eight.** So **"the chance of returning to the tour" is FLAT too**:
  0/53, 0/53, 1/53 come back with a professional rank. **The tier's currency is money, not her game.**
* **⚠ The return-to-tour dimension was deliberately NOT built as a die.** A per-tier probability that
  she "makes it back" would override the career the player had. Its natural home is the wild-card
  mechanism another agent is landing on this branch; named in the spec, not touched.

**The three frozen careers moved by exactly `schemaVersion`** – rolling v52 back to 51 reproduces all
three old hashes byte for byte (`PRE_V52`). `rngMain` untouched; the frozen MAIN capture 41550 /
`e6b0c709` is not re-pinned (the offer draws three times instead of one, still on
`seed:collegeoffer:<week>`).

⚠ **`tests/e2e-fixtures.test.ts` is RED and deliberately left so**: the e2e manifest is at v51 and
needs `npm run e2e:fixtures`, which this agent was instructed not to run.

## 17.08.2026 – ⭐⭐ DOES SKILL DECIDE A MATCH? Both his sentences are true, of different halves of the table (MEASURED, NOTHING SHIPPED)

**His oldest complaint, made more than once:**

> «есть впечатление, что скилл особо ни на что не влияет… когда играют топ-50 против топ-200 или
> топ-300 – это совсем другое дело… Я бы хотел, чтобы у нас тоже появились четкие формулы, по которым
> более менее точно можно предсказывать.» And: «Я допускаю, что 300 вполне может обыграть 50… но
> вероятность такого довольно мала, как мне кажется. Можно поискать статистику.»

**⚠ NO CONSTANT MOVED. Not a line of `src/` changed.** The wave is a research document, a bench and a
spec: `docs/research/the-upset-rate.md`, `tools/skill-gap-odds.ts`,
`docs/specs/the-skill-gap-2026-08.md`. Everything below is measured at commit `82b16b8`, 40 worlds ×
25 sims per rank pair = 17,000 played matches and 2.4 M logged points, and the run reproduces
byte-identically.

**THE STATISTIC HE ASKED FOR EXISTS, WITH A CAVEAT THAT IS PART OF THE ANSWER.** Nobody has published
an empirical WTA table of "the lower-ranked player wins X% at gap N" – we looked hard and it is not
there. What exists is two sourced models that **agree on one constant: 124 Elo per doubling of rank**
(Klaassen & Magnus's women's λ = 0.715, fitted on Wimbledon 1992–95, N=504; and a straight-line fit to
the live Tennis Abstract WTA Elo list, 2026-08-03). Every probability is therefore tagged `[I]`, never
`[S]`. **A #300 beats a #50 about one time in eight – 11–14%.** His instinct was right.

**⚠⚠ AND AT THAT GAP OUR GAME IS ALREADY MORE DECISIVE THAN THE SPORT, BY A FACTOR OF THREE.**
Ours: **4.3%**. #50 vs #200: sport ~19–20%, ours **7.3%**. #50 vs #100: sport ~33–39%, ours **21.1%**.
**We are not flat in the band he named. We are too steep.**

**⚠⚠ HE IS RIGHT ANYWAY, AT THE PLACE HE ACTUALLY PLAYS. #1 against #10 is a 47.4% upset in our world
– the world number one is a coin flip against the world number ten.** That is the flatness he can
feel, and it is exactly where a career that has arrived spends the rest of its life.

**THE MECHANISM IS NAMED AND IT IS NOT IN THE MATCH ENGINE.** Both suspects were checked and both are
innocent: the point→match compounding reproduces the literature 4 times out of 4 (±0.3 points), and
**no clamp binds anywhere – 0 of 40 worlds on `BASE_CLAMP`, 0 of 2,404,297 logged points on
`FINAL_CLAMP`** (probed for reachability, not assumed: core 100 vs core 0 does hit it). The match
model prices a core gap almost perfectly logistically at **1 core point = 20.2 Elo**. What a *rank*
gap is worth is decided by **`FIELD.tiers` in `src/engine/season/fieldPros.ts`**, where core is drawn
**uniformly inside a storey** – so rank carries no skill information *inside* a storey and all of it
sits at the seams. Per doubling, against the sport's 124 Elo: **#1→#10 = 7 Elo (×0.06)**, #10→#50 = 67
(×0.54), **#50→#100 = 269 (×2.16)**, #500→#1000 = 135 (×1.09). **Over the whole table our span is only
23% short – it is laid on the rank axis as a staircase instead of a line.** `fieldPros.ts` says so
itself: *"Step 2 re-deals every core in this table off the real Elo curve"* – step 1 shipped, step 2
never did.

**AND WHY MOVING THE FIELD MOVED THE WIN RATES WHILE MOVING HER DID NOT.** The engine's response to
skill is steep – **+2.84 points of match probability per core point**, and Ines's measured +6.7 over
her band is worth **+18.3**. What is flat is her ACCESS to it: four years of the dear college squad is
**+0.06 core = +0.17 points**, the whole coached/un-coached gap is **+0.12 core = +0.34 points**,
against a world axis of 59 core points. **The complaint "my choices do not matter" is a different
defect in a different file (`development.ts`), and no change to the match model touches it.**

**THE PROPOSAL, UNSHIPPED, AND THE THING HE HAS TO RULE ON.** The legible formula he asked for already
exists – `P = 1/(1+10^(−ΔElo/400))`, `ΔElo = 20.2 × core gap` – and could be shown on screen tomorrow.
What is missing is `core(rank) = C0 − s·log2(rank)` with a **constant** `s`, in `fieldPros.ts`, leaving
`match/` untouched. ⚠ **The gain and the slope are the same move seen twice** (their product is pinned
by the sport), so the pair has **one free parameter and it is not the odds** – it is where the core
scale sits. `gain ×1.5` is the minimum-disruption setting by summed core movement (54.7 against 99.8
and 71.9), and leaves #300 where it stands.

⚠⚠ **THE PRICE, AND IT IS HIS CALL: the upset he wants "rare but real" becomes THREE TIMES MORE COMMON
than today – #300 over #50 goes 4.3% → 12.9% – and it cuts both ways.** The #300 who beats his
daughter also triples. **The rate being aimed at is 12.9%, one match in eight, and it is the sport's
own number rather than a taste** – he can keep 4.3%, take 12.9%, or pick anything between by scaling
λ, which is defensible because the sourced constant carries a top-heavy era in it (its own base rate
is 7–13 points above the modern game's). **What he buys is that the top of the table stops being a
lottery** (#1 vs #10: 47.4% → 7.3%). **Blast radius: the whole game** – every acceptance cut, the W15
on-ramp in both directions, ladder pace, sponsors, the wall, the endings, and every existing career's
world re-deals (no schema bump – field pros are derived and take no MAIN draw; 41550 / `e6b0c709`
untouched). Nothing is done until he rules.

---

## 17.08.2026 – round 21, the owner's six answers on college (`docs/specs/the-college-answers-2026-08.md`)

He read the college rebuild and pushed back on six things. **One was a bug in an instrument, one was
scope creep, one was a question with a plain answer, and three were right.**

**⭐⭐⭐ 1. THE ROAD BACK WAS NEVER GONE – THE PROBE STOPPED WALKING.** «обратной дороги в тур по сути
нет… Откуда взялась эта статистика вообще?» It came from `college-choice-probe`, which sampled her
rank **on the graduation week** – the one week of the whole career when the 52-week ranking window is
empty by construction. That column could only ever print zero. **Walked past graduation, 96–98% of
careers hold a WTA rank again within one season, at a median of THREE WEEKS, median #157 a year out.**
Every candidate was checked rather than assumed: the career does not end at the fork, `leaveCollege`
fires on both routes, the ladder does not refuse her (W15's floor is a LATCH, not a rolling window),
and the horizon runs to 38. **No engine change was needed and none was made.** New instrument:
`tools/college-return-probe.ts`, and the old artefact column is now printed beside the real one.

**⭐⭐ 2. `Squad 55` IS OFF THE CARD, REPLACED BY A MEASURED ODDS – he was right.** A squad number was
ours, on a scale the card never printed her own number on, so there was nothing to compare it to. The
row now reads **«Top 100 for 38 in 100»** – 38 / 40 / 34 careers in a hundred reach the world top 100
within four years of leaving, measured at `82eb452`, n = 53 per place, with the window named under the
list. **⚠ AND THE HONEST HALF: THE PLACE BARELY MOVES IT.** Among careers the bill did not end it is
38 / 40 / 38. The dear place's lower figures are **six families going bankrupt**, not a weaker
programme. What would make the three differ is college MATCH RESULTS feeding the ladder – named, not
built. Staleness is caught mechanically: `COLLEGE_ODDS_MEASURED_AT` fingerprints every tier input and
`tests/college-offer.test.ts` block F goes red naming the probe to re-run.

**3. WHERE 72% COMES FROM.** The `0.85 / 0.55 / 0.30` he is quoting no longer exist – they were the
old funding bands the rebuild replaced. 72% is `her junior score / the place's recruiting bar ± 0.10`.
**Sourced:** the three prices, the Bylaw 15.1 ceiling and its trim falling on the need layer, «most
awards are partial», the equivalency fact, the residence split, the federal need shape and its
nationality bar. **OURS:** the recruiting bar 11 / 18 / 23 (measured quantiles of our own junior
score), the spread's size, the need knots, and the junior score itself. ⚠ **And the ladder straddles
the only sourced bound there is** – 8 scholarships ÷ 9.4 roster ≈ 85% at a fully funded programme –
with the cheap place ABOVE it at 100%. **That is the rung most worth arguing with.**

**4. THE NAMES.** «Штатное / национальное / частное» were the College Board's own column headings and
«national» read as a rank. Now **the university at home · a university out of state · a private
university**, in ONE copy (`COLLEGE_TIER_NAME`) instead of two. The persisted ids are untouched.

**⭐⭐ 5. THE COLLEGE SEASON IS SHRUNK TO HIS OWN SHORTCUT, AND I COULD NOT ARGUE OTHERWISE.** Thirteen
weeks at 1–3 matches is **39 unattended matches a year** inside the branch designed as «перелистывание
1 года за клик», and «родители не будут посещать все игры в колледже» is decisive. It is **two
national trips a year** now. **Measured cost, A = `82eb452` with `79ef9ce` reverted in a worktree, B =
`82eb452`:** the four-year skill gain falls by 0.03 / 0.07 / 0.10, and **the tier's development
dimension goes from +0.06 to +0.00 – it is gone.** ⚠ Arm A reproduces the previous phase's published
figures exactly, which is what proves the arm. **One constant returns the season if he disagrees.**

**⭐⭐ 6. THE BANKRUPTCIES ARE REAL AND THEY ARE ALSO AN ARTEFACT OF A MODEL OF A PLAYER.** Income
arrives every week of the freeze ($370–$371, no `inCollege` guard on `resolveParentIncome`), savings
are the balance the bill is drawn against, and banked prize money is in it. The traced career enrolled
with **$3,161**, paid **$630 a week** against **$370 a week** coming in, with **everything else at
$0** – no coach, no travel, no entry fees – and was under water in **eighteen weeks**. **Nothing is
wrong with the arithmetic.** But the 6 / 53 was measured under «dearest always», which forces the
private place on the **15 careers the card already marks «Beyond what the family has»**. **Under
dearest-AFFORDABLE it is 0 of 53.** Reported, nothing tuned.

⚠⚠ **A PROVENANCE NEAR-MISS, RECORDED BECAUSE IT ALMOST SHIPPED.** An earlier run of the return probe
survived the kill meant to stop it, finished against the thirteen-week tree, and wrote over the same
output path. A complete and plausible table (42 / 38 / 38) described a tree that no longer existed and
**was already written into `COLLEGE_TIER_ODDS`** before the elapsed-seconds line changing between two
reads of a write-once file gave it away. **A measurement is not identified by its filename.**

## 17.08.2026 – ⭐⭐ THE SKILL LAW SHIPPED: strength is the live 2026 Elo curve, and the top of the table stops being a lottery

**He ruled twice, and the second ruling reversed the first plan.**

> «я хочу, чтобы "верх таблицы перестаёт быть лотереей" произошло… шансы выиграть должны быть у всех,
> но не у всех одинаковые.»

and then, on which statistic we aim at:

> «"расчёт по живому рейтингу Elo на август этого года" – вот это же супер-ценная и актуальная
> информация, **нам не нужно доминирования, как в 90х**.»

**⚠ THE FIRST PLAN WAS WRONG AND WAS NOT SHIPPED.** It fitted ONE slope (124.2 Elo per doubling, from
Klaassen & Magnus's women's λ, **Wimbledon 1992–95**) and paired it with a ×1.5 lift of `SKILL_K`.
Against the live 2026 list that would have fixed #1 v #10 and made **every other row worse** – the
1990s dominance he had just refused. **And our own live-Elo column was wrong too**: it had been read
by hand as "the median within ±12 ranks", a window that averages the world #1 with #2–#13 and printed
**#1 = 2058** where the real figure is **2194.6**. The headline row halved on correction: #1 v #10
went **41.6% → 23.9%**. The whole report is now parsed – 547 (rank, Elo) pairs, **no player names** –
into `docs/research/raw/2026-08-17-wta-elo-by-rank.json`, and the bench re-derives the reference from
that file rather than from our own constant.

**⚠⚠ FITTING THE LIVE CURVE MADE THE CHANGE SMALLER AND KILLED THE GAIN LIFT.** At the shipped gain
our Elo profile already tracked the live list from #100 down (−633 vs −665 at #200, −958 vs −995 at
#1000). **The entire defect was #1–#100.** So `SKILL_K`, `RALLY_K` and `PACE_K` are **untouched** and
`src/engine/match/` does not change at all. What shipped is `SKILL_LAW` in `season/fieldPros.ts`: the
live list's binned-median curve, `core(rank) = 76.4 + (Elo(rank) − 2195) / 20.2`.

**MEASURED, both arms in clean worktrees** (B = `a412162` at `b02537c`; A = the same commit with that
one reverted – reader check `grep -c coreForStanding` returns 0 on A, and the shared checkout was
NOT used because the other agent's tree went dirty in `development.ts` and `world.ts` mid-wave):

* **Mean absolute miss against the live sport: 12.44 → 2.79 points on his five rows** (7.36 → 2.44
  over all seventeen). #50 v #100 **21.1% → 39.3%** (live 38.0); #50 v #300 **4.3% → 10.1%** (live
  12.5); **#1 v #10 47.4% → 31.3%** (live 24.7) – the top is no longer a coin flip.
* **Seven of eight rank segments are now inside 6% of the live curve's own local slope.** The flat top
  (×0.06) and the #50/#100 cliff (×2.16) are both gone.
* **⚠ THE POINTS TABLE DID NOT MOVE AT ALL** – measured, not argued: the merged 1,600-row ranking
  hashes **identically** on both arms across five worlds. Every acceptance cut admits exactly the same
  population, the points economy is untouched, no schema, no migration.
* **The frozen capture held for the eighth time**: 41550 / `e6b0c709`, head and tail byte-identical.
  Only the derived `kidRank` moved, **93 → 88**, re-pinned with its reason (guard re-aimed, not
  deleted); the control passes 44/44.
* **⚠ Her own edge did NOT shrink**, which was the risk flagged before the build: +6.7 core is worth
  **+18.34 match points on BOTH arms**, byte-identical, because the gain never moved.

**THE D&D HALF IS BUILT.** `src/engine/match/rating.ts` gives every player a rating whose *difference*
reproduces the engine's own match probability to **1.03 percentage points**, measured over every build
pair on all three surfaces and mutation-verified. The calendar card now prints
**"Rating 1642 vs 1801"** under the odds ring it already had, so the percentage stops being magic.
⚠ The first version of that rating was wrong by up to **7.98 points** – converting a win probability
against a distant reference does not compose – and the test is what caught it; the epitaph is in the
file.

**⚠⚠ AND THE THING HE MUST RULE ON, NOT TUNED AWAY: THE CAREER ACCELERATED HARD.** Median career high
**#97 → #12**; median rank at 25 **#152 → #18**; WTA 250 title 15.4%, QF+ 46.6%. **It is not an odds
error and the arithmetic proves it**: `rollPotential`'s own measured output is p50 core 63.2, and
under the shipped law core 63.2 **is** world #15 – against a measured median of #12. **The old table
hid this by making all 64 of its top storey superhuman. Honest strengths did not break the ladder;
they exposed that the ladder was calibrated against an inflated top.** The dial is
`(SKILL_K…, SKILL_LAW.eloPerCore)` scaled together – **the odds are invariant to it** – and there is
no setting that fixes both ends: `×2.0` restores the old pace (#118) and lifts #1600 from core 17.2 to
**49.6**, burying the W15 on-ramp. Three options, his call, in `docs/specs/the-skill-gap-2026-08.md`
§7d: re-tune `rollPotential` (a separate wave), take `×2.0` and re-derive every `entrantPctBand`, or
accept that careers reach the top ten.

---

## 17.08.2026 – round 21, the owner puts the college development dimension back (`docs/specs/the-college-answers-2026-08.md` §10)

> «да, **она училась и работала**, мы точно знаем на сколько за каждый год в колледже надо прибавить.»

**⭐⭐⭐ THE GAIN COMES FROM THE PROGRAMME'S COACHING, NOT FROM PUTTING THE MATCHES BACK.** He killed the
thirteen-week season on a lore argument he was right about, so rebuilding development out of match
count would have smuggled it back and made its size hostage to a trip count he had already ruled on.
Each place now names **a rung of the coach ladder the game already has** – budget / middle / high –
so **no magnitude is invented** and a re-tune of the coach ladder moves the college places with it.
`elite` is deliberately unreachable: a university programme is not better than the best coach alive.

**⚠⚠ WHAT THIS ACTUALLY FIXED IS OLDER THAN THE SEASON IT REPLACES.** `growWeek` read `coach: null` for
all 208 college weeks, i.e. **`self` = 0.82, the parent-on-the-court rate**, for a girl at a university
with a squad and a training week. Nobody was coaching her. **And the family is still not billed**:
`coachWorksThisWeek` is untouched and still false at college, because its own comment says one clause
moves the bill and the rate together – right for a hire, wrong for a scholarship. The rate moves
through a separate optional argument no billing code reads.

**MEASURED, A = `3b6d92e` with `3b6d92e` reverted in `../tb-dev-A`, B = `3b6d92e` in `../tb-dev-B`.**
Both arms in worktrees at MY commit, because another wave is re-dealing the whole field's skill.
Four-year skill gain **+1.21 / +1.30 / +1.37** against A's +1.07 / +1.06 / +1.07 – **the cheapest→
dearest spread goes +0.00 → +0.16**, nearly three times what the thirteen-week season ever produced.
In his frame: **93% / 100% / 105% of a coached year.** ⚠ **The two arms' full outputs differ by THREE
LINES** – every money column is byte-identical, because none of them reads development.

**⚠ «МЫ ТОЧНО ЗНАЕМ НА СКОЛЬКО» IS NOT A SOURCE AND THE SPEC SAYS SO.** The SHAPE is defensible; the
budget/middle/high **assignment is OURS**, labelled ours in `COLLEGE_TIERS` in the same words the
recruiting bars carry. What would replace it is a calibration against our own cohort, which needs
college match RESULTS – the same build already named and not done.

**⭐⭐ THE STALENESS PIN WAS BLIND, WHICH IS WHY IT WAS TESTED RATHER THAN TRUSTED.** Asked to check
whether moving a tier's development trips it: **it did not.** It folded three NAMED fields, so
`coachesAt` was invisible to it – moving `private` from `high` to `elite` left it green. **Fixed**: it
folds the whole tier object, keys sorted, and the mutation case now asserts every property of every
place is inside the fold. It went red on this change and named the probe to re-run.

**⚠⚠⚠ AND THE RE-RUN SURFACED SOMETHING THAT IS NOT COLLEGE'S.** The card's top-100 row went **38 / 40
/ 34 → 85 / 93 / 74** in three hours. **The paired arm proves it is not the coaching**: with the
coaching reverted in the same tree the row still reads **85 / 85 / 72**, and the coaching is worth
**+0 / +8 / +2**. The jump is `a412162`, the skill wave's re-deal of the field's rank-to-core law. **On
this tree the median college career peaks at world #16** against #114 three hours ago, 78–81% reach the
top 50, and she is ranked again one week after graduating instead of three. **That is the owner's to
rule on and is not this phase's to tune.** The measured figures were shipped on the card because
leaving the old ones would be a false statement about this build; **a re-measure is owed when the
skill wave settles**, and the college fingerprint cannot enforce it – it folds the college tier table,
while the field's strength lives in another agent's file.

**⭐⭐ The dear place now says something true and uncomfortable**: best development (+1.37), worst odds
(74%). Eleven careers there never finish, and the survivors come out with $64,903 against $116,844 to
fund a comeback with. **You pay more, you train better, and you can still price yourself out of the
return.**

---

## 17.08.2026 – round 21, the talent breakdown: college is not the lever, and the re-deal may have broken more than the pace (`docs/specs/college-by-talent-2026-08.md`)

> «вот это мощный темп, конечно, но мне кажется малореалистичный. А еще мне интересно посмотреть на
> разбивку по бесталанная, средняя, талантливая и одаренная … 22 года - это у нас вроде где-то на
> финальной части пути до максимума, верно? Может быть тогда мы проанализируем и примем решение,
> нужно ли притормозить развитие в колледже и если да, то на сколько.»

**⚠ NOTHING IS SHIPPED. The recommendation is DO NOT SLOW COLLEGE, and the options are priced in §7b.**

**HIS PREMISE ABOUT 22 IS RIGHT AND IT IS SHARPER THAN "somewhere near".** `ageCurve` grows 13→18 and
`plateauStart` is **23**. College is 19-23, so **the scholarship occupies the last four years she can
grow at all** – it ends the week the plateau begins. That is why "is the pace realistic" and "should
college be slowed" arrive as one question.

**⚠⚠ THE GAME HAS NO TALENT BANDS AND HIS FOUR WORDS HAVE NO CODE TO ATTACH TO.** `rollPotential`
draws a **continuous** per-attribute headroom out of `potentialBand` [4, 26]; nothing slices it,
nothing names it, and #11 records that the ceiling is deliberately never shown. The one constant that
bands a ceiling is `ECONOMY.academy.ceilingBand` [56, 70] – the scout's ruler, not a set of bands. **So
the four bands are quartiles of `ceilingOf(potential)`, they are OURS, and his words are in the report
and in no source file.**

**⭐⭐ COLLEGE IS NOT THE LEVER, AND TWO INDEPENDENT ROUTES AGREE.** (a) Off the shipped constants: the
whole dimension spans **0.30 skill points** (`self` 0.82 → `high` 1.11), and on the shipped rank-to-core
law that is **1 place at #10, 3 at #20, 5 at #50, 3 at #100**. (b) Measured, paired, same girl same
rung: the college↔tour **career-high difference is +1 / −2 / 0 / −1 places** on HEAD and **+6 / +2 /
−11 / −6** on the control. **The acceleration he objects to is eighty-five places (#97 → #12).
College is about 5% of it.** Even option 4 – reverting all three places to `self`, the largest change
anyone could ask for – buys back ~5 places, and it is **not a balance setting**: it reinstates the
older bug where 208 college weeks read the parent-on-the-court rate for a girl at a university.

**⭐⭐ WHAT THE PACE ACTUALLY IS, IN ONE PAIR OF NUMBERS.** Whole population reaching the **top 10**:
**2% / 5% with `a412162` reverted, 46% / 50% with it in** (college / tour, n=105 and 107). The
career-high spread across the whole talent range **collapses from about 100 places to about 6**: on the
control a career high runs #121 for the untalented girl to #33 for the gifted one; on HEAD every band
lands between #6 and #15.

**⭐⭐ AND THE PRICE OF COLLEGE IS NOT RANK, IT IS FOUR YEARS OF HER PEAK – which is the honest answer
to «за какой срок».** Age at career high, college vs tour, **gifted band: 26.9 vs 22.7 on HEAD (+4.2
years), 27.3 vs 24.0 on the control (+3.3).** Later in **8 of 8** band-arm pairs. On the tour arm the
`exit → career high` column goes **negative** for the gifted band (−171 weeks) – she had already peaked
before twenty-three. She is ranked again **1-5 weeks** after graduating in every band, and by
twenty-seven the two answers have converged (#12 vs #12). **So the trade is real and it is a clock, not
a ceiling** – which means making college SLOWER does not make it more of a trade; making the return
harder or later would, and that is a different build.

**⚠⚠ THE FLAG THAT IS NOT HIS QUESTION AND MAY MATTER MORE.** On the control the top-100 rate rises
**4% → 50% → 54% → 88%** with talent – monotone. On HEAD it reads **77% → 93% → 89% → 100%**, and the
top-10 row is **non-monotone**: the untalented band reaches the top ten **50%** of the time against the
average band's **18%**. ⚠ **Nine girls a cell (see below), so it is a flag, not a finding** – but if it
survives, the re-deal did not only make the game faster, it **decoupled the outcome from the talent she
was born with**. Settling it costs one re-run at `--seeds 48`, about an hour a side, no new code.

**⚠⚠ THE LIMITATION THAT GOVERNS EVERY PER-BAND NUMBER, MEASURED RATHER THAN ASSUMED.** `econ-bench`'s
seed is `bench-${background}-${index}` – **the coach rung is not in it** – so 108 career rows are
**36 distinct girls, 9 per band**, each walked at 2-4 rungs, and the backgrounds are uneven (working
3×, middle 4×, wealthy 2×). Same trap `tools/college-fork.ts`'s header already records. **What
survives: the college↔tour comparison (PAIRED – same girl, same rung, same world to the fork) and the
A-vs-B level over the whole population. What does not: the ordering BETWEEN bands.**

**ARMS: B = `7c0d1f1` (HEAD), A = `7c0d1f1` with `a412162` reverted in `../tb-talent-A`.** Checks that
had to pass before either table was read: the two arms differ in **112 lines** (not a self-comparison);
the band cut is **identical to six decimals** on both, because it is taken at week 0 before any career
is walked; **0 of 105 / 0 of 107** careers have a different ceiling across arms; **saturation 2-3%**, so
the age curve and not the horizon stopped the climb; **0%** of college careers ended inside the four
years, so the return columns carry no survivorship gap. ⚠ **The reader was checked too**: `git grep`
for `SKILL_LAW` / `coreForStanding` on the A tree returns one hit outside `fieldPros.ts`, and it is a
**comment** – no live import survives the revert.

**⚠ AND THE INSTRUMENT FOUND A BUG IN ITSELF THAT LOOKED EXACTLY LIKE A NULL RESULT.** The first smoke
run reported *"never ranked 18/18, every career still going"*. `kidAgeExact` takes `(week, birthMonth)`,
not a world; the world argument made it `NaN`, `NaN < TO_AGE` is false, and **the whole post-fork walk
was skipped in silence**. The tell was the clock – 21 seconds for eighteen careers that should have
walked 830 weeks each. ⚠⚠ **`tools/**/*.ts` IS in `tsconfig.app.json`'s include and `tsc` gives
`TS2554: Expected 2 arguments, but got 1` – `vue-tsc -b --force` would have caught it before a single
career was walked, and the bench was run first. New rule: type-check a new bench before running it.**

---

## 18.08.2026 – ⭐⭐ THE AGE CLOCK READS HER DATE, NOT HER MONTH (owner: «чини часы правильно, по дате, померь сколько гейтов поедет»)

He found it by playing: «23 года было в интерфейсе на главной написано на неделю раньше, чем случился
сам день рождения». Measured, it was worse than one week and far wider than one save.

**THE DEFECT.** `kidAgeExact` was built on the birth MONTH, so her age rose on the first Monday of that
month rather than on her birthday. Across all 365 birth dates: **287 printed an age she had not
reached**, 7,574 (date, week) pairs in a 14-season career, by as much as **six weeks** – and a 31
December date printed **19 while she was 17**. His own save (21 December) was a two-week case.

⚠ **It contradicted his ruling of 09.08 directly** – «Есть год рождения и дата. Это всё… Дальше когда
ДР – тогда и +1 год» – and survived eleven waves because **the guard measured the opposite
direction**: `birthday-announce.test.ts` bounded how far the ANNOUNCEMENT could run ahead of the
print, and returned 0 for exactly the weeks that were wrong.

**THE BLAST RADIUS, MEASURED** (`tools/age-gate-shift.ts`, new – every age gate in the game has the
form `age >= N`, so the complete radius is one table of first-week-reaching-N):

| shift | cells |
| --- | --- |
| +1 week | 840 |
| +2 weeks | 840 |
| +3 weeks | 840 |
| +4 weeks | 608 |
| +5 weeks | 35 |

**351 of 365 birth dates move; 3,163 of 3,650 (date, gate) cells; every shift is FORWARD.** She was
being let into every age door 1–5 weeks early, mean 2.4.

⚠ **TWO BUGS WENT IN ON THE WAY, IN OPPOSITE DIRECTIONS, AND THE GUARDS CAUGHT BOTH** – scaling the
day gap by the CURRENT month went negative and dropped a year (born 30 January, printed twenty the
week after she was told she turned twenty-one); scaling it by HER month exceeded twelve and added one
(born 1 February, sixteenth a week early). Root cause both times: **the fraction could move the whole
year.** It cannot now – `whole` comes from the date test alone and `frac` is clamped into [0,1) – and
that invariant is pinned over all 365 dates × 728 weeks.

⚠ **v39's MIGRATION KEEPS THE OLD ARITHMETIC, FROZEN IN PLACE.** A shipped migration may not change
its mind: the same file imported yesterday and tomorrow must land on the same `fork.askedWeek`.

**FOUR THINGS FOUND ON THE WAY, ALL REAL:**

1. ⭐ **Round-17 #7 is CLOSED.** The fork at nineteen used to be raised up to THREE WEEKS **before** her
   birthday (born 20 Dec: fork w307, nineteenth w310). Both now key off the same day and the fork lands
   in the birthday's own week for every date – `kidAgeThroughWeek`, a one-week look-ahead for
   CELEBRATIONS and never for gates. The test that recorded the gap is replaced by a guard against it.
2. ⚠ **14 birthdays a career are never announced** – dates 1–6 January and 31 December, twice each. The
   seasons re-anchor to the first Monday of the year and those dates fall in the gap between the last
   career week of one season and the first of the next. Her age is right; the note and the gift are
   lost. **And the tool that reported "0 lost" `continue`s on exactly those cases before counting.**
3. ⚠ **A January girl is now correctly THIRTEEN at career start**, which is his 09.08 ruling word for
   word – so her opening ITF allowance falls **14 → 10**. Two tests asserted 14 while their own
   comments said thirteen.
4. ⚠ **Wild cards: the door admits, the calendar shows shut.** `entryStatus` has a fourth door
   (`homeWildCardPlace`) that `tierOpenFor` knows nothing about. **Pre-existing** – verified by control,
   the file is 26/26 green on the pre-change tree – and surfaced only because the fixture moved a week.
   **Open for the owner:** the fix is the calendar learning the same door, which changes what is on
   screen.

**TENTH RE-FREEZE, AND UNLIKE THE NINE BEFORE IT THE CAREERS REALLY MOVED.** Per-key diff first,
control = this tree with the clock reverted. **27 keys of 63** moved – `results`, `skills`,
`condition`, `fundsCents`, `kidRank`, `trophiesByTier`. UNMOVED: `rngMain` (tenth wave), `season`,
`profile`, `potential` – same world, same calendar, same dice. Different weeks eligible, different
careers.

Gate: vue-tsc 0 · unit 3142 · component 42/42, 493/493 · context-audit ok · build ok · frozen MAIN
capture untouched (41550 / e6b0c709).

---

## 17.08.2026 – ⭐⭐ «ДАВАЙ 50»: the WTA 500 gets a head, and the ladder is finally in order (`docs/specs/the-head-of-the-list-is-a-ladder-2026-08.md`)

He asked what the shorthand meant – «какое сейчас значение и что значат 64 40 и 64 50?» – and then
picked. **`wta500.acceptsFromRank = 50`**, beside the 250's 64.

The defect it closes is his own sentence, «на 500, соответственно, должно быть тоже возможно выжить»:
at the shipped setting a #86 survived her opening match at a WTA 500 **43.2%** of the time – *less
often than at the WTA 1000 above it* (44.9%) – because `selectEntrants` filled the rung from a band
opening at #22 and drew a field whose core was 69.4 with **67% of the draw stronger than she is**. At
head 50: **55.1%**, core 64.4, 42% stronger. The ladder now runs 125 easiest → 250 → 500 → Slam →
1000 hardest.

**The cost, stated before he chose:** the WTA 1000 drops 44.9% → 40.9%.

⚠ **A consequence the sweep did not show, and a guard did.** The 500's window is now #50–120 and the
250's is #64–200, so the two overlap across #64–120 and share **18 of 32** entrants – redding the arm
that said they share fewer than half. That arm was a PROXY: the original defect was fields of the same
*strength* (core 68.4 / 68.9 / 68.4 across 250/500/1000), and these are 60.5 against 64.4, correctly
ordered. So it was replaced by the two things it had been standing in for – the higher rung draws the
higher-ranked field, and each rung keeps a band the other cannot reach – both of which would have gone
red on the original defect, which a personnel count only did by accident of where the bands opened.

⚠ **And the pair is a LADDER now, with an invariant nothing held before:** the higher rung must open at
the SMALLER number (500 at 50, 250 at 64), or the smaller tournament draws the stronger field for half
the points. Two stale cross-references were fixed on the way – both `calendar.ts` and `types.ts` named
`tests/ladder.test.ts` as the guard, and the guard is in `tests/season/tournament.test.ts` – as was a
comment on the 250 claiming "the number is 50" when the value is 64.

---

## 17.08.2026 – ⭐⭐ THE SECOND SEAT: he refused the machinery, and the measurement agreed with him (`docs/specs/the-second-seat-2026-08.md`)

Round-21 #2's last item. He had scoped it twice – «про спонсоров и оплату доли поездки тренера я
говорю только для профессиональной лиги и контракте с большими спонсорами», «спонсоры в про лиге и
25% покрытия – это самое простое и понятное» – and the first build took it literally: a flat
`ECONOMY.sponsorship.coachTravelShare = 0.25`, a `coachFareShareFor` deciding which rungs counted as
"big", a persisted `KitOfferTerms` field, a second line on the letter.

Seeing it, he stopped it:

> «может быть нам не надо лишней логики делать, а стоит просто стоимость поездки на 2 умножать, если
> галочка включена в тренерской? тогда у нас не будет этого слоя противоречивой логики нигде»

**Measured before rewriting anything, he was right twice over.** The flat term and «×2» produce
**byte-identical fares for every family without a scholarship** – `global`'s own travel share is 25%
and the flat term was 25%, so the second concept was arriving at the first one's number. Whole
calendar, prize-money trips:

| family | flat 25% | «×2» on her net | delta |
|---|---|---|---|
| no support, no deal | $515,075 | $515,075 | **0%** |
| no scholarship, `global` deal | $386,306 | $386,306 | **0%** |
| full scholarship, no deal | $321,922 | $128,769 | −60% |
| full scholarship + `icon` deal | $209,249 | $32,192 | −85% |

⚠ **But his literal proposal – double HER net price – would have undone his own ruling of 15.08**, the
−60% row: the needs-based scholarship buying the coach a plane ticket again, ~$193k of it over that
calendar. So what shipped is the rule that keeps his simplification *and* the principle:

> **A sponsor's travel share comes off both seats. A scholarship comes off hers alone.**

For a family whose only cover is a contract the two readings coincide exactly and his sentence is
literally true – **the trip costs double** – which is now the headline assertion of the guard. Deleted
in the rework: the constant, the mapping function, the persisted field **and its migration question**.
His seat reads `kitTravelShare`, the same number hers does, gated to the rungs that pay prize money
(«только для профессиональной лиги»).

⚠ **The guard was re-aimed, not relaxed** (14 arms, was 11). §1 keeps its wording over the
needs-based streams; §2 was made *stricter* – at junior rungs nothing reaches his seat, now asserted
over the contract states too; §4 is new and pins **exact** figures, because once one cover legitimately
exists "cheaper than list" is satisfied by a leak. Mutation-verified: restoring the cover on his seat
turns 9 of 14 red across all four sections.

⚠ **And the research is blunter than the mechanic** (`docs/research/sponsor-travel-terms.md`): no
published endorsement contract pays competition travel, and the one primary document that mentions the
coach's – the ITF's own W50/W75/W100 hospitality guidelines – bills the **player** for his room. This
is an abstraction of a cash flow, not a model of a contract clause, and the evidence supports his
simpler instinct more than it supported the flat term.

---

## 17.08.2026 – ⚠⚠ EIGHTEEN OWNER RULINGS LIVED ONLY IN TWO `.vue` COMMENTS, AND THE COPY RULE WAS ABOUT TO ERASE THEM (`wave/round21`)

Two rules in `CLAUDE.md` collide on `src/components/screens/CalendarScreen.vue` and
`src/components/screens/SeasonScreen.vue`: the Style section says comments *"deliberately record
owner rulings and the reasoning behind non-obvious choices"* and must be preserved, and round 21's
standing rule is **English only in a `.vue`, including comments**. Between them the two files carried
**eighteen rulings quoted in his own words** – 12 Cyrillic lines in the calendar, 18 in the season
feed – and **a check against this log found not one of them recorded here**. Translating in place
would have been the only edit in the wave capable of destroying a decision.

**So they are recorded first, verbatim, and the translation lands in the commit after this one.** Three
of the eighteen exist nowhere else in the repository at all – «сначала концепт», «больше декора, но
осмысленного» and «а там есть какое-то разнообразие в словах тренера?»; the rest are echoed in a test,
a composable or a spec that quotes the same ruling, and none of those is this log.

⚠ **This is a RECORD, not a re-decision.** Every one of these is already shipped, and the reasoning
behind each stays in the file it governs – in English now, with a pointer back here.

### 29.07 – the calendar screen waits for a concept

* **«сначала концепт»** – `CalendarScreen.vue`. Screen H was parked from 29.07 until the concept was
  agreed; what shipped is that agreed concept rather than the design handoff's sketch.

### 30.07 – one overlay convention for every screen that covers the tabs

* **«надо все одинаково сделать оверлеем поверх всего экрана»** – `SeasonScreen.vue`. The takeover is
  the other half of `ScreenShell`: a screen that covers the tab bar uses one shared stack
  (`ui/TakeoverShell.vue`), not a per-screen improvisation.

### 31.07 – six rulings in one sitting

* **«Жмем training week – видим календарь и короткую анимацию как неделя проходит»** –
  `CalendarScreen.vue`. The week button on Home stops spending the week where it is pressed: it takes
  the player to the calendar, and the calendar plays the week with a sweep, because the sweep is what
  stands in for a trip on a week with no tournament in it.
* **«сейчас в календаре пишут про покрытие текущего идущего чемпионата, на который она даже не поехала
  – это лишнее, надо убрать»** – `CalendarScreen.vue`. The header's surface chip is gone. On a training
  week `calendar.surface` is the dominant surface of the season BLOCK, so the calendar was reporting
  somebody else's tournament on a page about her own week; only a week she is actually playing names a
  court now.
* **«очень даже должна [рисоваться], никакой разницы. Просто содержание сетки будет другим.»** –
  `CalendarScreen.vue`, overruling a null grid on four kinds of week. A trip, a family week, the exam
  fortnight and a layoff all draw the seven-day grid, each with its own content; the second, plainer
  drawing for them is gone.
* **«удачи на экзамене»**, **«держим за тебя кулачки»** – `CalendarScreen.vue`. The fridge note gets two
  WEEK pools beside the domestic default, because on a week that already contains a big fact a note
  about that fact is simply true. (A family week and a layoff stay domestic on purpose: those are
  claims about how the week goes, which the fridge cannot know in advance.)
* **«иногда попадается "On paper this is hers to lose" при 92% =) и в обратную сторону тоже бывает»** –
  `SeasonScreen.vue`. Two faults, not one: the coach's line reads the whole FIELD while the ring reads
  ONE opponent (they contradict each other on 22.5% of cards, measured over 150,336 by
  `tools/coach-line-drift.ts`), and hedged wordings are a joke on a ring the card already calls a
  near-certainty. Neither fact was made to lie – the coach says the second one out loud, and the hedges
  are withheld above `RING_CERTAIN`.
* **«грустно-унылые»** (of the calendar's colours) – `CalendarScreen.vue`. The day blocks moved off the
  mid-dark `--event-*` family onto the `--cat-*` brights, which is why their ink is `--paper-ink`.

### 01.08 – where the practice week lands

* **«он должен вести на пре-матч экран»** – `SeasonScreen.vue`. Playing the booked friendly claims the
  post-advance navigation BEFORE the advance, so the shell's watcher cannot switch tabs out from under
  the flow and destroy the pre-match card the press was for.

### 02.08 – the planning counter

* **«сколько доступных турниров и какого уровня у нас до конца года вообще осталось, это даст человеку
  возможность планировать»** – `SeasonScreen.vue`. The season feed carries a supply line off the
  engine's read of the WHOLE remaining season, deliberately not the screen's eight-week window and not
  filtered by the two-type rule, so the rare rungs are counted where the feed can only mention them.

### 09.08 – nobody is hired, so nobody professional is speaking

* **«на 8к без тренера на карточках в season написано coach says и очень профессионально… непонятно чем
  этот вариант отличается от тренера»** (R15-18) – `SeasonScreen.vue`. `coachSays` never asked whether a
  coach existed, so a family paying nothing got professional draw analysis under a plaque reading
  *Coach says*. The fix is a REGISTER, not a deletion: a parent at the kitchen table reading the draw
  sheet, same verdicts, same seam, same sub-stream, different mouth.
* ⚠ And the second half of that ruling – **«чем этот вариант отличается»** – is deliberately NOT answered
  by the copy. What a coach actually buys is the per-day training controls he ruled on in the same
  session; `preview` is untouched so this line cannot pre-empt them by inventing a difference.

### Undated in the source, and shipped

* **«больше декора, но осмысленного»** – `CalendarScreen.vue`. The reason the calendar tab exists: a
  training week was "skip, or match + skip", which feels thin next to a tournament trip. Decoration
  that carries information – the training plan across the days, matches marked, injury weeks legible,
  entry markers, and a real main action button like Home's.
* **«простую анимацию вычеркивания дней»** – `CalendarScreen.vue`. The days cross themselves out, pausing
  on a match / an injury / a knock, and it ends on the end-of-week screen. It is the SCREEN's
  decoration and not the button's, which is why Home's press still advances instantly.
* **«раньше в углу карточки в календаре была пилюля с типом покрытия и цветом – было сильно лучше, чем
  кружок сейчас. Надо вернуть пилюлю, а вот под ней оставить просто подходит или нет, а название
  поверхности убрать.»** – `SeasonScreen.vue` (R11-15, reverting R10-11). The coloured pill is back with
  the court's name inside it, the line beneath carries the verdict only, and the surface name now
  appears exactly once on the card.
* **«а там есть какое-то разнообразие в словах тренера?»** – `SeasonScreen.vue`. There was not. Four
  wordings per verdict, picked off `seed:coachsay:<eventId>` – keyed on the EVENT, so two cards on
  screen together do not echo each other and the MAIN stream pays nothing.
* **«очковое окно возможностей»** – `SeasonScreen.vue` (W2-LADDER §3). The defending badge prints the
  counted professional result exactly 52 weeks behind the card's week – the slot this event replaces in
  her rolling window. W-track cards only, or it would invite the cross-currency reading
  `two-ladders.md` forbids.
* **«Она уже вымотана – ещё матч?»** – `SeasonScreen.vue`. The guardrail is a WARNING inside the practice
  confirmation, not a block: it lands where the parent can still say yes, and the confirm button reads
  *Push through* when it does.
* **«She played her practice match - Watch it live на кнопке. Ну точно не live, а replay, да?»** –
  `SeasonScreen.vue`. He caught the two words on the Weekly Story's copy of the control and they were
  no truer on the season feed's: the handler ADVANCES THE WEEK and the flow re-simulates a stored
  record, so nothing is ever watched as it happens. Renamed *"Play it and watch →"* in both places.

---

## 18.08.2026 – TB-04: THE EIGHT CONDITION POINTS ARE A DEFECT, NOT A DESIGNED PENALTY (`wave/round22`)

⚠ **THIS RULING LIVED ONLY IN A COMMIT MESSAGE FOR A DAY.** It was made on 18.08, shipped in
`b93e178`, quoted in `world.ts`'s own comment – and recorded in no log. A decision of his may not
live in the git log; this entry closes that.

**THE QUESTION.** A medical withdrawal converts a match-marked week into a full free week by adding
`recoveryBase - matchWeekRecoveryBase + restRecoveryBonus`. A manual `skipEvent` added
`restRecoveryBonus` alone. Two equivalent match-free weeks therefore differed by **eight condition
points**, decided only by whether the doctor pulled her out or the parent chose not to enter.
The review filed it as a balance
question – *"it should be a measured balance wave, not a casual refactor"*.

**HIS RULING – A FIX, NOT A TUNING CALL.** Verbatim, from the comment beside the code:

> **«мне кажется тут всё явно: она и в одном случае не играла и в другом»**

It offends the standing **«мы ни за что не наказываем»**, and the architect's own note beside the
withdrawal had already explained why the gap is accidental: **both constants were 2 when it was
written**, so the difference was zero. The condition-v2 flip set `matchWeekRecoveryBase` to 0 and the
two paths silently parted. Nobody designed an eight-point charge for saying "we are not going".

⭐ **AND HE NAMED THE CASE THAT STAYS UNTOUCHED**: retiring MID-MATCH through injury. She walked on
court and played, so that week is not match-free and never reaches this expression.

⚠ **IT SHIPPED WITHOUT A BENCH ARM, DECLARED RATHER THAN HIDDEN.** **No tool in `tools/` calls
`skipEvent`**, so a bench would have returned an identical diff – the null-arm trap, named rather
than run. That single sentence is the concrete case behind
[the balance-methodology proposal](plans/balance-methodology-proposal-2026-08-19.md), which is
**awaiting his ruling and is not adopted**.

Both paths now write the same expression in `src/engine/world.ts`, and neither can move without the
other being edited.

---

## 19.08.2026 – ⭐⭐ THE AGE-ELIGIBILITY RULE BINDS THE FIELD, NOT THE KID ALONE (`wave/round22`)

**His ruling, verbatim:**

> **«да, это как раз защитит нас от 16 летних в топ-10»**

**WHAT WAS TRUE BEFORE.** The AER – the tour's own per-year cap on professional entries – was
enforced on **exactly one person in the world: the kid**. `tests/aer-cohort.test.ts` had measured
that asymmetry in P2 and recorded it as harmless, and it *was* harmless, because nobody had ever
been drawn into more capped events than her own row allows.

**WHAT ENDED IT.** The live professional table (v53). A field pro's standing now MOVES with her
results, so draw composition moves with it – and a **fourteen-year-old rival reached ten capped
draws against a rulebook row of eight**. He ruled the honest fix rather than a wider guard.

**GATED ON ALL FOUR ROUTES INTO A W DRAW** – the entry list, the on-ramp's held slots, the slam wild
cards, and the shadow bracket's universe. ⚠ **A gate the backfills can walk around is no gate**, and
that cost one leaked entry before the on-ramp was closed too. The rule sits on the draw's UNIVERSE
rather than on the entrant list, which is the same construction `selectEntrants`' own age gate uses
and for the same stated reason.

⚠ **THE WINDOW IS THE SEASON, AND THAT IS EXACT RATHER THAN CONVENIENT.** `ageCohort` runs once a
year at the season boundary, so a rival's age-year IS a season. A rolling 52 weeks was the first
attempt and it leaked: **THIRTEEN is deliberately not a row in `proPerYearByAge`** (economy.ts states
why – *"a 0 in an allowance table is a rule pretending to be a budget"*), so a rolling window carried
a thirteen-year-old's uncapped entries across her birthday and then measured them against the
fourteen-year-old row.

⚠ **AND THE KID'S OWN ROWS ARE SKIPPED WHEN BUILDING THE FIELD'S LEDGER.** Without that her entries
feed rival selection, which moves standings, which the conveyor's retirement rolls read – and those
are on the MAIN weekly stream, so a career that entered more events would leave the world's dice in a
different place. It is the rule `world.ts` already states in its own words: *"who turns up to a
canonical W100 may never depend on what she has entered."* Caught by the A/B independence guards
rather than by reading.

**NO NEW SAVE FIELD**, deliberately: the count is derived from `world.results`, which is already
persisted and already pruned, so a load resumes the rule where it stood.

---

## 19.08.2026 – ⭐⭐ A PROFESSIONAL CLIMBS INTO HER CHAIR INSTEAD OF INHERITING IT (`wave/round22`)

**His objection, verbatim, on a sixteen-year-old holding 65% of a top chair's book without having
played a match:**

> **«вот я хочу, чтобы этого не было»**

⭐ **AGE WAS NEVER THE CAUSE, ONLY ITS PROXY.** What a debutante lacks is **tennis played**, and the
model already knew that exactly – `debutSeason`. So `FIELD.ageRampFloor` is **retired as a lever**
(kept as a constant so the old benches still read, but `careerArc` no longer consults it);
`careerArc` keeps only the DECLINE, which really is about the body; and **`tenureRamp(seasons on
tour)` owns the climb**.

⚠ **AND BECAUSE `debutAge` IS [16, 19], A SIXTEEN-YEAR-OLD PRO IS ALWAYS IN HER DEBUT SEASON, by
construction** – so the rule lands on exactly the population he objected to, and it also catches what
age never could: a twenty-two-year-old who has only just turned professional is a newcomer too.

**MEASURED, 300 seeds × 8 seasons:**

| | before | after |
| --- | --- | --- |
| a teen at #1 | – | 0.33% |
| a teen in the top 3 | 11.29% | **3.25%** |
| a teen in the top 10 | 59.21% | **28.63%** |

⚠⚠ **THREE SHAPES, AND THE FIRST TWO WERE WRONG. Each was caught by a guard, none by reading.**

1. **Discount the book.** A quarter of any field is inside its first three seasons, so the table
   DEFLATED ~10% and the kid was handed a professional rung she had not earned –
   `tests/unranked-sentinel.test.ts` went from a three-rung acceptance window to four.
2. **Discount, then divide by the population mean.** Restored the LEVEL and still wrecked the SHAPE,
   which is worse, because the shape is the one calibrated thing in `fieldPros.ts`: #100 came back
   holding 384 points against a real ~850, and the weakest head-storey chair fell below half the best
   elite one, collapsing the seam between the storeys.
3. **Tenure never touches a row's VALUE.** The books stay exactly as `pointsForCore` calibrated them;
   tenure decides only WHO HOLDS WHICH ROW, and only inside her own storey. The points-to-rank curve
   is preserved by construction rather than by a normaliser somebody has to keep checking.

⚠ **WITHIN A STOREY, NEVER ACROSS THE TABLE.** `strengthTier` fixes SKILL and POINTS together and
several guards read that link. Permuting across the field put a middle-storey veteran on the #1 row
while out-skilled by everyone near her, and `tests/season/fieldPros.test.ts` said so twice. Inside a
storey the link is untouched: a sixteen-year-old is still a fine player in a fine chair, she is
simply not world #3 in her first season.

⚠ **THE TOOL HAD TWO FAULTS OF THE VERY CLASS THIS WAVE IS FIXING.** `tools/teen-at-the-top.ts` still
asserted a retired knob in its prose ("ITS FLOOR IS 0.65"), and its counterfactual permuted an
ALREADY-permuted table, reporting 0.92% where the field measures 3.25%. `chairBook` is now carried on
the row so the engine and the tool compute from one base.

⚠ **CONSEQUENCE FOR THE RECORD**: `docs/specs/round21-measured-2026-08.md` §4d described that floor
as shipped truth. It is now marked in place as superseded by this ruling rather than rewritten – it
is still the honest record of what the field looked like on 17.08.

---

## 19.08.2026 – ⚠⚠ THE LIVE PROFESSIONAL TABLE, CORRECTED: WINNINGS REPLACE A SHARE OF THE BOOK (`wave/round22`)

**The mechanic he asked for is the one shipped the day before** – «таблица professional ranking не
двигается вообще… Кажется что таблица просто "стоит"». **This entry is about the arithmetic of it,
which was wrong on the first cut and killed the player's career.**

**THE DEFECT.** A pro's season winnings were added ON TOP of her derived book. But `wtaPoints` is not
a January opening balance – it is her **whole 52-week book for this season** – so this counted the
same tennis twice. ⭐ **The objection is the season wrap's own, one file over**: `world/milestones.ts`
refuses to carry the tally across January because *"that would count the same tennis twice"*. The
identical objection applies INSIDE the season and was missed.

**WHAT IT COST, MEASURED.** +24% inflation by mid-season, concentrated on the ~350 of 1,600 pros who
actually get a draw – so the table did not inflate evenly, it inflated a fifth of itself and that
fifth leapfrogged everybody. The acceptance cuts read the result and refused her: **a ten-season
career reached the W tour in NO season and finished on domestic events at 22.** Corrected, the same
career turns professional in season 2 and stays – 30/43/45/43/61/62/55/60 W matches.

**THE RULING: winnings REPLACE a share of the derived book, never add to it.** Two corrections on top
of the first cut, both caught by guards rather than by reading:

* ⚠ **The share is charged ONLY to pros who played.** Charging all 1,600 preserved the total but
  tilted it: the four fifths our calendar cannot seat quietly gave up a fifth of their book, the tail
  collapsed, and **a kid on 250 points rose 277th → 226th for tennis she did not play**.
  `tests/ladder-floor.test.ts` caught it from the other end, as a W100 opening she could not reach
  before.
* ⚠ **The per-season move is bounded** (`FIELD.liveSwing`): a season shifts a row and may not rewrite
  it. Without the bound the middle of the table churns hard, because in this model playing and losing
  is worse than not playing at all – the honest consequence of a 1,600-chair table on a calendar with
  ~350 seats.

**The normaliser is the population itself and never a tuned constant**, so the table's total is
preserved by construction and no inflation is possible at any point in the season.

---

## 19.08.2026 – COLLEGE BIRTHDAYS GET A DIARY ENTRY, NOT A POPUP (`wave/round22`)

**His ruling, verbatim:**

> **«колледжевые годы получают не попап, а свою запись в дневнике, что механику не ломает»**

**THE CONSTRAINT HE IS RULING AROUND.** College advances a year at a time inside a loop, so a
blocking birthday choice raised in there would strand the command – which is why `pendingBirthday`
correctly stays silent for those years. The cost was four years in which the birthday simply did not
exist. He refused both of the obvious answers: no popup (it breaks the loop), and no silence either.

**WHAT SHIPPED.** Four distinct lines, one per college year (`world/age.ts`, `collegeBirthdayLine`) –
⚠ **one line per year and not a random pick, deliberately**: four college birthdays is the whole of
the population, so a pool would repeat within a single career.

⚠ **THE MECHANIC IS UNTOUCHED, WHICH IS THE HALF HIS SENTENCE INSISTS ON.** The prompt is still
refused inside the four-year freeze – a feed row is written, never awaited – and `world.birthdays` is
not appended to, so those years stay **ABSENT** in the ledger rather than recorded as "gave nothing".

---

## 22.08.2026 – THE COLLEGE YEAR GETS A FLOOR, AND THE CALL-UP IS EARNED (`wave/round24`)

**His ruling, verbatim:** «я бы хотел, чтобы как минимум 1 турнир в год колледжа был. А вызов в
сборную мы можем и подкрутить для этого… Тогда вызов в сборную можно будет опереть на результаты
студенческого и тогда у нас будет минимум 1, максимум 2 турнира на учебный год»

**WHAT SHIPPED.** The College League – a draw of eight at season week 12, real matches, watched in
`MatchReplay`. The floor is ARITHMETIC (52 consecutive weeks contain season week 12 exactly once);
the ceiling of two holds the same way. The call-up ladder reads the championship: 0.15/0.40/0.65/
0.85 by rounds won, **0 with no championship on record**. Measured: 0.27→2.63 watchable matches per
college year, zero years with nothing to open. No points, no money – the amateur line holds.

---

## 22.08.2026 – HER COLLEGE BIRTHDAYS HAPPEN – ⚠ SUPERSEDES 19.08's DIARY-LINE RULING

**His ruling:** «да, день рождения делай». The 19.08 entry above ([]«колледжевые годы получают не
попап, а свою запись в дневнике») was ruled around a constraint – a blocking dialog inside a
52-week loop – that round 24 REMOVED: college now runs on the live Home shell, so the year can
PAUSE on her week and the gift dialog can be answered. The four substitute diary lines
(`collegeBirthdayLine`) went with the constraint they compensated for – two of them («the news
reached you late») would contradict a dialog asked on the day. `pendingYearStart` (v57) banks a
paused year against its opening numbers. Gifts remain free and effect-less by the standing spec
ruling; `world.birthdays` records the choice.

---

## 22.08.2026 – THE ACADEMIC YEAR: ASK, HOLD, DEPART (`wave/round24`, schema v58)

**His item:** «В колледж она пошла ровно в день своего рождения, а должна была в начале учебного
года» – confirmed a deliberate design, redesigned to his model: the fork is ASKED when school ends
(`schoolEndWeek` – 242 for Jan–Aug births, 294 for Sep–Dec), the place is RESERVED (the quote
locked), she DEPARTS the first September after her 19th. The 52-week gap is her last junior season,
fully playable – **and the entry release moved from the answer to the departure**, his own
discussion: an entry made while she still plays is a commitment she made. A terminal ending in the
gap voids the reservation. Follow-up parked in the spec: an `entryStatus` refusal for events past
the departure week.

---

## 22.08.2026 – THE MASSEUR IS PRICED LIKE A PROFESSIONAL, AND THE DIAL IS HIS IDEA (`wave/staff-masseur`, v59)

**His challenge, verbatim:** «а не слишком ли дешево это для специалиста? ко мне приезжал массажист
и брал 50 долларов в час на дружеском тарифе. А здесь мы говорим про спорт профессионала (кстати
может быть добавлять настройки сколько раз в неделю он дает свои услуги имеет смысл)…»

**WHAT SHIPPED, all approved by him:** the sessions dial 2/4/7 × $75/session ($150/$300/$525 – the
session priced at the top of the middle coach's hourly band); per-match tour pricing REPLACING the
weekly bill on travel weeks ($75 × matches played – $525 a Slam title week, exactly his daily home
rate); the return-week session for the masseur left home; relief kept at 2/night (measured: at 1
the 8k win channel collapses to noise – his own «не многовато?» answered with the numbers). Injury
risk stays the physio's – a second hand on one number is the decorative trap, declined with
measurements.

---

## 22.08.2026 – RECOVERY VARIANT C: THE PRO TOUR GRINDS HARDER, JUNIORS UNTOUCHED

**His proposal:** «может быть нам тогда стоит дефолтное восстановление с 10 в неделю на 7 опустить?
тогда массажист как раз будет еще немного накидывать, может вполне гармонично получиться». Measured
as three arms (as-is / global / pro-only): the GLOBAL drop bleeds juniors (−1.6..−2.2 condition,
careers that never turn pro, three new bankruptcies) and SHRINKS the masseur's uplift – the exact
opposite of his bet. **Pro-only (the masseur's own unlock gate) shipped**: juniors byte-untouched,
the pro phase honestly harder, and his arithmetic works – a staffed pro recovers 8 where today's
unstaffed default was 10. `the-masseur-2026-08.md` §10–11 carries every cell.

---

## 22.08.2026 – THE TEAM'S SHARE OF THE PRIZE MONEY (`wave/round25`, no schema move)

**His model, verbatim:** «3млн призовые из них отчисляется процент дочери (скажем 30 для примера) и
тренеру (скажем 10 для примера) – это будет 900к дочери и 300к тренеру плюс остальные расходы» ·
«тренер может не ездить, но долю получать наверное за победы или 2е места вполне может. За 2е
только по-меньше» · same day: «массажисту тоже можно за призовые месте давать бонус, может
по-меньше чем тренеру».

**WHAT SHIPPED.** A UNIVERSAL rule (the plan's contract-form choice is dead by this ruling): title/
final only – coach 10%/5%, masseur 3%/1.5% – off the GROSS, family pays, her #18 ramp untouched,
pro tour, travel-independent, filled seats only. One mechanism, two takers. His example reproduced
to the cent by a test. Nothing persists → no schema move, proven two ways.

---

## 22.08.2026 – THE SIM CORRIDORS: HIS TWO RULINGS AFTER THE BISECT

The 22.08 bisect attributed both standing sim reds to deliberate-but-ungated balance commits.
**econ-reach:** «да, проверь пожалуйста, но вообще ручной режим должен быть сложнее, как мне
кажется» – so 14→6 of 30 is DIRECTION, not defect; re-pinned [3,18] by the file's own procedure,
solvency-0 proven (the misses are tennis). **fatigue-planner:** «если кто-то из игроков плюнет на
восстановление – сам будет виноват… я ожидаю, что у играющих неаккуратно должно быть больше
последствий и жестче» – the measured truth already matches (grinder: 3× blocks, 9× withdrawals,
8/40 ranked vs 29–35/40) and the TEST's metric was what had inverted; rewritten to the true claim.
The remaining question – whether the injury FEED itself must read harsher – awaits
`the-injury-landscape` dose-response measurement.

---

## 22–23.08.2026 – GIT: THE CHECKLIST WORKS, AND THE SIMS LEAVE THE PR FOR GOOD

**His asks:** make the PR checkboxes «проверялись и работали»; more pre-PR checks; the sims off the
PR – «мы договорились делать её оффлайн сами… добавить пометку в документацию, чтобы мы в будущем
не возвращались к этому вопросу»; a `pull-request` skill; then «гонять локально более регулярно».

**WHAT SHIPPED.** The `checklist` CI job (an unticked box holds the merge, re-checked on edit);
`scripts/engine-purity.mjs` (invariant 1 machine-enforced, in `check` and CI); the sims back to
weekly + dispatch with **an auto-filed `sim-health` Issue on a red run** – the reader loop that was
always missing; the seven-box template where every tick states a proven fact; the `pull-request`
skill with `npm run test:sim` UNCONDITIONAL locally (the August drift came from commits that did
not LOOK like model changes – the conditional heuristic is what failed); runner-sized ceilings on
the two heaviest unit tests (7s local ≈ 30s+ on 2 cores). FINAL: do not revisit the PR-sims
question without new evidence – the one-day experiment measured itself out.

---

## 23.08.2026 – THE BACKLOG REBUILT AS POINTERS, AND THE GIT REVIEWER BECOMES A SKILL

**His asks:** «проанализировать всё, что у нас есть нереализованного и создать файлики для беклог…
со ссылками на спеки» · the reviewer: «может быть нам лучше тогда скилл на это собрать, и тогда мы
сможем его по требованию использовать когда нужно?»

**WHAT SHIPPED.** `docs/backlog/` – 13 files, 75 pointer rows (never copies), swept from plans,
specs, the review's P1–P9, 22 round ledgers, engine comments and the playwright plan; orphans
surfaced (this chronicle catch-up is one of them, closed the same day). The reviewer ships as the
on-demand `house-review` skill – the repo's own law applied to a branch – with the GitHub Action
kept in the backlog as the optional «nobody forgot to run it» upgrade.

---

## 23.08.2026 – THE CODEX BACKLOG PERSPECTIVE: THE LENS ADOPTED, THE INVENTORY CORRECTED

An outside review (`docs/review-codex/11-…`, baseline round-21 main) was reviewed in full
(`docs/review-codex/12-…response`). ADOPTED: «care under uncertainty, not suffering accurately
simulated» as a named principle; the five backlog states (Rejected = a COMPLETED result); the
seven-question gate for every new mechanic; expectation-relative form; the compact event-local
weather shape; the rejection of hidden catastrophic health and ideation content. REFUSED with
reasons: protective locks on expensive coaches (freedom + legible prices is the house line); the
psychology-never-touches-matches hard line (`spirit` is a bounded named term by the perspective's
own principle); hiding the growth spurt's numbers (engine honest, surface an adaptation fork).
Four genuinely open owner decisions carried to `docs/backlog/awaiting-his-word.md`.

---

## 23.08.2026 – THE FULL-PROJECT REVIEW (ROUND TWO) RECEIVED; THE R2 PROGRAMME AWAITS THE APPROVE

Codex's second full audit (`docs/review-principles-2026-08-23/`, baseline 52a5f13) re-audited its
own 18.08 findings and corrected its own record honestly. Both headline defects VERIFIED in code
before verdicts (tuition typed as income; the injury dialog reading English prose). Verdicts in
`docs/review-codex/13-…response`: waves A–D accepted with executors, R2-15/17 superseded by the
owner's own built second act and the private-life build, R2-16 adopted as E1's design under the
standing pause, protective coach-locks refused again. The `review-intake` skill records the
procedure. Nothing launches before the owner's approve.

## 24–26.08.2026 – ROUND 26: HIS RULINGS FROM FOUR YEARS OF COLLEGE PLAYED THROUGH (`wave/review-intake`, schema v59 → v61)

⚠ **CAUGHT AS AN ORPHAN 26.08** – this log ran to 23.08 while round 26 shipped and merged
([#106](https://github.com/letulip/ties-break/pull/106)). Six rulings were live only in the round
ledger. Recorded here in his own words, as the chronicle requires.

**1. The four-week pill is a bad control unless it is rare** – «сделать ее во-первых слева от
основной, а во-вторых по условию, появляться она должна на тех моментах, где либо в календаре нет ни
одного события в ближайшие 5 недель, либо у нее травма на 5+ недель… Иначе это совершенно дурной
элемент управления получается, с которым пропускается всё, а еще и прямо под пальцем.» Built as
`spanWorthOffering`. ⚠ His «no event at all» read literally would have fired **0 times in 900 weeks**
(the tour always runs something), so it is «nothing on HER calendar» – the same function that draws
the calendar's marks. Old gate true on 98% of weeks, his on 2.4%.

**2. Every country has a home university** – «по-моему в каждой стране есть домашний универ». The
rule that shut a place by nationality is DELETED (v61 removes the persisted `open` field rather than
pinning it true). Australian family: median balance $25,062 → $5,398, ruined 30% → 19%, graduating
70% → 81%; the American control byte-identical. ⚠ The rule that PRICES a place by country was not
touched and still lives – see [geography-and-country.md](backlog/geography-and-country.md).

**3. A wish must be the girl's, not the wallet's** – «надо переписать значит саму фразу для
велосипеда для соответствия ее пожеланиям и достаток здесь вообще не при чем… может быть это должна
быть как раз просьба на первый ДР во время учебы вообще». The bicycle line is rewritten as her own
wish, family means removed from it, and it is attached to her FIRST birthday in college.

**4. The world must live while she studies** – «у меня в ленте предпоследняя новость были из мира "до
колледжа" на протяжении всей учебы… Вот я бы хотел, чтобы "мир жил" и пока она в колледже, пусть и
сжато». One compressed line per rest week, written AT that week so recency is structural. States with
no living world: 9 of 48 → 0.

**5. «Banked» becomes two labels by sign** – his «про "Banked" на отрицательной дельте я не очень
понял что это». Spent when the delta is negative, Banked when positive.

**6. Geography goes to the backlog at low priority** (26.08) – «Заведи географию в бэклог с низким
приоритетом пожалуйста», given after being shown that the country choice already prices the college
bill (the US-only need layer) and opens home wild cards, and says so on no screen.

**7. The injury dose stays as it is until he has played it** – «дозу травм… оставляем пока такой на
тест, но вопрос еще актуален, мне надо поиграть». ⚠ Round 26 then found the acceptance band had been
re-aimed to 30–54% on 04.08 and today reads 71%; nothing moves under a live dose test. See
[injuries-gear-and-open-bugs.md](backlog/injuries-gear-and-open-bugs.md).

---

## 27.08.2026 – ROUND 27: THE COLLEGE MINI-ROUND, RULED FROM TWO AFTERNOONS OF PLAY

⚠ **Backfilled 09.09** – rounds 27–40 shipped while this log stood at 26.08; the entries from here
to 09.09 transcribe only what each ledger marks as the owner's word. Source:
[round-27.md](rounds/round-27.md).

- He opened the round himself: «давай наверное мои все последние правки и замечания по колледжу в
  мини раунд со своим документом соберем – много накопилось».
- **The physio asymmetry is ACCEPTED, not a defect** (#10): «physio -2061 – это без массажиста,
  здесь нет проблемы, а вот массажиста хорошо бы останавливать, как и тренера» – the masseur already
  stands down in college; the physio billing through the freeze is his ruling.
- **College's zero body cost and zero development stand** (#11): «для колледжа с одним-двумя
  чемпионатами в год это вполне ок, меня не смущает».
- **«Not rails»** (#13, after the 300-trial lever bench): «вариативность всё-таки есть, это хорошо,
  значит не рельсы».
- Held by his order: the growth curve decides before the college field is retuned (#9/#3), and #14
  (favourites too safe) stays open so it is not fixed against the other findings.

---

## 28.08.2026 – ROUND 28: THE RULINGS TABLE FROM A FULL CAREER REPLAYED

His seventeen items off save w675, and a rulings table closing round-27 leftovers. Source:
[round-28.md](rounds/round-28.md) (§«Rulings he gave with this round»).

- **Her cut widens to sponsor cheques** (#15): «С чеков спонсоров мне кажется ребёнку тоже нужно %
  перечислять, как и с призовых, давай сделаем» – and the appearance fee stays in: «да, окей, пусть
  остается пока».
- **Every kit letter gets five weeks from arrival** (#2/#17b): «в чем проблема сделать 5? у нас
  конечная неделя сезона 49 по сути… даже если приглашение придет на 1й или 2й неделе я не вижу
  проблем сделать слот в 5 недель» – the window deadline retired.
- **Outgrown tiers are fixed by display, never by the age clause** (#12): «это не страшно, просто по
  приоритету мы их не покажем. Или просто убрать их на уровне про»; plan B approved – «это хороший
  план, как раз пересекается с моим пониманием»; requirement recorded: «проконтролировать, что игрок
  увидит все обязательные турниры в первую очередь и гарантированно, чтобы не было коллизий».
- **Round-27 closures**: entry-age band delegated («если у нас всё ок – мне ок»), #8 closed («да, я
  уже понял, не страшно»), #14 held («тогда на стопе пока»), #3 wants options («надо что-то
  придумать с этим. Какие варианты?»).
- The household strip approved («это хорошо») and extended to the masseur tab at his ask; his
  save-scumming question (#18, Pathfinder: «Может быть можем какую-то грань найти здесь») is
  recorded OPEN – it touches the RNG law and needs a spec before anything is built.

---

## 28–29.08.2026 – ROUND 29: WHOSE MONEY IT IS – SAVINGS, THE SHOP AND THE MANAGER'S CUT

Eighteen items plus his answer batches, which he insisted belong to the round: «подожди, какой раунд
30? я думал, что отвечал на вопросы 29… Как раз вот этот блок должен закрыть 29 раунд целиком.»
Source: [round-29.md](rounds/round-29.md), parts one–five.

- **Pace**: «делай план работ, выбирай агентов и запускай всю волну поочередно в ночь, работы много,
  мы не торопимся, одновременно не надо делать, а пошагово вполне отлично». Verdicts: «По победам
  как-будто по-лучше стало» · «Сейчас уже ощутимо хорошо».
- **The interest ruling** (#11/#12): «И я предлагал убрать авто начисление % на текущий счёт» ·
  «в реальности на текущем счете нет процентного дохода… мы для этого делаем Savings как раз. Одни
  должны друг друга заменить» · then «не вижу проблем сделать ставку 3.17% на Savings» – the
  replacement measured at 105% of the removed wage.
- **«магазин открыт всегда с начала игры»** – the professional gate deleted; part sales by numeric
  input («при продаже бумаг надо дать возможность только часть продавать»).
- **«мировые топы должны иметь все возможности достучаться до топовой спортсменки»** – `global`
  stops being dominated by `tour`, and a stronger rung may write over a running deal («вот с этим
  надо что-то делать, там без спонсора грустновато немного живется»).
- **Full offline**: «Запихнуть туда корты стоило бы +5108 КБ – это не очень большая цена, надо
  сделать, чтобы можно было полностью оффлайн играть без помех… А с обновлением догружать то, чего
  нет или обновлять то, что обновилось, а не весь сет.» Measured: an update fetches one file of 313.
- **The epilogue is ruled in**: «Эпилог… надо добавить, мне кажется. Это всё-таки финал игры.» The
  photo-album concept goes to the backlog by his word.
- **The manager's commission** (P3): «как менеджер может от этого что-то получать в свою очередь.
  10-20% например… контракт на полную сумму ребенку приходит на почту, после подписания видим на
  счету уже родительский кат» – sponsor money is hers, the parent earns a fee («полностью согласен»).
- **The shelf is aspiration, not entitlement** (P5): «И я ниразу не сказал, что каждая карьера
  должна иметь возможность скупить весь магазин. Нет такого требования.» The $38M plane goes:
  «значит убрать этот самолет за 38М и всех делов =)»; the motor boat becomes «парусную яхту».
- **His economy loop, ordered end to end** (P6/P7): real-scale ad contracts («Федерер получал
  контракт с Nike на 10+ миллионов, это 1-2млн для родителя. Таких контрактов может быть
  несколько»), «нам нужен мерч, растущий от частоты и обилия рекламных контрактов, съемок,
  выступлений, титулов и прочего», «нам нужна академия, которая зарабатывает», and per-stage academy
  income «подвязать пропорционально к максимальному месту ребенка на турнирах… чем выше и дольше
  место – тем выше будет доход»; the winter becomes the shoot season (P9: «у нас 6 пустых недель
  там»); the fame floor-and-multiplier shape «здесь полностью согласен» (P8).
- **The market fund**: «вроде посмотрел, давай сделаем, а я пощупаю и скажу свои ощущения потом»;
  his crash layer «например раз в 3-5 лет и стартовый сезон уже может быть как раз с -20%?»; the
  measured tail accepted – «хвост 1.1% принимаю».
- **Closed with nothing to build**: the masseur on a shoot week («ты же сам сказал, что получает…
  Всё ок»), the title-less season («так что "се ля ви", нечего чинить»), and both gear questions
  («давай пока не будем здесь ничего менять»).

---

## 29.08.2026 – «НАРАСТИТЬ PLAYWRIGHT»: THE E2E DIRECTIVE, AT HIGH PRIORITY

**His call, and it is standing work, not a one-off**: «Ну и нарастить playwright нужными проверками
дальше, конечно… с высоким приоритетом и необходимостью пополнения дальше.» Recorded as the
top-priority row of [the-quality-rig.md](backlog/the-quality-rig.md) (row 15): the suite was healthy
(30/30 green in 22 s) and short of COVERAGE – all three engine/UI parity defects of round 29 lived
in its declared blind spot – so every wave that ships a mechanic owes it a case. It runs locally as
a condition of pushing (`pull-request` skill step 2b).

---

## 30.08.2026 – ROUND 30: THE WORDING LAW («Я ЭТО НЕ ПРОСИЛ»), AND THE DAY'S RULINGS

Seventeen items «в догонку к 29му», on the same branch by his standing «докидывай в 29 раунд в гите
всё скопом». Source: [round-30.md](rounds/round-30.md); the calendar items of the same day are
[round-29.md](rounds/round-29.md) part five.

- ⚠⚠ **THE WORDING LAW** (#4): «В Family budget вкладка This season изменилась на So far. Я это не
  просил. Верни как было пожалуйста и запрети на уровне документации и спек агентам самовольно
  изменять вординг» – an agent may not change user-facing wording it was not asked to change, even
  while fixing something adjacent. Written into house law (invariant 4's family).
- **The multi-week skip is deleted** (#3): «давай вообще эту кнопку про 6 недель уберём. Её можно
  оставить только на длинные травмы и с обязательным правилом "минус 1 день от длины окна" – иначе
  даже на турниры не записаться никак. Плохой паттерн».
- **The retirement popup stops reading as a verdict** (#7): «звучит как механический приговор
  безысходности пока что, надо что-то с этим сделать».
- **The merch brand re-sized on his research** (#23): my ceiling objection overruled – «а что с этой
  цифрой не так? вроде бы как раз спонсорские коллаборации со спортсменами дают и не такое, а кратно
  большее» – and the instrument split on his own signal set: «У нас есть её профессионализм, сколько
  играет, сколько выигрывает, как глубоко проходит и вся остальная информация»; the crowd corridor
  admitted («У нас есть понимание коридора зрителей на каждом турнире, мне кажется этого достаточно
  вполне»); «по сути этот мерч бренд это фундамент для этого слоя», collaborations «но не сейчас».
- **The fund moves to UNITS** (#14): «надо логику фонда переделать на покупку ДОЛЕЙ в фонде… Зашёл,
  когда доля стоила 4к, через десять лет она может вполне удвоиться. Или зашёл на пике… – имеешь
  возможность усредниться или зафиксировать убыток»; cars gain a growing upkeep (#15); brand and
  academy naming with «ввести своё название» (#8/#10); «Holds its value» re-worded (#11).
- **The injury shape ruled in three parts** (#26/#27): the ageing measurement authorised («давай,
  ставь замер»), then «тяжесть надо взять точно, но разумно. Однако и с показателем в 1 травму в год
  надо что-то делать… вполне можно делать алгоритм, который будет увеличивать немного вероятность
  новой такой же травмы или ее прогрессии (более тяжелой). Мне кажется это похоже на правду.»
- **The tournament week in the calendar** (part five): draw days per tier («давай здесь тоже сделаем
  разное количество Draw day в зависимости от уровня турнира…»), two-week events declined
  («Подожди с этим») in favour of his edge-travel («и тогда не надо ничего менять в нашей
  раскладке»), the Slam comes home «в Вс после матчей, массажа и конференций», and the match-day
  order is his (#17): «матч, конференция через 30 минут, потом массаж».

---

## 31.08.2026 – ROUND 31: THE DRAW BECOMES A FACT, AND THE DECLINE GETS A VOICE

His play on the merged build, plus two ruling batches. Source: [round-31.md](rounds/round-31.md).

- **The week recap is HIS four rows, stated as the specification** (#2): «Income - то, что пришло с
  турнира · Other income - Другие семейные доходы · Spent … · Balance … и вот здесь her cut от
  Income» – after «Я изначально просил просто отразить, что ребенку идет его % с призовых и всё».
- **The chance formula must read skills, not the table** (#3): «формула, завязанная на рейтинг – это
  плохая формула. Рейтинг меняется регулярно, а вот скиллы всегда с нами и более статичны. Давай
  переделаем» – measured: it already did; the real defect was the re-drawn opponent (#4), his call:
  «по-моему они точно знают с кем будут играть в первом туре и этот персонаж не меняется, разве
  нет?». His order and reveal: draw at week −1, the name «прямо на карточке турнира… можно как раз в
  поле Coach says это делать элегантно»; on the cost: «Почему не можем даже за минус 1 неделю
  закрепить, в чем сложность?».
- **The decline surfaces** (#9/#11): «да, заведи находку про пик и спад, и тренер вполне может
  что-то такое говорить»; all nine drafted lines approved – «мне нравятся все вариации диалогов…
  давай все использовать, сможем сделать разумно?».
- **The age-curve fork approved** (#10/#11): «я думал уже так и есть, но тоже неплохо звучит» –
  direct route peaks earlier than college; second batch: seeded `declineStart` spread A + C, and the
  cohort gets it too («полностью согласен, если это реализуемо»); tier ladder dispatched at «так а в
  чем проблема сделать сейчас?».
- **The college-fork sharpening is PARKED, his hold**: «мне кажется у нас пока нормально, запиши в
  беклог, я понаблюдаю еще, мало данных и игровой статистики от живых людей пока что» – a wait for
  playtest data, not a refusal.

---

## 31.08.2026 – ROUND 32: THE BRAND'S PRICE FOLLOWS FAME – INERTIA AND COLLABORATIONS

From his play on the merged round-31 build. Source: [round-32.md](rounds/round-32.md).

- **The multiple must read fame** (#3): «личный бренд в цене подрос с 250к до 1.8м, а доход у него
  1800 в неделю =))) что как-будто бы не очень соответствует стоимости» – and his sharpening: «её
  известность 22.3 – да, это ок, главное, чтобы эта известность участвовала в механизме, тогда мы
  увидим разницу на других карьерах». The ceiling itself is NOT to be cut (his 30.08 ruling stands).
- **Brand inertia** (#4): «Инерция бренда – звучит интересно, давай попробуем»; collaborations as
  the early-fame lever (#5): «и это надо внедрять да», measured together on his own word –
  «совместный эффект – мерить, да».
- **And he stopped the first cut the same day**: «меня смущает вот это: На пятом году бренд стоит
  $166 060 при годовом доходе $1 352» – the memory moved into the REVENUE (retention), the worth
  became a plain multiple of income again, and strong contracts buy durability: «чем больше она была
  в сильных контрактах – тем больше у нее велосити».

---

## 01.09.2026 – ROUND 33: THE SCREEN THAT WAS NEVER TWO SCREENS, AND THE STATS TILES CLOSED

Source: [round-33.md](rounds/round-33.md).

- **The structural question, his** (#1): «опять экран next tournament содержит next week – объясни
  мне пожалуйста, почему вообще получилось так, что эти два на одном экране постоянно оказываются?
  это разные экраны, нужны для разных вещей» – answered structurally: there was no tournament
  screen; the arrival now shows the tournament and none of the week's furniture.
- **The Stats-tiles regression is REFUTED by him and closed** (#2): «про эти подписи я тебе уже
  говорил и прошу сделать пометку: там ничего не вылезает, всё ок» – three audits had reasoned from
  a character count and never measured a rendered width. Do not re-file it.

---

## 02.09.2026 – ROUND 34: «ДА, ВСЁ УТВЕРЖДАЮ» – THE APPROVED NUMBERS, AND THE CEILING READ

Twenty-one items on Vera's save, and an approved-numbers section agents build to verbatim. Source:
[round-34.md](rounds/round-34.md); the prologue's coach read is
[childhood-prologue-build-2026-09.md](specs/childhood-prologue-build-2026-09.md) §8a.

- **The wave approval**: «да, всё утверждаю, запускай волну 34» – A1 (the ceiling bands read TRUE
  realisation, edges 0.40 / 0.75 / 0.90), F1 (finals pay 40% of the tier's title), F2 (the season
  ladder reaches top-150/250), F3 (the endorsement ladder below the top 100: a new ≤400 band at
  $200,000, the ≤200 row ×10 – his anchor from «Cinquième Set»), F4 (+1 fame per $50,000 of live
  contracts, cap +30). Above the top 100 nothing moves: «Про 50–100 отвечаю прямо: пересматривать не
  надо».
- **The ceiling read renormalised on his word** («да, перенормируй показ сразу»), then re-based on
  the best-coached yardstick («да, запускай»); review fixes folded in the same wave («да, запускай в
  эту же волну агента по фиксам ревью пожалуйста»).
- **The prologue coach read, same day**: a player must leave the handover knowing «на сколько мощно
  сейчас (на момент 13-14) и какой запас впереди», ruled as words over the fog – «оставляем туман, у
  нас есть слова тренера – вот ими надо добавить понимание про базу и перспективы как раз в
  дополнение к туману».
- **The stacked week is design B, his own idea** (#14): «я как раз в одном из раундов и спрашивал
  про несколько карточек из доступных на одной неделе… чисто интерфейсная правка на свайп карточек.
  И никакого конфликта тогда нет – потому что есть выбор»; then #14b widened it to «can she enter»:
  «ну сильно перерощенные да, а на какие-то можно и съездить, когда череда поражений идет очень
  хочется что-то выиграть, знаешь ли».
- **The pre-draw field figure** (#5): «может общую цифру шанса на проход первого тура делать, но
  чтобы она всё-таки реальность отражала и не скакала от недели к неделе?» → «давай сделаем,
  посмотрим на результат», plus the card's warning line: «хорошо, можно на карточке ДО жеребьевки
  писать, что-то на эту тему».
- **His own backlog instruction** (#8): refusing her bank account – «Можно как-то обыграть, например
  если отказали – она сама пошла и открыла и на морали/отношениях отразится (это в бэклог)».

---

## 03.09.2026 – ROUND 35: THE PROLOGUE PLAYED THROUGH, AND THE SHOP DESIGN PASS

The prologue end to end for the first time since it merged, plus his ten-item shop mockup pass
(«есть нюансы, делаем не точно так» – his words beat his frames). Sources:
[round-35.md](rounds/round-35.md), [round-35-shop.md](rounds/round-35-shop.md).

- **The prologue takes the game's own tournament flow** (#1): «давай сделаем наш нормальный
  полноценный флоу пожалуйста, чтобы был первый экран с артом турнира, потом матчи и переходы между
  ними как обычно»; frameless full-width art (#2: «просто квадратный арт во всю ширину (как на
  home)»); the age-10 entry card is the standard (#5: «Первый экран с заходом на турнир был
  отличным, надо остальные в такой же манере сделать»).
- **The fonts ship real faces** (#8): «B, и Sora проверь тоже, лишнее долой» – Manrope 600/700/800
  and Sora 700/800; every affirmative button one weight.
- **Her ramp splits the brand's week** (#9): «доход от ее бренда давай тоже как проценты с призовых
  будем делить: т.е. в интерфейсе напишем про ее долю, в недельном доходе будет семье на руки сумма
  меньше».
- **Shop rulings**: the six category cards go TALL («сделаем не квадратными, как в макете, а
  высокими»); the buy control moved twice and settled right of the price («иначе карточка очень
  высокая получается» → «и я ошибся… кнопку buy поставь справа от цены пожалуйста»); sides ruled
  («у машин картинки слева; у домов, яхт и самолетов справа»); «переключалка между категориями…
  остается текущей и не меняется»; the first car is 60k («60к правильная - это наш дефолт, в
  нейминге я ошибся»); a second live plane at $7M; property's price line: «в строке "worth now"
  показывать текущую цену, а цену покупки убрать совсем, раз прибавка и так видна. - верно»; and
  «Дом пусть будет за 590к - ок» (schema question closed by his own «никто не купил, нет игроков»).
- **The Invest row corrected against his frames** (#12): «нет, не так, сверься с макетами
  пожалуйста, там две кнопки о поле инпута одно, всё в ряд стоит» · «"Add more" и "Sell" - хорошо,
  меньше места занимают».
- **And his growth objection of the day, recorded for wave C**: «мы же вроде обсудили, что рост как
  раз идет до 28-29» – later measured (C0): careers already peak at 26.6/28.6, so the dial is
  `plateauRate`, not the phase boundaries. See [next-waves-2026-09.md](specs/next-waves-2026-09.md) §C1.

---

## 04.09.2026 – ROUND 36: THE RESPONSIVE WAVE – «1 К 1» ON EVERY WIDTH, AND HIS REVIEW OF IT

The spec he approved 03.09 («скорректируй план пожалуйста и запускай в работу весь план пошагово»)
built in seven phases, then his seventeen-item review and round 37's passes. Sources:
[round-36.md](rounds/round-36.md), [round-36-review.md](rounds/round-36-review.md),
[responsive-decisions-2026-09.md](specs/responsive-decisions-2026-09.md).

- **The acceptance criterion is his**: «всё, что есть на мобиле, должно быть 1 к 1 на других
  форматах» – enforced by the parity harness he suggested himself («возможно здесь как раз нас могу
  выручить playwright?»); the layout judgement stays his: «я утром буду всё уже сам глазами
  смотреть».
- **His designs**: tablet «планшеты – это по сути широкий телефон, hero image на home будет НЕ
  квадратной, но все оверлеи с текстом остаются как у нас»; desktop «Рельса слева, на всю высоту,
  скроллится при переполнении, одинаковая на каждой странице… Жёлтая кнопка не как в дизайне –
  прижата к низу».
- **The pager rulings**: «Давай уберем свайп css и сделаем js функционал для листания
  горизонтального, тогда будет полный паритет на всех устройствах» · «у нас на всех устройствах
  могут появиться стрелки для листания в дополнение к JS свайпу» · then «Спрятать - да, показываем
  только если есть что листать» – with the parity exemption taken knowingly («да»).
- **The rail's mini-dashboard**: «надо создать новые компоненты и показывать их только на десктоп»,
  «карточки сквозные, одинаковые, как мини-дашборд живут всегда в вертикальной полоске, т.е. на всех
  страницах», «никаких контролов новых они не поставят, это просто шорт-кат с информацией из
  внутренних разделов».
- **The review overruled D28**: «пролог - так не пойдет, давай делать примерно как у нас home
  сделан, надо чтобы картинку было видно хорошо, скролла не будет» – plus sixteen placement
  corrections (Home first in the rail, the shop's back arrow out – «точка входа всегда общая
  страница категорий», the week-results note at 50–60% width, and more).

---

## 05–06.09.2026 – ROUND 37: FROM THE STAND – AND «ИЗМЕРИМ ЗАНОВО ВМЕСТЕ С ВОЛНОЙ C»

Three passes over the built responsive wave, and his housekeeping rulings. Source:
[round-37.md](rounds/round-37.md).

- **The dangling branches** (06.09): three carried real work and merged; the August measurement
  branches are held – «измерим заново вместе с волной C позже, остальное не тащим» – so wave C
  starts from fresh numbers, never stale ones.
- **A design law, stated with a screenshot** (#14/#16): «любые отрицательные отступы - это
  антипаттерн» – the fix is the container, not the offset; all three negative margins removed.
- **His follow-ups of 06.09**: countries validated by list, not shape («у меня в планах было
  расширить список стран вообще»); name fields capped («а зачем нам такие длинные имена? мы же не
  твиттер… например 20»); axe added to e2e («нам нужна вся возможная уверенность»); dead tests go
  with dead functions («если функции удаляются, то и тесты надо чистить»); `npm run icons` kept as
  the recipe after his challenge.
- **Closures from the stand**: D19/D24/D25/D75/D83 accepted («не вижу проблем, вроде ок» etc.), the
  bell stays Home-only («да, утвердили, что только на главной»), Season desktop takes two cards with
  pagers (#3), «Her own account» becomes Spending's alone (#9), the match widens past 880 (#12).

---

## 06–07.09.2026 – ROUND 38 / WAVE C: THE BALANCE RULINGS, EVERY ONE ON A BENCH

His three balance observations off the w1115 career, folded into wave C – which he had ordered as a
spec first: «сделай спеку пока что и план работ» · «к ней вернёмся после мержа 37, запиши или
зафиксируй в документации». Sources: [round-38.md](rounds/round-38.md),
[next-waves-2026-09.md](specs/next-waves-2026-09.md).

- **C4, his instruction**: «хорошо бы одинаковые условия для всех, раз уж мы считаем» – one
  calibrated closed form (composure and stamina finally reach the field), shipped ahead of C1/C2 on
  his «можно делать по готовности». C3 stays blocked on his own «как это не превратить в гарантию?».
- **Fame is presence, not only titles** (#2b): «спортсменка проводит свой лучший сезон (и не один)
  находясь в топ-100 и входя иногда в топ-50 даже, у нее явно есть и репутация и о ней знают, не
  могу забыть за год… мы должны были чинить это поведение в купе со стоимостью и доходностью делая
  его более плавным».
- **The decline softens, the ending stays** (#3d): «я вижу ветеранов на корте, да, они уже не могут
  так быстро бегать, как раньше, но они и не беспомощны… Может разве что тоже плавнее сделать» –
  «Хотя может быть для формального окончания игры это и ок». Which skills age is his too (#6c):
  «может быть и навыки могут деградировать, это вполне ок, надо только подумать какие и с какой
  скоростью» → «веса ок, строй и меряй пожалуйста»; and «деньги покупают восстановление и это ок».
- **Her decline becomes audible** (#6d): «нужно чётко понимать, что карьера уже не та и явно это
  подсвечивать… там нужно больше её голоса (или голоса тренера, если он есть, или совместного)» –
  07.09: «вполне можно вернуть на home и как раз расширить на старение тоже, чтобы было видно, что
  оно пошло».
- **The academy is valued like the houses** (#8): «хорошо звучит, а что на счет стоимости и
  индексации этой стоимости с годами? Как с домами, например.»
- **The brand is a process** (#13/#16): first «да, чини по max(каталог, стоимость)», then his own
  better model overturned it – «Я бы сказал, что он неизменно для первого открытия стоит 250к, а
  потом МОЖЕТ набрать свои 5млн, но не за 1 день, т.к. это процесс. Если уровень известности
  большой, то набор будет идти быстрее (может быть кратно быстрее), но он всё равно будет идти».
- **The calibration dials are his pick** (#17): «Очень хорошо выглядит, давай этот» – with the
  Borg-shaped fit law «если и только если случился метч»; and contracts keep fame warm (#18):
  «долгосрочные контракты могут подогревать интерес у публики и держать известность долго, даже
  после спада пика».
- **Travel class is written down, not built** (#1): «давай про класс перелета отдельный документ
  пока сделаем… это можно не сейчас делать, просто хочу закрепить» – per-person class, and
  «нам вообще не надо следить кому и какие цены ставить – будет просто цена билетов». See
  [travel-class-2026-09.md](specs/travel-class-2026-09.md).

---

## 08.09.2026 – ROUND 39: INES'S CAREER – SPONSOR TERMS, THE BRAND LOOP AND THE APPAREL RULINGS

Fifteen-plus items off the w832 save; bundles dispatched on his «можно запускать дальше». Source:
[round-39.md](rounds/round-39.md) (⚠ the ledger is damaged – item 12's header is destroyed and two
blocks are duplicated; the duplicates carry the same rulings once).

- **The contract-term ladder**: his sketch «для растущей карьеры не больше, чем на 12 месяцев, для
  топ-100 до 1-2 года, топ-50 1-3 года, для топ-20 и выше до 10 лет», research ordered («ну давай
  тоже какой-то ресерч проведем может быть на эту тему, чтобы было на что опираться?»), then the
  proposal approved: «давай так попробуем, как ты предложил» – the band ladder plus a once-per-career
  LIFETIME letter.
- **The brand re-buy loop** (#5, reopened): «Мне кажется, что нам надо как-то вообще более
  вариативно смотреть на цену бренда с точки зрения развития карьеры… У тебя какие мысли?» → ruled:
  «давай попробуем, а D можно в беклог развернуто записать» (A+C: repeat foundings at derived worth,
  the ramp floor 13 → 52 weeks; D written out in the backlog).
- **The fragrance gate stays** (#6): after the cadence measurement – «окей, пусть пока без изменений
  останется, я еще понаблюдаю»; the band cliff too (#8): «может сделать более плавные ступеньки
  всё-таки? хотя возможно наша новая система контрактов и подправит ситуацию, давай так пока
  оставим, как есть».
- **Birthday gifts get his numbers** (#9): «вполне допустимо чтобы что-то повторялось, но не больше
  2-3 раз за всю карьеру и с разницей не меньше 5 лет».
- ⚠⚠ **An unasked build reverted on his word** (#11b): «я вообще не просил этого делать, верни как
  было пожалуйста. Я говорил о другом, но ты уже всё мне объяснил» · «убираем и сумму и тест, игрок
  справится 3 числа сложить» – an observation licenses an explanation, never an element.
- **Rival retirements** (#16): «механизм новостей про сходы соперниц запиши в беклог пожалуйста».
- **Warmth on the injury screens** (#15): «мне жена сказала "мой ребенок травмировался, а я даже
  ничего не поняла, ни обнять, ни понять что дальше". Надо как-то это обыграть… Тёплые варианты ок -
  делаем» – the hug beat and the warm career line shipped.
- **The apparel bond** (#17): the incumbent's letter is «уведомление о продлении» (still signed by
  hand – «а игрок уже сам будет решать с кем подписывать»); a signed contract never reprices; no
  rank floor («пропустим пока»); the missed notice re-arms each off-season, «в ленту не надо»,
  «оставляем строку»; and the money moves off the rival's letter – «ты правда думаешь, что в
  реальности при переподписании кто-то пишет точные суммы предыдущих контрактов конкурентов? я
  сомневаюсь в этом. Но дать понять это надо абсолютно точно» → «да, давай так».
- **The single Slam stands** (#7): «мне просто было странно, что Шлем случился на пике топовой
  спортсменки всего 1 раз, но может быть это окей для спорта» – researched: ~42.7% of Open-Era
  champions never won a second; the model reproduces the modal shape.

---

## 08.09.2026 – ROUND 39: THE PSYCHOLOGIST'S YEAR-FOCUS GOES TO THE RELATIONSHIPS BACKLOG

The tail of round 39 #7, after the skill-formula audit came back clean. Sources:
[round-39.md](rounds/round-39.md) #7,
[the-psychologists-year-2026-09.md](specs/the-psychologists-year-2026-09.md).

- **His ruling**: «хорошо, что формула работает как задумано… Разве что можно в беклог отношений
  записать, что-то вроде возможности работать с психологом в плане хладнокровия (тот же Федерер…
  поработал над собой, стал лучше), как раз можно будет у психолога делать выбор над чем работать в
  ближайший год» – the year-focus becomes the psychologist's design centre.
- It reconciles his two standing rulings: 22.08 shape Б («психолог работает дистанционно и стоит
  только зарплату. …да, надо распланировать») and 23.08 levels («по идее это 1 сессия в неделю но
  может быть тогда будут разные уровни психологов с разной эффективностью, надо подумать этот
  момент»). The reconciled seat – focus is the channel, rung is the quality – is the spec above;
  its O1–O7 stay open for him.

---

## 08.09.2026 – ROUND 40: THE PROLOGUE'S CHOICES, AND «Я НЕ ПРОСИЛ НОВЫЙ НАЧИНАТЬ»

Seven items from his testers and the promo film. ⚠ **A round is opened by the owner, not by
arriving work**: «в этот же раунд добавь и 41 пожалуйста, я не просил новый начинать» – the four
film items were folded back in. Source: [round-40.md](rounds/round-40.md).

- **Selection must look like selection** (#1): radios, and the mark is his: «можно кастомный
  радио-батон построить в виде теннисного мячика (я имею в виду нашу желтую точку с логотипа в стиле
  минимализм без лишних элементов)»; progressive disclosure with his refinement (#2): «верно, но при
  отжатом верхнем нижний не должен быть доступен»; the 200 ms landing (#3): «придержать карточку на
  ~200 мс после выбора – можно сделать вполне, давай».
- **The handover reads REALISATION** (#4): «что если мы здесь как раз будем говорить о той разнице в
  реализации, которой уже к этому моменту она достигла?» → «делай»; the bottom band softened on his
  pick – «давай смягчим формулировку нижней банды» → «B, запускай».
- **Childhood compounding** (#6): «по п. 2 давай Вариант B попробуем» – measured, the arithmetic
  contains no compounding term and the change is named as a model decision, still his. Seeds (#7):
  «Рекомендую B обязательно, C – обсудить… по-моему хорошо звучит».
- **The retirement voice lands** (r39 #14, carried in): the trigger measurement first («интересный
  механизм, давай только подумаем когда его реально включать, потому что сейчас получается она
  буквально на пике карьеры начинает говорить, что "всё"»), then his ruling on the warning read:
  «да, это именно то, о чем я и говорил. Где-то тренер может подсветить, где-то она сама, где-то
  финальный экран сезона. Давай сделаем.» His window: «за сезон-два до того».

---

## 09.09.2026 – WHO SHE IS: THE PERSONALITY LAYER RULED IN THREE SITTINGS

Temperament, the private-life personalities and the layer's face – everything in the spec is ruled,
in three sittings on one day. Sources: [who-she-is-2026-09.md](specs/who-she-is-2026-09.md)
(§7 carries every ruling verbatim), [the-psychologists-year-2026-09.md](specs/the-psychologists-year-2026-09.md).

- **The eight, first sitting**: buckets («бакеты ок»); shares uniform first («взвешенные звучат
  интереснее… но если версия 25х4 это логичный первый шаг - то можем сначала ее реализовать»); the
  fairness corridor («коридор нравится, интересно звучит»); the five Mood words («пять слов
  нравится, добавит гаммы»); prologue glimpses («да»); the album as an ARC – his better shape:
  «предлагаю в конце лучше вариант: напишем с чего начиналось и к чему пришли»; birthday ask
  weighting («да»); and the name stands – «давай оставим bond».
- **The four tails, same day**: drift is BIDIRECTIONAL, his re-cut of the sketch – «как в спеке, да,
  но "пинать → такая и останется" - здесь надо предусмотреть, что если она стала более открытой, а
  ее начали пинать, то она вполне может и назад откатиться. И наоборот… И про другие характеристики
  то же самое»; feed emoji Unicode («Фид: эмоджи»); the reweight waits for the first census read;
  spirit shares condition's «Steady».
- **The second sitting – her voice**: his ask «Еще надо про тон-оф-войс от ребенка при обращении к
  родителю подумать в каждом состоянии, в каждой оси…» ruled as V1–V4: all three interaction tiers,
  staged; tier-1 replies move nothing; address-neutral v1; 70/70 starts for everyone.
- **The third sitting, the external review folded**: the axis law restated; **identity is
  IMMUTABLE** – what drifts is walls and regulation, expression over an unchanging nature; **repair
  is free, growth is work** – walls raised by neglect come down with time and care alone, the
  psychologist only accelerates, and movement BEYOND her nature's baseline is her own chosen work;
  the psychologist reframed accordingly (the listen focus coaches the PARENT and never reports her
  sessions; from 18 the focus choice is joint – she can decline).
- **The spotlight ask, his**: «давление известности и как она с ним справляется (и справляется ли
  вообще). В зависимости от ее темперамента и оси текущей (может психолог что-то тоже поможет
  исправить)» – pressure on exposure, never on success; the psychologist's fifth focus; its own wave
  after step 5 (§3c).
- **No meter, no label, no gauge**: `bond` gets no meter, `temperament` no label, a numeric spirit
  gauge is rejected with reasons – «the layer ships no instrument». Detail lives in the two specs;
  the psychologist's O1–O7 stay open there.

---


## 09.09.2026 – WAVE 1 BENCHED: THE BARS MOVE, THE CONSTANTS DO NOT

The private life's first wave shipped `spirit`, `bond` and `temperament` behind schema v72, and
`bench:spirit` measured it: 256 careers, 53,128 weeks, prediction written before the run. Four of the
six pass bars pass. Two fail, and both fail by arithmetic rather than by luck.

- **Bar 1 – spirit sd ≥ 2 per career.** Measured 1.21 steady / 2.79 intense in the care arm. The
  weekly return (5 steady) is LARGER than every scaled perturbation in the table except an injury
  onset, so seven of the eight rows are erased in one week and 77.6% of care-arm weeks sit at exactly
  70.0. ⚠ The arm mean of 2.00 is the average of 1.21 and 2.79 and is a property of neither
  population – reading the pooled number would have passed a bar no girl meets.
- **Bar 3 – bond gap ≥ 12 at season 3.** Measured 4.84, at 3.6× its paired SEM: real separation, a
  third of the bar. The regression is 0.5/week and the runbook's own decision tables produce 0.065
  decisions/week (care) and 0.028 (grind), so the arms push 39% and 22% of what the regression pulls.

A sweep priced both fixes. Bar 1 needs `returnPerWeek` cut sixfold to 0.75/0.5, which breaks bar 2's
mean and takes weeks-under-the-knee from 0.02% to 4.95%; it buys no Mood-band width at all (the
narrowest band stays 0.1–0.3 at every setting). Bar 3 cannot be part-bought: the dial has two
reachable values, and the one that passes makes a −25 season never heal.

⭐ **RULED, his word: «не трогать ни одну константу, а перевесить обе планки на волны, где приходят
события – согласен».** Wave 1 has no life events by its own definition, so neither bar was ever a
wave-1 question:

- **Bar 1 moves to wave 4**, where the break-up shock (−22 steady / −34 intense) is the event the
  five Mood words exist for. At the shipped return of 3/week an intense girl carries a −34 for about
  eleven weeks – that is the range the ladder needs, and wave 1 has nothing that size on purpose.
- **Bar 3 moves to wave 2**, where the reaction beats add decisions worth −4..+3 apiece. The gap is
  small because the decisions are rare, not because the deltas are wrong.
- **Wave 1's own bars are direction and significance**, and it meets them: the arms separate the
  right way at 3.6× SEM, nothing drifts, nothing clamps, and the fairness corridor holds on every row
  of every sweep (worst 0.179 pp against 1.5).

⚠ **ANNOTATED 26.09, NOT EDITED – `roundHalf` NO LONGER EXISTS AND THE GRID DID NOT MOVE.** C-05 of
the principles review found that `ECONOMY.bond.step` was a dial nothing read: the grid below was a
hard-coded `Math.round(x * 2) / 2` and `step: 0.5` had one reader, a test. It is now
`roundToStep(x) = Math.round(x / ECONOMY.bond.step) * ECONOMY.bond.step`, which reads the dial inside
its own body. **Every number in the paragraph below is still true of the shipped constant** – the
identity was measured over 2,106,039 points under `Object.is`, 0 disagreements – so nothing here is
reversed. What changed is that the instruction at the end of this entry's own thinking, «a wave
wanting slower healing changes the mechanism – a finer `step`», is now a working move rather than
advice about an unwired constant.

⚠ **One defect was found and fixed rather than ruled**: `bond.regressionPerWeek` looked like a
continuous dial and is not. Every bond write is quantised by `roundHalf` onto the 0.5 grid, so 0.5,
0.4, 0.3 and 0.25 all move exactly half a point and 0.24, 0.2 and 0.1 all move exactly nothing – a
−25 season then never heals at any horizon rather than healing slowly. The shipped 0.5 is one step
exactly, so the 50-week recoverability is real; the constraint is now pinned in `tests/spirit.test.ts`
(a positive multiple of `step`, mutation-verified) instead of being a fact nobody could see.

⚠ **And one bench reading was corrected, not acted on.** The played-hurt −4 fires ~8×/career in the
bench, which read as the wave's biggest bond lever. It is not: `medicalClearance` puts the warning
band at condition 15–24, and `minConditionToEnter` is 20 for `local` and 30 or more for every other
tier – so the row can ONLY fire at a Local Open, in the junior era. The 8× is the bench's own
entry policy grinding her through junior locals, not a claim about how a career is played. The
owner's «я вообще такого не ловил ни разу» is exactly what the arithmetic predicts.

## 09.09.2026 – THE VOICE BIBLES PASS, THE FIRST-PERSON RULING, AND THE MOOD LADDER'S BANDS

Three rulings of the same session, all player-facing, all his. The runbook's §1.3 says an approval
of the wording pass IS a ruling and goes here the same day; these three had reached the branch in
commit bodies and the spec's own text, and not this log. Recorded now, before the PR.

**1. The voice bibles are approved.** «После всего сказанного про библии давай пока решим, что там
ок, остальное будет уже в игре в конкретных ситуациях видно, если надо – будем править.» So the four
bibles, the flat pool, the five Mood words and the 52 tier-0 lines ship as written, and refinement
happens against real situations in play rather than on paper.

⚠ What the pass settled on the way, because he had commissioned an outside review of the draft and
both versions had defects. The review was RIGHT about facts and the draft was right about rules:
* **Taken from the review** – nine static durations removed (the `injured` claim licenses that an
  injury exists and nothing about its length; `OFF_SEASON_WEEKS = 3`, so four «six weeks» off-season
  lines were wrong by 2×); «The lake was cold» removed (a place and the weather on the `vacation`
  claim alone, with no `WeekClaims` member for the package – the same failure he caught on 31.07);
  the parent-neutral pass throughout (mom-or-dad is undecided since July and §5b's V3 already ships
  address-neutral v1); and the 2×2 table's `fiery` row, which contradicted its own bible two
  paragraphs below.
* **Refused** – the softening of every hard rule (18 «never»s to 9). A bible exists so four voices do
  not drift line by line across writing sessions, and «usually avoids» holds nothing. The five Mood
  words were restored after the review substituted taste on the one thing that is explicitly his.
  The exam stem was restored: `tests/week-scene.test.ts:205` requires `/exam|paper|revis/` and the
  review's «Study» dropped it from all four lines.
* **Where the draft over-claimed and the review was right** – `quiet` no longer «does not ask, she
  waits». Privacy is not passivity: her questions are practical, and she does not ask the parent for
  a feeling or fish for one to be offered.

**2. ⭐ She may speak in the FIRST PERSON inside her own quotation marks.** His answer to the direct
question, which decides the register of every line the layer will ever write. The narrator's law is
unchanged – outside the quotation the diary is still the parent's journal, in the third person – and
the pin's assertion was simply drawn in the wrong place, scanning her speech as if it were narration.
⚠ The re-aim gained the arms it had been missing (lowercase `you`, `me`, `mine`) and two shape rules
that make the boundary machine-checkable: at most ONE quoted span per line, and `she` present in the
narration outside it. Without the second, «"You are not going back until I say so," we said.» passes
any quote-aware strip – the parent quoted, addressing the player, which is the exact collapse the pin
exists to prevent.

**3. The Mood ladder takes WIDE HONEST BANDS, not the bench's optimum.** who-she-is §4a measured that
the best five-way split by occupancy falls at 72.5 · 70.3 · 70.0 · 68.6, and said plainly that
«whether that is a gamma or a flicker is his call and not the bench's». It is a flicker: four of the
five words would fire on movements of a point or two, and the player cannot see `spirit`, so the word
would change for no visible reason – against the legibility law that every dip be explainable.

⭐ His ruling: the word changes only when something really happened. The cuts are therefore anchored
to mechanical facts rather than chosen – **Heavy below 60 is the knee itself**, where
`spiritMatchFactor` stops being 1.0 (so the word and the number agree by construction), **Steady is
the baseline ± half a steady week's return** (5 ÷ 2), Bright reaches to 79.9 where wave 3's
attachment lift will sit her, and Glowing is 80 and above.

⚠ The consequence is accepted, not hidden: under these bands wave 1 reads Steady 90.98 %, Bright
6.07 %, Dimmed 2.07 %, Glowing 0.88 %, Heavy 0.00 %, so the «each of the five words in ≥ 2 % of
weeks» bar does NOT pass in wave 1 and moves to wave 4 with bars 1 and 3 – for the same reason and by
the same logic he had already ruled: wave 1 has no life events, and the break-up shock (−22 steady /
−34 intense) is the event those words exist for.

## 09.09.2026 – WAVE 2 OPENS: THE PRICE OF OVERRULING ADVICE ABOUT HER BODY

Asked before wave 2's own deltas stack on top of it (the runbook's precondition 4), because the
wave-1 bench had read the played-hurt row as the biggest bond lever in the game and the reading
needed his word before anything else leaned on it.

**What the table actually says today.** Pushing a knock through costs −3. Entering her while the
doctor's warning stands – `medicalClearance` says `warn` at condition 15–24, the band where in his
own words «врач предупреждает, но формально запретить не может» – costs −4. And pressing «Push
through» past the fatigue caution, at any tier, costs **nothing**: `minConditionToEnter` (local 20,
regional 30, up to 60 for the big events) is a CAUTION ladder and not an entry ban, so the only hard
stop in the game is the medical veto below 15.

⚠ The wave-1 bench's «8.1–8.8× per career» was its own entry policy, not a career fact: it entered
only on `availabilityStatus === 'ok'`, and the only tier whose caution floor sits inside the doctor's
band is `local` (20), so every one of those was a junior Local Open. In a careless player's hands
the row can fire at any tier. His own report – «я вообще такого не ловил ни разу» – is what the
arithmetic predicts for a parent who rests her.

⭐ **RULED: keep −4 as it stands, and measure the hole before pricing it.**

* The −4 is a parent overruling a doctor about his daughter's body, which is exactly what the layer
  exists to price, and it self-limits: a parent who rests her never meets it once.
* ⚠ Narrowing the trigger by tier was refused for a reason already in the specs: who-she-is §3's
  fence says **«the parenting price list is universal»** – temperament and circumstance change what
  happens to her and what she wants, never the price of being her parent. A tier-scaled price would
  be the first crack in that.
* The «Push through» hole is a real inconsistency and stays open **on purpose**: its frequency is
  unmeasured, and if a player presses it dozens of times a career a −4 would put `bond` on the floor
  – «мы ни за что не наказываем» forbids exactly that, and invariant 5 forbids pricing it by guess.
  Wave 2 measures it at the bench; the price is his afterwards, with the number in hand.

## 10.09.2026 – THE EDITORIAL REVIEW APPLIED, THE BOOTH MAY SAY ANYTHING, AND THE STRING SET PASSED

The day's rulings on the voice corpus, in his words, logged the same day. Sources:
[the-way-she-sounds-2026-09](plans/the-way-she-sounds-2026-09.md) (the queue his rulings re-cut),
the wave-2 branch's copy commits, [who-she-is §5c](specs/who-she-is-2026-09.md) and
[copy-provenance-2026-09](specs/copy-provenance-2026-09.md).

- **The 10.09 editorial review IS his вычитка, ruled applied**: «моя вычитка это как раз ревью вот
  это и было, давай осмысленно теперь применим и интегрируем с чем согласны». Wave 2's 24 lines
  re-cut to its craft law; the listening detour BUILT on his «интересно про тишину и слушать, мне
  кажется надо сделать» – she talks first, «Let her finish» records it, the flat home stays
  silent. ⭐ The full re-cut set (24 + 12 continuations + the label) was put to him line by line:
  **«По остальной проделанной работе - звучит очень хорошо»** – the set stands; his in-game read
  remains the standing veto on every word.
- **Blocks B and C taken into work, the ordering the architect's**: «По С тоже берем в работу.
  Делай в своем порядке как считаешь нужным. Я на связи.»
- **The broadcaster (C4), re-cut by his own ear** – the strict outside-professional did not
  survive him: «если мы послушаем как комментируют из комментаторского лобби, то там всякое
  говорят… "Я прикуривает сигару перед последней подачей, надеюсь это победная сигара". Так что
  может быть что угодно в текстовой трансляции.» The booth stays outside the FAMILY, but it is
  ALIVE – vivid human observation licensed by what a booth can see. ⚠ His film transcriptions
  are NOT in the repo (searched 10.09) – he re-shares them; they land in `docs/research/` as the
  tone reference before C4 builds.
- **…and the booth's privacy wall fell the same day, by his second word**: «личная жизнь
  спортсменов часто на виду, т.е. что-то вполне может быть и про частную жизнь, как в Wimbledon
  фильме в конце было.» The boundary is the world's own PUBLICITY, not the family's walls: the
  broadcaster may touch a REVEALED, fed life event at a fame band that makes her news – and the
  mention itself is an exposure event of the spotlight (who-she-is §3c): the commentary and the
  pressure are one system.
- **The institutions' flagged lines**: «She was ours» is context's call, no auto-cut («может и
  нет, хотя смотря какой контекст»); «Playing when we call» STAYS («не вижу в чем проблема»);
  Refuse and Decline may BOTH live, varying by register («вполне может от настроения и
  темперамента быть оба»).
- **The r39 #17 draft tone pass DELEGATED and done**: «посмотри на наш общий тон-оф-войс и
  соответствие пожалуйста сам, я потом в игре буду смотреть.» Verdict: the drafts sit inside the
  house letter voice (the ad-house already speaks its own trade – «Money, not kit – we are not a
  tennis house»); one grammar nudge applied (the lifetime-exclusivity clause gains «only»,
  matching the capstone arm's own idiom). His in-game read follows.
- **Two planning asks, the same evening, both designed in**: commentator VARIETY («может и
  вариативность в текстовые трансляции добавим, что-то типа разных комментаторов или намеков на
  них хотя бы») – the persona model in the-way-she-sounds C4: unnamed voices as
  licence-preference profiles, one voice at low rungs, the skeptic+empath duo at big ones; and
  the LEAK MODEL («сколько вообще какой личной информации и куда просачивается у разных
  характеров… можем какую-то логику запланировать?») – who-she-is §3c-bis: `publicWeek` beside
  `knownWeek`, hazard by fame × expressed openness, ⭐ openness governing a leak's ACCURACY (open
  → early and true; private → late and WRONG, the tabloid misattribution engine), the channel
  ladder (box-read → press question → tabloid), and the world able to OVERTAKE the family – the
  parent learning about the boyfriend from a headline, the design plan §0's founding scene
  given its mechanism.
- **Confirmed the same day**: the fallible parent is fallible in interpretation and timing,
  never in fact («согласен» – the honesty pins stay law); the human editorial tests are the
  playtest («будем в игре смотреть»); the copy-provenance note ruled in («делайте») and shipped;
  the supporting-cast rule ruled in («давай») and shipped as who-she-is §5c.

## 11.09.2026 – WAVE B, THE SECOND EDITORIAL REVIEW: FOUR STAGES, AND THE HONESTY CORRECTIONS

A second editorial review of the wave-B draft landed «editorial, not FINAL» and was right on the
substance – the structural pins prove shape and licensing, not naturalness or factual honesty.
Its findings and the owner's ruling, logged same-day. Source:
[voice-bibles-2026-09](specs/voice-bibles-2026-09.md) the 11.09 amendment,
[the-way-she-sounds](plans/the-way-she-sounds-2026-09.md).

- ⭐ **THE FOUR STAGES, RULED: «4 полосы (полный ответ ревью)».** The wave-B draft collapsed the
  bible's four maturity stages (school / after-school / college / independent) into two presence
  rails (home / away), so a schoolgirl and a 20-year-old at home shared a dictionary, and a
  college student and a settled pro shared another – the adult voice still sounded like a
  daughter reporting to her parents. The owner chose the FULL fix over 3-band or defer: presence
  is now DERIVED from the stage, «visit» is one channel of the adult rotor, and each stage is its
  own dictionary (~156 voiced lines). The architect's cost note (≈1.8× the вычитка, delivered in
  stage passes) was put to him and he took the full four.
- **The honesty corrections adopted as LAW, not taste** (the architect's read, within the house's
  own rules): no unlicensed facts – the sim does not know racquet counts, serve/backhand quality,
  exam counts or gym specifics, so those come out (the vacation «no lake» rule, everywhere); the
  fallible parent may not state the daughter's interior as fact (acts → notices uncertainty →
  unresolved), and the birthday miss may not claim a wrong gift on a week the sim does not know
  one; a line never explains its own signal (the «without any punctuation» contradiction deleted).
- **The craft corrections adopted** (his вычитка is the final word on the words): contractions for
  sunny/fiery throughout, quiet mostly, deep lightly (its formality is partly character); quiet
  vs deep separated by CONTENT (quiet = facts and arrangements, deep = cost and consequence), the
  propping narration («said only», «without comment») banned; the away delivery rotor (finding 2)
  replaces the 27-of-40 «wrote» template. The lines the review named to preserve are kept.
- **The label**: the architect over-called the pins-green draft «FINAL»; corrected – pins prove
  form, the вычитка and playtest prove naturalness. Nothing merges before his read of the
  re-cut, delivered in two halves (the home stages, then the away stages).

## 11.09.2026 – WAVE B, THE THIRD EDITORIAL REVIEW: THE BIBLE RESTRUCTURED, AND THE ENGINE CORRECTS THE MATRIX

The four-stage corpus landed the same day (148 voiced + 8 flat = 156, wired, pin-green,
merge-gated on the вычитка) – and a third editorial review arrived mid-build, aimed at the
voice-bibles DOCUMENT: «the creative direction is substantially better, but the document needs
a structural rewrite before it can safely function as a voice bible». Verdicts logged per
finding; the вычитка of the corpus (two halves) is the owner's gate on the words themselves.

- ⭐ **THE MATRIX CORRECTED BY THE ENGINE, independently found twice**: the 11.09 amendment
  promised exams at school / after-school / college; `isExamWeek(week, schoolOver)` is false the
  day school ends, so exams are SCHOOL-ONLY and the arithmetic is 8×4 + 1 + 2 + 2 = 37 per
  voice, **148 voiced** (not 156-voiced/164). The review's finding 2 named the same conflict.
  The bible now labels every matrix scope as engine fact vs content decision: birthday
  roof-only (her away birthday belongs to C1), off-season away-only (the roof stages keep the
  parent's own December), both CONTENT SCOPE; exams school-only, ENGINE.
- **Applied from the review** (the architect's call, inside standing rulings): the bible
  restructured to one-current-truth + permanent rules + corpus section, superseded tables
  removed (git and this log hold them); rule strength made explicit (MUST/SHOULD/MAY/DRAFT);
  the presence law (stage owns diction, never proves observation – away lines carry their own
  delivery frame); the honesty law split in two tiers (consequential facts MUST be licensed;
  scene texture MAY ride the delivery frame – without the split the law is enforced by whichever
  detail a reviewer notices); the «rotor» renamed a channel PALETTE (corpus diversity; the
  per-week rotor is B5's); the four voice profiles re-tiered core/often/rarely so «never» is
  reserved for licensing law (fiery gains scale – the biggest weeks can flatten her, which the
  tired row already wrote; quiet's rare feeling-word marks a break, not a routine; deep gains a
  dry humour allowance) – tiered wording DRAFT for the owner; who-she-is §5b's «she has no
  voice» dated as the 09.09 baseline and marked superseded by the build; drifted line-number
  references replaced with stable test names.
- **Pushed back / left to the owner**: «Dimmed» is his pinned Mood word (invariant 4) – the
  review's candidates (Off / Low / Flat) are recorded as an OPEN item, no default change; the
  house ⚠/⭐ style is the repo's own voice – the bible was toned down as the review asked, but a
  repo-wide RFC restyle is not this branch's call.
- **The fallible parent finished to finding 6**: four of six notes re-cut off omniscient endings
  («She heard the want» → «She said nothing»; «She noticed the order» → «The order was ours»;
  the planned week off ends «We noticed too late»; the birthday miss no longer asserts a wrong
  gift the gift system can contradict – «She may have wanted a new shape»).
- **The corpus curation, recorded**: agents drafted per voice; the architect cut cross-voice
  frame collisions (the fridge, the kit bag, «called with the diagnosis herself», feet-up,
  played-through), vacation booking/travel claims («nothing booked», «unpacked», homecomings on
  `notTravellingWeek`), the review-flagged «Starting now» class, and re-verified the palette per
  column. Keepers byte-identical: quiet calendar-pen and kettle, deep «Ready» / January / «No
  fuss» / doorway, fiery kit-bag «Empty», sunny rehab-sheet.

## 11.09.2026 – WAVE B: THE ВЫЧИТКА PASSED, AND THE BOND-CADENCE OF SILENCE (B5.1)

- ⭐ **THE STOP LIFTED.** Both halves of the four-stage вычитка (148 lines, roof stages then away
  stages) read and passed: «да вроде нормально всё, я так просто текстом не вижу особых проблем.
  Если что, потом при плейтестах скажу. Давай дальше.» The words are his by ruling; the playtest
  is the final read (his standing 10.09 rule – the human editorial tests are the game, not a pin).
- **B5 sub-step 1 shipped – the cadence of contact, mechanics only, zero new words.** Once she
  lives away the calendar's fridge scrap is the week's MESSAGE, so it gains a bond-banded
  cadence: `AWAY_NOTE_CHANCE` = close .75 · steady .55 · strained .30 · cold .12, and «no
  contact this week» is a first-class result – the paper stays off the wall (`null`, and the
  CalendarScreen guard renders nothing). Event weeks always speak (the plan's own «rare,
  EVENT-TRIGGERED» cold wording – a tournament makes even a cold parent write); the home stages
  are exempt (a hallway chore note does not read the bond); the silence coin hashes
  `:fridge-quiet:` while the pick still hashes `:fridge:`, so a week that speaks shows the
  byte-identical scrap it always showed – the composable's no-reshuffle promise extended. No
  meter: the band is never printed, the corridors overlap in casual observation, the ladder is
  heard across months. Local hash per the file's own doctrine – no engine draw, no sub-stream,
  the MAIN capture unmoved by construction.
- **Mutation arms recorded** (the house net-verification rule): ARM A – `cold: 0.12 → 0.75`
  turns the ladder-ordering pin red; ARM B – dropping `livingAway` from the gate turns the
  home-stages-exempt pin red. Both fired, both reverted, final 58/58 green. The old
  «rides with the GRID» source pin re-aimed with its ⚠ note (`v-if` legitimately gained
  `&& fridgeNote`).
- ⚠ **Scope call, flagged**: the plan row's title says «22+»; the mechanics follow the message
  SURFACE – college and independent both, because `fridgeNoteFor` already serves the sent-message
  pools from college on. His to narrow if the college years should stay unconditional.
- **B5 sub-step 2 RULED AND SHIPPED same-day**: «строки норм, вшивай семьи и собирай PR всей
  волны.» The approved lines wired byte-identical: `STRAINED_AWAY_NOTES` (8 – sparse, practical,
  the door held open through logistics) and `COLD_AWAY_NOTES` (6 – minimal, with the plan's two
  artefacts: «The last two went unanswered. This is a third.» and «Draft, never sent: come home
  for a weekend.»), plus three warm-pool additions (the missed call, the captionless photo, the
  voice note). The band now picks the REGISTER on the weeks that speak – warm at close/steady,
  logistics at strained, artefacts at cold; trip weeks stay one shared pool (the event is the
  register). New pools joined the domestic FORBIDDEN sweep, the copy rules and the size/overlap
  pins; membership pinned over 400 weeks; mutation arm recorded (strained mapped to the warm
  pool → red). ⚠ One honest cost, noted in the source: the warm pool grew 24 → 27, so existing
  careers' away scraps re-pick ONCE at update – growth moves the modulo, and a second coin to
  avoid it is machinery a scrap of paper does not deserve.

## 11.09.2026 – WAVE 3 T1: v74, EPISODES RATHER THAN A SLOT, AND THE TAIL DECIDES

- **v74 shipped as a full move, not a three-part one.** `world.loveEpisodes: LoveEpisode[]`,
  append-only and never pruned, with `activeEpisode` DERIVED from it and no `world.partner` slot
  anywhere – the 09.09 re-cut (review find #5) paid for in the signature: a romance that begins
  AND ends before the parent knew survives save/reload and surfaces later as one honest late row,
  which a stored «current partner» would have overwritten out of existence. No name and no gender
  persisted, deliberately: the schema must not hardwire boyfriend→husband.
- ⚠ **The brief called it a three-part move; it is a seventeen-file one.** `loveEpisodes` is written
  by `createWorld`, so every frozen whole-world career hash moves: `tests/coachTravelEdgeFixtures.ts`
  needed a `PRE_V74` set, a new peel at the head of the destructure chain and nine re-stamped
  constants, all under that file's own protocol – the per-key diff MEASURED before a constant is
  touched, never asserted afterwards. Measured result: exactly two keys move on all three careers,
  `schemaVersion` and `loveEpisodes` (hash `4f53cda18c2b` = `JSON.stringify([])`), 77 keys
  byte-identical. `tools/generated/world-symbol-map.md` and `docs/context/saves-and-worker.md` move
  with any schema step too; neither was on the brief's list.
- ⭐⭐ **RULING – THE TAIL DECIDES, reversing the builder.** The brief's prose defined `activeEpisode`
  as «the LAST row with `endedWeek === null`»; the brief's own enumerated test list said «open row
  then ended row → null». On the shape `[open, ended]` those disagree, and the builder – correctly
  isolating the contradiction rather than picking silently – implemented the prose. Ruled for the
  TAIL on three grounds: (1) the divergence is UNREACHABLE, since rows are chronological and the
  arrival gate refuses to draw while this is non-null, so only the tail can ever be open and both
  readings agree on every state the sim can produce; (2) on unreachable data the tail FAILS SAFE
  where a backward scan FAILS STUCK – one row mis-ended by a future bug would pin `activeEpisode`
  non-null for the rest of the career, meaning no arrival ever again and a permanent +5 baseline
  lift with nothing anywhere saying why; (3) where prose and an enumerated list disagree, the list
  is the more specific statement. Nothing is lost from the record either way – the archive is
  `loveEpisodes` itself, and this function answers only «is someone there NOW».
- ⚠⚠ **A wave-2 guard test was found VACUOUS and repaired.** `wave2-life-beat.test.ts`'s «a life
  already on the record is kept whole» read `expect(migrateSave(lived).lifeLog).toEqual(lived.lifeLog)`
  – and `migrateSave` mutates its payload in place, so both sides were the same object and the
  assertion compared it with itself. It could not fail, and shipped that way. Caught because wave 3's
  builder wrote the identical shape one rung up and its mutation arm came back GREEN. Repaired by
  freezing the expected rows before the call; the same mutation now reads «expected [] to deeply
  equal [ { week: 9, … } ]». **The house law this is an instance of**: an assertion about something
  being PRESERVED must hold a copy the code under test cannot reach – the sibling of «a negative
  assertion must first prove its target exists», which cost two vacuous guards in wave 2.
- **A third schema pin the brief did not name**, and it needed two edits: `wave2-life-beat.test.ts`
  pinned `SAVE_SCHEMA_VERSION` exactly AND asserted `v73.json` equals `migrateSave(v72.json)` – the
  second structurally unfixable as written, since `migrateSave` always walks to the ladder's head.
  Re-aimed, not weakened: the head is a FLOOR (that case is about v73's own rung), and the equality
  is made where it stays true – the v73 fixture and the migrated v72 CONVERGE at the head.
- **Mutation arms, run rather than reasoned.** Builder's five recorded in the new file's header;
  the architect re-ran two after the ruling: ARM 1 re-aimed with the reversal (a backward scan → the
  tail case red, 1 of 12) and the repaired wave-2 assertion (the v73 step's `??=` written as `=` →
  red, where it had been green). MAIN capture unmoved: 41550 / `e6b0c709`, `tests/condition.test.ts`
  byte-untouched by the step.
- **The pathspec commit rule had a hole, found by T2's builder.** `git commit -F msg -- <paths>`
  selects from the INDEX, so it CANNOT commit a new file: an untracked path fails with «pathspec …
  did not match any file(s) known to git». The house rule as written read as though the pathspec
  replaced staging entirely, which makes any step that adds a file read as an instruction that
  cannot be obeyed. The fix is `git add -- <that one path>` first, then the pathspec commit.
  ⚠ **Recorded here and NOT in CLAUDE.md, for a reason worth its own line**: CLAUDE.md is 21,978
  characters against a 22,000-character context-budget gate – **22 characters of headroom**. Adding
  the note broke `context:audit` and took the whole gate red (`CHECK_EXIT=1` at the first stage), and
  the two rules it would have stated are already in the file further down anyway. The next single
  line anybody adds to CLAUDE.md fails the gate the same way. Compressing it is the owner's call,
  not an agent's – it is his governance document.

## 11.09.2026 – WAVE 3 T3+T5: SOMEONE APPEARS, AND A TEST THE ARCHITECT SPECIFIED COULD NOT FAIL

- **T3 and T5 shipped as ONE commit, deliberately.** The brief orders them as two, but the row cannot
  be honestly constructed without both draws – T3's own text says it carries «`knownWeek`/`wants`
  from T5's draws, computed at this moment». A T3 alone would have written placeholder values into a
  PERSISTED row and left knowingly-wrong behaviour in the tree waiting for the next commit. The
  builder said so and chose the honest shape; recorded here so the commit table's drift is not read
  later as a skipped step.
- ⚠⚠ **THE ZERO-DRAW TEST THE ARCHITECT SPECIFIED CANNOT FAIL, and the builder proved it rather than
  reporting it done.** The brief (and the architect's brief after it) asked for the short-circuit to
  be proven «by stream alignment – two worlds differing only in an ineligible week's state produce
  identical later arrivals». Measured: that property is true BY CONSTRUCTION here, because every key
  carries its own week (`seed:life:arrival:<week>`), so each week derives a fresh stream and a
  discarded draw shifts nothing. Built, armed with exactly the draw-and-discard mutation, and it
  stayed GREEN (ARM 2b, recorded). The honest net is a COUNT of the keys the gate reached, held in an
  array the code under test cannot see, **with a positive control** – an eligible-but-missing week
  that reaches exactly one key – so «no keys» is a property of the gate and not of a broken recorder.
  The alignment comparison is kept under its true name as the guard for a future re-key.
  ⭐ **The general lesson, third instance this wave**: a test whose property holds by construction is
  indistinguishable from a working test until something arms it. «Prove the arm goes red» is not a
  formality – it is the only thing separating the two.
- **The same trap bit a second time in the same step**: the first split-key case («the lag does not
  move when the wants draw is taken first») also survived both draws being folded onto one key.
  Replaced with the property that CAN fail – the conditional p-zero across the wants split (0.63
  apart under the mutation, under 0.06 apart in truth).
- ⭐⭐⭐ **A FROZEN CAREER MOVED, AND THAT IS THE RIGHT ANSWER.** The three careers in
  `coachTravelEdgeFixtures` walk 156 weeks; the age gate opens at 16 and these girls turn 16 at
  ~week 128. `eliteGrinder` is **fiery** (hazard ×1.6) and meets somebody at **week 137**. Per-key
  diff taken FIRST, with the change reverted in place, as that file's protocol demands: 5/0 and 0/1
  byte-identical, 8/0 moves **exactly 1 key of 79 – `loveEpisodes`**, and ⚠⚠ **`rngMain` is
  byte-identical**, which is the load-bearing half: `rollArrival` takes nothing from MAIN. Three live
  constants re-stamped for that one career only. The v74 rung stayed green beside the red freeze –
  a career moved, and only where the wave is allowed to move it.
- **RULING – the lag table is indexed by her BORN REGISTER, not by the drawn `wants`.** The builder
  flagged this as a reading rather than a quote, correctly: who-she-is §4 says «lag, open / lag,
  private» without saying which openness. Confirmed for the register, and the decisive argument is
  the brief's own: the two draws are specified as INDEPENDENT. Indexing the lag on `wants` would make
  it conditional on the neighbouring draw, which is the exact coupling the split-key law exists to
  forbid. A girl's general openness is how fast she tells things; what she wants for THIS
  relationship is a separate read, and T7's flip is where that one is spent.
- **`temperamentOpenness` added** beside `temperamentIntensity` so the axis has one spelling, with
  its literal mapping pinned – without that pin an inversion would move implementation and
  expectation together (ARM 7 proves it red).
- ⚠ **A guard re-aimed and made TIGHTER**: `spirit.test.ts`'s adjacency pin asserted `accrueSpirit`
  was the statement immediately after `accrueCondition`; `rollArrival` now sits between them (the
  order the lift is judged on). It now asserts the gap EXACTLY – `['rollArrival(world)']` and nothing
  else, plus `accrueSpirit` called once – so a third statement sliding in goes red just as a
  reordering does. Re-aimed, not weakened, with its ⚠ note.
- **Eight mutation arms, all run rather than reasoned**, ledger in `tests/wave3-arrival.test.ts`.
  Frozen capture unmoved: 41550 / `e6b0c709`.

## 11.09.2026 – THE PRIVATE LIFE EVENTS: THE ART WAS ALREADY PAINTED, AND SIX RULINGS

While wave 3 builds, the owner asked whether death, weddings and pregnancy are specced – and the
inventory answer found the art shipped ahead of the mechanics: the `adult` portrait set already
holds `bride`, `funeral`, `pregnant-early`, `pregnant-last` and `graduated`, all unwired
(`public/images/fem-euro-brunnet/`). Funeral exists at `adult` ONLY – the asset enforces his
23.08 «начиная со ступени adult» by construction. Rulings and confirmations, logged same-day;
the sketches live in [the-wedding-and-the-children](plans/the-wedding-and-the-children.md).

- ⭐ **The forgotten graduate**: «graduated – вот это хорошо, что ты нашёл, мы забыли эту
  картинку, надо встроить на окончание колледжа где-то, может быть в попапе и даже на главной
  показывать неделю по окончании (если случилось окончание).» ⭐ RE-ROUTED the same day, his
  order: «надо будет в эту же волну добавить, а не отдельно делать» – the task is wave 3's own
  T14 (the spun-off chip dismissed): the painting joins `CollegeDoneDialog` and the home
  portrait for the week after the finish, as a painting-only portrait state on `rehab`'s exact
  precedent (`PortraitEmotion`) – ⚠ guarded by `kidLife`'s own graduated-vs-left distinction
  («she graduated» must never print, or paint, for a girl who left after a year).
- ⭐ **The wedding gate is 23+** («свадьба на 23+ – мне вполне ок») – supersedes 23.08's 22+; the
  art already draws the bride at `adult` only, so the gate is art-enforced. Build plan §6b and
  the wedding sketch both corrected.
- ⭐ **Late pregnancy reuses the scenes** («не страшно в этом случае, можно использовать повторно
  существующее») – no `lateCareer` pregnant art commissioned; the 24–35 research window stays.
- **Bereavement, confirmed as designed on the layer's own axes** – his ask: «кто-то может быстро
  оправиться, а кто-то долго, вот это мы отразили? и шок тоже может быть разным по глубине… и
  показывать своё состояние они могут по-разному». Yes, three axes, all standing law: INTENSITY
  owns depth AND duration (the same pair that prices the break-up −22/−34, on bereavement's own
  longer asymmetric curve with its own `spiritShock` kind); OPENNESS owns expression (private
  grieves quietly – the feed and diary nearly silent, the face and the funeral frame carrying
  it; open speaks); the realised cost rides a benched corridor like the break-up's, under the
  ±1.5 pp fairness law. The psychologist reads the shock kind for free; the off-switch (open
  question 1) still gates the build.
- **The repeat pregnancy** («после беременности может быть и повторная») – already in the sketch
  (§3: same machinery re-entered, lower hazard); extended with the count rule: the hazard reads
  the age window AND how many children exist, so a third stays rare.
- ⭐ **The dynasty hook** («в конце карьеры можно сделать хук на новую карьеру через ребёнка») –
  NEW, recorded as the sketch's §7: the retired star becomes the next PARENT (the player's role
  never changes), a new save with a small inheritance block – seed lineage, wealth band, fame
  from birth through the spotlight layer, the album as an heirloom, the mother as §5c cast.
  Step 9, after step 7; M in v1.
- **Divorce and a second wedding** («а свадьба может быть у нас не одна, кстати? разводы будем
  делать?») – the schema is pre-paid NOW at zero cost: the latch moves onto the episode row
  (`latchedWeek` on `LoveEpisode`, never a global boolean), so a divorce is an ending on a
  latched episode and a remarriage is the same machinery on a later one. The CONTENT stays
  deferred: no divorce in W1–W5, raised after playtests; children stay state through it – no
  custody loop, ever.

## 11.09.2026 – WAVE 3 T4 + T14: THE LIFT MOVES A FROZEN CAREER, AND A PRECEDENT THAT DID NOT TRANSFER

- **T4 – the attachment lift wired, and the import hazard was REAL.** `accrueSpirit`'s return step now
  targets `baseline + attachmentLift` while the slot is full. `lifeBeat.ts` imports six runtime
  values from `spirit.ts`, so reading `activeEpisode` inside `accrueSpirit` would have closed the
  first value cycle `engine/world/*` has ever had. Taken the way the brief prescribed as the fallback:
  `loveEpisodesOf` + `activeEpisode` moved verbatim to a new leaf `engine/world/loveEpisodes.ts`
  whose only imports are `import type`. No importer in the repo moved (the barrel re-exports).
- ⭐⭐⭐ **THE LIFT MOVED A FROZEN CAREER, AND THE STOP CONDITION DID NOT FIRE.** Per-key diff measured
  first, control = the lift term neutralised in place. `middleGrinder` and `selfTravelling`
  byte-identical (they meet nobody in 156 weeks); `eliteGrinder` moves **exactly 1 key of 79 –
  `spirit`**. ⚠⚠ `results`, `events`, `rngMain` and the wallet are byte-identical, which was the
  architect's explicit STOP condition – had they moved, the lift would have changed who won a match.
  They did not, and not by luck: `spiritMatchFactor` is flat 1.0 from the knee (60) up, so a lifted
  75 plays the tennis a baseline 70 plays. Her trail reads `136:70 137:73 138:75 … 156:75` –
  **first step in week 137, the arrival's own week**, so T3's order pin reproduced independently on a
  frozen career rather than only in a poked unit.
- **Two rollback rungs moved that no previous wave had touched** (`PRE_V73`, `PRE_V74`), and the
  distinction is worth keeping: T3 wrote a NEW key, so the peel undid it; T4 changes the VALUE of an
  old one (`spirit` arrived at v72), which every later shape still carries. ⭐ The anchor that still
  covers all three careers is `PRE_V72` – its peel drops `spirit` itself – and it held untouched, so
  the career as it stood before the private life existed is byte-identical.
- ⚠ **ARM 2 measured what the wave-1 pins are FOR**: making the lift ignore `activeEpisode` turns all
  44 from-baseline perturbation pins red. Those pins were never described as the guard against an
  ungated lift; they are, and it is now measured rather than assumed.
- **RULING – two guard-test NAMES put back.** T4 renamed the v73/v74 rollback cases to «…on every
  career the private life never reached». Reverted: all three careers are still asserted, including
  `eliteGrinder` at her re-stamped value, so a name excluding her would let a reader think she is
  skipped and not notice if her line were ever dropped. The name states the mechanical claim, which
  holds on all three; WHY lives in the comment, which is that file's convention. The builder flagged
  it for the architect rather than deciding alone – correct.
- **T14 – the graduation painting, and the prescribed precedent DID NOT TRANSFER.** The brief (and the
  architect's brief after it) said to mirror `rehab` exactly: a `PortraitEmotion` member, painting-only.
  Measured and refused, on two grounds, both verified at the gate. (1) The bands are
  `teen 17-22 · adult 23-30` and a career graduates at ~22 – so she is in `teen`, while the only asset
  on disk is `adult-graduated.webp`. Through `portraitUrl(stage, emotion)` the app would have built
  `teen-graduated.webp` and **404'd**; the picture would never have appeared. (2) `PortraitEmotion` is
  the key type of `KidScreen.MOOD_LABEL` and `WeekRecapCard.MOOD_WORD`, both
  `Record<PortraitEmotion, string>` – so a new member forces **a new player-facing word**, which
  invariant 4 forbids an agent to invent. It took the road `art/preload.ts` already names for art that
  is not band-scoped (`onboardingHeroUrl` / `travelHomeUrl`): one picture, one builder. Painting-only
  is kept where it is real – no crop, no avatar chip, cutter skip, `emotion` untouched.
  ⭐ **The general lesson**: «follow the precedent» is an instruction about SHAPE, not a licence to
  skip measuring whether the precedent's preconditions hold.
- **The honesty split is pinned both ways**: a girl who LEFT college after one year gets no graduation
  portrait on either surface, and the graduate's own portrait is asserted to render in the same case
  – the positive control that stops the negative from being vacuous.
- ⚠ **An arm that stayed GREEN was reported as a finding, not a pass** (T14 ARM 10): both surfaces
  assert «the style carries what `facePoint` answers», so deleting the face rect moves table and
  expectation together. The arm that does catch that class is named beside it. This is the behaviour
  the wave has been asking for, offered unprompted.
- ❓ **OPEN, for the owner**: T14's window. «Exactly ONE week after the finish week» is shipped as the
  FINISH WEEK ITSELF – the week the player lands on Home as the card hands over, expiring next tick.
  The alternative reading is `doneWeek + 1`. The length is already data, so either is one line.

## 11.09.2026 – WAVE 3 T6 + T6b: DELIVERY, AND A BENCH THAT EXITED 0 WHILE MEASURING NOTHING

- **T6 – delivery on `knownWeek`.** The beat fires at EVERY band; the bond band picks the REGISTER.
  `close` -> her own line in her four voices, `steady` -> a mention, `strained`/`cold` -> a dry card
  and a flat feed row. A kept `addEvent` row (`type: 'life'`, no `amountCents`) plus a `'met'` row
  through wave 2's existing queue machinery, which was reused and not duplicated.
  ⚠ Once-ness is the RECORD, not a flag: the `'met'` row's `detail` is the episode id and is its own
  receipt. Frozen-career diff: `eliteGrinder` moves `events`, `lifeLog`, `nextEventId` – and
  `results`, `rngMain`, `fundsCents` are byte-identical, so delivery changed neither the tennis nor
  the money. ⚠ The re-stamp was **25 constants**, every `PRE_V*` rung from V74 down to V50: T3 added a
  key (the peel undid it), T4 moved a v72 key (PRE_V72's peel caught it), but T6 moves
  `events`/`nextEventId`, which predate every peel this file has – no rung is low enough.
- ⚠⚠⚠ **T6b – THE BLOCKING REPAIR, AND THE MOST IMPORTANT THING THE WAVE HAS FOUND.** Until T6 there
  was exactly ONE `LifeBeatKind`, so `answerLifeBeat(world, 'listen')` was a complete answer to any
  pending beat, and ~50 harnesses wrote that line out by hand. `'met'` is raised on any week from her
  sixteenth on, and the engine rightly refuses an option the pending row never offered – so every one
  of those sites throws the first time a career meets somebody, and a walker that handles no beat at
  all simply STALLS (`advanceWeeks` will not tick while a row is unanswered).
  **48 sites across 40 tools repaired**, one home: `tools/_lifeBeats.ts` (the `tools/_seeds.ts`
  convention), with `tests/helpers/career.ts` re-exporting it – no second copy. Direction verified
  before deciding: `tests/` already imports `tools/` in 25 files; `tools/` imports `tests/` in none.
- ⚠⚠ **`npm run check` IS GREEN ON THIS BREAKAGE AND ALWAYS WOULD HAVE BEEN.** Every one of those
  files typechecks. The gate cannot see it. It was found only because T6's builder repaired the
  `tests/` side and then went looking for the same shape elsewhere instead of stopping at its own
  scope. ⭐ **The general lesson**: a green gate is evidence about what the gate RUNS. 41 of 219 tools
  are exercised by no suite at all, and «it compiles» is the only claim that covers them.
- ⭐⭐⭐ **AND ONE INSTRUMENT WAS LYING WITH EXIT 0.** `bench:spirit` – the very tool T12 must extend
  to price the push-through – ran, printed a full census table, and exited **0** while answering
  nothing: 842 beat rows raised across the two arms, **0 back / 0 press / 0 listen, both fork columns
  empty, bond@fork blank**, no error anywhere. Its `try/catch` swallowed the throw and left the row
  pending. ⚠ Had T12 been run before this repair it would have measured a stall and reported a
  price. The failure mode to remember is not «the bench crashed» – it is «the bench succeeded and the
  columns were empty».
- **The breakage was wider than the architect named**: besides `e2e-fixtures` and `spirit-bench`,
  five more benches died the same way on the control tree – `bench:floor`, `bench:deadweek`,
  `bench:outgrown`, `bench:money`, `bench:skill`. All exit 0 after the repair.
- **No measurement moved, proven rather than asserted**: `bench:endings` (the one repaired bench that
  still RAN before the commit) is byte-identical across the change, md5 `bff91c7592c98c0d5c87eb2824a0415d`
  on a control worktree and on the fixed tree – so `drainLifeBeats` is exactly the inlined loop.
  ⚠ `bench:spirit --fork` DID move, 4 of 16 careers reaching a fork answer -> 16 of 16, and that is the
  repair rather than a retune: **the pre-fix number was the stall, not a baseline.**
- ⚠ **`spirit-bench`'s two measuring arms were left alone, deliberately.** They answer `'back'` on care
  and `'press'` on grind because those arms are PRICING the bond; a mechanical sweep to the neutral
  option would have destroyed the instrument. A neutral drain was added IN FRONT of them so a row the
  bench never meant to price cannot sit ahead of hers.
- **A latent generator kill closed by the architect**: `tools/e2e-fixtures.ts`'s `unheard` look-ahead
  presses `'back'` on the pending row, assuming it is the fork's opinion. A `'met'` row raised in the
  same week the fork opens would throw and kill the whole generator rather than reject one seed –
  reachable only since wave 3's hazard. Closed with a rejection clause; verified a no-op on the
  current seeds (fixtures byte-identical, generator exit 0). The builder flagged it and left it,
  correctly, because it edits a measuring site.
- ❓ **OPEN, for the owner**: T6's intrusive option label reads «Say we want to meet them, now» –
  «them», not «him», because `LoveEpisode` persists no gender by design (T1) and a pinned test now
  forbids gendered pronouns in the `'met'` labels. His to overrule at the вычитка.

## 11.09.2026 – WAVE 3 T7 + T9: THE FLIP AS AN OVERLAY, AND A BUILDER WHO CAUGHT ITS OWN DEAD NET

- **T7 – the wants flip, built as an OVERLAY of two rows rather than a second table of four.** A girl
  who asked that it be kept quiet reads **silent +2, warm −1**; `wary` and `intrusive` are untouched.
  ⭐ The overlay shape is the point: `wary`'s zero is LITERALLY the same zero in both readings, which
  is what makes the bond-neutral guarantee a property rather than a coincidence.
  `lifeBeatOptionsFor(kind, wants)` is the single road to a priced answer set – the prompt renders
  through it and `answerLifeBeat` charges through it – so the two readings cannot disagree.
- ⚠⚠ **THE HAZARD THE ARCHITECT NAMED WAS REAL, AND IS NOW PINNED.** T6b's `drainLifeBeats` picks the
  option priced ZERO and throws if a kind has none; had the flip left `'met'` with no neutral answer
  under `'private'`, all 40 repaired tools, `e2e:fixtures` and the whole e2e suite would have broken
  **while `npm run check` stayed green**. ARM 4 (`MET_BOND_PRIVATE` gains `wary: 1`) turns 9 cases red
  including the drain itself – `Error: met has no bond-neutral answer`. A pin now asserts every
  `LifeBeatKind` keeps a bond-neutral answer under every `wants`.
- **And the drain now asks the ENGINE for this row's prices**, not the record: after the flip,
  `LIFE_BEAT_OPTIONS` is only the `'open'` column of what an answer costs. Reading it directly would
  have been asking one question and paying for another. Today the two agree and nothing any bench
  measures moves (proven: e2e fixtures byte-identical, frozen diff 0 keys of 80 on all three
  careers) – but agreement would have been a coincidence the file depended on rather than a property
  it checked.
- ⭐⭐⭐ **ARM 7 – THE BUILDER CAUGHT ITS OWN NET UNABLE TO FAIL, using the warning it was given.** The
  arm «`answerLifeBeat` also nudges spirit» came back **0 RED**: the net compared the two ANSWER ARMS
  to each other, and a mutation moving both arms identically is invisible to that – the architect's
  own «both sides moved together» trap, reproduced inside the net written against it. Rewritten to
  compare the world BEFORE the answer against AFTER; re-run, 1 RED. The arm-against-arm equality is
  kept as the smaller control. **Sixth member of this family in one wave, and the first self-caught.**
- **T9 – the glyph column, mechanism only, map deliberately EMPTY** (who-she-is §5a: the glyphs are the
  owner's picks). The totality gate is compile-shaped: while `PICKS` is empty it asserts nothing; the
  moment one glyph lands it demands every life row kind, so a half-done fill fails the BUILD with the
  missing kind named. Drilled both ways (filled → reaches the cell; emptied → genuinely inert).
- **T9 also fixed a shipped defect with a type lie behind it.** An unmapped event kind rendered a
  stray LEADING SPACE, because `EVENT_EMOJI` was typed `Record<string, string>` – claiming every kind
  has a glyph. The type now admits `undefined` and the space travels with the glyph.
  ⚠ `wrapper.text()` TRIMS, so a trimmed read would have passed on the broken build; every assertion
  reads raw `textContent`. One more entry in this wave's vacuity catalogue.
- **A name collision caught mid-build**: `shared/protocol/narrative.ts` already exports
  `LifeBeatOption` – the WIRE shape, `{id, label}`, no price. The engine's priced shape is now
  `LifeBeatAnswer`, and the split is the fence that stops a price reaching a button.
- ❓ **OPEN, for the owner (T9)**: one glyph marks EVERY life row today. `WorldEvent` carries no
  life-kind discriminator, so wave 4's endings and §5a's wedding would wear the same mark as «met
  someone». Per-kind glyphs need either new `WorldEventType` members or a field on the row – a design
  call, flagged rather than pre-built. Proposed candidate for the one glyph: 🤍.

## 11.09.2026 – WAVE 3 T8 → T8b → T15: A DRIFT, A DEFERRAL, AND A CROSS-CHECK THAT FAILED USEFULLY

- **The drift.** The wave-3 brief sent tier 1 through tier 2's HARD pause; who-she-is §5b's ruled
  table says «soft – answerable, never lost». The builder built what the brief said, **flagged the
  contradiction rather than choosing silently, and MEASURED the cost**: bond starts at 70 (`steady`),
  so small talk fired from week 0 on every career and broke 136 walked fixtures – in play, ~2–4
  week-stopping modals a season for a zero-bond event. ⭐ The blast radius WAS the design signal: a
  frequent zero-stakes event that stops the week is exactly the «spam» the tiering exists to prevent.
- **The owner ruled twice, same day**: first вариант 3 – raise off, engine kept – then «расписать
  вариант 2 подробнее сейчас в спеке и тоже всё-таки в эту волну загнать», which became §5b's SOFT BLOCK
  CONCRETIZED amendment and the brief's T15. **Second ruling: NO AGE GATE** – she talks at any age;
  tier 1 is texture, not part of the romance layer.
- ⭐⭐ **THE DEFERRAL WAS PROVEN COMPLETE BY IDENTITY, not by assertion.** T8's raise moved 12 frozen
  constants; with the raise removed every one had to return to its pre-T8 value **byte for byte**,
  confirmed by RUNNING the helpers rather than reverting a diff. Result: 0 differing hex constants,
  and the regenerated e2e fixtures byte-identical to before tier 1 existed. That identity is what made
  T15 safe – it re-enabled a raise against a clean baseline rather than on a half-reverted one.
- **The dormancy pattern earned its keep a second time.** T8b left tier 1 «declared and never raised»
  with a mutation-verified guard – the shape wave 1 used for `attachmentLift`, which wave 3's T4 then
  turned red exactly as designed. T15 turned T8b's guard red in the same way and **re-aimed it to a
  claim that is still checkable**: «tier 1 is raised through the SOFT path and through no other» –
  a deleted raise AND a second raise site both go red.
- ⭐⭐⭐ **THE ARCHITECT'S CROSS-CHECK FAILED, AND THE BUILDER PROVED WHY RATHER THAN RE-STAMPING.**
  The architect predicted the soft path would raise the SAME rows as T8's hard path and handed over
  T8's recorded `lifeLog` hashes to check against. They did not match. The builder RECONSTRUCTED the
  cause: T8's hard pause left each career with exactly ONE small-talk row for ever, because its gate
  refused every later raise while any row stayed pending and the bench never drains – and hashing a
  one-row log reproduced all three of T8's recorded values character for character. The soft path
  expires the window and she returns (11 / 6 / 10 rows). ⚠ **The first hit is the same week in both
  paths (1, 5, 20)**, so the dice are identical and only the window differs. The premise was wrong;
  the wave is right; both are now measured.
- **The eighth dead test of the wave, caught by ARM 10.** Two walked-career cases asserted the
  refusal AFTER `drainLifeBeats` – which answers the row and clears it – so they were asserting
  against an empty queue. They assert before the drain now, and on the kind.
- **T15's shape**: `LIFE_BEAT_BLOCKING` total by kind (a future kind MUST choose); `pendingLifeBeat`
  narrowed to blocking rows; `liveSoftBeat` with a 3-week window DERIVED from `week − row.week`;
  the Home card is only the INVITATION and opens the SAME `LifeBeatDialog` through one optional prop
  – **no new dialog component anywhere**. ⚠ **No schema move**: nothing new is persisted, so v74 stands.
- **Two things T15 ruled that neither spec nor brief covered**: (1) `answerLifeBeat` takes the
  BLOCKING row first and the live soft row only when nothing is blocking – a naive scan would have
  recorded a `'met'` answer against a three-week-dead conversation and left the week stopped (ARM 13
  pins it); (2) no dismiss control was invented for the soft dialog – all three replies are free and
  one is «tell her it can keep», so backing out would be a new control and new copy, the owner's.
- ⚠ **OWED, carried to T13**: the Playwright e2e for the soft card. Measured reason – no committed
  fixture parks a career on a LIVE soft row (all seven carry only expired ones), so the case needs a
  new recipe and a new `.tsave`, which is a change to the shared fixture set. The claim IS covered at
  the engine and mounted levels; the owner's 29.08 rule («one e2e case per shipped mechanic») is not
  yet satisfied, and this is the record that it is owed rather than forgotten.
- ⚠ Every e2e fixture now carries 3–11 **expired unanswered** small-talk rows – the ruled record that
  she came by and it went unasked. Worth knowing before anyone reads a fixture's `lifeLog`.

## 11.09.2026 – WAVE 3 T11 + T12: THE CENSUS HOLDS, AND THE PUSH-THROUGH PRICE IS 92% ERASED

- **T11 – the arrival census, 800 careers. TEN of eleven bars HIT.** Count medians separate exactly as
  §4 predicts (fiery 5.0 · sunny 3.0 · deep 2.0 · quiet 2.0); first-arrival medians hit both bars
  (fiery 16.78 ≤ 17, quiet 18.03 ≥ 17.5); private late-share 90.2% against ≥ 60%.
  **Input-independence asserted, not eyeballed: 53 arrival weeks over 16 pairs, ZERO mismatches** –
  and the arm carries its own positive control, because two arms that are secretly one career pass
  that equality trivially: final bond differs in 16/16 pairs.
- **THE ONE MISS IS ATTRIBUTABLE, WHICH IS THE POINT OF MEASURING**: open late-share ≤ 25%, measured
  **44.0%**. The open register is **already 57.4% late BEFORE the shave touches it** (§4's own «open –
  0 with p 0.45» = 55% nominal), i.e. 2.3× the bar with no shave at all; `close` (⌊/3⌋) would give
  ≈33%. So ≤ 25% needs p(raw = 0) ≈ 0.75 against §4's 0.45 – **it is the LAG TABLE, not the
  architect's shave concretisation.** No constant was touched. The owner's to move or to accept.
- ⭐⭐ **AND A SECOND FINDING NOBODY ASKED FOR: 100% of 2,405 arrivals landed at bond band `steady`.**
  Three of `bondShave`'s four rows are unexercised design. The tool's grinder arm shows the other end
  is not a middle either – bond COLLAPSES over ten years (66.7% `cold`, none `close`). Read beside
  T12 below, this is one story: **the standing does not travel far from 70.**
- **The bench caught two defects in ITSELF before reporting either.** (1) It used `14 + week/52` –
  which is `ageAtWeek`, the COACH MARKET's restocking clock, and `world/age.ts` says so explicitly.
  Every first-arrival age was half a year too old and **both** bar-2 verdicts were wrong (fiery read
  MISS at 17.14; it is 16.78, a HIT). It now asks `kidAgeExact`, the same function `arrivalEligible`
  gates on. (2) A receipt threw on «1081 raised, 1080 answered» – a career-ending injury latching on
  the very tick that delivered her news, leaving a row `answerLifeBeat` refuses forever. Checked row
  by row against its own story now, never counted off as slack.
- **How an empty column was made impossible to mistake for a measurement** (the direct answer to
  `bench:spirit` exiting 0 on a swallowed throw): **no `try`/`catch` anywhere in the file**; every
  number through `sample()`/`share()`, which throw on a short list and guard the denominator so
  `0/0` cannot render as `NaN%`; the instrument asserts its own actuation PER TEMPERAMENT, never
  pooled (a pooled total passes with one column dead); a legitimately empty cell prints `–`, never
  `0.0%`; and **two exit codes with different meanings** – a missed corridor exits 0 (a finding), an
  unmeasured column exits non-zero (a broken instrument).
- ⚠ **The latch proxy carries NO verdict this wave and is marked unsigned**: shipped it is 100% by
  construction (nothing ends an attachment), poked it is a readback of the tool's own duration table.
  Neither is a property of the sim. Printed so the column exists for step 6 to fill.
- **T12 – wave 1's measurement debt paid, and the answer is that the price is largely not paid.**
  Full numbers in who-she-is §4a's second wave-3 entry. The headline: the deltas land **to the point**
  (zero mismatches at every `decideKnock`), and the flat **0.5/week** regression then pays them back
  between knocks – **92% of the delta table's separation never reaches a reading week**, plateauing
  at ~3.5 against a predicted 44.15. ⚠ Same arithmetic ceiling as wave 2's bar 3, now measured on a
  pair that moves exactly one decision.
- ⚠⚠ **AND THE PARENT DOES NOT ANSWER MOST KNOCKS AT THE DEFAULT COACH.** `coachManagesLoad` is true
  at every rung but `self`: 280 knocks arrived, **the coach answered 232**, the parent was asked ~1.5
  times per career against 9.0 self-coached. The push-through price the owner asked about is mostly
  **not his to pay** in normal play. What pushing actually costs is availability – −4.10 matches
  played per pair, +108 injury onsets, +380 injured weeks.
- ⚠ **A wrapper notification claimed «exit code 0» while the log said `BENCH_EXIT=1`** – the seventh
  time this session. Every verdict in this wave was read from a file the command appended itself.

## 11.09.2026 – THE PRIVATE LIFE, THE GATE DAY: SIX RULINGS AND A DELEGATED ВЫЧИТКА

The wave-3 final gate passed (verdict in the session; zero code findings), and the owner ruled
the six waiting items in one message:

- ⭐ **The вычитка itself is DELEGATED**: «посмотри сам пожалуйста, уже у нас вроде весь подход
  есть, можно по аналогии проверить» – the architect reads the 228 lines against the
  established laws and edits under that delegation; the owner's final read stays the playtest
  (his standing 10.09 rule). Invariant 4's chain of custody: owner → architect, recorded here.
- **§16, «We listened, and left it there»**: «да как будто бы и не страшно, но можешь
  предложить» – two candidates go to him; the line stays until he picks.
- ⭐ **T14's window: the finish week stands** («ок») – the card meets the moment; `doneWeek + 1`
  would show it a week late.
- ⭐ **The glyph is 🤍** («ок») – the v1 single mark for every life row; per-kind marks stay
  deferred until a discriminator exists (T9's flagged design call).
- ⭐ **Bar 5 moves the TABLE, not the bar** («двигать таблицу – ок»): the open feed-lag becomes
  **0 with p 0.70, else uniform 1..4** (was 0.45 / 1..5) – «open» now means the parent usually
  hears at once; private is untouched. All three doc homes edited (who-she-is §4 wins on
  drift); the census re-runs with the fold and §4a gains the re-measured bar.
- ⭐⭐ **The push-through escalation: «давай попробуем»** – wave 3 gains T16: at every coach rung
  with `coachManagesLoad`, ORDINARY knocks stay the coach's, but two classes ESCALATE to the
  parent's own knock dialog – (a) a repeated part (the −5 row's own trigger), (b) any knock in
  a week carrying a `'warn'` medical clearance. The coach calls home; the bond lever lives
  without touching the ruled 0.5/week memory. The T12 pair re-runs after: parent-asked rate is
  the predicted-vs-measured headline (~1.5 → 4–6 per career expected), corridors printed, no
  other constant moved. The regression-arithmetic question (92% erased) is deliberately NOT
  ruled here – it travels with планка-3 to its own session.

## 11.09.2026 – THE PRIVATE LIFE: THE STOP-WANT WAS A QUARTER, NOT A TAIL (T17 RULED IN)

The owner's own playtest measured what the bench had not yet: his world #5, healthy, close
home, said «stop» at the fork – «Для меня, как игрока, да и виртуального родителя тоже, это
был форменный шок… С одной стороны круто – потому что никто не ожидал. С другой очень обидно
как игроку». The formula agrees it was no fluke: every fork-want weight sits in [1.0, 1.6], so
P(stop) floors at ~19–25% at ANY state – the magnitude was flagged «ours until it is measured»,
and he measured it. His age point sharpened it: «Эшли Барти ушла первой ракеткой мира в 25 –
это окей, моей 18, я ещё игры не видел, ещё магазин не скуплен» – an unsupported quit at the
fork must be an eighteen-year-old's tail, not a coin.

- ⭐ **Ruled into wave 3 as T17** («если это мини-волна, давай её сюда же сделаем»): layer 1 –
  `stop` becomes a SUPPORTED tail (floor ε ≈ 0.12 → ~3–4% unsupported; worn and strained-mirror
  gains make a genuinely worn girl in a strained home lean it for real), college/tour weights
  and the three-inputs temperament fence untouched; the DRIVER (worn / strained / own) is
  derived once and spent on WORDING only – her stop line reads as tiredness, distance, or the
  Barty register («I have done what I came for»), so even the shock reads backwards. Layer 2 –
  his «обсуждать с тренером»: a `'fork-counsel'` beat (coach's read, driver-keyed, bond-0
  acknowledgments) blocks the fork answer until heard. ⚠ The psychologist's counsel seat is
  built-for but EMPTY – he is wave 5's; layer 3 (the pressed-through stop remembered and
  re-read later) travels to wave 5 with him.
- **The Barty tail stays a feature**: nothing can zero `stop` – the design keeps «никто не
  ожидал» possible, priced for her age and always with roots the player can re-read.

## 12.09.2026 – THE PRIVATE LIFE: T16 OVERCORRECTED, AND THE NINE-POINT FOLD (T16b)

The builder shipped T16/T17 and measured its own medicine: the unconditional escalation classes
flattened the coach ladder to 1.08× (Elite self-decide 95% → 31%) – the attention-buying
product died for the lever's sake. The owner: «мне это не очень нравится», then «давай по всем
пунктам микро спеку… чтобы он всё починил». The nine answers, logged:

- ⭐⭐ **T16b ruled – the widener model replaces the override.** `'warn'` becomes a second
  doubt-widener beside `REPEAT_DOUBT` (draft ≈2.5–3); the unconditional classes revert; bars:
  ladder spread ≥ 1.6×, middle-rung parent-asked 3–5/career, Elite self-decide ≥ 85%. Invariant
  5 working as designed: «давай попробуем» → measured → corrected by the ladder's own number.
  The coach-load pins re-aim BACK with the three-turn story preserved (23.08 rejection → 11.09
  override → 12.09 widener).
- **The warn feed line is the architect's**: «The coach is not calling the {part} alone – not
  on a week like this.» replaces the reuse (his «мне вроде как ок» to the reuse stood; the line
  closes it cleaner at zero cost).
- **Own-stop contractions: LEAVE** – the four shipped wave-2 keepers stay byte-identical; the
  Barty-register formality is load-bearing, and the pool is never seen whole.
- **Worn-at-the-fork is reachable in play** (injury before the fork, pushed-knock runs, exam
  grind, vacation-less seasons – NOT weekly tournaments: results are form's parked channel and
  deliberately absent from the perturbation table); the bench gains a POKED worn arm so the
  copy renders in a walked context at least once.
- **The frozen-fixture stall explained and repaired**: harnesses that answer nothing latched on
  the first escalated knock (econ-bench 2 → 47 stuck weeks – a property of the stand, not the
  game); a shared knock drain (answer `rest`) lands for every harness not measuring her, under
  T6b's law that a drain never overwrites a measuring arm.
- ⭐ **The bond magnet is now measured THREE ways** (wave-2 bar 3 · T12's 92% erasure · 100% of
  2,405 arrivals at `steady`, close never reached): the 0.5/week regression to 70 is a magnet
  rare pluses cannot escape upward. NOT retuned here – the bond-memory model gets its own
  session with планка-3. His paired observation answered: mood variation in play waits on wave
  4's shocks (step-1 spirit hovers by design); temperament itself never changes BY LAW (§3
  fence) – its EXPRESSION (walls/leanings, his «может и назад откатиться») is wave 5's schema.
- **The glyph discriminator rides v75**: an optional `lifeKind` on the event row lands with
  wave 4's own bump (its endings need it first); 🤍 stays the single v1 mark; he sees it live
  in the post-merge playtest build.
- **ending.tsave's staleness debt** gains a re-gate check: every fixture newer than the head
  that shaped it.
- **CLAUDE.md compression ruled its own post-merge PR** («кажется надо оптимизировать») – the
  Gotcha case-histories compress to law + decisions links; 22 characters of headroom is one
  agent-line from a red gate.

## 12.09.2026 – WAVE 3, THE NINE-POINT FOLD: THE LADDER'S OWN NUMBER CORRECTED THE CURE

- ⭐⭐⭐ **T16 WAS OVERTURNED BY ITS OWN MEASUREMENT, AND THAT IS THE ENTRY.** It hit the rate it was
  built for (1.88 → 6.50 parent-asked knocks a career) and reported, unprompted, that its two
  UNCONDITIONAL classes were tier-independent and had flattened the coach ladder from a 2×
  budget-to-elite span to **1.08×**, with the Elite coach falling from deciding 95% of knocks alone to
  31%. The owner: «мне это не очень нравится». **A builder that had reported only its bar would
  have shipped the death of the attention-buying product as a success.**
- **T16b replaces it**: `'warn'` becomes a second doubt-widener beside `REPEAT_DOUBT` rather than an
  unconditional override. All three ruled bars HIT – ladder spread **6.3×** (≥ 1.6), middle-rung asked
  **3.50 / 4.00** (3–5), Elite self-decide **91.9%** (≥ 85). Full numbers in who-she-is §4a's third
  wave-3 entry, which REPLACES T16's per the owner's ruling.
- ⚠ **The one authorised tuning of the wave, and it is on the record.** `WARN_DOUBT = 3` alone missed
  – the warning band is condition [15, 25), so a warn week is rare AND arrives carrying ~30 strain
  points of gap a confident coach's zone never reaches. `ESCALATE_CAUTION` 3.5 → 4.5 was the single
  permitted step; **5.0 was declined as more movement than the corridor needed.** Nothing else moved.
- ⚠⚠ **THE T6b LAW BROKE ONCE, UNDER TEST, AND THE GATE CAUGHT IT.** The shared knock drain was put
  inside `econ-bench`'s `stepCareerWeek` and silently reached `e2e-fixtures` and `life-arrival`;
  `npm run e2e:fixtures` went red («junior: no seed in 200 reached the state»). Fixed with an explicit
  opt-out, `junior.tsave` regenerated **byte-identical** proving the walk restored, and the incident
  written into `tools/_knocks.ts` as the finding rather than a silent repair. ⭐ The law it proves:
  **a drain must never overwrite a measuring arm**, and a helper is how it reaches one by accident.
- **The drain beat its prediction**: jammed weeks 47 → 0, 39 → 0, 106 → 0, and arrivals ROSE – the
  frozen fixtures now walk MORE game than before T16. The architect predicted «~2»; the answer is 0,
  because a drain answering in the same tick leaves no week holding one.
- **Point 2 – the warn line ships**: «The coach is not calling the {part} alone – not on a week like
  this.» T16's reuse of «in two minds» is gone; it claimed a mental state a risk week cannot back.
- **Point 3 – the four shipped wave-2 `own` stop lines STAY UNCONTRACTED, and are keepers byte for
  byte** (the owner, 12.09: «согласен, оставить»). The Barty-register formality is load-bearing in a
  career-defining sentence, and the player ever sees only one line of that pool. T17's 8 NEW stop
  lines follow §Contractions; the two conventions coexist on purpose. **One ledger line, zero code.**
- **Point 4 – the worn column now renders in a walked context**, via a bench-only poked arm; the
  walked reading (`worn 0`) is untouched and still the finding. Recorded on §4a's fourth entry.
- **Points 6, 7 and 9 are NOT this wave's, by ruling**: the bond-memory magnet travels to the
  планка-3 session (now measured three independent ways – wave 2's bar 3, the push-through's 92%
  erasure, and 100% of arrivals landing at `steady`); the glyph discriminator rides wave 4's v75 bump
  as an optional `lifeKind` on the event row; the `CLAUDE.md` compression is its own post-merge PR.
- ⚠ **Point 8 stands as a re-gate check**: every `.tsave` and golden must be newer than the head that
  shaped it – the `ending.tsave` staleness debt's own guard.

## 12.09.2026 – ROUND 41 #24: THE ACADEMY'S COURTS, CLUBHOUSE AND STAFF ARE BUILT TO ORDER

- **HIS ASK, and it is the whole item:** «может быть для Академии корты, клубный дом и стафф тоже
  должны сколько-то строиться по времени, а не сразу быть готовы?» The round answered with a
  proposal and a caveat – courts ~6 weeks, clubhouse ~12, staff hire 2–4, but pending construction
  looked like a save-schema move and v75 is wave 4's. **HIS RULING:** «сроки ок, в этот же раунд
  заводи пожалуйста». So: **in this round, and the timings are his.**
- **The numbers that shipped: courts 6, clubhouse 12, staff 3.** The hire's band was «2–4» and one
  number came out of the middle of it, because a range is not a field.
- ⚠⚠ **THE LAND DOES NOT BUILD, and that is his own sentence read literally.** He named three
  things; the deeds are not among them. A field is bought rather than built, so `academy-land` still
  arrives with the money.
- ⭐⭐⭐ **THE CAVEAT WAS WRONG AND THE RECON SAID SO BEFORE A LINE WAS WRITTEN: no schema move was
  needed.** The commissioning road has been shipped machinery since round 29 #5 – `buildWeeks` on the
  catalogue row, `readyWeek` on the owned row, `deliverAssets` as a tick phase, «Ordered:» / «On
  order» on the card – and it was built for the boats and the planes. The academy rows simply joined
  it. **`SAVE_SCHEMA_VERSION` stays 74**, no migration, no fixture, and a save written before the
  item finds its academy standing (an absent `readyWeek` already means «delivered»).
- **Every reader of academy ownership was ALREADY gated on delivery** – the income, the epilogue's
  stage count, the sale, the upkeep meter – and the WORTH falls out of two clamps that were already
  there: a stage under construction is worth exactly what was paid for it. A building site earns
  nothing, cannot be sold, and does not wear out. **No new player-facing string:** «Ordered:» and
  «is on order – due W…» are round 29's own sentences, and this item only changed which rungs reach
  them.
- **What the delay costs, measured rather than argued** (`tests/round41-academy-build.test.ts` §3, a
  career at reputation 1.0 ordering all four stages at once): the academy is $7,250 a week when
  whole; it banks **$47,150** across the twelve-week build against **$87,000** had it all arrived at
  once, so the wait defers **$39,850, once** – 0.33% of the $12M the shelf charges. **No balance
  corridor moved**: not one price, rate, income figure or band changed, which is why the item owes a
  measured note rather than a bench arm.
- ⚠ **One genuinely new fact, and it moved six expectations in `round38-academy-worth.test.ts`:** the
  stages now hold three different clocks inside one academy, because a commissioned row's value clock
  starts at DELIVERY. The land's figures are byte-identical across the change, which is what makes
  the pair its own control. Full record: `docs/specs/academy-worth-2026-09.md` §6.

## 12.09.2026 – ROUND 41, ASK A1: THE SPONSOR LETTERS OPEN AT SIXTEEN, AND THE PRIZE MONEY IS HERS FROM HER FIRST W-SERIES START

- **HIS QUESTION (#15):** «А рекламных контрактов правда не предлагают до 18 лет или это наше
  ноу-хау? кажется молодые тоже в рекламах снимаются.» **AND (#27):** «может быть начать отчисления
  не в 18, а в 16 лет уже или вообще с момента, когда она в первый раз на w серию приходит? это же
  всё таки ее призовые.» **HIS RULING, option A1, the same day:** «реклама открывается с 16
  (юниорские суммы, реже), а призовые падают на её счёт с первого старта W-серии независимо от
  возраста – **согласен**».
- ⭐⭐⭐ **THE 18 WAS OUR READING AND NOT HIS RULING, AND THE SHIPPED COMMENT IS THE EXHIBIT.**
  `ECONOMY.advertising.fromAgeYears` said it came from «какие у нас могут быть механики этих
  контрактов дополнительные от 18+ лет начиная и дальше» – a question about what EXTRA mechanics
  exist above eighteen, read as an eligibility gate. Its three supporting facts (the prize ramp
  started at 18, school ends by 18.92, the junior rungs shut) are all true and none of them is about
  advertising. The paragraph is kept verbatim under the correction, because the mistake is the
  useful part.
- **THE ADVERTISING HALF.** The gate is 16. Between 16 and 18 a `junior` band governs: **`drinks` and
  `clothing` only** (the shelf's own cheapest rungs – clothing already needs a live kit deal to be
  written at all), **half** the adult cheque, **half** the arrival chance, **one year** and never
  more. A multi-year deal signed for a minor was the thing his own round-34 complaint was about at
  the foot of the adult ladder, and it is worse at sixteen. From her eighteenth birthday the shelf is
  the shipped one, byte for byte.
- **THE PRIZE HALF, AND ITS FINDING.** `kidPrizeShareBps` answers a flat 10% below eighteen instead
  of zero; the ladder from eighteen is untouched to the point, the curve is continuous across her
  birthday and the cap still lands at 26. ⚠⚠ **«С первого старта W-серии» needed no gate, and that
  is a fact about the catalogue rather than a shortcut**: prize money exists on the professional
  track ONLY (no domestic or ITF-junior rung carries a prize table – junior tennis pays nothing,
  ever) and the split sits inside `if (prize > 0)`, so «every prize cheque at any age» and «from her
  first W-series start» are the same set of cheques.
- ⚠⚠ **`wtaEverCounted` WOULD HAVE BEEN THE WRONG FACT, and it was the obvious candidate.** It means
  «a W result has ever SCORED» – it reads `bestFinishByTier` against the tier's POINTS table – and a
  W15 first-round exit pays **$130 and zero points**. A trigger built on it would have refused her a
  share of the first cheque she ever earned, which is the opposite of «в первый раз на w серию
  приходит». Pinned in `tests/round41-kid-share-first-w.test.ts` §1.
- ⚠ **The merch brand moves with the prize ramp, by round 35 #9's own rule** («доход от ее бренда
  давай тоже как проценты с призовых будем делить»): a sixteen-year-old whose family owns her brand
  now keeps a tenth of its week too. It can only ever ADD to her account, and the alternative – a
  second ramp for the brand – is the drift that ruling exists to prevent.
- ⚠ **Her page now follows the ACCOUNT rather than the birthday.** `ownAccountNote` spoke from her
  eighteenth on a rate that was zero below it; the rate is never zero now, so left alone it would
  have explained the terms of an empty account to a ten-year-old. It speaks from eighteen exactly as
  before, and earlier only once money has actually reached her.
- **NO SCHEMA MOVE ON EITHER HALF** (`SAVE_SCHEMA_VERSION` stays 74), **no new player-facing string**,
  and **zero new RNG draws**: «реже» is the same purpose-scoped sub-stream read at a lower bar, and
  the junior one-year ceiling is applied AFTER the letter rng spends its uniform, so no stream shifts
  by one draw at any age. `tests/condition.test.ts` green and unmodified.
- **MEASURED, both halves, predictions written before the runs**
  (`docs/specs/ad-portfolio-2026-08.md` §5 and the kid-share record beside round 23's):
  advertising, 216 careers per arm – **organic 0% sign a junior deal**, and the diagnostic says why
  (0% of bench careers ever stand in an advertising band before eighteen: the STANDING binds, not the
  gate); **staged 61.6%**, her account **+$25,185** mean, the family **+$3,862** (the manager's 15%),
  and every letter that arrives is a **drink**.

## 12.09.2026 – ROUND 41 P1 (a): ONE MARKET, DIFFERENT BASKETS – A GEAR PRICE IS THE RUNG'S, NOT THE FAMILY'S

- **HIS QUESTION (#21, continued from the answer that sanctioned the spread):** «на рынке цены для
  всех сословий одинаковые, просто каждый покупает те товары, которые может… Я не против разлета цен,
  просто получается, что топовая ракетка для рабочей семьи стоит около 1к долларов, а для богатой
  2.2к… Мне кажется это немного странно. Давай подумаем как здесь лучше сделать» – plus the
  allowance-side oddity, that a working family's 12k icon allowance would over-cover their cheaper
  gear. **HIS RULING on the proposal, the same evening: «P1, запускай».**
- ⭐⭐⭐ **THE PRICE HAD TWO AXES AND THE SECOND WAS INVISIBLE.** A purchase cost
  `mid(band[background]) × grades[grade].priceFactor`: the quality ladder NAMED the product («Kestra
  Pro Stock») and the background re-priced it, so one item – identical `startWear`, identical
  `lifeFactor`, identical effect on her arm – carried three price tags ($360 / $920 / $2,260 for the
  same frame). The corridor prices A MARKET; this was one object with three stickers, which is
  exactly what he could not read. **The rung is the product now, and a product has one price.**
- **THE SHAPE.** `GearLine.priceCents` became `GearLine.price`, a union: `by: 'rung'` for strings,
  frames and shoes (a band per `KitGrade`, identical for every background) and `by: 'basket'` for
  **apparel alone** – the one line with no ladder, whose three bands are three DIFFERENT products
  that no rung names («club basics» / «brand kit» / «full designer kit»). A background-keyed price
  there is a background-keyed BASKET, and «просто каждый покупает те товары, которые может» IS that
  line, so it is deliberately untouched. `kitLinePriceCents` **lost its `background` parameter**
  rather than keeping it dead, and the compiler named all six call sites.
- **THE CALIBRATION IS THE OLD DIAGONAL, WRITTEN OUT AS CENTS** – each rung anchored at the
  background whose flavour already described that rung's product, times that rung's shipped
  `priceFactor`: frame **$49.50 / $90 / $506 / $2,260** (alloy / composite / performance / pro),
  strings $13.20 / $24 / $80.30 / $230, shoes $41.25 / $75 / $275 / $820. **His own $2.2k top frame
  survives to the cent and is now what EVERYBODY pays** – a working family that wants the tour frame
  pays the tour frame's price, and a wealthy family can buy the $90 club stick.
- ⚠⚠ **THE «ZERO DRIFT BY CONSTRUCTION» THE DESIGN PROMISED WAS FALSE, AND SAYING SO IS THE POINT OF
  THE BENCH.** The promise rested on backgrounds having different DEFAULT rungs. They never have:
  `DEFAULT_KIT_GRADES` is `composite` on all three lines for all three backgrounds, and no engine
  path moves a rung – `setKitGrade` is reachable from the Money screen and nowhere else, so no career
  is ever pushed onto gear it did not buy. **MEASURED** (`tools/r41-one-market.ts` §1, 64 seeds ×
  1,040 weeks, the real `seed:gear:*` sub-stream walked twice with two price rules): working
  **0.0 ¢/wk, $0.00 a season – exact**; middle **−$947.84 a season (−37%)**; wealthy **−$3,665.15
  a season (−58%)**. Both were paying a premium for the working family's object. **Nobody's bill
  rises**, which is the one direction it would have been dangerous to ship quietly – the $8k family
  is the one that cannot absorb a surprise – and the ladder is real money to spend for the first time.
- **THREE ONE-LINE RETUNES ARE HIS IF HE WANTS THE OLD SPEND BACK, none taken here:** anchor
  `composite` at the middle band (raises the poorest family's bill 160% – refused by default); give
  each background a default RUNG (restores it to the cent **and changes PLAY**, because a rung moves
  `startWear` / `lifeFactor` / `frameInjuryRise` – a balance decision, not a price one); or raise the
  wealthy cadence, which is the axis the model says the difference belongs on.
- **HIS ALLOWANCE ODDITY IS HALF-DISSOLVED AND THE OTHER HALF IS THE MODEL WORKING.** At the pro rung
  the $12,000 icon pot covered 100% / 100% / 59% of a season and now covers **86% / 75% / 59%**: the
  over-coverage is gone, and what remains is not a price difference but a CADENCE one – a wealthy
  family buys the same $2,260 frame oftener. Predicted «three identical numbers»; measured three
  different ones; recorded rather than patched.
- **NO SCHEMA MOVE** (`SAVE_SCHEMA_VERSION` stays 74 – prices are constants, nothing persists), **no
  player-facing string changed** (every `flavor` and every `gradeCopy` label byte-identical; the
  flavour is still chosen by background through `gearVoice`), **and zero RNG movement**: `pickInt`
  spends one `rng()` call whatever its bounds, so moving the band from the background's to the rung's
  changes the cents and never the stream position. Every purchase WEEK in every career is unmoved.
- **THE FROZEN CAREERS, per-key protocol first** (`tools/frozen-key-diff.ts`, control = this change's
  own before-state on the clean tree, explicit flags, headers read back): 5/0 **6 keys of 79**, 8/0
  **6 keys of 78** – money keys only, no result/rank/injury/knock key – and 0/1 (8k working,
  self-coached) **ZERO, byte-identical**, which is the diagonal's identity check read back from a
  real career. **`rngMain` byte-identical on all three.** 50 constants re-stamped of 75; all 25
  `selfTravelling` cells untouched. Spec: `docs/specs/one-market-2026-09.md`.

## 12.09.2026 – ROUND 41 P1 (b): THE WEALTH CORRIDOR STOPS AT THE TOP – ONE PRICE FOR EVERY FAMILY IN THE BIG-CHEQUE YEARS

- **HIS RULING, unprompted, in the same message that approved the gear half:** «Коридор ±25–30%
  остаётся только на сервисах (физио, перелёты, тренер) и то только на нижних тирах, мне кажется что
  в про карьере с большими чеками цены для всех должны быть равны. По крайней мере элит тренеры и
  массажисты мне кажется вполне могут стоить одинаково для всех.»
- **THE CUT IS AT THE RUNG, NOT AT THE FAMILY**, so it is one predicate: `corridorAppliesAt(tier)` –
  `self` / `budget` / `middle` **keep** the corridor, `high` / `elite` are **exactly 1.0** for every
  background. `corridorBandFor(background, tier)` is the single place it is applied, so the card, the
  week's roll, the envelope on screen and the medical bill cannot disagree about where it ends. The
  fiction survives where it was ever true – a school hall and a premium academy really are two rooms
  – and stops where it was a surcharge for a questionnaire answered nine years earlier.
- **IT REACHES THREE SERVICES AND NO MORE.** The coach line; the facility line that came out of it
  (one corridor taken once, so `coach + facility === total` is untouched); and the **medical** bill –
  retainer, weekly rehab, onset treatment – which rides the same rung because it always did:
  `coachIncludesPhysio` says she has a physio because a coach was hired, and `PHYSIO_QUALITY` says
  how good that team is BY RUNG, so it was the coach ladder's bill wearing another name.
- ⚠ **IT CUTS BOTH WAYS AND THAT IS THE RULING, NOT A SIDE EFFECT.** **MEASURED** (§3, rung midpoint
  at 19, balanced plan): at `high` and `elite` a working family pays **+33.3%** and a wealthy family
  **−20.0%**, and the three-number spread (1.67×) becomes **one number** (1.00×). «Цены для всех
  должны быть равны» has no version where only one side moves. The middle column reads 0.0%, because
  its corridor mid was already 1.00 – what it loses is the ±5% weekly wobble. Every rung below the
  cut is **0.0% on every background**, byte-identical.
- ⚠ **`high`, NOT ELITE-ONLY, and the narrower reading is a one-line retune.** His sentence names
  elite – «**по крайней мере** элит тренеры…» – and «по крайней мере» is a floor rather than a bound;
  the reason he gives is the big cheques, and `high` is where they start. Dropping `'high'` from
  `corridorAppliesAt`'s list is the whole of the alternative, and it is recorded with his quote in
  `docs/specs/one-market-2026-09.md` §4 for him to take.
- ⭐ **THE MASSEUR NEEDED NO CHANGE BECAUSE HIS SENTENCE WAS ALREADY TRUE.** `ECONOMY.masseur` is a
  flat contract per rung – its own comment reads «STILL A FLAT CONTRACT PER RUNG: no corridor, no
  jitter, no draw» – and `world/masseur.ts` bills `rung.sessions × perSessionCents` with no background
  anywhere on the path: $150 / $300 / $525 a week, identical for all three since the rung dial
  shipped. Writing that down IS the answer; inventing a change would have been the dishonest one.
- **TRAVEL AND THE SEASON PLANNER'S PACKAGES ARE UNTOUCHED AND STILL HIS TO RULE ON.** He named
  travel as a service that KEEPS the corridor, and it has no tier axis to fade along – a flight is a
  flight. `vacationPriceCents` / `practiceFeeCents` he did not name at all; they are named in the
  spec as standing corridor users so the next pass does not have to rediscover them.
- ⚠⚠ **ZERO STREAM MOVEMENT, and the shape was chosen for that.** `ECONOMY.uniformCorridor` is
  `[1, 1]`, so a uniform rung STILL SPENDS its roll and `lo + roll * (hi - lo)` lands on exactly 1.0:
  `seed:coachbg:<week>` and `seed:physio:<week>` walk identical positions at every rung on every
  background. Skipping the multiply instead would have shifted those sub-streams by one position for
  half the tier ladder – a stream change dressed as a price change. **No schema move (74 stands), no
  player-facing string, `rngMain` byte-identical on all three frozen careers.**

## 12.09.2026 – ROUND 41 #18 PART TWO: A SLAM DEBUT BUYS FAME, AND THE BRAND'S MONEY IS SETTLED ONCE

**His ruling, verbatim:**

> «да, делаем fame за основу Шлема, надо полностью с математикой бренда разобраться, чтобы этот
> вопрос уже не поднимался, а механизм слаженно, гладко и четко работал. У тебя вся история
> супер-звезды есть, более крутой карьеры мне пока не выпадало. Она разве что только в топ-1 не
> попадала, но на топ-2 была. Это точно эталонный рецепт знаменитости. Федерер выиграл Шлем в 19,
> она тоже.»

Two instructions, and the second is the bigger one. **The first: a Slam main draw is fame.** Of the
128 women in that draw the model could see exactly two – the champion and the runner-up – so his own
«вайлдкард на Шлем, когда она была #155» banked nothing, and no other ledger in the save remembered
the week either. **The second: settle the mathematics so the question stops coming back**, which is
`docs/specs/the-fame-and-the-brand-2026-09.md` – every fame source with its constant, its clock and
one sentence of why, and the brand chain (fame → reach → income → multiple → worth) written once.

**Shipped.** `ECONOMY.fame.slamDebutFloor` = **4**, dated at a `keep: true` milestone row fired in
`finalizeTournament`, decaying on the title clock, **once per career** – the debut, never the
appearance, because a regular's Slam weeks are already paid through titles, lost finals and season
end-bands. **No schema move (74 stands), no migration, no fixture, zero RNG**, and no frozen-career
re-stamp is owed – measured, not assumed: no fixture career completes a Slam run in its 156 frozen
weeks. Old saves carry no row and get no retroactive fame; the date is not inventable and the
reference save proves it.

**Predicted-first, and one prediction missed on the record.** Committed before the tool ran: fame at
the purchase week 9.84 → **13.63** (predicted ≈14), income $291 → **$559/wk** (predicted ≈$570),
derived worth $118,874 → **$240,830** (predicted ≈$230,000, and 96.3% of the $250,000 he paid). The
fourth prediction – that the brand's wake would move off w166 – **was wrong and is kept rather than
tuned away**: fame is piecewise-decaying, so with no dated event between w138 and w166 the row can
only fall until the first W500 title, on every arm at every step size. What the debut moves is the
DEPTH – the trough goes from −7.3% of what was paid to −2.7%, with the brand earning nearly twice as
much while it sits there. The +4/+5 frontier is measured and left as his.

**Three things the audit found and did not change, each with its number.** (a) Four of
`brandSignalsOf`'s seven terms ignore the week they are asked about – honest live, a caveat on any
reconstruction. (b) ⚠ **The fame cap is clipping his own reference career 1.95× and has been for 148
weeks** (uncapped 194.9 against a ceiling of 100; income pinned at $1,794,000 a year, which is the
top of the researched band for a real top own-brand) – the number, the trade and three possible
shapes are in the spec, and the decision is his. (c) At the cap the worth ramp floors at 52 weeks
(round 39 #5's own ruling), so a saturated brand spends ~3 years catching up to what it is worth.

**One new player-facing string, DRAFT and his to replace** – the milestone row needs a sentence and
the fame read depends on no word of it: «🏆 First Grand Slam main draw – from this week the world
knows her name.» Nothing else on any screen moved (invariant 4).

## 12.09.2026 – ROUND 41 P1 (c): THE ELITE SHELF GOES UP – ONE PRICE, AND IT IS WHAT THE WEALTHY USED TO PAY

- **HIS RULING, verbatim, answering the one question P1 (b) left open:** «единая элит-полка вверх -
  верно». The question was stated in `tests/economyCalibration.ts`'s `BANDS` block and in the spec:
  after the corridor fade, should a wealthy family with an elite coach still run a deficit in an idle
  year? Two levers were put in front of him and neither was touched – the wealthy income, or the
  elite rate band. **He picked the second, and he picked the direction.**
- **ONE LEVER, ONE ROW OF ONE CONSTANT.** `ECONOMY.coach.hourlyRateCents.elite` rises by **1.25**, the
  midpoint of `WEALTH_CORRIDOR.wealthy` (`[1.2, 1.3]`) – the corridor P1 (b) took off that rung. So
  the new **uniform-for-everyone** price is not a chosen number: it is **exactly what the wealthy
  family used to pay**. His own 29.07 per-hour table becomes $120 → **$150**/h at 12-16, $160 →
  **$200** at 17-22, $200 → **$250** at 23+, which at the balanced plan's five sessions is a single
  weekly shelf of **$750 / $1,000 / $1,250** by age row, identical for all three backgrounds.
- ⚠ **«элит» MEANS `elite`. `high` IS NOT TOUCHED.** P1 (b) faded the corridor at `high` AND `elite`
  on «по крайней мере» being a floor rather than a bound; raising the PRICE is a second decision and
  he named one rung when he made it. The `high` shelf stands at $500/wk.
- ⚠ **IT CUTS THE WAY THE LAST ONE CUT.** Measured at 19, balanced: **wealthy $1,000 → $800 →
  $1,000**, restored to the cent; **middle $800 → $800 → $1,000** (+25%); **working $600 → $800 →
  $1,000** (+66.7% against its pre-P1 price). «Цены для всех должны быть равны» has no version where
  only the top pays the new shelf, and a working family that puts its daughter in front of a
  tour-level teacher now pays the tour-level teacher's fee.
- **PREDICTED BEFORE THE BATCH RAN, then measured** (CLAUDE.md invariant 5; the prediction is in
  `docs/specs/one-market-2026-09.md` §3's resolution block, written before the first run). The lever
  restores precisely the component the corridor fade removed (−$7,888) and nothing else, so the idle
  year should return to P1's own «part A only» row rather than to the pre-P1 control – the GEAR half
  of the swing is his other ruling and stays. **Predicted ≈ +$2,971; measured +$2,970.05**, a miss of
  **$1.06**, which is `pickInt`'s integer band and is understood rather than tolerated. Working
  (−$5,666.67) and middle (−$8,039.47) are **byte-identical**: neither rung is elite.
- ⭐ **SO «PREMIUM EVERYTHING MUST HURT» IS FUNDED AGAIN** – the round-7 item-1d principle, for the
  family it was written about. The ordering cell's «the only one that BURNS» had been deliberately
  INVERTED by P1 rather than deleted, precisely so a retune of either lever would go red there and be
  re-pinned on purpose. It did, and it was: `tests/economy-calibration-ordering.test.ts` carries his
  quote beside the restored line. The ordering itself (middle saves most, then working, then wealthy)
  is untouched for the third time.
- ⚠⚠ **ZERO RNG, NO SCHEMA MOVE, NO PLAYER-FACING STRING.** The band is read by `pickInt`, which
  spends exactly one `rng()` call whatever its bounds, and the uniform corridor roll still lands on
  exactly 1.0 – a constant moved through the draw path P1 had already built, adding, removing and
  reordering nothing on any stream. `SAVE_SCHEMA_VERSION` stays **74**. The screens quote the engine,
  so no template changed. On the three frozen careers **`rngMain` is byte-identical** and exactly one
  moves: the wealthy·elite grinder, 6 money keys of 78; the middle and working careers are
  byte-identical whole-file, predicted first and then measured.
## 12.09.2026 – WAVE 4, «IT ENDS»: THE SCHEMA MOVED, THE DICE DID NOT

- ⭐⭐⭐ **THE WAVE GATE IS GREEN ON A QUIET MACHINE, FOUR VERDICTS FROM FOUR FILES.**
  `CHECK_EXIT=0` (309 s, 5,530 unit + 1,813 component) · `SIM_EXIT=0` (13/13, 723 s) ·
  `E2E_EXIT=0` (116 tests) · `CAP_EXIT=0` (51). Head **667c069b before AND after all four**, tree
  clean on both sides; no foreign `vue-tsc`/`vitest` at any launch, checked with `ps` and not only
  the load average. ⚠ The wrapper said «exit code 0» before the gates had started – the sixteenth
  time this project has been lied to, and the files are what was read.
- ⭐⭐ **THE FROZEN MAIN CAPTURE IS UNTOUCHED ACROSS BOTH WAVES AND WAS NEVER RE-PINNED**: 41550 /
  `e6b0c709`. Stronger than the diff the protocol asks for – `git log 16bc88c7..HEAD --
  tests/condition.test.ts` is **EMPTY**, so it was never even moved and moved back. v75 adds two
  fields and takes no draw on any stream.
- ⭐⭐ **FIXTURE FRESHNESS IS NOW A BYTE CHECK, AND IT PASSED AT THE FINAL HEAD**: all ten `.tsave`
  and the manifest regenerate byte-identical (893 s), `git status` clean after. The search paths
  reproduced seed for seed – `belated` on its 473rd, 864 s – which is what says the engine did not
  move. ⚠ mtimes are worthless for this: a task restored two files on a clean tree and gave them
  fresh stamps.
- **The drain law is amended, not weakened**: bond-neutrality becomes **READ-INDEPENDENCE**,
  `DRAIN_ANSWER` is a registry total by type, and `drainCostOf` refuses to name a price it cannot
  know. `'ended'` has no zero under any read; `fix-it` is −1 in both readings by construction.
- **Ruling A is the `'met'` RECEIPT, not `endedWeek < knownWeek`** – measured, not argued: the
  literal rule raises two rows on the collision week (ARM 1, 4 RED), and the quieter variant
  (ARM 1b) **loses the news entirely**. A duplicate row is visible; a missing one is not.
- ⚠ **THE PRICE OF AN ENDING IS ONE WEEK DEEPER THAN §4's OWN ARITHMETIC.** The lift's exit and the
  shock are the SAME TICK, so she lands at **48 / 38** rather than 53 / 41 and both «weeks under the
  knee» bars miss by exactly one. T3's design working as ruled; never priced into the prose.
  Counting convention ruled **INCLUSIVE** – the landing week IS charged by `spiritMatchFactor`.
- ⭐ **THE FAIRNESS QUESTION IS ANSWERED**: worst pair **0.054 pp** against the ±1.5 pp corridor, and
  the arms genuinely diverge (60 of 256 careers, max |Δ| 5.178 pp per seed). Spirit moves a
  **threshold, not a tap**, and the threshold does not buy a different career.
- ⚠ **FOUR ZERO-RED ARMS WERE REAL HOLES AND EACH BOUGHT A NET**: T4's `ANSWER_EVENT` row (nothing
  but a fixture regen watched it), T6's snapshot derivation, T5's over-narrow extractor, and **T8's
  «her Mood word is lower at all» – which could not fail**, because the attachment lift comes off on
  the same tick and one shared word («Steady») serves two ladders. Three more zero-reds are declared
  NULLS about today's data, not holes, and are named as such.
- ⚠⚠ **THE FROZEN-CAREER PER-KEY DIFF IS A NULL ARM FOR ANYTHING THE WALKER CANNOT REACH.**
  `tools/econ-bench.ts` never calls the drain or the answer path. Measured, not assumed: a mutation
  charging −3 per drained row still moved **zero keys on all five careers**. The arm that
  discriminates is `e2e:fixtures` byte-identity plus a positive control.
- **Two frozen careers share one private life** – `openCareer` keys the seed on the BACKGROUND
  alone, so preset 8 under both policies is one seed. Five careers to diff, two coupled.
- **A transposed summary was corrected rather than re-counted**: 0/1 has 80 keys and 5/1 has 78,
  proved by diffing key NAMES. Three tasks had quoted the wrong order.
- ⚠⚠ **DEBTS THIS WAVE DID NOT PAY, ALL FOUR STILL STANDING**: five bare catches in
  `tools/spirit-bench.ts` (the drain was added IN FRONT of the catch – «fixed» in the old record
  overstated it); `soft.tsave` has no claim block and the string `soft` appears **zero times in
  `tests/`**, so it is invisible to `npm run check` (it IS covered by CI's own e2e job); **the
  `.tsave` corpus is the only gated-nowhere generated artifact** – the rot alarm compares a fixture
  to its own manifest, and the two regenerate together, so a stale pair passes; and `App.vue:1581`
  opens with the retired «GLOBAL – renders on every tab» rule fourteen lines above the wave-2 ruling
  that made it Home-only.

## 12.09.2026 – THE PRIVATE LIFE'S ENDING SPEAKS ONE AXIS, AND THE ROW WEARS HIS TEXT HEART

Two rulings on wave 4's strings package, both his, both same-day:

1. **The told-late axis** – the architect's вычитка flagged the one real question in the 41-line
   corpus: told-now headings stated the read as PRESENCE while told-late headings (and both kept
   feed rows) stated it as RECOUNTING – and the priced answers on both registers are presence acts.
   Owner: «Дёшево привести told-late к оси присутствия (4 ячейки + 2 фид-строки) - давай
   попробуем». Re-cut shipped: both told-late heading cells and both told-late feed rows now speak
   the presence axis («…and she wants the room to herself» / «…does not want to be on her own with
   it»); e2e's told-late pin held by construction (it pins the shared prefix).

2. **The ending row's glyph** – from T5's proposal block (🩶 first choice with its Unicode-15 box
   risk named, ♡ the no-risk alternative, 🤍 the standing fallback): «безрисковая альтернатива ♡ -
   хорошо». `KIND_PICKS = { ended: '♡' }`; `'met'` stays deliberately unpicked (T1 took no
   back-fill, a met pick would repaint every historical life row), so the totality gate on
   `LifeBeatGlyphs` was re-cut from «empty-or-total» to keys-only-guarded subset – the re-cut note
   at the type records the supersession rather than erasing the first shape.

## 13.09.2026 – THE PSYCHOLOGIST'S YEAR IS COMMISSIONED: O1–O7 RULED, WAVE 5 BRIEFED

Both PRs merged by the owner (#136 `life/wave-4`, #137 `round/41`; `main` at `4ceb7c0d`), his
word: «мержу оба, вернусь с плейтестом. А пока давай посмотрим и спланируем для билдера пошагово
следующую волну». The architect presented the wave-5 plan (T1–T11 against
[the-psychologists-year-2026-09](specs/the-psychologists-year-2026-09.md)) plus nine questions
with recommendations; his ruling, verbatim: «окей, бриф пиши, а билдера я сам запущу» – all nine
per recommendation:

- **O1** – the focus changes at the season boundary only («в ближайший год» is his own grain).
- **O2** – every focus available at every rung; the rung scales quality, never unlocks menu rows.
- **O3** – no results share: his product is the year, not the title; `staffResultShareBps` stays
  `'coach' | 'masseur'`.
- **O4** – remote in v1, ruling Б untouched; re-asked only if a playtest wants him at a Slam.
- **O5** – the cool-head numbers (+1.5/+2.5/+3.5 per season, own-ceiling cap) are bench-first
  proposals, measured against a training-only control before any ruling.
- **O6** – a retained seat at rung ≥ 2 slows the walls' RISE even without the matching focus –
  small, priced at the census: the second legible thing the retainer buys.
- **O7** – «The public life» (the fifth focus) ships WITH the spotlight wave, never before it has
  something to shrink.
- The walls-leanings (who-she-is §2a) ride wave 5's schema move – their designated home.
- The rung prices ($100/$200/$400 a week) are proposals for the bench, not rulings.

The brief: [life-wave-5-builder-2026-09](plans/life-wave-5-builder-2026-09.md), branch
`life/wave-5` from post-merge `main`, schema **v76** (round 41's parked #22 also aims at 76 –
whoever lands second takes the next number). The owner launches the builder himself; the
architect holds the final gate. планка-3 / bond-memory stays its own session with the owner
after his playtest – it moves `ECONOMY.bond`, and the wave-4 coordination note stands.

## 13.09.2026 – NO NEW COACH SEATS; PROFILES AND THE ELITE GATE JOIN WAVE 5; FORM IS UNPARKED

The owner asked whether the game needs different TYPES of coaches («нужно ли нам вводить разные
типы тренеров… Если нет - то обоснуй»). The architect's answer, accepted: **no new seats** – by
seats the team is already typed along legibility seams (coach / bundled physio / masseur /
psychologist), every number has an owner, and a new role would be decoration or a second lever
on someone's number; the real gap is that the ONE coach's existing individuality (style×fit →
development, edge placement, physio, uplift) is invisible on the card. His rulings, verbatim:

1. «профили тренеров давай в эту волну после психолога, elite gate включим здесь же, добавишь в
   спеку билдеру?» – **T12 (profiles as a derived lens, no new lever, no schema) and T13 (the
   built `eliteGate` flag goes ON) join wave 5**, ruling H in
   [life-wave-5-rulings-2026-09](plans/life-wave-5-rulings-2026-09.md) (H, not C – the
   builder's own rulings C–G landed in the same hour).
2. On the sparring partner being the one role with a free number (form, parked 10.08): «а вот
   это видимо как раз пришло время, надо сделать спеку и разложить по косточкам» – **form is
   unparked**: [the-form-and-the-sparring-2026-09](specs/the-form-and-the-sparring-2026-09.md)
   (two channels – results residual and rhythm; the slump is the psychologist's patient, the
   rust is the sparring partner's; O1–O8 await his word). form-and-slump.md keeps the finding,
   the yardstick and the adopted driver – built on, not superseded.
3. He also brought real tour-team economics («и вот это может нам пригодиться, заодно ревью
   наших реалий можно сделать») – condensed with the audit in
   [team-economics-2026-09](research/team-economics-2026-09.md): travel and retainer shapes
   match reality by construction; the two real findings are the pro-era coach contract (reality
   re-prices by HER rank and cuts 10% of EVERY cheque; ours prices by tier×age and pays
   10%/5% at titles/finals only) and the soft elite tail of staff costs – both his to rule,
   both bench-first, neither commissioned yet.

## 14.09.2026 – WAVE 5 IS BUILT AND GATED: THE PSYCHOLOGIST'S YEAR, THE WALLS, AND TEN QUESTIONS BACK

The wave the owner commissioned on 13.09 («окей, бриф пиши, а билдера я сам запущу») is complete
on `life/wave-5` – **38 commits, schema v76**, T1–T13 plus four corrections and the вычитка, with
the two tasks he added mid-wave (coach profiles, the elite gate) and the stale `fitFactor` comment
he sent separately. The architect's own gate: `CHECK_EXIT=0`, read from
`/tmp/arch-gate-1789317464.log` with its mtime newer than the run's start. **The frozen MAIN
capture (41550 / `e6b0c709`) did not move once**: `git log 4ceb7c0d..HEAD -- tests/condition.test.ts`
is EMPTY across the whole wave, which is a stronger statement than a diff because a diff cannot see
a move-and-move-back.

**What shipped.** The seat (pro-gated, remote, salary only, suspend-not-cancel) · the year-focus
with its deterministic consent gates · the recovery slope with a receipt that counts the weeks he
actually worked · the bounded composure walk toward her own ceiling · the legible-wording draw that
leaves bond arithmetic byte-identical · the walls (leaning, hysteresis, flips) with the mechanics
re-pointed onto `expressedTemperamentOf` per call site · the counsel beat at its reserved slot ·
82 player-facing strings through the architect's вычитка · the 4×3 bench grid, the never-fired
corridor and census v3 · coach profiles as a derived lens · the elite gate ON.

**What the wave learned about its own instruments**, recorded in
[life-wave-5-rulings-2026-09](plans/life-wave-5-rulings-2026-09.md) (rulings A–S):

* **The count-keys net sees KEYS, never CONSUMED VALUES** (ruling L). An extra `rng()` on the SAME
  key with the SAME count left the key list green while a skill moved. Inside a drawing function
  the net is necessary and NOT sufficient – pair it with a value check **whose expectation does not
  call the function under test**, and widen the walk.
* **The frozen corpus is a coupling detector for this layer, not a measurement** (rulings K and R).
  It compares END states, and for wave-5's careers it cannot even REACH the state: zero love
  episodes and zero endings at 156 weeks, and `econ-bench` never calls `answerLifeBeat`.
* **The «unable to fail» family was sighted TEN times in one wave**, each in a different costume:
  two arms moved together · a spot check on one week (at p=0.05 two hazards agree 19 weeks in 20) ·
  a walk that could not reach its case · an expectation calling the function under test · a
  threshold passing on 0 and 1 · a key-set comparison that only sees deletions · a sibling
  restoring a flag to a literal · a sweep using the function under test as its expectation · a
  wrapper appending to a recreated log path · a locator satisfied by a page that had not moved.
* **The background notification lied THIRTEEN times**, twice over logs reading `CHECK_EXIT=143` and
  `UNIT_EXIT=137`. Every verdict in the wave was read from a file the command itself appended.

**Ten questions go back to him**, assembled in
[life-wave-5-questions-2026-09](plans/life-wave-5-questions-2026-09.md). The two that are his
sentences rather than his numbers: **the elite gate's currency decays**, so a gate he just switched
on refuses every career for the back eight tenths of its life (the `pro` fixture, a WTA
professional with $4.9M, holds 0 domestic points); and **§2a's «the road back always exists» was
arithmetically false** without the `leanMax` cap T7 added as a proposal – 300 grinding weeks reached
a lean of −450 and a nine-year walk home.

## 14.09.2026 – THE WAVE'S TEN QUESTIONS RULED, AND THE GATE LEARNS TO REMEMBER

The owner walked the wave-5 questions file with the architect (options → outcomes → consequences
laid out per point) and ruled all ten. His words, verbatim where they decide:

1. **The elite gate reads the CAREER – «звучит разумно, давай сделаем».** The high-water mark
   ships INSIDE the wave, pre-merge: `peakDomesticPoints` as the SEVENTH v76 key (the unshipped
   step amended – no v77 owed, nobody holds a v76 save), banked in `recomputeKidRank`, read by
   `eliteGateStandingOf` = max(live, peak) with the W-professional door answering as the bar
   itself (`activeLadderOf === 'wta'`, the masseur's own one-way-door doctrine). Per-key protocol
   on all five frozen cells: exactly ONE key moved (the new one), `rngMain` byte-identical, the
   three canonical fingerprints reproduced; eleven live constants re-stamped; the §C horizon arm
   re-aimed – with the gate on, the week-310 elite hire now HAPPENS at live points 0, which is
   the ruling made visible.
2. **`leanMax` = 100 – «наверное давай 100»** (the plain reading he asked for is now in the
   spec's own §5/§8 language: kicks dig a hole, care refills it free, the cap keeps the deepest
   hole at ~2 seasons of refilling instead of nine years).
3. **Steady recovery – «принимаем»**: the focus is honestly the intense girl's; a steady girl's
   nature does the specialist's work, and her own product arrives with the form layer's slump
   focus.
4. **Cool head – «оставляем 1.55»**: the constants stay as the ceiling of a perfect year; the
   player sees no number anywhere, and raising them would reward skipping family weeks.
5. **The fifth grid cell – «делаем, ждем числа»**: §1f added to `tools/psy-grid.ts` – the
   repair-×1.5 arm (grind to week 156, then caring in both columns, the focus landing once the
   bond is back at steady), pricing the one unmeasured §4 number and answering the sunny-girl
   question with a number instead of a guess.
6. **The round trip – «фраза про живого игрока мне нравится как идея»**: §2a's sentence stays a
   promise to the human player; the census's «turned» arm remains its labelled instrument; no
   third policy is built to make prose true.
7. **Fit vs rung – «окей, ждем моего теста»**: untouched; the playtest watchlist is the
   architect's hand-off (does the readable fit make style-shopping dominate rung-shopping).
8. **Spec §5 – re-cut to the measured gradients** («надо сделать»): listen's clientele was
   backwards (private girls meet fewer people – fewer coins), cool head has none, herself's
   held; the mechanics untouched by the ruling's own text.
9. **The running year's home – RULED after the clarification** (the card named: the Support-staff
   tab's psychologist entry, the hired line under his name): «да, вписывай строку с годом и
   финалим ПР волны по скиллу». Shipped same-day: the hired line splices the running year
   («On retainer – the year goes on …», the focus sentence with its first letter lowered), the
   plain line standing whenever no focus is chosen; §3b of the card suite pins the splice off the
   imported constant, arm watched red. The strings table carries the amendment.
10. **§4 table – holds as measured**; the fifth cell (point 5) closes its one white space.

## 14.09.2026 – WAVE 5 MERGED AND DEPLOYED; THE PRIVATE LIFE'S SPOTLIGHT WAVE IS COMMISSIONED

Wave 5 merged (PR #142, `main` `c3c63ddd`), CI green on his word, and the live bundle confirmed
carrying the merge stamp on the sixth poll – his playtest runs on the deployed build. Asked what
remains in the private-life layer, he took the roadmap and commissioned the next small wave the
same hour: «давай тогда для 1. Волна прожектора (§3c who-she-is) может спеку билдеру распишем?»

**The commission**: [life-wave-6-builder-2026-09](plans/life-wave-6-builder-2026-09.md), same
contract as wave 5 – he launches the builder himself, the architect holds the final gate. Scope,
drawn from the already-ruled sources rather than re-decided: the exposure-event pressure family
reading EXPRESSED openness (who-she-is §3c, his 09.09 ask), habituation frozen by walls, the
psychologist's fifth focus «The public life» (O7, ruled 13.09 to ship here), the leak hazard with
`publicWeek` and the accuracy-by-openness gem (§3c-bis), and the booth's private-life mention
wired as an exposure event – his 10.09 Wimbledon ruling made mechanical, the commentary and the
pressure one system. Deliberately OUT, each to its own owner: the booth personas and variety
(C4's wave), the press-question and correction beats (§3c-bis's own landing says wave-6+ on the
beat machinery), any fame retune (fame-presence owns that ground). Schema takes v77; the
episode publicity fields make the frozen protocol's first NESTED peel. Every §4 number in the
brief is a bench-priced proposal – his word after the numbers, the standing law.

**Standing beside it, unblocked by his own gate**: the планка-3 / bond-memory session was parked
«after his playtest» – the playtest now running makes it the next owner-architect session once
he returns with impressions.

## 14.09.2026 – NEED MEANS THE MONEY SHE CAN REACH: THE DEPOSIT STOPS FOOLING THE CAMEO SPONSOR

From his live playtest of the deployed wave-5 build, the first exploit report: «у рабочей семьи,
если вложить все деньги сразу со стартом карьеры в депозит, сразу же приходят спонсорские деньги.
Это надо починить, чтобы поддержка приходила реально тогда, когда вообще уже край и денег нет, а
не только кошельком мыслить» – and, the same hour, the scope widened by his own guess, confirmed
by the code: «предполагаю, что у среднего класса так же будет, так что на них тоже
распространяется» (the gate has been background-blind since 10.08, so the hole was every
background's by construction).

**The ruling this refines is his own 10.08 one** («порог по деньгам на счету, а не по строчке в
анкете»): «на счету» now means REACHABLE money – the wallet plus the cash-parking rows (the
deposit and the index fund, the shop's own «where money earns now» pair) – never the wallet
alone. The anatomy: the cameo gate's correctness wall («nobody is in need before a ball is
struck») was true when built and was silently broken by the later shop wave that gave the wallet
parking places; two waves, each correct alone. The fix is T12 of the wave-6 brief, added
mid-wave at his word beside T11 (the dice returning to the prologue identity card, his other
14.09 microfix): one derived helper `reachableFundsCents`, the confirmed gate site moved, the
sweep of every other need-verdict on the wallet (the broke-ending pair and the diary's money
worry named as candidates; academy and college aid stay on the anketa by their own ruled
design), the bar itself untouched – only the input widens. Repro tests in both his arms
(working AND middle), the spec's instrument re-run as the control.

## 14.09.2026 – WAVE 6 IS BUILT AND GATED: THE SPOTLIGHT, AND EVERY NUMBER IN IT IS STILL A PROPOSAL

The wave he commissioned the same day («давай тогда для 1. Волна прожектора (§3c who-she-is) может
спеку билдеру распишем?») is complete on `life/wave-6` – **schema v77**, T1–T12 plus two
corrections, with the two microfixes he added mid-wave from his live playtest (the prologue dice,
the deposit exploit). The builder's record is
[life-wave-6-handoff-2026-09](plans/life-wave-6-handoff-2026-09.md); the questions back to him are
[life-wave-6-questions-2026-09](plans/life-wave-6-questions-2026-09.md); the copy set is
[life-wave-6-strings-2026-09](plans/life-wave-6-strings-2026-09.md).

**What shipped.** The exposure ledger and its five kinds behind one predicate (`sheIsNewsAt`) · the
pressure as a fourth summand inside `accrueSpirit`, scaled by EXPRESSED openness and intensity off
one read · habituation as a sibling of that pass, frozen by either wall · the psychologist's fifth
focus «The public life», shrinking the cameras and accelerating the learning by rung · the leak
hazard with the spec's fame factor restored, accuracy by openness, and the overtake · the booth's
private-life mention as an ENGINE fact registered as exposure, rendered by a `src/viz` that still
takes no draw · 14 new player-facing strings, all drafts · three benches.

**The frozen corpus moved exactly three lines and `rngMain` moved on none.** Measured base → head
on all five cells: `schemaVersion`, `spotlightHabituation` appearing at its identity value on all
five, and `loveEpisodes` on `FROZEN.eliteGrinder` alone – 85 / 83 / 86 / 84 / 85 other keys
byte-identical. **The MAIN capture (41550 / `e6b0c709`) did not move once**:
`git log c3c63ddd..HEAD -- tests/condition.test.ts` is EMPTY across the whole wave. Both of this
wave's streams are sub-streams by construction.

**What the wave learned about its own instruments**, recorded in
[life-wave-6-rulings-2026-09](plans/life-wave-6-rulings-2026-09.md) (rulings A–X):

* **The «unable to fire» family took SIX more costumes in one wave, and four of them were in the
  BRIEF rather than in the build**: `'shoot'` spelled against a predicate that excludes its own week
  (T2) · `'stage'` and `'publicLoss'` ASKED at a tick step where their records do not yet exist,
  which cost a whole correction task (T3 → ruling P → T3b) · the overtake conditioned on a
  `knownWeek === null` no engine-born row has ever held (T6) · a splice pin that cannot fail on the
  one opening that would break the card (T8) · a guard whose SCOPE was one directory narrower than
  its own sentence (T6 → ruling T → T10) · and **an e2e assertion over a seeded fixture, which
  cannot fail on a change to the engine that wrote the fixture's rows** (T10's ARM A, 0 RED with the
  write deleted).
* **A law with a written exception is worth more than a law that silently cannot look** (ruling T).
  Two feed rows now ship unstamped under named exceptions with custody, because §8 forbids a new
  `LifeBeatKind` member – and the exception's own «exactly one» assertion turns out to be a POSITIVE
  CONTROL on the corpus, which is what makes the widened scope prove itself.
* **A test that claims a judgment it cannot make is worse than one that claims less** (ruling V):
  «reads naturally» became «splices structurally», and the judgment went where judgments already go –
  the builder drafts, the вычитка is the delivery gate, his playtest is final.
* **A bench that pools across the axis its own mechanic scales by cannot decide anything** (ruling W).
  Five «misses» were the instrument: per cell the same run is monotone to three decimals.
* **The background notification lied EIGHT times**, over logs reading `CHECK_EXIT=1` and `=2`. Every
  verdict in the wave was read from a file the command itself appended.

**Two findings that are older and larger than this wave, and both go to him with numbers.** The
college NEED layer has returned **0 % for every player at every seed since round 21** – `needTest`
tapers to zero above $35,000/yr and the lowest parent income any family reaches by age 18 over 200
seeds is $41,282. And a family holding **$8,106 in a deposit** is declared bankrupt 8 careers out of
8: the mirror of the exploit he reported, with the career ENDING too early instead of help arriving
too early. Neither shipped – both change persisted semantics or a rendered sentence that is true
today.

**Every §4 number is in the tree at its drafted value and UNRULED**, which is the contract. The two
that decide the most are one decision in two halves: the news bar (at 30 the wave does not exist for
five of the eight careers in his own save corpus) and the drafted bases (the spotlight decides the
Mood word for 2.3 % of a sunny girl's charged weeks and 33.9 % of a deep girl's).

## 14.09.2026 – THE PRIVATE LIFE'S SIXTEEN ANSWERED: EIGHT DECISIONS, AND THE NEWS BAR READS THE RANK

Wave 6's builder handed back sixteen questions with measurements; the architect ruled four
(Q6 bench pairing commissioned round-side · Q7 spec-over-brief override upheld · Q10 the
sentence-repair method upheld · Q13 the corridor holding IS the design) and packaged twelve as
eight decisions. The owner answered all eight in one pass, verbatim where they decide:

1. **D1a – the news bar reads the RANK, not fame:** «у нас % достижения топ-100 огромный, вот
   уже с топ-200 можно иногда начинать что-то говорить, а в топ-100 так и вполне уверенно,
   прямая аналогия – спонсорская лестница». The membership rule re-cuts to standing bands:
   top-100 = she lives known (full wave), 101–200 = noticed (the light finds her only on her
   occasions), below = quiet. `newsFameMin` dies; fame stays the brand economy's number.
2. **D1b – the row-keep threshold: «ок»** – the exposure feed row prints only at a week charge
   ≥ 1.0 after all scaling; a habituated, focused −0.33 week lives quietly.
3. **D1c – the sunny girl: «ок»** – lightness is her reward; the weather layers pass over her by
   nature, and her own product arrives with the form layer. Ruled, no compensation content.
4. **D2 – the fifth focus's receipt: «да»** – commissioned per the strings doc's trigger.
5. **D3 – the spotlight's mark: «да»** – 📸, the wave's own feed glyph.
6. **D4 – the wrong story: «оставляем пока»** – keeps its price before the correction beat
   exists; rare by construction, revisited when the beat arrives.
7. **D5 – the founding scene: «давай попробуем как ты предлагаешь»** – the freshness multiplier:
   the leak hazard runs hotter in an episode's first weeks (new couples get caught), benched
   predicted-first; the private girl's long untold window is exactly where the overtake lives.
8. **D6 – the walled-famous population: «давай по рекомендации попробуем и фразу поправим»** –
   accepted as design (walls and fame are alternative costs; the freeze's living population is
   the repairing girl in transit) and §3c's sentence amended to say that truth.
9. **D7 – the broke-ending twin: «давай попробуем»** – commissioned as the wave's own tail
   (T13), ahead of §4 tuning: the ending spell, the diary money-worry and the birthday hardship
   licence all move to the reachable-money read; the Money countdown sentence re-drafts. «Мы ни
   за что не наказываем» is nowhere stronger than at the one ending nobody can undo.
10. **D8 – the college need layer: «значит давай похороним»** – dead since round 21 (its $35k
    taper ceiling sits below every family's at-18 income), retired honestly with a
    byte-identical proof; `familyCanPayPerYearCents` stays live and joins the reachable read.

The close: «закончи сам пожалуйста эту волну и заводи ПР по скиллу» – the architect implements
the ruled package, gates, and assembles the PR; the round-42 work follows as its own second PR.

## 16.09.2026 – THE FORM WAVE IS RULED IN ONE PASS (O1–O8), AND THE PSYCHOLOGIST TURNS OUT TO WORK BY CALL

Round 42's close put two things to the owner: the copy item #46 asks for (what a travelling
specialist actually buys, since the coach is the only seat whose answer is on screen) and the eight
open questions of [the-form-and-the-sparring-2026-09](specs/the-form-and-the-sparring-2026-09.md),
whose own «Done when» line names them as the gate on wave F1.

**1. «слова массажиста ок» – the masseur's two lines are approved as drafted.** The travelling state
says the thing that actually changes a decision and that no string has ever said: the relief is paid
per night BETWEEN rounds, so a first-round exit buys nothing and a deep run buys the most.

**2. ⭐ THE PSYCHOLOGIST'S LINE IS REFUSED ON A FACT, AND HIS CORRECTION IS THE BETTER READING.**
The draft said the sessions are «weekly work at home, not tournament-side». His answer: «психолог не
ездит, но **онлайн созвоны вполне может делать**». He is right, and the engine already agrees with
him in its own comment – `psychologistWorksThisWeek`'s note says the retainer «runs on a tournament
week exactly as the coach's does» and that he works through a layoff because «an injury is when the
head needs the **call** most». So the seat has no fare, no stand-down and no gap: it is the one seat
whose work never pauses, which is a positive thing to say rather than an absence to explain.

**3. AND HE OPENED A DESIGN QUESTION RATHER THAN CLOSING ONE:** «может и ездить он тоже может, но
тогда надо подумать, на что он может качественно влиять в поездке и нужно ли это делать». Parked
with a named answer so it is not re-invented from nothing – see §9a of the form spec. The short of
it: the only thing a travelling psychologist can honestly buy is the SLUMP, which is his patient by
the spec's own fence sentence, so the switch cannot be priced before `world.form` exists.

**4. O1–O8: «все по твоим рекомендациям».** Ruled in one pass, so wave F1's gate is open:

| # | ruled |
| --- | --- |
| O1 | bench-first – the [0.5, 4] pp corridor is the ruling, the constants are its consequence |
| O2 | form is visible nowhere beyond the coach's sentence and the match in v1 |
| O3 | the radar shows MODULATED composure – it is the coach's read of today's her |
| O4 | the slump is a deterministic ACCUMULATOR, not dice; `seed:form:<week>` stays reserved |
| O5 | no direct injury→form link – the empty calendar already carries it, a link would double-charge |
| O6 | rivals carry no form in v1; the population cost is measured at F3 and ruled then |
| O7 | the sparring rungs and prices ship as proposals against his $50–80k/yr + travel research band |
| O8 | F1–F3 run after the committed pipeline |

⭐ **And round 42 #34 is what makes the order defensible rather than asserted.** F1's only reader is
composure. Before #34 a ±6-point slump was worth about **0.15 pp** of match win rate – a slump nobody
can feel, and the third decorative mechanic this round would have found. After #34 the same ±6 points
are worth several times that. **#34 → F1 → F2**, on the round's own measurement.

**5. THE CHEMISTRY WAVE'S FIRST TWO ANSWERS, the same day the spec was written.**

* **C10 – «согласен»: the anti-match is as FREQUENT as the click.** A game where good luck is rare
  and bad luck is common is not variable, it is punishing. The asymmetry the design needs is already
  there and it is in the SPEED – an anti-match accrues at −10 to −20%/yr against the click's +33%,
  because a click has to be able to finish inside a career or it is not a story, while an anti-match
  only has to be felt.
* ⭐ **C11 – the gauge carries the SIGN, and as a GRADIENT.** His design: «в положительном направлении
  заполнение от светло-зелёного до ярко-зелёного в градиенте, а для отрицательного от оранжевого до красного».
  It is better than the architect's own recommendation (one warning hue, filling the other way):
  a gradient carries TWO facts in one component – the direction is the hue family, the strength is the
  position inside it – so «going wrong» and «gone wrong» read without a number or a legend.
  ⚠ Three build constraints recorded with it, and they are accessibility rather than taste: the fill
  FRACTION must carry the sign too (red/green is the commonest colour-vision confusion), the neutral
  must read «nothing has happened yet» rather than «bad», and `--accent` stays the icon's so the two
  never compete.

## 17.09.2026 – THE SHEET HE WROTE IS APPLIED TO THE LETTERS ALREADY SHIPPED, AND THE CORPUS STAYS IN THIS ROUND

Fourteen rulings in one working day, most of them one line long. They are recorded together because
several of them only make sense against each other: he refused a trade, ordered a measurement,
wrote a terminology sheet, and then spent the rest of the day applying it to copy nobody had asked
about.

**1. C1a REFUSED, and the question had a false premise.** «При чём тут вообще стили и цены? у нас в
каждом тире 4 тренера (по 1 на стиль), коридоры их цен вообще не должны были измениться.» He is
right and the roster proves it: it is a **4×4 Latin square**, so «this tier has nobody for her game»
is impossible by construction. The 4.7% discount the wave offered was the price of a broken
invariant, not the price of variability. ⭐ The lesson is the architect's: a trade-off is only a
trade-off once both arms have been checked against the data, and this one had not been.

**2. F1: «меряй».** The shipped `G` was swept rather than argued, and the value the rule selects is
the value that shipped. Invariant 5 working as written.

**3. THE TERMINOLOGY SHEET, and it turned out to bind more than the strings it was written for.**
His copy review of round 43's drafts closed with a small table – one wording per meaning, and a
struck list: «avoid rotating between `professional operation`, `somebody across the net`,
`practice court`, `payroll`, `court on the road`, and `practice weeks` merely for variety. In
management copy, semantic consistency is more valuable than synonym variety.»

⭐⭐ **He then opened it wider himself** – «на основе него можно пересмотреть и существующие наши
письма может быть тоже» – and on being shown the sweep, ruled the repairs in: **«вроде ок»**, by
rule rather than by string. A scripted sweep found **26 live strings** that failed the sheet:
`professional operation` ×2, `payroll` ×6, the fare wording ×14, a hyphen where the house uses `–`
×5. All 26 repaired; the same sweep now returns 0.

⚠ **Two under-reports on the way there, both the architect's, both the same class.** The first list
was assembled BY HAND from what the copy pass happened to walk past – nine strings, of which the
sweep later found eighteen more. The first SCRIPTED sweep then under-reported in turn, because its
pattern read `one more fare|a second fare` and missed «the second fare» and «twice the fare». ⭐ The
fix that held: **write the rule from the sheet's POSITIVE wording** and flag everything that means
it without saying it.

**4. AND HIS CONDITIONAL WARNING CAME TRUE, in the direction he did not expect.** He had written:
«make sure the economy really charges per session. Existing language such as `Masseur – weekly
salary` would contradict this model if the underlying expense remains a flat weekly payment.» The
check runs the other way. The expense is NOT flat – **this round's own #4 made the masseur
per-session** – so the row misdescribes its model today. Both siblings are genuinely flat and their
rows are correct. ⚠ **Left as shipped**: a replacement was drafted for him and his word has not
arrived, and fixing something adjacent is not permission.

**5. «Меня устраивает» – `masseur` STAYS.** He had preferred `massage therapist` as clearer
contemporary English while scoping it himself («I would only change it project-wide, not in this
isolated event»). Offered as a project-wide pass, he declined it. The word stays.

**6. THE FIVE HYPHENS ARE TYPOGRAPHY – «да».** Repaired without per-string approval, because the
words do not change, only the glyph. ⚠⚠ **And this is the ruling that found the gate's own blind
spot.** Four Playwright locators matched an `aria-label` **by its hyphen**; `npm run check` does not
run e2e, so a one-character fix he had approved would have shipped four broken locators behind a
green `check`. Found by a manual sweep afterwards, which is exactly why the release rule runs e2e
locally.

**7. RUNG SET A, and the reason B lost is a rule from round 42.** Set B's three sentences carried the
measured 13 / 20 / 40 matchless weeks; set A says «takes a quarter / half / three quarters off the
rust». ⭐ A survives a re-tune of the ladder and B would have to be re-written with it – round 42
#46's rule exists to stop exactly that. His «рекомендую A – ок».

**8. R25's PRONOUN: «надо исправить», and the check ran opposite to the expectation.** His instinct:
«у нас вроде есть разделение тренеров на he/she в соответствии с картинками.» It is real – and it is
**HER** coach's: `ECONOMY.coach.roster` carries a `gender` per slot and `coach.ts` picks the first
name from `COACH_FIRST_M` or `COACH_FIRST_F` by it. ⭐ But **no other player has a modelled coach
anywhere** in `season/rival.ts` or `season/cohort.ts`, and R25's subject is another player's coach –
a person who exists only inside the sentence. There was no gender to agree with, so the pronoun was
a guess wearing agreement's clothes. ⚠⚠ **AND THE FIRST REPAIR MISSED A LINE – corrected 17.09, after the catalogue was emitted.** The
entry first said «the only two lines that held it». `deep`'s opener held a third («He barely spoke»),
and the check behind the claim was a CASE-SENSITIVE grep against a quotation that opens with a
capital. All three are repaired now, and the sweep that confirms it is case-insensitive.

**9. R17's GATE: «пиши гейт, давай сделаем, раз это возможно и дешево».** `SMALL_TALK_FACTS` held
four claims and `SMALL_TALK_FACT` is a total record, so the row could not ship while it named a
fifth nobody had written. ⚠⚠ **Two clauses and not the one the corpus proposed.** «The season holds
no event she is entered in next week» is true ALL WINTER – every off-season and college-freeze week
is empty by construction – so «I've got a completely empty week» would have been a worry in July and
a description of February. The kernel says «rest or an ABSENCE», and an absence needs something to
be absent from. ⭐ Inert on this branch and deliberately so: the engine ships 8 situations and the
document holds 43, so the predicate is pinned by its own mutation-verified tests rather than by a
caller.

**10. THE SEVEN FLAGGED LINES: «оставляй, если соответствует ревью и нашему тон оф войс».** All seven
stay. ⭐ The judgment he delegated was applied rather than waved through, and two are recorded with
the concern intact: R29's `fiery` space is a constructed inversion, which is the shape his own review
called AI-written, and R12's `space` converges across three of four voices in a corpus whose whole
instrument is one event in four voices. The nine invented domestic details stay without reservation.

**11. THE CORPUS LANDS IN ROUND 43, NOT 44 – «нет уж, доделываем здесь, дальше надо возвращаться к
отношениям».** The architect had recommended a round boundary on size grounds. Overruled, and the
plan is three steps with a gate between each.

**12. THE FRAME POOL, WRITTEN BY HIM THE SAME DAY.** Sixteen lines, eight per presence, with stable
ids – and **not** keyed on `subject`, which he settled by testing the most dangerous frame against a
piece of good news, a worry and an observation. ⭐ He corrected one of his own shipped lines in the
same pass: «already telling it» is not idiomatic, because one tells a story or tells someone
something, never a universal «it».

⚠ **`family-chat` stays open**, and the check made the reason sharper than the one he gave. He
flagged the channel's publicity. But there is no second parent and no sibling anywhere in
`WorldState` – the household this game models is the parent and her – so the phrase does not expose
the line to somebody, it **implies a somebody who does not exist.** That is R25's class of defect.

**13. AND HIS THIRD MECHANICAL RULING IS A SCHEMA MOVE.** «Живая карточка не должна поменять
`call-middle` на `voice-note` после сохранения, перезагрузки или расширения массива.» A frame
DERIVED from a purpose-scoped stream survives a reload perfectly – but a pool growing from 8 to 9
re-derives a different member for a beat already on screen, which is the second half of what he
ruled out. ⭐ So the chosen frame id must be **persisted** on `LifeBeatRecord`: v80 → v81 and the
full six-part move. Named here before the wave starts rather than discovered inside it.

**14. THE CATALOGUE IS 8 AND THE DOCUMENT IS 43, which he asked about directly** – «теперь
реализован? Если нет – то надо сделать». It is not. The shape already supports it (four voices are
four entries sharing an id, as `court-four` already does), so it is transcription rather than
redesign – but the eight live situations cannot simply be retired: `lifeLog` is append-only and its
`detail` re-renders from the pools, so a retired id leaves an old career's album unrenderable.
`LEGACY_SMALL_TALK_SUBJECTS` is the precedent for how they stay readable.

---

## 18.09.2026 – WAVE 7 OPENED ON HIS GO, AND THE FOUR WEDDING QUESTIONS ANSWERED IN ONE PASS

Round 44 merged and deployed in the morning (the deploy's own red – the birpc wall on
`coach-travel-edge-recent-schemas` – was cut a fourth time and merged as its own fix, PR #148);
his go for the layer: «отлично, всё смержилось и собралось. Забирай правки и поехали в новую
волну дальше». Wave 7 – the wedding, W1+W2 of
[the-wedding-and-the-children.md](plans/the-wedding-and-the-children.md), brief at
[life-wave-7-builder-2026-09.md](plans/life-wave-7-builder-2026-09.md). Later the same day he
answered the brief's §3 in one pass:

1. **The wedding's price and who pays – RULED OUT**: «я думаю как с подарками, никто и
   нисколько». The ruling landed while the bench was measuring the drafted $12,000 (0.2–0.3% of a
   mid-20s WTA wallet, 0/89 weddings over 20% – the numbers were on the table and closed the
   question rather than tuning it). The mechanic was removed the same day; the measured record
   stays in [the-wedding-2026-09.md](specs/the-wedding-2026-09.md) §3c. The wedding follows the
   gifts' law: no money mechanics, the day is bond and memory. ⭐ **And he corrected the record of
   this one on 21.09**, when the architect described it as his solo ruling: «нет, мы сняли вместе с
   твоими аргументами». It was a joint decision – the measurement and the argument were the
   architect's, the call was his – and the same shape as items 2 and 3 below, where the recommendation
   is visible in the quote and here it was not.
2. **A second tracked number for the spouse** – «Рекомендация: нет – согласен». His standing
   lives in the beats and the diary bands; `spouseBond` stays an append-only candidate.
3. **W1+W2 in one wave** – «Рекомендация: одной – согласен».
4. **The independent-life beat** (the spare key, 22+, narrative only) – «берем». Shipped as
   `'own-key'`, gated on the `independent` life stage rather than a raw 22 so a college diary
   never says dorm and front door in one week.

---

## 18.09.2026 – THE RECKONING, RULED: THE TOYS LEAVE «SPENT», THE BUSINESSES STAY, AND THE SCHEMA MOVE IS REFUSED

Six rulings on [the-reckoning-2026-09.md](specs/the-reckoning-2026-09.md), which shipped that
morning off his «$13M won against $83M spent» report and put five open questions back to him.

1. **Best rank – the persisted running minimum is REFUSED**: «достаточно лучшего ранга по итогам
   сезона, они у нас все есть». The reader that shipped stands; the residual miss it leaves (mean
   2.6 places, worst 6) is the gap he has chosen to live with, and it is not to be re-proposed. §4a
   keeps the refusal rather than deleting the proposal.
2. **«Won» is renamed** – «да, пойдет» on draft R46-3. The epilogue's first totals label becomes
   **«The family's share»**, because the figure is only the family's half of the prize cheques and
   the gross cannot be derived. The figure did not move. The rename is that label and nothing else:
   `ForkDialog`'s «The tennis has paid» and the album's prose are not the string he ruled on.
3. **Vacations STAY inside «spent»** – «да, восстановление же». Recovery is part of what the tennis
   costs.
4. **Tuition STAYS** – «капля в море, ни на что не влияет, пусть останется».
5. **Personal property's UPKEEP leaves «spent», and this reverses what shipped** – «вообще не про
   теннис, мимо (машины, дома, яхты, самолеты). Мне кажется это уже не теннис, честно говоря. За уши
   можно притянуть, но лучше нет.» §2b's «one imperfection, taken knowingly» is ruled CORRECT.
   Measured on the shelf of his own sentence: $6,360,802 of upkeep, 15.3% of that career's whole
   «spent», leaves it. No save retains a career total of upkeep, so it is replayed from the till's
   own arithmetic – exact to the cent over 1,349 weeks, with the one residual (a thing already sold)
   named rather than hidden.
6. **The brand and the academy count on BOTH sides** – «А вот бренд и академия вполне могут быть и
   расходами и доходами, здесь не вижу противоречий.» Applied wherever both sides can be seen: their
   income was always inside «earned», and the break-even WEEK arm now counts it in the numerator and
   an enterprise stage bought that week in the costs. ⚠ The CAREER arm is HELD at a proposal: it can
   see their cost and not their income (no save keeps a per-category career total), and charging one
   side alone stops the album's central page crossing at all for a family whose businesses earned
   $34,087,161 against $12,250,000 of cost. Closing it is a persisted accumulator – a schema move,
   and his call. §6.5.

And, from earlier the same day, on round 45 #3b's open question: **the spoken plus goes too** – «да,
потому что все числа по умолчанию положительные, а отрицательные как раз озвучиваются
дополнительно.» The coach row's accessible name now says «chemistry 33%» upward and keeps
«chemistry -33%» downward. [the-chemistry-2026-09.md](specs/the-chemistry-2026-09.md) §8c-bis.

⚠ Two asks are left as WRITTEN PROPOSALS with draft labels rather than built, both because they need
copy or layout he has not ruled on: the per-table best ranks his §4a sentence opens («можно даже все
ранги перечислить из каждого уровня чемпионатов отдельно» – R46-4/5/6), and the career break-even's
missing income term.

---

## 18.09.2026 – THE RECKONING RULED AGAIN: TENNIS ONLY, THE PORTFOLIO ON ITS OWN LINE, AND THE BEST RANK ON HER HIGHEST LADDER

He read [the reckoning spec](specs/the-reckoning-2026-09.md) a second time the same day, after the
six rulings above, and ruled four more. ⚠ **Ruling A of this sitting SUPERSEDES ruling 6 of the
one above it** – the entry above is left exactly as written, because it is the record of what he
said then.

1. **⭐⭐⭐ RULING A – the reckoning is TENNIS ONLY, and the family's portfolio gets a line of its
   own**: «давай оставим только расходы на теннис и призовые с тенниса тоже здесь. А отдельной
   строчкой напишем целиковый срез портфеля семьи по деньгам в кошельке и всем магазине на круг –
   это будет проще?»

   It is simpler in exactly the way he suspected: a portfolio is a **point-in-time read**, not a
   lifetime accumulation, so the persisted `careerTotals` field that held the career break-even at a
   proposal (ruling 6, §6.5) **is not needed and is not owed**. No schema moves.

   ⚠⚠ **«Spent» did not move one cent, and that is measured.** The brand and the academy were
   already outside it: `heldCents` folds every `assets` row with no family filter, so an
   enterprise's purchase has been excused by the same line that excuses a house since the fix
   shipped. Walked on `tools/album-money-probe.ts`, both arms, before and after – $10,445,355 and
   $9,997,902, unchanged. The one place ruling 6 was ever implemented is `captureBreakEven`'s WEEK
   arm, and both of its halves left together there. §7 of the spec.

   The new line is `fundsCents + holdingsCents` – the wallet plus every shelf row at value, the fund
   and the deposit included. ⚠ **Her own account is deliberately NOT in it**: he asked for «портфель
   **семьи**» and named two things, and `kidFundsCents` already has a row of its own. Flagged for
   him in §7c – if he means the household's whole worth it is one term and the «Her account» row
   goes. The label is a draft (R46-7, `Family's portfolio`).

2. **⭐ RULING B – the epilogue's first label loses its article**: «давай Family's share напишем?»
   He had ruled the rename this morning («да, пойдет» on R46-3) and spelled it himself later. So the
   row is **`Family's share`**, the figure has never moved, and no other surface follows.

3. **⭐⭐⭐ RULING C – the best rank is read on her HIGHEST ladder**: «делаем на высшей ступени из
   тех, на которых она была, если ушла после J – значит это высшая, если ушла с W – значит эта
   высшая. Остальные отдельно ниже можно написать или на отдельных слайдах до этого.»

   `bestRankEver` chose its table with `activeLadderOf` – where she is **now**. The two differ on
   exactly one shape of career: a girl who played the junior circuit, left it and never had a
   counting W result reads `domestic` once her ITF book decays out of the 52-week window, so her
   epilogue printed a NATIONAL standing over an international career. ⚠ `activeLadderOf` itself is
   untouched – Home's chip, the Stats tabs and the wrap-up card ask it «which table is hers TODAY».
   The album's page moved with the epilogue. His second sentence is **built in the engine**
   (`bestRankOn(world, track)`, all three tables, one fold) and **not built on the page**: one `<dl>`
   row becoming three is a layout decision at 375px and `Best rank` cannot survive the split without
   new copy. Both are his; drafts R46-4/5/6 stand. §8 of the spec.

4. **⭐⭐ RULING D – the capital cards' removal stands, and their three sentences are KEPT**: «окей,
   есть пролог, кто захочет – пропустит», and «а вот эти фразы можно использовать у нас где-то,
   например на экранах "мимо пролога", где есть этот выбор. Или вообще в самом прологе.»

   ⚠ **They were never lost.** «Top academies are within reach.» / «Smart choices, steady
   progress.» / «Big dreams, hard mode.» are the onboarding wizard's own blurbs and always have
   been – and the wizard IS «the screen past the prologue where this choice exists», reached only
   through the prologue's skip. What round 47 #12 deleted was a second copy of them on the
   epilogue. ⚠ «Или вообще в самом прологе» was **not** taken: the prologue's origin card carries
   three notes of his own, and replacing them is a wording change nobody asked for (and its typed
   invariant forbids a figure in a note, which the wizard's copy sits beside). Recorded verbatim
   under «kept for reuse» in [the strings table](plans/life-wave-7-strings-2026-09.md) §10.

And one WIRING job from the same session, which is a picture rather than a ruling: **the painted
bride is finally drawn.** `fem-euro-brunnet-adult-bride.webp` shipped with the art set, is the
reason the wedding's 23+ minimum was ruled on 11.09, and was referenced by nothing in `src/`; the
wedding's memory now draws it. ⚠ It joins a third union (`MemoryFace`), not `AvatarEmotion` – which
`avatarCropPath` is total over and may never be made to name a file that is not on disk – and not
`PortraitEmotion`, the five-band matrix, because the bride is painted for one band. The band
fallback is explicit and tested. No schema moved, no map lost its totality, and no new string was
written.

## 20.09.2026 – WAVE 8 OPENED ON HIS GO, AND EIGHT DESIGN QUESTIONS RULED IN TWO PASSES

He opened the pregnancy-and-return wave with «ветка `life/wave-8` режется от свежего main …
билдеры пойдут по T1→T11 с твоими гейтами между задачами», and closed every design question the
brief had raised across two sittings, so the wave started with §3 at NONE.

1. **The scope cut is W3+W4 now, W5 next** – «верно». The pregnancy fork and the return ship
   together, because a return with no price is the one thing invariant 5 forbids pretending; the
   child's ongoing texture is separately shippable.
2. **BOTH outcomes ship** – «да, обе»: the return, and «she does not come back» as an ending in its
   own right.
3. **The child has a sex and it is a girl** – «пол нужен, но мальчиков у нас пока нет, можно сделать
   заготовку, но пока будут только девочки». So the row carries `sex`, written LITERALLY `'girl'`,
   with **zero draws** – a constant is not a draw – and `seed:life:birth:<episodeId>` reserved in
   writing for the day boys exist.
4. **The protected rank is 12 entries / 156 weeks** – «наверное да, у нас тоже были исследования»,
   matching the real freeze his own digest records (3 years, since 2019, used by 50+ players).
5. **The ending is named `'family'`** – «мне здесь не принципиально», so the drafted name stands.
6. **Marriage is the door** – «это ок» on the architect's firm yes – and the census corridor
   15–30% of latched careers stands – «и это ок».
7. **⭐ The dynasty door NEVER closes on a childless career**: «я бы не стал закрывать эту дверь на
   совсем. Может игрок хотел династию, но за время его игры ребенка просто не случилось … Просто
   "роды случились после" – это тоже вариант». The census therefore prices the LIVED lineage, not
   step 9's availability.
8. **⭐ A mid-pregnancy divorce is ORDINARY LIFE, not a content branch**: «развелись и развелись,
   жизнь продолжается, да, будут эмоциональные последствия, но в целом, ничего необычного». The
   architect's drafted ×0 suppression died on this sentence, and the DECOUPLING law replaced it –
   the birth and the decision read `world.pregnancy` and never the episode's aliveness, proven by a
   structural pin that forbids the episode's own symbols inside those functions.

The wave shipped as v85 with two new keys and a third added mid-wave; the record is
[the handoff](plans/life-wave-8-handoff-2026-09.md), the questions
[their own file](plans/life-wave-8-questions-2026-09.md).

## 21.09.2026 – THE REVIEW PASS: THE STAIRCASE DENOMINATED, THE POSTPARTUM FLOOR, AND THE ALICE ARM

Reading the wave's questions file he ruled the review batch in one sentence – «да, деноминируем, и
Алисину руку тоже давай. Делай спеку на все эти обсужденные по результатам ревью задачи, я билдера
отправлю доделывать, потом финальный гейт» – plus the per-item passes below.

1. **⭐⭐ The comeback staircase is re-denominated in Elo** – «да, деноминируем». `comebackStages`
   became `−200 / −100 / −50 / 0` dElo, read as
   `factor = max(0.5, (C − dElo / SKILL_LAW.eloPerCore) / C)` off her overall(4), with the rate taken
   **BY IMPORT** and never as a copied `20.2`. ⚠ **It falsified the research's own second
   prediction, in the opposite direction** – small-first did not catch straight-back at 52 weeks;
   the gap WIDENED from 2.6× to 3.5×. The success ladder moved as predicted
   (12.5/54.2/66.7 → 33.3/86.7/93.3, bracketing the digest's ~40% at top-150), and the favourite
   curve did not move a byte. Measured on paired arms, no constant tuned to hide it.
2. **D5 – the postpartum window is never shorter than a break-up's** – «давай рекомендацию сделаем».
   The base moved −30 → −36; the per-grade scale stayed.
3. **E1/E2 – the birth painting ships and the album gets its page** – «да, получает, картинка теперь
   есть». The 2.0 MB jpg is a local, gitignored source; only the webp ships, and the bride was
   recompressed to pay for it.
4. **T7 is measurement ONLY** – the Alice arm came back as
   [research](research/the-unclosable-head-2026-09.md) with its levers **named and unmoved**:
   the median career ceiling is 63.3 against a `tourElite` floor of 67, and 0.0% of careers clear 77.
5. **Four strings passed per item in session** (C2–C5) and the diary band's eight lines passed
   21.09; they are the first strings of this layer that are not drafts.
6. **⭐⭐ «Small events first» has an END, and «only smalls» stops being offered** – his three yeses
   on the hybrid table, after his own reading of the ramp re-framed the whole A1 question: «если
   сольет все турниры в первый год, то в следующем автоматически будет играть более низкие, разве
   нет?» It does – the freeze is twelve entries spent ONCE, so the only lever the card ever had is
   WHEN. Measured on five arms over the same fifteen paired returns (spec §15.5): a hold of 26
   weeks takes rank (#117 vs #173), points at two years, top-100 (7/15) and the ONLY returns to her
   pause rank, conceding year-one points to straight-back. `ECONOMY.motherhood.smallFirstHoldWeeks
   = 26` moves a LABEL (`offReturnPlan`) and refuses nothing. Both card labels are his (P27/P28).
7. **⭐⭐⭐ The Alice arms resolved his question and found something else** – «и три руки по пункту 2
   тоже запускай». The court adds no core points (effective 64.9 against a raw 65.1), so the model,
   not the career, was wrong: it drew opponents from the top storey's band instead of the tier's own
   PERCENTILE band. Priced correctly, a 1000's strongest possible opponent is core **64.3 – weaker
   than the specimen** (she banks one in six; predicted ~8 in six seasons, measured 11), while a
   Slam's is **76.4** over seven rounds (predicted 0.24, measured 1). Nothing happened to her after
   nineteen; she over-performed both. ⚠ **The mechanism is a ruled constant and stays his**:
   `TIERS.wta1000.entrantPctBand[0] = 0.006` keeps the top ~11 out of every 1000 draw – his own hard
   cuts of 16.08 – and it is the one place that rule runs against the real tour, where the 1000s are
   mandatory for the top ten. Nothing moved. Arm 7 closed the last lever: a coached career reaches
   **96–98% of her own headroom by about twenty-two**, so the ceiling ROLL binds, not the growth.

## 21.09.2026 – WAVE 9 OPENS AND SHIPS: THE CHILD, AND THREE THINGS THAT TURNED OUT SMALLER THAN THE BRIEF

His go was one sentence – «коммить спеку в ветку и запускай пошагово всё без спешки и без
остановок» – on the wave-9 brief he had just ruled five items of. What shipped, and where the
shipped shape differs from the drafted one:

1. **The family wallet never feels the child** – «думаю, что нет, это её ребенок». The drafted
   weekly cost line (T1) was WITHDRAWN, not shrunk. With the wedding's price removed and the birth
   shipped without a fee, this branch now moves the parent's money exactly zero times, which sits on
   the seam round 23 #18 already built: her prize share is hers from eighteen, and the child is on
   the same side of that line.
2. **The travel calculus is `spirit` and not money** – his ruling, and the road is read from the
   seam that already answers it (the friends tile's band, which spouse-view's `road-stretch` also
   reads). ⚠ Measured at a MEDIAN 96 of the 156 «small» weeks paid – the wave's largest drafted
   number by effect, and his to rule with that figure in front of him.
3. **The repeat pregnancy replaced the scope brake rather than deleting it** – wave 8's own clause
   said W5 would, in those words. The second child has his digest's own later window and lower rate
   (28–38, 1–2%/yr) and a count factor so a third stays rare; there is NO CAP, by his ruling
   («пусть решает арифметика»).
4. **⭐ The resilience bonus is ROOM, not a gift, and it cost no schema move.** It raises her
   composure CEILING – round 42 #35's shape, re-used – so ordinary development climbs into it, and
   it is DERIVED from `world.children`, which cannot be applied twice. The brief had drafted an
   appended field and a v86; neither was needed. ⚠ The ceiling shape was chosen on arm 7's
   measurement (a coached career reaches 96–98% of her headroom by twenty-two, and the first child
   arrives at 24+), not on taste.
5. **The wedding bench's independence arm was healed, and the prediction that asked for it was
   corrected**: the fold was genuinely wrong, but its own career reaches «no latch» in 912 weeks, so
   it would not have mis-reported yet. The law now compares `rngMain` alone; funds and condition are
   reported beside it.

## 22.09.2026 – WAVE 10 RULED OPEN: THE DYNASTY, AND THE OFF SWITCH RULED AHEAD OF ITS STEP

PR #152 (wave 9) merged; his rulings on the next slice, from one exchange:

1. **Step 9 – the dynasty – is next**: «Шаг 9 следующим – да». The canonical spec is
   `docs/specs/the-dynasty-2026-09.md`, the builder plan `docs/plans/life-wave-10-builder-2026-09.md`;
   he dispatches the builder himself, with every measurement reflected in the spec («Пиши полную
   пошаговую спеку, а я билдера запущу и все замеры, всё отражай в спеке»).
2. **Temperament heredity is IN, benched**: «наследственность темперамента – можно и забенчить,
   мне кажется». One-axis lean (openness), drafted 0.65, distribution and the ±1.5 pp fairness
   corridor both measured before the number is anything more than a draft.
3. **⭐ The step-8 off switch is RULED, ahead of its build** – «давай нарулим, раз ты считаешь это
   хорошей идеей», adopting the architect's standing recommendation: the switch exists ONLY for the
   weight (step 8 – bereavement, and the pregnancy loss from the-months-before-she-says when built);
   it is set at new-career creation; everything else ships with no switch; for the weight the
   creation flow ASKS rather than presets. Changeable later in settings, both directions; turning
   it off stops NEW weight events and never deletes lived state. The flag itself is step 8's schema
   move, not wave 10's – this entry is the ruling the build was waiting on.
4. **The 28 diary lines are CLOSED**: «ревью было, мы внесли правки, этого пока достаточно».
5. **The match-grain poise measurement is approved**: «не возражаю» – wave 10 carries it as T8 and
   the result lands in the-child spec's ledger.
6. **The four recompressed staff portraits await his eye** (found uncommitted in the checkout,
   −36 KiB against a 3 KiB install headroom; pairs sent to him 22.09) – swap only on his word.

## 22.09.2026 – THE THREE OPEN ITEMS OF WAVE 10, RULED IN ONE EXCHANGE

The morning entry left three marks; all three closed the same day:

1. **The mother's four strokes are IN** («звучит интересно, давай попробуем реализовать») – after
   the architect's explanation of §5c-applied-to-the-mother: in the dynasty the parent is a person
   the game KNOWS, and four strokes of her – a habit, a professional eye, a friction from her own
   scars, a trace in speech – licensed off the inheritance block's facts, keep the new career a
   continuation of the story rather than a new game plus a wallet. T6b of the wave, all strings
   DRAFT for his review.
2. **⭐ The news floor is IN, by his word on the recommendation** («давай по твоей рекомендации») –
   a recorded amendment to his own D1 (14.09, standing-not-fame): a dynasty daughter whose mother
   was herself `known` starts at a `noticed` floor from week 0. Fame from birth is priced as a
   COST – the press arrives years before the ranking does – and `known` stays earned by her own
   rank alone. T5b of the wave.
3. **The four support portraits landed** («а, тогда да, давай оптимизируем, кинь в эту же ветку
   волны») – the architect's own commit on `life/wave-10`: 448×624 → 368×512, −36 KiB, the floor
   arithmetic re-derived and green, install headroom ≈39 KiB for the wave.

With these, nothing in `docs/plans/life-wave-10-builder-2026-09.md` is conditional – he dispatches
the builder («я готов билдера отправить»).

## 22.09.2026 – WAVE 10 CLOSES ITS TAIL: «по 2-5 всё да, делай как рекомендуешь»

His one line ruled the four open items of the review exchange, and all four landed the same day,
the architect's own commits:

1. **The birthday is the record's, not the door's** – no age on the door («нам всё равно сколько
   лет её ребенку»); the block carries the real birth dates («мы можем где-то у себя сохранять
   день и месяц рождения для подлинности истории в династии»), derived from the recorded weeks
   through the one calendar; one recorded daughter locks the identity card's date, two or more open
   his choice («давать пользователю выбор из этих двух-трех дат»), the epilogue variant stays free.
2. **The skip stays, and the wizard learned the block** («вот это хороший вопрос … можем ли мы
   как-то здесь что-то сделать, чтобы скип остался» – the architect's recommendation taken): the
   skip branch carries the same deviations the prologue's identity card does, so skipping the
   childhood keeps the line and skips only the walk.
3. **The ten logo PNGs left `public/`** («да, много, согласен») – they were draft exports nothing
   references (the app's logos are tracked SVGs; the PWA icons are their own five tracked PNGs, the
   only raster the platform requires); moved to `design/logos/`, out of every build and precache.
4. **The birth art re-save reverted** («я вроде ничего не менял») – the on-disk copy was a heavier
   re-encode of the same 512×512 picture, byte-different and eye-identical; the committed original
   stands.

The middle wealth band's emptiness was re-measured on a sound instrument the same day (spec §8
row 3): structural, not sampling – kept as shipped, his «а я не очень понял в чем проблема» read
as the answer it is. The one-clause college-mother floor stays offered, unbuilt.

## 22.09.2026 – WAVE 11 RULED OPEN: THE WEIGHT, HIS FIVE «ДА» IN ONE LINE

Wave 10 merged (PR #153); the layer's last step opens on «да по всем пяти, режь ветку и пиши
спеку, а я билдера запущу». The five, as asked and answered:

1. **The switch back-fills OFF for migrated saves** – nobody asked them at creation; the weight
   does not arrive uninvited mid-career, and the settings row is the door for a player who wants
   it. New careers are ASKED at creation (the 22.09 off-switch ruling, now built by this wave).
2. **The hidden-window loss builds BOTH branches** – open tells; private is silence, and the
   `deep` girl may not tell him at all: the parent learns from the absence of entries.
3. **His 11.09 funeral numbers enter as DRAFTS** – 0.08%/week from the adult rung, spacing ≥156,
   hard cap 2, `seed:life:loss:<week>` – the bench confirms the corridor, his word finalises.
4. **The deceased is UNNAMED in v1**, mechanics and copy – the fridge-pool grandmother collision
   stands until named kin are licensed off live-kin facts, which is its own later work.
5. **«Рано» beside a loss stays mechanically unlinked** – the boundary law holds (nothing the
   parent does reaches either hazard), the player draws his own line, and the album does not
   editorialise. Honest drama without a lying mechanic.

Canonical spec `docs/specs/the-weight-2026-09.md`; builder plan
`docs/plans/life-wave-11-builder-2026-09.md`; he dispatches the builder.

## 23.09.2026 – THE WEIGHT'S THREE WORD-QUESTIONS, RULED IN ONE LINE EACH

On the wave-11 review's carry («1. новые 2. твоя рекомендация 3. нейтральный жизненный»):

1. **The four extended announcement quotes STAND** – each now carries its own window (sunny «I have
   barely sat on it», fiery «I did not wait to be sure», quiet «I have known a while», deep «I have
   known a long time, and I needed to know what I felt about it first»). The wave-8 originals are
   superseded; the narration stays untouched because the parent cannot see a window he was never
   inside.
2. **The bereavement card keeps ONE unpriced answer** («Say you will come») – the architect's
   recommendation adopted: a loss is an event, not an exam for the parent; priced alternatives can
   be added later if playtests ask for a choice, with his words and his prices.
3. **No dedicated glyph for the bereavement** – «нейтральный жизненный»: the answered feed row is
   wave-2 `'info'` machinery and carries no mark by design, and anything of this kind that ever
   reaches a `'life'` row wears his standing white-heart fallback. `KIND_PICKS` stays empty for it;
   nothing was built, which is the point.

## 23.09.2026 – WAVE 12 RULED OPEN: THE PARTING, THE LAYER'S CLOSING WAVE

Wave 11 merged (PR #154). On the architect's leftover inventory he ruled the closing wave open,
one line per question:

1. **The quiet divorce, tied to what already watches her** – «вот это вообще да, но может тоже
   на темперамент и известость как-то завязать? люди же могут узнать, что развод случился».
   Answered in the spec: the tie already exists – openness prices the leak, standing prices the
   booth – and the wave adds words to that machinery, not dials. No cents and no claim-beats; the
   wedding's «никто и нисколько» extends.
2. **The album line** – «можно»: one neutral milestone through the two-surface idiom; the album
   settles nothing.
3. **Her voice at the fork** – «голос интересно звучит, предложи что-то». The architect's
   correction on the record: the surface was BUILT by wave 2 (the beat before the fork, the
   congruence delta on the deed), so the 22.08 pause note closes; the proposal on his invitation
   is the fork-aftermath scrap (spec §7), flagged and strikeable at dispatch.
4. **Named kin** – «именования пока не будет»: the 22.09 ruling stands, out of the wave.
5. **The college shelf** – «вообще не понял, распакуй»: unpacked in spec §12, left OPEN, not in
   the builder's scope until ruled.
6. **The pension boundary** – «ок наверное, на пенсии у нас игры вроде и нет»: recorded as the
   structural boundary it already is (episodes tick only inside a played week).

Canonical spec `docs/specs/the-parting-2026-09.md`; builder plan
`docs/plans/life-wave-12-builder-2026-09.md`; the waves 10–11 strings tables are the architect's
own deliverable inside the same wave. He dispatches the builder.

## 23.09.2026 – WAVE 12 REVIEWED: TEN ONE-LINERS, AND THE STRINGS REVIEW APPLIED IN-WAVE

The builder's report brought eleven questions; his answers, one line each:

1. **The strings** – a full review pasted in place of a pass: four structural findings (the
   unreachable roof variants – the latch needs 23+ and independence begins at 22; the aftermath
   framed honestly as occasional texture; the news row's second clause claiming an emptied life;
   lines inventing counts, rooms, boxes and match times) and replacement sets for her voice, the
   middle answers, the diary, the aftermath and the booth. **Applied the same day** (2ef9d0fb +
   739797c5): the corpus went 38 -> 34 (the her-line presence axis collapsed to the reachable
   channel), every row now carries `HIS REVIEW APPLIED 23.09 – awaiting his final pass` (wave 9's
   convention), and the roundtrip pin was re-aimed and re-mutated both ways.
2. **The divorce card's listen-arm stays silent** – «давай оставим рекомендацию пока, но в беклог
   надо закинуть, и заодно проверь что мы еще откладывали до этого, чтобы не потерялось» – the
   layer's parked list consolidated into now-next-later.md «Later» the same day, every line
   sourced.
3. **Two rows on one week stand** – «ок».
4. **The mirrored answer prices stand** – «давай оставим, я попробую обратить на это внимание».
5. **The shock row -27/-42 stands** – «наверное да, не знаю пока на что и как это влияет вообще и
   должен ли он быть вариативным у разных темпераментов» – answered in place: the two columns ARE
   the temperament variance (steady/intense read through `perturbationScale`, the intensity axis),
   so the intense voices already take -42 where the steady take -27; no third dial exists to add.
6. **`DIVORCED_WEEKS = 8` stands** – «ок, по рекомендации».
7. **The fork aftermath stays** – «ок неверное» [наверное], with the review's answer-agnostic
   lines and the honest-texture framing.
8. **No divorce glyph** – «не уверен, что будет везде корректно отображаться, давай пока так
   оставим»: the standing per-kind-marks deferral (the 🤍 v1 ruling, T9's discriminator)
   refreshed for `'divorced'`.
9. **The college shelf** – «давай распакуем?»: unpacked again in chat. AND a new design question
   opened in the same line: college as PLAYED content – «я в интернете видел видео типа "10
   любителей против #1 из лиги колледжа", будем ли мы строить как в прологе отдельную сетку на
   колледж и отдельно как-то там регистрировать в нашей истории все успехи и проходы оттуда?» –
   under discussion, nothing ruled, the current truth written up for him (the yearly
   `CollegeLeagueRun` with rounds is persisted since v56; no walkable bracket, no album page).
10. **No tuning before play** – «пока не крутим, надо играть»: row 2's corpus stays n=88 and
    every drafted number stands until the playtest.

## 23.09.2026 – THE COLLEGE SCENE RULED OPEN, AND THE GRADUATE'S SHELF RULED IN

On the architect's unpacking (the parting's §12 and the college-content answer), three lines:

1. **The floor** – «Предложение в одну строку: концовка-колледж даёт полку не ниже "середины" -
   ок». The parting's §12 closes RULED: a career whose standing ending is the college one reads
   no lower than `middle` at the dynasty door. Built as the college scene's T1, with the dated
   addendum on the dynasty spec's §8 row 3 (the middle band's structural emptiness ends for the
   college route).
2. **The wave** – «Вместе — аккуратная волна "колледж-сцена", M. если скажете "да" — распишу
   спеку тем же порядком. - да, сделай пожалуйста». Canonical spec
   `docs/specs/the-college-scene-2026-09.md`; builder plan
   `docs/plans/college-scene-builder-2026-09.md`; branch `college/scene`, stacked on the open
   wave-12 head. The wave: the bracket block on the year card (the kept match rows get eyes), the
   album book's college lines, the handover's `collegeTitles` with the booth's college-champion
   line (v89, the one schema move, strikeable whole at dispatch), and the floor. Zero new RNG,
   zero new simulation, no money and no points for the league – the standing ruling holds.
3. **The wave-12 PR is his now** – «Я отправил реквест на проверки»: he opened it and runs the
   checks; the architect's handed body stands.
## 23.09.2026 – THE CANCEL SHARE: «ОСТАВШИЕСЯ, ДЕЛАЙ»

The gameplay-video session found `shootCancelCents` dividing the cheque by `shootCount` – the
per-year figure wearing a total's name – so a three-season paper refunded half the campaign for
one cancelled shoot of six (the defect note names the repro; the architect verified it in
source). On the architect's fork – divide by all booked weeks or by the remaining – he ruled
**«оставшиеся, делай»**, and the repair reads the ruling's own principle exactly: the divisor is
the PAPER's list (`shootWeeks.length`), where delivered weeks never stop being counted, so the
share is the signature's fraction and the delivered shoots' shares stay with the family. The
one-season papers – the mass case – do not move at all (measured ratio 1.000 on every cell);
multi-season refunds shrink by exactly the season count. Canonical spec
`docs/specs/the-cancel-share-2026-09.md`; branch `fix/shoot-cancel-share`, stacked on wave 12's
head; the repeat-cancel drift and the no-list fallback are stated law, pinned in the suite.

⚠ Found beside it: `tools/ad-shoot-bench.ts` is runtime-rotten on today's engine (typechecks,
crashes at startup – nobody ran it since the ad system moved underneath it across rounds 34–44).
Spun off as its own task rather than repaired under this fix; the cancel-share sweep lives in its
own `tools/cancel-share-bench.ts`.

## 23.09.2026 – THE BENCH ROT RIDES THE SAME BRANCH: «ИНАЧЕ ПОТЕРЯЕМ»

On the spun-off card for `tools/ad-shoot-bench.ts` he ruled it back into the fix branch – «и
карточку с гнилью бенча туда же докинь пожалуйста в эту ветку всё таки, иначе потеряем» – and the
card was dismissed as superseded. Two rots repaired, both pre-dating the cancel-share fix: the
signed paper read as «the first ad row» (the portfolio and the sixteen-year letters put unsigned
letters in front of it), and §2's counters still policing the pre-P9 law (20,079 «off-season» /
7,539 «adjacent» on the first repaired run – all of it the winter window working as ruled).
Re-run green: §1's racing arm measures ~-6 condition per shoot week again; §2 reads zero
violations P9-aware, with 100.0% of signature landings in the winter window – recorded in
`the-cancel-share-2026-09.md` §4 with the observation that a signature shoot now practically
cannot clash with a tournament (winter holds no entries), which is his to weigh, not a defect.

## 24.09.2026 – THE COLLEGE SCENE IS BUILT, AND TWO OF THE SPEC'S PREMISES WERE MEASURED FALSE

His two rulings of 23.09 both shipped on `college/scene`: the graduate's shelf reads no lower than
the middle, and the championship that already plays got its record in the album and the handover
(schema **v89**, `motherCareer.collegeTitles`, the ladder's first back-fill nested two levels inside
a nullable record). Six tasks, the spec and the strings table pinned both ways.

⚠⚠ THE WAVE'S OWN FINDING IS THAT A SPEC WRITTEN FROM A READING ASKS FOR THE WRONG THING TWICE, and
both were caught by measuring the branch head before a builder was briefed
(`docs/plans/college-scene-rulings-2026-09.md`). **The bracket §3 asked for what shipped on 22.08**
(`1356712f`) and nearly had a builder delete the Watch control he has been pressing since August.
**The floor §2 guarded a state with no producer** – all three `type: 'college'` latches carry a
return week, `finishCollege` removes the latch at graduation, and the dynasty door opens only where
there is none – so the clause reads THE DEGREE (`finishedTheCourse`, the album's own gate) and the
spec is corrected in four places, each dated. Two smaller ones the same way: there is no college
chapter in the album (five bands; the lines are the `graduated` sheet's checklist), and the booth's
student register sits INSIDE the shipped licence rather than widening it, because `lineageLicensed`
carries a ruling that a college-fork mother licenses nothing.

⚠ AND THE ALBUM'S RECORD WAS BUILT AND DROPPED BEFORE THE REPAIR: the note asked its sheet's LEAD
frame for the checklist, and `portraitStage` puts 17–22 in one band, so one junior title erased all
three college rows. Measured, then fixed by asking the sheet. «Captured is not surfaced», again.

⚠ THE CHAMPIONSHIP ROWS HAVE NOT FIT A PHONE SINCE 22.08, and nobody knew because the shared fit
helper charges a control declaring neither `nowrap` nor `min-width` **nothing at all**. Measured in a
real browser over the card's own markup, CSS and font: 296.1px demanded of 291.0px, 11 of 211
surnames overflowing the quarterfinal row on straight sets and **129 of 211 after a retirement**
(`ret.` costs the score span 22.3px); at 320x568 every surname overflows. Nobody is stranded – the
row cannot wrap, so the name gives way through the ellipsis and the control never moves – so it is
legibility, it is NOT fixed, and the six candidate repairs are priced for him without one being
picked. The helper itself is a separate card: its blast radius is the whole component suite.

MEASURED (`tools/college-scene-bench.ts`, 24 careers walked through the fork and out): the floor
holds on 19 of 19 graduates and moved 0 of 24 control careers – **and it is nearly inert, which
contradicts the parting's §12 premise**: the graduates' own accounts map to 17 wealthy / 1 middle /
1 working, so the clause lifted ONE career of nineteen. She goes back on tour and she earns. Row 2
came in at **36.4%** of championship years won against a predicted 15–35%, flagged not smoothed, with
two thirds of college careers holding a title – a balance fact, his, and question 7.

⚠ A SECOND ROTTEN BENCH, REPAIRED ON THIS BRANCH ON HIS OWN 23.09 RULING («иначе потеряем»):
`tools/college-year-content.ts`, the instrument round 24's championship item was measured in, printed
**1 college year against its own header's «3 careers × 4 years»**, `min Infinity max -Infinity`, 0.00
watchable matches – and exited 0. Round 26 #6 put the championship behind a reveal `resumeFromCollege`
refuses to spend a year over, and no tool answered it. Repaired through the player's own two doors as
one shared helper (`tools/_reveals.ts`): 9 college years, tournaments per full year min 1 max 2, and
**3.11 watchable matches per year** against the 0.71 the championship was built to raise. ⚠ The class
problem is named rather than fixed: `check:tools` typechecks every tool and nothing RUNS one, so an
instrument can stop measuring and the gate stays green.

His seven questions are in `docs/plans/college-scene-questions-2026-09.md`, each priced, four
answerable with a letter.

## 24.09.2026 – «А ВОТ ЭТО ЕЩЕ ДИКИНЕШЬ МОЖЕ БЫТЬ?» – THE FIT HELPER'S BLIND CONTROL, ON THE SAME BRANCH

His answer to question 6 of the college wave, and the same ruling he gave the bench rot the day
before: the `fits.ts` card rides `college/scene` rather than a wave of its own.

MEASURED FIRST, which is what the card was for: **88 calls through the fit helpers across 9 files –
62 declare `nowrap`, 2 a `min-width` (both also `nowrap`), and 26 declare NEITHER**, nine unique
shapes in six files. Four of the nine were billed **0.00px for their whole label** – three staff-seat
names and the **Watch** control the college row's whole measurement turned on. Rule A (charge content
that cannot wrap) moves 19 charges at 7 of 21 assertion sites and reddens nothing; rule B (the longest
word, always) moves 25 at 10 sites and also reddens nothing, but is not free – it bills six labels
that genuinely wrap – so A shipped.

⚠ THE REFINEMENT WAS MEASURED, NOT REASONED: a browser breaks after a hyphen, so charging a whole
whitespace-free token would OVER-count (Chromium: a hyphen splits 79.7 of 158.9; so do the en/em/figure
dashes, the soft hyphen, ZWSP and `?`; the non-breaking hyphen, `/`, `,`, `.`, `:` and `)` do not). The
rule charges a run with no break opportunity and records the set with its provenance. The floor holds:
0.57–0.91 of the browser's width on every element in the census.

⚠ THE PROOF IS THE MUTATION ARM: with the repair a 300-character unbreakable token reddens 9 seat
assertions; without it all 26 pass, and three of four other census sites are INVISIBLE to the
un-repaired helper. The college row's pinned deficit did not move (296.078125 of 291.0) and there was
no double charge to undo – that file bills each span once from browser-measured constants.

⚠⚠ AND A CLAIM IN THAT HELPER'S OWN HEADER WAS WITHDRAWN WITH A DATED NOTE, because the same pass
falsified it: «a red verdict from an under-counting model is therefore always true». The `nowrap` arm
bills a space and a narrow `.`/`–` at the AVERAGE advance, so `.rubber-who` measures 171.08 modelled
against a browser's 166.47 (1.028; «Semifinal» 1.021). The direction is FALSE RED and never false
green, so nothing gated is unsafe – and the arm is deliberately untouched, because charging per glyph
is a re-fit of `ADVANCE` with its own census. That is its own card. A helper whose header claims a
property the same wave measured false is the «unable to fail» family, and this repo has a long memory
about it.

⭐ The reconciliation pin was re-cast to assert the DIRECTION rather than the number – the shared
model's demand for that row is strictly below the browser's – so a later re-fit that stays a floor
cannot falsely redden a college test, and one that overtakes the browser reddens correctly. Proven by
moving `ADVANCE`: green at 0.47 and 0.50, red at 0.52 (the row) and 0.90 (the span).

## 24.09.2026 – THE ADVANCE IS RE-FIT PER GLYPH, AND ONE CONSTANT TURNS OUT TO HAVE BEEN TWO

The card that the entry above left standing – «charging per glyph is a re-fit of `ADVANCE` with its own
census» – built and measured on the same branch, on the same ruling.

⚠⚠ THE RULING UNDER THE CARD, AND IT IS THE FINDING THE CARD DID NOT CONTAIN: `ADVANCE = 0.47` had TWO
readers whose conservative directions are OPPOSITE. `demandedWidth` reads it for WIDTH, where a bigger
advance is a FALSE RED; `lineCount` reads it for HEIGHT – it feeds `stackChildren` -> `boxOf` -> every
height assertion in the file, including `measureDialog` and `assertDismissReachable` – where a SMALLER
advance means fewer lines, a shorter modelled card, and a dialog that does not fit PASSING, which is
round-20 #3 itself. So the obvious move, making the model narrower and more accurate, is the dangerous
direction for every height verdict in the suite. **Two constants with two names** (`LABEL_ADVANCE` +
its table for width, `WRAP_ADVANCE` for height), each docstring stating which way its own conservatism
runs. The counterfactual, measured rather than argued: give `lineCount` the accurate per-glyph model and
`TourBriefingDialog`'s modelled floor drops **1015.3 -> 923.6px** against Chromium's real 1078.1 – from
0.94 of the truth to 0.86, every height verdict 9% laxer.

THE HEIGHT ARM DID NOT MOVE, AND THAT IS A DIFF RATHER THAN AN INTENTION: the helper was instrumented
behind an env flag, the whole component project run before and after, and the 3,520 `lineCount` records
and 261 `measureDialog` results came back IDENTICAL, 0 on either side. ⚠ And the prior question – is the
under-counting height ALREADY producing a false green – was answered before anything was touched, as
arithmetic: all 261 calls re-scored with `contentFloor` multiplied by each of 107 factors from 1.00 to
100, **0 calls cross between green and red**. The cap is why (of the 261, 0 are the one shape whose
verdict could turn on the content floor).

THE WIDTH CENSUS: **76 charged calls, 32 distinct labels, 8 files**, all Manrope at 10–14.5px and
weights 400–800, each measured in headless Chromium over the repo's own `src/style.css` and
`manrope-var.woff2`. Before, 5 of 32 were OVER the browser (max 1.043); after, **0 of 32**, min 0.552
median 0.798 max 0.875. The table is the MINIMUM advance across the ten faces the app asks for, rounded
down – 0 over-charges over 195 glyphs x 10 faces. ⚠ And the card's guess was wrong about the dash: `–`
advances 0.540 in Manrope, WIDER than the average, so the false red on «Quarterfinal – C. Ostergaard»
was its two spaces and its `. l i t f r`, not its dash.

⚠⚠ A FULL PER-CHARACTER TABLE WAS MEASURED AND REFUSED: **NOT A FLOOR.** A shaped run is narrower than
the sum of its glyphs' advances, so charging each glyph its own advance comes out OVER the browser on
**46.5%** of the census's 749 Manrope strings – up to 2.96% from kerning alone («Rubber 1 – P. Kovac»
113.68 modelled of 110.42 measured) and **73%** on a two-code-point flag that shapes into one glyph.
Keeping it a floor needs a ~0.58 blanket haircut, which throws away what it bought. The card's own
premise – «a per-character table is exact for the strings it covers» – is therefore false against a
shaping engine, and that correction is in the helper's header in those words.

⚠ THE PRICE, NAMED: the floor moves DOWN, median **0.918 -> 0.798** of the browser. A guard at 80% of
the truth catches a row that overflows by more than ~20% of its text where the old one caught ~8%, and
`assertInlineRowFits` has no height cap behind it. So the blind band was measured too: every assertion
row that reaches a charged label, re-scored with the browser's width substituted (32 rows) – **0 where
the model passes and the browser would fail**, and **1** that passes by less than the model's own error
(`round26-span-gate-ui` at 320x568: 52.5px modelled slack, 20.1px browser slack, 32.3px error).

⚠⚠ AND ONE ARM STOPPED BEING RED, WHICH IS THE INTERESTING DIRECTION – RE-AIMED, NOT SILENCED.
`round26-span-gate-ui`'s mutation proof (give the span pill the week button's own `min-width: 206px`)
reddened at 375x667 on the CTA's TEXT charge, which the re-fit lowers by 12.5px against 11.6px of
margin. The browser says the mutated bar needs 357.3px of 343 – **14.3px over, so the row has not
started fitting**. The helper's red moved to 320x568 (same 206px, 54px over) and the 375 claim is now
asserted from a browser-measured «Training week» (91.296875px) instead of the model's, with the date and
the numbers in the file.

⚠⚠ AND THE WITHDRAWN CLAIM STAYS WITHDRAWN. «A red verdict from an under-counting model is therefore
always true» was not restored, not even in the narrower form «true for a run whose glyphs are all in the
table» – because that was measured FALSE: over 2,886 table-only strings x 10 faces, **167 of 28,860
comparisons are over**, up to **1.556** (Manrope shapes «--» into ONE 0.540em glyph where the model
charges 0.840; «".», «.1» and their kind run 22–47% over). What the header claims instead is exactly
what was measured: under the browser on all 32 labels the file charges today, never able to charge more
than the model it replaced, and NOT a universal law – with the fallback and shaping named as the two
reasons, and the note that 0 of the 32 census labels are all-narrow.

⭐ The follow-on is ruled to its own card, not this branch: browser-measured label constants
(`MEASURED_PX`'s pattern, now proven twice) on the thin surfaces, with its own per-surface census.

## 24.09.2026 – THE COLLEGE WAVE'S SEVEN, RULED IN ONE LINE: «ПО ТВОИМ РЕКОМЕНДАЦИЯМ»

«по всем вопросам делай по твоим рекомендациям. жду финальный гейт и ПР по скиллу» – the blanket
over the wave's question list, materialised as:

1. **Q1, the floor reads the degree** – A, as built. 2. **Q2, the booth licence** – A, unchanged;
the student line stays texture inside it. 3. **Q3, the album's exit line** – B: «Went out in the
Quarterfinal», the long form the card's own `leagueNote` already speaks; album, doc row, rendered
examples and three pins re-aimed together. 4. **Q4, the phone fit** – the architect's lane built:
the retirement mark drops its period (« ret», ~3px on every ret row), the pill's tracking goes
(exactly 5.0px back to the surname – the worst straight-sets row falls from 5.078px over to
0.078px, sub-pixel, and the «Lost» quarterfinal flips to a fit), and at 320-class widths the pill
swaps to a glyph visually while keeping its accessible name. 5. **Q5** – A: the video session's
files stay its own; this branch committed none and its gates ran in a clean worktree. 7. **Q7,
36.4% of years titled** – A, left: the call-up ladder reads the result, and the field's
no-scaling law stands. The second finding (the floor is nearly inert – graduates return and earn)
is accepted as measured.

⚠ AND THE RULING'S MUTATION RUN FOUND AN INSTRUMENT GAP: restoring the tracking left every pin
green, because the demand side reads `MEASURED_PX` (browser constants) and nothing tied the LIVE
cascade to the recipe the constants were measured under – a style drift desyncs the registry
silently. The missing half is now a pin (`the pill's LIVE cascade matches the registry's recipe`),
mutation-verified red-then-green.

## 25.09.2026 – THE RIG WAVE'S FOUR, RULED IN ONE LINE: «ПО СВОИМ РЕКОМЕНДАЦИЯМ»

«сделай по своим рекомендациям пожалуйста и жду твой гейт финальный и ПР по скиллу» – the blanket
over the wave's question list, materialised as:

1. **Q1, the outgrown tooltip** – A, as shipped: his fragment leads where true, the engine's
   sentence follows; where no finish exists the engine speaks alone.
2. **Q2, the reader hears the chip** – A, built: the engine's sentence folds into the spoken name
   (the `locked` arm's idiom), the finish letter FIRST where one exists – composed at the chip's
   build site, the one place that knows `best`. Guarded by its own case with the drop-the-spread
   mutation run red-then-green.
3. **Q3, the feed filter** – C, built: the TABLE half (`paysIntoHerTables`, `FEED_TABLE_SLACK`,
   the `activeLadder` input) removed with its 181-snapshot zero-diff measurement recorded at the
   site; the AGE half stays as form A. The A/B trap is now its own guard – an oracle-open club
   draw under a `wta` ladder must reach the screen, mutation-verified. The spec keeps both
   records in order (the 24.09 keep-analysis, then this ruling).
4. **Q4, the paused match** – A, as shipped: a pause is «I have looked away», the platform's idle
   timer is the authority then.

## 26.09.2026 – THE PRINCIPLES REVIEW RECEIVED: TWO P0s CONFIRMED, SIX WAVES PROPOSED, NOTHING LAUNCHED

His ask of 26.09 («полное комплексное мультиагентное ревью проекта на всем принципам
программирования … находки, предложения по улучшению, оптимизации») was run against `03d92221`
as briefed – read-only, a shared serial baseline, eight lanes, independent verification – and
returned 65 written findings: **2 P0, 8 P1, 49 P2** (`docs/review-principles-2026-09-26/`).
Taken in by the architect the same day (`docs/review-codex/14-principles-review-response-2026-09-26.md`):

- **Every P0 and P1 re-verified in code before a verdict.** D-01 («Restore previous» overwrites
  the true previous generation after 15 of 41 store mutations) and C-06 (a knock on the college
  departure week soft-locks the career – the probe reproduced here, 3/60 and 2/30 on the same
  seeds) both stand; the 13 e2e fixtures hold neither state.
- **Verdicts:** the review's six waves adopted with four modifications (the rung ratchet stays
  until the memo is proven on a runner; A-06 and H-08 become forward rules rather than sweeps;
  A-02's bytes belong to G-01), one refutation accepted (G-06, covered by his ruling A), five
  refuted leads recorded as Rejected rows in `docs/backlog/the-quality-rig.md` (22–26), the
  waves as rows 16–21.
- **H-09 is the architect's own call** under the 21.09 delegation of `CLAUDE.md`: option (b), the
  incident narratives moved verbatim to `docs/context/`, inside the same 22k budget.
- **Nineteen decisions and three questions wait on him**, each with a recommendation. ⚠ **Nothing
  launches before his approve** (the intake's gate); W1 carries both P0s and goes first.

## 26.09.2026 – THE PRINCIPLES FIX RULED OPEN: «ПО ТВОИМ РЕКОМЕНДАЦИЯМ», ALL OF IT

His go on the intake of the same day: «сделай пожалуйста полноценную пошаговую спеку для билдера на
починку всего по твоим рекомендациям». Every choice the intake left open is settled by its
recommendation: C-06 (a) no knock on the departure week; B-01 (a) the college year pauses for a
blocking beat; C-07 (a); E-01 (a) the header reuses the pills' phrase (DRAFTs); B-03 (a) «Not open
yet»; E-04 (a) the engine's sentence; E-02 (a) the layout is the preset's; A-05 (a); unknown
answers refused; D-02 keeps its text; D-07 option A; H-04 O1; P4 finished (A-04 a) and the barrel
frozen (A-03); dormant archival tools out of `check:tools`; the world map stays committed; B-08's
unreachable roof cells collapsed. Builder plan: `docs/plans/principles-fix-builder-2026-09.md`,
six stacked branches `fix/principles-w1` … `-w6`, W1 **Now**, the rest Next. Not in it: the
`economy.ts` split (deferred), `CLAUDE.md`'s restructure and the forward rules (the architect's),
the asset calls (his). He dispatches the builder.

## 26.09.2026 – AVIF RULED OUT BY HIS TERMS, AND THE MEASUREMENTS HANDED TO THE ARCHITECT

Two lines of his, the same evening: «AVIF … нам главное, чтобы качество картинок не просело ни на
миллиметр» and «что там с поддержкой AVIF на всех устройствах и браузерах? нам нужно 100% покрытие
только, другое не подходит, а держать 2 сета картинок не вижу смысла» – and then the delegation:
«По остальным вопросам и задачам вся ответственность за измерения и фиксы после них на тебе.
Спека есть, если что – дописывай туда следом еще пункты, пока билдер работает, он подхватит».

- **AVIF is out.** The build's own floor is Vite 7's default target – Chrome 107, Edge 107,
  Firefox 104, Safari 16 (v7.vite.dev) – and inside it AVIF is not 100 %: Safari decodes AVIF
  through the system on macOS 13 Ventura or later only, so Safari 16–17 on macOS 11–12 would run the
  game with blank art, and Edge gained AVIF only at 121 (caniuse). WebP covers the whole floor. A
  second image set was refused by him outright. ⭐ **And it would not have paid anyway:** measured
  on 202 master → shipped pairs with his quality rule made exact – the smallest AVIF whose SSIM on
  every colour plane AND PSNR against the master are no worse than today's webp – the saving is
  **14.7 %** (7,817 → 6,671 KiB; trophies −65 %, everything else −7…−20 %).
- **The measurements and the fixes after them are the architect's.** Appended to the builder plan
  the same day, under its new «picked up at every wave boundary» section: T1.6 (the save doors in a
  real browser), T1.7 (the doors under seeded hostile input), and **W7** – the notes: dated
  chronicles move out of the code verbatim, per module at the moment of a split, behind a pointer
  check; the pilot is the schema history in `state.ts`, and C-03 (`economy.ts`) is revived inside
  it. Image re-encoding stays with the architect (the masters are local only), measured first
  under the same no-worse rule.

## 26.09.2026 – THE DELIVERY MEASURED: THE ART STAYS BYTE-IDENTICAL, THE CEILING RISES WHEN IT MUST

Under his «качество не должно просесть ни на миллиметр» and «100% покрытие … 2 сета не вижу
смысла», the architect measured every image lever on the 202 master → shipped pairs, with the rule
made exact (every SSIM plane AND PSNR against the master no worse than today's file):

- **AVIF** – 14.7 % saved, and ruled out by coverage (the entry above).
- **WebP with a stronger encoder** (effort 6, smart chroma subsampling) – **0.4 %** (8 of 202
  files). The shipped webp is already at its format's floor for its quality.
- **Lossless PNG recompression** of the root icons – no gain: the committed files are smaller than a
  lossless re-encode; their pixels were already packed tighter.

So no byte of art moves. What remains without touching a pixel: the engine corpus in the UI chunk
(G-01, −49 KB, W3), the engine code duplicated in both chunks (A-02, measured first in W6), and the
one manifest-only icon (T3.12, −105 KiB, W3; `pwa-192` / `pwa-512` stay – the lock-screen music
artwork reads them offline). ~0.3 MB in all – after that the ceiling is his own constraint, and it
rises when an art round needs it, as he said himself: «это наше ограничение, мы его будем
неизбежно поднимать».

## 26.09.2026 – NO PLAYERS, SO THE SAVE DOORS ANSWER TO ONE RULE: THE PLAYER NEVER GETS STUCK

W1 of the principles fix closed with three questions. His answers, verbatim:

1. «у нас сейчас нет игроков, старые сейвы нас не интересуют, нужна будущая 100% обратная
   совместимость, но страховку сделать можно, по твоей рекомендации, лишь бы пользователь не застрял
   в этом флоу»
2. «по твоей рекомендации»
3. «сделай как считаешь нужным»

**What answer 1 settles, and what it does NOT.** The question was which sentence a save-door refusal
carries, on three paths at once: a refused `loadCareer`, `deleteSlot` handed an `auto:` key (D-P7),
and whether the boot door should print `saveGuard`'s «update the app, then import it» instead of the
migration ladder's own sentence. His answer moves the question off wording and onto **exits**: the
test is not what the screen says, it is whether the player can leave. So –

- **No sentence is reworded and no sentence is invented.** Invariant 4 stands; «страховку сделать
  можно» authorises a guaranteed exit, not new copy. A refusal reachable only by a malformed record
  is a diagnostic, and a diagnostic with a working Retry / Import / «Start a new career» beside it is
  not a stuck player. If a path turns out to have no exit, the fix is the exit; if that needs copy, it
  comes back as a DRAFT for his pass.
- **The insurance is a net, not a message**: every refusal the save doors can produce must land on a
  surface with a working exit, proven by mutation. The sharp target is `loadCareer`'s refusal, because
  this wave created it (B-02's last lifecycle path) – a refusal that did not exist cannot have been
  covered by an older net.
- **«Будущая 100% обратная совместимость» is the three-part law already in `CLAUDE.md`**, and it needs
  nothing built: append-only migrations, a bump per change, and one golden fixture per version
  enforced by `tests/goldenSaves.test.ts`. Old saves being uninteresting (his 03.09 ruling, no players
  yet) is what makes the FORWARD direction the only live risk, and that is the one W1's T1.3 closed –
  a save from a newer build is refused as `future-schema` instead of being called corruption and
  rolled back over.

**What answer 2 settles.** Two findings W1's own fuzz corpus turned up ride as their own items, not
as appendices to a wave:

- **A dry run on the boot door.** Three seeded variants load and then refuse the next week
  (`golden-v35/type-swapped/1 injury := a number`, `e2e-fresh/field-deleted/1 deleted injuryHistory`,
  `e2e-pro/field-deleted/5 deleted seasonEntries.rows`). T1.5's dry run covers `importSave`, which is
  rare; boot is not, and the tick is paid on every one. Its own item, measured first.
- **B-02's load-side fallback** – trying the older generation when the newest cannot render. It is a
  product decision, not an ordering fix: a second generation opening silently in place of the first is
  exactly the rollback T1.3 just narrowed, and it needs the sentence question above.

**What answer 3 settles.** The `loadCareer` ordering fix (`96748400`) has no row in
`docs/plans/principles-fix-builder-2026-09.md` §3, which lists T1.1–T1.7. The plan is appended to by
the architect's other hand, and a row from this side in the same region would conflict at the next
wave-boundary merge for no gain, so the record lives in the commit and here instead.
## 26.09.2026 – THE SECONDARY MARKET COMMISSIONED: THINGS SELL THROUGH TIME, AND BUYERS WRITE LETTERS

His micro-wave for after the principles fixes, planned while the builder works. Selling a thing –
car, house, boat, plane, the brand, the academy – stops being instant: «все объекты имеют свой срок
экспозиции … дом более ликвидный, яхта менее ликвидная», each class with its own discount corridor,
and the corridor coupled to the market's existing crash arcs PER CLASS, signed – «в кризис может
быть еще больше на какой-то класс активов … а на какой-то меньше или вообще наоборот – цены могут
подняться, как часто бывает с недвижимостью». Buyers write letters into the existing inbox with a
price and принять/отклонить – his own extension the same hour. And one ruling he made on the spot:
**the academy sells only as one lot** – «вряд ли мы в реальности можем только корты продать, землю
или админ здание. Это тоже надо заложить и предупредить пользователя».

The spec is docs/specs/secondary-market-2026-09.md (five rulings still open, the fire sale the
biggest of them); the step-by-step builder plan is docs/plans/secondary-market-builder-2026-09.md,
gated on those rulings for the strings and the fire sale, free to start S1–S3 without them. The
deposit and the index fund stay instant – parked cash is not a thing, and the need gate reads it.

## 26.09.2026 – THE SECONDARY MARKET RULED: LETTERS PILE UP, THE CRISIS IS MODERATE, THE FIRE SALE IS IN

All five of the spec's rulings, answered within the hour. The fire sale: «да» – instant full value
disappears for things. The one-open-letter guard he struck himself: «почему одно? может же 2 и
больше людей написать, так часто бывает. Просто выбор за игроком, как со спонсором сейчас» – so
buyer letters accumulate exactly as sponsor letters do in the window. Withdrawing a listing kills
its letters: «ок». The crisis coupling: «давай умеренно, после кризиса возвращается к своей обычной
динамике, может даже чуть ниже на какое-то время» – moderate shifts and a decaying opposite-sign
hangover for ~half a season after an arc. The brand: «подтверждаю, что-то вроде того, но не жести
там сильно» – the business row sits at the soft end of the corridor table. And buying on the
secondary market is parked, his word, in docs/backlog/the-shop-and-the-broker.md.

Spec and plan updated in place; every step is now free for the builder once the principles waves
land.

## 26.09.2026 – THE LISTING THAT NEVER SELLS: FRESHNESS DECAYS, THE MARKET REMEMBERS

His third pass on the secondary market, minutes after the rulings: «шанс на то, что объект не
продастся вообще с предложением попробовать через некоторое время или "перевыложить" объявление?
например элитный авто за 300к вполне может быть не очень востребован, да и яхта может провести на
экспозиции неопределенное время» – and the details delegated («может быть ты еще что-то решишь или
предложишь»). Landed in the spec as three terms and a prompt: the arrival hazard DECAYS from a
fresh-ad peak to a small class floor, so the medians hold but the tail becomes «может висеть
вечно»; expensive lots within a class sit in thinner markets (one continuous dampener off worth
against the entry rung – his $300k car, by construction); and at the deterministic week the floor
is reached, one info letter names the pair of honest moves – wait, or withdraw and try later. My
own call against farming: the market remembers a withdrawn ad for ~12 weeks, so «перевыложить»
resets freshness only when the waiting was real. The price-cut control stays a later slice, now
marked as the natural revival lever. Spec §2d/§2i, plan S1–S6 updated; schema v90 gains the row's
small listing memory.

## 29.09.2026 – THE TOKEN LAW: HARD LIMITS ON EVERY DISPATCH, AND THE WAVE BOUNDARY MADE PHYSICAL

The principles wave overran its budget and the owner ruled the fix into law: «видимо все наши
правила по использованию были проигнорированы, так что давай на уровне проекта где-то сделаем
жесткие ограничения» – six named implementations, his own cost measurements attached. They live in
docs/context/token-discipline.md, pointed to from CLAUDE.md: the model and effort chosen per step
in every wave plan (a dispatch table is now part of a plan's shape – the secondary-market plan
carries the first one); one agent per task, killed on report; briefs carry excerpts and line
ranges, never document links; §2's in-agent block (batch, read once, no wandering, trim at source)
quoted verbatim in every brief; heavy gates outside fat agents – parent session or a thin
gate-agent, background+poll if unavoidable; no SendMessage into a fat agent; sessions worked in
blocks, paused via handoff notes, small questions to fresh sessions. The wave boundary is physical
now: a closing wave writes docs/handoff/<wave>.md and the next wave opens in a fresh session that
reads only that file. The parent-directory settings hole he caught himself – sessions started from
~/Projects/Claude never saw the repo's deny rules – is mirrored shut in that directory's own
.claude/settings.json. The running principles waves pick the law up through the plan's §1a at
their next boundary.

## 29.09.2026 – AGENTS RUN SEQUENTIALLY, AND THE SIX WAVES' QUESTIONS ARE ANSWERED: W7 IS GO

Two rulings in one message. First, the token law grew its eighth clause by his word: «работа
агентов по коду и разработке только последовательно, шаг за шагом, не параллельно» – now §1.2 of
docs/context/token-discipline.md; parallel stays legal only for read-only fan-out. Second, the
builder closed W1–W6 and filed every accumulated question with its number
(principles-fix-questions-2026-09.md, w6 head); the owner handed the list to the architect and
ruled the sequel himself: «если блокеров не будет – можешь приступать к W7». The verdicts are
docs/plans/principles-fix-answers-2026-09.md, none blocking: the 29 strings approved as tabled
(PF4/PF5 the only player-met DRAFTs, his pass at the PR), the Reload control is IN as W7's first
commit T7.0 – he playtests the installed build, where a blocking card saying «reload» without a
control is a dead end – 'Nine Bells' was a slip, both wording declines stand under invariant 4,
the wedding spec keeps walking the player's route (G-04 (b) declined), and the 58-module row waits
for its recorded trigger. W7 runs under the token law, sequentially, and closes with the first
physical handoff file.

## 30.09.2026 – THE SECONDARY MARKET BUILT: EIGHT STEPS, A DETERMINISTIC MEASUREMENT GATE, AND THE ART OF WAITING PRICED

The wave he commissioned on 26.09 is built end to end on `feat/secondary-market` – the corridor
and the quote (S1), the schema v90 listing with its commands and the market's 12-week memory (S2),
the accumulating buyer letters priced on the paper (S3), the fire sale as the only instant door
(S4), the screens with 27 DRAFT strings for his pass (S5), and the probe that measured it all (S6).
Four rulings fell during the build, each recorded at its site: the HANGOVER sags every class
(|crashShift| as magnitude – the spec's own gloss about postponed yacht sellers beat its
«opposite-sign» wording); the table's medians are TRUE BY CONSTRUCTION (a bisected peak, after the
probe caught the realised p50 landing on the floor tail); the model runs on THE GAME'S OWN CLOCK
(age 1 at the first tick – S6's probe caught the raiser and the solver one week apart, proven both
ways on 20,000 seeds); and the measurement gate itself became DETERMINISTIC (the draw-free
expectation of the raiser's own chances, after ±1-week sampling noise on the slow families failed a
correct model – a gate on noise is a flaky gate). The fire door refuses a half-built academy with
the shipped sentence – the lot sells whole, and a lot with a live contract has no whole.

What the probe says the game now feels like: a crisis freezes the toys (the launch boat's median
wait 387 weeks against 30 in calm, at 0.80 of worth) while the house sells FASTER and DEARER in one
(13 weeks against 17, 0.973 against 0.961) – his own intuition, measured; and the market remembers
– re-listing a boat five weeks after withdrawing waits 227 weeks where twenty weeks of patience
buys a fresh ad that waits 32. Every gate green at the boundary (check, sim, e2e, component); five
repository-wide enumeration ratchets met v90 there and one of them caught a real violation in the
wave's own new file (a hand-spelled storage shim, replaced with the helper). The strings pass –
SM1…SM27 – is his, at the PR.

## 30.09.2026 – THE CORPUS COUNTED, ROUND 44 CLOSED BY THE COUNT

`tools/copy-census.ts` (deterministic, byte-identical runs): the player-facing corpus is
**3,709 CERTAIN strings / 34,724 words** (3,097 unique), plus 1,684 LIKELY / 16,838 and the
prologue's 1,968 – the honest whole ≈ **55k words, ≈5k unique strings**. The interpolation load
is small and concentrated: 10.1% of CERTAIN strings carry `${…}`, none of them in the prose
pools – the RU plural/case work is a few hundred ledger and screen sentences, not thousands.
And the census closed round 44 the way this house closes things: the LIVE small-talk pool is
**51 / 204 / 612, all four voices, zero duplicate ids** – the wave's claim exact; the 43/172/516
document is stale by +8/+32/+96. One finding beside it: 30 registered rows of life-wave-6's
«noise» pool exist in no `src` literal – a look before beta.

## 30.09.2026 – THE LAUNCH RIG RULED: SLAM STAYS, THE ADDRESS, THREE SHELLS, THE RU FONTS

Four rulings in one message. **Slam stays** («оставляем») – generic sports vocabulary, not a
name; awaiting-his-word row 1 closes after 43 days. **The feedback address** is
feedback@ties-brake.com – ruled as written, the architect's brAke/brEak flag standing beside it,
provisional until the domain registers; the save rides the report via Web Share API with files,
with a wrapper bridge slot and a desktop fallback (the spec answers his standalone question per
platform). **The three shells are commissioned** – «надо делать 3 обвязки… скриптом… пока это на
локале из терминала»: Android TWA, Windows/Steam Electron, iOS Capacitor, one orchestrator,
local-first. **RU is his to translate** («мы её переведем, не переживай»); what engineering owes
is TYPE – Sora carries no Cyrillic, Manrope's and Caveat's families do, our shipped subsets get
a cmap probe and the headings get a rendered A/B for his eye. Specs written in priority order:
feedback-channel (P1, the alpha blocker), app-shells (P2), ru-typography (P3, gated on the RU
go). The umbrella is docs/plans/alpha-readiness-2026-09.md.

## 30.09.2026 – THE FEEDBACK CHANNEL BUILT, AND THE SHARE TYPE MEASURED RATHER THAN GUESSED

P1 of the launch ladder, two steps and a boundary on `feat/feedback-channel` (stacked on the
alpha-readiness docs). F1: a 20-row in-memory error ring (no storage, no network – a spy asserts
fetch/XHR/sendBeacon never fire), the report assembly reusing the Saves strip's own worker bytes
and the app's own build line, and `shareReport()` with three backends – Web Share with the file,
the shells' bridge slot, and the download+mailto fallback with an honest 1,800-character cut.
F2: the «Send feedback» control on More's Saves tab, the dialog that says exactly what it sends
(assembled at OPEN so iOS sees no await between the tap and the share), the store's failures
feeding the ring, and sixteen DRAFT rows (FB1–FB16) under the wave's own whole-literal
comment-stripped pin. The measured verdict that shaped it: `encodeExportFile` is BINARY (a
44-byte header, then gzip), so the shared File stays `application/octet-stream` – Android Chrome
will likely refuse the file share and land on the fallback, and the two-tap path is now a smoke
row on his Motorola, not an assumption in the code. Gates at the boundary: check, sim (13/448s),
e2e (139), component 247/247 – all first-run green.

## 01.10.2026 – THE THREE SHELLS BUILT: AN EXE, AN APP AND A 4-MEGABYTE APK, ALL FROM THE TERMINAL

P2 of the launch ladder, on `feat/app-shells`, his commission «скриптом… пока это на локале из
терминала» delivered whole. Windows: Electron over the local dist on a measured `app://` scheme
(file:// lost the A/B with mounted=0), mailto routed out, a single-instance lock, NSIS cross-built
on the mac – a 123 MB installer plus the Steam depot layout. iOS: Capacitor on SwiftPM (no
CocoaPods at all), the ONE sanctioned src contact – four lines in main.ts reading the shells'
bridge off a window global – and the game photographed running on an iPhone 17 simulator, six
background pixels exactly #0a0e13. Android: a Trusted Web Activity wrapping his deployed
letulip.github.io/ties-break – a signed, byte-reproducible 4.2 MB apk plus the Play aab, the
signing key born OUTSIDE the repo in ~/.tiesbreak with the loud back-it-up sentence, and the cert
fingerprint proven equal to the rendered assetlinks.json with a negative control. The road there
took three human gates he walked himself – Xcode's admin password, the iOS platform download, and
Google's SDK licence – and one measured tooling defect: Bubblewrap's JDK unzip stalls SILENTLY on
Node 26 (286 of 64,940 files, exit 0; whole in 20s under the repo's own Node 22), which cost his
first two setup runs until the rig learned to re-exec itself AND its children under 22. Boundary
gates: check, sim, e2e, component 247/247 – green first run.

## 02.10.2026 – ROUND 45 ANSWERED: THE FLOATING ASK, THE COACH'S LETTER, THE №1 PAGE, THE BRAND STAYS

His answers to the round-45 question batch, each a ruling. **Staff raises float with the year**:
«мы обсуждали, что там может быть плавающая вилка. тренер тоже вполне может просить повышения –
с удачных лет по-больше, с неудачных по-меньше, как и все остальные» – so the ask size rides the
season's result for every seat, and the coach's round-43 automatic rise converts to the same
two-door letter. No prior spec held the вилка – it was spoken, and this entry is where it lands.
Repeated refusals keep the 17.09 masseur ruling («no third branch» – nobody leaves, nobody
punishes) until he says otherwise. **The first-№1 album page is built in the moment**: «а и б – да,
вполне можно сделать… не знаю насколько это "жизненно"» – and the year-end-only version misses a
June touch that ends the season at №3, which is exactly the case his original sentence named
(«даже если в моменте»), so the narrow first-touch latch ships (v91) – a deliberate, single-fact
carve-out from 18.09's «no persisted rank history», which otherwise stands. Other tables may page
too: «можно и на других уровнях тоже, в принципе, не вижу ничего противоречащего». **The brand
stays as designed**: his reframe – «у нас сейчас "срок окупаемости" бренда 20 лет… это нормальная
сумма?» – and the architect's verdict is yes: ~5%/year on a worth the secondary market returns at
sale is an honest boring yield, P/E 20 is where real steady businesses trade, and the income below
the cap already scales. Nothing moves. **Pull-to-refresh stays**: he uses it to recover hangs
(«мне помогало иногда, когда что-то подвисало»), so the speculative overscroll kill is off the
table; the light 1px strip waits for his reproduction.

## 02.10.2026 – THE TARIFF IS HIS LEVER: J 1-2-3, W BY STAGE, THE SHOOT PAYS PER DAY

Second batch of the day, off the condition table itself. **The tier surcharge retunes** – his own
pick, not one of the architect's lettered options: «может быть сделать J тоже 1-2-3, а W 1-2-3-4
или тоже 1 для 15-75, 2 для 100-250, а 3 для 500+? и тогда мы как раз можем довольно хорошо
отбалансировать эту историю… А остальное пока оставить как есть и попробовать как будет». The
build ships his second shape (ITF W15–W75 1 · W100–250 2 · 500+ 3 · juniors 1-2-3), with the first
(uniform −1, Slam at 4) measured beside it in the probe so the counterfactual is on the table;
ladders, masseur and scorelines stay. Rivals share the tariff by construction, so the frozen keys
re-pin with the dated note, the holiday bench runs, and the spec note lands – invariant 5 in full.
**The shoot clash pays per shooting day** – «давай по 1 за каждый съемочный день, это может быть
вполне справедливо» – replacing the flat week of 7. **The third branch is WANTED but not designed**:
«вот хотелось бы, но пока не придумал ничего. Мы вроде думали… "если не готовы повышать цену, то
работаю меньше дней в неделю"» – parked as a seed, and the seed already half-exists in his own
ruled 17.09 masseur line («Keep the current schedule at the higher rate, or book fewer sessions»):
the decline door becoming «работаем реже за старую цену» is the natural shape when he rules it.
Nothing builds until then. The album he will judge by eye once the round lands.

## 02.10.2026 – THIRD BATCH: THE CLASH IS TWO HEAVY DAYS, AND THE SLAM-WEEK №1 SHARES THE PAGE

Off the round-45 report, three more. **The clash shoot is two days, each heavy**: «у нас же там
когда съемки + турнир нагрузка сильнее, но съемочных дней всего 2… можно за каждый съемочный день
по 2 или даже по 3 кондишна снимать. Что думаешь?» – the architect's take, built: 2 days × 3 = 6
per clash, flat across tiers (near the historical 7, and a clash day at 3 is properly heavier than
a calm shoot day, which stays unpriced; his «одна из последних игр сезона» is the point – 6 lands
on an end-of-season tank, as intended). The schedule redraws the Shoot block on exactly two trip
days to match the fiction – the per-match-day drawing was round 30's agent choice, never his.
**The same-week №1 is not absorbed**: «а они обе не могут на одной странице жить?… она же стала
№1 потому что выиграла шлем, без него никак. Это тоже как-то надо научиться показывать» – a
combined album occasion for the world table (the title AND the №1 in one page's own copy, priority
above the title's page; the plain first-№1 page remains for quieter weeks; the junior table keeps
the absorb rule for now, stated). **The masseur's good-year 6% above the coach's 5% floor is
confirmed ок.** Still his to rule: the coach's banked refusals vs the three seats' forgiven ones
(explained to him this session), and the 0.82 note floor – his eye at the merge.

## 02.10.2026 – FOURTH BATCH: THE SUPPORTS' REFUSALS BANK LIKE THE COACH'S, AT THEIR OWN SCALE

«можно принцип сделать похожим, но размер немного изменить для supportов» – the three seats adopt
the coach's PRINCIPLE (a refused year is not forgotten in the price: the next ask quotes the
accumulated growth over every year since the fee last moved, the per-year steps recomputed from the
banked season verdicts), while the SIZE stays their own smaller 2/4/6% a year against his 5–15%
corridor. No third branch still: nobody leaves, nobody punishes – the refusal lives only in the
figure of the next ask. The 0.82 note floor and the letter texts wait for his eyes in play.

## 05.10.2026 – ROUND 46 OPENS: THE LADDER TARGETS, HOUSE INFLATION, NO IN-BROWSER LLM, THE EVENT PICTURES, AND THE SUCCESSION SEED

Round 45 merged in the morning (PR #164) and the same day he played it and sent 22 items –
[round-46.md](rounds/round-46.md). Five rulings landed in the opening conversation, while B1 built
the life-event screens:

**The drain ladder gets his targets.** The probe confirmed his #7 to the digit (net title runs with
the travelling masseur: 250:12, 500:17, 1000:12, Slam:14 – a won 500 outprices a Slam, the deep-draw
discount `[-2,-1,0]` is the cause). His ruling: «по 7 надо сделать разумно, например: 250-12,
500-15, 1000-18, шлем-21… посчитай по нашей математике… в 1000 на 1 матч больше, чем в 500, а в
шлеме на 2. Мне кажется это справедливая логика.» The computed shape that lands EXACTLY 12/15/18/21:
the 500+/Slam run ladder becomes `[0,0,0,1,1,1,1]` (no run surcharge for the first three matches,
+1 from the fourth), the deep-draw discount is deleted; tiers 15–250, juniors and domestic do not
move a digit. His 02.10 tier surcharges (the lever) are untouched. Corridors re-pin after the build.

**House entry prices inflate at +2 %/yr – below the family's +3 % growth.** On the #3 churn (sell
the first house at 332k = 240k × 1.03^12 × 0.97, be re-offered the same rung at the frozen 240k,
pocket 92k, repeat): «Дом на 3% в год - смотри, чтобы он всё ещё при этом остался инвест активом,
пусть и небольшим, т.е. его рост должен обгонять инфляцию.» So the indexation sits BELOW the
appreciation: a quick flip goes negative (−$2.7k at year 2), the long churn shrinks to ~$28k over
12 years (noise, not a grind), and the holder keeps beating the late buyer.

**No in-browser micro LLM for the small talks (#17): «уговорил.»** The architect's case he accepted:
+100–350 MB before the prologue against an offline-first PWA funnel, cross-device float
nondeterminism against his own reproducible-variability law, and a 135M–500M model against the
wording law (it IS a machine for unblessed strings, off his voice, hallucinating against the
career). The path instead: the corpus – build-time generation he blesses in batches, combinatorial
slots, the #15 no-repeat memory, and callbacks to the career's own diary. Smalltalk-corpus
expansion goes to the next round's list.

**Every big life event gets its picture: «картинка для родов есть и для беременности две разных,
проверь и добавляй».** Found and named: `adult-bride.webp` (the wedding – why the first grep
missed it), `adult-birth.webp`, `adult-pregnant-early.webp` / `adult-pregnant-last.webp` (the two
stages), `adult-funeral.webp` (wired since v87, weight mode only). B1 shipped the wedding and
birth moments with bride/birth; the `'expecting'` card's early-pregnancy face and the late-stage
check are B1b's one-row follow-up.

**The succession seed – and he ruled its three forks the same hour.** His idea: «может быть нам в
свежей карьере после преемственности и год делать соответствующий, а не снова 31? Можно как-то
этот механизм передачи сделать вообще?» – a gen-2 career (her daughter) continuing the calendar
instead of resetting to 2031. The forks, ruled: **(а)** the gen-2 player is «Александра-мать
конечно» – the ex-star herself as the new parent. **(б)** what inherits: «символы да, но мы
обсуждали, что она по умолчанию в богатой карьере стартует вроде, может быть разве что можно
какой-то мультипликатор на начальные деньги делать в зависимости от того, как закончилась
предыдущая картера, ну и дом, машину и может быть какие-то накопления тоже можно оставить, не все
миллионы» – so: the house, the car, a SLICE of savings through a starting-money multiplier keyed
to how the previous career ended – never the whole fortune. **(в)** «спека сейчас, стройка
пост-лонч» – `docs/specs/succession-2026-10.md` is commissioned now (the architect writes it
inside round 46), the build waits for after launch; the start-year parameterisation may come
earlier, while fixtures are few.

## 05.10.2026 – SUCCESSION: THE SMALL FORKS CLOSED, AND THE NIGHT ORDER

The four §6 forks of [succession-2026-10](specs/succession-2026-10.md), answered within the hour:
**the brand does not carry** («новая карьера - это карьера дочки, просто новая карьера с небольшими
бенефитами в начале, больше ничего»); **the academy does not exist in generation 2** («она не
продана, а не основана» – not sold off screen, simply never founded in the new world); **the door
is not gated by the ending** – his answer reframes it as the dynasty loop: «У нас там когда-то
позже мальчики появятся, будет больше вариативности. Но по сути, околобесконечный процесс, разве
что может средненькая рождаться или вообще "не про теннис"» – a near-infinite process where the
child herself varies (boys later; some generations modest, some not about tennis at all – the
talent draw is the variability, not the door); **the paywall is one-time** («пейвол у нас 1 раз
после первого пролога и первого года был запланирован… Он единоразовый») – succession sits behind
no second payment by construction.

And the order: «поставь себе задачу начать эту волну сразу после окончания раунда 46 в отдельной
ветке от самого раунда… будешь шаг за шагом всю ночь работать» – the succession wave STARTS the
night round 46 closes, on its own branch cut from the round's head (the round is unmerged until his
morning; branching from it keeps a possible round-46 schema bump and the wave's own bump from
colliding). Spec §7's step 1 (start-year parameterisation) goes first, step 2 (the legacy creation
path) follows as the night allows; round questions collect separately. The earlier «стройка
пост-лонч» now reads: the BUILD runs now, the SHIPPING decision (into launch or after) stays his
at merge time.

## 06.10.2026 – THE MORNING BATCH: ROUND 46'S PILE RULED, THE WAVE'S FOUR REFINED

Off the overnight report, he answered the whole pile at once. **The misleading injured lock goes**
(«показывать injured когда уже здорова - это не ок и вводит в заблуждение» – the entry/planner
surfaces follow the masseur replay; forecast rows stay by round 34's rule). **The spouse card's
real tautology named**: the heading says he has something to say, the first line says it again –
«это слова ради слов»; and the corpus batch is ordered («давай драфт»). **№9 was about the dead
school tile**: «мы можем в ней писать "Отношения"… либо ставить "кажется одинока"… Потом меняет с
помолвкой, свадьбой и т.д. "Together for {span}" - очень хорошо». **The year summary**: a
realised LOSS is a real expense («инвестиция это не совсем расход, только если мы не в минусе
зафиксировались»); two-column half-tiles («давай 2 колонки попробуем»); mixed history accepted.
**The epilogue**: his flow is the totals page + a whole-album button + return («посмотреть весь
путь»), the dead wire pages 1–6 leave («снимаем, да»). **The watch joins the bank-account fix**
(«наверное да»). **№14 closes without a migration** («без миграции ок»). **The yacht stands**
(«на нее сначала надо заработать, так что элитный не сильно пострадает»). **The ticket overlap is
scrapbook** («посмотрю глазами»). **The fixture generator moves INTO the round** as item 23.

**The wave's four**: the ending-kind CEILING on the multiplier dies – «если у нее на момент
травмы на счету было много денег, то почему 1.0? я не вижу связи здесь особой» – achievement
decides the band, the exit reason stops capping it. **The childhood deduction returns on legacy
careers** – «мне кажется нормальной логика вычета… отличается только начальная сумма для сида по
сути». **The 20-char surname cap stands** («лишь бы верстка нигде не сыпалась»). **The
inheritance line is approved**: «да, звучит хорошо» – «Her mother's career leaves her a head
start.», conditional on a band above 1.0.

Merge order he named: «я буду мержить начиная с раунда по готовности».

## 07.10.2026 – ROUND 48 OPENS: THE FIRST DETAILED PASS ON THE MERGED 47

«всё смержено, я посмотрю детально, но вроде стало сильно лучше» – and the first eight items off
the live build the same day, as their own round ([round-48.md](rounds/round-48.md)) on his word
(«сделай отдельный раунд пожалуйста для всех этих пунктов»). The rulings inside the list:

**The ending's money order is his**: Spent first, Family's share second, Family's portfolio third,
her account last – and Family's share is to be VERIFIED against his save before it keeps its name
(«мне кажется некорректно посчитано (40.6 млн против ее аккаунта 321.1 млн) проверь пожалуйста»).
**The «one more year» voice is settled**: «это не она говорила, а мы предлагали, надо
переформулировать» – the five sites leave her voice for the parent-offer framing; round 47's
`[~]`-with-drafts close is REOPENED, a visible wrong string is not closed by an answer. **The
succession door is renamed by him**: «A daughter came later» → «A child came later» («child
лучше»), and the two ending doors go into one row. **The album sheds its backing**: «подложка не
нужна, она лишняя и место ест, пусть он на весь экран будет, как и THE LAST PAGE по принципу».
**The tail pages get named decorations**: a vertical W1000 tag right on the last sheet, a green
Slam ticket at the bottom of the second-to-last, and horizontal gaps may take a second photo
(«например из vacation второе рядом»).

## 07.10.2026 – ROUND 48, SECOND BATCH: THE RECKONING KEEPS THREE FIGURES

On the architect's 3b verdict (the share is correct by construction – the family's part of the
prize cheques against her whole bank): «наверное Family's share вообще можно убрать, а spent
переименовать TENNIS & TRIPS и проверить их сумму за все года, здесь я имею в виду вообще все
расходы на теннис, конечно, включая всех тренеров. останется всего 3 цифры в итоге.» So the
ending's money block is three rows – Tennis & trips (the renamed outlay, HIS label), Family's
portfolio, her account – the Family's share row leaves the screen, and the outlay figure owes a
verification that it is the WHOLE career and ALL the tennis, coaches included.

## 07.10.2026 – THE LOCALIZATION STACK RECEIVED: CODEX/LOCALIZATION-RU INTAKEN, THE SPEC RE-PLANNED

«возьми на изучение пока что ветку codex/localization-ru, проверь всё детально, сравни с нашим
тон-оф-войс, вернись к спеке и плану локализации и обнови исполнителей и задачи если нужно.
Проверь, что всё локализовано как положено. Выбери и возьми агентов если нужно, задача большая.»
Received by `/review-intake` as [review 15](review-codex/15-localization-ru-response.md): the
stack is real and careful – RU-01…RU-17, 61 docs-only files, claims spot-checked and HOLDING
(38 album ids, 115 notes, 36 options, 24 countries, nine endings; the `EXPOSURE_ROW` text-identity
trap CONFIRMED in code and adopted as pre-task L1c). The measured drift: rounds 47/48 changed 14
English join keys after the branch's audit base – 10 dead rows, 12 missing, 3 same-key markup
moves, the compact-money formatter unrowed – written up as **RU-18**, his table to fill. The voice
audit: four voices distinct, prologue holds the benchmark, `ё`/dash/quotes clean – and the album
corpus writes the parent MALE in 26 cells (its own doc calls it design; his standing law says the
parent has no gender), so **RU-07A′** joins RU-18 as an editorial prerequisite. The i18n spec's §8
is refreshed (L1c, RU-18, RU-07A′, importer ctx-flag + `—` lint, compact money, L4 = RU-14's
matrix) and §9 grew to nine pending rulings. The 61 files are deliberately NOT copied into main –
the living editorial source merges once, with L1b. **Nothing is launched: the L-waves wait on his
approve and the §9 answers.**

## 07.10.2026 – LOCALIZATION: THE NINE QUESTIONS RULED, PLUS THREE ORDERS – THE STACK LANDS WITH THE INTAKE

The §9 batch, answered in one pass (review 15 §6):
**1 – the importer contract stands**, with a scale order: «вопрос в количестве "щелкаешь", если мы
о тысячах записей говорим, то наверное надо что-то придумать» – the LANDED flip is mechanised
(an importer write-back mode flips APPROVED→LANDED for rows proven live; running it stays his
act), never a thousand hand edits. **2 – ctx by note column** (the recommendation). **3 – the
legacy migration goes ahead** («если недорого и можем сделай, то давай миграцию, да. Лишь бы
работало»), with his ruled plan-B on record: «надо фолбек сделать "продолжить или начать заново"»
– if the measured unmatched remainder disappoints, the fallback dialog replaces the promise, and
old saves are explicitly not today's priority. **4 – the switcher lives in More by the save, AND
the first launch asks first**: «на первом экране надо предлагать сразу выбор языка, может даже до
всего остального для первого входа» – a first-run locale prompt enters L1a's scope, strings as
DRAFT rows. **5 – generated proper nouns are not translated at all** («Я бы вообще не стал
переводить»): venues, clubs, rivals, brands stay Latin in RU mode; existing translated name rows
in the tables revert to source. **6 + 8 – money and numbers stay one form everywhere** («я бы
доллары оставил и не заморачивался», «я бы оставил везде одно, как с именами собственными»):
`$12,500.40` and `$40.6M` are locale-invariant by ruling; RU-13D narrows to dates, week labels
and countries. **7 – superseded by his own closing order**: the merge-with-L1b recommendation
fell to «всё в intake пойдет» – the editorial stack lands in main WITH THIS INTAKE BRANCH, the
codex branch closes after content-containment is verified, and future batches arrive as PRs
(«главное всё в документации отразить, чтобы ничего не потерялось»). **9a – `Raise another` is
«Новая история»** (his own wording, replacing both drafted options). **9b – the three family
labels stand** (Обеспеченная семья / Средний достаток / Скромный бюджет). **9c – the store
description is deferred to L4** with a proposal owed («предложи что-то, но если не критично, то
можно отложить»). **9d – the short year stands** («а чем плох короткий год?»). **9e – the cold
register stays in the cold band only** («я бы холод оставил в cold-полосе если это возможно») –
the warm rows that leaked the chill go to his editorial re-read.

The three orders: **№10 – the parent speaks as the FAMILY, «мы», everywhere**: «здесь и в
остальных местах мы говорим от лица "семьи", т.е. "мы купили", "мы видели", "мы гордимся", "мы
не разобрали" и т.д. надо всё везде проверить и переписать» – a ruled-formula conversion of
every gendered parent-«я» cell (the album corpus's «parent is male» design note dies; `the-line`
stays the lawful exception – the previous heroine's mother), delivered as DRAFT with a full
before→after table for his read. This is the one ruled exception to «no agent writes Russian»:
a formula he gave, with examples, every change listed. **№11 – the rounds-47/48 drift is fixed
now** («работа шла параллельно, надо актуализировать»): RU-18 applied in this branch. **№12 –
`EXPOSURE_ROW` is fixed unconditionally** («и это тоже чиним безусловно»): the dedup moves to
`lifeKind`, byte-identical worlds. Launch of L1a/L1b stays on his word: «после мержа будем
стартовать по моей команде».

## 08.10.2026 – THE TWO RENAMED-LABEL ROWS RULED, AND THE YELLOW MOVES TO THE LINE DOOR

Next morning, into the same intake branch («Докинь пожалуйста туда же… Докинь пожалуйста и я
мержу»): **`Tennis & trips` = «Теннис и поездки»** – `APPROVED`. **`A child came later` =
«Ребёнок позже»** – his own wording WITH a stated reservation: «вообще не нравится как звучит, но
"Продолжить династию" очень длинно, может у тебя какие-то идеи есть кросс-языковые универсальные
и понятные?» – it stands as the draft while one-word cross-language alternatives are offered for
his pick (`Dynasty`/«Династия» – the mechanic's own name; `Legacy`/«Наследие» – the engine's own
term; either would change the ENGLISH label too). **And the accent swaps doors**: «наверное эту
кнопку надо желтой сделать, а не соседнюю, которая про новый старт» – the dynasty/line pill
carries `cta` now, «Raise another» goes `ghost`; the college ending's lone «Another year –» keeps
its `cta` as the only way forward there. Mutation-pinned in wave10-dynasty-door.

## 08.10.2026 – «ДИНАСТИЯ» БЕРЁМ: THE DOOR IS ONE WORD IN BOTH LANGUAGES

«Династия берём, меняй обе стороны и мержу здесь же» – the cross-language option won within the
hour: `DYNASTY_AFTER` = `Dynasty`, the RU row = «Династия», both `APPROVED`; «Ребёнок позже»
lived one message and is recorded in RU-18 as the superseded draft. Wired in the same intake
branch: the code literal, the e2e click, four component pins re-aimed with the dated note, the
wave-10 strings table's D2 row, RU-12A, README and the records.

## 08.10.2026 – THE LOCALIZATION MERGES AS ONE

«очень хорошо, но локализацию я буду мержить всю целиком, поэтому продолжай работу пожалуйста» –
the per-wave PRs die: the L-waves STACK on the one branch (`loc/l1a`), each wave still its own
commits, gates and body refresh, and the owner merges the whole rig once at the end. The spec's
§8 per-wave-branch line is amended by this ruling.

## 10.10.2026 – L4 JOINS THE SINGLE MERGE: THE NIGHT ORDER

«очень хорошо, но L4 тоже надо в эту ветку на единый мерж, вся локализация идет одним куском,
после LB-note бери в работу пожалуйста так же пошагово и до конца без остановок, все вопросы
собирай, я утром разберу.» The L4 ladder runs overnight on `loc/l1a`: L4-1 fonts (the P3 spec
executes – the cmap probe, the lang-scoped wiring, HIS T2 sample sheet for the morning pick),
L4-2 the whole-app pseudo-locale sweep, L4-3 the LQA runner over RU-14's acceptance matrix plus
the RU-13C technical half (lang tag, manifest, the policy route with its EN fallback until his
rows approve). The honest frame stands in §8: the closure gates – 100% of his chosen batch set
and the zero miss counter – WAIT on his читка by design; the night builds every machine that
measures them. Questions pile for the morning, his word resumes the levers.

## 10.10.2026 – THE MORNING BATCH: THIRTEEN YELLOW WORDS WHOLESALE, FOUR RED RULINGS

«по желтым давай на все "ок", а я потом вживую посмотрю и тестерам скажу» – the reviewer-prefilled
words are APPROVED as a batch, provisional on his live look: «Недостаточно средств»; «Отмена»
(dialog close) / «Отменить» (undoing a booked action – the `undo|Cancel` split); «Удары навылет»
(box score, over RU-04's «Виннеры»); «Уровень» / «Поездки» (TierGuide headers, over RU-07's
«Турнир») / «Сняться» (the live Withdraw is the tournament one; the shop form waits for its own
call site); «Домой» on every visible Back-to-Home (the long aria form waits on the unruled DOM
question №15); «English / Русский» (the autonym is a script constant – it may never translate);
«Пн Вт Ср Чт Пт Сб Вс»; «Посмотреть ещё раз» (+ the RU-04-side pairs); «км/ч», «КБ»; the seven
reply labels in the reviewer's forms; «Потеря беременности и смерть близкого».

And the red rulings of the same message: **38** LB-note lays the checklist UNDER the prose;
**45** the store phrase is the reviewer's – «Теннисная карьера глазами семьи: матчи, взросление
и цена мечты.» – «пока так»; **41** «гориз. скролл точно надо чинить, не должно быть» – the two
320 px horizontal overflows (Stats +23 px, Family budget +12 px) are defects, fixed in this
branch; **24** «впиши сам, жду на читку» – the architect writes the hint cells into the tables,
his read follows. **40** re-confirmed №5/§9.5: tournament names are never translated – the
«World Tour 15» tag question was only about layout next to Russian text, folded into his live QA.

## 10.10.2026 – THE SECOND MORNING BATCH: FONTS GO, COPY RULINGS, TWO EMBEDS

«докачать для существующих добро, ударение не нужно, новых шрифтов не нужно» – **39**: the Cyrillic
subsets are authorised for the families the app ALREADY ships (no Onest, no new faces), the range
drops U+0301. **40** «на твое усмотрение» – the five carpet surfaces' rows go as DRAFT scaffolds
into their area tables. **6** «ок» – the tour-guide tail takes the architect's English mirror of
his own §4 replacement. **7** – write it grammatically: «The court is not her surface.» (wrapping
is prose's business). **9** «ок» – the seven word-form title-price messages stay; the translator
writes seven rows; the generic `{n} wins` cell is historic. **16** «у тебя хорошо получается,
сделай пожалуйста для остальных» – the architect DRAFTS the ICU plural rows for every counted
phrase, preserving his lexical choices from the pre-declined cells; his читка approves. **17**
«пусть останется просто "тренер" и его "говорил/не говорил" лингвистически» – grammatical
agreement with the noun, no impersonal rewrite, the seven prologue rows approve as written.
**18** «лечим» – the warm away rows that leaked the cold register take the family-voice fixes
(«Мы его не открывали», «Проверили ещё до твоего вопроса»), cells fixed, pool stays DRAFT for his
read. **26** cleared up: tier PROPER names were never to be translated and are not – the re-read
is about the PROSE counts in RU-07 §11 («nine tiers / eighteen places» vs the live 16/32); the
architect fixes the counts. **33** «если что-то критичное и можно сразу исправить – лучше так» –
the seven player-facing SaveFileError refusals typify NOW; the ~100 dev-path plain Errors stay
documented. **34** – the nine ENDING_BLURB sentences get a home on the ending screen («может быть
нам это как-то в наш финальный экран можно гармонично встроить») – placement proposal with a
screenshot, his live look before it stands. **14** – direction ruled: when the Russian prologue
rows land, try spacing first («можно какими-то отступами исправить без вреда»).

## 10.10.2026 – THE CONTAINER ARM JOINS THE PR GATE

«Добавь пожалуйста в скилл Пулл реквеста проверку с контейнером перед отправкой и галочку для
этого в тело запроса чтобы со следующих реквестов добавляли» – ruled after the day-long hunt
ended with proof: the PR runner (ubuntu/x64, node 22) is a second deterministic family for the
coach-curve transcendentals, and three CI reds taught it. The pull-request skill gains step 2c
(the podman `linux/amd64` run of the platform-pinned nets, verdict from a sentinel file, the
twin's linux fixture refreshed beside the darwin one on every ruled wording change) and the PR
template gains its earned checkbox. CI re-run by the owner on cfe14017: green.

## 11.10.2026 – THE BLANKET: EVERYTHING TRANSLATES, THE PER-ROW ЧИТКА RETIRES

«Бери пожалуйста агентов, бери все вьюшки и ищите где остался английский, всё должно быть
переведено, кроме имен и названий. Все описания, пояснения, записки, попапы, чаты, слова
тренеров, всё» – ruled after the merged game still spoke English on his save: the machinery was
done but ru.json held 56 rows behind the per-row читка gate of the stack's own design. The ruling
retires that gate (`BLANKET_INCLUDE_DRAFTS` carries the quote): his ~3,800 DRAFT rows compile as
written, his coordinate corpora join by (id, voice, field), and agents AUTHOR the Russian where no
row exists – style guide, №10 family voice, RU-04 lexicon, every wave annotated for his live edit.
Eight waves on `loc/ru-fill` took ru.json 56 -> 5,857 of 5,859 (the two held ENDING_BLURB
paragraphs await his English call), the display boundary localises engine-born words with English
byte-identity proven, and the coach market was the last product screen to leave English.

## 13.10.2026 – ROUND 51'S FOUR STANDING RULINGS (his evening words, each verbatim in the round ledger)

1. **Both languages at once** (№14): «теперь все текстовые правки должно отражать в обоих языках
   синхронно, нужно отразить в спеках, документации, скиллах». The law lives in the localization
   working contract §8, CLAUDE.md Style, /house-review Pass 1 №7 and /pull-request step 3; the
   census `npm run i18n:check` is its mechanical half.
2. **The bank model for withdrawals** (№19): «положили 100к … стало 150к … сняли 50к – осталось
   100к – какая теперь доходность? Мне кажется 0, прибыль изъята … пересчитывать тоже … в момент
   снятия». A part sale takes PROFIT FIRST (`bankSaleSplit`, shared/money.ts); the card's «since
   you bought it» figure is the remaining position's V − P; an underwater withdrawal is principal
   and the dollar loss carries. Supersedes round 34 №15's DISPLAY where they met; the lifetime
   memory fields stay.
3. **The coach screens count cash only** (№6): «вообще не должно его быть на экране тренеров, мы
   им не оперируем там никак, он только заблуждает» – the paper valuation drift left the
   household strip's figures and its hint sentence; upkeep stays (real money).
4. **Tab strips scroll inside themselves** (№1): «нужен скролл самих пилюль горизонтальный в этом
   случае без горизонтального скролла страницы» – the recipe (contained overflow-x + reveal of
   the active pill) shipped on the budget and More strips; the overflow sweep guards the page.

## 14.10.2026 – ROUND 51, HIS MORNING ANSWERS (each verbatim in the round ledger)

1. **The dynasty's opening cash is capped at $288,000** – «я думаю даже что 288 может быть верхним
   потолком, учитывая еще дом и машину, в этот раунд». The house and car arrive on top, untouched;
   `LEGACY_CASH_CEILING_CENTS` is the last step of the one wallet primitive (`a5b28ced`).
2. **The «is my coach actually good» beat opens the reading** – «давай по рекомендации»: the
   `view` answer to `coach-real` opens the CURRENT pair's chemistry reading and her reply gains a
   band-true hunch line. Amends ruling V2 for that one stance with an INFORMATIONAL effect only –
   bond effects of tier-1 replies stay zero.
3. **Tournament names stay Latin** – «они вроде и так английские, мы их не локализуем» (the same
   class as the patch names and venues of RU-18).
4. **«Heavy пусть будет Мрачная»**; the round's other DRAFT rows approved («по остальным к вычитке
   ок»).
5. **The thin school-years small-talk subjects are filled in both languages** – «это тоже можно
   сюда же взять на двух языках»: every school / after-school subject cell to the K4 floor of 3.
6. **The bank model stays on trial** – «давай так попробуем, я проверю и скажу».

## 14.10.2026 – ROUND 52, HIS ANSWERS ON THE CLOSE (each verbatim in the round ledger)

1. **At a strained or cold bond she does not confide at a stint checkpoint either – and the
   silence shows** – «давай по рекомендациям»: the checkpoint talk keeps the bond gate every small
   talk has; a checkpoint the bond shuts leaves a parent-voice diary week note, so the player sees
   what the relationship cost.
2. **Every button speaks the app's font** – the same answer: `font-family: inherit` in the global
   `button` rule (measured 14.10: 12 of 12 visible buttons on the first three screens of a new game
   drew the browser's default face, none Manrope), shipped with a real-Chromium overflow sweep and
   before/after screenshots for his eye.
3. **The recency veto holds at a checkpoint** – she does not say twice what she said five to seven
   weeks earlier (0.6 % of windows, every one heard early).
4. **The year talk's cold share is left to her feel** – a third of played stints hear R75, not
   half; no lever pulled (a data point for the parked chemistry-pace question).
5. **All of it rides the same wave** – «всё в эту же волну грузи»: `r52/coach-feel`, PR #176; the
   round's DRAFT strings go to one review sheet for his later pass («собери лист на вычитку, я
   сделаю позже»).

## 15.10.2026 – ROUND 52, HIS REVIEW SHEET (his marks live in the sheet's db; counts and ids in the round ledger)

1. **The round's strings are his** – 192 rows reviewed: 134 approved as drafted, 56 rewritten by him
   and transferred verbatim; all `APPROVED` except RU09D-CFW-06 (his edit is 84 characters, over the
   scrap's 80 – his own MUST in the voice bible) and R71's six «полгода» rows, both held `DRAFT` on
   open questions.
2. **F3's quoted notes stay silent at a cold bond** – «ок» on the sheet's decision.
3. **The silence note as built** (88.9 % of shut checkpoints) – «ок».
4. **Manrope stays; the Coach Market rows get denser on narrow screens** – «Manrope оставить. При
   320 px прибавка до пяти строк / 90 px для повторяющихся карточек рынка слишком заметна: отдельно
   укоротить подписи или слегка пересобрать плотность строк, не возвращая системный шрифт.»
5. **His two questions are about the windows, not the words** – «полгода» (R71) is reachable from
   week 24 to 43 and its checkpoint is week 32; «год» (R73–R75) has no upper bound. Open with the
   architect's proposals, as is the Russian shelf row (4 + 2), which he left unmarked.

## 15.10.2026 – ROUND 52, HIS TIMING ANSWERS (his two review-sheet questions)

1. **«Полгода» means half a year** – «Точку на 28-ю нед.»: the half-year coach-talk checkpoint
   moves from week 32 to week 28 (6.4 months together) and the half-year rows' window narrows to
   weeks 24–31; R71's six «полгода» rows are approved with it.
2. **«Год» means the first year** – «Окно 48–63 нед.»: the year rows (R73–R75) get an upper bound,
   so ordinary small talk cannot raise them after ~15 months; the week-56 checkpoint stays.

## 21.10.2026 – ROUND 53, HIS ANSWERS ON THE SPECS (verbatim in the round ledger)

1. **A round is discussed before it is built** – «Мы сначала делаем спеку и обсуждаем каждый
   пункт. Я не говорил ничего строить». Spec, his word per item, then dispatch; builders no lower
   than sonnet («Исполнители не ниже sonnet»).
2. **The coach's pay ladder** – three bands: «до 51 места без изменений», elite from the first day
   «2к+ за неделю (2–3к вполне может быть ок)», «50–11 тренер с письмом повышает цену и в таблице
   все тренеры тоже должны подорожать», «1–10 еще дороже, но механизм остается», «10% с призовых…
   остаются» (10% title / 5% final); refusal of the band letter → the coach leaves at season end,
   and the whole market reprices. Famous names: «обмен может быть как раз разный, у кого-то
   химия, у кого-то бонус или спонсоры» – and sparring access («спарринги может и да»).
3. **Relationships on her page from the first known partner** – «можно сразу показывать уже
   что-то про отношения»; college with nobody keeps «Курс N из 4»; the name comes through the
   micro-dialogs by trust and openness («если отношения хорошие – то она расскажет, или
   "продавить"»), by the papers at the top tournaments, by phone from college; pressing costs
   −2 bond (the architect's number on his «как сам считаешь»).
4. **Weather in two stages, the third not now** – «спеку на 1 и 2 этапы»; rain never pauses the
   game («мы же не будем игру останавливать») – a commentator's line and «+1 кондиции»; indoor
   courts to the backlog («давай без него пока что»).
5. **The honest injury week** – the withdraw caution «будет очень наглядно»; letting the masseur
   go withdraws the entries in the gap – «я бы снял автоматически "доктор не пустил"».
6. **Cheap backlog items ride along** – «добавим что недорого»; fragility after an injury «в
   зависимости от самой травмы и ее сложности/продолжительности».
7. **The medical-team sentence off the coach cards** – «вынесем и поставим… как некий
   разделитель тиров просто блоком текста прямо под названием тира».

## 22.10.2026 – ROUND 53, HIS REVIEW SHEET (his marks live in the sheet's db; counts and ids in the round ledger)

1. **The round's strings are his** – 117 rows reviewed: 59 approved as drafted, 27 rewritten by him
   and transferred verbatim (11 weather lines, 10 name-road answers, the three honest-week notes,
   three pedigree-card lines); the commentary's seven and the letters' four approved as drafted.
   Three English sources moved at his ask – the ask / insist answers are reused at home and on the
   phone, so «smiled at her plate», «did not look up» and «went to her room» became channel-neutral
   («Нужна синхронная правка EN-источника и RU»). The 31 display-word rows he «restored» were the
   sheet's own defect (the extractor split on the escaped pipe) – the table was right, nothing
   transferred, the extractor rule recorded. Every r53 section is `APPROVED`.
2. **Elite plus a famous name breaking a wealthy family** – «это ок, игрок решает кого и когда
   нанимать»; with the rider: «показывайте полную стоимость сезона и отдельно объясняйте премию
   выше потолка ступени» – open, a UI item.
3. **Weather-driven bankruptcies at the edge are a release stop signal** – «раннее банкротство
   working/self-coached и middle/middle считаю стоп-сигналом для релиза, а не желательной
   сложностью. Нужен A/B на одинаковых сидах и разбор разницы по заявкам/поездкам/физио/призовым;
   смена пресета в тесте не чинит баланс» – the A/B is in the round ledger under the same date.
4. **Heat is not strengthened for the spec's sake** – «Жару не стоит усиливать до 4–6 п.п. только
   ради прогноза спеки: сначала решить, должна ли она так менять исход, либо поправить обещание» –
   open, with the architect's options.
5. **The press road at a cold bond** – «Имя из прессы при cold выглядит слишком частым обходом
   семейной тайны – рассмотрел бы более высокий порог известности» – open, one constant.
6. **Fragility and a fourth weather line** – «проверять по повторным травмам и реальным повторам
   текста» before either moves.
7. **The weather A/B is re-measured on a sensible policy** (his second message, 22.10) –
   «обязательно надо померить, сделай пожалуйста»; the player policy's result is in the round
   ledger: 0–1 bankruptcies of 90, the grinder arm's stop signal was its own.
8. **The press road reads the `known` standing** – «поднять порог до "known" (#100) – мне кажется
   да, про 200 нигде особо не говорят кажется»; built as one line in `booth.ts`, measured null in
   every band (the partner-name spec §6.2), kept as his word.
9. **A famous coach's card gets a marker** – «можно там какой-то маркер здвездочкой сделать…
   в левом нижнем углу карточки поверх фото… и написать какой бонус дает надо на карточке тоже»;
   the strings are proposed DRAFT in the coach-pay-ladder spec §3.4.1 and wait for his word.
10. **The build-out rides in the same wave** (his third message, 22.10) – «жара и ветер реплик не
    имеют – для этого тоже надо добавить несколько вариантов комментариев, чтобы не однообразно
    было, и для дождя тоже разные, дождь может ожидаться, быть сильным, слабым, долгим, коротким,
    может просто быть облачно… жару делаем под калибровку 2.73 % на снятие, реши какой вариант
    лучше, строки карточки ок, строй… все в эту же волну делаем». Built as W1 (heat: the onset
    divides by the day's factor, the hazard untouched), W2 (the card's star and rate line, the two
    strings APPROVED by «строки карточки ок»), W3 (13 booth lines, DRAFT). Weather icons: none to
    upload – the plate draws them inline (`WeatherPlate.vue`); his own SVGs are welcome.

## 27.10.2026 – THE BRANCH CLEAN-UP (his answers on the three questions)

«наведи порядок во всех наших лишних ветках и ворктри». Eight local branches already in main went;
the seven merged remotes (`docs/alpha-readiness`, `fix/principles-w1..w6`) and `codex/localization-ru`
(61 files long since landed and rewritten) wait for his own `git push origin --delete`. His three
answers: the four September `film/*` branches – «запушить как архив» → one `archive/film-2026-09` on
origin, locals deleted; the two August codex document branches stay («только localization-ru»);
the 10.10 container-arm ruling found unmerged on `loc/l1a` → «да, запушить и дать ссылку» – the
cherry-pick is this PR's first commit.

## 07.12.2026 – THE REPO TIDY

«что у нас за висящие ветки есть, или там файлы незакоммиченные, надо порядок навести, все сделать.
Если нужно, волну можешь собрать». Ninety-one untracked files were the devlog video sessions'
capture rig (fifteen `playwright.devlogN.config.ts`, `tools/devlogN/` with 1.5 GB of shots, forty
`tools/_vN_*` probes) – untracked by the video skill's own rule, so they moved whole to
`../ties-break-media-archive/tb-devlog-rig/`, nothing deleted; the GameJolt content plan of 12.10
was the one real document among them and lands here. The tidy wave is this PR.

## 18.12.2026 – ROUND 54: THE MOTHER'S ECHOES – HIS WORD ON A PLAYER'S IDEA (verbatim in the round ledger)

A Game Jolt player proposed tying the mother's long injury to the daughter's support and to a
sponsor's interest in the comeback story; he brought it as a draft for architectural review, and
after the architect's reading answered by voice:

1. **The brand still does not carry** – «Бренд не переносится. Да, моё слово остаётся, новая
   карьера – это действительно карьера дочки. Но мы можем посмотреть какие-то дополнительные
   фишки-плюшки в процессе этой карьеры, которые будут отсылками к бренду предыдущего игрока в
   поколении». References, never a transfer.
2. **The staff still does not carry, but may remember** – «он как бы присоединяется и вспоминает,
   говорит: да, мы же с твоей мамой работали».
3. **Specialists must not be locked while the family has the money** – «деньги-то у человека есть,
   мы же не можем запретить их тратить… если у нас так, то это точно надо переделать. Доступ
   открыт, хочешь – нанимай». The gate today is her first counting W-series result (his own
   ruling of the travelling-team plan), not an age; the 22.08 deferred question is open again.
4. **The mother does not return to the court and does not meet her daughter there** – «мне
   кажется, это странная история». Instead the press and the booth may compare them.
5. **The family academy in generation 2 is reopened** – «я, честно говоря, не помню этого
   решения… если у матери была академия и она её не продала, то теоретически дочка может пойти в
   эту академию с какими-то дополнительными бенефитами. Вот это уже есть о чём поговорить». The
   05.10 «не продана, а не основана» stands until he picks a variant.
6. **No bonus for an injury** – the mother's injury is an occasion for words («помнится, её мама
   получала такую же травму»), not a reward.
7. **Her voice on advertising is worth building, carefully** – «это дорогая часть, но в целом она,
   наверное, поддержит общую идею наших смоллтоков. Только надо её очень грамотно, мудро и хорошо
   сделать».
8. **Measure before anything** – «надо измерить, и, может быть, это вообще не имеет никакого
   смысла»; «режем на куски… распиши шаги… отрази всё в спеках».

Three draft specs and the plan: [mother-echoes](specs/mother-echoes-2026-12.md),
[specialists-before-pro](specs/specialists-before-pro-2026-12.md),
[her-say-on-ads](specs/her-say-on-ads-2026-12.md), [round-54-plan](plans/round-54-plan-2026-12.md).
Nothing is built until he answers each spec's questions (his 21.10 rule).

## 18.12.2026 – NO VIDEO AND NO HEAVY FILE IN GIT

«Проверь, чтобы никакие там видео, большие файлы не попадали на гит. Туда только документы идут,
код и вот это всё. Картинки, может быть, некоторые.» – said while the two August codex branches
were folded into `archive/codex-docs-2026-08` (24 documents, 287 KB, nothing else). The audit of
everything on GitHub found the architect's own breach: `archive/film-2026-09`, pushed 27.10, carries
four rendered clips (`tools/film/out/*.mp4`, five blobs, 16.5 MB) the September film branches had
committed. The clips are saved in `../ties-break-media-archive/tb-film-out-2026-08/` and the
archive's history is rewritten without them; replacing the branch on GitHub is his click. `main`
holds no video – the game's own sounds are 25 `.mp3` under `public/`, 2.9 MB. Now a gate:
`scripts/no-media.mjs` (in `npm run check` and CI) fails on a tracked video, raw-audio or archive
type and on any file over 5 MB; `.gitignore` denies the same types by default.

## 19.12.2026 – ROUND 54: HIS ANSWERS ON THE THREE SPECS (verbatim in the round ledger)

1. **The player is the parent, and in generation 2 the parent IS the mother** – «он же игроку
   говорит, а игрок – это мама и есть… мы как бы менеджер в роли той самой успешной матери, с
   которой все эти ребята общались до этого… чтобы у нас не было разрыва в этом подходе». Every
   line that «remembers the mother» addresses HER – a specialist says «мы с вами работали», a
   house writes to someone it has dealt with; the booth and the papers alone speak of «her mother».
2. **The mother's echoes** – the long-layoff threshold is 12 weeks; a specialist who worked with
   her brings a warm start to the chemistry; the recognising phrase goes to advertising houses
   too («для всего по мелочи»); lines about the daughter trailing her mother only if «максимально
   мягкие», decided on the sheet; the sponsor-tier ask stays parked.
3. **The family academy: variant В** – «это её корты», a discount while she is a junior, no asset
   on the wallet («настоящая плюшка») – and the daughter may refuse it: «я не хочу в твоей
   академии учиться, я хочу пройти путь сама… упёртый ребёнок». The 05.10 «не продана, а не
   основана» is superseded for this one benefit.
4. **All three specialists open from day one** – «деньги есть… не вижу ограничений… человек сам
   решит». The architect's dissent on the psychologist is a measurement and an honest card line,
   not a gate.
5. **Her word on advertising** – all four occasions written; «ask why» with variability by
   openness and bond («открытая может сразу сказать… закрытая может и потом не сказать… просто
   нет и всё»); one bond step, measured; the brand's disposition and a «not now» answer are worth
   digging into («копнуть поглубже»).
6. **Measure first where he said so** – the brand's return after a refusal, the specialists'
   early effect.


## 19.12.2026 – ROUND 54: «СТРОИМ» ON STEPS 2–8

«На шаги 2–8 строим точно. Целиком. Можно запускать… "Поднимает самообладание" – да, хорошая
строка вообще. Про 9 и 9б – ну, можем оставить.» After the three measurements of step 1 (the round
ledger): the specialists' gates go, the psychologist's card says what the measurement supports –
he raises her composure, about one point of wins, no promise about tight matches – and her word on
advertising with the house's disposition waits for a second wave, so the family academy ships
without the daughter's refusal for now.

## 21.12.2026 – PROTECTED ENTRIES: THE COUNTER BEFORE BOOKING, THE EXACT REFUND, NO WAITING FOR A SCHEMA MOVE

- A Game Jolt player's ask (to see how many protected entries stay for later before he books)
  came to the architect as a research task. The research found the refund on withdrawal wrong in
  three reproduced cases (the last entry is never handed back; one gifted; one lost).
- His word the same day: «Давай по своей рекомендации и фразы… сделай что-то, я скажу да, нет,
  или поправлю. Непонятно, чего нам ждать возврата схемы. Мы ни к чему не привязаны, как обычно,
  игроков нет, так что можно делать все что угодно.»
- So: the counter on both booking paths, a per-booking record of how she was admitted (schema
  v96 → v97) and the exact refund are built in one wave; the five lines are the architect's drafts
  for his yes, no or edit. Spec: [protected-entries](specs/protected-entries-2026-12.md).
