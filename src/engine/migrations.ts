import {
  DEFAULT_PROFILE,
  WEEK_PLAN_PRESETS,
  type CareerTotals,
  type ForkState,
  type FinanceWeek,
  type KitGrades,
  type KitLine,
  // ⚠ v77 (the spotlight, wave 6 – T1) – TYPE-ONLY, for the FIRST step in this ladder that back-fills
  // fields on the ROWS of a list rather than keys on the world. The cast it feeds
  // (`Partial<LoveEpisode>[]`) is what lets `??=` run on a required field, which is the same courtesy
  // v33's `terms` cast and v66's `{ id?: unknown }[]` cast take, one and eleven versions down.
  type LoveEpisode,
  // ⚠ v78 (round 41 #22) – TYPE-ONLY, for the SECOND step in this ladder that back-fills a field on
  // the rows of a list. `Partial<OwnedAsset>` for the same reason `Partial<LoveEpisode>` above:
  // `entries` is REQUIRED on the shipped type, and `??=` on a required field is a compile error
  // rather than a no-op.
  type OwnedAsset,
  type Milestone,
  type SeasonHistoryEntry,
  type SessionKind,
  type WorldEventCategory,
} from '../shared/protocol'
import {
  emptySeasonEntries,
  emptySeasonRecord,
  emptyTrophyLedger,
  isCappedTier,
  KID_ID,
  SAVE_SCHEMA_VERSION,
  openingCoachId,
  replayMainState,
  seasonStartWeek,
  kidAgeExact,
  seedWorldForV6,
  startingSkills,
  type WorldState,
} from './world'
// ⚠ v87 (the weight, wave 11) – TYPE-ONLY, for the FIRST step in this ladder that back-fills a
// field inside a NULLABLE RECORD rather than on a list's rows or on the world. The cast it feeds
// (`Partial<PregnancyState>`) is the same courtesy v77's `Partial<LoveEpisode>[]` and v78's
// `Partial<OwnedAsset>` take: `??=` on a required field is a compile error rather than a no-op.
// ⚠ STRAIGHT FROM `./world/state` AND NOT THROUGH THE BARREL, because the barrel does not carry it:
// `PregnancyState` is engine-internal (it is not on the wire – the field's own v85 note says why),
// and type-only imports are erased, so no runtime arrow is added either way.
import type { PregnancyState } from './world/state'
// ⚠ v89 (the college scene, T4) – TYPE-ONLY, for the first step in this ladder that back-fills a
// field TWO levels deep: inside `motherCareer`, inside the nullable `dynasty`. Same courtesy as
// `Partial<PregnancyState>` one line up, one level deeper. ⚠ STRAIGHT FROM `./world/state` for the
// same reason: the barrel does not carry it, and a type-only import is erased.
import type { DynastyRecord } from './world/state'
// v62: the peak-physical back-fill reproduces `growWeek`'s own decline arithmetic – see the v61 -> v62
// block for why running it backwards is exact rather than an estimate.
import { declineFactor, physicalMean, rollPotential, type KidSkills } from './development'
// v47: the migration lays a week out, so the two layout functions it needs live in the ENGINE now
// (engine/plan.ts) and `composables/weekDays.ts` re-exports them under their historical names. The
// engine may not import a composable – CLAUDE.md invariant 1 – and a second spelling of REST_PRIORITY
// would be two conventions the calendar and the save could drift apart on.
import { PLAN_DAYS, sessionDays, sessionsForPlan } from './plan'
import { coachIncludesPhysio } from './coach'
// ⭐ v69 (round 32 #4): the pin is the SAVE'S OWN fame, asked of the same function the engine asks –
// a migration with its own copy of the fame fold would pin a copy. Zero draws; see the v68 -> v69 step.
import { fameAt } from './world/fame'
// ⭐ v67 (round 30 #14): the units back-fill prices a legacy row off the SAME functions the engine
// prices it with – a migration with its own copy of the market would convert the copy. `shopItem`
// also answers `undefined` for an id the catalogue no longer carries, which is the courtesy that
// lets a retired rung migrate untouched instead of throwing.
import { shopItem, unitPriceCents } from './world/shop'
// ⭐ ROUND 30 #8/#10 – the naming default, asked of the SAME function the shop offers the player, so
// a back-filled name is one the game itself would have suggested. `nameSuggestionsFor` is the
// world-free core of `assetNameSuggestions` and exists for exactly this caller.
import { nameSuggestionsFor, sanitiseAssetName } from './world/assets'
// ⭐ v72 (the private life, wave 1): the temperament back-fill DERIVES with `createWorld`'s exact
// formula rather than drawing or defaulting – a migration with its own copy of the two axis picks
// would hand a live save a different girl from the one the engine would have drawn. Same argument as
// the v67 units and the v69 fame pin above, in the one domain where a copy would be unfalsifiable.
import { temperamentFor } from './spirit'
// ⭐ v93 (the localization rig, L3-0): pure string work against a FROZEN table – no RNG, no clock, no world import. The matcher's own header
// says why it can be called from a migration; `tests/i18n-l3-0-legacy-match.test.ts` reads this import list and the matcher's, and refuses
// a dice or a clock in either.
import { attachCopyRefs } from './migrations/reverseMatch'

/** The pre-v67 shape of an owned row, as the units back-fill has to read it: `basisCents`/`basisWeek`
 *  were OPTIONAL keys on v63-v66 saves (round 29 #11 and part two #4 wrote them without a version
 *  move, and v66 does not touch them), and `units` is the v67 key the step writes. Local to the
 *  migration on purpose – nothing else in the engine may reason about a shape that no longer exists. */
interface LegacyAsset {
  id?: unknown
  boughtWeek: number
  paidCents: number
  basisCents?: number
  basisWeek?: number
  units?: number
  /** ⭐ ROUND 30 #8/#10 – the name v67 back-fills onto the first owned row of a nameable family. */
  name?: string
}
import { COHORT } from './season/cohort'
import type { PlayerProfile } from '../shared/protocol'
// v27: her birth day is clamped to her own month, and February is never 29 - see daysInBirthMonth.
import { daysInBirthMonth } from '../shared/dates'
import { pickSurname } from './season/cohort'
import { rngFromSeed, pickInt, type MainRngState } from './rng'
import { OFF_SEASON_WEEKS, TIERS, tierFromLabel, WEEKS_PER_YEAR } from './season/calendar'
import { milestoneKey } from './diary'
import { schoolEndWeek } from './kidLife'
import { WEEKS_IN_SEASON, weekMonth, weekYear } from '../shared/dates'
import type { TierId } from './season/types'

// Save-data migrations. Append-only: never renumber, never delete a block.
// Each `if (v < N)` block upgrades from N-1 to N and must be idempotent for its version.
//
// ⚠⚠⚠ «MAIN IS AT N» IS A FACT WITH A SHELF LIFE, AND CHECKING IT AT THE WRONG MOMENT CORRUPTS A
// SAVE. THIS IS THE ONE PIECE OF PROCESS THAT LIVES IN THE SOURCE RATHER THAN IN A DOC, because it
// is unreadable from the diff and it has already cost a repair (round 30 item 25, 30.08).
//
// WHAT HAPPENED. Amending an UNSHIPPED step instead of taking a new version is legitimate – the
// append-only rule bites at the moment of SHIPPING, and a version main has never seen has no saves
// in the world to break. Three agents in the round-29/30 wave each applied that rule correctly to
// v66, each having read `origin/main` and found 65, and each wrote the reasoning down. Then PR #114
// merged round 29 and main declared 66. The reasoning did not become wrong; its PREMISE expired
// underneath it, and no test could see that because nothing in this repo compares the branch's
// ladder to main's. What it produced: the owner was already playing a main build, so his save said
// `schemaVersion: 66`, so `migrateSave` skipped the step – and his fund kept `basisCents`, never
// gained `units`, and was then valued by a function that multiplies units by a price. A migration
// that never runs is worse than one that runs wrong: it is silent.
//
// THE RULE THAT FOLLOWS, and it is a rule about WHEN, not about what:
//   Re-read `git show origin/main:src/engine/world/state.ts` AT THE MOMENT YOU BUMP – and at the
//   moment you assemble the PR, which in a wave running across several merges is a different day.
//   If main's constant already equals the version you are amending, that version is SHIPPED: take
//   the next number, move your additions to it, and leave main's step byte-identical.
// `scripts/schema-ladder.mjs` makes it mechanical: it fails when this branch's constant equals
// main's while the step for that version differs. ⚠ IT IS A CI STEP AND NOT A VITEST FILE ON
// PURPOSE – a test reading a STALE `origin/main` would give the same wrong answer from the same
// expired fact. The script's own header carries that argument; CI fetches before it runs.


/** The absolute career week she turned nineteen, for the v39 fork back-fill.
 *
 *  ⚠ IT IS A SEARCH RATHER THAN A FORMULA, on purpose. `kidAgeYears` folds the birth month into the
 *  game's real calendar (a December girl is 13.08 at week 0), so "the week she turned 19" is not
 *  `5 * 52` for anybody but a January girl. Walking the season she crosses into is exact for every
 *  birth date, costs at most 52 comparisons once per migrated save, and cannot drift if the age
 *  arithmetic ever moves - which a hard-coded week absolutely would. */
function nineteenthBirthdayWeek(birthMonth: number, cap: number): number {
  for (let w = 0; w <= cap; w++) {
    if (frozenMonthClockAge(w, birthMonth) >= 19) return w
  }
  return cap
}

/** ⚠⚠ THE AGE CLOCK AS IT STOOD WHEN v39 SHIPPED, FROZEN HERE BECAUSE A MIGRATION MAY NOT CHANGE ITS
 *  MIND (18.08). `kidAgeYears` became DATE-aware on 18.08 – it had been reading the birth MONTH, so a
 *  girl's age rose on the first Monday of her birth month rather than on her birthday, by up to six
 *  weeks. That was a real defect and it is fixed at the source.
 *
 *  ⚠ BUT v39 IS SHIPPED, AND THE APPEND-ONLY RULE IS ABOUT THE OUTPUT, NOT THE SOURCE TEXT. A v38
 *  save migrated last month got `fork.askedWeek` off the month clock; the same file migrated tomorrow
 *  must land on the same week, or two players who imported the same save on different days hold
 *  careers that diverge. The comment two functions down states the rule in its own words - "widening
 *  this line would make a v38 save skip straight to a v51 shape, which is the edit the append-only
 *  rule forbids" - and following the new clock here would be exactly that edit wearing a fix's
 *  clothes.
 *
 *  ⚠ SO THE DRIFT WARNING ON `nineteenthBirthdayWeek` WAS HALF RIGHT AND IS NOW ANSWERED. It said the
 *  search "cannot drift if the age arithmetic ever moves". It could - the arithmetic moved on 18.08 -
 *  and what stops it is this copy rather than the search. The back-fill is bounded and self-correcting
 *  anyway: it only ever writes `askedWeek` for a career already past nineteen, and the LIVE fork every
 *  career raises from here on reads the real clock through `forkDue`. */
function frozenMonthClockAge(week: number, birthMonth: number): number {
  const month = Math.max(1, Math.min(12, Math.round(birthMonth)))
  return Math.floor(weekYear(week) - (weekYear(0) - 14) + (weekMonth(week) - month) / 12)
}

const EPOCH_SEASON_YEAR = weekYear(0) // 2031 – the year season 0 opened in

/** The calendar year a season's first Monday fell in UNDER THE OLD CONTINUOUS CALENDAR, frozen here
 *  as literal arithmetic. The career used to run 364 days a season straight off one epoch (Monday 6
 *  Jan 2031), which slid ~1.24 days earlier every year; `shared/dates.ts` re-anchors each season to
 *  its own January, so the live `weekYear` no longer answers this question and MUST NOT be asked it.
 *
 *  ⚠ IT IS FROZEN BECAUSE THE MIGRATION IT SERVES IS SHIPPED. v16 below inverts a value written by
 *  the OLD writer against the OLD calendar; if this followed `weekYear` into the re-anchor, a save
 *  that migrated one way in a shipped build would migrate a different way in the next one – seasons
 *  6+ would land an index off. Append-only means the OUTPUT is append-only, not just the source text,
 *  so the historical arithmetic has to be carried rather than re-derived.
 *
 *  ⚠ EXPORTED FOR THE COLLISION PINS, and for nothing else. Three test files (world-trio,
 *  week-numbering, trophy-cabinet) exist to prove the season-5 clash was REAL before proving the
 *  shipped calendar cannot produce it. They need the historical arithmetic to say so, and a fact
 *  stated in four places is a fact that will disagree with itself. Do not read this in app code. */
export function legacyWeekYear(week: number): number {
  const LEGACY_EPOCH_UTC = Date.UTC(2031, 0, 6) // Monday, Jan 6, 2031
  return new Date(LEGACY_EPOCH_UTC + week * 7 * 24 * 60 * 60 * 1000).getUTCFullYear()
}

/** v16 helper: invert the pre-v16 `year` field back to the season index that wrote it.
 *
 *  The old wrap-up stamped `legacyWeekYear(seasonIndex * WEEKS_IN_SEASON)` and refused to write a
 *  year already present, so the smallest index yielding a given year IS the index that produced the
 *  row. Bounded well past the game's horizon; falls back to the flat offset if it runs off the end. */
function seasonIndexOfLegacyYear(year: number): number {
  for (let k = 0; k <= 200; k++) if (legacyWeekYear(k * WEEKS_IN_SEASON) === year) return k
  return Math.max(0, year - EPOCH_SEASON_YEAR)
}

export function migrateSave(raw: unknown): WorldState {
  // `log` is a pre-v6 field (dropped from WorldState when Snapshot switched to
  // structured events); keep it typed here so the historical blocks can touch it.
  const save = raw as Partial<WorldState> & { schemaVersion?: number; log?: string[] }
  let v = save.schemaVersion ?? 0

  if (v < 1) {
    // v0: pre-release dev saves had no fundsCents
    if (typeof save.fundsCents !== 'number') save.fundsCents = 20_000_00
    if (!Array.isArray(save.log)) save.log = []
    v = 1
  }

  if (v < 2) {
    // v2 added the player profile (onboarding); v1 careers get the demo defaults
    save.profile = { ...DEFAULT_PROFILE }
    v = 2
  }

  if (v < 3) {
    // v3 added playStyle to the profile
    if (save.profile && !save.profile.playStyle) save.profile.playStyle = 'all-court'
    v = 3
  }

  if (v < 4) {
    // v4 added the weekly time plan
    save.plan ??= { ...WEEK_PLAN_PRESETS.balanced }
    v = 4
  }

  if (v < 5) {
    // v5 added careerId (career profiles / save generations); pre-v5 saves are one career per seed
    if (typeof save.careerId !== 'string') save.careerId = `legacy-${save.seed}`
    v = 5
  }

  if (v < 6) {
    // v6 added the living world: cohort, rolling season, results, structured events.
    // Old `log` strings become `info` events; the `log` field is dropped (Snapshot
    // switches to events). Cohort/season are regenerated deterministically from the seed.
    if (typeof save.seed === 'string' && typeof save.week === 'number') {
      seedWorldForV6(save as Partial<WorldState> & { seed: string; week: number; log?: string[] })
    }
    v = 6
  }

  if (v < 7) {
    // v7 added the kid's family name + the previous-week rank cache. The last name
    // defaults deterministically from the seed's surname sub-RNG (same pool the cohort draws).
    if (save.profile && typeof save.profile.kidLastName !== 'string') {
      save.profile.kidLastName = pickSurname(typeof save.seed === 'string' ? save.seed : '')
    }
    if (save.prevKidRank === undefined) save.prevKidRank = null
    v = 7
  }

  if (v < 8) {
    // v8 added the tournament-reveal flow: a week with the kid's event pauses into
    // world.pendingTournament instead of resolving inline. Old saves were never mid-reveal.
    if (save.pendingTournament === undefined) save.pendingTournament = null
    v = 8
  }

  if (v < 9) {
    // v9 added the profile's birth month (relative-age-effect groundwork, round-3 QA item
    // 16; round-6 bundle). Pre-v9 saves never chose one at onboarding, so it's backfilled
    // deterministically from the seed – same pattern as v7's kidLastName backfill – rather
    // than collapsing to the static DEFAULT_PROFILE value, so two different legacy careers
    // don't all land on the same birth month.
    if (save.profile && typeof save.profile.birthMonth !== 'number') {
      const seed = typeof save.seed === 'string' ? save.seed : ''
      save.profile.birthMonth = pickInt(rngFromSeed(`${seed}:bm`), 1, 12)
    }
    v = 9
  }

  if (v < 10) {
    // v10 added: per-tier best finish (drives the Home season strip), the structured
    // last-season summary (SeasonSummaryDialog), and running season W-L counters.
    // bestFinishByTier is BACKFILLED from surviving `tournament` events (each carries the kid's
    // finishIdx) so a migrated career shows real tier progress immediately; the rest start
    // empty/zero (an in-flight season's W-L can't be reconstructed post-pruning, and there's no
    // summary until the next wrap-up). Historical events don't store the tier, so it's recovered
    // from the summary text's tier-label prefix (e.g. "Local Open (…): …").
    if (typeof save.bestFinishByTier !== 'object' || save.bestFinishByTier === null) {
      const byTier: Partial<Record<TierId, number>> = {}
      for (const e of Array.isArray(save.events) ? save.events : []) {
        if (e.type !== 'tournament' || typeof e.finishIdx !== 'number' || typeof e.text !== 'string') continue
        // Shared longest-label-first lookup (calendar.ts): "Junior Tour 30" is a prefix of
        // "Junior Tour 300", so a naive scan would credit a J300 result to J30.
        const tier = tierFromLabel(e.text)
        if (!tier) continue
        const prior = byTier[tier]
        if (prior === undefined || e.finishIdx < prior) byTier[tier] = e.finishIdx
      }
      save.bestFinishByTier = byTier
    }
    if (save.lastSeasonSummary === undefined) save.lastSeasonSummary = null
    if (typeof save.seasonWins !== 'number') save.seasonWins = 0
    if (typeof save.seasonLosses !== 'number') save.seasonLosses = 0
    v = 10
  }

  if (v < 11) {
    // v11 added the persisted per-week/per-category finance ledger (financeWeeks) that keeps the
    // Money breakdown/ledger window-accurate past the 60-event snapshot cap. BEST-EFFORT rebuild
    // from the retained finance events (each carries week + category + amountCents), pruned to the
    // same 60-week trailing window the engine maintains. History already pruned out of `events` is
    // unrecoverable – that's acceptable: exact going forward, approximate for the pre-migration tail.
    if (!Array.isArray(save.financeWeeks)) {
      const byWeek = new Map<number, FinanceWeek>()
      const weeks: FinanceWeek[] = []
      for (const e of Array.isArray(save.events) ? save.events : []) {
        if (typeof e.week !== 'number' || typeof e.amountCents !== 'number' || e.amountCents === 0) continue
        const category = (e.category ?? 'other') as WorldEventCategory
        let entry = byWeek.get(e.week)
        if (!entry) {
          entry = { week: e.week, byCategory: {} }
          byWeek.set(e.week, entry)
          weeks.push(entry)
        }
        entry.byCategory[category] = (entry.byCategory[category] ?? 0) + e.amountCents
      }
      weeks.sort((a, b) => a.week - b.week)
      const currentWeek = typeof save.week === 'number' ? save.week : 0
      save.financeWeeks = weeks.filter((w) => w.week >= currentWeek - 59)
    }
    v = 11
  }

  if (v < 12) {
    // v12 added Season-Life availability: persisted condition + injury/physio state (Slices B+C).
    // Pre-v12 saves never stored these; backfill to a healthy default. condition=100 also keeps the
    // (currently-off) match-strength coupling neutral, so no historical shift.
    if (typeof save.condition !== 'number') save.condition = 100
    if (save.injury === undefined) save.injury = null
    if (!Array.isArray(save.injuryHistory)) save.injuryHistory = []
    // ⚠ RE-AIMED by the coach ladder (v22), and the historical answer is unchanged. This block used
    // to read `save.profile?.coachSetup === 'hired'`. A save reaching it can now carry EITHER
    // profile shape: a genuine pre-v12 save still has `coachSetup` (v22 is downstream and has not
    // run yet), while a v0/v1 save was handed today's DEFAULT_PROFILE by the v2 block above, which
    // carries `coachTier`. Both are asked, and both say the same thing – "she has a hired coach" –
    // because every rung but self-coached IS a hire.
    if (typeof save.physioActive !== 'boolean') {
      const p = save.profile as (PlayerProfile & { coachSetup?: string }) | undefined
      save.physioActive =
        p?.coachSetup !== undefined
          ? p.coachSetup === 'hired'
          : p?.coachTier !== undefined && coachIncludesPhysio(p.coachTier)
    }
    v = 12
  }

  if (v < 13) {
    // v13 added the season planner: booked family-vacation weeks, booked practice-match weeks,
    // and the carry-over recovery buff from a resort/elite package. Pre-v13 careers never planned
    // anything, so the backfill is simply "nothing booked, no buff running" – append-only and
    // idempotent (an existing v13 array is never touched, so a re-migration can't drop a booking).
    if (!Array.isArray(save.vacations)) save.vacations = []
    if (!Array.isArray(save.practices)) save.practices = []
    if (save.recoveryBuff === undefined) save.recoveryBuff = null
    v = 13
  }

  if (v < 14) {
    // v14 (R10-9) added the append-only per-season history list behind the Stats season-by-season
    // table. `lastSeasonSummary` is the only per-season record that ever existed before it, so a
    // migrated career SEEDS the list with that one season (when it has one) and grows from the next
    // wrap-up on – the same "backfill what survives, be exact going forward" rule v10/v11 used.
    // `bestFinish` stays absent on a backfilled row: the old summary stored only prose for it, and
    // parsing text back into an index is exactly what the wrap-up work moved away from.
    // Idempotent: an existing array is never touched, so a re-migration cannot duplicate a season.
    // NOTE (v16): this block writes the v14 SHAPE, with the `year` field that v16 later re-keys to
    // `seasonIndex`. Blocks are append-only and each one upgrades to ITS OWN version, so it stays
    // exactly as it was written; the cast is what lets a historical shape be expressed against the
    // current type. The v16 block below converts whatever this produced.
    if (!Array.isArray(save.seasonHistory)) {
      const s = save.lastSeasonSummary
      save.seasonHistory = (s
        ? [
            {
              year: s.seasonYear,
              endRank: s.endRank,
              points: s.points,
              wins: s.wins,
              losses: s.losses,
              fundsDeltaCents: s.fundsDeltaCents,
              // The old summary carried no closing balance; the save's CURRENT funds are the
              // closest honest figure for the most recent season (off-season, nothing spent yet).
              endFundsCents: typeof save.fundsCents === 'number' ? save.fundsCents : 0,
            },
          ]
        : []) as unknown as SeasonHistoryEntry[]
    }
    v = 14
  }

  if (v < 15) {
    // v15 added the ITF annual entry cap's ledger: the week of every INTERNATIONAL entry she has
    // made, counted per season against ECONOMY.entryCap.perYearByAge (docs/research/
    // ranking-points-by-tier.md §2). Nothing in a pre-v15 save can reconstruct it – the kid's
    // result row is award-only, so wave B's first-round zero left her cheapest entries with no
    // trace at all – so the backfill is an EMPTY ledger, i.e. a legacy career resumes with this
    // season's allowance untouched. That is the lenient direction on purpose: the alternative is
    // to invent a number and possibly lock a loaded career out of a tier it was mid-way through.
    // Idempotent: an existing array is never touched, so a re-migration cannot drop a slot.
    if (!Array.isArray(save.internationalEntryWeeks)) save.internationalEntryWeeks = []
    v = 15
  }

  if (v < 16) {
    // v16 (fix/world-trio) re-keys `seasonHistory` on the SEASON INDEX. Rows used to carry `year`,
    // the calendar year of the season's first Monday, and the wrap-up used that as the season's
    // IDENTITY – but a season is 364 days, so its opening Monday drifts back over New Year and
    // weekYear(208) === weekYear(260) === 2035. Season 5 therefore looked already-banked and its
    // row was never written. See SeasonHistoryEntry.seasonIndex.
    //
    // THE BACKFILL IS EXACT, not best-effort, because the buggy writer's own guard makes it
    // invertible: it kept the FIRST season to claim a year and dropped every later claimant, so a
    // legacy `year` can only ever have come from the SMALLEST index that yields it. Recovering that
    // index is a short scan over `legacyWeekYear(k * WEEKS_IN_SEASON)`. (2035 is the only collision
    // inside 40 seasons, so in practice this shifts nothing below season 5 and re-labels seasons 6+
    // by the one year the drop had cost them.) Idempotent: a row that already has an index is left alone.
    //
    // ⚠ THE SCAN CANNOT BE COLLAPSED TO `year - 2031`, NOW OR EVER, even though the calendar was
    // re-anchored a wave later and the live `weekYear(k * 52)` IS `2031 + k`. The whole point of this
    // block is that the value it inverts was written by a writer that skipped 2035's second claimant:
    // the smallest legacy index yielding 2036 is SIX, and `year - 2031` would say five. Simplifying
    // it would silently re-label every legacy season past the collision. See docs/specs/season-anchor.md §6.
    if (Array.isArray(save.seasonHistory)) {
      save.seasonHistory = save.seasonHistory.map((h) => {
        const row = h as SeasonHistoryEntry & { year?: number }
        if (typeof row.seasonIndex === 'number') return row
        const { year, ...rest } = row
        return { ...rest, seasonIndex: seasonIndexOfLegacyYear(year ?? EPOCH_SEASON_YEAR) }
      })
    }
    v = 16
  }

  if (v < 17) {
    // v17 (R12-S1) adds `seasonStartRank` – her dense rank as she entered the season in progress.
    // It exists because the wrap-up used to REPLAY that ranking from the results ledger, 49 weeks
    // after the fact, by which time the 52-week prune had removed every row behind it: the replay
    // saw an almost empty table, everyone tied on 0 points, and competition ranking handed the
    // whole tie rank #1. Both of the owner's careers reported "from #1" for season 2.
    //
    // A pre-v17 save cannot be backfilled, for exactly the reason the field had to be added: the
    // data is gone. Null is therefore the honest value, and it is a value every reader already
    // handles – `SeasonSummary.startRank` has been nullable since it was introduced, and the popup
    // renders no "from #N" at all when it is null. A career loaded from an older save loses the
    // start-rank line for the season it is currently in, and captures a real one from the next
    // season boundary onward. Idempotent: an existing value is never overwritten.
    if (save.seasonStartRank === undefined) save.seasonStartRank = null
    v = 17
  }

  if (v < 18) {
    // v18 (Diary-1, D10) adds the durable milestone ledger behind the Memory card: first title and
    // first final per tier, the first international entry (j30+), the first injury, each season's
    // closing rank. Going forward these are captured AT THE MOMENT they happen; here they are
    // BACKFILLED from what an old save still carries, with the earliest surviving evidence winning
    // per milestone identity.
    //
    // WHAT THE BACKFILL CAN HONESTLY SAY, and what it cannot:
    //  - titles/finals: read from surviving `tournament` events (finishIdx + label → tier), from
    //    the kept `first-title` milestone event (exact, survives all pruning), and from the kid's
    //    result rows (points inverted through the tier table – rows are award-only, so a points
    //    value names its finish exactly). Events prune at 400 and results at 52 weeks, so a
    //    backfilled "first" is the earliest SURVIVING one – the true first may predate it on a long
    //    career. The global first title is exact whenever its kept event exists (every save since
    //    v6 keeps it forever).
    //  - first injury: injuryHistory (onset = week − weeksOut) plus the active injury. Exact
    //    unless the 20-entry cap has already eaten her earliest layoffs.
    //  - season ranks: seasonHistory rows are exact for every season they retain (cap 30).
    //  - first international: NO true record survives (the entry ledger prunes to the current
    //    season, and a first-round exit leaves no result row at all since wave B), so the earliest
    //    surviving j30+ evidence stands in. Approximate by construction, and better than the
    //    alternative – an empty slot here would let the NEXT entry of a seasoned traveller be
    //    captured as her "first".
    if (!Array.isArray(save.milestones)) {
      const candidates: Milestone[] = []
      const events = Array.isArray(save.events) ? save.events : []
      for (const e of events) {
        if (e.type !== 'tournament' || typeof e.finishIdx !== 'number' || typeof e.text !== 'string') continue
        const tier = tierFromLabel(e.text)
        if (!tier || typeof e.week !== 'number') continue
        if (e.finishIdx === 0) candidates.push({ type: 'title', week: e.week, tier })
        if (e.finishIdx <= 1) candidates.push({ type: 'final', week: e.week, tier })
        if (isCappedTier(tier)) candidates.push({ type: 'international', week: e.week, tier })
      }
      for (const e of events) {
        if (e.milestoneKey !== 'first-title' || typeof e.text !== 'string' || typeof e.week !== 'number') continue
        const tail = e.text.split('First career title: ')[1]
        const tier = tail ? tierFromLabel(tail) : undefined
        if (tier) {
          candidates.push({ type: 'title', week: e.week, tier })
          candidates.push({ type: 'final', week: e.week, tier })
        }
      }
      for (const r of Array.isArray(save.results) ? save.results : []) {
        if (r.playerId !== KID_ID || !r.tier || typeof r.points !== 'number' || r.points <= 0) continue
        const finish = TIERS[r.tier].points.indexOf(r.points)
        if (finish < 0) continue
        if (finish === 0) candidates.push({ type: 'title', week: r.week, tier: r.tier })
        if (finish <= 1) candidates.push({ type: 'final', week: r.week, tier: r.tier })
        if (isCappedTier(r.tier)) candidates.push({ type: 'international', week: r.week, tier: r.tier })
      }
      for (const w of Array.isArray(save.internationalEntryWeeks) ? save.internationalEntryWeeks : []) {
        if (typeof w === 'number') candidates.push({ type: 'international', week: w })
      }
      for (const h of Array.isArray(save.injuryHistory) ? save.injuryHistory : []) {
        candidates.push({ type: 'injury', week: h.week - h.weeksOut, kind: h.kind })
      }
      if (save.injury) candidates.push({ type: 'injury', week: save.injury.sinceWeek, kind: save.injury.kind })
      for (const h of Array.isArray(save.seasonHistory) ? save.seasonHistory : []) {
        candidates.push({
          type: 'season-rank',
          week: h.seasonIndex * WEEKS_IN_SEASON + (WEEKS_IN_SEASON - OFF_SEASON_WEEKS),
          seasonIndex: h.seasonIndex,
          rank: h.endRank,
        })
      }
      // Earliest surviving evidence wins per identity: sort by week, first claim of a key stands.
      candidates.sort((a, b) => a.week - b.week)
      const ledger: Milestone[] = []
      for (const m of candidates) {
        if (!ledger.some((x) => milestoneKey(x) === milestoneKey(m))) ledger.push(m)
      }
      save.milestones = ledger
    }
    v = 18
  }

  // v18 -> v19: DEVELOPMENT (Phase 4). Her build stops being re-derived on demand and becomes state
  // that moves. Both fields are back-filled from the SAME `seed:kid` derivation the engine used to
  // recompute every time, so a career opened after this migration is byte-identical to the one that
  // was saved - she simply starts developing from here rather than never.
  //
  // Potential is rolled from `seed:potential`, its own stream, so an old save gets the same ceiling
  // it would have had if it had been created under v19. A ceiling must not be re-rollable.
  if (v === 18) {
    const start = startingSkills(String(save.seed), save.profile as PlayerProfile)
    save.skills = start
    save.potential = rollPotential(String(save.seed), start)
    v = 19
  }

  // v19 -> v20: THE COHORT GETS AN AGE AND A CEILING. Until now they grew about 1.5 a year for
  // ever, so no career could catch the ladder. Back-filled deterministically from the player's own
  // seed - the same generator the cohort was built with would have given them these numbers, and a
  // migrated career must not get a DIFFERENT field from a fresh one on the same seed.
  if (v === 19) {
    const cohort = Array.isArray(save.cohort) ? (save.cohort as unknown as Record<string, unknown>[]) : []
    const rng = rngFromSeed(`${String(save.seed)}:cohort-age`)
    for (const p of cohort) {
      p.ageYears = pickInt(rng, COHORT.ageBand[0], COHORT.ageBand[1])
      const [lo, hi] = COHORT.potentialBand
      const head = () => lo + rng() * (hi - lo)
      // Their CURRENT attributes are wherever the old unbounded drift left them, so the ceiling is
      // measured from there: a save that has been running for years keeps the players it earned.
      p.potential = {
        serve: Number(p.serve) + head(),
        ret: Number(p.ret) + head(),
        composure: Number(p.composure) + head(),
        stamina: Number(p.stamina) + head(),
      }
    }
    v = 20
  }

  // v20 -> v21: THE ACADEMY SCHOLARSHIP. Back-filled as `null` – nobody is backing her – rather
  // than by replaying what the reviews WOULD have decided over the career so far.
  //
  // That is a deliberate choice and not a shortcut. A replay would have to invent the events that
  // never fired (the offer, the renewals, the kit grants) and refund the travel she has already
  // paid full price for, or else quietly hand her a scholarship she was never told about. Starting
  // from null costs a migrated career at most one season: the next boundary reviews her on the year
  // she just played, and if the academy wants her, they say so then – as an offer, with the
  // milestone that goes with it.
  if (v === 20) {
    save.academy = null
    v = 21
  }

  // v21 -> v22: THE COACH LADDER (docs/specs/coach-tiers.md). `profile.coachSetup: 'parent' |
  // 'hired'` becomes `profile.coachTier: 'self' | 'budget' | 'middle' | 'high' | 'elite'`.
  //
  // THE BACK-FILL IS THE OWNER'S RULING AND IT IS DELIBERATELY BLUNT: `hired` -> `elite`,
  // `parent` -> `self`. Asked what an existing career should land on, he said Elite and that he
  // does not mind, because there are no players yet - so the version of this block that priced
  // each save's old weekly bill against every rung and picked the nearest is gone. It was more
  // arithmetic than the question deserved.
  //
  // It is also, as it happens, what that arithmetic mostly said: the old `hired` band's midpoint
  // (~$475/wk) is what the spec's own conversion prices an Elite coach at, to within $5. And both
  // mappings are DEVELOPMENT-NEUTRAL - `self` carries 0.82, which is exactly the `coachParent` a
  // parent-coached career was growing at, and `elite` carries 1.15, which is exactly `coachHired`.
  // No migrated career's growth rate moves by a hair; only its bill does.
  //
  // A migrated career is not stranded on that bill, either: the Coach Market (screen T) ships in
  // the same wave, so an Elite coach it cannot afford is one screen away from being a Budget one.
  if (v === 21) {
    const profile = save.profile as (PlayerProfile & { coachSetup?: 'parent' | 'hired' }) | undefined
    if (profile && profile.coachTier === undefined) {
      profile.coachTier = profile.coachSetup === 'hired' ? 'elite' : 'self'
      delete profile.coachSetup
    }
    v = 22
  }

  // v22 -> v23: A ROSTER, NOT A RUNG. `world.coachId` joins the profile's rung - the id of the
  // actual person she trains with, or `null` for the parent on the court.
  //
  // The back-fill hires the coach at the rung she was already on, choosing by fit and then by
  // price, which is the same rule `openingCoachId` applies to a brand-new career. So a migrated
  // save keeps the tier it was being billed at, keeps its development factor, and simply gains a
  // name and a face for the money it was already spending.
  //
  // Nothing here is drawn on the main stream: the roster is a pure derivation of the seed
  // (engine/coach.ts buildCoachRoster), which is also why only the id needs storing - the roster
  // itself rebuilds identically on every load, for ever.
  if (v === 22) {
    const profile = save.profile as PlayerProfile | undefined
    if (save.coachId === undefined) {
      save.coachId = profile ? openingCoachId(String(save.seed), profile) : null
    }
    v = 23
  }

  // v23 -> v24: DOES THE COACH COME TO TOURNAMENTS. A competition week stops being billed as a
  // coaching week by default (owner, R4), and `coachOnEventWeeks` buys him for those weeks anyway.
  //
  // Back-filled FALSE, which is the new default and NOT a preservation of what the save was doing -
  // an existing career was billed for every week, so this migration makes its coach cheaper and,
  // on tournament weeks, absent. That is deliberate: the owner's framing is that competition weeks
  // are automatically not coach weeks, so the automatic rule is what a migrated career should wake
  // up under. The toggle is one tap away on the Coach Market for anyone who wants the old
  // behaviour back, and it is the cheaper direction, which is the safe one to migrate into.
  if (v === 23) {
    save.coachOnEventWeeks = false
    v = 24
  }

  // v24 -> v25: THE FIFTH ATTRIBUTE. `KidSkills` gains `groundstrokes` - damage off the ground, the
  // leg of a point the model never had (owner, 30.07; docs/specs/skills-radar.md §5).
  //
  // THE TWO OBVIOUS BACK-FILLS ARE BOTH WRONG, and saying why is the whole of this block. Her BIRTH
  // value would open a week-200 career with a fourteen-year-old's forehand - one absurd notch on a
  // radar that is otherwise about a nineteen-year-old. Her CEILING is wrong for the mirror reason.
  // Both would read as the game having forgotten five years of her career, which is exactly what it
  // did NOT do: she has been hitting forehands the whole time. The attribute was not modelled; the
  // girl was.
  //
  // SO SHE IS PLACED AT THE SHARE OF THE NEW AXIS'S HEADROOM SHE HAS TAKEN ON THE OTHER FOUR. A girl
  // who is two thirds of the way to her ceiling everywhere else is two thirds of the way there off
  // the ground too, which is the only statement the save actually supports.
  //
  // ⚠ A FRESH CAREER LANDS ON EXACTLY `startingSkills`, because `progress` is 0 at week 1. That is
  // the property v19 established for `skills`/`potential` and it is worth keeping: a new game and a
  // migrated week-1 game must be the same career, or the migration is inventing history.
  //
  // Both new numbers come off the APPENDED draws on `seed:kid` / `seed:potential` (see
  // world.ts startingSkills and development.ts SKILL_KEYS), so the four attributes this save already
  // holds are untouched and the two sub-streams' earlier draws are byte-identical. Zero main-stream
  // draws: this runs at load time, not inside a tick.
  if (v === 24) {
    const born = startingSkills(String(save.seed), save.profile as PlayerProfile)
    const ceiling = rollPotential(String(save.seed), born)
    const skills = save.skills as Record<string, number> | undefined
    const potential = save.potential as Record<string, number> | undefined
    if (skills && potential && skills.groundstrokes === undefined) {
      const OLD_KEYS = ['serve', 'ret', 'composure', 'stamina'] as const
      let progress = 0
      for (const k of OLD_KEYS) {
        const headroom = ceiling[k] - born[k]
        // Guard the degenerate ceiling (a career whose potential roll landed on its start) rather
        // than dividing by it; such an attribute simply contributes no evidence of progress.
        const share = headroom > 0 ? (skills[k] - born[k]) / headroom : 0
        progress += Math.max(0, Math.min(1, share)) / OLD_KEYS.length
      }
      skills.groundstrokes = born.groundstrokes + progress * (ceiling.groundstrokes - born.groundstrokes)
      potential.groundstrokes = ceiling.groundstrokes
    }
    v = 25
  }

  // v25 -> v26: THE KNOCK. The ordinary training week gets one thing that happens and one thing the
  // parent decides - she comes off court sore, and he rests it or sends her back out (owner, 30.07,
  // asking a second time: «Чтобы тренировочные недели не просто скипались… пришло время сделать
  // какое-то пошаговые события»). See engine/knock.ts for the design and the anti-farming argument.
  //
  // BACK-FILLED EMPTY, AND UNLIKE v18's MILESTONES THERE IS NOTHING TO RECONSTRUCT. A knock leaves no
  // trace an old save could carry: it was never rolled, never logged and never persisted, so there is
  // no earlier evidence to mine the way the milestone ledger could be rebuilt from surviving
  // tournament events. Inventing a history here would mean inventing decisions the player never made
  // - and `knockHistory` is precisely the record of his decisions (`pushedParts` reads it to decide
  // which part of her body is on the thread), so a fabricated row would put a weak shoulder on a
  // career whose owner never ignored anything.
  //
  // A migrated career therefore wakes up with a clean body and a clean record, and the first knock
  // arrives on its next ordinary training week like any other. That is the honest state: the system
  // did not exist, so nothing had happened under it.
  //
  // ⚠ NOTHING ELSE IN THE SAVE MOVES. The knock's dice are `seed:knock:<week>` and its dialog copy is
  // `seed:knockread:<sinceWeek>` - two sub-streams that did not exist before, so no existing stream's
  // sequence shifts by a draw, and the frozen MAIN capture (41550 / e6b0c709) is untouched. The
  // injury threshold gains a POST-DRAW multiply (`knockTauFactor`) that returns exactly 1 while
  // `knock` is null, which it is for every migrated save at the moment it loads.
  if (v === 25) {
    save.knock ??= null
    save.knockHistory ??= []
    v = 26
  }

  // v27 added the profile's birth DAY (owner, 30.07: the birthday week has to be the right week, because
  // the family congratulates her on it and eventually brings a present to it).
  //
  // BACK-FILLED FROM THE SEED, NOT FROM DEFAULT_PROFILE - the same pattern and the same reason as v9's
  // `birthMonth` back-fill next door: collapsing every legacy career onto the static default would give
  // them all the same birthday, and this is a field whose whole job is to be personal. Drawn off its own
  // `:bd` sub-stream, so no existing stream's sequence moves.
  //
  // ⚠ CLAMPED TO HER OWN MONTH. February is 28 (her birth year is the band's, which is never a leap year -
  // see `daysInBirthMonth`), so a back-filled day can never be a date she could not have been born on.
  // Reading `birthMonth` here is safe: v9 ran long before this and guarantees it is a number.
  if (v === 26) {
    if (save.profile && typeof save.profile.birthDay !== 'number') {
      const seed = typeof save.seed === 'string' ? save.seed : ''
      const month = typeof save.profile.birthMonth === 'number' ? save.profile.birthMonth : 6
      save.profile.birthDay = pickInt(rngFromSeed(`${seed}:bd`), 1, daysInBirthMonth(month))
    }
    v = 27
  }

  // v27 -> v28: THE SEASON W-L, TOLD APART BY LADDER. `world.seasonRecord` joins the two running
  // counters (owner, 31.07: «national/international разделить победы и поражения, мне кажется они не
  // должны быть общими»). See `Snapshot.seasonRecord` for why the totals stay where they are.
  //
  // THE BACK-FILL IS A RECONSTRUCTION, AND IT IS EXACT WHEREVER THE EVENT FEED STILL REACHES. Unlike
  // v26's knock there IS earlier evidence to mine, and unlike v10's own "an in-flight season's W-L
  // can't be reconstructed post-pruning" it does not need the match records: `finalizeTournament` is
  // the ONLY writer of a `tournament` event, it stamps `finishIdx` on it, and a finish index over a
  // known draw size IS the match count. She played `rounds - finishIdx` wins and, unless she won the
  // thing, exactly one loss. The tier comes off the summary's own label prefix through the shared
  // longest-label-first lookup - the same recipe v10 used to rebuild `bestFinishByTier` and v18 used
  // to rebuild the milestone ledger, and it is safe for the same reason: "Junior Tour 30" is a prefix
  // of "Junior Tour 300", so a naive scan would file a J300 run under J30.
  //
  // ⚠ ONLY THE CURRENT SEASON, because that is all the field means. The counters reset at every
  // wrap-up, so a row from a finished season would be double-counting a figure already banked in
  // `seasonHistory`.
  //
  // ⚠ AND THE TOTALS ARE NOT TOUCHED, which is the half worth defending. `matchesEverPlayed` folds
  // `seasonWins + seasonLosses` into the radar's confidence, and that count is documented as one that
  // may only ever go UP - a fall would re-thicken the fog on its own, which is the shimmer the radar
  // spec forbids. So a save whose feed has already pruned past the start of its season keeps its true
  // total and gets a split that accounts for as much of it as the evidence supports; the remainder is
  // simply not attributed to either ladder, because nothing left in the save says which one it was.
  // That costs a migrated career at most the tail of one season on ONE screen, and it is the same
  // bargain v17 struck for `seasonStartRank`. Idempotent: an existing record is never rebuilt.
  if (v === 27) {
    if (save.seasonRecord === undefined) {
      const record = emptySeasonRecord()
      const week = typeof save.week === 'number' ? save.week : 0
      const from = seasonStartWeek(week)
      for (const e of Array.isArray(save.events) ? save.events : []) {
        if (e.type !== 'tournament' || typeof e.finishIdx !== 'number' || typeof e.text !== 'string') continue
        if (typeof e.week !== 'number' || e.week < from || e.week > week) continue
        const tier = tierFromLabel(e.text)
        if (!tier) continue
        const def = TIERS[tier]
        const rounds = Math.round(Math.log2(def.drawSize))
        const bucket = record[def.track]
        bucket.wins += Math.max(0, rounds - e.finishIdx)
        if (e.finishIdx > 0) bucket.losses += 1
      }
      // Defensive clamp: the split is a DECOMPOSITION of the totals and must never claim more than
      // they hold. It cannot overshoot on a save this engine wrote, but a hand-edited or truncated
      // one must not produce a screen that reads 13-4 out of a season of 9-3.
      const capTo = (key: 'wins' | 'losses', total: number) => {
        const sum = record.domestic[key] + record.itf[key]
        if (sum <= total) return
        let over = sum - total
        for (const t of ['itf', 'domestic'] as const) {
          const take = Math.min(over, record[t][key])
          record[t][key] -= take
          over -= take
        }
      }
      capTo('wins', typeof save.seasonWins === 'number' ? save.seasonWins : 0)
      capTo('losses', typeof save.seasonLosses === 'number' ? save.seasonLosses : 0)
      save.seasonRecord = record
    }
    v = 28
  }

  // ⚠ THIS BLOCK WAS WRITTEN AS v27 -> v28 AND IS RENUMBERED HERE (round-19). Two waves of the same
  // day each appended a schema step and each called it 28: the ladder split above, and this one. They
  // touch different fields and neither reads the other, so the collision was only ever the NUMBER -
  // and this one moves because its migration is a deliberate no-op, which makes it the cheaper of the
  // two to renumber. Append-only is preserved either way: no shipped save has ever seen a 28 that
  // means "spend history", because neither branch was merged before this one.
  //
  // v28 -> v29: `seasonHistory` rows `+spentCents +earnedCents` (what each season COST and BROUGHT IN,
  // gross, in positive cents). The owner: «было бы очень интересно где-то хранить всю историю затрат
  // за карьеру по годам в каком-то виде.»
  //
  // ⚠ IT IS A NO-OP ON PURPOSE, AND THAT IS THE WHOLE POINT OF THE BLOCK. There is nothing to
  // back-fill and nothing that could be: the figures come off `financeWeeks`, which is pruned to a
  // 60-week trailing window (`pruneFinanceWeeks`), so every season older than about fourteen months
  // has had its per-category rows deleted from the save long before this migration runs. The only
  // other trace is `lastSeasonSummary`, which holds ONE season and is overwritten every year.
  //
  // A back-fill would therefore have to invent numbers, and this is the one field where an invented
  // number is worse than no number at all: the whole feature is a player asking "what has she cost
  // us", and a fabricated answer to that is a lie with a dollar sign on it. The reader prints
  // silence for a row without the fields (see `SeasonHistoryEntry.spentCents`), the same contract
  // `bestFinish` has carried since v14 - so a migrated career shows its seasons honestly as "not
  // recorded" and starts keeping real figures from its next wrap-up.
  //
  // Nothing else moves: no stream is added or reordered, no existing field is read or rewritten, and
  // the frozen MAIN capture (41550 / e6b0c709) is untouched by construction.
  if (v === 28) {
    v = 29
  }

  // v29 -> v30: `seasonRecord` gains its THIRD bucket – `wta`, the professional table (task #17, the
  // adult rungs). `LadderTrack` went from two members to three, and this is the only place in the
  // save where that union is a persisted KEY SET rather than something re-derived on the next tick.
  //
  // ⚠ IT IS A BACK-FILL, AND UNIQUELY AMONG THE BACK-FILLS IN THIS FILE IT IS EXACT. v18 mined
  // surviving evidence and admitted its "firsts" were only the earliest still-visible ones; v28
  // reconstructed a split and clamped it because the feed had been pruned; v29 refused to guess at
  // all. This one guesses nothing and loses nothing: W15/W35/W100 did not exist in any shipped
  // build, so no match in any save that reaches this line can have been played on the professional
  // table, and zero is not a placeholder for the true value - it IS the true value. The season W-L
  // invariant (`seasonRecord` sums to `seasonWins`/`seasonLosses`) therefore still holds afterwards,
  // which is the property the Stats screen's two figures rest on.
  //
  // Written defensively rather than as a blind `save.seasonRecord.wta = ...`: a save can arrive here
  // with `seasonRecord` undefined only if it entered the ladder above v27 (v28's block fills it), but
  // this file is append-only and a later step must not assume an earlier one's post-condition still
  // reads the way it did the day it was written.
  //
  // Nothing else moves: no stream is added or reordered and no existing number is rewritten, so the
  // frozen MAIN capture (41550 / e6b0c709) is untouched by construction.
  if (v === 29) {
    const rec = save.seasonRecord
    if (rec === undefined || rec === null || typeof rec !== 'object') {
      save.seasonRecord = emptySeasonRecord()
    } else if (rec.wta === undefined) {
      rec.wta = { wins: 0, losses: 0 }
    }
    v = 30
  }

  // v30 -> v31: `world.trophiesByTier` – THE TITLES LEDGER, behind the Trophy Cabinet. Every title
  // and every LOST final of her career, per tier, as the absolute weeks they happened in.
  //
  // ⚠ THE BACK-FILL IS A DELIBERATE NO-OP, IN THE SENSE v29's SPEND HISTORY ESTABLISHED: the shape
  // is created, the history is not invented. An existing career wakes up with eighteen empty
  // shelves, and its next final - won or lost - is the first thing that goes in one.
  //
  // NOT because the mining would be hard. Because the evidence is GONE, and the little of it that
  // survives would produce a confident wrong answer rather than a partial one:
  //
  //   * `results` is pruned to the 52-week ranking window, so nothing older than a season is there
  //     at all - and the kid's row is award-only anyway;
  //   * `events` is capped at 400 rows, and a busy career burns that in a couple of seasons;
  //   * `milestones` is FIRSTS-ONLY by identity (`title:<tier>`), so a five-time J30 champion has
  //     exactly one title row. Reading it would produce a cabinet claiming one J30 title, which is
  //     not an incomplete answer - it is a WRONG one, stated with a year on it;
  //   * `bestFinishByTier` is a high-water mark with no week and no count, and the day she won a
  //     tier it overwrote the runner-up it held. It can say "she has won a J30" and can never say
  //     when, how many times, or whether she ever lost one.
  //
  // v18 mined its ledger from surviving evidence and was careful to document that its "firsts" are
  // only the earliest STILL-VISIBLE ones - a bargain worth striking there, because a memory that
  // starts late is still a memory. A trophy cabinet is the other kind of surface: it prints a
  // NUMBER under each cup, that number is the whole point, and a number reconstructed from a 400-row
  // window would be wrong in the one direction a cabinet must never be wrong in. The owner, asked
  // directly: «нас это в данный момент не беспокоит». So the screen shows what exists.
  //
  // Nothing else moves: no field is read or rewritten, no sub-stream is added or reordered, and a
  // push onto an array spends no draw - the frozen MAIN capture (41550 / e6b0c709) is untouched by
  // construction.
  if (v === 30) {
    const cabinet = save.trophiesByTier
    if (cabinet === undefined || cabinet === null || typeof cabinet !== 'object') {
      save.trophiesByTier = emptyTrophyLedger()
    }
    v = 31
  }

  // v31 -> v32: `world.offers` – THE INBOX. Every letter this career has been sent, and what the
  // parent did about each one. docs/specs/offers-and-the-inbox.md §2; the mechanism lives in
  // engine/offers.ts and this slice carries the kit sponsor alone.
  //
  // ⚠ THE BACK-FILL IS EMPTY, AND UNLIKE v29's AND v31's NO-OPS THAT IS NOT A BARGAIN WITH A PRUNED
  // LOG - THERE IS GENUINELY NOTHING TO RECONSTRUCT. v18 mined surviving evidence, v28 rebuilt a
  // split from finish indices, v31 declined to guess at a count it could not see. All three were
  // looking at a record of things that HAD HAPPENED. An offer is a record of a DECISION, and no
  // decision was ever taken: until this version the kit deal was not a decision at all. It was
  // weather - `reviewLocalSponsor` added $1,000 or $2,000 to the balance at the season boundary and
  // wrote a line in the feed, and the player was never asked. There is no earlier state that means
  // "he signed" or "he refused", because there was nothing to sign.
  //
  // This is v26's case exactly, and for the same reason: fabricating rows here would mean fabricating
  // decisions the player never made, which is the one thing a ledger OF decisions must never contain.
  // A migrated career therefore wakes up with an empty inbox and gets its first real letter at its
  // next season boundary, like any other.
  //
  // ⚠ AND THE CASH IT WAS RECEIVING SIMPLY STOPS, which is worth being explicit about because it is
  // the one migration in this file that leaves a career materially poorer. Nothing is clawed back -
  // every grant already banked stays banked, and the events that announced them stay in the feed -
  // but the season boundary after the update raises a letter instead of a cheque, and the parent has
  // to sign it. That is the whole point of the slice («кит вместо денег») rather than a side effect
  // of it, and the deal she can sign is worth the same figure in kit that it used to be in money.
  //
  // Written defensively (an absent or non-array value is rebuilt whole) for the append-only reason
  // v30 states: a later step must not assume an earlier one's post-condition still reads the way it
  // did the day it was written.
  //
  // Nothing else moves: no field is read or rewritten, and the one sub-stream this slice adds
  // (`seed:offer:<week>`) did not exist before, so no existing stream shifts by a draw and the frozen
  // MAIN capture (41550 / e6b0c709) is untouched by construction.
  if (v === 31) {
    if (!Array.isArray(save.offers)) save.offers = []
    v = 32
  }

  // v32 -> v33: `offer.terms` gains `covers` / `travelShare` / `seasons` – THE BRAND LADDER. A
  // sponsorship rung stopped being one shop and became three, and the rung says WHICH OF HER
  // EQUIPMENT LINES the deal covers (strings / +frames / everything + a hand with the travel). See
  // `SponsorTier` for the design and ECONOMY.sponsorship for every number.
  //
  // ⚠ THIS ONE BACK-FILLS RATHER THAN DECLINING TO, WHICH IS THE OPPOSITE OF v32 A LINE ABOVE - and
  // the difference is exactly the one v32's own comment draws. v32 refused to mine because an offer
  // is a record of a DECISION and no decision had ever been taken. Here a decision HAS been taken:
  // a v32 career may be sitting on a signed contract this very week, and the three new fields are
  // not a guess about what the player chose - they are the terms of the deal he already agreed to,
  // written down. Refusing to fill them would not be modesty, it would be losing a contract.
  //
  // ⚠ AND THE VALUE IS THE OLD BEHAVIOUR, NOT THE NEW RUNG'S. Every v32 deal is a `local` one, and
  // under v32 a local deal covered ALL THREE LINES: `KIT_DEAL_CATEGORIES` was ['rackets',
  // 'stringing', 'shoes'] and the freshness cap applied to every line of `KitWear`. Under v33 a
  // local deal covers her strings alone. So a back-fill of `TIER_COVERS.local` would quietly take
  // two lines away from a contract the letter had already promised them on - it would be re-writing
  // history in the brand's favour, on paper the player still has in his inbox. `activeKitDeal` has
  // said since the day it shipped that "a deal signed under one set of numbers is honoured under
  // those numbers for its whole life"; this is that rule meeting its first real test, and the
  // migration honours the letter that was actually sent.
  //
  // `travelShare` is 0 (no rung paid for travel before this version) and `seasons` is 1 (every v32
  // deal ran for exactly one season, which is what `untilWeek` on those saves already says - and
  // `untilWeek` is NOT recomputed here for the same reason `covers` is not: the term she signed is
  // the term she gets).
  //
  // Written defensively (a malformed terms object is skipped rather than trusted, an already-filled
  // one is left alone) for the append-only reason v30 states, which also makes it idempotent.
  //
  // Nothing else moves: no field is removed, no sub-stream is added or reordered, and the arrival
  // draw stays on `seed:offer:<week>` where it has been since v32 - so the frozen MAIN capture
  // (41550 / e6b0c709) is untouched by construction.
  if (v === 32) {
    const ALL_LINES = ['strings', 'frame', 'shoes']
    for (const offer of Array.isArray(save.offers) ? save.offers : []) {
      const terms = (offer as unknown as { terms?: Record<string, unknown> } | null)?.terms
      if (!terms || typeof terms !== 'object') continue
      if (!Array.isArray(terms.covers)) terms.covers = ALL_LINES
      if (typeof terms.travelShare !== 'number') terms.travelShare = 0
      if (typeof terms.seasons !== 'number') terms.seasons = 1
    }
    v = 33
  }

  // v33 -> v34: THE ON-RAMPS SHE HAS ALREADY CROSSED.
  //
  // `WorldState.onRampCleared` latches the bottom rung of each table open once she has cleared its
  // band, because the band is denominated in a ROLLING 52-WEEK window and the evidence therefore
  // deletes itself (see the field's own note, and tools/j30-onramp-lock.ts for what that cost).
  //
  // ⚠ THE BACK-FILL IS EXACT, NOT BEST-EFFORT, and that is worth spelling out because a save's
  // `results` are pruned to 52 weeks and would have made it a guess. `bestFinishByTier` is a
  // HIGH-WATER MARK that is never pruned: a tier appears in it if she has ever finished an event
  // there. So "has she ever been on the ITF table" is answerable exactly, for every existing save,
  // however long ago it happened - which is the difference between a girl keeping the access she
  // earned and a girl being asked to earn it twice.
  //
  // Three sources, OR-ed, weakest last:
  //   * a finish recorded at any rung of the table          - durable, never pruned;
  //   * a counting result on it inside the current window   - she is out there right now;
  //   * the on-ramp's band met today                        - the standard the rung asks for.
  // The last two are what `latchOnRamps` re-checks on every tick anyway, so they are here only so a
  // migrated save is already correct BEFORE its first tick - nothing depends on them being complete.
  //
  // Written defensively and idempotently (an already-filled object is left alone, a malformed one
  // replaced) for the append-only reason v30 states. No field is removed, no sub-stream is added or
  // reordered, and not one draw is taken - so the frozen MAIN capture (41550 / e6b0c709) cannot move.
  if (v === 33) {
    const best = (save.bestFinishByTier ?? {}) as Record<string, unknown>
    const played = (tiers: string[]) => tiers.some((t) => best[t] !== undefined)
    const results = Array.isArray(save.results) ? (save.results as { playerId?: string; tier?: string }[]) : []
    const hasResultOn = (tiers: string[]) =>
      results.some((r) => r.playerId === KID_ID && typeof r.tier === 'string' && tiers.includes(r.tier))
    const ITF = ['j30', 'j60', 'j300']
    const WTA = ['w15', 'w35', 'w100']
    const current = save.onRampCleared as { itf?: unknown; wta?: unknown } | undefined
    if (!current || typeof current !== 'object') {
      save.onRampCleared = {
        itf: played(ITF) || hasResultOn(ITF),
        wta: played(WTA) || hasResultOn(WTA),
      }
    }
    v = 34
  }

  // v34 -> v35: THE PERSISTED MAIN POSITION (docs/review/proposals/P3-rng-persistence.md).
  // `WorldState.rngMain` — mulberry32's register plus the cumulative MAIN draw count — becomes
  // state, and loading a career stops replaying every week it ever played just to move a 32-bit
  // number to the right place.
  //
  // ⚠ THIS BLOCK RUNS THE REPLAY IT RETIRES, ONCE, AND THAT IS THE WHOLE DESIGN. `replayMainState`
  // is byte-identical to what `restoreRng` did on every single load until today: a fresh probe
  // world on the same seed, one `tickWeek` per elapsed week, no entries — valid because the
  // per-week MAIN draw count is independent of player input. The difference is the tense: every
  // load PAID this forever; this block pays it for the LAST time per career and writes the answer
  // down. tests/migrations.test.ts pins the computed `{s, n}` for the v34 fixture as a frozen
  // expectation, so a future tickWeek change that would silently drift this replay goes loudly red
  // instead.
  //
  // ⚠ AND IT IS A LIVE-HELPER CALL, WHICH THIS FILE OTHERWISE AVOIDS — accepted DELIBERATELY (the
  // review's own LOW finding, docs/review/01-architecture.md). The usual argument against reaching
  // into live code from a migration is that the helper drifts and the migration silently changes
  // meaning. Here that drift is (a) exactly as dangerous as it already was for every load under
  // the old regime — the replay IS what loads did — and (b) pinned by the fixture expectation
  // above, which is more protection than the old per-load replay ever had.
  //
  // Defensive and idempotent like every block above: a well-formed pair already present is never
  // recomputed (a second pass through this file must not re-roll a position the first one stamped
  // — and more importantly, must not OVERWRITE a live position with a week-boundary one). The
  // deeper integrity question — does the pair actually satisfy the s/n algebra — deliberately does
  // NOT live here: append-only blocks upgrade versions, they do not audit the current one. The
  // worker's `verifyMainState` audits every load and routes a corrupt pair through
  // `recoverMainState`, which replays exactly like this block does.
  if (v === 34) {
    const st = save.rngMain as MainRngState | undefined
    if (!st || typeof st.s !== 'number' || typeof st.n !== 'number') {
      save.rngMain = replayMainState(
        String(save.seed),
        save.profile as PlayerProfile,
        typeof save.week === 'number' ? save.week : 0,
      )
    }
    v = 35
  }

  // v35 -> v36: `world.proEntryWeeks` – THE PRO AER LEDGER (W2-LADDER, act2-pro-tour.md §5). The
  // WTA's own age-eligibility rule (the Capriati rule) gets the junior cap's PARALLEL structure:
  // its own capped family (the W rungs), its own age table (16 -> 12, 17 -> 16, 18+ unlimited),
  // and this second persisted ledger – entered at enter-time, spliced on a refunding withdrawal,
  // kept on every forfeiting exit, exactly like `internationalEntryWeeks` and never merged with it
  // (the real rules are "separate from and additional to" each other, research §4).
  //
  // ⚠ THE BACK-FILL IS AN EMPTY LEDGER, v15's OWN BARGAIN AT ITS OWN VERSION, and the argument
  // transfers verbatim: nothing in an older save can reconstruct the entries this cap exists to
  // count. The kid's result row is award-only, so a first-round W15/W35 exit leaves NO row at all;
  // `world.entries` prunes to future events the week one is played; and unlike v34's latches there
  // is no never-pruned high-water mark that records ENTRY (bestFinishByTier records finishes, and
  // a finish is not an entry – a walkover week has the one and not the other). So a migrated
  // career resumes with this season's pro allowance untouched – the LENIENT direction, on purpose:
  // the alternative invents a number and possibly locks a loaded sixteen-year-old out of a tier
  // she was mid-way through. Careers at 18+ never feel it at all (the default row is unlimited).
  //
  // Idempotent (an existing array is never touched, so a re-migration cannot drop a slot) and
  // defensive in v30's sense. Nothing else moves: no sub-stream is added or reordered, not one
  // draw is taken – the entry cap family is post-draw gating end to end – so the frozen MAIN
  // capture (41550 / e6b0c709) is untouched by construction.
  if (v === 35) {
    if (!Array.isArray(save.proEntryWeeks)) save.proEntryWeeks = []
    v = 36
  }

  // v36 -> v37: `world.kit` - THE QUALITY LADDER THE PLAYER CHOOSES (W3-KIT). The equipment model has
  // had a CONDITION axis since it shipped and no QUALITY axis at all; the owner ruled that it needs
  // both, «как с тренерами», because an aluminium starter frame really is heavier, slower and harder
  // on the arm than a composite one. A rung per line is therefore a decision, and this engine never
  // re-derives a decision - hence the first persisted field the equipment model has ever needed.
  //
  // ⚠ THE BACK-FILL IS THE SHIPPED RUNG, AND THAT IS THE ONLY VALUE THAT COULD BE CORRECT. `composite`
  // is the ladder's identity element by construction: zero `startWear`, `lifeFactor` 1, `priceFactor`
  // 1 (ECONOMY.equipment.grades). So a migrated career's wear curve, its injury threshold and its gear
  // bills are BYTE-IDENTICAL to what they were the week before it was loaded, which is what "old saves
  // open unchanged" has to mean for a field that feeds the match engine. Filling `alloy` instead would
  // silently make every existing girl worse at everything on load - the exact behavioural surprise
  // this project's migration rules exist to prevent - and filling `pro` would hand her the top of a
  // ladder she never bought and leave the owner's own save with nothing to spend on.
  //
  // ⚠ `sinceWeek` IS ZERO, WHICH READS AS "NEVER BOUGHT ONE BY HAND" AND IS ALSO A NO-OP. `kitWearAt`
  // takes the more recent of the scheduled purchase and the hand purchase; `week - 0` is `week`, which
  // is exactly what `weeksSinceGear` returns before the first scheduled hit, so the minimum is the
  // scheduled clock on every line at every week. Nothing about her condition moves.
  //
  // Defensive and idempotent in v30's sense: an object already carrying a well-formed `grade` is left
  // alone (a second pass must not reset a rung the player bought), a malformed one is replaced, and a
  // missing LINE inside an otherwise valid object is filled with the shipped rung rather than left
  // undefined - `kitWearAt` indexes it directly. No sub-stream is added or reordered and not one draw
  // is taken: the ladder is post-draw arithmetic end to end (`resolveGear` still bills exactly the
  // cents `seed:gear:<category>` produces, and multiplies afterwards), so the frozen MAIN capture
  // (41550 / e6b0c709) is untouched by construction.
  if (v === 36) {
    const GRADES: readonly string[] = ['alloy', 'composite', 'performance', 'pro']
    const LINES = ['strings', 'frame', 'shoes'] as const
    const current = save.kit as { grade?: Record<string, unknown>; sinceWeek?: Record<string, unknown> } | undefined
    const grade = {} as KitGrades
    const sinceWeek = {} as Record<KitLine, number>
    for (const line of LINES) {
      const held = current?.grade?.[line]
      grade[line] = typeof held === 'string' && GRADES.includes(held) ? (held as KitGrades[KitLine]) : 'composite'
      const since = current?.sinceWeek?.[line]
      sinceWeek[line] = typeof since === 'number' && Number.isFinite(since) && since >= 0 ? since : 0
    }
    save.kit = { grade, sinceWeek }
    v = 37
  }

  // v37 -> v38: THE PENALTY LEDGER (W3-ACT2, act2-pro-tour.md §6). Two fields, both created empty:
  // `penalties` (one row per charge the TOUR has made, with the week, the points and the rule) and
  // `suspendedUntilWeek` (the sentence it handed down, or null).
  //
  // ⚠ THE BACK-FILL IS THE IDENTITY, AND HERE THAT IS NOT MERELY THE SAFE CHOICE BUT THE ONLY
  // TRUTHFUL ONE. The regime did not exist before this version, so no career has ever been charged
  // anything - inventing history would mean fining a player retroactively for a rule she was never
  // told about, which is precisely what «мы ни за что не наказываем» and §6's "announced before it
  // can bite" forbid. A migrated career therefore wakes up owing nothing and free to play, and the
  // first obligation it ever meets arrives as a letter like everybody else's.
  //
  // ⚠ AND IT IS NOT A NO-OP FOR A TOP-50 CAREER, which is worth saying plainly: a save loaded here
  // may already be inside the standing the regime binds, so the very next mandatory entry deadline
  // it ticks past will write its first letter. That is the correct behaviour - the letter is the
  // announcement - and it is the reason the warning fires at the DEADLINE rather than at the event.
  //
  // Defensive and idempotent in v30's sense (a well-formed array is left alone, a malformed value is
  // replaced). No sub-stream is added or reordered and not one draw is taken: the whole regime is
  // post-draw bookkeeping, so the frozen MAIN capture is untouched by construction.
  if (v === 37) {
    if (!Array.isArray(save.penalties)) save.penalties = []
    const held = save.suspendedUntilWeek
    save.suspendedUntilWeek = typeof held === 'number' && Number.isFinite(held) ? held : null
    v = 38
  }

  // v38 -> v39: WHERE THE CAREER ENDS (W2-ENDINGS, career-contract-v1.md §4). Seven fields, and
  // every one of them a fact no older save could have held: until this version nothing in the game
  // could end, so there is no history to reconstruct and no risk of inventing one.
  //
  // ⚠ THE ONE BACK-FILL THAT IS NOT THE IDENTITY IS `fork`, AND IT HAD TO BE. The fork at nineteen
  // is raised on her birthday week and blocks the advance until it is answered, so a career loaded
  // at twenty-four with `fork: null` would be stopped on the next tick and asked whether she wants
  // to stop at nineteen - about a decision she visibly made five years ago. She is twenty-four and
  // still playing; the only truthful reading of that is `continue`, and it is recorded as having
  // been answered on the birthday week it would have been asked on. A career still UNDER nineteen
  // gets `null` and is asked on the day, like everybody born after this version.
  //
  // ⚠ `careerTotals` IS EXACT FOR A YOUNG CAREER AND A DOCUMENTED UNDERCOUNT FOR AN OLD ONE, which
  // is the honest half of the same bargain v15 struck. `financeWeeks` prunes to a 60-week window
  // (FINANCE_WEEKS), so a save past its second season simply does not contain the money it spent in
  // its first - and `seasonHistory` keeps a NET delta per season, which cannot be split back into
  // gross in and gross out. The alternative was to invent a plausible number, and a reckoning built
  // on an invented number is worse than one that starts counting today. NOTE the visible
  // consequence, stated rather than hidden: a migrated career's album may show the break-even
  // crossing EARLIER than it truly happened, because the costs behind it were pruned before this
  // counter existed. Careers begun on v39 are exact.
  //
  // ⚠ `debtSinceWeek` RESTARTS THE SPELL rather than reconstructing it. A family loaded under water
  // gets the full grace window from the week it loads, which is the generous direction on purpose -
  // the alternative is a career that opens and ends in the same click, for weeks the player was
  // never warned about because the warning did not exist yet.
  //
  // Defensive and idempotent in v30's sense (a well-formed value is left alone, a malformed one is
  // replaced). No sub-stream is added or reordered and not one draw is taken: every ending is
  // post-draw state, so the frozen MAIN capture (41550 / e6b0c709) is untouched by construction.
  if (v === 38) {
    if (save.ending === undefined || typeof save.ending !== 'object') save.ending = null
    const funds = typeof save.fundsCents === 'number' ? save.fundsCents : 0
    const week = typeof save.week === 'number' ? save.week : 0
    if (typeof save.debtSinceWeek !== 'number') save.debtSinceWeek = funds < 0 ? week : null
    const totals = save.careerTotals as { earnedCents?: unknown } | undefined
    if (!totals || typeof totals.earnedCents !== 'number') {
      const fw = (Array.isArray(save.financeWeeks) ? save.financeWeeks : []) as FinanceWeek[]
      let earnedCents = 0
      let spentCents = 0
      let prizeCents = 0
      for (const w of fw) {
        for (const [cat, amt] of Object.entries(w.byCategory ?? {}) as [WorldEventCategory, number][]) {
          if (amt > 0) earnedCents += amt
          else spentCents += -amt
          if (cat === 'prize') prizeCents += amt
        }
      }
      // ⚠ THE CAST IS TYPE-ONLY AND THE MIGRATION IS UNCHANGED (v40 added
      // `careerTotals.weeksLostToInjury`). A shipped migration writes the shape ITS OWN version
      // froze - v39 knew three counters - and the v40 block below is what upgrades it. Widening
      // this line to the new shape would make a v38 save skip straight to a v40 object, which is
      // exactly the edit the append-only rule forbids.
      save.careerTotals = { earnedCents, spentCents, prizeCents } as CareerTotals
    }
    if (save.fork === undefined || typeof save.fork !== 'object') {
      const profile = save.profile as PlayerProfile | undefined
      const birthMonth = profile?.birthMonth ?? DEFAULT_PROFILE.birthMonth
      const nineteenth = nineteenthBirthdayWeek(birthMonth, week)
      // ⚠ THE CAST IS TYPE-ONLY AND THIS MIGRATION IS UNCHANGED – the same idiom, and the same
      // reason, as `careerTotals` eight lines up (v51 added `ForkState.offer`). v39 froze a fork with
      // two fields and that is what it must keep writing; the v51 block at the end of this file is
      // what back-fills `offer: null` onto it. Widening this line would make a v38 save skip straight
      // to a v51 shape, which is the edit the append-only rule forbids.
      save.fork =
        frozenMonthClockAge(week, birthMonth) >= 19 ? ({ askedWeek: nineteenth, answer: 'continue' } as ForkState) : null
    }
    if (save.retirementOffer === undefined || typeof save.retirementOffer !== 'object') {
      save.retirementOffer = null
    }
    if (typeof save.oneMoreYearCount !== 'number') save.oneMoreYearCount = 0
    if (save.college === undefined || typeof save.college !== 'object') save.college = null
    v = 39
  }

  // v40 – THE WEEKS-LOST COUNTER (docs/specs/fatigue-injury-audit-2026-08.md §6).
  //
  // `careerTotals.weeksLostToInjury` is the monotone total of the weeks her body has spent off
  // court. It exists because `injuryHistory` is PRUNED to its last twenty rows by `rollInjury`,
  // while the career-ending injury (#4) is keyed on the SUM of that list – so the accumulator went
  // short exactly on the bodies the rule is about. Measured over 90 full careers: 13 reached the
  // cap, and 1.4% of onsets were judged against a total a mean of 6.1 weeks light.
  //
  // ⚠ THE BACK-FILL IS EXACT FOR EVERY CAREER UNDER TWENTY LAYOFFS AND AN HONEST UNDERCOUNT ABOVE
  // IT, and there is no third option: the pruned rows are gone from the save and no other field
  // records them (`events` prunes at 400, `milestones` keeps only the FIRST injury, `seasonHistory`
  // keeps no medical column at all). Undercounting is also the safe direction – `weeksLostSoFar`
  // takes the LARGER of the counter and the surviving history, so a migrated career can never have
  // its ending fire on weeks it did not lose, and starts counting exactly from the load.
  //
  // Defensive and idempotent in v30's sense; zero draws on any stream, so the frozen MAIN capture
  // (41550 / e6b0c709) is untouched by construction.
  if (v === 39) {
    const totals = (save.careerTotals ?? {}) as { weeksLostToInjury?: unknown }
    if (typeof totals.weeksLostToInjury !== 'number' || !Number.isFinite(totals.weeksLostToInjury)) {
      const history = (Array.isArray(save.injuryHistory) ? save.injuryHistory : []) as { weeksOut?: unknown }[]
      const lost = history.reduce((sum, h) => sum + (typeof h.weeksOut === 'number' ? h.weeksOut : 0), 0)
      save.careerTotals = { ...(save.careerTotals as object), weeksLostToInjury: lost } as CareerTotals
    }
    v = 40
  }

  // v41 – THE SPONSOR WINDOW LANDS EVERY RUNNING CONTRACT ON A SEASON BOUNDARY
  // (docs/specs/sponsor-window-2026-08.md).
  //
  // Two fields on the kit deals in the inbox, and both are forced by the same change of schedule.
  // Letters now arrive across weeks 47-51 and a contract ends on week 49 (`contractEndWeek`), so for
  // three weeks a year the next deal can be signed while the present one is still supplying her.
  //   * `fromWeek` – the first week the deal covers. It used to be `decidedWeek`, which is exactly
  //     what a migrated deal meant by it, so the back-fill is EXACT rather than a reconstruction.
  //   * `untilWeek` – snapped to the contract end of the season it was already going to finish in.
  //
  // ⚠ THE DIRECTION OF THE SNAP, STATED, because it is the one thing a player could feel. Every deal
  // written before this version ends on the season year's LAST week (offset 51: `dealUntilWeek` ran
  // `seasons * 52 - 1` from the covered season's start, and `endDealWithSeason` used `seasonLastWeek`
  // for the same offset). Those land two weeks LATER than the new rule, so they are trimmed DOWN by
  // one or two weeks - and the weeks they give up are off-season weeks that carry no tournament, no
  // ranking and no entry, so the cost is at most a fortnight of the freshness ceiling. Anything
  // ending EARLIER in the year - which no shipped rule produces, but a hand-edited or future save
  // could - is rounded UP to the same week, because extending a promise is the safe direction and
  // shortening one is not. Both cases are the same single expression: the contract end of the season
  // the deal already died in.
  //
  // Defensive and idempotent in v30's sense: a value already on the boundary is left where it is, a
  // malformed one is skipped rather than trusted. Zero draws on any stream - a signed contract is
  // post-draw state - so the frozen MAIN capture (41550 / e6b0c709) is untouched by construction.
  if (v === 40) {
    const offers = Array.isArray(save.offers) ? (save.offers as unknown as Record<string, unknown>[]) : []
    for (const o of offers) {
      if (!o || typeof o !== 'object' || o.kind !== 'kit' || o.state !== 'signed') continue
      if (typeof o.fromWeek !== 'number' || !Number.isFinite(o.fromWeek)) {
        const decided = typeof o.decidedWeek === 'number' ? o.decidedWeek : o.week
        if (typeof decided === 'number' && Number.isFinite(decided)) o.fromWeek = decided
      }
      if (typeof o.untilWeek === 'number' && Number.isFinite(o.untilWeek) && o.untilWeek >= 0) {
        o.untilWeek = Math.floor(o.untilWeek / WEEKS_PER_YEAR) * WEEKS_PER_YEAR + (WEEKS_PER_YEAR - OFF_SEASON_WEEKS)
      }
    }
    v = 41
  }

  // ⚠⚠ v42 IS RESERVED FOR A CONCURRENT WAVE AND THIS RUNG IS A DELIBERATE NO-OP.
  //
  // The school wave was told to take v43 because another agent may take v42 on a branch that has not
  // landed. The ladder has to be TOTAL on this branch or `migrateSave` throws on every fixture, so
  // this bridge exists purely to carry a v41 save across an empty rung.
  //
  // ⚠ WHOEVER MERGES SECOND DELETES THESE THREE LINES. The other wave's own v41 -> v42 step replaces
  // them and MUST sit here, ABOVE the v42 -> v43 block below: the ladder is walked in file order, so
  // a real 41 -> 42 step placed after this bridge would never fire. That is the whole hazard, and it
  // is written here rather than in a merge note nobody reads.
  if (v === 41) {
    v = 42
  }

  // v43 – SCHOOL ENDS, AND A CAREER ALREADY PAST IT LEAVES ON LOAD
  // (docs/specs/school-ends-2026-08.md).
  //
  // THE FACT NEEDS NO MIGRATION AND THAT IS WORTH SAYING FIRST. `schoolIsOver(week, birthMonth)` is a
  // pure function of two numbers a save has always carried, so the moment this build reads the
  // owner's twenty-two-year-old career the exam fortnight is gone, the calendar draws a
  // professional's day and the School tile has left the classroom behind (round 23 #6 replaced the
  // terminal "School finished" with a stage that keeps moving). Nothing is stored and nothing can
  // drift.
  //
  // WHAT THE MIGRATION IS FOR IS THE MOMENT. `markSchoolEnd` fires on exactly one week, and for every
  // career already past that week it never fired - so the album's scroll would have a hole where a
  // life changed, and the owner, whose report this whole wave answers, would be the one player who
  // never sees the thing he asked for. This back-fills the milestone row at the week it happened.
  //
  // ⚠ THE MILESTONE ONLY, NOT THE FEED LINE, AND THE ASYMMETRY IS DELIBERATE. `world.events` is a
  // NEWS FEED: `pruneEvents` caps it at 400 rows oldest-first and the screens read its tail. A row
  // dated three seasons ago is either already past that horizon or arrives as an old headline in a
  // current feed. `milestones` is the durable ledger that is never pruned and is exactly where a
  // past moment belongs - the same reasoning v10 used when it rebuilt `bestFinishByTier` from
  // history rather than re-announcing it.
  //
  // ⚠ EXACT, NOT RECONSTRUCTED. The week is `schoolEndWeek(birthMonth)` - the same function the tick
  // calls - so a back-filled row and a captured one are byte-identical, and `milestoneKey` makes the
  // type its identity, so a save that already holds one is left alone.
  //
  // Defensive and idempotent in v30's sense; zero draws on any stream, so the frozen MAIN capture
  // (41550 / e6b0c709) is untouched by construction.
  if (v === 42) {
    const birthMonth = (save.profile as { birthMonth?: unknown } | undefined)?.birthMonth
    const week = save.week
    if (typeof birthMonth === 'number' && Number.isFinite(birthMonth) && typeof week === 'number') {
      const endWeek = schoolEndWeek(birthMonth)
      const rows = Array.isArray(save.milestones) ? (save.milestones as Milestone[]) : []
      if (week >= endWeek && !rows.some((m) => m && m.type === 'school')) {
        rows.push({ type: 'school', week: endWeek })
        save.milestones = rows
      }
    }
    v = 43
  }

  // v44 – THE WEEKLY BILL SPLITS IN TWO, AND AN OLD SAVE'S HISTORY IS LEFT ALONE
  // (docs/specs/split-the-bill-2026-08.md).
  //
  // WHAT CHANGED IS THE PROTOCOL, NOT THE STATE. `WorldEventCategory` gains 'facility' – the court
  // half of the training bill, split off 'coaching' because the owner could not read his own bill
  // («нам нужно отдельной строчкой списывать тренера, а отдельной рент залов и прочего»). A new
  // member of that union is a schema change by the rule in CLAUDE.md §3, so the version moves and
  // this step exists; there is no field to add, rename or default.
  //
  // ⚠ AND IT DELIBERATELY BACK-FILLS NOTHING. Every 'coaching' row a v43 save holds – in `events`
  // and in `financeWeeks[].byCategory` – is the number that was ACTUALLY charged as one line, and
  // there is no honest way to say which cents of it were the court: the split needs the hourly rate
  // and the hours of the week it was drawn in, and `financeWeeks` keeps a total per category and
  // nothing else. A reconstruction would be a guess wearing a ledger's clothes. So history stays as
  // it was billed, the next tick starts splitting, and the Money screen's category list simply gains
  // a row that begins at the load week. `byCategory` is a Partial record, so a missing 'facility'
  // key reads as absent everywhere rather than as zero.
  //
  // Zero draws on any stream; the frozen MAIN capture is untouched by construction.
  if (v === 43) {
    v = 44
  }

  // v45 – THE SEASON MIRROR OPENS ITS LEDGER, AND DELIBERATELY BACK-FILLS NOTHING
  // (docs/specs/season-mirror-2026-08.md).
  //
  // `seasonEntries` counts, at the moment each entry is committed, how many of the season's tournaments
  // were entered into a best-N book that could not have taken their title. The wrap-up prints the pair.
  //
  // ⚠ IT CANNOT BE BACK-FILLED AND IT MUST NOT PRETEND TO BE, which is the whole content of this step.
  // The judgement is about the book she held ON THE WEEK SHE ENTERED – her results over the 52 weeks
  // before it – and `pruneResults` keeps only `world.week - r.week <= 52`, so the book behind an entry
  // made two weeks ago is already partly gone and the book behind one made in week 3 of a season being
  // wrapped in week 49 is gone entirely. That is the same 49-week hole `seasonStartRank` (v17) exists
  // because of, and it is why this is a capture rather than a fold.
  //
  // So the ledger opens AT THE LOAD WEEK and claims nothing about what came before it. The wrap-up's own
  // test is `fromWeek <= yearStart`: a career loaded mid-season shows NO LINE for the season in progress
  // and a real one from the next wrap onward. A zero would have been the wrong silence – "0 could not
  // move her ranking" is the good news, and printing it over a season nobody counted is the defect that
  // reported "no tournaments played" over a 44-19 record.
  //
  // ⚠ AND NOTE WHAT IS NOT CAPTURED, because it is what keeps the card self-consistent: each row stores
  // the two facts about her BOOK (both of which decay) plus the tier's own track (which does not). The
  // comparison against the table the season was played on happens at the WRAP, against the same
  // `rankTrack` the card prints two rows above the line.
  //
  // Idempotent in v30's sense (the field is only written when absent), and zero draws on any stream, so
  // the frozen MAIN capture (41550 / e6b0c709) is untouched by construction.
  if (v === 44) {
    if (!save.seasonEntries && typeof save.week === 'number') {
      save.seasonEntries = emptySeasonEntries(save.week)
    }
    v = 45
  }

  // v46 – THE SEASON HISTORY LEARNS WHICH TABLE IT IS TALKING ABOUT, AND AN OLD ROW KEEPS ITS ONE
  // HONEST FIGURE.
  //
  // The owner, twice, most recently 09.08: «Season by season в stats в разных вкладках всё ещё одно и
  // то же показывает.» He is right, the screen was not at fault, and this step is the reason it could
  // not have been: a `SeasonHistoryEntry` carried ONE `endRank` (the ITF one – the wrap writes
  // `world.kidRank`) and three folds (`points`, `wins`, `losses`, all three tables added together). The
  // three tabs showed one row because the record held one row. v46 banks `byTrack` beside them, and
  // every season wrapped from here on differs per table.
  //
  // ⚠⚠ AND THIS STEP DELIBERATELY BACK-FILLS NOTHING, WHICH IS THE WHOLE OF IT. A career saved before
  // v46 has one number per season per figure and NO WAY TO RECOVER THE OTHER TWO – not "expensively",
  // not "approximately": the evidence is deleted. `pruneResults` keeps `world.week - r.week <= 52`, so
  // the results that made season 1 were gone before season 3 opened; `events` caps at 400 rows;
  // `bestFinishByTier` is a career high-water mark with no year on it; `milestones` keeps the season's
  // rank and that rank is the ITF one again. This is the same 49-week hole `seasonStartRank` (v17) and
  // the season mirror (v45) both exist because of, and the same answer both gave.
  //
  // ⚠ WHAT AN OLD ROW THEREFORE SHOWS, stated here because this is where the decision is made rather
  // than in the component that obeys it:
  //   * INTERNATIONAL – its stored `endRank`. That number always WAS the ITF rank, so printing it under
  //     the international tab is not a reconstruction, it is the field being read where it belongs.
  //   * NATIONAL and PROFESSIONAL – no rank. A blank, never a zero and never the ITF number wearing
  //     another table's heading: «Professional rank #128» over a junior rank is exactly the class of
  //     claim that put «Rank #4» on Home against «#128» in Stats, and «Final national rank #3» over
  //     thirteen domestic events.
  //   * POINTS and W-L on every tab – the fold, marked as the fold. They are three tables added
  //     together and there is no tab they belong to, so the row says so instead of pretending. Deleting
  //     them would have been the other error: a 44-19 season is not nothing, and this table is the only
  //     place it survives.
  // A BLANK MEANS "NOT RECORDED" AND A ZERO MEANS "SHE SCORED NOTHING", and this project has been bitten
  // by that distinction before – which is why `byTrack` is left ABSENT here rather than written as three
  // zeroed rows. Absent is a shape the reader can recognise; three zeros are a lie it cannot.
  //
  // No field is added, renamed or defaulted, so the step is a bump – v44's own shape (`WorldEventCategory
  // +facility`), for v44's own reason. Zero draws on any stream: the frozen MAIN capture (41550 /
  // e6b0c709) is untouched by construction.
  if (v === 45) {
    v = 46
  }

  // v47 – THE WEEK BECOMES THE PLAN, AND A SHIPPED CAREER READS BACK AS ITSELF
  // (docs/specs/training-dials.md §10).
  //
  // `WeekPlan` gains `week: SessionKind[][]` – Monday..Sunday, each day holding the kinds she trains
  // that day. `train`/`rest` are kept as a PROJECTION of it, so every existing reader (`trainFactor`,
  // `coachHoursForPlan`, `knockChance`, `restRecoveryBonus`, `sessionsForPlan`) is untouched.
  //
  // ⚠⚠ THE MIGRATION HAS EXACTLY ONE HONEST ANSWER, AND `general` EXISTS SO THAT IT DOES. Every career
  // ever shipped has been running a single number: `growWeek` grows all five skills at one shared rate
  // off one shared luck draw, which is precisely what a week of `general` sessions means in v47. So the
  // week is rebuilt out of the display conventions the Calendar has been drawing all along –
  //
  //     sessions = sessionsForPlan(save.plan.train)   // 4 / 5 / 6, unchanged
  //     sessionDays(sessions)                         // which indexes are sessions, unchanged
  //     every session day -> ['general'],  every other day -> []
  //
  // – and the loaded career has the same session count, the same rate, the same bill, the same knock
  // chance and the same recovery it had before. `aimWeights` returns the all-ones vector for a week of
  // nothing but general practice, EXACTLY (integer arithmetic – see AIM_UNIT), so the skills it banks
  // on the week it is loaded are byte-identical rather than approximately so. That is §12 criterion 8
  // and tests/plan.test.ts proves it rather than asserting it.
  //
  // ⚠ THE DRAWN GYM DAY MIGRATES TO `general`, NOT `fitness`, AND THAT IS DELIBERATE. The gym day has
  // never been simulated – `growWeek` has never heard of it, and `gymDayIndex` is a display convention
  // that exists so the Calendar's Tuesday does not shuffle when a preset moves – so promoting it to a
  // real Fitness session on load would be the migration changing his game. The visible consequence is
  // small and honest: a loaded career opens with no gym day ticked, and the plan tab's first invitation
  // is to decide whether one of those days is one.
  //
  // ⚠ AND IT DOES NOT CLAMP TO 4..6 SESSIONS. A save poked to `train: 100` draws seven session days
  // today and must keep billing and developing exactly as it does (both readers clamp on their own).
  // The 4..6 band is a rule about new PLAYER input and is enforced in `setPlan`; applying it here would
  // be the migration editing a career rather than reading it.
  //
  // ⚠ WHAT THIS STEP DOES **NOT** MAKE IDENTICAL, stated here because it is the slice's one ruled
  // behavioural change and hiding it in a spec would be the wrong place: a migrated week is never
  // DOUBLED, and since v47 `summerLoadFactor` follows the doubling rather than the calendar (owner,
  // 10.08: «да»). So a loaded career's school-free weeks – the summer holidays, and every week past her
  // last school year – come back at 1.0 instead of the automatic 1.4 until he ticks a second session
  // onto a day. On every other week the load factor is 1 in both versions and the arithmetic is exact.
  // Measured on `school-ends-2026-08.md`'s own harness; see tools/school-bench.ts §4.
  //
  // Idempotent in v30's sense (the field is only written when absent), and zero draws on any stream, so
  // the frozen MAIN capture (41550 / e6b0c709) is untouched by construction.
  if (v === 46) {
    const plan = save.plan as { train?: number; week?: unknown } | undefined
    if (plan && !plan.week && typeof plan.train === 'number') {
      const days = new Set(sessionDays(sessionsForPlan(plan.train)))
      const week: SessionKind[][] = []
      for (let d = 0; d < PLAN_DAYS; d++) week.push(days.has(d) ? ['general'] : [])
      ;(plan as { week?: SessionKind[][] }).week = week
    }
    v = 47
  }

  // ⭐ v48 – THE BIRTHDAY BECOMES A THING THAT HAPPENED (docs/specs/birthday-and-gifts.md §2b).
  //
  // `birthdays: BirthdayRecord[]` – one row per birthday: the week, the age she turned, what she had
  // been asking for, and what was chosen.
  //
  // ⚠⚠ THE DEFAULT IS `[]` AND IT MEANS "NO BIRTHDAYS RECORDED" – NOT "gave nothing every year", and
  // the difference is the whole reason this step is three lines rather than a backfill. A career
  // shipped before this wave HAD birthdays: the feed said «She is sixteen this week» every year, and
  // `birthdayWeek` can name every one of them exactly. It would be easy, and wrong, to walk the
  // calendar and write a row per year with `given: null` – because that row is a STATEMENT, and the
  // statement would be that this parent gave his daughter nothing on every birthday of her life. He
  // was never asked. Absent is not zero (spec ship rule 5; the same distinction v45 and v46 were both
  // built around), and the diary is written to say nothing at all where there is no row.
  //
  // ⚠ AND NOTHING IS INVENTED FOR THE BIRTHDAY THE SAVE IS SITTING ON, either. A career loaded ON its
  // birthday week finds `pendingBirthday` non-null and gets the popup, which is exactly right: that
  // birthday has not been answered, because nobody could answer it before this build existed.
  //
  // Idempotent in v30's sense (the field is only written when absent), and zero draws on any stream –
  // the ask rides a purpose-scoped `seed:birthday:<age>` sub-stream that persists nothing – so the
  // frozen MAIN capture (41550 / e6b0c709) is untouched by construction.
  if (v === 47) {
    const w = save as { birthdays?: unknown }
    if (!Array.isArray(w.birthdays)) w.birthdays = []
    v = 48
  }

  // ⭐ v49 – THE COACH MAY BE SENT TO THE RUNGS THAT PAY HER NOTHING, AND IT IS THE PLAYER WHO SENDS
  // HIM (docs/specs/coach-travel-2026-08.md §5, the ⛔ finding).
  //
  // `coachOnJuniorEvents: boolean` – the nested half of the v24 travel stance. Until now the fare
  // simply REFUSED every rung with no prize money, which was the engine deciding on the family's
  // behalf. The owner overturned that on 15.08 – «делаем тогда» – with his own model of whose
  // decision it is: «По мне игрок сам решает: есть деньги - едет тренер, нет - не едет, или едет, но
  // быстрее банкротится.»
  //
  // ⚠⚠ THE DEFAULT IS `false` AND IT IS A PRESERVATION, NOT A CHOICE MADE FOR ANYBODY. Every career
  // written before this version was played under an engine where the junior fare did not exist, so
  // `false` is exactly what it has been doing since the day it was saved: the same fares on the same
  // rungs, the same ledger, the same match-strength helping (which follows the fare, so it cannot
  // drift from it). A migrated career is byte-identical in behaviour and the new option is simply an
  // unticked box the next time screen T is opened – which is also why nothing here reads the career's
  // wealth, age or results to guess an answer. It was never asked.
  //
  // ⚠ AND IT IS ADDED BESIDE `coachOnEventWeeks` RATHER THAN RETYPING IT. The tidier shape - one
  // scope field with three values - would have rewritten a boolean persisted since v24 and every
  // reader of it, for a decision that is genuinely a second, more expensive choice on top of the
  // first. Absent is not zero here either: it means "he has never been sent", which is what `?? false`
  // reads it as at the one place it is consulted (`coachTravelFareFor`).
  //
  // Idempotent in v30's sense (the field is only written when absent), and zero draws on any stream -
  // it is a stance, not an event - so the frozen MAIN capture (41550 / e6b0c709) is untouched by
  // construction.
  if (v === 48) {
    const w = save as { coachOnJuniorEvents?: unknown }
    if (typeof w.coachOnJuniorEvents !== 'boolean') w.coachOnJuniorEvents = false
    v = 49
  }

  // v50 – THE COLLEGE YEARS GET A LEDGER, AND A CAREER ALREADY INSIDE THE FREEZE KEEPS ITS SPAN
  // (P5, docs/specs/college-as-a-second-act-2026-08.md).
  //
  // `CollegeState` gains `years: CollegeYear[]` and `pendingCallUp`, because the four-year skip is
  // spent one year at a time now and each year is a row nothing else can reconstruct: `pruneResults`
  // deletes a result 52 weeks after it happened and `financeWeeks` keeps a 60-week window, so by the
  // fourth year's card there is no way back to what her rank or her balance was in the first.
  //
  // ⚠ IT BACK-FILLS AN EMPTY LEDGER AND DELIBERATELY INVENTS NO ROWS. A v49 career mid-freeze has
  // lived some of those weeks and there is no honest way to say what they contained – the
  // measurements were never taken, and `pruneResults` has already deleted the evidence. So her ledger
  // opens empty and the next year she spends is her first ROW, not her first year. The alternative
  // (fabricating rows from the span) would have put invented numbers on the one screen this phase
  // exists to make honest.
  //
  // ⚠ AND HER SPAN IS UNTOUCHED, WHICH IS WHAT KEEPS THE MIGRATION SAFE. `untilWeek` still says when
  // the scholarship ends and `inCollege` still reads it, so every one of the freeze's guards answers
  // exactly as it did. What she loses is the record of the years already behind her; what she keeps
  // is the career.
  //
  // Idempotent in v30's sense (each field is written only when absent or the wrong shape), and zero
  // draws on any stream, so the frozen MAIN capture (41550 / e6b0c709) is untouched by construction.
  if (v === 49) {
    const w = save as { college?: { years?: unknown; pendingCallUp?: unknown } | null }
    if (w.college !== null && typeof w.college === 'object' && w.college !== undefined) {
      if (!Array.isArray(w.college.years)) w.college.years = []
      if (w.college.pendingCallUp === undefined) w.college.pendingCallUp = null
    }
    v = 50
  }

  // v51 – THE COLLEGE ANSWER GETS A PRICE, AND A CAREER ALREADY STANDING AT THE FORK IS NOT QUOTED
  // ONE AFTER THE FACT (docs/specs/what-the-college-place-costs-2026-08.md).
  //
  // `ForkState` gains `offer: CollegeOffer | null` – a place, an athletics share, a need-based share
  // and the family's bill, measured the week the fork is raised. Before v51 the third answer was
  // offered unconditionally AND FREE in 100% of careers: `docs/research/college-and-the-junior-exit.md`
  // §1d prices a real year at $30,990 in-state and the NCAA's own page says *"Most scholarships are
  // partial"*, so neither half of "free, always" was a model of the thing.
  //
  // ⚠⚠ IT BACK-FILLS `null` AND DELIBERATELY INVENTS NO OFFER, which is v50's discipline applied to
  // the next field along. The offer is in principle re-derivable – it reads `bestFinishByTier`, a
  // high-water mark, and a `seed:collegeoffer:<week>` sub-stream – but a migration that re-derived it
  // would have to import the engine's own constants and would then quote a v50 career a bill it never
  // agreed to, halfway through a decision it had already been shown. `null` reads as "never
  // measured", NOT as "refused": the card still draws three answers, `answerFork` still refuses
  // nothing, and `resolveCollegeBill` charges a null offer nothing at all. She keeps the career and
  // the free ride she was promised; only careers that reach the fork from here get a price.
  //
  // ⚠ AND THE REFUSAL HAS ITS OWN SHAPE INSIDE THE OFFER, so `null` never has to carry two meanings:
  // `offer.programme === null` is "no programme saw her", and even that enrols her as a walk-on.
  //
  // Idempotent in v30's sense (the field is written only when absent), and zero draws on any stream –
  // it writes a literal – so the frozen MAIN capture (41550 / e6b0c709) is untouched by construction.
  if (v === 50) {
    const w = save as { fork?: { offer?: unknown } | null }
    if (w.fork !== null && typeof w.fork === 'object' && w.fork !== undefined) {
      if (w.fork.offer === undefined) w.fork.offer = null
    }
    v = 51
  }

  // v52 – A COLLEGE TIER STOPS BEING A FUNDING SHARE AND BECOMES A PLACE WITH A PRICE, AND A CAREER
  // ALREADY PAYING FOR ONE KEEPS PAYING EXACTLY WHAT IT AGREED TO
  // (docs/specs/the-college-choice-2026-08.md).
  //
  // v51 froze `ForkState.offer` as ONE quote – `{ programme: 'strong'|'solid'|'small'|null,
  // athleticShare, needShare, costPerYearCents, familyPerYearCents }` – where `programme` was a
  // FUNDING BAND her junior record had bought and the price was the same at every band. The owner's
  // scheme of 17.08 is the other way round: three PLACES with three sourced prices, and the PLAYER
  // picks one. So the offer is now a list of quotes plus the one she chose.
  //
  // ⚠⚠ IT REBUILDS ONE QUOTE, NOT THREE, AND THAT IS THE `null`-INVENTS-NOTHING DISCIPLINE AGAIN.
  // A v51 career was quoted exactly one price and may be four weeks into paying it. The two places it
  // was never shown are not facts about it, and writing them would mean re-deriving an award against
  // tiers that did not exist when the career agreed to its bill – the same silent re-pricing the v51
  // block refused. So the migration carries across what was actually measured:
  //
  //   * the TIER is read off the PRICE, which is the one field that identifies a place: $30,990 is
  //     the public in-state sticker ('state') and $50,920 the out-of-state one ('national'). Those
  //     were the only two v51 could produce. Anything else falls back to 'state' rather than throwing –
  //     a save that will not load is worse than a save that loads with the cheap label.
  //   * `chosen` is that tier IF she took the college answer, and `null` otherwise, so a career still
  //     standing at the fork is still standing at it and `resolveCollegeBill` charges it nothing.
  //   * `open: true`, because it was quoted to her – residence had already been applied upstream.
  //   * `canPayPerYearCents: null` = NEVER MEASURED. v51 never asked whether the family could afford
  //     the place, and a migration that answered would be inventing. The card prints nothing for it.
  //
  // ⚠ THE BILL IS BYTE-IDENTICAL ACROSS THE MOVE. `familyPerYearCents` is copied, `chosenQuoteOf`
  // returns this quote, and the weekly debit is the same arithmetic on the same number.
  //
  // Idempotent in v30's sense (it converts only the frozen shape, recognised by `programme` being
  // present), and zero draws on any stream – it writes literals – so the frozen MAIN capture
  // (41550 / e6b0c709) is untouched by construction.
  if (v === 51) {
    const w = save as { fork?: { answer?: unknown; offer?: Record<string, unknown> | null } | null }
    const offer = w.fork && typeof w.fork === 'object' ? w.fork.offer : null
    if (offer && typeof offer === 'object' && 'programme' in offer) {
      const cost = typeof offer.costPerYearCents === 'number' ? offer.costPerYearCents : 30_990_00
      const tier = cost === 50_920_00 ? 'national' : 'state'
      w.fork!.offer = {
        quotes: [
          {
            tier,
            costPerYearCents: cost,
            athleticShare: typeof offer.athleticShare === 'number' ? offer.athleticShare : 0,
            needShare: typeof offer.needShare === 'number' ? offer.needShare : 0,
            familyPerYearCents: typeof offer.familyPerYearCents === 'number' ? offer.familyPerYearCents : cost,
            open: true,
          },
        ],
        chosen: w.fork!.answer === 'college' ? tier : null,
        canPayPerYearCents: null,
      }
    }
    v = 52
  }

  // v52 -> v53: THE FIELD'S SEASON LEDGER. `fieldSeasonPoints` is what each professional has earned
  // since January, so the professional table stops being a pure function of (seed, season).
  //
  // ⚠ THE BACK-FILL IS EMPTY, AND THAT IS A PRESERVATION RATHER THAN A DEFAULT CHOSEN FOR ANYBODY.
  // Every career saved before v53 was played under an engine that discarded the field's results, so
  // an empty tally is exactly what those seasons contained - the same table, the same ranks, the same
  // acceptance cuts as the week it was saved. Inventing a tally would rewrite her standing retroactively
  // against results this save never had.
  //
  // ⚠ AND IT FILLS ITSELF FROM THE NEXT TOURNAMENT WEEK ON, so an old save is a season behind for at
  // most the rest of its current season and is level from the next wrap.
  if (v === 52) {
    if (save.fieldSeasonPoints === undefined) save.fieldSeasonPoints = {}
    v = 53
  }

  // v53 -> v54: HER OWN BANK ACCOUNT (round-23 #18). `kidFundsCents` is the balance the prize split
  // in `finalizeTournament` pays into from her eighteenth birthday – see `ECONOMY.kidShare`.
  //
  // ⚠ THE BACK-FILL IS ZERO, AND ZERO IS THE TRUE VALUE RATHER THAN A PLACEHOLDER. This is v30's
  // case and not v29's: no build before this one ever transferred a cent to her, so there is no
  // history being declined – there is no history. A migrated career keeps every dollar it ever
  // banked (nothing is clawed back out of `fundsCents`) and starts splitting from its next cheque.
  //
  // ⚠ AND IT COULD NOT BE RECONSTRUCTED EVEN IF IT SHOULD BE. `financeWeeks` prunes at sixty weeks
  // and `results` at fifty-two, so a twenty-six-year-old's save holds no trace of the cheques she
  // was paid at nineteen. `careerTotals.prizeCents` survives, but it is a career total with no ages
  // attached, and the ramp is a function of her age at each cheque – applying today's percentage to
  // it would invent a number, which is the one thing a balance must never be.
  //
  // Defensive (an absent or non-numeric value is written whole) for the append-only reason v30
  // states, which also makes it idempotent. It writes a literal: zero draws on any stream, so the
  // frozen MAIN capture (41550 / e6b0c709) is untouched by construction.
  if (v === 53) {
    if (typeof save.kidFundsCents !== 'number' || !Number.isFinite(save.kidFundsCents)) save.kidFundsCents = 0
    v = 54
  }

  // ⭐⭐⭐ v54 -> v55: THE STRANDED REVEAL IS CLEARED (round 24, the freeze's hygiene). A REPAIR, and
  // the only one in this file that is not a shape change – nothing is added, nothing is renamed.
  //
  // ⚠⚠ WHY A CAREER CAN NEED IT, AND WHY IT CANNOT FIX ITSELF. Before this wave, an entry that was
  // still outstanding when the college fork was answered was PLAYED inside the freeze: `tickWeek`
  // stashed a `pendingTournament` that the epilogue screen had no surface to answer, and from that
  // week the tick skipped its whole housekeeping step – no `ensureSeason`, no `pruneResults`, no
  // rank – for as long as the freeze lasted. The owner's own save came out of four years with **0
  // calendar events, 1 result row and a 200-row junior table tied at #1 on zero points**.
  //
  // The state SEALS ITSELF, which is the fact that makes this migration necessary rather than
  // convenient: `pendingView` returns undefined when `eventById` cannot find the reveal's event, and
  // the same freeze emptied `world.season`. So `snapshot.pending` is null, `TournamentFlow` never
  // mounts, the sticky bar's resume button never renders, and `advanceWeeks` returns 'tournament'
  // having ticked nothing – with no toast, because 'tournament' is deliberately absent from
  // `STOP_REASON_TEXT` (the overlay owns that message, and the overlay is not there). Pressing Play
  // does nothing and says nothing, for ever. There is no tap in the app that reaches it.
  //
  // ⚠ THE PREDICATE IS THE MECHANISM, NOT THE SYMPTOM. "The reveal's event is not on the calendar"
  // is exactly `pendingView`'s own refusal, i.e. exactly "no surface can draw this". A college-shaped
  // test (`college.doneWeek !== null`) would be both too wide – it would discard a perfectly
  // playable reveal whose event IS still scheduled – and too narrow, since any future route to the
  // same seal would go unrepaired. Nothing else can produce it: `advanceWeeks` refuses to move time
  // while a reveal is open and the worker's dev `tick` refuses at entry, so the event cannot age out
  // from under a live reveal by any other path.
  //
  // ⚠ NOTHING IS LOST EITHER WAY. A FINISHED reveal has already been awarded – `finalizeTournament`
  // banks the points and runs the deferred housekeeping when the last round is revealed, and
  // `closeTournament` is a bare `pendingTournament = null` – so this is the Continue button she never
  // got to press. An UNFINISHED one had awarded nothing yet, so there is no ledger row to orphan.
  //
  // ⚠ AND IT WRITES NO NEWS. A migration that invented a feed row would be putting words in a
  // career's mouth about weeks it did not live. The repair is silent by design and the world heals
  // itself: two ticks rebuild the calendar (`housekeep` -> `ensureSeason`) and one season restores
  // the table – measured on the owner's save, rank 27 by +6 weeks and the junior table back to 71
  // scored rows, in an arm with no player action in it at all.
  //
  // Idempotent (a save already at v55 never reaches this branch, and a second run would find
  // `pendingTournament` null anyway) and it writes a literal: ZERO draws on any stream, so the frozen
  // MAIN capture (41550 / e6b0c709) is untouched by construction.
  if (v === 54) {
    const pending = save.pendingTournament as { eventId?: unknown } | null | undefined
    if (pending && typeof pending === 'object') {
      const season = Array.isArray(save.season) ? (save.season as Array<{ id?: unknown }>) : []
      if (!season.some((e) => e && e.id === pending.eventId)) save.pendingTournament = null
    }
    v = 55
  }

  // ⭐⭐⭐ v55 -> v56: THE COLLEGE YEAR GETS ITS OWN TOURNAMENT (round 24, the owner's «как минимум 1
  // турнир в год колледжа»). Two new fields, both nullable, both on the college state only:
  // `college.pendingLeague` (the championship of the year in progress) and `year.league` on every
  // banked year.
  //
  // ⚠⚠ NULL IS THE TRUE VALUE HERE AND NOT A PLACEHOLDER – v30's case, exactly. A career already
  // three years into a freeze lived those years before this fixture existed, so it played no
  // championship in them, and there is nothing to reconstruct: a run is three seeded matches against
  // a drawn field, and inventing one would write a scoreline into a week that did not have one. The
  // years it has left get real championships from the next `COLLEGE_LEAGUE.seasonWeek` the freeze
  // ticks through, which is at most 52 weeks away and usually much less.
  //
  // ⚠ WHAT IT COSTS SUCH A CAREER, STATED RATHER THAN GLOSSED: at most ONE call-up. The letter is
  // now read off `lastLeagueRun`, and a migrated career has no championship on record until its next
  // week 12 – so if its next week 14 arrives first (which it does for careers whose remaining year
  // is positioned that way), that one year gets no letter. Every later year has a championship
  // behind it and is unaffected. Nothing else in the save changes meaning: `callUp`, the banked
  // ranks, skills and money are all untouched, and a career that has already LEFT college
  // (`doneWeek !== null`) is unaffected in every respect – nothing reads these fields after that.
  //
  // ⚠ AND IT IS SHAPED LIKE v53's: defensive (a missing or wrongly-typed value is written whole),
  // therefore idempotent, and it walks `years` because that array is the only other place the field
  // belongs. A save with no `college` at all – every career that never reached the fork, which is
  // most of them – falls straight through and is byte-identical.
  //
  // Writes literals only: ZERO draws on any stream, so the frozen MAIN capture (41550 / e6b0c709) is
  // untouched by construction.
  if (v === 55) {
    const college = save.college as { pendingLeague?: unknown; years?: unknown } | null | undefined
    if (college && typeof college === 'object') {
      if (college.pendingLeague === undefined) college.pendingLeague = null
      if (Array.isArray(college.years)) {
        for (const year of college.years as Array<{ league?: unknown }>) {
          if (year && typeof year === 'object' && year.league === undefined) year.league = null
        }
      }
    }
    v = 56
  }

  // ⭐⭐⭐ v56 -> v57: HER COLLEGE BIRTHDAYS HAPPEN (round 24, the owner's «да, день рождения делай»).
  // One new field, nullable, on the college state only: `college.pendingYearStart` – the opening
  // measurements of a college year paused mid-flight, because `resumeFromCollege` now BREAKS on her
  // birthday week so the gift dialog can be answered on the live Home shell, and the press that
  // finishes the year has to bank it against numbers that are history by then.
  //
  // ⚠⚠ NULL IS THE TRUE VALUE FOR EVERY v56 SAVE, BY CONSTRUCTION AND NOT BY DEFAULT. A college year
  // was spent in ONE worker command until this version, so no v56 save can rest mid-year: every save
  // inside the freeze is standing at an academic year boundary, where no year is in progress. There
  // is nothing to reconstruct and nothing this null declines.
  //
  // ⚠ WHAT AN OLD SAVE MIGRATED MID-COLLEGE GETS, STATED RATHER THAN GLOSSED. Its LIVED college
  // birthdays stay exactly as they were – ABSENT from `world.birthdays`, no rows invented, no
  // dialogs raised for weeks that already ticked (`pendingBirthday` only ever asks about the CURRENT
  // week), and nothing is billed because a gift has never cost a cent anywhere (spec §0, the owner:
  // «про цену момент, давай не будем это учитывать в нашем кошельке вообще»). The one dialog such a
  // save can meet on load is its own RESTING week's, if that boundary happens to be her birthday
  // week – the same popup the v48 migration's note calls "exactly right" for a tour save resting on
  // one, and the same one a new career meets on that week. Every college birthday still AHEAD of it
  // pauses the year and is asked properly.
  //
  // Idempotent (`undefined` is the only state it rewrites) and it writes a literal: ZERO draws on
  // any stream, so the frozen MAIN capture (41550 / e6b0c709) is untouched by construction.
  if (v === 56) {
    const college = save.college as { pendingYearStart?: unknown } | null | undefined
    if (college && typeof college === 'object' && college.pendingYearStart === undefined) {
      college.pendingYearStart = null
    }
    v = 57
  }

  // ⭐⭐⭐ v57 -> v58: THE FORK MOVES OFF HER BIRTHDAY (round 24 #5, the owner's «пункт 5 запускай
  // как обсудили»). One new field, nullable, on the fork only: `fork.departsWeek` – the week the
  // college answer's reserved place is taken up. The ask now fires at `schoolEndWeek` (age
  // 18.0–18.9), the college answer RESERVES rather than enrols, and `resolveCollegeDeparture`
  // executes the move on the next academic year's own September.
  //
  // ⚠⚠ NULL IS THE TRUE VALUE FOR EVERY v57 SAVE, BY CONSTRUCTION AND NOT BY DEFAULT. Under the
  // birthday-era clock the college answer enrolled in the same command, so no v57 save can hold an
  // answered-but-not-departed fork: a college fork is either OPEN (no departure booked – and if the
  // save's week is already past its new-clock ask week, the fork simply stands where it was raised;
  // answering it on new code books a real departure at the next September) or already ENROLLED
  // (`world.college` non-null – nothing reads `departsWeek` behind an enrolment, and the career
  // continues exactly as it did: same latch, same `resumeFromCollege`, byte-for-byte weeks).
  // 'continue' and 'stop' forks never consult it. There is nothing to reconstruct and nothing this
  // null declines.
  //
  // Idempotent (`undefined` is the only state it rewrites) and it writes a literal: ZERO draws on
  // any stream, so the frozen MAIN capture (41550 / e6b0c709) is untouched by construction.
  if (v === 57) {
    const fork = save.fork as { departsWeek?: unknown } | null | undefined
    if (fork && typeof fork === 'object' && fork.departsWeek === undefined) {
      fork.departsWeek = null
    }
    v = 58
  }

  // ⭐⭐⭐ v58 -> v59: THE MASSEUR – the first seat of the travelling team (owner round 23 item 9,
  // ruling Б; step 1 of docs/plans/the-travelling-team-2026-08.md). One new field on the world:
  // `masseurHired`, the pro-career-gated staff hire whose salary and body effect live in
  // world/masseur.ts.
  //
  // ⚠⚠ FALSE IS THE TRUE VALUE FOR EVERY v58 SAVE, BY CONSTRUCTION AND NOT BY DEFAULT. The seat did
  // not exist before this version, so no earlier career can have hired him – there is nothing to
  // reconstruct and nothing this false declines. The hire itself stays a decision the player takes
  // on screen T, never a migration's gift.
  //
  // ⚠ `injuryHistory` ROWS MAY NOW CARRY `weeksSaved` (and `weeksOut` records the weeks she was
  // ACTUALLY out, shorter than the dealt layoff when his hands bought some back). NOTHING IS
  // BACK-FILLED HERE: the key is written only from the week a hired masseur first saves one, no
  // old save can hold it, and absent reads as 0 at every consumer – the same discipline as v44's
  // 'facility' rows.
  //
  // Idempotent (a non-boolean is the only state it rewrites) and it writes a literal: ZERO draws on
  // any stream, so the frozen MAIN capture (41550 / e6b0c709) is untouched by construction.
  //
  // ⚠ EXTENDED IN PLACE BY STEP 2, ON THE SAME UNMERGED BRANCH (22.08). v59 shipped to no player,
  // so append-only does not bind it yet and the dial rides in the same block rather than burning a
  // version number on a build nobody holds:
  //   * `masseurSessionsPerWeek = 4` – the owner's sessions dial (round 24), opened on the MIDDLE
  //     rung (every other day – the professional default the pricing is anchored to; the literal
  //     matches `ECONOMY.masseur.defaultSessions` by the house rule of writing literals here);
  //   * `masseurTravels = false` – the travel stance, the coach's own default: the switch is what
  //     buys the seat, and a migration never buys anything.
  // A save's `pendingTournament` MAY carry `masseurThere` from a step-2 build; absent means he
  // stayed home, so nothing is back-filled there either.
  //   * ...and the world MAY carry `masseurReturnDue` (22.08, the owner's return-week session:
  //     «довесить послетурнирное восстановление 1 сеанс массажа по возвращении») – transient,
  //     written by `finalizeTournament` when a hired masseur was not flown, spent by
  //     `resolveMasseurReturn` on the next non-played week and DELETED. Absent means nothing is
  //     owed, which is the true value for every earlier save: same discipline, nothing back-filled.
  if (v === 58) {
    if (typeof save.masseurHired !== 'boolean') save.masseurHired = false
    if (typeof save.masseurSessionsPerWeek !== 'number') save.masseurSessionsPerWeek = 4
    if (typeof save.masseurTravels !== 'boolean') save.masseurTravels = false
    v = 59
  }

  // ⭐⭐⭐ v59 -> v60: THE COLLEGE LEAGUE IS WALKED, NOT REPORTED (round 26 #6). The owner, having
  // asked once before: «За первый год в колледже турнир был, но опять сообщили только постфактум, в
  // чем проблема использовать наш флоу турниров полностью и дать возможность игроку их смотреть и
  // сопереживать? Я уже просил это сделать». One new field on the college state:
  // `leagueReveal` – where the player is in the championship's reveal (`CollegeLeagueReveal`).
  //
  // ⚠⚠ NULL IS THE TRUE VALUE FOR EVERY v59 SAVE AND NOTHING IS BACK-FILLED, WHICH IS A RULING
  // RATHER THAN A DEFAULT. His own save banks four years whose championships were played, reported
  // and are still openable from their feed rows; opening a reveal over one of them would be the game
  // asking him to watch a match it already told him the result of, months later, with the year's
  // stop standing in front of the career until he did. A championship already lived is history. The
  // NEXT one his career reaches gets the flow, because `resolveCollegeLeague` opens the reveal when
  // it plays the fixture and no migration is involved in that.
  //
  // ⚠ AND A CAREER WITH NO COLLEGE FALLS STRAIGHT THROUGH – the same shape the v55 and v57 college
  // migrations keep. Idempotent (`undefined` is the only state it rewrites) and it writes a literal:
  // ZERO draws on any stream, so the frozen MAIN capture (41550 / e6b0c709) is untouched by
  // construction.
  if (v === 59) {
    const college = save.college as { leagueReveal?: unknown } | null | undefined
    if (college && typeof college === 'object' && college.leagueReveal === undefined) {
      college.leagueReveal = null
    }
    v = 60
  }

  // ⭐⭐⭐ v60 -> v61: THE HOME UNIVERSITY EXISTS EVERYWHERE (round 26 #2, second pass). The owner,
  // having asked the same question twice: «по-моему в каждой стране есть домашний универ». One field
  // is REMOVED – `CollegeQuote.open`, the boolean that said whether a place was hers to pick – and
  // this is the first deletion in the ladder rather than an addition.
  //
  // ⚠⚠ IT IS NOT A TIDY-UP AND THE CAREER SITTING ON THE FORK IS WHY. `open` was false on exactly one
  // rule (the in-state price IS US residence) and that rule shut the cheapest rung in 23 of the 24
  // playable countries. A v60 save with an UNANSWERED fork therefore carries `state: {open: false}` –
  // and `answerFork` filtered on it. Under new code the card draws that row pressable, so the player
  // would press «The university at home» and the engine would find no open `state` quote and fall
  // through to the next place: enrolled twenty thousand dollars a year away, silently, on the exact
  // screen the round exists to fix. Deleting the key here and the filter in `answerFork` is ONE fix.
  //
  // ⚠ AN ANSWERED FORK IS UNAFFECTED EITHER WAY. `offer.chosen` is set and the bill reads the chosen
  // quote; nothing behind the answer ever consulted `open`. The delete still runs over those quotes,
  // because a field removed from the type must not survive in the payload as a value nothing means.
  //
  // ⚠ AND NOTHING IS RE-PRICED. `costPerYearCents`, `athleticShare`, `needShare` and
  // `familyPerYearCents` are untouched on every quote – `ForkState.offer`'s own doctrine («a later
  // re-tune cannot silently re-price a career halfway through a bill it had already accepted»). What
  // a migrated career gains is a row it can press, at the price the fork already quoted it.
  //
  // Idempotent (`delete` on an absent key is a no-op) and it writes no value at all: ZERO draws on
  // any stream, so the frozen MAIN capture (41550 / e6b0c709) is untouched by construction.
  if (v === 60) {
    const fork = save.fork as { offer?: { quotes?: unknown } | null } | null | undefined
    const quotes = fork && typeof fork === 'object' ? fork.offer?.quotes : undefined
    if (Array.isArray(quotes)) {
      for (const q of quotes) {
        if (q && typeof q === 'object') delete (q as Record<string, unknown>).open
      }
    }
    v = 61
  }

  // ⭐⭐⭐ v61 -> v62: THE BEST HER BODY HAS EVER BEEN (the long goodbye, step 1 –
  // docs/specs/the-long-goodbye-2026-08.md §3b). `peakPhysical` is a running maximum of
  // `physicalMean(skills)` that the growth phase keeps from here on. This block has to answer one
  // question for a career that already exists: what was her peak, given that nothing in the save
  // remembers it?
  //
  // ⚠⚠ THE SEEDING CHOICE, AND THE OBVIOUS ONE IS WRONG. Back-filling `physicalMean(save.skills)` –
  // "her peak is whatever she has today" – is the identity element for a young career and a LIE for
  // an old one: a 38-year-old who has spent nine seasons losing 4-6% a year would load reading
  // 100% of her peak, i.e. as though the decline had not happened. Step 2 puts the last retirement
  // offer on a share of this number, so that lie has a consequence with a size: she would be handed
  // her whole decline back, and a career the age curve says is finished would go on being offered
  // «one more year» for another decade. A migration may not give a career something play never did.
  //
  // ⭐ SO IT IS RECONSTRUCTED, and the engine's own arithmetic run backwards is exact rather than a
  // guess. Three facts make it so, and all three are `growWeek`'s:
  //   1. past `declineStart` the gain term is ZERO – `ageFactor` returns 0 from that age – so a
  //      physical attribute's only movement is its loss;
  //   2. that loss is PROPORTIONAL (`decline * skills[k]`), so each week multiplies every physical
  //      attribute, and therefore their mean, by exactly `(1 - declineFactor(age that week))`;
  //   3. before `declineStart` the loss is zero and the gain is non-negative (`weekLuck` is
  //      [0.55, 1.45], never negative), so her physical mean is NON-DECREASING up to that age – the
  //      career maximum is the value she carried into the decline, and no earlier week can beat it.
  // Multiply the weekly factors back out of today's mean and you have that value. The walk below is
  // the same one the tick took: `growWeek` is handed `kidAgeExact(world.week, ...)` AFTER the week
  // is incremented, so week `w` declines at the age she was in week `w`.
  //
  // ⚠ WHAT A MIGRATED CAREER THEREFORE READS: exactly the share of peak its age implies – measured
  // off the shipped curve on three careers with deliberately different ceilings, 89.2% at 33, 68.9%
  // at 38 and 55.7% at 41, identical on all three to three decimals (tests/peak-physical.test.ts) –
  // which is the same share a career played from scratch under this build shows at those ages. That
  // is the consequence, stated: the seeding is chosen so that step 2's threshold fires at the SAME
  // age on a migrated career as on a fresh one, and an old save is neither granted extra years nor
  // retired on load.
  // ⚠⚠ AND THOSE ARE NOT THE SPEC'S NUMBERS. `docs/specs/the-long-goodbye-2026-08.md` §1's "share of
  // peak PHYSICAL left" column reads 87 / 66 / 53 at the same three ages – 2.3 to 3.2 points LOW
  // against the function it says it was measured off. The numbers above are this file's, taken from
  // `declineFactor` itself; §3a's dial table (70% -> 38, 55% -> 41) is the half of the spec that DOES
  // reproduce, so the owner's 55% ruling is unaffected. Flagged rather than silently worked around.
  //
  // ⚠ AND IT IS A REPRODUCTION, NOT AN ESTIMATE OF A HISTORY IT CANNOT SEE. It reconstructs the
  // peak she carried into her decline, whatever that was – a career wrecked by injuries before 29
  // arrives at 29 lower, and the ratio is blind to the level, so it comes back lower too. Two
  // bounds are worth naming rather than hiding: `growWeek` clamps every attribute at
  // `ECONOMY.development.floor` (20), so an attribute driven onto the floor – reachable only in the
  // deep forties, where the curve has taken two thirds of her – makes this read slightly HIGH; and
  // a career whose `ending` has already latched stopped ticking, so its stored peak is the peak it
  // had when it stopped, which is the right answer for a career that is over.
  //
  // Defensive (a non-numeric value is rewritten whole – v30's rule) and therefore idempotent. It
  // writes arithmetic over state the save already holds: ZERO draws on any stream, so the frozen
  // MAIN capture (41550 / e6b0c709) is untouched by construction.
  if (v === 61) {
    const skills = save.skills as KidSkills | undefined
    const profile = save.profile as PlayerProfile | undefined
    if (skills && profile && typeof save.peakPhysical !== 'number') {
      // What is LEFT of her body, as a share of the peak she carried into the decline: the product
      // of the weekly factors the age curve has already charged her. 1 for every career younger
      // than `declineStart`, which is why those seed at exactly today's mean with no special case.
      let shareLeft = 1
      for (let w = 1; w <= Number(save.week ?? 0); w++) {
        const decline = declineFactor(kidAgeExact(w, profile.birthMonth, profile.birthDay))
        if (decline > 0) shareLeft *= 1 - decline
      }
      save.peakPhysical = physicalMean(skills) / shareLeft
    }
    v = 62
  }

  // ⭐⭐ v62 -> v63: WHAT THE FAMILY OWNS (the shop, slice 1 –
  // docs/specs/the-shop-2026-08.md §5). One array, and it back-fills EMPTY.
  //
  // ⚠ THERE IS NOTHING TO RECONSTRUCT, AND UNLIKE v62 ABOVE THAT IS THE END OF THE QUESTION rather
  // than the start of it. A career that reached this build could not have bought anything: there was
  // no shelf, no command, no ledger row and no category – so no earlier evidence exists to mine, and
  // an invented row would hand a family a car nobody chose to buy. This is v26's `knock` case («both
  // back-fill EMPTY, and unlike v18's milestones there is nothing to reconstruct»), not v62's.
  //
  // ⚠ AND THE CATALOGUE IS DELIBERATELY NOT PART OF THIS. `ECONOMY.shop.catalogue` is a CONSTANT
  // (spec §5), so the shelf a migrated career sees is the shelf every career sees, and slices 2-7 can
  // add a rung – or the whole elite ladder of §3f – without a second migration for the shop's
  // contents. Only ownership persists.
  //
  // ⚠ A MIGRATED CAREER PLAYS IDENTICALLY, which is acceptance §2e-4 and is the honest claim here
  // rather than a hope: an empty `assets` makes `revalueAssets` a no-op loop, no ledger row is
  // written, no category appears in `financeWeeks`, and the shelf itself is invisible until
  // `activeLadderOf` says professional. Idempotent (a non-array value is rewritten whole – v30's
  // rule) and it writes no derived value at all: ZERO draws on any stream, so the frozen MAIN
  // capture (41550 / e6b0c709) is untouched by construction.
  if (v === 62) {
    if (!Array.isArray(save.assets)) save.assets = []
    v = 63
  }

  // ⭐⭐⭐ v63 -> v64: `CollegeState.callUpReveal` – THE NATIONS CUP TIE'S REVEAL (round 27 #6, the
  // owner: «И опять на те же грабли … матчи только постфактум … проводить этот турнир по обычному
  // флоу турнира»). One optional field on the college object, and it back-fills NULL.
  //
  // ⚠ NULL IS NOT A PLACEHOLDER HERE – IT IS THE TRUE VALUE, and for a sharper reason than v31's
  // empty shelves. A reveal is a QUESTION STANDING IN FRONT OF THE PLAYER, and no save written before
  // this version can be holding one: the tie resolved inside the tick, reported itself in a toast and
  // left nothing to answer. So there is no state to reconstruct and nothing to date. This is v26's
  // knock case exactly («both back-fill EMPTY, and unlike v18's milestones there is nothing to
  // reconstruct»), which v60 already applied to the championship's own reveal one field along.
  //
  // ⚠ AND A WEEK ALREADY LIVED IS NOT RE-OFFERED, which is v60's ruling repeated because it is the
  // tempting mistake here: `pendingCallUp` on a migrated save may well name a tie played four weeks
  // ago whose rubbers are STILL in the feed (`keep: true`), so a back-fill of `{week, revealed: 0}`
  // would compile, would find its matches, and would pause a career in front of a tournament it
  // finished before the update. The letters behave the same way: `settleCallUpLetter` is guarded on
  // the week BEFORE a tie, so a migrated career gets its first invitation for its next call-up and
  // none for the ones behind it – a letter stamped at today's week about a week that has already
  // happened is a fabrication that reads exactly like a record (`settleAcademyLetters`' own rule).
  //
  // ⚠ A MIGRATED CAREER PLAYS IDENTICALLY THIS WEEK: `callUpRevealOpen` is false, so
  // `resumeFromCollege` pauses on nothing new, `pendingView` builds nothing new, and no screen
  // changes. Idempotent (a non-null value is left alone – v30's rule), zero draws on any stream, so
  // the frozen MAIN capture (41550 / e6b0c709) is untouched by construction.
  if (v === 63) {
    const w = save as { college?: { callUpReveal?: unknown } | null }
    if (w.college && typeof w.college === 'object' && w.college.callUpReveal === undefined) {
      w.college.callUpReveal = null
    }
    v = 64
  }

  // ⭐⭐ v64 -> v65: WHO WON EACH AI TOURNAMENT. `fieldSeasonTitles` is the season's titles by rung
  // and then by champion id – the record `runAiTournament` computed and dropped on every canonical
  // bracket the game has ever resolved. One object, and it back-fills EMPTY.
  //
  // ⚠ THE BACK-FILL IS A PRESERVATION AND NOT A DEFAULT, WHICH IS v53's CASE EXACTLY (its own twin,
  // `fieldSeasonPoints`, one field over). Every career saved before this build was played on an
  // engine that discarded the champion the instant it was computed, so an empty tally is precisely
  // what those seasons contained. It cannot be reconstructed either, and that is the end of the
  // question rather than the start of it: the bracket that produced each champion was resolved on
  // `seed:aitour:<event.id>` against a field derived from `deriveWeekField`'s inputs AS THEY STOOD
  // THAT WEEK – results since pruned at 52 weeks, a cohort since drifted, a points tally already
  // added to – so a replay today deals a different draw and would invent a champion this save never
  // had. An invented champion is worse than an absent one.
  //
  // ⚠ AND IT FILLS ITSELF FROM THE NEXT TOURNAMENT WEEK ON, so a migrated career is short of a
  // census for at most the rest of its current season and is level from the next wrap – the same
  // shape v53 has, on the same clear line in `maybeFireSeasonWrapUp`.
  //
  // Defensive (a non-object value is written whole – v30's rule) and therefore idempotent. It writes
  // a literal: ZERO draws on any stream, so the frozen MAIN capture (41550 / e6b0c709) is untouched
  // by construction.
  //
  // ⚠⚠ AND IT WAS BUILT AS `v === 63` ON ITS OWN BRANCH – THE COLLISION THIS PLACEMENT RESOLVES. The
  // wave branched off round 28's ledger while that branch still read 63, so 63 -> 64 was the only
  // step it could see; `main` had meanwhile taken 64 for the call-up reveal directly above. Two
  // different v64 migrations existed, both correct against their own chain, and a save written by
  // either was unreadable by the other. ⚠ THE CHAIN IS APPEND-ONLY AND THAT IS WHY THIS SITS AFTER
  // THE REVEAL RATHER THAN BESIDE IT: the two are independent – one writes a world key, the other a
  // field on `save.college` – so the ORDER is free but the POSITION is not. A v63 save must reach 65
  // by running both, in the order the versions shipped, and `tests/migrations.test.ts` drives that
  // 63 -> 64 -> 65 walk end to end rather than checking each step alone.
  if (v === 64) {
    if (typeof save.fieldSeasonTitles !== 'object' || save.fieldSeasonTitles === null) save.fieldSeasonTitles = {}
    v = 65
  }

  // ⭐⭐ v65 -> v66: THE 'business' LEDGER CATEGORY (round 29 part four P7 – the merch brand's and
  // the academy's weekly income lines). A UNION WIDENED: the category half of this step moves no
  // field and writes nothing – it exists because a new `WorldEventCategory` member is a schema
  // change by CLAUDE.md invariant 3 (the v43 -> v44 'facility' precedent, verbatim: «a new member
  // of that union is a schema change by the rule in CLAUDE.md §3, so the version moves»). The
  // step's second half – the P1 id rename, added later in the SAME unshipped wave – is below.
  //
  // ⚠ NOTHING IS BACK-FILLED, BY CONSTRUCTION AND NOT BY OMISSION. The businesses did not exist
  // before this build – no save can hold a merch brand it could not buy or an academy income it was
  // never paid – so a v65 career's ledger genuinely contains no 'business' rows and inventing any
  // would retcon a family's own history (v44's own rule: the ledger stays truthful about what it
  // actually charged). The income starts from the career's next tick, forward-only.
  //
  // ⭐ AND – SAME WAVE, SAME STEP – ROUND 29 PART THREE P1's SAILING YACHT: «моторка $2.4М – давай
  // переделаем на парусную яхту пожалуйста». The catalogue rung `boat-motor` is `boat-sail` now
  // (he changed what it IS, not what it costs), and an owned row follows its rung: the id is
  // renamed and every other field – paid, value, basis, the delivery clock – is carried untouched,
  // so the boat is still valued, billed and sellable under its new name. ⚠ THE RENAME RIDES v66
  // RATHER THAN TAKING A v67 because v66 has never been merged to main (main is at 65): no save
  // with schemaVersion 66 exists outside this wave's own worktrees, so amending the unshipped step
  // is not editing a shipped migration – the append-only rule bites at the moment of shipping, and
  // this wave is that moment.
  //
  // Idempotent: the first pass leaves no `boat-motor` behind and a second pass finds none. The
  // union half still writes nothing. ZERO draws on any stream either way, so the frozen MAIN
  // capture (41550 / e6b0c709) is untouched by construction.
  if (v === 65) {
    if (Array.isArray(save.assets)) {
      for (const a of save.assets as { id?: unknown }[]) {
        if (a && typeof a === 'object' && a.id === 'boat-motor') a.id = 'boat-sail'
      }
    }
    v = 66
  }


  // ⭐⭐⭐ v66 -> v67: THE FUND'S UNITS (round 30 #14) AND THE BRAND'S / ACADEMY'S NAME (round 30
  // #8/#10). TWO BACK-FILLS THAT SPENT MOST OF THIS WAVE WRITTEN INTO THE v66 STEP ABOVE, MOVED
  // HERE INTACT. Why they moved is the header note at the top of this file, and it is the only
  // interesting thing about this renumber: v66 shipped underneath them.
  //
  // ⚠ WHAT THEY READ IS UNCHANGED BY THE MOVE, which is what makes it a renumber rather than a
  // rewrite. `basisCents`/`basisWeek` shipped as OPTIONAL keys at v63-v65 WITHOUT a version move
  // (round 29 #11 and part two #4 both wrote them that way, and said so), and v66 does not touch
  // them – so a v66 save on main carries exactly the rows these two steps were written against,
  // and the owner's own save is one of them. Reading a v66 row is reading a v65 row.
  //
  // ⚠ AND THE ORDER THEY USED TO DEPEND ON IS STILL THE ORDER THEY GET. These ran inside v66's own
  // `if (Array.isArray(save.assets))` block, AFTER the yacht rename, so a `boat-motor` row reached
  // them already renamed. It still does: v66 runs before v67 in the same `migrateSave` call. The
  // dependency turns out to be theoretical either way – a boat has no `unitBaseCents` and is in
  // neither nameable family, so both steps skip it under either id – but the walk preserves it, and
  // that is the property to state rather than the accident that makes it not matter.
  //
  // ⭐⭐ CONVERTED AT THE PRICE OF ITS OWN BASIS WEEK, WHICH IS WHAT MAKES IT HONEST RATHER THAN
  // MERELY TOTAL. `units = basis / price(basisWeek)` gives `units × price(now)` ≡
  // `basis × (1+r)^((now−basis)/52) × index(now)/index(basis)` – the exact number the old model
  // would have shown this week, to the rounding. So a family that opened the fund in season three
  // is still up by what it was up by, and the average price the screen now prints is the one they
  // really came in at. Resetting to today's price would have wiped the entry price out of a career
  // in the act of introducing it.
  //
  // ⚠⚠ ONE CONSEQUENCE, NAMED SO IT IS NOT READ AS A DEFECT LATER. A v65 rebase folded accrued GAIN
  // into `basisCents` (a holding worth 110k on 80k of cash carried a 110k basis), so the units this
  // recovers are the units the family really holds while `paidCents` stays the cash they really
  // spent – and the AVERAGE PRICE the shop row now prints, `paidCents / units`, therefore comes out
  // BELOW every unit price that career ever saw. That is the correct number and it is what a
  // broker's «average price» means: cost basis over units. A family in profit is under today's price
  // by construction, which is exactly the sentence the screen should be saying about them.
  //
  // ⚠ THE FALLBACK PAIR IS THE OLD READER'S, VERBATIM. `basisCents ?? paidCents` and
  // `basisWeek ?? boughtWeek` are what `assetWorthCents` used to open with; a row that was never
  // topped up carries neither and means exactly that. This is the last place either name appears.
  //
  // ⚠ THE SEED IS THE CAREER'S OWN, so the price this reads is the same path the world will read
  // next tick. ZERO draws on any stream: the market is sub-stream reads keyed on the seed and a
  // week, so the frozen MAIN capture (41550 / e6b0c709) cannot see this step either.
  //
  // ⚠⚠ IDEMPOTENT BECAUSE OF THE VERSION GATE, AND A PER-ROW `units !== undefined` CHECK WAS
  // WRITTEN, MUTATION-TESTED AND **DELETED**. It read like the careful thing to do and it was a DEAD
  // GUARD: a second `migrateSave` on this save enters at `v = 67` and never reaches this block, and
  // no v66 save can carry a `units` key because the field does not exist at v66 either – main's v66
  // step writes no field at all beyond the yacht's id. ⚠ THAT SECOND CLAUSE IS THE ONE THE MOVE
  // COULD HAVE BROKEN and it was re-checked against `origin/main`'s step rather than assumed: the
  // clause still could not be false, so the guard would still be a line nobody could make fail. The
  // idempotence claim is true and is carried by `if (v === 66)`.
  if (v === 66) {
    if (Array.isArray(save.assets)) {
      const seed = typeof save.seed === 'string' ? save.seed : ''
      for (const a of save.assets as LegacyAsset[]) {
        // ⚠ THE NULL CHECK IS LIVE AND IS COVERED: `Array.isArray` says nothing about what is IN the
        // array, and a corrupted save with a null row would otherwise throw here and take the whole
        // career down. It mirrors v66's rename loop above, and `migrations.test.ts` feeds it one.
        if (!a || typeof a !== 'object') continue
        const item = shopItem(String(a.id))
        if (!item || item.unitBaseCents === undefined) continue
        const basisCents = typeof a.basisCents === 'number' ? a.basisCents : a.paidCents
        const basisWeek = typeof a.basisWeek === 'number' ? a.basisWeek : a.boughtWeek
        a.units = basisCents / unitPriceCents(seed, basisWeek, item)
        delete a.basisCents
        delete a.basisWeek
      }
      // ⭐⭐⭐ AND THE SECOND OF THE TWO – ROUND 30 #8/#10's NAME.
      //
      // «Merch brand давай предложим пользователю несколько вариантов именования при покупке… это
      // придаст +100 к индивидуальности сразу», and the academy «по принципу бренда».
      //
      // ⚠⚠ THIS ONE IS BACK-FILLED AND v66's 'business' CATEGORY IS NOT, WHICH LOOKS LIKE A
      // CONTRADICTION AND IS NOT ONE. That step refused to invent LEDGER ROWS – events that never
      // happened – because a ledger must stay truthful about what it actually charged. A name is
      // not a record of an event: a family that owns a brand has always had something to call it,
      // and the alternative is a career that owns a nameless business forever with no way to name it
      // (the shop offers the picker on the FIRST purchase of a family, and that purchase is in the
      // past). Leaving it blank would ship the item and exclude every save that already bought one.
      //
      // ⚠ THE DEFAULT IS THE GAME'S OWN FIRST SUGGESTION, from `nameSuggestionsFor` – so it is a
      // name the player could have chosen from the list, built out of her initials or her surname,
      // and never a string invented here. `sanitiseAssetName` applies the same cap and allow-list the
      // typed field gets, so a back-filled name and a typed one are the same kind of value.
      //
      // ⚠ THE FIRST ROW OF EACH FAMILY ONLY, in purchase order – `assetNameOf`'s own rule, so a
      // four-stage academy comes out of this with ONE name rather than four.
      //
      // ⚠ AND THE BRAND IS NAMED BEFORE THE ACADEMY IS ASKED, because his own first academy option
      // is «уже существующее название бренда»: the loop below runs 'business' first and hands the
      // result to the academy's list, exactly as the live shop does.
      const profile = (save.profile ?? {}) as Partial<PlayerProfile>
      let brandName: string | null = null
      for (const family of ['business', 'academy'] as const) {
        const rows = (save.assets as LegacyAsset[]).filter(
          (a) => a && typeof a === 'object' && shopItem(String(a.id))?.family === family,
        )
        if (rows.length === 0) continue
        const suggestions = nameSuggestionsFor(profile.kidName ?? '', profile.kidLastName ?? '', family, brandName)
        const named = sanitiseAssetName(rows[0].name, suggestions[0])
        rows[0].name = named
        if (family === 'business') brandName = named
      }
    }
    v = 67
  }

  // ⭐⭐⭐ v67 -> v68 – ROUND 31 #10/#13: THE AGE CURVE IS PER-CAREER NOW, AND THIS STEP IS THE PROMISE
  // THAT IT DOES NOT REACH BACKWARDS.
  //
  // ⚠⚠ THE OWNER IS PLAYING A CAREER AND THAT IS THE WHOLE DESIGN CONSTRAINT, not a courtesy. Alice
  // is at week 933, 31.7 years old, standing at 93.1% of her peak – a number he has been watching
  // fall for a season (docs/rounds/round-31.md §9). A curve re-derived from her seed on the next load
  // would move her clock mid-game: she went through college, so the route is right, but the SPREAD
  // would hand her some other decline age and her remaining seasons would re-shape under her.
  //
  // So every save that already exists is PINNED on the shipped pair – `plateauStart: 23,
  // declineStart: 29`, which is exactly what the engine read for it yesterday – and nothing ever
  // re-derives a stored curve (`ageCurveOf` returns it as-is). New careers vary; his does not move.
  //
  // ⚠ `injuryFrom` IS THE WEEKS SHE HAS ALREADY LOST, WHICH IS THE OTHER HALF OF "TODAY'S BEHAVIOUR".
  // The pull is applied on read against this mark, so a migrated career reads 29.000 on the first
  // load however broken it is – its past layoffs were lived under a rule that did not charge them and
  // are not charged now – and only the weeks it loses AFTER the update pull it earlier. A career that
  // resolves its own curve at the fork writes 0 here and pays for all of them.
  //
  // ⚠ THE PIN IS UNCONDITIONAL, INCLUDING FOR A CAREER TOO YOUNG TO HAVE ANSWERED THE FORK. It costs
  // that career the new route shape, and it is still the right trade: "every existing save behaves as
  // it did" is a guarantee a player can rely on, and "every existing save except the ones we judged
  // young enough" is not. A new career gets the fork.
  //
  // ⚠ IDEMPOTENT and DRAW-FREE. Two literals and one sum over a persisted list – no stream is touched,
  // on any key, so the frozen capture (41550 / e6b0c709) cannot move. `weeksLostSoFar`'s own reading
  // is reproduced here rather than imported, because a migration may not depend on a rule that is
  // free to change under it: this step must keep meaning what it meant on the day it shipped.
  //
  // ⚠⚠ AND 23 / 29 ARE LITERALS RATHER THAN `ECONOMY.development.ageCurve`, WHICH IS THE ONE LINE OF
  // THIS STEP THAT IS EASIEST TO GET WRONG. The pin's promise is «the pair the engine read for this
  // save YESTERDAY», and that is a historical fact, not a live constant: reading the object would
  // hand every legacy career whatever the curve is re-tuned to next, which is precisely the retroactive
  // move the step exists to prevent. The default pair happens to be these two numbers today; the day
  // it stops being, this step must not follow.
  if (v === 67) {
    const history = (Array.isArray(save.injuryHistory) ? save.injuryHistory : []) as { weeksOut?: unknown }[]
    const fromHistory = history.reduce((sum, h) => sum + (typeof h?.weeksOut === 'number' ? h.weeksOut : 0), 0)
    const totals = (save.careerTotals ?? {}) as { weeksLostToInjury?: unknown }
    const monotone =
      typeof totals.weeksLostToInjury === 'number' && Number.isFinite(totals.weeksLostToInjury)
        ? totals.weeksLostToInjury
        : 0
    save.ageCurve = { plateauStart: 23, declineStart: 29, injuryFrom: Math.max(fromHistory, monotone) }
    v = 68
  }

  // ⭐⭐⭐ v68 -> v69 – ROUND 32 #4: THE BRAND'S WORTH MOVES ONTO A SLOW STOCK, AND THIS STEP IS THE
  // PROMISE THAT THE MOVE DOES NOT REACH BACKWARDS.
  //
  // ⚠⚠ THE OWNER IS PLAYING A CAREER, and it is the SAME career and the same constraint v68 was
  // written under. Alice sits at week 933 with a brand round 32 #3 has just re-priced to ~$831,000;
  // `brandStrengthAt` reads «the best she has ever been, faded on a half-life measured in years», and
  // her best was a great deal more than her 22.3 today. Left unpinned she would open the game after
  // the update on a brand worth several times what it said the evening before – a number moving under
  // a player for a reason he did not do anything to cause.
  //
  // So every save that already exists is PINNED on the fame it is holding right now, and
  // `brandStrengthAt` treats every week at or before that as answered by the pin. At the pinned week
  // the stock IS that fame, so the valuation is unchanged to the cent; from the next week on the stock
  // fades on the new kernel instead of on fame's, which is the whole feature.
  //
  // ⚠ HIS RULING GAVE THE LATITUDE AND THIS IS THE CHEAP HALF OF IT: «вообще всё равно, игроков нет
  // пока». Retroactive re-pricing is not forbidden – it is simply not worth the surprise, and nothing
  // about the choice is load-bearing. What IS binding is the other half of his sentence, «главное
  // обратная совместимость чтобы работала»: the step is append-only, every older schema still loads,
  // and tests/fixtures/saves/v69.json is the fixture that says so.
  //
  // ⚠⚠ `fameAt` IS CALLED ON THE PARTLY-MIGRATED SAVE AND THAT IS SAFE HERE, said explicitly because
  // it is the kind of line a later reader is right to be suspicious of. It reads exactly four things –
  // `trophiesByTier` (v31), `seasonHistory[].byTrack` (v46), `offers` (v36) and `college` (v57) – and
  // every one of them is complete before this block runs, on every save from v0 up. It writes nothing
  // and draws nothing, so a pin is a pure reading of the save as it stands.
  //
  // ⚠ IDEMPOTENT: the step is gated on `v === 68` and the key it writes is read by nothing during the
  // migration, so running the chain twice cannot double-pin.
  //
  // ⚠⚠ AND IT IS THE *NEW* `fameAt`, WHICH IS ROUND 32 #5 ARRIVING IN THE SAME PIN AND IS DELIBERATE.
  // A delivered collaboration now adds to the fame floor, so a save carrying signed campaigns pins a
  // slightly HIGHER fame than it read yesterday. That is item #5's whole intent – it is a change to
  // what fame IS – and pinning the pre-#5 number instead would freeze a live career out of the feature
  // it shipped alongside. The two items are measured together for the same reason («совместный эффект
  // – мерить, да»), and the combined arm is docs/specs/brand-inertia-2026-08.md §6.
  if (v === 68) {
    save.brandStrengthSeed = {
      week: save.week as number,
      value: fameAt(save as unknown as WorldState, save.week as number),
    }
    v = 69
  }

  // ⭐⭐⭐ v69 -> v70 – ROUND 35 #14: THE DRAW BECOMES A FACT, AND THIS STEP DELIBERATELY WRITES NO
  // DRAW.
  //
  // The owner, 03.09: «на неделе перед турниром случилась жеребьевка, мне сказали "играем против
  // №118 шанс 71%", пошел турнир - соперник в первом раунде №76». `world.drawnFirstRounds` is where
  // the answer now lives; see that field for the diagnosis and the 59.9% measurement.
  //
  // ⚠⚠ WHY THE TABLE ARRIVES EMPTY, WHICH IS THE ONE DECISION IN THIS STEP. v68 and v69 both PINNED a
  // number onto every existing save, because in both cases the thing being stored was derivable from
  // history and the only unknown was «what was this career reading yesterday». Here it is the exact
  // opposite: the value is NOT derivable any more – it was a reading of a world state that has
  // already moved – so back-filling one would mean re-deriving the very quantity this item exists to
  // stop re-deriving, and calling the guess a fact. An existing save therefore carries no draw, its
  // first tick records one for the event a week out, and every event after that is a fact from the
  // week it was shown.
  //
  // ⚠ WHAT THAT COSTS A LIVE CAREER: at most ONE tournament – the one whose card is on screen at the
  // moment of the update, which still redraws at its own week exactly as it did yesterday. Cheap by
  // the owner's own ruling of 03.09 («никто не купил, нет игроков»); what is NOT negotiable is the
  // other half of his sentence, and it holds: the step is append-only, every older schema still
  // loads, and tests/fixtures/saves/v70.json is the fixture that says so.
  //
  // ⚠ IDEMPOTENT and DRAW-FREE. `??=` on a key nothing else writes during the chain, no stream
  // touched on any path, so the frozen MAIN capture (41550 / e6b0c709) cannot move.
  if (v === 69) {
    save.drawnFirstRounds ??= {}
    v = 70
  }

  // ⭐⭐⭐ v70 -> v71 – ROUND 39 #5 (REOPENED): A REPEAT BRAND FOUNDING COSTS WHAT A BRAND IS WORTH,
  // AND THE WORLD HAS TO REMEMBER A FOUNDING TO KNOW A REPEAT.
  //
  // The owner, 08.09: «Я завел бренд у Инэс, он за несколько недель стал стоить 22 млн, я его
  // продал. Потом купил новый за 250к, а он снова за несколько недель уже 30+ стоит.» A sold
  // brand's row is deleted, so «this career founded one once» survives nowhere – `world.brandFounded`
  // is where it lives now (see the field and `assetEntryPriceCents` for the pricing it feeds).
  //
  // ⚠⚠ THE BACK-FILL IS THE PROOF STANDARD, NOT A GUESS, and both directions are deliberate. A save
  // that OWNS a merch brand has certainly founded one – and his own live career is exactly this
  // save, so leaving it unflagged would leave the $250k re-buy open for the one player the fix is
  // for. A save that owns NO brand may have founded and sold one, but the record of that is a
  // ledger sentence at best; re-deriving a fact from prose is what this repo calls a guess, so the
  // flag stays unwritten and the career keeps the FIRST-founding price – the benefit of the doubt,
  // priced at one catalogue purchase and nothing else.
  //
  // ⚠ `'merch-brand'` IS A LITERAL, NOT A CATALOGUE READ, for the v67 step's own stated reason: a
  // migration must keep meaning what it meant on the day it shipped. The business family holds
  // exactly one rung today; if a second one ever ships, ITS founding is written by `buyAsset` from
  // its first day and this step still describes the world as it stood at v70.
  //
  // ⚠ IDEMPOTENT and DRAW-FREE: a `some()` over the assets and at most one literal write, gated on
  // `v === 70`; no stream is touched on any key, so the frozen MAIN capture (41550 / e6b0c709)
  // cannot move.
  if (v === 70) {
    const assets = (Array.isArray(save.assets) ? save.assets : []) as { id?: unknown }[]
    if (assets.some((a) => a?.id === 'merch-brand')) save.brandFounded = true
    v = 71
  }

  // ⭐⭐⭐ v71 -> v72 – THE PRIVATE LIFE, WAVE 1: THE TWO NUMBERS, AND WHO SHE IS.
  //
  // World `+spirit` (the weather – how she is this week), `+bond` (the standing – what the parent has
  // built with her) and `+temperament` (who she is: one trait, two axes, four ids). The rules live in
  // engine/spirit.ts; the fields are documented on `WorldState` beside `condition`.
  //
  // ⚠⚠ THE BACK-FILL IS TWO DIFFERENT KINDS OF THING AND THE DIFFERENCE IS THE POINT OF THIS BLOCK.
  //
  // `spirit` and `bond` are the LITERAL 70 – uniform, ruling V4. Nothing in an older save can produce
  // a truer number: neither has ever been recorded, and reconstructing "how she felt in season three"
  // out of a results ledger would be re-deriving a fact from prose, which is what this repo calls a
  // guess (the v70 step's own standard, one rung down). 70 is where a fresh career starts, and it is
  // ABOVE spirit's knee (60) – so a migrated career reads factor 1.0 and plays byte-identical tennis
  // until something actually moves her, which is the strongest possible statement of "this update did
  // not change your save". ⚠ AND THE PROLOGUE DOES NOT LOAD IT: a childhood handover is a
  // `PrologueHandover`, not a save, so there is no path on which a nine-year prologue could have been
  // asked to author a temperament or a starting mood.
  //
  // `temperament` is DERIVED, and that is a third category this file has not needed before – not a
  // default, not a guess, and above all NOT A DRAW. It calls `temperamentFor` – THE SAME exported
  // function `createWorld` calls, imported here for exactly that reason – on the career's own seed.
  // So an existing career does not GET a temperament, it turns out to have ALWAYS HAD one: the value
  // is bit-stable, identical to what the engine would have drawn had the field existed on day one,
  // and there is no re-roll for a player to feel robbed by.
  //
  // ⚠⚠ A SECOND SPELLING OF THAT FORMULA IS THE DEFECT THIS STEP EXISTS TO AVOID, and it is the exact
  // failure the v67 units back-fill and the v69 fame pin both name in their own domains: «a migration
  // with its own copy of the market would convert the copy». A migration with its own copy of the two
  // axis picks would hand a live save a different girl from the one the engine would have drawn, and
  // nothing downstream could ever tell which of them was real.
  //
  // ⚠ IDEMPOTENT and DRAW-FREE ON MAIN: three `??=` writes on keys nothing else in the chain touches,
  // gated on `v === 71`. The only stream reached on any path is the purpose-scoped `seed:temperament`
  // sub-stream, re-derived at the call site and persisting nothing – MAIN is not touched, so the
  // frozen capture (41550 / e6b0c709) cannot move. Full move: `SAVE_SCHEMA_VERSION` in
  // world/state.ts, this step, tests/fixtures/saves/v72.json, and the mechanically-checked schema
  // sentence in docs/context/saves-and-worker.md.
  // ⚠ THE TWO NUMBERS ARE LITERALS AND THE FORMULA IS A CALL, WHICH IS NOT AN INCONSISTENCY. The
  // house rule here is "a migration writes literals" (see the v58 step's note on
  // `ECONOMY.masseur.defaultSessions`): a step must keep meaning what it meant on the day it shipped,
  // so a later retune of `ECONOMY.spirit.baseline` must not silently change what a v71 save wakes up
  // as. `temperamentFor` is the opposite case – it is not a tunable, it is the IDENTITY of the
  // derivation, and the whole value of this step is that it is the same one `createWorld` runs.
  if (v === 71) {
    save.spirit ??= 70
    save.bond ??= 70
    save.temperament ??= temperamentFor(String(save.seed))
    v = 72
  }

  // ⭐⭐⭐ v72 -> v73 – THE PRIVATE LIFE, WAVE 2: THE LIFE LOG.
  //
  // World `+lifeLog` – every beat this career has lived, append-only and never pruned, one row per
  // beat (`{week, kind, detail, answer}`). A row whose `answer` is null is WAITING, and that absence
  // is the pending state: there is no second boolean, which is why the migration has exactly one key
  // to write.
  //
  // ⚠⚠ THE BACK-FILL IS EMPTY AND IT IS EXACTLY TRUE, which puts it in a different class from every
  // other empty back-fill in this file. v29 and v31 wrote nothing because the evidence had been
  // PRUNED away and a confident wrong answer is worse than a partial one; v26 and v32 wrote nothing
  // because fabricating rows would mean fabricating DECISIONS the player never made. Here there is a
  // third and simpler reason: **a career that predates this layer has lived no beats, because there
  // were none to live.** Nothing is lost, nothing is guessed, and zero is not a placeholder for the
  // true value – it IS the true value. The nearest relative is v30's `seasonRecord.wta`, whose own
  // note makes the same claim for the same reason.
  //
  // ⚠ AND A MIGRATED CAREER STANDING ON AN OPEN FORK IS NOT RETRO-FITTED WITH AN OPINION. The
  // fork-opinion row is raised by the tick that OPENS the fork (`raiseForkOpinion`, world/endings.ts)
  // and that tick has already happened for such a career – so it answers its fork with no row on
  // record, `answerFork` refuses nothing, and `forkWantOf` returns null so the congruence delta is
  // not charged. That is the honest reading: nobody asked her, so nobody can have overruled her.
  // Every fork raised from this version on carries her opinion in front of it.
  //
  // ⚠ IDEMPOTENT and DRAW-FREE: one `??=` on a key nothing else in the chain touches, gated on
  // `v === 72`, writing a literal. No sub-stream is reached at all on this path, so MAIN cannot move
  // and the frozen capture (41550 / e6b0c709) is untouched by construction. Full move:
  // `SAVE_SCHEMA_VERSION` in world/state.ts, this step, tests/fixtures/saves/v73.json, and the
  // mechanically-checked schema sentence in docs/context/saves-and-worker.md.
  if (v === 72) {
    save.lifeLog ??= []
    v = 73
  }

  // ⭐⭐⭐ v73 -> v74 – THE PRIVATE LIFE, WAVE 3: SOMEONE EXISTS.
  //
  // World `+loveEpisodes` – one append-only row per attachment, never pruned
  // (`{id, sinceWeek, endedWeek, knownWeek, wants, partnerId}`). The ACTIVE attachment is DERIVED
  // from the list and never stored beside it – the last row with `endedWeek === null`, which is
  // `activeEpisode` in world/lifeBeat.ts – so this step has exactly one key to write, for the same
  // reason the v73 step above had exactly one: a second source of truth for one fact is a desync
  // waiting for the first migration that touches one half and not the other.
  //
  // ⚠⚠ THE BACK-FILL IS EMPTY AND IT IS EXACTLY TRUE, in v73's own sense one rung down rather than
  // in v29's and v31's. Those two wrote nothing because the evidence had been PRUNED away and a
  // confident wrong answer is worse than a partial one; v26 and v32 wrote nothing because
  // fabricating rows would mean fabricating DECISIONS the player never made. Here, again, the reason
  // is the simplest one available: **a career that predates this layer has lived no attachments,
  // because there were none to live.** Nothing is lost, nothing is guessed, and zero is not a
  // placeholder for the true value – it IS the true value.
  //
  // ⚠ AND AN EMPTY LIST IS NOT A DEFECT TO BE REPAIRED LATER. «No romance at all» and «never
  // latches» are first-class outcomes of wave 3's arrival hazard rather than failures, so a migrated
  // career carrying `[]` for the rest of its life is a life this career genuinely lived. Nothing
  // downstream may read an empty list as «not yet computed».
  //
  // ⚠ A MIGRATED CAREER IS NOT RETRO-FITTED WITH A PAST, which is this step's version of v73's
  // fork-opinion note. The arrival hazard runs on the tick (`seed:life:arrival:<week>`) and every
  // tick a migrated career has already taken happened before the hazard existed; so she arrives at
  // this version with nobody, and the first person who can appear appears on her next eligible week
  // under the same roll every fresh career gets. Inventing a partner for the weeks behind her would
  // be inventing the one thing this layer exists to let the player live through.
  //
  // ⚠ IDEMPOTENT and DRAW-FREE: one `??=` on a key nothing else in the chain touches, gated on
  // `v === 73`, writing a literal. No sub-stream is reached at all on this path, so MAIN cannot move
  // and the frozen capture (41550 / e6b0c709) is untouched by construction. Full move:
  // `SAVE_SCHEMA_VERSION` in world/state.ts, this step, tests/fixtures/saves/v74.json, and the
  // mechanically-checked schema sentence in docs/context/saves-and-worker.md.
  if (v === 73) {
    save.loveEpisodes ??= []
    v = 74
  }

  // ⭐⭐⭐ v74 -> v75 – THE PRIVATE LIFE, WAVE 4: IT ENDS.
  //
  // World `+spiritShock` – `{week, kind}` while an ending is still sitting on her, `null` otherwise.
  // One key again, for the reason the two steps above each give in their own words: the DROP and the
  // RECOVERY are the standing spirit physics and neither is stored, so there is nothing here but the
  // mark itself. A second field recording «how far she fell» would be a copy of a number `spirit`
  // already holds, which is the desync `loveEpisodes` refuses a «current partner» slot for.
  //
  // ⚠⚠ THE BACK-FILL IS `null` AND IT IS EXACTLY TRUE, in v73's and v74's sense one rung further on.
  // v29 and v31 wrote nothing because the evidence had been PRUNED away and a confident wrong answer
  // is worse than a partial one; v26 and v32 wrote nothing because fabricating rows would mean
  // fabricating DECISIONS the player never made. Here, again, the simplest reason available: **a
  // career that predates this layer carries no live shock, because nothing in its past could have
  // shocked her.** The hazard that ends an attachment is T2's and runs on the tick; every tick such a
  // career has already taken happened before endings existed. Null is not a placeholder for the true
  // value – it IS the true value.
  //
  // ⚠ AND `null` IS ALSO THE VALUE `??=` TESTS FOR, WHICH COSTS THIS STEP NOTHING AND IS WORTH SAYING
  // OUT LOUD. `save.spiritShock ??= null` cannot tell «absent» from «already null» and does not need
  // to: both mean «no shock on record», so the re-write is a no-op on the second walk and the step is
  // idempotent in the strongest sense – the only shape it can ever change is an ABSENT key. A save
  // that already carries a live shock keeps it whole, which is what wave 4's own careers will look
  // like the moment T3 lands.
  //
  // ⚠⚠ AND `WorldEvent.lifeKind?` IS OWED NO BACK-FILL HERE, STATED SO THE NEXT READER DOES NOT THINK
  // IT WAS FORGOTTEN. v75 carries two fields and only one of them is in this step. `lifeKind` is
  // OPTIONAL and additive on a feed ROW rather than on the world: absent means exactly what every
  // historical row already means – «this row carries no life-kind discriminator» – and nothing writes
  // it before T5, so there is no shape for a migration to repair and no row anywhere whose truth
  // would improve by being stamped. Back-filling `'met'` onto the `'life'` rows an old save happens
  // to hold would be this file's oldest mistake in a new costume: re-deriving a fact from prose and
  // calling the guess a record. The glyph column reads `lifeKind ?? 'met'` for exactly that reason,
  // so an unstamped row keeps its 🤍 and nothing downstream needs an `undefined` branch it did not
  // already have.
  //
  // ⚠ IDEMPOTENT and DRAW-FREE: one `??=` on a key nothing else in the chain touches, gated on
  // `v === 74`, writing a literal. No sub-stream is reached at all on this path, so MAIN cannot move
  // and the frozen capture (41550 / e6b0c709) is untouched by construction. Full move:
  // `SAVE_SCHEMA_VERSION` in world/state.ts, this step, tests/fixtures/saves/v75.json, and the
  // mechanically-checked schema sentence in docs/context/saves-and-worker.md.
  if (v === 74) {
    save.spiritShock ??= null
    v = 75
  }

  // ⭐⭐⭐ v75 -> v76 – THE PSYCHOLOGIST'S YEAR, WAVE 5: THE SEAT, AND HER WALLS.
  //
  // SIX keys in one step, where the five above each took one – and they are two different kinds of
  // thing riding one bump, which is said here rather than left for a reader to reconstruct. Four are
  // the STAFF SEAT (`psychologistHired`, `psychologistRung`, `psychologistFocus`,
  // `psychologistFocusSeason`), shaped on v59's masseur block. Two are the §2a WALLS
  // (`wallsLean`, `wallsFlipped`) – a fact about her that no player ever chooses. They land together
  // because the wave that reads them is one wave, and because a schema move costs a fixture, a peel
  // rung and ten e2e regenerations whether it carries one key or six (v72's three-in-one-append is
  // the precedent, made for the same reason).
  //
  // ⚠⚠ EVERY BACK-FILL IS EXACTLY TRUE AND NOT ONE OF THEM IS A BARGAIN, which is v73's / v74's /
  // v75's own claim one rung further on. v29 and v31 wrote nothing because the evidence had been
  // PRUNED and a confident wrong answer is worse than a partial one; v26 and v32 wrote nothing
  // because fabricating rows would mean fabricating DECISIONS the player never made. Here, six times
  // over, the simplest reason available:
  //
  //   `psychologistHired = false`   – the seat did not exist, so nobody was ever hired into it.
  //   `psychologistRung = 1`        – the middle rung, MEANINGLESS UNTIL HIRED. A dial has to read
  //                                   something and the shipped default is the only answer that
  //                                   invents no decision; v59 back-filled `4` sessions onto careers
  //                                   that had never met a masseur for exactly this reason, and this
  //                                   step writes the same kind of literal.
  //   `psychologistFocus = null`    – nobody was ever asked what to work on.
  //   `psychologistFocusSeason`     – ...so no season holds a pick, and `null` is that and not «0».
  //   `wallsLean = {open: 0, reg: 0}` – ⭐ ZERO IS THE IDENTITY AND NOT A PLACEHOLDER FOR ONE. A
  //                                   leaning of 0 means «expression equals nature» (who-she-is §2a),
  //                                   which is what a career that predates the walls has ALWAYS been:
  //                                   there is no pattern in its past to have displaced her, because
  //                                   nothing was reading one.
  //   `wallsFlipped = {open: false, reg: false}` – nothing has flipped, because nothing could have.
  //
  // ⚠⚠ AND THE ZERO BACK-FILL IS WHAT MAKES A MIGRATED CAREER PLAY BYTE-IDENTICAL TENNIS, which is
  // this step's strongest property and the wave's first pin. `expressedTemperamentOf` (engine/spirit.ts)
  // returns BIRTH while nothing is flipped, so every mechanic wave 5's T7 re-points reads exactly the
  // value it reads today. Nothing in `src/` calls that function outside its own module on this tree.
  // The migration is not «the girl acquires walls»; it is «the girl has always been exactly herself»,
  // written down for the first time – v72's `temperament` note in a second costume.
  //
  // ⚠ THE RUNG LITERAL IS DELIBERATELY NOT `ECONOMY.psychologist.defaultRung`, and the rule is older
  // than this wave: a SHIPPED migration must never change what it back-fills because somebody later
  // retuned a constant. v59's step writes `4` for the same reason while `createWorld` reads the
  // constant, and the two spellings are allowed to diverge precisely because one is a default and the
  // other is history.
  //
  // ⚠⚠ `??=` ON ALL SEVEN (six at T1; `peakDomesticPoints` joined pre-merge, 14.09 – its own note
  // below), AND THE ONES THAT CAN BE `false`/`0`-SHAPED ARE WHY IT IS `??=` AND NEVER
  // `||=`. `psychologistHired ||= false` is a no-op that looks like a write; `wallsLean ||= …` would
  // replace a live `{open: 0, reg: 0}` object every load. `??=` tests for absent-or-null alone, so a
  // save that already carries a hire, a rung, a focus, a season, a leaning or a flip keeps it whole –
  // which is what every wave-5 career will look like the moment T2 and T7 land – and a second walk
  // over the same payload is a no-op. The only shape this step can ever change is an ABSENT key.
  //
  // ⚠ IDEMPOTENT and DRAW-FREE: seven `??=` on keys nothing else in the chain touches, gated on
  // `v === 75`, writing literals. No sub-stream is reached at all on this path, so MAIN cannot move
  // and the frozen capture (41550 / e6b0c709) is untouched by construction. Full move:
  // `SAVE_SCHEMA_VERSION` in world/state.ts, this step, tests/fixtures/saves/v76.json, and the
  // mechanically-checked schema sentence in docs/context/saves-and-worker.md.
  if (v === 75) {
    save.psychologistHired ??= false
    save.psychologistRung ??= 1
    save.psychologistFocus ??= null
    save.psychologistFocusSeason ??= null
    save.wallsLean ??= { open: 0, reg: 0 }
    save.wallsFlipped ??= { open: false, reg: false }
    // ⭐ THE SEVENTH KEY, ADDED TO AN UNSHIPPED STEP (14.09, the owner's elite-gate ruling). v76
    // has never reached main or a deployed build, so nobody holds a v76 save and append-only does
    // not bind this step yet – the same reading state.ts's v59 note gives «never reached a player».
    // Backfill 0 and NOT a reconstruction: `results` prunes at 52 weeks, so a past peak cannot be
    // invented (the v46 byTrack doctrine one screen up); the gate reads max(current, peak) plus
    // the W-professional arm, so a migrated career is never worse off than under the live fold.
    save.peakDomesticPoints ??= 0
    v = 76
  }

  // ⭐⭐⭐ v76 -> v77 – THE SPOTLIGHT, WAVE 6: WHAT LIVING KNOWN COSTS HER, AND WHAT THE WORLD KNOWS.
  //
  // ⚠⚠ THE FIRST STEP IN THIS ENTIRE LADDER THAT BACK-FILLS FIELDS ON THE ROWS OF A LIST, and that is
  // the sentence the next reader needs before any other. Seventy-six steps of history are `??=` on a
  // key of `save`; four of this version's five fields live on `LoveEpisode` ENTRIES inside
  // `save.loveEpisodes`, which no top-level assignment can reach. So this step WALKS the list. A
  // career with two attachments needs both rows repaired, and a step that repaired only the world key
  // would leave every historical row missing four fields while every test that reads a FRESH world
  // stayed green – the golden corpus cannot catch it either, because all 77 goldens carry
  // `loveEpisodes: []` (measured 14.09, v74 / v75 / v76 each an empty array and everything below them
  // predates the field). The witness is CRAFTED in tests/wave6-spotlight-schema.test.ts §B rather than
  // borrowed from a fixture, for exactly that reason.
  //
  // ⚠⚠ EVERY BACK-FILL IS EXACTLY TRUE AND NOT ONE OF THEM IS A BARGAIN, which is v73's / v74's /
  // v75's / v76's own claim one rung further on. v29 and v31 wrote nothing because the evidence had
  // been PRUNED and a confident wrong answer is worse than a partial one; v26 and v32 wrote nothing
  // because fabricating rows would mean fabricating DECISIONS the player never made. Here, five times
  // over, the simplest reason available:
  //
  //   `spotlightHabituation = 0` – ⭐ ZERO IS THE IDENTITY AND NOT A PLACEHOLDER FOR ONE. It counts
  //                                «known weeks» actually lived toward `habituationFullWeeks`, and a
  //                                career that predates the spotlight has lived none of them: nothing
  //                                was counting, and there was no pressure to acclimate to. This is
  //                                `wallsLean`'s `{open: 0, reg: 0}` one version down, verbatim in its
  //                                own situation.
  //   `publicWeek = null`         – the world never learned. Null is that, and it is emphatically not
  //                                «week 0»: the press did not exist as a mechanic, so no story ever
  //                                ran about anybody.
  //   `publicWrong = false`       – no story ran, so no story ran wrong. The flag is meaningless while
  //                                `publicWeek` is null (the type's own note), and `false` is the only
  //                                value that invents no tabloid.
  //   `airedMetWeek = null`       – ...and the booth has voiced neither fact, because there was no
  //   `airedEndedWeek = null`        channel for it to voice one through. The stamps ARE the once-ness,
  //                                so «never aired» must be null and never a week.
  //
  // ⚠⚠ AND THAT IS WHAT MAKES A MIGRATED CAREER PLAY BYTE-IDENTICAL TENNIS, this step's strongest
  // property and the wave's first pin. Every wave-6 mechanic is gated on the news standing (T2;
  // `newsStandingOf` since the owner's D1, 14.09 – the rank bands replaced the fame bar) or on a
  // non-null `publicWeek` (T6/T7), and at these five values not one of them can fire. The migration
  // is not «the girl acquires a public life»; it is «nothing about her was ever public, and she has
  // never lived a week known», written down for the first time – v76's `temperament` note in a third
  // costume.
  //
  // ⚠⚠ `??=` AND NEVER `||=`, for the reason v76's block gives one screen up and one field makes
  // sharper here: `publicWrong ||= false` is a no-op that looks like a write, and `publicWeek ||= null`
  // would overwrite a live `0`-shaped week. `??=` tests for absent-or-null alone – so a row that
  // already carries a leak keeps it whole, which is what every wave-6 career will look like the
  // moment T6 lands, and a second walk over the same payload is a no-op. ⚠ `publicWeek` and the two
  // aired stamps back-fill to `null`, which is also the value `??=` tests for; that costs the step
  // nothing, because «absent» and «already null» mean the same thing here (v75's own note on
  // `spiritShock`).
  //
  // ⚠ IDEMPOTENT and DRAW-FREE: one `??=` on a world key and four per row, gated on `v === 76`,
  // writing literals. No sub-stream is reached at all on this path, so MAIN cannot move and the
  // frozen capture (41550 / e6b0c709) is untouched by construction. Full move: `SAVE_SCHEMA_VERSION`
  // in world/state.ts, this step, tests/fixtures/saves/v77.json, and the mechanically-checked schema
  // sentence in docs/context/saves-and-worker.md.
  if (v === 76) {
    save.spotlightHabituation ??= 0
    // ⚠ THE GUARD AND THE CAST ARE BOTH v33's `terms` LOOP, verbatim in a newer situation. `Array.isArray`
    // because a hand-built probe world is not a save and may carry nothing here; `Partial<LoveEpisode>`
    // because the four fields are REQUIRED on the shipped type, and `??=` on a required field is a
    // compile error rather than a no-op (TS 5.6's «right operand is unreachable»). The cast says «this
    // row predates these fields», which is precisely what a migration is looking at.
    for (const episode of Array.isArray(save.loveEpisodes) ? (save.loveEpisodes as Partial<LoveEpisode>[]) : []) {
      if (!episode || typeof episode !== 'object') continue
      episode.publicWeek ??= null
      episode.publicWrong ??= false
      episode.airedMetWeek ??= null
      episode.airedEndedWeek ??= null
    }
    v = 77
  }

  // ⚠⚠ A STANDING NOTE FOR THE NEXT ROW-LEVEL STEP, MEASURED 14.09 AND PLACED HERE BECAUSE THIS IS
  // WHERE ITS AUTHOR WILL BE STANDING. **THE GOLDEN SAVE CORPUS CANNOT WITNESS A PER-ROW BACK-FILL.**
  // All 77 fixtures in tests/fixtures/saves were read: everything below v74 predates `loveEpisodes`
  // entirely, and v74, v75, v76 and v77 each carry it as an EMPTY ARRAY. No golden save has ever
  // held one entry, so the `for` loop above executes ZERO times on every fixture in the corpus, and
  // a regeneration that goes green proves nothing about it whatsoever.
  //
  // What proves it is a CRAFTED world – wave 6 T1's `tests/wave6-spotlight-schema.test.ts` builds a
  // v76 world carrying a live row and an ended one and asserts all four fields arrive on both, with
  // a mutation arm (the loop skipping its first row) that is red there and INVISIBLE to every
  // fixture. The frozen corpus is only marginally better: exactly one of its five careers
  // (`FROZEN.eliteGrinder`) reaches a single episode at all.
  //
  // So: **a step that writes into a row writes its own witness.** The corpus is not the check, and
  // the next author does not get to rediscover that.
  //
  // ⭐⭐ AND THE v78 STEP BELOW IS THE FIRST ANSWER TO THAT NOTE, WITH THE MEASUREMENT RE-RUN RATHER
  // THAN THE CONCLUSION INHERITED. The note is about `loveEpisodes` and it is exactly right about
  // `loveEpisodes`; it is NOT a property of row-level steps in general, and reading it as one would
  // have cost v78 a false claim. The list v78 walks is `assets`, and FOURTEEN fixtures carry real
  // rows – 75 in all – so the loop below really does execute on the corpus.
  //
  // ⚠⚠ AND «THE CORPUS REACHES IT» IS NOT «THE CORPUS CHECKS IT», WHICH IS THIS NOTE'S OWN CORRECTION
  // AND WORTH MORE THAN THE FINDING ABOVE IT. The first draft of this block said a skipped row would
  // be red in `goldenSaves.test.ts`; it would not have been, because that file asserted nothing about
  // `assets` whatsoever. MEASURED: the mutation that makes this loop skip every save's first row came
  // in at 3 RED, all three in the crafted file, with the whole 78-fixture corpus green beside them.
  // The per-fixture walk now carries the assertion and the same arm is 16 RED. So the rule the v77
  // note states survives in a sharper form: **a step that writes into a row writes its own witness,
  // and «a fixture happens to hold one» is not a witness until something reads it.**

  // ⭐⭐⭐ v78 – ONE BUMP, THREE CUSTOMERS (round 42 #35, round 41 #22, round 42 #45's sparring keys).
  // The whole reading of this step is in `SAVE_SCHEMA_VERSION`'s own block in world/state.ts; what
  // belongs HERE is why each literal is exactly true, and one warning about the third.
  //
  //   `composureBonus = 0`   – ⭐ ZERO IS THE IDENTITY AND NOT A PLACEHOLDER FOR ONE (v77's
  //                            `spotlightHabituation` note, one rung down, in its own situation).
  //                            The field is HEADROOM ABOVE her rolled ceiling, bought by seasons of
  //                            psychologist work on the nerve focus. A career that predates the
  //                            mechanic has been carried nowhere above its ceiling, because there
  //                            was nothing that could carry it: at 0 `composureCeilingOf` returns
  //                            `potential.composure` to the bit and `growWeek` is byte-identical to
  //                            every week this engine has grown since v25. The migration is not «she
  //                            acquires a bonus»; it is «nothing has ever taken her past her own
  //                            ceiling», written down for the first time.
  //   `sparringHired = false` – the seat did not exist, so nobody was ever hired into it.
  //   `sparringRung = 1`      – the DEFAULT rung, MEANINGLESS UNTIL HIRED, which is v59's masseur
  //                            dial and v76's psychologist rung quoted rather than re-argued: a dial
  //                            has to read something, and the shipped default is the only answer
  //                            that invents no decision the family never made.
  //   `entries = []` per row  – «this career recorded no purchases». Exactly true, and the one
  //                            back-fill in this step that had a tempting alternative: ONE entry
  //                            reconstructed from `boughtWeek` + `paidCents`. Round 41 #22 refused
  //                            it with the measurement in hand – `paidCents` is a blended net figure
  //                            that a top-up adds to and a part sale scales down, so on any holding
  //                            that ever moved, the reconstructed mark would print a sum the family
  //                            never paid in any single week. An empty list draws no mark, and it
  //                            draws none because there is none.
  //
  // ⚠⚠ AND THE SPARRING PAIR IS A SCHEDULING DECISION, NOT A HALF-BUILT FEATURE. Nothing on this
  // tree reads `sparringHired` or `sparringRung`, and the seat did NOT land in this round: bundle 13
  // stopped on two missing things and was right to. `world.form` does not exist – the RHYTHM channel
  // the seat's whole effect cuts ships in wave F1, which never shipped – so a seat built here would
  // cut a drift that does not drift; and the owner's 15.09 travel override («у остальных есть галочка
  // ездит») needs a third key, `sparringTravels`, which this version was scoped before he gave it.
  // The two keys stay because they are correct and a migration is forever. Said here as well as in
  // state.ts because THIS is where the next reader of an unused key will be standing.
  //
  // ⚠ `??=` AND NEVER `||=`, v76's and v77's rule for the identical reason: `sparringHired ||= false`
  // is a no-op that looks like a write, and `composureBonus ||= 0` would overwrite a live 0-shaped
  // value. ⚠ AND `entries` TAKES A PLAIN `??=` ON A CAST ROW rather than an `Array.isArray` guard on
  // the row's own field, because the field is REQUIRED on the shipped type – the `Partial<OwnedAsset>`
  // cast is v77's `Partial<LoveEpisode>` and v33's `terms` cast, third time, same courtesy: it says
  // «this row predates this field», which is precisely what a migration is looking at.
  //
  // ⚠ IDEMPOTENT AND DRAW-FREE: three `??=` on world keys and one per asset row, gated on `v === 77`,
  // writing literals and a fresh empty array. No sub-stream is reached on this path, so MAIN cannot
  // move and the frozen capture (41550 / e6b0c709) is untouched by construction. Full move:
  // `SAVE_SCHEMA_VERSION` in world/state.ts, this step, tests/fixtures/saves/v78.json, the e2e
  // fixtures, and the mechanically-checked schema sentence in docs/context/saves-and-worker.md.
  if (v === 77) {
    save.composureBonus ??= 0
    save.sparringHired ??= false
    save.sparringRung ??= 1
    for (const owned of Array.isArray(save.assets) ? (save.assets as Partial<OwnedAsset>[]) : []) {
      if (!owned || typeof owned !== 'object') continue
      owned.entries ??= []
    }
    v = 78
  }

  // ⭐⭐⭐ v79 – ONE BUMP, TWO CUSTOMERS (the chemistry wave C1, and round 42 #48's third sparring
  // key). The whole reading of this step is in `SAVE_SCHEMA_VERSION`'s own block in world/state.ts;
  // what belongs HERE is why each literal is exactly true, and one warning about this version that
  // the four before it did not need.
  //
  //   `coachPairs = {}`          – ⭐ «SHE HAS WORKED WITH NOBODY», AND IT IS EXACTLY TRUE RATHER THAN
  //                                A PLACEHOLDER. The map is SPARSE by design – a row is written on
  //                                the first week she trains with that man and never before – so an
  //                                empty map is not «no data about her relationships», it is the
  //                                complete and correct statement that a career which predates the
  //                                mechanic accrued nothing with anybody, because there was nothing
  //                                to accrue. ⚠ AND THE TEMPTING ALTERNATIVE IS REFUSED FOR A REASON
  //                                THE SPEC ARGUES ITSELF: a row could have been reconstructed for
  //                                `coachId` with a chemistry back-dated from the weeks he has been
  //                                hired. That would invent a history the save does not hold – the
  //                                level is PATH-DEPENDENT on results and on her state, neither of
  //                                which the weeks-hired count knows – and it would hand a loaded
  //                                career a relationship it never lived through. An empty map costs
  //                                the resumed career the seasons it never had, which is the honest
  //                                half of the trade and the only one that is true.
  //   `sparringTravels = false`  – the seat did not exist, so nobody was in it and nobody was
  //                                travelling. `sparringHired`'s own v78 answer, quoted rather than
  //                                re-argued.
  //
  // ⚠⚠ AND THIS IS THE FIRST VERSION SINCE v78 WHOSE MECHANIC IS REACHABLE IN A FROZEN CAREER, which
  // is the warning. v75/v76/v77 shipped seats with no reader; v78 shipped one with a reader that no
  // frozen career could reach (`walkFrozenCareer` already asserts `psychologistHired === false`).
  // Chemistry is different in kind: EVERY frozen career hires a coach, so every one of them now has
  // a relationship, and the eighteen constants move for a REASON rather than by a key append. The
  // protocol in tests/coachTravelEdgeFixtures.ts's header governs and was followed – the per-key diff
  // FIRST, the control built as this wave's own change neutralised IN PLACE, and the re-stamp
  // carrying a dated note. A version that moves a frozen hash without that record is the one thing
  // that apparatus exists to stop.
  //
  // ⚠ `??=` AND NEVER `||=`, v76's / v77's / v78's rule for the identical reason: `sparringTravels
  // ||= false` is a no-op that looks like a write, and `coachPairs ||= {}` would overwrite a live
  // empty-but-present map on a re-run. ⚠ AND THE MAP IS NOT WALKED, unlike v77's episodes and v78's
  // asset rows: there is nothing inside it to back-fill, because on every save reaching this step
  // there is nothing inside it at all.
  //
  // ⚠ IDEMPOTENT AND DRAW-FREE: two `??=` on world keys, gated on `v === 78`, writing a literal and a
  // fresh empty object. No sub-stream is reached on this path, so MAIN cannot move and the frozen
  // capture (41550 / e6b0c709) is untouched by construction. Full move: `SAVE_SCHEMA_VERSION` in
  // world/state.ts, this step, tests/fixtures/saves/v79.json, the e2e fixtures, the peel rung in
  // tests/coachTravelEdgeFixtures.ts, and the mechanically-checked schema sentence in
  // docs/context/saves-and-worker.md.
  if (v === 78) {
    save.sparringTravels ??= false
    save.coachPairs ??= {}
    v = 79
  }

  // ⭐⭐⭐ v79 -> v80: WAVE F1, HER FORM (docs/specs/the-form-and-the-sparring-2026-09.md §1 and §6).
  // ONE key, ONE customer, and the narrowest step this ladder has taken since v70.
  //
  //   `form = 0`  – ⭐ NEUTRAL, AND IT IS THE IDENTITY RATHER THAN A PLACEHOLDER FOR ONE (v78's
  //                 `composureBonus = 0` rule, quoted because the argument transfers exactly). 0 is
  //                 not «we do not know how she is playing»: the number is 0-CENTRED, so 0 IS «she
  //                 is exactly the player her results say she is», which is the true and complete
  //                 statement about a career that predates the mechanic. At 0 `formComposureDelta`
  //                 returns an exact 0 and `kidMatchPlayerFor` takes the untouched early return, so
  //                 a resumed save plays byte-identically until a match or a gap moves her.
  //
  // ⚠⚠ AND THE TEMPTING ALTERNATIVE IS REFUSED FOR v79's OWN REASON, one version on: form could have
  // been back-dated off the results ledger the save still holds. It could not, honestly – `results`
  // prunes at 52 weeks, the residual needs the PRE-MATCH probability and therefore both players'
  // snapshots, and the rhythm channel needs a gap history the pruned ledger cannot supply. A
  // reconstruction would invent a slump the career never lived through. 0 costs the resumed career
  // the form it never had, which is the honest half of the trade and the only one that is true.
  //
  // ⚠⚠ THE MECHANIC IS REACHABLE IN A FROZEN CAREER, exactly as v79's chemistry was and unlike
  // v75-v78's seats: every frozen career plays matches and has matchless weeks, so every one of them
  // now carries form into its own results and the constants move for a REASON rather than by a key
  // append. The protocol in tests/coachTravelEdgeFixtures.ts's header governs and was followed – the
  // per-key diff FIRST (`tools/frozen-key-diff.ts`), the control built as this wave's own change
  // neutralised IN PLACE, and the re-stamp carrying a dated note.
  //
  // ⚠ `??=` AND NEVER `||=`, v76's / v77's / v78's / v79's rule for the identical reason, and this
  // key is the sharpest case the rule has had: `form ||= 0` is not merely a no-op that looks like a
  // write, it would silently overwrite a live 0 on a re-run – and 0 is the value MOST careers hold.
  //
  // ⚠ IDEMPOTENT AND DRAW-FREE: one `??=` on one world key, gated on `v === 79`, writing a literal.
  // No sub-stream is reached on this path, so MAIN cannot move and the frozen capture
  // (41550 / e6b0c709) is untouched by construction. `seed:form:<week>` stays RESERVED and unused
  // (O4). Full move: `SAVE_SCHEMA_VERSION` in world/state.ts, this step,
  // tests/fixtures/saves/v80.json, the e2e fixtures, the peel rung in
  // tests/coachTravelEdgeFixtures.ts, and the mechanically-checked schema sentence in
  // docs/context/saves-and-worker.md.
  if (v === 79) {
    save.form ??= 0
    v = 80
  }

  // ⭐⭐⭐ v81 – ROUND 44, `LifeBeatRecord.frame`. `docs/specs/the-frame-pool-2026-09.md`'s third
  // mechanical ruling: «the frame must not change after a save, a reload, or the array growing».
  //
  //   · `frame` – the id of the delivery frame a `'small-talk'` beat was raised in. ON THE ROW, not
  //     on the world, and therefore **NOT BACK-FILLED**: there is no value this step could write that
  //     would be true. Nothing drew a frame before this version, so the honest state of every
  //     historical row is that it has none, and `smallTalkFrameOf` renders such a row with the FIRST
  //     line of its presence's pool – `kettle` at home, `call-middle` on a call – which are exactly
  //     the two frames the shipped catalogue wrapped `practice-clicked` in. A row already in a save
  //     reads back byte-identically to what it showed him.
  //
  // ⚠⚠ SO THIS STEP WRITES NOTHING, AND THAT IS THE DESIGN RATHER THAN AN OVERSIGHT. The precedent is
  // the house rule quoted on `LifeBeatRecord.heard` and on `pendingTournament.masseurThere?`: an
  // optional key whose ABSENCE is a true statement about every older row needs no back-fill. What it
  // needs – and what `heard` did not – is a VERSION, because a derived frame cannot survive the pool
  // growing and this one is read back rather than re-derived. The bump is the whole of the move; the
  // body is a no-op by construction and could not be otherwise without inventing a scene she was
  // never in.
  //
  // ⚠ NO `??=` HERE BECAUSE THERE IS NO WORLD KEY TO DEFAULT. A loop over `save.lifeLog` writing
  // `row.frame ??= 'kettle'` was the tempting alternative and is REFUSED: it would stamp a roof scene
  // onto rows raised from a dormitory, turning «this row predates the pool» into a false claim about
  // where she was standing. The read-side fallback knows the presence; a migration does not.
  //
  // ⚠ IDEMPOTENT AND DRAW-FREE: gated on `v === 80`, writing nothing at all. No sub-stream is reached
  // on this path, so MAIN cannot move and the frozen capture (41550 / e6b0c709) is untouched by
  // construction. Full move: `SAVE_SCHEMA_VERSION` in world/state.ts, this step,
  // tests/fixtures/saves/v81.json, the e2e fixtures, the peel rung in
  // tests/coachTravelEdgeFixtures.ts, and the mechanically-checked schema sentence in
  // docs/context/saves-and-worker.md.
  if (v === 80) {
    v = 81
  }

  // ⭐⭐⭐ v82 – ROUND 42 #51, RULED 17.09 IN ROUND 44: `coachDeal`, the agreed weekly figure written
  // down (`docs/specs/the-coachs-raise-2026-09.md`). The owner, having watched his coach's price fall
  // 2.2k -> 1.8k across a season that went well: «мне кажется это не корректно»; and on the fix:
  // «"зафиксировать при найме и пусть просит, как массажист" – верно».
  //
  //   · `coachDeal` – the contract with the man on the payroll: his agreed LABOUR rate above the
  //     court, the week it was struck, the marks the next annual ask is judged against, and the
  //     residual banked since. `null` when nobody is hired.
  //
  // ⚠⚠ `null` IS THE BACK-FILL AND IT IS A LITERAL, which is this file's own standing rule kept
  // rather than argued around: a shipped migration must never write a value derived from `ECONOMY`,
  // because a later retune would then change what an old save is given. `null` is also TRUE of every
  // save ever written – nobody has agreed a figure in writing, because until this version there was
  // nowhere to write one.
  //
  // ⭐ AND THE FIRST TICK SETTLES IT, WHICH IS WHY THE LITERAL COSTS THE FAMILY NOTHING.
  // `settleCoachDeal` runs inside `resolveBaseCosts` on every week; on the first week after this
  // upgrade it meets a hired coach with no contract and writes one at the market's own quote – the
  // exact cents that same till was about to charge, so the bill does not move on the upgrade week.
  // ⚠ It dates the deal from `coachSinceWeek`, the ledger's own tagged record of when the
  // arrangement began, so a family three years into a partnership keeps its anniversary rather than
  // starting a new clock. The MARKS are taken at the settle week, because today is all a migrating
  // save can honestly know, and the first ask after an upgrade therefore reads a short year. Stated
  // here rather than left for a later reader to wonder at.
  //
  // ⚠ IDEMPOTENT AND DRAW-FREE: gated on `v === 81`, writing one literal. No sub-stream is reached on
  // this path, so MAIN cannot move and the frozen capture (41550 / e6b0c709) is untouched by
  // construction. Full move: `SAVE_SCHEMA_VERSION` in world/state.ts, this step,
  // tests/fixtures/saves/v82.json, its row in tests/fixtures/saves/README.md, the e2e fixtures, the
  // peel rung in tests/coachTravelEdgeFixtures.ts, and the mechanically-checked schema sentence in
  // docs/context/saves-and-worker.md.
  if (v === 81) {
    save.coachDeal ??= null
    v = 82
  }

  // ⭐⭐⭐ v83 – THE WEDDING, WAVE 7 (life/wave-7 T1; `docs/plans/life-wave-7-builder-2026-09.md` §2).
  // NOTHING ON THE WORLD, AND TWO FIELDS ON EVERY `LoveEpisode` ROW – the second per-row walk over
  // `loveEpisodes` this ladder has taken, and v77's step above is the precedent it imitates down to
  // the guard and the cast.
  //
  //   `latchedWeek = null`  – no wedding ever happened on this row, and that is EXACTLY TRUE rather
  //                           than a bargain: until this version there was no wedding to reach, so
  //                           null is the complete statement about every episode ever persisted.
  //                           ⚠ NOT «week 0»: a latch is a date, and 0 is a real week.
  //   `partnerName = null`  – nobody was ever named. The naming pass arrives WITH this version
  //                           (`partnerNameFor`, at the engagement beat), so no historical row can
  //                           hold a name and readers fall back to the unnamed phrasing they use
  //                           today («them» – the schema persisted no name before this on purpose,
  //                           see the v74 note on the type).
  //
  // ⚠⚠ THE CORPUS FINALLY WITNESSES A PER-ROW WALK, WHICH THE STANDING NOTE ABOVE v78 SAID IT COULD
  // NOT – re-measured rather than inherited, as that note demands. All 83 fixtures below v83 still
  // carry `loveEpisodes: []` (the loop runs zero times on every one of them), and v83.json is the
  // FIRST golden save generated from a probe career that HOLDS episode rows – so the corpus loop in
  // tests/goldenSaves.test.ts now reads the two fields off real rows, and the crafted witness (a
  // v82 payload carrying a live row and an ended one, with the mutation arm) is
  // tests/wave7-wedding-schema.test.ts §A. «A step that writes into a row writes its own witness.»
  //
  // ⚠ `??=` AND NEVER `||=`, v76's / v77's rule for the identical reason, and `latchedWeek` is the
  // sharp case: a live week-0-shaped latch is a value `||=` would clobber and `??=` keeps. ⚠ THE
  // GUARD AND THE CAST ARE v77's OWN (v33's `terms` loop, third time): `Array.isArray` because a
  // hand-built probe world may carry nothing here, `Partial<LoveEpisode>` because both fields are
  // REQUIRED on the shipped type and `??=` on a required field is a compile error – the cast says
  // «this row predates these fields», which is precisely what a migration is looking at.
  //
  // ⚠ IDEMPOTENT AND DRAW-FREE: two `??=` per row, gated on `v === 82`, writing literals. No
  // sub-stream is reached on this path, so MAIN cannot move and the frozen capture (41550 /
  // e6b0c709) is untouched by construction. Full move: `SAVE_SCHEMA_VERSION` in world/state.ts,
  // this step, tests/fixtures/saves/v83.json, its row in tests/fixtures/saves/README.md, the e2e
  // fixtures, the peel rung in tests/coachTravelEdgeFixtures.ts, and the mechanically-checked
  // schema sentence in docs/context/saves-and-worker.md.
  if (v === 82) {
    for (const episode of Array.isArray(save.loveEpisodes) ? (save.loveEpisodes as Partial<LoveEpisode>[]) : []) {
      if (!episode || typeof episode !== 'object') continue
      episode.latchedWeek ??= null
      episode.partnerName ??= null
    }
    v = 83
  }

  // ⭐⭐⭐ v84 – THE ALBUM's ONE SCHEMA MOVE (docs/specs/the-album-2026-09.md §3, his ruling of 19.09,
  // path (а)): `prologueTrace`, the childhood's own record – the compact slice of the finished
  // `PrologueRun` (picks, entries, opens) that the handover used to throw away, written once at
  // `createWorld` from the handover's `trace` and read by nothing weekly (the album assembles on
  // demand).
  //
  // ⚠⚠ `null` IS THE BACK-FILL AND IT IS EXACTLY TRUE RATHER THAN A BARGAIN – his own word on the
  // missing history: «это не страшно». No save written before this version kept a childhood's
  // record past the handover, and a wizard career never walked one at all; for both, «no record» is
  // the complete statement, and the album's first chapter honestly does not exist for them. The
  // tempting reconstruction – re-deriving a run off the career's seed – is refused for v80's own
  // reason one step up: the run is the PLAYER's walk through the nine cards, not a function of the
  // seed, so there is no value this step could write that would be true.
  //
  // ⚠ `??=` AND NEVER `||=`, the standing rule of every step above – and here the difference is a
  // record: a live trace is an object, which `||=` would keep too, but the rule is kept as a rule
  // rather than re-derived per step (tests/album-trace-schema.test.ts carries the mutation arm).
  //
  // ⚠ IDEMPOTENT AND DRAW-FREE: one `??=` on one world key, gated on `v === 83`, writing a literal.
  // No sub-stream is reached on this path, so MAIN cannot move and the frozen capture (41550 /
  // e6b0c709) is untouched by construction. Full move: `SAVE_SCHEMA_VERSION` in world/state.ts,
  // this step, tests/fixtures/saves/v84.json, its row in tests/fixtures/saves/README.md, the e2e
  // fixtures, the peel rung in tests/coachTravelEdgeFixtures.ts, and the mechanically-checked
  // schema sentence in docs/context/saves-and-worker.md.
  if (v === 83) {
    save.prologueTrace ??= null
    v = 84
  }

  // ⭐⭐⭐ v85 – THE PREGNANCY AND THE RETURN, WAVE 8 T1 (`docs/plans/life-wave-8-builder-2026-09.md`
  // §2 T1; the design `docs/plans/the-wedding-and-the-children.md` §5, steps W3+W4). TWO keys:
  // `pregnancy`, the one she is carrying or nothing, and `children`, the born – append-only rows,
  // one per birth, on the WORLD rather than on the pregnancy because the pregnancy is cleared at the
  // birth and a child recorded only there is a child recorded nowhere (§0's own delta).
  //
  // ⭐⭐⭐ AND A THIRD KEY, ADDED TO THIS SHIPPED-ON-THIS-BRANCH STEP AFTER GATE 2 (20.09, the
  // architect's ruling – task T2½ piece 1): `comeback`, the week she came back and the freeze she
  // came back with, which T6 writes and nothing else ever will. It is a third key on THIS step and
  // not a v85 -> v86 rung of its own, and the licence is a single fact: NOTHING HAS SHIPPED. v85
  // exists only on `life/wave-8`, no save in the world holds it, and §0's «this wave takes 85» – the
  // sentence the owner read – stays true. ⚠⚠ THAT IS A LICENCE FOR THIS STEP AND FOR NOTHING ELSE,
  // and it is written here so nobody reads it as a general permission: every step ABOVE this line is
  // shipped, is in the hands of real saves, and invariant 3's «never edit a shipped one» binds it
  // absolutely. The test of whether a step may be edited is not «is it recent» – it is «can a save
  // in the world have walked it», and for every rung but this one the answer is yes.
  //
  // ⚠⚠ THE BACK-FILLS ARE EXACTLY TRUE AND NOT BARGAINS, AND THIS IS `loveEpisodes`'s v72 ARGUMENT
  // RATHER THAN `prologueTrace`'s v84 ONE ONE STEP UP. There, a real childhood had been walked and
  // thrown away, and the note had to explain why reconstructing it was refused. Here there is
  // nothing a reconstruction could even be tempted by: no save written before this version could
  // hold a pregnancy or a child, because there were none to hold – the mechanic arrives WITH this
  // version. «Not expecting» and «no children» are therefore the complete and exact statement about
  // every career in the corpus, and no evidence anywhere in a save could say otherwise. The third
  // back-fill is the same sentence a third time and if anything plainer: «she never paused and never
  // came back» is exactly true of a career that could not have paused.
  //
  // ⚠ `??=` AND NEVER `||=`, the standing rule of every step above – and the v84 step's own honesty
  // is owed here too rather than an invented bite. On THIS step's data the two are INDISTINGUISHABLE:
  // a live pregnancy is an object and an existing `children` list is an array, both truthy, so `||=`
  // would keep them as well, and the only falsy value either key can legitimately hold (`pregnancy:
  // null`) is exactly what the back-fill writes anyway. The rule is kept as a RULE rather than
  // re-derived per step, because the step that finally needs it should not be the one discovering it.
  // `comeback` is a third object-or-null and changes none of that arithmetic.
  //
  // ⚠⚠ THE ARM THAT IS REAL HERE IS `=`, NOT `||=`, and it is the one the mutation ledger measures:
  // a plain assignment CLOBBERS a pregnancy a save is carrying, and **the golden corpus cannot see
  // it** – every one of the 86 fixtures back-fills, so the keep-branch never executes and all of §A
  // stays green under the mutation. tests/wave8-pregnancy-schema.test.ts §B crafts the payload that
  // does see it (2 RED per key, measured), and it has to craft one because on this tree no engine run
  // produces a world with a pregnancy in it.
  //
  // ⚠ IDEMPOTENT AND DRAW-FREE: three `??=` on three world keys, gated on `v === 84`, writing three
  // literals. No sub-stream is reached on this path, so MAIN cannot move and the frozen capture
  // (41550 / e6b0c709) is untouched by construction. `spiritShock.kind`'s widening to
  // `'breakup' | 'postpartum'` rides this same version and needs NO step at all – adding a union
  // member cannot invalidate a stored value, and nothing has ever written the new one.
  //
  // Full move: `SAVE_SCHEMA_VERSION` in world/state.ts, this step, tests/fixtures/saves/v85.json,
  // its row in tests/fixtures/saves/README.md, the e2e fixtures, the peel rung in
  // tests/coachTravelEdgeFixtures.ts, and the mechanically-checked schema sentence in
  // docs/context/saves-and-worker.md.
  if (v === 84) {
    save.pregnancy ??= null
    save.children ??= []
    save.comeback ??= null
    v = 85
  }

  // ⭐⭐⭐ v85 -> v86 – THE DYNASTY (wave 10, docs/specs/the-dynasty-2026-09.md §3). ONE KEY:
  // `dynasty`, the record of whose daughter she is, back-filled `null`.
  //
  // ⚠⚠ THE BACK-FILL IS EXACTLY TRUE AND NOT A BARGAIN, and it is the PLAINEST case this ladder has:
  // every save in the world is a generation-zero career, because until this version the game could
  // not create any other kind. There is no lost fact here for a reconstruction to be tempted by –
  // `loveEpisodes`'s v72 argument rather than `prologueTrace`'s v84 one – and «this career began no
  // line» is the complete statement about all of them.
  //
  // ⚠ `??=` AND NEVER `||=`, the standing rule of every step above. On this step's data the two are
  // again indistinguishable (a real record is an object and therefore truthy, and the only falsy
  // value the key can legitimately hold is the `null` the back-fill writes anyway), and the rule is
  // kept as a RULE for the same reason v85's block states: the step that finally needs it should not
  // be the one discovering it. The arm that IS real here is `=`, which would clobber a record a save
  // is carrying – tests/wave10-handover.test.ts §D crafts the payload that sees it, because no
  // fixture in the golden corpus can.
  //
  // ⚠ IDEMPOTENT AND DRAW-FREE: one `??=` on one world key, gated on `v === 85`, writing one literal.
  // No sub-stream is reached on this path, so MAIN cannot move and the frozen capture
  // (41550 / e6b0c709) is untouched by construction.
  //
  // Full move: `SAVE_SCHEMA_VERSION` in world/state.ts, this step, tests/fixtures/saves/v86.json, its
  // row in tests/fixtures/saves/README.md, the e2e fixtures, the peel rung in
  // tests/coachTravelEdgeFixtures.ts, and the mechanically-checked schema sentence in
  // docs/context/saves-and-worker.md.
  if (v === 85) {
    save.dynasty ??= null
    v = 86
  }

  // ⭐⭐⭐ v86 -> v87 – THE WEIGHT (wave 11, docs/specs/the-weight-2026-09.md §1/§2). THREE WORLD
  // KEYS AND ONE FIELD INSIDE A NULLABLE RECORD – the first step in this ladder that has to reach
  // into `pregnancy`, and the second after v77's `loveEpisodes` rows that reaches inside anything.
  //
  // ⚠⚠ `weightEnabled` BACK-FILLS **`false`** AND THAT IS A RULING, NOT A DEFAULT (22.09, question
  // 1): «nobody asked a migrated save at creation, and the weight does not arrive uninvited in a
  // career's middle – the settings row is the door for a player who wants it». ⚠ SO THIS STEP IS
  // THE ONE PLACE IN THE LADDER WHERE THE BACK-FILL AND `createWorld`'s LITERAL ANSWER DIFFERENT
  // QUESTIONS: the literal carries what the creation ask answered, this carries what nobody was
  // asked. v85's and v86's blocks both say «the same literal, and for the same reason rather than by
  // coincidence»; here the agreement IS the coincidence, and the reason is written down instead.
  //
  // ⚠ THE TWO LISTS BACK-FILL `[]` AND THAT ONE IS EXACTLY TRUE – `children`'s v85 argument verbatim:
  // no save written before this version could hold a loss or a bereavement, because the mechanic
  // arrives with the version and there was nothing to hold.
  //
  // ⚠⚠ `conceivedWeek` BACK-FILLS AS `announcedWeek`, AND IT IS THE **PRE-WINDOW TRUTH** RATHER
  // THAN A RECONSTRUCTION. Before this version the announcement WAS the conception – that is the
  // research's finding about `termWeeks: 31`, written at the constant – so this line states what
  // such a save has always meant rather than inventing a window it never had. `loveEpisodes`'s v72
  // argument and emphatically not `prologueTrace`'s v84 one. ⚠ AND IT MOVES NO DATE: `dueWeek` and
  // `pausesWeek` are PERSISTED (`PregnancyState`'s own law), so a career already carrying a
  // pregnancy is born, paused and due on exactly the weeks it was before the migration ran.
  //
  // ⚠ `??=` AND NEVER `||=`, the standing rule of every step above. Here the arm is REAL for the
  // first time in three versions: `weightEnabled` is a BOOLEAN, so `||=` would overwrite a stored
  // `false` – the commonest value the key can hold – with `false` again today and with whatever a
  // later author typed tomorrow. `??=` cannot. `pregnancyLossWeeks` has the same hazard through an
  // empty array's truthiness going the other way.
  //
  // ⚠ IDEMPOTENT AND DRAW-FREE: four `??=`, gated on `v === 86`, writing literals and one number
  // already in the save. No sub-stream is reached on this path, so MAIN cannot move and the frozen
  // capture (41550 / e6b0c709) is untouched by construction. `spiritShock.kind`'s widening to
  // `'breakup' | 'postpartum' | 'loss' | 'bereavement'` rides this same version and needs NO step –
  // v85's own sentence about `'postpartum'`, twice over.
  //
  // Full move: `SAVE_SCHEMA_VERSION` in world/state.ts, this step, tests/fixtures/saves/v87.json, its
  // row in tests/fixtures/saves/README.md, the e2e fixtures, the peel rung in
  // tests/coachTravelEdgeFixtures.ts, and the mechanically-checked schema sentence in
  // docs/context/saves-and-worker.md.
  if (v === 86) {
    save.weightEnabled ??= false
    save.pregnancyLossWeeks ??= []
    save.bereavementWeeks ??= []
    // ⚠ THE CAST IS `Partial<PregnancyState>`'s JOB, v77's `Partial<LoveEpisode>[]` courtesy one
    // shape over: `conceivedWeek` is REQUIRED on the shipped type, and `??=` on a required field is
    // a compile error rather than a no-op.
    const pregnancy = save.pregnancy as Partial<PregnancyState> | null | undefined
    if (pregnancy) pregnancy.conceivedWeek ??= pregnancy.announcedWeek
    v = 87
  }

  // ⭐⭐⭐ v87 -> v88 – THE PARTING (wave 12, docs/specs/the-parting-2026-09.md §8). **THE FIRST STEP
  // IN THIS LADDER THAT WRITES NOTHING AT ALL**, and the emptiness is the statement rather than an
  // oversight, which is why it is a step and not a silence.
  //
  // THREE UNION WIDENINGS, NO NEW FIELD ANYWHERE: `SpiritShockKind` gains `'divorce'`,
  // `MilestoneType` gains `'divorce'` and `LifeBeatKind` gains `'divorced'`. v85's block states the
  // rule these three inherit, in its own words: «adding a union member cannot invalidate a stored
  // value, and nothing has ever written the new one». There it was a sentence about one member
  // riding a step that had three `??=` to do anyway; here it is the WHOLE step, so it is written
  // out where a reader looking for the v88 back-fill will look for it.
  //
  // ⚠⚠ AND THERE IS NOTHING TO WALK **EVEN THOUGH THE DIVORCE ALREADY HAPPENED** – the one line
  // that keeps this step from looking like laziness. A latched episode has been able to end since
  // v83 (`rollEnds` × `ECONOMY.wedding.latchEndFactor`), so a v87 save really can be carrying a
  // marriage that ended: `latchedWeek !== null` and `endedWeek !== null` on the same row. What it
  // carries for it is `spiritShock.kind === 'breakup'`, a `'ended'` row in the `lifeLog`, an
  // `'ended'` feed row and no album line – because that is what the game DID when that week was
  // played. A back-fill would re-label a career's history to match a wave that was not running
  // when it was lived, which is `prologueTrace`'s v84 refusal («never invent a fact the save never
  // held») applied to a fact the save held DIFFERENTLY rather than not at all.
  //
  // ⚠ THE NEW KINDS ARE THEREFORE FORWARD-ONLY BY CONSTRUCTION: the latched branch in
  // `world/lifeBeat.ts` §8 is the one writer of all three, so only an ending played on v88 or later
  // can produce one. `tests/wave12-parting.test.ts` §A crafts the v87 payload and asserts this step
  // leaves every byte of it alone except `schemaVersion`.
  //
  // ⚠ IDEMPOTENT AND DRAW-FREE TRIVIALLY: no statement, no sub-stream, no world key touched, so
  // MAIN cannot move and the frozen capture (41550 / e6b0c709) is untouched by construction.
  //
  // Full move: `SAVE_SCHEMA_VERSION` in world/state.ts, this step, tests/fixtures/saves/v88.json,
  // its row in tests/fixtures/saves/README.md, the e2e fixtures, and the mechanically-checked
  // schema sentence in docs/context/saves-and-worker.md. ⚠ NO PEEL RUNG in
  // tests/coachTravelEdgeFixtures.ts – with no key appended there is nothing for a rung to remove,
  // and `PRE_V88` records that as a measured identity instead.
  if (v === 87) {
    v = 88
  }

  // ⭐⭐⭐ v88 -> v89 – THE STUDENT CABINET ON THE HANDOVER (the college scene, T4;
  // docs/specs/the-college-scene-2026-09.md §4.2). ONE FIELD,
  // `dynasty.motherCareer.collegeTitles`, and **THE FIRST BACK-FILL IN THIS LADDER THAT REACHES TWO
  // LEVELS DEEP INSIDE A NULLABLE RECORD** – v87's `pregnancy.conceivedWeek` is one deep and is the
  // precedent for the CAST below rather than for the depth.
  //
  // ⚠⚠ THE GUARD IS THE STATEMENT: `if (dynasty)`, so **only a save carrying a non-null `dynasty`
  // is touched, and a null one is left exactly null**. A career with no line behind it has nothing
  // to back-fill – the absence of a mother is a FACT about that career, not a missing default – and
  // growing it an empty record here would invent a dynasty every generation-zero save never had.
  // ⭐ WHICH ONE IT IS, MEASURED AND NOT GUESSED: **every one of the 89 golden fixtures carries
  // `dynasty: null`** (the only producer of a real record is the ending's door, and taking it builds
  // a NEW world at the current version), so the WRITING branch is unreachable from the corpus. It is
  // crafted in `tests/college-scene.test.ts` §B, on `tests/wave10-handover.test.ts` §D's own
  // precedent and for its own reason: a step the corpus cannot execute is a step the corpus cannot
  // check.
  //
  // ⚠ `0` IS THE HONEST COUNT AND NOT A PLACEHOLDER, which is the one thing that makes this a
  // back-fill rather than a reconstruction. A save written before this version never counted her
  // student championships – but it never counted them because the field did not exist, and what it
  // recorded of her college years is `world.college.years` on a career THAT SAVE NO LONGER HOLDS:
  // the mother's save is a different file, and may be gone. So the count cannot be recovered and
  // must not be invented (`prologueTrace`'s v84 refusal – «never invent a fact the save never
  // held»); 0 is what «no student title is claimed» spells.
  //
  // ⚠ `??=` AND NEVER `||=`, the standing rule of every step above, and here the arm is REAL: 0 is
  // the commonest value this key can hold and `||=` would overwrite a stored 0 with 0 today and with
  // whatever a later author typed tomorrow. `??=` cannot.
  //
  // ⚠ IDEMPOTENT AND DRAW-FREE: one `??=` gated on `v === 88`, writing a literal. No sub-stream is
  // reached on this path, so MAIN cannot move and the frozen capture (41550 / e6b0c709) is untouched
  // by construction.
  //
  // Full move: `SAVE_SCHEMA_VERSION` in world/state.ts, this step, tests/fixtures/saves/v89.json,
  // its row in tests/fixtures/saves/README.md, the e2e fixtures, and the mechanically-checked schema
  // sentence in docs/context/saves-and-worker.md. ⚠ NO PEEL RUNG in
  // tests/coachTravelEdgeFixtures.ts – every frozen career carries `dynasty: null`, so the serialised
  // world gains no key and there is nothing for a rung to remove; `PRE_V89` records that as a
  // measured identity instead.
  if (v === 88) {
    // ⚠ THE CAST IS v87's `Partial<PregnancyState>` COURTESY ONE LEVEL DEEPER, AND IT COULD NOT TAKE
    // v87's SHAPE – measured, not chosen. `collegeTitles` is REQUIRED on the shipped type, so `??=`
    // on it is a compile error rather than a no-op; but `Partial<DynastyRecord['motherCareer']>` does
    // NOT fix that here, because this record is `readonly` all the way down (`DynastyHandover`'s own
    // law – the wire object must not be mutable) and `Partial` keeps the modifier: vue-tsc answered
    // «Cannot assign to 'collegeTitles' because it is a read-only property». So the shape is spelled
    // inline and MUTABLE – and it still reads its type off the declaration rather than typing
    // `number`, so a field that changed type could not pass through here unnoticed. `PregnancyState`
    // is engine-internal and carries no `readonly`, which is why v87 did not meet this.
    const dynasty = save.dynasty as
      | { motherCareer?: { collegeTitles?: DynastyRecord['motherCareer']['collegeTitles'] } }
      | null
      | undefined
    if (dynasty?.motherCareer) dynasty.motherCareer.collegeTitles ??= 0
    v = 89
  }

  // ⭐⭐⭐ v89 -> v90 – THE LISTING (the secondary market, S2; docs/specs/secondary-market-2026-09.md §2a and §2i).
  // TWO OPTIONAL FIELDS ON `OwnedAsset` – `listedWeek?` and `lastListing?: { endedWeek, exposedWeeks }` – AND **THIS STEP
  // WRITES NOTHING: IT IS THE VERSION STEP, THE SECOND ONE WITH NO BODY** (v88's three union widenings were the first;
  // v89 at least had a `??=` to run). Here the fields are OPTIONAL and their absence is the exact truth.
  //
  // ⚠⚠ THERE IS NO BACK-FILL BECAUSE THERE IS NOTHING TRUE TO BACK-FILL. Before this version nothing in the world was for
  // sale by letter, so an absent `listedWeek` says «not on the market» and an absent `lastListing` says «no ad has ended»,
  // and both were exactly so for every save written earlier. A listing is the family's own choice: a migration that
  // stamped one would put somebody's car on the market without asking (`prologueTrace`'s v84 refusal – never invent a
  // fact the save never held).
  // ⚠ WHY A BUMP AT ALL, WITH NO BODY: two persisted keys are a schema move whether or not the step has work to do (v88's
  // rule – «a version whose migration is a comment must be reviewable»). It is what makes «this key may exist» a fact a
  // loader can rely on, and what a save from the future is refused by.
  // ⚠ ZERO DRAWS, AND NO SUB-STREAM IS REACHED: MAIN cannot move; the frozen capture (41550 / e6b0c709) is untouched.
  //
  // Full move: `SAVE_SCHEMA_VERSION` in world/state.ts, this step, tests/fixtures/saves/v90.json, its row in
  // tests/fixtures/saves/README.md, the e2e fixtures, and docs/context/saves-and-worker.md's mechanically-checked schema
  // sentence. ⚠ NO PEEL RUNG in tests/coachTravelEdgeFixtures.ts – no frozen career lists anything, so the serialised
  // world gains no key and `PRE_V90` records that as a measured identity instead.
  if (v === 89) {
    v = 90
  }

  // ⭐⭐⭐ v90 -> v91 – THE FIRST-TOUCH LATCH (round 45 #5, the owner's 02.10 ruling; docs/decisions.md «ROUND 45
  // ANSWERED»). ONE OPTIONAL KEY ON THE WORLD – `firstNo1?: { wta?: number; junior?: number }` – the first week she was
  // number one on the professional world table (`wta`) or the international junior one (`junior`). A DELIBERATE,
  // SINGLE-FACT CARVE-OUT FROM 18.09's «NO PERSISTED RANK HISTORY», which otherwise stands.
  //
  // ⚠⚠ THE BACKFILL IS THE HONEST APPROXIMATION AND NOT A RECONSTRUCTION. The true first touch of an older career is
  // UNKNOWABLE: `seasonHistory` holds year-end ranks only, `results` is a 52-week window, and no save ever kept a rank
  // history (`bestRankOn`'s own docblock says so) – so a past touch cannot be found, and inventing one is the refusal
  // `prologueTrace`'s v84 step makes: never write a fact the save never held. What a save DOES hold is the cached rank
  // of the week it was written (`kidRankWta`, `kidRank` – the one writer is `recomputeKidRank`, and a rank of 1 there
  // already implies points held, because the fold puts an all-zero table at the bottom). So:
  //   * the cached rank is 1 TODAY on a table -> that table's latch is set to the CURRENT week – she IS number one as
  //     this save is written, so «a touch no later than now» is true, and it is the earliest week the save can prove;
  //   * otherwise the key is LEFT ABSENT – for a career that never reached #1 this is exactly right, and for one that
  //     touched it earlier and has since fallen it is an honest «not known», which costs one page the book would
  //     have printed and writes no lie. The first touch AFTER the migration is caught by `recomputeKidRank` as ever.
  // The key itself is created only when a latch is set, so a save with nothing to say gains no key at all.
  // ⚠ Defensive for the append-only reason v30 states: an existing object is left alone (`??=`), and a non-number week
  // is skipped rather than assumed – the corruption check below is what refuses that save, not this step.
  // ⚠ ZERO DRAWS, no sub-stream: pure state, the frozen MAIN capture (41550 / e6b0c709) is untouched by construction.
  //
  // Full move: `SAVE_SCHEMA_VERSION` in world/state.ts, this step, tests/fixtures/saves/v91.json, its row in
  // tests/fixtures/saves/README.md, the e2e fixtures, docs/context/saves-and-worker.md's mechanically-checked schema
  // sentence and `tests/coachTravelEdgeFixtures.ts`' `PRE_V91`.
  if (v === 90) {
    if (typeof save.week === 'number') {
      const touched: { wta?: number; junior?: number } = {}
      if (save.kidRankWta === 1) touched.wta = save.week
      if (save.kidRank === 1) touched.junior = save.week
      if (touched.wta !== undefined || touched.junior !== undefined) save.firstNo1 ??= touched
    }
    v = 91
  }

  // ⭐⭐⭐ v91 -> v92 – THE SUCCESSION BLOCK (SUCCESSION S1, 06.10; docs/specs/succession-2026-10.md §2 and §5). ONE
  // REQUIRED KEY ON THE WORLD – `startYear`, the calendar year season 0 opens in – AND ONE OPTIONAL BLOCK, `legacy?`,
  // declared TOGETHER so the later steps of the wave add no second bump. Only `startYear` is written here.
  //
  // ⚠⚠ THE BACKFILL IS EXACT AND NOTHING IS RECONSTRUCTED. Until this version the epoch was a CONSTANT in
  // shared/dates.ts, so every career ever saved began in January 2031 by construction – there is nothing to infer,
  // no field to read it from and no way for it to have been anything else. ⚠ THE LITERAL IS DELIBERATE: a shipped
  // migration states the year it means instead of following `DEFAULT_START_YEAR`, because a constant that can move
  // would silently re-date every old career the day it did.
  // ⚠ `legacy` IS LEFT ABSENT, which is what a generation-1 career is: the block exists only on a career born from a
  // finished one (S2), and a save with no mother's career behind it has nothing to say.
  // ⚠ Defensive for the append-only reason v30 states: an existing key is left alone (`??=`).
  // ⚠ ZERO DRAWS, no sub-stream: a calendar fact and not a roll – the frozen MAIN capture (41550 / e6b0c709) is
  // untouched by construction.
  if (v === 91) {
    save.startYear ??= 2031
    v = 92
  }

  // ⭐⭐⭐ v92 -> v93 – THE SENTENCE AS DATA (the localization rig, L3-0; docs/specs/i18n-2026-10.md §5). ONE OPTIONAL KEY ON EVERY
  // `WorldEvent` ROW – `c?: CopyRef`, the sentence as `{ k, p }` – and THIS STEP IS WHAT FILLS IT for the rows an old save already holds.
  //
  // ⚠⚠ A RECOGNITION AND NEVER A RECONSTRUCTION. The set of sentences old code could store is closed, and `migrations/legacyTemplates.v92.ts`
  // is its frozen snapshot; each row's `text` is matched against it and, when a template fits, the ref (template + the strings that sat in
  // the holes) is attached BESIDE the text. `text` is left exactly as it was: the owner's ruling 4 lets legacy English be retained, and every
  // reader that compares it (diary/facts' `tierFromLabel`, `phaseObligations`' opening test, `tabSeen`, `SeasonScreen`'s score tail) keeps
  // working. A match is kept only if the ref renders back to the stored bytes in English, so a wrong table can cost coverage but never a
  // sentence. A row nothing matches is untouched and COUNTED – the count is the measured distance from ruling 4 and is stored NOWHERE (no
  // persisted field; `attachCopyRefs` returns it to whoever asks, and the L3-0 measurement did).
  //
  // ⚠ ONLY `world.events`. Letters, the diary and the album are separate prose classes with their own stored text; any move they need is a
  // later wave's own and gets its own step. ⚠ IDEMPOTENT: a row that already carries `c` is skipped, so a second run changes nothing.
  // ⚠ ZERO DRAWS, no sub-stream: pure string work (the frozen MAIN capture, 41550 / e6b0c709, is untouched by construction).
  //
  // Full move: `SAVE_SCHEMA_VERSION` in world/state.ts, this step, tests/fixtures/saves/v93.json, its row in tests/fixtures/saves/README.md,
  // the e2e fixtures (re-stamped), docs/context/saves-and-worker.md's mechanically-checked schema sentence, `tests/coachTravelEdgeFixtures.ts`'
  // `PRE_V93` (no rung to peel: a frozen career's rows carry no `c`, nothing writes it yet) and the frozen template table itself.
  if (v === 92) {
    attachCopyRefs(save.events)
    v = 93
  }

  // ⭐⭐⭐ v93 -> v94 – THE WEDDING-MILESTONE NET (round 49 №8, 12.10 – «всё ещё не вижу свадебной
  // фото в альбоме», a REOPENED owner complaint). NO new key anywhere: the step REPAIRS one row
  // class. The album's ONLY source for the wedding page is the `type: 'wedding'` milestone
  // (`albumBook.ts` onceCandidates), and that milestone's one writer is `landWedding` – which has
  // stamped it in the same breath as the latch since both were born in ONE commit (eccbd578, the
  // wedding itself, v83). So an ENGINE-BORN save cannot hold a married row without its milestone,
  // and on every such save this step is the identity – the v88/v90/v91 shape. It exists for the save
  // OUTSIDE that guarantee (a hand-carried world, an unknown intermediate build – №8 is exactly a
  // long-lived real save this repo cannot read): married-state with no wedding milestone is a career
  // whose album never hears of the wedding at all, forever.
  // ⚠⚠ THE BACKFILL IS EXACT, NOT APPROXIMATED – the source field is `episode.latchedWeek`.
  // `landWedding` sets `episode.latchedWeek = world.week` and captures
  // `{ type: 'wedding', week: world.week, kind: episode.id }` in adjacent lines, so the latch IS the
  // wedding week and the episode id IS the `kind`: the backfilled row is byte-identical to the one
  // the landing would have captured. No engagement-week arithmetic is needed or used.
  // ⚠ IDEMPOTENT PER EPISODE, by `milestoneKey`'s own identity for the type (`wedding:<episodeId>`):
  // the row is written only where `latchedWeek` is a number AND no wedding milestone carries that
  // episode's id – a second run, or a run over an engine-born save, adds nothing. The walk is
  // row-level for v77's stated reason: a top-level `??=` can never reach inside `loveEpisodes`.
  // ⚠ ZERO DRAWS, no sub-stream: pure state – the frozen MAIN capture (41550 / e6b0c709) is
  // untouched by construction. Crafted witnesses (the backfill, the idempotency, both identities):
  // tests/r49-wedding-album.test.ts.
  if (v === 93) {
    const rows = Array.isArray(save.milestones) ? (save.milestones as Milestone[]) : []
    if (!Array.isArray(save.milestones)) save.milestones = rows
    for (const episode of Array.isArray(save.loveEpisodes) ? (save.loveEpisodes as Partial<LoveEpisode>[]) : []) {
      if (typeof episode.latchedWeek !== 'number' || typeof episode.id !== 'string') continue
      const id = episode.id
      if (rows.some((m) => m.type === 'wedding' && m.kind === id)) continue
      rows.push({ type: 'wedding', week: episode.latchedWeek, kind: id })
    }
    v = 94
  }

  // ⭐⭐ v94 -> v95 – HIS NAME, AND WHEN THE PARENT HEARD IT (R53 №2, 21.10; docs/specs/partner-name-disclosure-2026-10.md
  // §3.1). One key per `loveEpisodes` row, v83's walk and `??=` shape. Until this version the ONLY road to a name was the
  // engagement, so a row holding `partnerName` is a row whose parent was told it – at the engagement:
  //   married (`latchedWeek` a number)  -> `latchedWeek` (the spec's own rule; the wedding is a week the name was known);
  //   engaged, not yet married          -> the week of the episode's `'engaged'` beat (the one raise site that wrote the
  //                                        name), falling back to `knownWeek`/`sinceWeek` on a crafted row with no beat;
  //   every other row                   -> null (a dating row's name is drawn later, on the same v83 key, when a road
  //                                        reaches it – so the name it gets is the one the engagement would have given).
  // ⚠ The brief's `latchedWeek ?? null` alone would have blanked the tile of an engaged, unmarried daughter («Engaged:
  // Anton» -> «Engaged») – which is why the second arm exists.
  // ⚠ IDEMPOTENT AND DRAW-FREE: `??=` per row, literals and reads only; MAIN cannot move (41550 / e6b0c709).
  if (v === 94) {
    const log = Array.isArray(save.lifeLog) ? (save.lifeLog as { kind?: unknown; detail?: unknown; week?: unknown }[]) : []
    for (const episode of Array.isArray(save.loveEpisodes) ? (save.loveEpisodes as Partial<LoveEpisode>[]) : []) {
      if (!episode || typeof episode !== 'object') continue
      const engaged = log.find((r) => r && r.kind === 'engaged' && r.detail === episode.id && typeof r.week === 'number')
      episode.nameKnownWeek ??= typeof episode.latchedWeek === 'number'
        ? episode.latchedWeek
        : typeof episode.partnerName === 'string'
          ? (engaged?.week as number | undefined) ?? episode.knownWeek ?? episode.sinceWeek ?? null
          : null
    }
    v = 95
  }

  // ⭐⭐ v95 -> v96 – THE MOTHER'S ECHOES, THEIR FACTS DECLARED IN ONE STEP (round 54, step 3, 19.12;
  // docs/specs/mother-echoes-2026-12.md §9). Succession S1's precedent: ONE bump carrying every persisted fact the
  // wave's later steps read, so no later step owes a second.
  //   `careerTotals.longestLayoff` -> the longest row of WHAT SURVIVED in `injuryHistory` (pruned to twenty), the
  //                                   earlier row on a tie, null when the list is empty. ⚠ HONEST, NOT EXACT: measured
  //                                   18.12, the true longest layoff was already gone from the kept rows in 2 careers of
  //                                   180 – wrong in about one career in a hundred, and then short, never long.
  //   `careerTotals.everMasseur` / `everPsychologist` -> the live flags. A specialist hired and released before v96 is
  //                                   not recoverable from anything persisted; the flag is what survived.
  //   `dynasty.motherCareer` (a daughter's save) -> null / false / false / null / [] / null. The mother's save may be
  //                                   gone, so unknown is unknown: the echoes simply do not fire for a dynasty begun
  //                                   before v96.
  // ⚠ LITERALS ONLY (the house rule – a shipped step never re-reads a constant), `??=` so it is idempotent, and ZERO
  // DRAWS: MAIN cannot move (41550 / e6b0c709).
  if (v === 95) {
    const totals = save.careerTotals as Record<string, unknown> | undefined
    if (totals && typeof totals === 'object') {
      let longest: { weeks: number; kind: string; week: number } | null = null
      for (const row of Array.isArray(save.injuryHistory) ? (save.injuryHistory as { kind?: unknown; week?: unknown; weeksOut?: unknown }[]) : []) {
        if (!row || typeof row.weeksOut !== 'number' || typeof row.week !== 'number') continue
        if (longest === null || row.weeksOut > longest.weeks) {
          longest = { weeks: row.weeksOut, kind: typeof row.kind === 'string' ? row.kind : '', week: row.week }
        }
      }
      totals.longestLayoff ??= longest
      totals.everMasseur ??= save.masseurHired === true
      totals.everPsychologist ??= save.psychologistHired === true
    }
    const dynasty = save.dynasty as { motherCareer?: Record<string, unknown> } | null | undefined
    if (dynasty && typeof dynasty === 'object' && dynasty.motherCareer && typeof dynasty.motherCareer === 'object') {
      const mc = dynasty.motherCareer
      mc.longestLayoff ??= null
      mc.hadMasseur ??= false
      mc.hadPsychologist ??= false
      mc.kitHouse ??= null
      mc.adHouses ??= []
      mc.academyStage ??= null
    }
    v = 96
  }

  // ⭐ v96 -> v97 – THE PROTECTED ENTRY IS RECORDED PER BOOKING (21.12; docs/specs/protected-entries-2026-12.md §3.1).
  //   `comeback.protectedRank` (when not null) `+spentOn: string[]` – ids of the events whose entry spent one of the
  //   twelve. A non-null record gets `[]` and NOTHING ELSE moves: `entriesLeft` stays exactly as it was.
  //   ⚠ A BOOKING MADE BEFORE v97 IS NOT REFUNDED PROTECTION ON WITHDRAWAL. How it was admitted (her live standing
  //   or the freeze) was never written down and cannot be reconstructed – the gate would have to be asked of a
  //   world that no longer exists – so the honest answer is the empty list: the entry stays spent, as every
  //   forfeiting exit has always kept it. (No player holds such a save; the spec says so.)
  if (v === 96) {
    const comeback = save.comeback as { protectedRank?: { spentOn?: string[] } | null } | null | undefined
    if (comeback?.protectedRank) comeback.protectedRank.spentOn ??= []
    v = 97
  }

  if (v !== SAVE_SCHEMA_VERSION) {
    throw new Error(`Save schema ${v} is newer than supported ${SAVE_SCHEMA_VERSION}`)
  }
  save.schemaVersion = v
  if (typeof save.seed !== 'string' || typeof save.week !== 'number' || typeof save.profile !== 'object') {
    throw new Error('Corrupted save: missing seed/week/profile')
  }
  return save as WorldState
}
