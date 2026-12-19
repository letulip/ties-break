// WHO SHE IS, AND HOW A WEEK IS PLANNED.
//
// The onboarding profile and its default, the training dials, and the two player-planned week types
// (a vacation, a practice match) with the recovery buff a good vacation leaves behind.
//
// Part of the `shared/protocol` module set – see src/shared/protocol.ts, which re-exports every
// name below under the historical public path. Nothing here imports that barrel back.

// ⚠ `shared/dates.ts` IMPORTS NOTHING AT ALL, which is what makes this edge free: `profileShapeError`
// below needs the days-in-month table and this module stays a leaf of the wire.
import { daysInBirthMonth } from '../dates'
// ⚠ AND `shared/countries.ts` IMPORTS NOTHING EITHER, for the same reason and to the same effect –
// see the country note above `profileShapeError`.
import { isPlayableCountry } from '../countries'
// ⭐ WAVE 10 – the dynasty's one engine type on the wire. TYPE-ONLY, so it is erased at compile
// time and this module stays a runtime leaf; `./narrative` has imported the same name from the
// same place since v72, which is the precedent rather than a new edge (see `DynastyHandover`).
import type { Temperament } from '../../engine/spirit'

export type FamilyBackground = 'wealthy' | 'middle' | 'working'
/** The coach ladder (docs/specs/coach-tiers.md), cheapest rung first. Replaces the old
 *  `CoachSetup = 'parent' | 'hired'` boolean, whose single `hired` band turned out to be a smear
 *  across three real tiers. `self` is the parent on the court – free as a coach, though the court
 *  is still rented. See src/engine/coach.ts for what each rung costs and what it is worth. */
export type CoachTier = 'self' | 'budget' | 'middle' | 'high' | 'elite'
/** WHERE A COACH FELL IN HIS OWN TIER'S CORRIDOR, in thirds (docs/specs/coach-match-edge.md §7).
 *  The only thing about his personal edge a screen may ever say: the VALUE is not observable in
 *  principle, the PLACE is what a family learns in a year. See `coachEdgePlacement`. */
export type CoachEdgePlacement = 'lower' | 'middle' | 'upper'
/** An inclination, not numbers: weights future skill growth (Phase 4), gives build identity now. */
export type PlayStyle = 'aggressive' | 'counterpuncher' | 'serve-first' | 'all-court'

export interface PlayerProfile {
  kidName: string
  /** family name (schema v7); shown in standings/news as "F. Last", full on the Kid screen */
  kidLastName: string
  /** boys' tour is post-v1 content */
  gender: 'girl'
  /** ISO 3166-1 alpha-2, e.g. 'RU'; flag emoji is derived from it in the UI */
  country: string
  background: FamilyBackground
  /** which rung of the coach ladder she is on (schema v22) */
  coachTier: CoachTier
  playStyle: PlayStyle
  /** 1-12 (schema v9). Relative-age-effect groundwork (round-3 QA item 16): picked at
   *  onboarding, purely cosmetic until Phase 4 wires the junior age-group dynamics it's
   *  meant to feed. */
  birthMonth: number
  /** her birth DAY within that month, 1-28/30/31 (owner, 30.07: «мы же будем ее с ДР на неделе поздравлять
   *  (и подарки дарить, кстати), чтобы точно знать на какой нам нужен день»).
   *
   *  ⚠ IT AFFECTS THE BIRTHDAY WEEK AND NOTHING ELSE - his own framing, and the right scope. The relative
   *  age effect is a MONTH-resolution idea (position inside the birth year), so `kidAgeExact` and
   *  `relativeAgeHeadStart` deliberately do not read this: refining 1/12 to 1/365 on a quantity whose whole
   *  meaning is "which part of the year" buys nothing, and threading a day into the development path would
   *  add precision nothing reads.
   *
   *  AND IT IS THE PLAYER'S, not derived, which is the part I had wrong. I proposed rolling it off the seed;
   *  he is right that a parent KNOWS his daughter's birthday - and a present has to be plannable, so the
   *  date has to be something he chose rather than something the game told him. */
  birthDay: number
}

export const DEFAULT_PROFILE: PlayerProfile = {
  /** ⚠ THE OWNER'S NAME, ASKED FOR TWICE (02.09): «я просил сделать дефолт на Alice Martin». It was
   *  'Vera' from the first onboarding and every prologue career inherited it, which is what made the
   *  ask visible – docs/specs/childhood-prologue-build-2026-09.md §2.8.
   *
   *  ⚠⚠ CHANGING IT MOVES THE THREE FROZEN CAREER HASHES in tests/coachTravelEdgeFixtures.ts, because
   *  `econ-bench`'s `openCareer` spreads this object and her name is PRINTED into `events` text. The
   *  measured per-key diff (two keys of 72: `profile` and `events`, everything else byte-identical,
   *  `rngMain` included) is over `FROZEN` there, and `PRE_NAME_VERA` + `careerHashUnderTheOldName`
   *  are the byte-level proof: the same career RE-WALKED under the old name reproduces all three old
   *  constants exactly, so the name and nothing else is in the difference. */
  kidName: 'Alice',
  kidLastName: 'Martin',
  gender: 'girl',
  country: 'US',
  background: 'middle',
  // A middle-class family's default is the STANDARD private coach, not the dearest one on the
  // ladder. The old default read `coachSetup: 'hired'`, which the spec's conversion prices at
  // ~$475/wk – an Elite coach, and precisely the wall this slice exists to close.
  coachTier: 'middle',
  playStyle: 'all-court',
  birthMonth: 6,
  birthDay: 15,
}

// =================================================================================================
// ⭐⭐ E-06 (05.09 engine review) – IS THIS A CAREER THE ENGINE MAY OPEN?
//
// CLAUDE.md invariant 1 says every command is re-validated engine-side, and `new` was the one
// command that took its payload on trust: it goes straight into `createWorld`. The review measured
// what that costs. `background: 'nope'` threw a bare `TypeError: undefined is not iterable` out of
// `ECONOMY.travelBgFactor[background]` deep inside `ensureSeason` – closed, but as a stack trace
// rather than a sentence – while `birthMonth: 13`, `birthMonth: 0`, `birthDay: 31` in February,
// `kidName: ''`, `coachTier: 'bogus'`, `playStyle: 'bogus'` and `country: 'ZZ'` were all ACCEPTED,
// ticked and reloaded without complaint (`coachTier: 'bogus'` silently yields a self-coached
// career). `new` is the one command that creates PERSISTED state out of its payload, so a payload
// it should never have taken becomes a career on the player's device.
//
// ⚠ IT IS `planShapeError`'s SHAPE AND `planShapeError`'s VOICE – returns the reason it is illegal,
// or null, and the worker prefixes the subject exactly as `setPlan` does. Same reason that one is
// not a boolean: the refusal has to be able to SAY which field, and a validator that answers
// true/false makes the caller invent the sentence.
//
// ⚠⚠ THE THREE ENUMERATIONS ARE DECLARED HERE, module-private, RATHER THAN IMPORTED. `COACH_TIERS`
// already exists in `engine/coach.ts`, and reaching for it would put a RUNTIME edge from the wire
// into the engine (and a second `COACH_TIERS` into the `shared/protocol` barrel, which
// `engine/world.ts` re-exports from – the duplicate-identifier failure CLAUDE.md names). They stay
// private and the drift is caught behaviourally instead: the test walks `engine/coach.ts`'s own
// `COACH_TIERS` through this function and every rung has to be accepted.
//
// ⚠⚠ `country` IS CHECKED AGAINST THE PLAYABLE LIST SINCE 06.09, AND USED TO BE CHECKED AS A SHAPE.
// The owner: «country проверяется на форму, а не по списку – мне кажется это надо исправить, у меня
// в планах было расширить список стран вообще». The old note here argued that the enumeration was
// `COUNTRIES` in `composables/countries.ts`, that that file's header rules it PRESENTATION, and that
// the engine may therefore only ask whether the value LOOKS like an ISO 3166-1 alpha-2 code – so
// 'ZZ' got through and cost a fallback label.
//
// BOTH HALVES OF THAT ARE TRUE AT ONCE, WHICH IS THE DESIGN, and the fix is the split rather than a
// side. *Which* countries are playable is a RULE and now lives in `shared/countries.ts`, which this
// module asks; *how* a country is rendered – the English name, the flag – is presentation and stays
// in the composable, which derives its keys from that same list. Neither file can drift from the
// other and neither had to learn about the other's job. See `shared/countries.ts`'s header for the
// whole argument, and for what adding a twenty-fifth country costs.
// =================================================================================================

const BACKGROUNDS_ALLOWED: readonly FamilyBackground[] = ['wealthy', 'middle', 'working']
const COACH_TIERS_ALLOWED: readonly CoachTier[] = ['self', 'budget', 'middle', 'high', 'elite']
const PLAY_STYLES_ALLOWED: readonly PlayStyle[] = ['aggressive', 'counterpuncher', 'serve-first', 'all-court']

/** The longest name a career may be opened under – PER FIELD, so `kidName` and `kidLastName` get
 *  twenty each and not twenty between them.
 *
 *  ⚠ TWENTY SINCE 06.09, AND IT WAS 200 (owner: «Ограничение имени 200 символов – а зачем нам такие
 *  длинные имена? мы же не твиттер… например 20»). Twenty is his own number and it is still twice
 *  the longest surname the game itself produces: `engine/season/names.ts` tops out at six characters
 *  for a first name (`Camila`, of 44) and ten for a surname (`Ostergaard`, of 211), so every name
 *  the world draws for a rival, for the next daughter on the ending screen and for the wizard's own
 *  dice fits with room to spare.
 *
 *  ⚠⚠ IT IS NO LONGER `saveGuard`'s `MAX_ID_CHARS`, AND THAT IS DELIBERATE RATHER THAN DRIFT. The
 *  spine rule there still refuses an imported save whose `profile.kidName` runs past 200, and it
 *  must: it reads files written by OLDER BUILDS, and a career started yesterday under a forty-
 *  character name is a legitimate file that has to keep loading. The two numbers answer two
 *  different questions – what a player may TYPE today, and what the reader must still ACCEPT – and
 *  the direction that matters is preserved: the creation cap is INSIDE the import cap, so every
 *  career this function opens can still be read back. (`MAX_ID_CHARS` is also the seed/careerId
 *  bound, and generated career ids run to ~30 characters, so moving it would refuse the game's own
 *  saves.) The test asserts the INEQUALITY where it used to assert the equality.
 *
 *  ⚠ AND THE WIZARD CARRIES THE SAME NUMBER as its inputs' `maxlength` (E-06's own risk note: a cap
 *  the wizard does not have is a cap that refuses a name a player really typed). So this bound is
 *  unreachable from the wizard by construction, which is what a hygiene guard should be. That is
 *  `ASSET_NAME_MAX_CHARS`'s own idiom, in that constant's own words: the screen sets the same number
 *  as the field's `maxlength`, so the cap is FELT while typing rather than met as a refusal. */
export const PROFILE_NAME_MAX_CHARS = 20

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

function nameError(value: unknown, what: string): string | null {
  if (typeof value !== 'string' || value.trim().length === 0) return `${what} is needed`
  if (value.length > PROFILE_NAME_MAX_CHARS) return `${what} is at most ${PROFILE_NAME_MAX_CHARS} characters`
  return null
}

/**
 * IS THIS A PROFILE A CAREER MAY BE OPENED ON? Returns the reason it is not, or null.
 *
 * Total over `unknown` on purpose – this is the engine's re-validation of a WIRE payload, and the
 * whole point is that the sender may be anything.
 *
 * ⚠ IT IS ONE OF THREE NOW, NOT THE WHOLE OF `new` (A-05, 26.09). `prologueShapeError` and
 * `dynastyShapeError` are further down this file, below the two handover shapes they read, and the
 * `new` case calls all three before `createWorld`. This one was on its own from 05.09 to 26.09 and the
 * gap was measured – see the A-05 block over the pair.
 */
export function profileShapeError(profile: unknown): string | null {
  if (!isObject(profile)) return 'A career needs a profile'

  const first = nameError(profile.kidName, 'A first name')
  if (first !== null) return first
  const last = nameError(profile.kidLastName, 'A family name')
  if (last !== null) return last

  if (profile.gender !== 'girl') return `Unknown gender: ${String(profile.gender)}`
  // ⚠ THE LIST, NOT THE SHAPE – see the country note in the block above. `'ZZ'` is a well-formed
  // alpha-2 code and is not a country this game offers, so it is refused here rather than surfacing
  // later as a bare label and a pair of stray letters where the flag belongs. The SENTENCE is
  // unchanged: it said «Unknown country» when it meant "not two capitals" and it says «Unknown
  // country» now that it means "not one of ours", which is the word that was always right.
  if (!isPlayableCountry(profile.country)) {
    return `Unknown country: ${String(profile.country)}`
  }
  if (!BACKGROUNDS_ALLOWED.includes(profile.background as FamilyBackground)) {
    return `Unknown family background: ${String(profile.background)}`
  }
  if (!COACH_TIERS_ALLOWED.includes(profile.coachTier as CoachTier)) {
    return `Unknown coach tier: ${String(profile.coachTier)}`
  }
  if (!PLAY_STYLES_ALLOWED.includes(profile.playStyle as PlayStyle)) {
    return `Unknown play style: ${String(profile.playStyle)}`
  }

  const month = profile.birthMonth
  if (typeof month !== 'number' || !Number.isInteger(month) || month < 1 || month > 12) {
    return 'A birth month is 1 to 12'
  }
  // ⚠ THE DAY IS JUDGED AGAINST ITS OWN MONTH, which is what makes `birthDay: 31` in February a
  // refusal rather than a date. `daysInBirthMonth` is the same function the wizard's own day picker
  // and the prologue's identity card count with – February is 28 there and 28 here, for the reason
  // that function's note gives (her birth year is not a leap year).
  const days = daysInBirthMonth(month)
  const day = profile.birthDay
  if (typeof day !== 'number' || !Number.isInteger(day) || day < 1 || day > days) {
    return `A birth day is 1 to ${days}`
  }
  return null
}

/** WHAT ONE KIND OF SESSION IS (v47, docs/specs/training-dials.md §2). Five blocks, one line each on
 *  the plan tab, seven checkboxes under it.
 *
 *  ⚠ `general` IS A KIND AND NOT AN ABSENCE OF ONE, and the whole migration rests on it. Four ticks
 *  across four kinds would also be "a bit of everything", and it is not the same thing: four ticks is
 *  four sessions and four billed hours, while ONE general tick is one session that touches all five
 *  skills. It is also what every shipped career has been doing – `growWeek` has always grown the five
 *  at one shared rate – which is precisely why a v46 save reads back as itself (§10).
 *
 *  ⚠ REST IS THE ABSENCE OF A TICK, not a sixth kind. A day whose array is empty is a day off, which
 *  removes the whole class of "what happens if you tick rest and serve on the same day". */
export type SessionKind = 'general' | 'serve' | 'rally' | 'fitness' | 'matchplay'

/** ⚠ APPEND-ONLY, like `SKILL_KEYS`, and for a weaker reason than that one: no draw walks this array,
 *  but the plan tab's block order is read off it and a save carries the strings. Order is display. */
export const SESSION_KINDS: readonly SessionKind[] = ['general', 'serve', 'rally', 'fitness', 'matchplay']

// --- the childhood prologue's handover (phase 4) --------------------------------------------------
// docs/specs/childhood-prologue-build-2026-09.md §4. The nine years the player lived, on the wire,
// so `createWorld` can spend them on a girl who is already fourteen when the game opens.
//
// ⚠⚠ NOTHING HERE IS PERSISTED AND NO SAVE FIELD IS OWED. This rides the `new` COMMAND, not the
// world: §4's whole list – `startingSkills` shifted post-draw, `fundsCents`, `playStyle`,
// the coach rung – is applied AT CREATION onto fields every save has carried since v22, so a career
// that came through the prologue and one that came through the wizard are the same object with
// different numbers in it. `SAVE_SCHEMA_VERSION` (69) does not move, no migration is owed and no
// fixture is added. See `createWorld` for the applied end and docs/specs/childhood-prologue-money-
// 2026-09.md for the one piece of arithmetic that is new.

/** ONE YEAR OF HER CHILDHOOD, as the prologue hands it over.
 *
 *  ⚠ IT LIVES HERE RATHER THAN IN `src/prologue/cards.ts` (where phase 2 declared it) BECAUSE IT
 *  CROSSES THE WIRE. The card table and the worker now read one declaration instead of two, and the
 *  engine's own `ChildhoodYear` (engine/childhood.ts) stays where it is: that module is pinned as
 *  importable by `engine/world.ts` alone, so the protocol may not reach it, and
 *  `tests/prologue-cards.test.ts` asserts the two shapes are assignable in both directions. */
export interface PrologueYear {
  /** her age at the START of the year: 5 through 13 – one of `PROLOGUE_YEAR_AGES` below */
  age: number
  /** how much tennis, 0 (none) .. 1 (as much as anyone does at any age) – ABSOLUTE, not relative to
   *  her age. That is phase 1's anti-grind mechanism and nothing downstream may soften it. */
  practice: number
  /** who taught her, 0 (a parent on a municipal court) .. 1 (a club, where the coaches are) */
  teaching: number
  focus: SessionKind
}

/** ⭐⭐ THE NINE AGES A HANDOVER MAY NAME, 5..13 – the wire's own copy of the childhood's window, and
 *  `prologueShapeError` below is its one reader.
 *
 *  ⚠⚠ IT IS SPELLED HERE AND NOT IMPORTED, AND THAT IS INVARIANT 1 RATHER THAN LAZINESS. The engine's
 *  `CHILDHOOD_AGES` (engine/childhood.ts) is these nine numbers, derived from `CHILDHOOD.startAge` /
 *  `endAge` – but `tests/childhood.test.ts` pins that module's importer set as EXACTLY
 *  `['engine/world.ts', 'prologue/pool.ts']` and reddens on a third importer, and `src/prologue/
 *  cards.ts`' `CARD_AGES` is UI-side, which the same test's second half forbids `shared/` to reach.
 *  `src/prologue/handover.ts` met this identical wall and wrote the reason down: «IT MAY NOT IMPORT
 *  `engine/childhood.ts` for the nine, however natural `CHILDHOOD.startAge` would read». So the
 *  protocol is once again the one roof both sides are allowed under – `FIRST_COURT_AGE`'s own idiom,
 *  for `FIRST_COURT_AGE`'s own reason.
 *
 *  ⚠ THE AGREEMENT IS THEREFORE PINNED RATHER THAN IMPORTED: `tests/prologue-handover.test.ts`
 *  asserts this array equals both `CHILDHOOD_AGES` and `CARD_AGES`, which is a join only a test can
 *  make. A childhood that grew a tenth year reddens there instead of quietly widening what the wire
 *  accepts, and a wire that narrowed would refuse a real handover – the worse of the two defects. */
export const PROLOGUE_YEAR_AGES: readonly number[] = [5, 6, 7, 8, 9, 10, 11, 12, 13]

/** ⭐ v84 – ONE WEEKEND SHE PLAYED, as the persisted trace keeps it (the album spec,
 *  docs/specs/the-album-2026-09.md §3, ruled path (а) 19.09). The same five numbers and the derived
 *  outcome `src/prologue/run.ts`'s `PlayedOpen` carries – `tests/album-trace-schema.test.ts` asserts
 *  the two shapes are assignable, the `PrologueYear`/`ChildhoodYear` discipline one type up. */
export interface PrologueTraceOpen {
  readonly age: number
  readonly index: number
  /** 0 is the title, `rounds` is a first-round exit – `LocalOpen.finish`'s own index */
  readonly finish: number
  readonly rounds: number
  readonly wins: number
  /** derived from `finish` in the prologue (`outcomeOf`), carried so a reader reads one thing –
   *  `PlayedOpen`'s own argument, kept because the trace is that row persisted */
  readonly outcome: 'won' | 'final' | 'lost'
}

/** ⭐⭐ v84 – WHAT THE CHILDHOOD LEFT BEHIND: the compact slice of `PrologueRun` the album's first
 *  chapter reads (the album spec §3, his ruling 19.09: «хорошо бы, чтобы в финальный альбом что-то
 *  оттуда попадало тоже вообще. Первый раз на корте, первый турнир и/или победа»).
 *
 *  ⚠ IT IS PERSISTED (`WorldState.prologueTrace`) AND THIS IS THE WHOLE OF IT. `origin` is NOT here
 *  – the family's background already lives on the profile, and a second copy would be two sources
 *  of truth for one fact. `picks` and `entries` are the run's own age-keyed answer ids; `opens` is
 *  the weekends in the order she played them. Everything the chapter derives (first court, first
 *  tournament, first win, first cup) is READ off these at assembly time, never stored beside them.
 *
 *  ⚠ WRITTEN ONCE, AT THE HANDOVER, BY `createWorld` AND BY NOTHING ELSE – `null` for every wizard
 *  career and every save that predates it (his word on the missing back-fill: «это не страшно»).
 *  A childhood that was never walked leaves no record, and the album's first chapter honestly does
 *  not exist for it. */
export interface PrologueTrace {
  /** age -> the id of the option taken that year (`PrologueRun.picks`) */
  readonly picks: Readonly<Record<number, string>>
  /** age -> the answer to that year's tournament question (`PrologueRun.entries`) */
  readonly entries: Readonly<Record<number, string>>
  /** the weekends she played, in the order she played them (`PrologueRun.opens`) */
  readonly opens: readonly PrologueTraceOpen[]
}

/** ⭐⭐ THE AGE OF THE FIRST DAY ON A COURT, and it is a FIXED SCENE rather than a choice (owner,
 *  20.09). The prologue's age-6 card – «She asks to go back to the court», continue label «Sign her
 *  up» – is the scene, it carries no options, and every walked childhood passes through it. So the
 *  first court day happened at six on every career that has a trace, and nothing in the trace has to
 *  record it.
 *
 *  ⚠⚠ IT IS ONE CONSTANT IN ONE PLACE BECAUSE THE TWO READERS HAD DRIFTED. `src/prologue/cards.ts`
 *  spells the card's own `age`; `engine/world/albumBook.ts` dates the album's `first-court` frame.
 *  The album used to take the age of the FIRST `trace.picks` entry, and the first pick a walked
 *  childhood writes is at **eight** (ages 6 and 7 are continue-only cards) – so the sunniest sheet
 *  in the book printed «Age 8» over «First day on court», and the unit test hid it behind a
 *  hand-built `picks: { 6: … }` that no engine path can produce. The two readers now cannot disagree.
 *
 *  ⚠ IT LIVES IN THE PROTOCOL, not in either reader, for `PrologueYear`'s own reason one type up:
 *  the prologue is UI-side and the album is engine-side, and `shared/` is the only roof both are
 *  allowed under (invariant 1). */
export const FIRST_COURT_AGE = 6

/** WHAT THE NINE CARDS CAME TO – the whole of what a prologue hands `createWorld`.
 *
 *  ⚠ TWO FIELDS AND NOT FIVE. The build she arrives with, the rung she arrives on and the style she
 *  earned are all DERIVED in the engine from `years`, because deriving them in the UI would mean the
 *  UI importing `engine/childhood.ts` – which `tests/childhood.test.ts` pins as reachable from
 *  `engine/world.ts` and nothing else. `spentCents` is here because the costs live in the card table
 *  and the engine has no way to re-derive them. */
export interface PrologueHandover {
  readonly years: readonly PrologueYear[]
  /** what the nine years cost, in cents (house law: money is in cents everywhere) */
  readonly spentCents: number
  /** ⭐ v84 – the childhood's own record, for the album's first chapter (`traceOf` in
   *  src/prologue/run.ts builds it off the finished run; `createWorld` persists it once).
   *
   *  ⚠ OPTIONAL BECAUSE IT WIDENS A SHIPPED WIRE SHAPE (`AdOfferTerms.category?`'s own precedent):
   *  every handover the walk sends carries one, and a caller built before the field – a bench, a
   *  probe – honestly hands over a childhood with no record, which persists as `null` and reads as
   *  a wizard career's album. Absence invents nothing. */
  readonly trace?: PrologueTrace
}

/** ⭐⭐⭐ WHAT CROSSES FROM ONE CAREER TO THE NEXT – the dynasty's whole inheritance, and there is
 *  nothing else (docs/specs/the-dynasty-2026-09.md §3; wave 10 T1). His ask, 11.09: «в конце карьеры
 *  можно сделать хук на новую карьеру через ребенка, например».
 *
 *  ⚠⚠ IT IS `PrologueHandover`'s PRECEDENT AND NOT A NEW PATTERN, which is why it is declared HERE,
 *  beside it, rather than beside the ending that builds it: one optional argument to `createWorld`,
 *  absent on every career the game has ever created, and the absence is the identity rather than a
 *  hole. The two are also independent – a dynasty career still WALKS a childhood, so `createWorld`
 *  can be handed both at once and the fifth argument does not replace the fourth.
 *
 *  ⚠ THE BLOCK IS SELF-CONTAINED ON PURPOSE (§3). The mother's save may be deleted, exported or lost
 *  before her daughter's first week, so everything the new career is ever allowed to say about her
 *  is in these fields – nothing downstream is left with a reason to go and read a career that may
 *  no longer be there.
 *
 *  ⚠ `Temperament` IS AN ENGINE TYPE ON THE WIRE, and that edge already exists: `./narrative` imports
 *  the same name from the same module (`import type { SpiritBand, Temperament } from
 *  '../../engine/spirit'`). A type-only import is erased at compile time, so `shared/` stays a leaf
 *  at runtime and invariant 1 is untouched. */
export interface DynastyHandover {
  /** the mother's own generation + 1 – `1` for the first daughter of a career that had no dynasty */
  readonly generation: number
  /** ⚠⚠ THE CHILD'S SEED, DERIVED AND NEVER DRAWN: `${ancestorRoot}:dynasty:${generation}`, where the
   *  root is the mother's own `ancestorSeed` or, in generation one, her seed. One root threads a whole
   *  line, so the same ancestor taken through the same rulings always produces the same daughter –
   *  §7's determinism law, and the sketch's own phrase.
   *
   *  ⚠ CONSUMED AT CREATION AND DELIBERATELY NOT PERSISTED: the new world's `seed` IS this string, so
   *  a copy of it on `DynastyRecord` would be a second spelling of one fact. */
  readonly childSeed: string
  /** §4 – the wealth BAND the mother's own account maps onto, never a raw balance and never a fourth
   *  corridor. The prologue's origins card is not asked on a dynasty run because this answers it.
   *  ⚠ Consumed at creation too (it becomes `profile.background`), and not persisted for the same
   *  reason `childSeed` is not. */
  readonly background: FamilyBackground
  /** ⚠ THE ONE PREDICATE THE DOOR'S TWO TEXTS FORK ON (§2) – `wasThereAChild`, asked once, at the
   *  ending. True: the girl was born on tour, and the door may say how old she is from `bornWeek`
   *  arithmetic. False: the birth is written after the farewell («роды случились после», his 20.09
   *  ruling) and NO age claim may be made anywhere, because none is true. */
  readonly raisedOnTour: boolean
  /** ⚠ HER NAME, AND THE DAUGHTER'S IS NOT HERE. «имя выбирает родитель» (20.09) – nothing in this
   *  wave may invent a first name, in a string or in a fixture. `last` is what the identity card
   *  pre-fills and locks; `first` is the mother's, for the texture that names HER. */
  readonly motherName: { readonly first: string; readonly last: string }
  /** ⚠⚠ THE MOTHER'S COUNTRY, AND IT IS THE ONE FIELD ON THIS BLOCK THAT THE SPEC'S §3 LIST DOES NOT
   *  SPELL. It is here because the spec's §6.2 REQUIRES it in as many words – «the country pre-fills
   *  from the mother's and stays editable» – and nothing else that crosses could supply it: the new
   *  career's profile is built before any save is read, and the mother's may be gone. Added by the
   *  builder with the reason written here rather than left as a ruled behaviour quietly not built;
   *  it is one line to revert, and reverting it drops §6.2's pre-fill and nothing else.
   *
   *  ⚠ IT COSTS NO SCHEMA MOVE, which is what makes it cheap: like `childSeed` and `background` it is
   *  CONSUMED AT CREATION (it becomes `profile.country`, which the player may then change) and is not
   *  persisted on `DynastyRecord`. ISO 3166-1 alpha-2, already validated – it comes off a profile
   *  `profileShapeError` accepted. */
  readonly motherCountry: string
  /** ⭐⭐ v86 T10 (his 22.09 ruling: «мы можем где-то у себя сохранять день и месяц рождения для
   *  подлинности истории в династии … если два ребенка было и больше, давать пользователю выбор из
   *  этих двух-трех дат») – THE REAL BIRTH DATES OF THE DAUGHTERS, in birth order. Each is the
   *  calendar date of the Monday `ChildRecord.bornWeek`'s week starts on (`weekMonth` /
   *  `weekStartDay` – shared/dates, the ONE calendar both sides already read), so the date is
   *  derived from the recorded birth and never invented. EMPTY on the epilogue variant – a birth
   *  written after the farewell has no recorded week, and the identity card stays free there.
   *
   *  ⚠ CONSUMED AT CREATION like `childSeed`: the chosen date becomes `profile.birthMonth/birthDay`
   *  and the rest are not persisted – the sisters live in the mother's save, not in this one. */
  readonly childBirthdays: readonly { readonly month: number; readonly day: number }[]
  /** §7 – the lean's one input. Her BIRTH temperament, which is what `world.temperament` holds. */
  readonly motherTemperament: Temperament
  /** ⚠ HER CAREER AS FACTS AND NEVER AS ADJECTIVES – `EndingView.academy`'s own rule. Every string
   *  the new career is licensed to say about her (§5, §6) reads one of these five, so a mother who
   *  won nothing licenses nothing: «the mother's own story prices the texture, not the availability». */
  readonly motherCareer: {
    /** summed over `trophiesByTier`, the same fold `buildEndingView` already does for its own count –
     *  the WHOLE cabinet, junior and domestic shelves included. The album's «Titles: N» and the
     *  diary's club-level speech lines read this one honestly; anything that claims a PRO stage
     *  reads `proTitles` below. */
    readonly titles: number
    /** ⚠⚠ THE PRO SHELVES ALONE (`TIERS[tier].track === 'wta'`), and the field exists because the
     *  full count above OVERCLAIMED (caught at the architect's review, 22.09): the booth's cabinet
     *  pool («her mother won here») licensed off `titles > 0`, which a junior-cabinet mother
     *  satisfies without ever winning a professional event. Stage claims read THIS. */
    readonly proTitles: number
    /** ⭐⭐⭐ v89 (the college scene, T4 – docs/specs/the-college-scene-2026-09.md §4.2) – THE STUDENT
     *  CABINET: the count of her BANKED college years whose championship she WON (`wonTheLeague`,
     *  `engine/collegeLeague.ts`, over `world.college.years`), and 0 on every career that never
     *  enrolled – which is every career the game has created so far.
     *
     *  ⚠⚠ WHAT IT DOES **NOT** COUNT, because `proTitles`' own lesson is that a count nobody named
     *  precisely gets read by something that needed a different one. A STUDENT TITLE IS NOT A WTA
     *  TITLE: the College League awards zero prize money and zero ranking points BY DESIGN (a paying
     *  student fixture would make four years of college a ranking route and unmake the fork – that
     *  file carries the argument), so nothing counted here is also in `titles`, `proTitles` or
     *  `slams`, none of it moved `bestRank`, and **no claim about a professional stage may be licensed
     *  off it**. It is also not a count of her college YEARS and not a count of her college MATCHES –
     *  a year she played and lost counts 0, and a year with no championship at all (a v55 save
     *  migrated mid-freeze, or a year an ending cut short before the fixture's week) counts 0 too.
     *
     *  ⚠ REQUIRED AND NEVER OPTIONAL: the field is a COUNT and 0 is its honest value, so an optional
     *  field would be a second spelling of zero – and every reader would owe a `?? 0` that the next
     *  one forgets. The v88 -> v89 migration back-fills it for saves that predate the field.
     *
     *  ⚠ THE BOOTH READS IT INSIDE THE SHIPPED LICENCE AND NEVER WIDENS IT – `lineageLicensed`
     *  (`world/spotlight.ts`) is untouched, because «A COLLEGE-FORK MOTHER LICENSES NOTHING» is a
     *  shipped ruling of the dynasty spec's §2 and not this wave's to overturn. See
     *  `boothLineageLines` in `src/viz/commentary.ts` for the three-arm fork this feeds. */
    readonly collegeTitles: number
    /** ⚠⚠ THE PRO TABLE ALONE – `bestRankOn(world, 'wta')`, or null for a career that never held a
     *  WTA rank. NOT `bestRankEver`, which returns the highest ladder REACHED: on a junior-only
     *  career that is the junior table, and a junior #3 fed to `motherWasKnown` – whose bar,
     *  `newsRankKnown`, is a WTA-table number by D1's own ruling – lit the news floor for a mother
     *  the professional press never saw. Caught at the architect's review, 22.09, off a probe row
     *  reading «bestRank 3» on an 89-week-old career. `null` never qualifies for anything – §5's
     *  news floor says so in as many words. */
    readonly bestRank: number | null
    /** the slam shelf alone, out of the `titles` above */
    readonly slams: number
    /** the absolute career week her story stopped having a next one */
    readonly endedWeek: number
    /** ⚠ THE ENDING'S ID, AS A `string` RATHER THAN AS `CareerEndingType`, AND THAT IS THE SPEC'S OWN
     *  SPELLING. This field is copied onto a PERSISTED record that outlives the union: a save written
     *  by a build with a tenth ending would carry an id this build's union does not have, and typing
     *  it narrowly would make the type lie about a value the save really holds. It is texture licence
     *  and nothing else – no mechanic may branch on it. */
    readonly endingKind: string
    /** ⭐⭐ v96 (round 54, step 3 – docs/specs/mother-echoes-2026-12.md §4.1–§4.5) – THE FACTS HER
     *  DAUGHTER'S ECHOES READ. Six, all read by `dynastyHandoverOf` off the finished world, none a
     *  mechanic of its own. ⚠ On a dynasty begun BEFORE v96 the migration writes the empty answer
     *  (`null / false / false / null / [] / null`): unknown is unknown, and those echoes simply do not
     *  fire for that daughter.
     *
     *  her longest RECOVERED layoff, off `CareerTotals.longestLayoff` (the recovery week stays behind). */
    readonly longestLayoff: { readonly weeks: number; readonly kind: string } | null
    /** she ever had a masseur / a psychologist – `CareerTotals.everMasseur` / `everPsychologist` */
    readonly hadMasseur: boolean
    readonly hadPsychologist: boolean
    /** the brand of her LAST signed kit letter (latest `decidedWeek`), or null when she never signed one */
    readonly kitHouse: string | null
    /** the distinct brands of her signed advertising letters, SORTED – one order whatever the inbox's */
    readonly adHouses: readonly string[]
    /** the best academy rung the family OWNED (delivered) at the end – `'academy-land'`,
     *  `'academy-courts'`, `'academy-building'` – or null */
    readonly academyStage: string | null
  }
}

// =================================================================================================
// ⭐⭐⭐ A-05 (the principles review, 26.09; ruling 8a) – THE OTHER TWO PAYLOADS `new` USED TO TRUST
// =================================================================================================
//
// `profileShapeError` is E-06's fix (05.09) and it was only ever a third of the command. The worker's
// `new` case checked the profile and then handed `msg.prologue` and `msg.dynasty` into `createWorld`
// untouched – its own note said so out loud, «THE FIFTH ARGUMENT RIDES THROUGH UNTOUCHED», and the
// reason given for the dynasty did not hold: `createWorld` REPLACES the accepted background with
// `dynasty.background` (world.ts) after the check has already run.
//
// WHAT WENT THROUGH, measured at the baseline (A-05's table):
//   * `spentCents: NaN` (or absent)  -> a career born with `fundsCents = NaN`, still NaN four ticks
//     later; the autosave codec writes it as `null` and the export file is then REFUSED by the import
//     gate. The clamp documented as the guard for this – `prologueFundsCents`, engine/economy.ts –
//     is `Math.max(-1, Math.min(1, x))`, and that returns NaN for NaN. Arithmetic cannot clamp NaN.
//   * `years[0].practice: NaN`       -> five of five skills NaN, and THAT file exports and re-imports
//     cleanly, because the import spine checks `fundsCents` and not `skills`.
//   * `years: null`                  -> a career born on a different coach rung than the profile
//     chose. Silently a different career.
//   * `dynasty.background: 'bogus'`  -> a bare `TypeError` («undefined is not iterable»), which is
//     the unnamed-crash class E-06 exists to close.
//
// ⚠⚠ NOT REACHABLE THROUGH THE SHIPPED SCREENS, which is why A-05 is a P2 and why the acceptance
// proof is the other direction: `tests/prologue-handover.test.ts` walks all 32 runs the card table can
// produce and every one of them must PASS these checks. A validator that refuses a real handover is a
// worse defect than the one it fixes, so that walk is the gate on this code and not a formality.
//
// ⚠ THE TWO SENTENCES ARE DRAFTS FOR THE OWNER'S PASS (invariant 4), tabled verbatim in
// docs/plans/principles-fix-strings-2026-09.md and pinned both ways by
// tests/principles-fix-strings-roundtrip.test.ts. They say what could not be read and nothing else:
// no apology, no advice, and no field name a player could not act on. Reachable only by a malformed
// payload, so they are diagnostics a player should never see – which is exactly why they must not
// pretend to be help.

/** ⚠ DRAFT (invariant 4) – the whole refusal for a childhood handover the wire cannot read. ONE
 *  sentence for every reason: a player cannot act on WHICH field of a payload they never typed was
 *  wrong, and `new`'s existing shape puts it behind «New career: ». */
export const PROLOGUE_HANDOVER_REFUSAL = 'The childhood cannot be read'

/** ⚠ DRAFT (invariant 4) – the same, for the block that crosses from the mother's career. «Story» is
 *  the word the shipped dynasty copy already uses for it (`DYNASTY_COPY.familyNote`: «The means she
 *  starts with are her mother's story, not a choice.»), so the sentence names nothing new. */
export const DYNASTY_HANDOVER_REFUSAL = 'The mother\'s story cannot be read'

/** 0..1 INCLUSIVE AND FINITE – the shape of both of a prologue year's dials. `Number.isFinite`
 *  refuses NaN and both infinities, which the comparisons alone cannot: every comparison against NaN
 *  is false, so `!(x < 0) && !(x > 1)` would ACCEPT it. That is the same hole one layer up, where
 *  `Math.min`/`Math.max` pass NaN through. */
const isUnitDial = (v: unknown): boolean => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1

/** A WHOLE COUNT, `min` or more. `Number.isInteger` refuses NaN, the infinities and 0.5 in one call. */
const isCount = (v: unknown, min: number): boolean => typeof v === 'number' && Number.isInteger(v) && v >= min

/**
 * IS THIS A CHILDHOOD A CAREER MAY BE OPENED ON? Returns the reason it is not, or null.
 *
 * Total over `unknown` on purpose, exactly as `profileShapeError` is: this is the engine's
 * re-validation of a WIRE payload and the sender may be anything.
 *
 * ⚠ `undefined` IS VALID AND IS THE WIZARD PATH. `PrologueHandover` is an optional argument to
 * `createWorld` and absence is the identity – every career the game made before the prologue existed
 * hands over nothing. `null` is NOT the same thing and is refused: the wire type does not offer it, so
 * a `null` here is a caller that built the field and got it wrong.
 *
 * ⚠ IT CHECKS `years.length` AND NOT `=== 9`. A run of the shipped table is always nine, but a bench
 * or a probe handing over four honest years is a legal childhood and `childhoodWalk` normalises over
 * whatever length it is given; the CAP is what matters, because a payload with two hundred rows is
 * arithmetic nobody priced. The cap is the childhood's own window and never a literal.
 *
 * ⚠ AND IT DOES NOT CHECK THAT THE AGES ARE DISTINCT OR IN ORDER, deliberately: `childhoodArrival`
 * folds the rows it is given in the order it is given them and makes no claim about either. A rule
 * this function does not need is a rule that would one day refuse a caller for no reason.
 */
export function prologueShapeError(prologue: unknown): string | null {
  if (prologue === undefined) return null
  if (!isObject(prologue)) return PROLOGUE_HANDOVER_REFUSAL
  const years = prologue.years
  if (!Array.isArray(years) || years.length > PROLOGUE_YEAR_AGES.length) return PROLOGUE_HANDOVER_REFUSAL
  for (const row of years) {
    if (!isObject(row)) return PROLOGUE_HANDOVER_REFUSAL
    if (typeof row.age !== 'number' || !PROLOGUE_YEAR_AGES.includes(row.age)) return PROLOGUE_HANDOVER_REFUSAL
    if (!isUnitDial(row.practice) || !isUnitDial(row.teaching)) return PROLOGUE_HANDOVER_REFUSAL
    if (!SESSION_KINDS.includes(row.focus as SessionKind)) return PROLOGUE_HANDOVER_REFUSAL
  }
  // ⚠ AN INTEGER, BECAUSE THE HOUSE LAW IS CENTS: half a cent is not money, and `prologueFundsCents`
  // divides this by a swing constant and rounds once. Negative is refused because a childhood that
  // PAID the family is not a state the card table can produce, and the reserve model reads the number
  // as a spend.
  if (!isCount(prologue.spentCents, 0)) return PROLOGUE_HANDOVER_REFUSAL
  // ⚠ THE TRACE IS OPTIONAL AND IS CHECKED ONLY AS FAR AS `createWorld` READS IT – an object. Its
  // three fields are album texture: `assembleAlbum` reads them defensively and a missing chapter is
  // an honest absence (`PrologueTrace`'s own note: «a childhood that was never walked leaves no
  // record»). Refusing a trace on a field nothing branches on would be a rule with no defect behind it.
  if (prologue.trace !== undefined && !isObject(prologue.trace)) return PROLOGUE_HANDOVER_REFUSAL
  return null
}

/**
 * IS THIS AN INHERITANCE A CAREER MAY BE OPENED ON? Returns the reason it is not, or null.
 *
 * ⚠⚠ `background` IS THE ONE FIELD WITH A DEFECT BEHIND IT AND THE REST ARE STRUCTURAL. That field is
 * the measured crash: `createWorld` writes it onto the profile AFTER `profileShapeError` has run, and
 * `ECONOMY.startingFundsCents[background]` on an unknown band is `undefined`, which threw a bare
 * `TypeError` two lines later. Everything else here is the shape `createWorld` and `plainDynasty`
 * copy field by field, asked for as the type declares it.
 *
 * ⚠ `motherTemperament` IS CHECKED AS A NON-EMPTY STRING AND NOT AGAINST THE ENGINE'S LIST, and the
 * boundary is the reason rather than an oversight: `Temperament` is imported here TYPE-ONLY (see this
 * module's header), so `shared/` stays a runtime leaf; importing the engine's value list to validate
 * it would trade invariant 1 for a check on a field that only picks texture. Named here so the next
 * reader knows it was a choice.
 *
 * ⚠ `childBirthdays` MAY BE EMPTY. That is the epilogue variant's own state – «a birth written after
 * the farewell has no recorded week» – and refusing it would refuse the real handover of every career
 * whose daughter arrived after the goodbye.
 */
export function dynastyShapeError(dynasty: unknown): string | null {
  if (dynasty === undefined) return null
  if (!isObject(dynasty)) return DYNASTY_HANDOVER_REFUSAL
  if (!BACKGROUNDS_ALLOWED.includes(dynasty.background as FamilyBackground)) return DYNASTY_HANDOVER_REFUSAL
  // ⚠ ONE OR MORE: `1` is the first daughter of a career that had no dynasty, so 0 is a generation
  // nothing can be the child of.
  if (!isCount(dynasty.generation, 1)) return DYNASTY_HANDOVER_REFUSAL
  // The child's seed BECOMES the new world's `seed`, and an empty seed is a career with no dice.
  if (typeof dynasty.childSeed !== 'string' || dynasty.childSeed.trim().length === 0) return DYNASTY_HANDOVER_REFUSAL
  if (typeof dynasty.raisedOnTour !== 'boolean') return DYNASTY_HANDOVER_REFUSAL
  const name = dynasty.motherName
  if (!isObject(name) || typeof name.first !== 'string' || typeof name.last !== 'string') return DYNASTY_HANDOVER_REFUSAL
  // ⚠ A STRING AND NOT A PLAYABLE COUNTRY. It only PRE-FILLS the identity card, which the player may
  // then change, and `profileShapeError` is what judges the country the career is actually opened on –
  // so `isPlayableCountry` here would refuse a mother from a build whose country list has since moved.
  if (typeof dynasty.motherCountry !== 'string') return DYNASTY_HANDOVER_REFUSAL
  if (typeof dynasty.motherTemperament !== 'string' || dynasty.motherTemperament.length === 0) return DYNASTY_HANDOVER_REFUSAL
  if (!Array.isArray(dynasty.childBirthdays)) return DYNASTY_HANDOVER_REFUSAL
  for (const born of dynasty.childBirthdays) {
    if (!isObject(born)) return DYNASTY_HANDOVER_REFUSAL
    if (!isCount(born.month, 1) || (born.month as number) > 12) return DYNASTY_HANDOVER_REFUSAL
    if (!isCount(born.day, 1) || (born.day as number) > 31) return DYNASTY_HANDOVER_REFUSAL
  }
  const career = dynasty.motherCareer
  if (!isObject(career)) return DYNASTY_HANDOVER_REFUSAL
  for (const count of [career.titles, career.proTitles, career.collegeTitles, career.slams, career.endedWeek]) {
    if (!isCount(count, 0)) return DYNASTY_HANDOVER_REFUSAL
  }
  // ⚠ `null` IS A VALUE HERE AND NOT AN ABSENCE – «a career that never held a WTA rank», and §5's news
  // floor says a null qualifies for nothing. A rank is 1 or better-numbered, never 0.
  if (career.bestRank !== null && !isCount(career.bestRank, 1)) return DYNASTY_HANDOVER_REFUSAL
  if (typeof career.endingKind !== 'string') return DYNASTY_HANDOVER_REFUSAL
  return null
}

/** Weekly time split in percent; train + rest === 100. */
export interface WeekPlan {
  /** ⚠ LEGACY AND KEPT, AND SINCE v47 A PROJECTION OF `week` RATHER THAN THE PLAN ITSELF: 4 sessions
   *  -> 60/40, 5 -> 75/25, 6 -> 85/15 (`planTrainPct`). Four engine systems and two screens read it –
   *  `trainFactor`, `coachHoursForPlan`, `knockChance`, `restRecoveryBonus` – so keeping it as a
   *  projection is what makes every one of those readers byte-identical and the migration a pure
   *  default. The drift risk is real and the answer is the one `weeklyBillSplit` uses for
   *  `coach + facility === total`: `setPlan` is the ONLY writer of either field. */
  train: number
  rest: number
  /** v47 – Monday..Sunday. THE PLAN (docs/specs/training-dials.md §2, §10). Each day holds the kinds
   *  she trains that day: an empty array is a day off, and a day may hold at most two (§3 – one
   *  session on a school day, two on a day with no school). Between 4 and 6 sessions across the week.
   *
   *  ⚠ OPTIONAL, AND THE SPEC ASKED FOR IT REQUIRED. Making it required would have forced a seven-day
   *  matrix onto 48 `{ train, rest }` literals across 17 files – including `tests/condition.test.ts`'s
   *  RNG-invariance variants, whose whole job is to poke a HOSTILE plan (`{ train: 100, rest: 0 }`) at
   *  the tick, i.e. it would have meant rewriting the guard this slice most has to leave alone.
   *  Absence is also a shape with a meaning here rather than a hole: it reads back as the week the
   *  calendar has been DRAWING all along (`planWeek` – `sessionsForPlan` days, all of them general),
   *  which is exactly what the v46 -> v47 migration writes. One derivation, two callers, and a save
   *  that predates the field can never disagree with a save that carries it. */
  week?: SessionKind[][]
}

export const WEEK_PLAN_PRESETS: Record<'grind' | 'balanced' | 'light', WeekPlan> = {
  grind: { train: 85, rest: 15 },
  balanced: { train: 75, rest: 25 },
  light: { train: 60, rest: 40 },
}

// --- Season planner (schema v13) ---------------------------------------------
// Two player-planned week types on otherwise empty weeks. Both are PURE STATE (no engine RNG
// draw at booking time): prices come from purpose-scoped sub-streams, so a booking can never
// perturb the world's main draw sequence.

/** A booked family-vacation week: the package + what the family actually paid for it. */
export interface VacationBooking {
  week: number
  packageId: string
  paidCents: number
}

/** A booked practice-match week: the court rental (plus the optional coach) already charged. */
export interface PracticeBooking {
  week: number
  paidCents: number
  /** «+ тренер на игру» – the coach came along (50% of a session, the other half "paid by the
   *  opponent's family"). Cosmetic in v1; re-priced per coach tier when the coach slice lands. */
  withCoach: boolean
}

/** A carry-over recovery buff from a resort/elite vacation: injury tau × factor through
 *  `untilWeek` (inclusive). Applied POST-draw, so it moves the threshold, never the stream. */
export interface RecoveryBuff {
  untilWeek: number
  factor: number
}

// --- The shop (schema v63) ---------------------------------------------------
// docs/specs/the-shop-2026-08.md §5. The parent's own money, turned into things.

/** ONE THING THE FAMILY OWNS – a row in `WorldState.assets`.
 *
 *  ⚠ `valueCents` IS STORED AND NOT DERIVED, and the spec's reason (§5) is this repo's own scar
 *  tissue: «a derived value would have to be recomputed identically by the screen and the ledger,
 *  and this repo has been bitten twice by two sides asking different functions about one question.»
 *  One writer (`revalueAssets`, at the top of the weekly tick), every reader takes the field. From
 *  slice 2 the value is genuinely path-dependent – drift accumulates and cannot be recomputed from
 *  `paidCents` at all – so the field is not a cache that happens to be redundant today, it is the
 *  same field arriving one slice before its second reason.
 *
 *  ⚠⚠ NO `readyWeek`, NO `frozenUntilWeek`, AND THE SPEC'S OWN SHAPE IS DECLINED HERE ON PURPOSE.
 *  §5 draws both fields as `number | null`, always null until slices 3 (commissioning) and 4
 *  (freeze). Pouring them now would buy nothing and cost something:
 *
 *    1. IT SAVES NO MIGRATION, which is the only thing it was for. This repo's shipped idiom for
 *       exactly this case is an OPTIONAL key whose ABSENCE is the true value – `masseurReturnDue?`
 *       and `injuryHistory[].weeksSaved?` (v59) both went in with no back-fill, because "the key is
 *       not there" already means what the new state means. Slice 3 can add `readyWeek?: number`
 *       (absent = delivered) and slice 4 `frozenUntilWeek?: number` (absent = sellable) the same
 *       way, and every row written by slice 1 is then already correct. The second migration this
 *       shape was meant to avoid is not merely small – it is ZERO – and it is zero *because* these
 *       two fields are not here as required nullables.
 *    2. A REQUIRED FIELD NOTHING CAN WRITE IS A SHAPE THAT LIES. Every reader of this file would
 *       find `readyWeek: null` on every row of every save and go looking for the writer that makes
 *       it a week. There is none, and there is no commissioning system for it to belong to. The
 *       version ladder in `world/state.ts` is a record of what was TRUE at each version; a v63 save
 *       claiming a delivery date it can never carry makes that record wrong at the one place it is
 *       read from.
 *    3. THE SEAM IS KEPT WITHOUT THE STATE. `sellableAsset` in `world/shop.ts` is the predicate
 *       slice 4 widens, and slice 3's build wait is a second predicate beside it – neither needs a
 *       field to exist today, and both name the fields they will read when they do. */

/** ⭐⭐⭐ v78, ROUND 41 #22 – ONE PURCHASE, REMEMBERED: the week the money left, what left, and what
 *  it bought. A row of `OwnedAsset.entries`, appended and never rewritten.
 *
 *  THE OWNER, round 41 #22: «В index fund можем делать отметки на графике когда была покупка с микро
 *  попап при hover/клике с суммой и датой?»
 *
 *  ⚠⚠ IT EXISTS BECAUSE NOTHING ELSE IN THE SAVE CAN ANSWER «WHEN, AND HOW MUCH», and round 41
 *  measured that rather than assumed it: `boughtWeek` is the FIRST buy only, `paidCents` a blended
 *  net sum that a top-up adds to and a part sale scales down, the feed rows un-keyed prose capped at
 *  400/50 and prunable, the ledger weekly category totals that mix buys, sells and upkeep. The
 *  degraded single-mark version – one mark at `boughtWeek` carrying `paidCents` – would print a
 *  number the family never paid on any topped-up holding, and that is why the item waited a month
 *  for a schema move instead of shipping a mark that lies.
 *
 *  ⚠ `units` IS ABSENT ON A RUNG THAT HAS NO UNITS, exactly as `OwnedAsset.units` is and for the
 *  identical reason: a car, a house, a boat and an academy stage are bought whole, and a count of
 *  shares on one of them would be a number with nothing behind it. Present on every unit-priced
 *  purchase, where it is the fractional count that week's price bought.
 *
 *  ⚠⚠ THE SUM OF `cents` OVER THE ENTRIES IS **NOT** `paidCents`, AND NOBODY SHOULD MAKE IT ONE.
 *  `paidCents` is «the cost of what is STILL HELD» – its own note says so, and a part sale takes the
 *  cost of the units that left back out of it. These rows are what the family DID: a purchase that
 *  happened stays on the chart after half the holding is sold, because it happened. A WHOLE sale
 *  deletes the row and takes its entries with it, which is right – there is no chart left to mark. */
export interface AssetEntry {
  /** the week the money left the wallet. */
  week: number
  /** what left the wallet for THIS purchase, in cents, whole. */
  cents: number
  /** what it bought, in units, at that week's price – absent on a rung that carries no units. */
  units?: number
}

export interface OwnedAsset {
  /** the `ECONOMY.shop.catalogue` id – one row per id, never two (see `WorldState.assets`). */
  id: string
  boughtWeek: number
  /** what left the wallet, net of what has since been taken back out. The loss §2e-1 measures is
   *  `valueCents - paidCents`, so this has to be the cost of what is STILL HELD.
   *
   *  ⚠ IT READ «Never re-written» UNTIL ROUND 29 #11 AND PART TWO #4, AND BOTH WRITERS ARE THE SAME
   *  SENTENCE READ IN OPPOSITE DIRECTIONS. A top-up ADDS the new cash (round 29 #11); a PART SALE
   *  SUBTRACTS the cost of the part that left, `round(paidCents x proceeds / value)`, with the
   *  remainder taken by subtraction so the two halves re-add to the cent. What the old note was
   *  protecting is intact: this is CASH the family put in and never an accrued gain, which is why
   *  `changeCents` is still `valueCents - paidCents`.
   *
   *  ⚠⚠ ROUND 30 #14 KEPT BOTH WRITERS AND CHANGED NEITHER'S ARITHMETIC. A unit buy adds the cash; a
   *  part sale takes out the cost of the units that left – and because `proceeds / value` IS
   *  `unitsSold / units`, that is the same rounding it has always done. What the field gained is a
   *  second job: divided by `units` it is the AVERAGE PRICE the family entered at
   *  (`avgUnitPriceCents`), which is the number «усредниться или зафиксировать убыток» is decided
   *  against. That is also why the part sale scales it PROPORTIONALLY rather than realising the
   *  oldest units first: the average must not move when a family takes money out.
   *
   *  ⚠⚠ ROUND 34 #15 DID NOT TOUCH THIS FIELD EITHER, and that is the point of the two below: what
   *  a part sale takes out of `paidCents` is now REMEMBERED beside it rather than forgotten, so the
   *  lifetime gain can be stated without this field having to mean two things at once.
   *
   *  ⭐⭐⭐ ROUND 51 #19 (13.10 EVENING) – A PART SALE NOW TAKES THE PROFIT FIRST, so the «scales it PROPORTIONALLY» and «the average must not move»
   *  sentences above are superseded: `sellAsset` subtracts only the PRINCIPAL part of the proceeds (`proceeds - min(proceeds, max(0, value - paid))`),
   *  so a profitable withdrawal leaves this field untouched and `changeCents` (`valueCents - paidCents`) reads 0 once the profit is out – his
   *  «Мне кажется 0, прибыль изъята.» Units still leave pro rata, hence `avgUnitPriceCents` (this field over units) RISES after such a sale:
   *  it is the honest per-unit basis of what remains. A top-up still ADDS the cash, unchanged. */
  paidCents: number
  /** what it is worth THIS week, in cents, whole. Written by `revalueAssets` on every tick. */
  valueCents: number
  /** ⭐⭐⭐ ROUND 34 #15 – WHAT THE FAMILY HAS ALREADY EARNED AND TAKEN OUT OF THIS HOLDING, in
   *  cents. Accumulated by `sellAsset` on a PART sale: `proceeds - costOfUnitsSold`, the same
   *  `deltaCents` the ledger sentence already names («$4,800 more than it cost»).
   *
   *  THE OWNER, 02.09: «Сумма дохода на savings меняется вниз если деньги вывести. Мне кажется она
   *  не должна меняться, просто новое поступление будет меньше»
   *
   *  ⚠⚠ HE IS DESCRIBING A REAL DEFECT AND IT WAS MEASURED BEFORE ANYTHING MOVED
   *  (`tools/r34-savings-income.ts`): $100,000 held for ten years reads «+$36,626 since they bought
   *  it», and taking half out re-reads it as «+$18,313» the same week. The family is not poorer –
   *  the money is in the wallet – but the card was answering «what is the gain on what is STILL
   *  HELD» to a sentence that asks «what has this earned». `changeCents` adds this term, so the
   *  answer stops depending on how much of the holding is left. His own second clause is what the
   *  engine already did and still does: the next week's accrual on a halved balance really is half.
   *
   *  ⚠ OPTIONAL, AND NOT A SCHEMA MOVE – `gearRestWeeks?`'s own rule, and `shootClashAccepted?`'s
   *  before it. Absent means exactly what every save written before this means: no realised gain is
   *  RECORDED, so `changeCents` falls back to `valueCents - paidCents` and an in-flight career reads
   *  the figure it read yesterday, to the cent. It starts remembering from the next withdrawal on.
   *  ⚠ A WHOLE sale deletes the row, so nothing accumulates there and nothing needs to: there is no
   *  card left to put a number on.
   *
   *  ⭐⭐⭐ ROUND 51 #19 (13.10 EVENING) – THE OWNER REVERSED THE DISPLAY HALF OF ALL OF THE ABOVE, AND THE FIELD STAYS AS THE LIFETIME MEMORY.
   *  «была сумма, скажем 100к, ее положили, пришел процент, скажем 50 - стало 150к, доходность видна, мы сняли со счета 50к, там снова осталось
   *  100к - какая теперь доходность? Мне кажется 0, прибыль изъята.» The card (`shopView`) now prints `valueCents - paidCents` of the position that is
   *  LEFT and does not read this field at all. What `sellAsset` writes here changed with it: no longer the average-cost gain of the units that left
   *  but the PROFIT part of the withdrawal – `min(proceeds, max(0, value - paid))`, a bank taking the profit first. Realised + (value - paid)
   *  is unchanged across any sale at a fixed price, which is what the field is for now. A save written before this round holds the old
   *  average-cost figures here and needs no migration: nothing on a card reads them. */
  realisedGainCents?: number
  /** ⭐⭐⭐ ROUND 34 #15 – ...AND WHAT THAT REALISED GAIN COST, in cents: the `costSoldCents` the
   *  same part sale took out of `paidCents`.
   *
   *  ⚠⚠ IT IS THE PERCENTAGE'S HALF OF THE ITEM, and without it the fix would move the number he did
   *  NOT complain about. `changePct` divides the gain by what the family put in; leave the
   *  denominator as `paidCents` alone and the ten-year deposit above jumps from 37% to 73% on the
   *  withdrawal – the same defect, one column to the right. Lifetime gain over lifetime cost holds
   *  at 37% across the sale, which is what «она не должна меняться» asks of the whole sentence.
   *
   *  ⚠ SAME OPTIONALITY, SAME REASON: absent is a save that never recorded one, and the fallback is
   *  the shipped arithmetic.
   *
   *  ⭐⭐⭐ ROUND 51 #19 (13.10 EVENING) – NO LONGER THE PERCENTAGE'S DENOMINATOR (`changePct` divides by the remaining `paidCents`), AND THE FIELD STAYS.
   *  It now accumulates the PRINCIPAL part of each withdrawal (`proceeds - profitPart`), so `paidCents + realisedCostCents` is the cash that ever went in
   *  – the sum `careerMoney` reads as `soldCostCents` – and `realisedGainCents + realisedCostCents` is everything ever taken out. */
  realisedCostCents?: number
  /** ⭐⭐⭐ THE SECONDARY MARKET (v90; docs/specs/secondary-market-2026-09.md §2a and §2i) – THE WEEK THE THING WENT ON
   *  THE MARKET. Absent = not listed: every row a save from before this version holds, and every row the family has
   *  never offered. A listing is the family's own choice, so no migration ever writes one. Set by `listAsset`, cleared
   *  by `unlistAsset`.
   *
   *  ⚠ THE ACADEMY IS ONE LOT (§2e): its stages carry the same `listedWeek` together, set and cleared in one command,
   *  so a screen may read any stage's row for «is the lot on the market». ⚠ OPTIONAL, AND A SCHEMA MOVE ANYWAY – the
   *  version step is what makes «this key may exist» a fact a loader can rely on. */
  listedWeek?: number
  /** ⭐ THE MARKET'S MEMORY OF AN AD THAT ENDED WITHOUT A SALE (§2i): the week it ended and how many weeks of exposure it
   *  had banked, INCLUDING what an earlier ad's memory carried in – so a family that withdraws and re-lists inside
   *  `ECONOMY.shop.secondary.memoryWeeks` RESUMES at the staleness it left rather than starting fresh. Written by
   *  `unlistAsset` (and by S3's settle when an ad ends unsold); read ONLY through `freshnessCarryOf` (world/resale.ts),
   *  the one place the window is applied. Absent = never listed, or an ad the family has since let the market forget
   *  (the row keeps the value; the window is applied on READ, never by a sweep). */
  lastListing?: { endedWeek: number; exposedWeeks: number }
  /** ⭐⭐⭐ ROUND 30 #8 AND #10 – WHAT THE FAMILY CALLED IT. Present on the FIRST row of a nameable
   *  family the household bought (the merch brand; the academy's land) and absent on every other row
   *  – including the academy's three later stages, which read the land's name rather than carrying
   *  three copies of it (`assetNameOf`).
   *
   *  THE OWNER, 30.08: «Merch brand давай предложим пользователю несколько вариантов именования при
   *  покупке… один из вариантов "ввести своё название" – это придаст +100 к индивидуальности сразу.»
   *
   *  ⚠⚠ IT IS THE ONLY PLAYER-AUTHORED FREE TEXT IN A SAVE BESIDES HER NAME, so it is bounded TWICE
   *  and neither pass is a substitute for the other. `buyAsset` runs `sanitiseAssetName` before it is
   *  ever stored – a cap of `ASSET_NAME_MAX_CHARS` code points over an allow-list – which covers
   *  every name a player of this game can create. `assetNameOf` runs the SAME function again on every
   *  read, which is what covers a file: an imported or hand-edited save can carry a row no command
   *  ever wrote, and `saveGuard`'s 32,768-character ceiling stops a hostile payload without going
   *  anywhere near a broken layout.
   *
   *  ⚠ OPTIONAL, AND ABSENCE IS A REAL STATE rather than a missing value: a probe world built by
   *  hand and any row of a family whose name lives on an earlier row both have none. `assetNameOf`
   *  skips a nameless row instead of answering null for the whole family, which is what keeps the
   *  academy's stages readable in any order. ⚠ v66 back-fills it on every owned business and academy
   *  row so no career the game itself produced is ever nameless. */
  name?: string
  /** ⭐⭐⭐ ROUND 30 #14 – HOW MANY UNITS OF THE RUNG THEY HOLD. Present on every row of a rung that
   *  carries `unitBaseCents` and absent on every other, which is every car, house, boat, plane,
   *  academy stage and business.
   *
   *  THE OWNER, 30.08: «И надо логику фонда переделать на покупку ДОЛЕЙ в фонде, как раз доли дадут
   *  возможность расти на горизонте и будут давать разные точки входа, как в жизни… Зашёл, когда
   *  доля стоила 4к, через десять лет она может вполне удвоиться. Или зашёл на пике при цене 7-8к и
   *  увидел просадку на следующий год – имеешь возможность усредниться или зафиксировать убыток.»
   *
   *  ⚠⚠ THIS FIELD REPLACES `basisCents` AND THE WHOLE REBASE. Round 29 #11 valued a topped-up
   *  holding by restating its basis at today's worth and restarting its clock; part two #4's part
   *  sale scaled the same two numbers down. Both were arithmetically the unit model already – that
   *  is WHY they were correct – but they threw the entry price away in the act, and the entry price
   *  is the thing he asked to be able to see and to average against. Units keep it: money buys units
   *  at the price of ITS OWN week, and nothing a later purchase does can restate an earlier one.
   *
   *  ⚠ FRACTIONAL, AND THAT IS NOT A BREACH OF «money is in cents». Cents are money; this is a
   *  COUNT of shares and a real one is fractional – $5,000 into a $4,000 unit is 1.25 units, not one
   *  unit and a lost thousand. The cents are `Math.round(units × price)`, rounded ONCE in
   *  `assetWorthCents`, and the owner's «у пользователя целые в интерфейсе» is honoured where it is
   *  addressed – at the display, which rounds both PRICES and shows the count to two places.
   *
   *  ⚠ OPTIONAL IN THE TYPE AND REQUIRED IN FACT: `buyAsset` writes it on every unit-priced purchase
   *  and the v66 migration back-fills it on every historical row, converting at the price of the
   *  row's own basis week so the family's history is preserved rather than reset. Absence means «not
   *  a unit-priced rung», never «a unit-priced rung with no units» – and
   *  `tests/round30-fund-units.test.ts` holds the catalogue and the migration to that, both ways. */
  units?: number
  /** the compounding clock's start, when it is not `boughtWeek`. Absent on everything bought and
   *  delivered in the same week, which is most of the shelf.
   *
   *  ⚠ ROUND 29 #5 GAVE IT A SECOND WRITER AND NOT A SECOND MEANING. A COMMISSIONED thing (§3f –
   *  the boats and the planes) is ordered years before it exists, so its clock starts on the week it
   *  ARRIVES: `buyAsset` writes `basisWeek = readyWeek` on the order, and `assetValueCents`'s own
   *  `Math.max(0, weeksHeld)` then holds the contract at what was paid for the whole wait. One
   *  field, one sentence – «the compounding clock's start» – and no second value model.
   *
   *  ⚠⚠ ROUND 30 #14 TOOK THE **OTHER** WRITER AWAY AND LEFT THE SENTENCE STANDING. The top-up and
   *  the part sale used to restate this week along with `basisCents`; there is no rebase any more,
   *  so the commissioned order is its ONLY writer and no unit-priced row ever carries it. That is
   *  what keeps `assetWorthCents`'s `?? boughtWeek` live in both directions rather than a habit: a
   *  car has none, a yacht has one, and neither of them has units. */
  basisWeek?: number
  /** ⭐⭐ ROUND 29 #5, §3f – THE WEEK IT ARRIVES, and ABSENT ONCE IT HAS.
   *
   *  THE OWNER: «Со временем постройки около реальным – купил и ждешь пока будет готово, яхты
   *  строят несколько лет.»
   *
   *  Between the order and this week the family owns a CONTRACT and not a boat: `sellableAsset`
   *  refuses it (§3f – «the contract cannot be sold»), `weeklyAssetUpkeepCents` charges nothing for
   *  it (there is no crew on a hull), it grants no vacation week and it flies nobody anywhere. A
   *  rung with no `buildWeeks` never carries this key at all, which is every car, house and
   *  investment on the shelf and every row any save has ever written.
   *
   *  ⚠ THE KEY IS DELETED ON ARRIVAL rather than left behind as a date, because «absent = delivered»
   *  is the shape §12a of the spec drew for it and the shape every reader below is written against.
   *  `deliverAssets` is its one remover and it compares `>=`, so a week skipped in a multi-week
   *  advance still delivers.
   *
   *  ⚠ OPTIONAL, AND NOT A SCHEMA MOVE – `WorldEvent.entryRef`'s recorded rule, the one `basisWeek`
   *  is written under. Absent is exactly what every historical row already means («it is here,
   *  it arrived»), so no migration is owed and `SAVE_SCHEMA_VERSION` does not move. The spec named
   *  this field and this exact reasoning a slice in advance (§12a). */
  readyWeek?: number
  /** ⭐⭐⭐ v78, ROUND 41 #22 – EVERY PURCHASE THE FAMILY MADE INTO THIS ROW, oldest first. Appended
   *  by `buyAsset` and rewritten by nothing; `AssetEntry` above carries the shape and the argument.
   *
   *  ⚠⚠ REQUIRED, AND THAT IS THE WHOLE REASON v78 IS A SCHEMA MOVE RATHER THAN AN OPTIONAL KEY.
   *  Four fields on this very interface (`realisedGainCents?`, `realisedCostCents?`, `basisWeek?`,
   *  `readyWeek?`) shipped WITHOUT a bump, each under the rule the line above states: absence
   *  already meant something true, so no career had to be told anything. That rule does not reach
   *  here. Absence would mean «this row's purchases were never recorded» – true of every historical
   *  row and FALSE of every row written from this version on – and a reader holding
   *  `entries === undefined` cannot tell the two apart. So the field is required, the migration
   *  walks every row of every save and writes the empty list, and «no marks on this chart» becomes a
   *  fact the save STATES rather than a gap a reader has to interpret.
   *
   *  ⚠⚠ THE BACK-FILL IS `[]` AND IT IS EXACTLY TRUE, NOT A BARGAIN – v73/v74/v75/v76/v77's own
   *  discipline one rung on. The tempting alternative is one reconstructed entry from `boughtWeek`
   *  and `paidCents`, and round 41 #22 REFUSED it with the measurement in hand: on any holding that
   *  was ever topped up or part-sold, `paidCents` is a blended net figure and the mark would print a
   *  sum the family never paid on any single week. `[]` says «this career recorded no purchases»,
   *  which is precisely what a save written before this version is – the road did not exist, so
   *  nothing drove down it. The chart draws no mark, and it draws none because there is none.
   *
   *  ⭐ AND THE GOLDEN CORPUS CAN WITNESS THIS BACK-FILL, which `migrations.ts`'s standing note says
   *  v77's could not. FOURTEEN fixtures carry real asset rows and 75 rows in all – v65 (2), v66 (1),
   *  v67 through v78 (6 each) – so the per-row walk executes on the corpus instead of zero times.
   *  ⚠ COUNT IT, DO NOT QUOTE IT (CLAUDE.md's own rule about a stale number surviving):
   *  `node -e "…readdirSync('tests/fixtures/saves')… s.assets.length"`. ⚠⚠ AND CARRYING THE ROWS IS
   *  NOT THE SAME AS WITNESSING THE WALK – measured, and the first draft of this note got it wrong.
   *  `goldenSaves.test.ts` asserted nothing about `assets` at all, so the step ran on 75 rows and was
   *  checked on none of them: a mutation that skipped every fixture's first row was invisible there
   *  (3 RED, all of them in the crafted file). The per-fixture walk now carries the assertion, and
   *  the same arm is 16 RED. The crafted witness in `tests/round42-v78-schema.test.ts` stays, because
   *  it holds shapes the corpus does not: mixed rows, a row that already has entries, and key order. */
  entries: AssetEntry[]
}
