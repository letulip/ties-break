// THE LADDER: where she stands, and what that standing opens.
//
// Two questions that turned out to be one module. The ranking helpers answer "what rank is she?"
// (three tables now – domestic, ITF, WTA – all folded from one results ledger), and the eligibility
// helpers answer "what may she enter with it?". They are MUTUALLY dependent by nature: the on-ramp
// latch asks whether she has counting points on a table (`kidPoints`), and the tier gates ask where
// she sits in one (`fieldProsOf` / `inTrack`). Splitting them into two files would have created an
// import cycle, so they live together – measured, not assumed (docs/review/proposals/P4-*.md).
//
// ⚠ DEPENDENCY DIRECTION. `WorldState` is a TYPE-ONLY import (erased at compile time), so world.ts
// imports these values with no runtime cycle. Nothing here draws on any RNG stream: ranks are folded
// from the ledger, so the frozen MAIN capture cannot notice this file.

import { OFF_SEASON_WEEKS, TIERS, TIER_LADDER, WEEKS_PER_YEAR, hasAcceptanceList, isJuniorAge, isTierAgeOpen, isWSeriesTier, tierAgeBlock } from '../season/calendar'
import { ALTERNATES, alternatePlacesOpen } from '../season/tournament'
import { WILD_CARD, hostNationOf, wildCardWindow } from '../season/tournament'
import { BEST_N_BY_TRACK, WINDOW_BY_TRACK, computeRanking, isCountingResult, windowFromWeek, windowSlots, windowedBestSum, type SeasonResult } from '../season/ranking'
import type { LadderTrack, RankingRow, TierId } from '../season/types'
// ⚠ A VALUE IMPORT FROM THE PROTOCOL BARREL, and it is checked rather than assumed: every module
// under `shared/protocol/` imports from the engine with `import type` only, so nothing here closes a
// runtime edge (`tests/import-cycles.test.ts` is the machine that says so, and this wave has already
// had a nine-hop cycle out of a value import). `world/coachMarket.ts` takes the same two symbols by
// the same path. `LADDER_TRACKS` is the repo's ONE exhaustive list of tables – see
// `highestLadderReached` for why walking it beats naming the three.
import { LADDER_TRACKS, type SeasonEntryRow } from '../../shared/protocol'
import { fieldProsFor, mergedWtaRanking, type FieldPro } from '../season/fieldPros'
import { seasonIndexOf } from './ledger'
import { kidAgeAt } from './age'
import { acceleratorAdmits, juniorReservedRank, proEntryCapUsage, yearEndJuniorRank } from './entryCaps'
import { KID_ID, RESULTS_WINDOW } from './constants'
import { appendOnlyToken, fold, foldNumber, FOLD_SEED, memoise } from './derivedCache'
import type { WorldState } from '../world'

export function cohortIds(world: WorldState): string[] {
  return world.cohort.map((p) => p.id)
}

// --- ranking helpers ---------------------------------------------------------
//
// TWO TABLES, ONE LEDGER (docs/specs/two-ladders.md, the owner 29.07). Local / Regional / National
// pay into a NATIONAL table; J30 / J60 / J300 pay into the ITF junior table. Nothing crosses: in the
// real sport a national result produces zero ITF points, because Reg 10's list of ranking
// tournaments is closed and contains only ITF grades, while federations import ITF results at their
// own valuation and never the reverse.
//
// It costs nothing to store, which is the nice part: a result row already carries the `tier` it was
// won at, so a track is a FILTER over the ledger we already keep. Two tables = two folds. No schema
// bump, no migration, no golden save.

/** Does this result pay into `track`? A row with no tier is pre-r5 history and counts as domestic -
 *  it can only have come from the rungs that existed then. */
export function inTrack(track: LadderTrack): (r: SeasonResult) => boolean {
  return (r) => (r.tier ? TIERS[r.tier].track === track : track === 'domestic')
}

/** THE FIELD, for this world as it stands this week – ~300 derived professionals (living-field
 *  phase W, 01.08). Memoised inside fieldProsFor; regenerates only when the season index turns
 *  over, which is the same boundary the conveyor renames the cohort on, so "stable within a
 *  season" holds for both populations at once. Pure derivation, ZERO draws on any stream the tick
 *  walks – the frozen MAIN capture (41550 / e6b0c709) cannot see this function. */
export function fieldProsOf(world: WorldState): FieldPro[] {
  return fieldProsFor(world.seed, seasonIndexOf(world.week), world.cohort.map((p) => p.name))
}

/** HOW MANY ROWS THE TABLE OF `track` HOLDS THIS WEEK – and therefore what "below the whole field"
 *  is worth as a number.
 *
 *  ⚠ THE BUG THIS CLOSES, and it is the "two currencies, no exchange rate" error one more time
 *  (probe/world-strength, docs/specs/world-strength-audit-2026-08.md §6). Three tables are folded
 *  from one ledger, and TWO of them are 199 juniors plus the kid – so `world.cohort.length + 1` was
 *  the right "unranked" sentinel for the domestic and ITF tables and was spelled out by hand at
 *  every site that needed one. The W table stopped being that shape when living-field phase W
 *  merged 364 derived professionals into it: it is 564 rows, and 200 is not below its field, it is
 *  its top 36%. Every W-side `?? world.cohort.length + 1` therefore read a girl with NO ranking at
 *  all as world #200 – past the acceptance cuts of W35, W50, W75, W100, a WTA 125 and a WTA 250,
 *  and worth a top-200 professional's brand valuation in `reviewSponsors`.
 *
 *  `sponsors.ts` states the intent in as many words – *"a career that has never held a point in a
 *  table sits below the whole field rather than at the top of an empty one"* – so this is the code
 *  being made to agree with its own comment rather than a rule being chosen. `world/mandatory.ts`
 *  already had it right, by using `Number.MAX_SAFE_INTEGER` instead; a number the UI can print is
 *  the only reason this is the bottom of the table rather than that.
 *
 *  It is CONSERVATIVE IN ONE DIRECTION BY CONSTRUCTION: the sentinel can only ever get bigger, so
 *  the fix can refuse where the old value admitted and never the reverse. And it is behaviour-neutral
 *  on every path that has a cache, which is all of them in practice – `recomputeKidRank` is the one
 *  writer, it runs on every tick and on every load, and the kid is always in her own roster. What it
 *  removes is the landmine underneath that, of exactly the kind `latchOnRamps`' own defensive branch
 *  exists for: "a later step may never assume an earlier one's post-condition." */
export function tableSize(world: WorldState, track: LadderTrack): number {
  const live = world.cohort.length + 1
  return track === 'wta' ? live + fieldProsOf(world).length : live
}

// =================================================================================================
// THE CONTENT KEYS – Wave A, step A2 (docs/specs/next-waves-2026-09.md; see world/derivedCache.ts
// for why the cache may not live on the world and may not be keyed by its identity).
// =================================================================================================
//
// ⚠⚠ A KEY IS A PROMISE ABOUT WHAT THE FOLD READS, and the promise is checked by a machine:
// `TB_SNAPSHOT_VERIFY=1` computes both answers and throws on a difference, and it is ON for the
// whole golden-fixture corpus in `tests/snapshot-cache-verify.test.ts`. So the rule for editing
// anything below this line is simple: if the fold learns to read a new field, that field joins its
// key in the same commit, or the verify arm goes red on the next run.

/** WHAT THE LEDGER SAYS, AS A NUMBER. Every field of `SeasonResult` that any fold reads – the five
 *  of them – and nothing else, because a key that folds something the answer does not depend on
 *  costs a miss for every change to it. See `appendOnlyToken` for why this is paid once per
 *  snapshot rather than once per call. */
function ledgerToken(world: WorldState): string {
  return appendOnlyToken(world.results, (rows) => {
    let h = FOLD_SEED
    for (const r of rows as readonly SeasonResult[]) {
      h = fold(h, r.playerId)
      h = foldNumber(h, r.week)
      h = foldNumber(h, r.points)
      h = fold(h, r.tier ?? '')
      h = foldNumber(h, r.mandatoryMiss === true ? 1 : 0)
    }
    return h
  })
}

/** WHO IS IN THE TABLE – the roster `computeRanking` filters on, plus the NAMES, which are the
 *  cohort half of `fieldProsFor`'s own key. Folded in full every time: `driftCohort` moves a
 *  cohort row in place, so the append-only shortcut would be a lie here (`appendOnlyToken`). */
function rosterToken(world: WorldState): string {
  let h = FOLD_SEED
  for (const p of world.cohort) {
    h = fold(h, p.id)
    h = fold(h, p.name)
  }
  return `${world.cohort.length}.${h}`
}

/** THE FIELD'S SEASON TALLY (v53), which `mergedWtaRanking` reads and which `runAiTournament`
 *  writes IN PLACE – so it is folded by content, never by identity. W table only. */
function fieldPointsToken(world: WorldState): string {
  const earned = world.fieldSeasonPoints
  if (!earned) return '-'
  let h = FOLD_SEED
  let n = 0
  for (const id of Object.keys(earned)) {
    h = fold(h, id)
    h = foldNumber(h, earned[id] ?? 0)
    n++
  }
  return `${n}.${h}`
}

/** ⭐ THE RANKING TABLE'S KEY. The fold below reads exactly four things – the ledger, the week, the
 *  roster and (on the W table only) the seed, the cohort names and the field's season tally – so
 *  those are what the key is, and a plan change or a purchase touches none of them.
 *
 *  ⚠ THE TRACK IS FIRST AND THE WEEK IS SECOND, deliberately: they are the two components that make
 *  a key HUMAN-READABLE in the verify arm's error message, which is the only place anyone will ever
 *  read one. */
function rankingKey(world: WorldState, track: LadderTrack): string {
  const base = `${track}|w${world.week}|${ledgerToken(world)}|${rosterToken(world)}`
  // The seed and the tally reach the answer only through `mergedWtaRanking`, and the whole W branch
  // is skipped on the other two tables – so they are skipped in the key too rather than folded and
  // ignored. `fieldProsFor` keys on (seed, season index, cohort names): the week gives the season
  // index and the roster token gives the names.
  return track === 'wta' ? `${base}|${world.seed}|${fieldPointsToken(world)}` : base
}

export function rankingFor(world: WorldState, track: LadderTrack): RankingRow[] {
  return memoise('ranking', rankingKey(world, track), () => rankingForUncached(world, track))
}

function rankingForUncached(world: WorldState, track: LadderTrack): RankingRow[] {
  // THE WINDOW SPLIT LANDS HERE (W2-LADDER §3): best-6 for domestic/itf, EIGHTEEN for the
  // professional table (the rulebook's own number since 05.08, with eleven of the eighteen reserved
  // for Slams and 1000s - `MANDATORY_SLOTS`), and because this is the ONE fold every table-reader
  // flows through (rank caches, standings, acceptance cuts, LadderViews), no surface can count a
  // season on the wrong rule. The same line is where §VIII.A.2.b's minimum lands, for the same
  // reason: "does she appear on the list at all" has to have exactly one answer.
  //
  // ⚠ AND SINCE ROUND 23 THE WINDOW IS THE TRACK'S TOO (`WINDOW_BY_TRACK`, the owner's ruling on
  // items 12 and 13): the ITF and WTA tables stay on the rolling 52 weeks their real tours use, and
  // the DOMESTIC table - which is our own invention - counted this season only.
  // ⚠⚠ ROUND 42 #7 (15.09) PUT IT BACK ON THE ROLLING WINDOW at the owner's own ruling, so all three
  // tracks read the same rule again and this line answers one question for three tables rather than
  // two. THE LINE ITSELF DID NOT MOVE, which is the point worth keeping: the window has been ruled
  // twice in a month and neither ruling touched a call site, because it rides the very same line as
  // `BEST_N_BY_TRACK` for the very same reason - the two facts are one decision about one table, and
  // a surface that could read one of them without the other is the drift this function exists to
  // make unrepresentable.
  const live = computeRanking(world.results, world.week, BEST_N_BY_TRACK[track], [...cohortIds(world), KID_ID], inTrack(track), WINDOW_BY_TRACK[track])
  // ⚠ THE W TABLE IS THE MERGED TABLE, everywhere it is read (living-field phase W, 01.08). The
  // professional table used to be ~199 zero rows and whatever the canonical W brackets had paid the
  // juniors – which is why five W15 titles printed "#9" and the acceptance cuts measured nothing.
  // LIVE rows keep exactly the fold above (earned points, kid included); the field's virtual rows
  // interleave by points, earned-beats-derived on ties. ONE merged view by construction: rank
  // caches (kidRankWta), the Stats standings, the tournament overlay's opponent ranks and the
  // entry gates all flow through this line, so no surface can see a different W table.
  if (track !== 'wta') return live
  return mergedWtaRanking(live, fieldProsOf(world), world.fieldSeasonPoints)
}

/** THE table when only one is meant: the ITF one. It is what opens the international rungs and what
 *  the game is about. Callers that need the domestic side ask for it by name. */
export function fullRanking(world: WorldState): RankingRow[] {
  return rankingFor(world, 'itf')
}

export function domesticRanking(world: WorldState): RankingRow[] {
  return rankingFor(world, 'domestic')
}

/** Refresh the cheap-access rank caches. `kidRank` stays the ITF one - it is the number the ladder
 *  and the standings are about - and the domestic rank rides beside it for the screens that show her
 *  place before she has an international result at all.
 *
 *  THREE FOLDS SINCE THE ADULT RUNGS (task #17), and the third is built exactly like the other two:
 *  same predicate, same fallback, same one writer. `kidRank` did NOT move to the professional table
 *  when the third one arrived, and that is a deliberate non-decision – WHICH table is "hers" is
 *  `activeLadderOf`'s question and the handover at 19 is what answers it (docs/specs/
 *  adult-tour-and-endings.md §4). This function only guarantees all three are true at once.
 *
 *  ⚠⚠ AND ON A TABLE WHERE NOBODY HAS SCORED, THE TWO BRANCHES OF EACH LINE BELOW AGREE – which is
 *  the whole reason round 24 #4 was fixed in the FOLD and not here. `assignCompetitionRanks` puts
 *  every row of an all-zero table at the bottom of it, so `row.rank` IS `tableSize(world, track)`,
 *  the same number the `??` writes for a player who is not in the table at all. One question, one
 *  answer, by two routes that cannot drift.
 *
 *  ⚠ SO DO NOT SPECIAL-CASE HER NUMBER HERE. That was the second failed attempt at the round-23
 *  version of this bug: a guard written in this function made the CACHE disagree with the FOLD, and
 *  `tests/condition.test.ts` B1c caught it in one line. Every reader of a rank in this file
 *  (`meetsAcceptanceCut`, `tierFloorOpen`, `homeWildCardPlace`, `alternateQueuePosition`,
 *  `onRampOpen`, `proDoors`) carries its own `points > 0` guard, each added one at a time with the
 *  same sentence in its comment – "unranked is not rank one". They are belt to the fold's braces and
 *  they stay: they answer a FINER question (this player has not scored) than the fold's (nobody has). */
export function recomputeKidRank(world: WorldState): void {
  const row = fullRanking(world).find((r) => r.playerId === KID_ID)
  world.kidRank = row?.rank ?? tableSize(world, 'itf')
  const dom = domesticRanking(world).find((r) => r.playerId === KID_ID)
  world.kidRankDomestic = dom?.rank ?? tableSize(world, 'domestic')
  const wta = rankingFor(world, 'wta').find((r) => r.playerId === KID_ID)
  // ⚠ THE W TABLE IS 564 ROWS, NOT 200 – see `tableSize`. The other two are unchanged in value.
  world.kidRankWta = wta?.rank ?? tableSize(world, 'wta')
  // ⭐ v76 pre-merge amendment (14.09, the owner's elite-gate ruling): the HIGH-WATER of her
  // domestic best-6, banked here because this is the one function the fold can rise through –
  // every write to `results` that could move `kidPoints` re-folds the tables through this pass,
  // and on the weeks nothing moved the window can only shrink, which a max ignores. Zero draws,
  // pure arithmetic over the same memoised fold the rank above already paid for.
  world.peakDomesticPoints = Math.max(world.peakDomesticPoints ?? 0, kidDomesticPoints(world))
  latchFirstNo1(world, row, wta)
  latchOnRamps(world)
}

/** ⭐⭐ v91 – THE FIRST-TOUCH LATCH (round 45 #5; the owner, 02.10: «даже если в моменте, а не по итогам
 *  года, это значимый момент», and «можно и на других уровнях тоже»). The first week the live fold says
 *  she is NUMBER ONE on a table is written ONCE into `world.firstNo1` – `wta` for the professional world
 *  table, `junior` for the international junior one (`kidRank`, the ITF table) – and never rewritten.
 *  The domestic table is NOT latched: a national #1 is not a page.
 *
 *  ⚠⚠ A DELIBERATE, SINGLE-FACT CARVE-OUT FROM 18.09's «NO PERSISTED RANK HISTORY», WHICH OTHERWISE
 *  STANDS: one week per table, nothing year by year. It exists because no save held the fact – the
 *  year-end close misses a June touch that ends the season lower, and `results` is a 52-week window.
 *
 *  ⚠ THE GUARD IS THE TABLE'S OWN ROW – `rank === 1` AND `points > 0` – and not a special case of her
 *  number (see `recomputeKidRank`'s warning: the cache may not disagree with the fold). On a table where
 *  nobody has scored the fold already puts everyone at the bottom, so «unranked is not rank one» holds
 *  by construction; `points > 0` is the belt, the same one every other reader of a rank here wears.
 *
 *  ⚠ THE KEY IS CREATED LAZILY, so a career that never touches #1 serialises exactly as before. Zero draws,
 *  no stream touched: the frozen MAIN capture cannot see this function. It is `recomputeKidRank`'s write
 *  and rides every tick and every load, so a rank-1 week cannot pass without being seen. */
export function latchFirstNo1(world: WorldState, itf: RankingRow | undefined, wta: RankingRow | undefined): void {
  const junior = itf !== undefined && itf.rank === 1 && itf.points > 0 && world.firstNo1?.junior === undefined
  const pro = wta !== undefined && wta.rank === 1 && wta.points > 0 && world.firstNo1?.wta === undefined
  if (!junior && !pro) return
  const latch = (world.firstNo1 ??= {})
  if (junior) latch.junior = world.week
  if (pro) latch.wta = world.week
}

/** THE ADOPTION-TIME CACHE REFRESH (wave/pro-prep, 02.08). The three rank caches are persisted
 *  state with one writer (`recomputeKidRank`) – which is exactly how a save written under an OLDER
 *  definition of a table wakes up stale: living-field phase W redefined the W table (merged field),
 *  and a pre-phase-W career loaded its chip rank as "#9" off disk while the standings rendered the
 *  merged table's #61 – two surfaces, two answers, until the first tick snapped the chip 52 places
 *  with no play behind it (the owner's «мировые очки как-то странно считаются», measured against
 *  his own save in tools/points-audit.ts). Every load path calls this beside `ensureMainState`:
 *  recompute the caches against TODAY's table definitions, and for any track whose value MOVED,
 *  align that track's prev* to the fresh value – a movement arrow must diff one table with itself
 *  (see `prevKidRankDomestic`), and "old code's table minus new code's" is exactly the
 *  cross-currency subtraction that rule exists to forbid. Tracks that did not move keep their
 *  prev*, so an ordinary reload still shows last week's real movement. Pure recompute, no RNG;
 *  `latchOnRamps` rides along as always (one-way, so a refresh can only latch what the next tick
 *  would have latched anyway). Returns whether anything moved – callers today ignore it, tests
 *  pin idempotence through it. */
export function refreshDerivedRankCaches(world: WorldState): boolean {
  const before = { itf: world.kidRank, dom: world.kidRankDomestic, wta: world.kidRankWta }
  recomputeKidRank(world)
  let moved = false
  if (world.kidRank !== before.itf) {
    world.prevKidRank = world.kidRank
    moved = true
  }
  if (world.kidRankDomestic !== before.dom) {
    world.prevKidRankDomestic = world.kidRankDomestic ?? null
    moved = true
  }
  if (world.kidRankWta !== before.wta) {
    world.prevKidRankWta = world.kidRankWta ?? null
    moved = true
  }
  return moved
}

/** The bottom rung of a table – the one with no acceptance list, whose band is read against the
 *  table BELOW it. Derived from the catalogue rather than written down as 'j30' / 'w15', so a future
 *  table (or a re-shaped one) needs no edit here and cannot silently disagree with `tierOpenFor`,
 *  which detects an on-ramp exactly the same way. */
export function onRampTierOf(track: LadderTrack): TierId | undefined {
  return TIER_LADDER.find((t) => TIERS[t].track === track && !hasAcceptanceList(t))
}

/** ⚠ SET ONCE, NEVER CLEARED (v34). Latches the moment she can prove she belongs on a table, by
 *  either of the two things that prove it:
 *    * she meets the on-ramp's band today - the standard the rung was always asking for; or
 *    * she holds a counting result on the table itself, which is a stronger proof than the band.
 *
 *  The second clause matters more than it looks: it is what latches a girl whose domestic points
 *  have ALREADY decayed but who is visibly out there playing J60s, which is the exact state the
 *  owner was in when he reported this.
 *
 *  Rides with `recomputeKidRank` deliberately - that is the one writer for everything derived from
 *  the ranking tables, it runs on every tick AND on load, so a migrated save latches on the way in
 *  without the migration having to guess. Pure state: zero draws, no stream touched. */
/** ⚠ THE ONE READER, and the reason it is an OR rather than a plain flag lookup.
 *
 *  The latch is PURELY ADDITIVE: "the band is met right now" OR "it was met once". Written that way,
 *  nothing can depend on WHEN `latchOnRamps` last ran - the live half always answers correctly on its
 *  own and the memory only ever adds. A flag-only read would have made every caller order-sensitive:
 *  anything that puts points on a world and asks the gate before the next tick (a test, a bench, a
 *  future tool) would see a stale `false` and be refused on points she is visibly holding. That is a
 *  trap to leave behind for somebody, and it costs one `||` to not leave it.
 *
 *  So the flag can only ever KEEP a door open, never open one that was not already earned. */
export function onRampOpen(world: WorldState, track: 'itf' | 'wta'): boolean {
  if (world.onRampCleared?.[track]) return true
  const rung = onRampTierOf(track)
  if (!rung) return false
  // The band is denominated in the table below: the ITF on-ramp reads domestic, the WTA one reads ITF.
  const below: LadderTrack = track === 'itf' ? 'domestic' : 'itf'
  // ⚠⚠ THE PROFESSIONAL ON-RAMP READS A RANKING NOW, NOT A POINT TOTAL (P1, docs/specs/
  // junior-access-2026-08.md). W15's door is the sport's own JUNIOR RESERVED PLACE – "up to three
  // main-draw places for a player with an ITF combined junior ranking of 1-100" (2026 WTT Regs
  // §VII.A Method E) – and a ranking is what it reads. `enterPointBand`'s 120 ITF junior points was
  // ours: a sensible number for what it bought, in a unit the rule does not use, and one that cannot
  // follow a table whose depth changes. The cut is a SHARE of the ITF table for `TierDef.enterPct`'s
  // reason (that table is a population artefact, so a count copied off the regulation would mean
  // something different the day the field grows) – see `JUNIOR_RESERVED`.
  //
  // ⚠ AND "UNRANKED IS NOT RANK ONE" HAS TO BE SAID HERE TOO. With nobody holding an ITF point the
  // whole cohort ties at zero and competition ranking hands every one of them the same number, so a
  // fresh fourteen-year-old would read as #1 and walk onto the professional tour in week one. The
  // same guard `entryVerdict`'s rank arm carries, for the same reason.
  //
  // The junior arm is untouched: J30's door is domestic POINTS and stays domestic points.
  if (track === 'wta') {
    return kidPoints(world, below) > 0 && rankIn(world, below) <= juniorReservedRank(tableSize(world, below))
  }
  return isTierEligible(rung, kidPoints(world, below))
}

export function latchOnRamps(world: WorldState): void {
  // ⚠ DEFENSIVE, AND IT IS NOT PARANOIA - it is the v30 rule biting for real. The migration ladder
  // calls `recomputeKidRank` on its way through the EARLY steps (`seedWorldForV6`), which is long
  // before the v33 -> v34 step that creates this field, so a save can genuinely be sitting in this
  // function without it. A later step may never assume an earlier one's post-condition.
  if (!world.onRampCleared || typeof world.onRampCleared !== 'object') {
    world.onRampCleared = { itf: false, wta: false }
  }
  for (const track of ['itf', 'wta'] as const) {
    if (world.onRampCleared[track]) continue
    // Either proof will do: the band the rung asks for, or a counting result on the table itself -
    // which is the stronger of the two and the one that covers a girl whose domestic book has
    // already decayed while she is visibly out there playing J60s.
    if (onRampOpen(world, track) || kidPoints(world, track) > 0) world.onRampCleared[track] = true
  }
}

/** The kid's EARNED ranking points: her windowed best-6 sum at the current week – the same value
 *  `computeRanking` assigns her, an absolute measure of achievement (a fresh kid = 0). Derived on the
 *  fly from the results ledger (no persisted state → no schema bump); the eligibility ladder reads it. */
// NO DEFAULT, DELIBERATELY. There are two tables now and "her points" is no longer a question with
// one answer, so every caller has to say which one it means. Making the argument required turns a
// silent change of meaning into a compile error - which is what a change of this kind should be.
//
// ⚠ AND IT CARRIES THE TRACK'S WINDOW (`WINDOW_BY_TRACK`, round 23 #12/#13) FOR A REASON BIGGER THAN
// TIDINESS: this number is not only what the table shows, it is the CURRENCY the domestic rungs'
// bands are denominated in (`tierOpenFor`, `hasOutgrown`, `onRampOpen`'s junior arm). If the table
// counted a season and this counted 52 weeks, a card would say 200 while the turnstile read 430 -
// "two currencies, no exchange rate", which is the exact error docs/specs/world-strength-audit-
// 2026-08.md §6 is about and the reason `rankingFor` is a single fold at all. One rule, both
// readers. The measured consequence for HER climb is in docs/rounds/round-23.md #12.
export function kidPoints(world: WorldState, track: LadderTrack): number {
  // ⭐ MEMOISED ON THE SAME KEY AS THE TABLE ITSELF (Wave A, A2) – and it belongs in this step
  // rather than the next because it is the SAME FOLD over the SAME ledger, one player wide. It is
  // also where the cost is: measured with `node --cpu-prof` over a snapshot-only loop on the `pro`
  // fixture, `kidPoints` is **11.4%** of `toSnapshot` against `rankingFor`'s 7.7%, because the entry
  // gates (`tierOutgrown`, `playDownBars`, `tierFloorOpen`, `hasOutgrown`) ask it once per upcoming
  // event – 22 of them – and each ask filters the whole 2,234-row ledger again.
  //
  // ⚠ AND ITS KEY IS NARROWER THAN THE TABLE'S, BECAUSE THE FOLD IS. `windowedBestSum` takes
  // (results, week, KID_ID, the track's two window facts) and reads nothing else – no roster, no
  // seed, no field tally – so folding those into the key would buy nothing and cost a miss every
  // time a rival's name or a pro's tally moved. The key states what the fold reads, which is the
  // rule for every key in this file.
  return memoise('ranking', `kid|${track}|w${world.week}|${ledgerToken(world)}`, () =>
    windowedBestSum(world.results, world.week, KID_ID, BEST_N_BY_TRACK[track], inTrack(track), WINDOW_BY_TRACK[track]),
  )
}

/** Her domestic best-6 - the number the domestic rungs' bands are denominated in. */
export function kidDomesticPoints(world: WorldState): number {
  return kidPoints(world, 'domestic')
}

/** ⚠ MOVED TO world/entryCaps.ts AT P2 AND RE-EXPORTED HERE UNDER ITS HISTORICAL NAME – the repo's
 *  own convention for a leaf that grew a second reader. `yearEndJuniorRank` is a five-line read of
 *  `world.seasonHistory` with no ladder dependency at all, and P2's merited increases need it from
 *  entryCaps.ts, which this file already imports FROM. Reading it up here would have been a runtime
 *  cycle; copying it would have been the second read the whole design forbids. Nothing about the
 *  function changed in the move except an optional `week` (see its own note there). */
export { yearEndJuniorRank } from './entryCaps'

// =================================================================================================
// WHICH TABLE IS HERS – moved here from world/snapshot.ts (fix/wallet-and-wrapup, 05.08) and
// re-exported from there under its historical name. It is a LADDER fact, and the season wrap-up
// in world/milestones.ts needs the same one answer; snapshot.ts imports milestones.ts, so reading
// it up there would have been a runtime cycle and a second copy of the rule would have been the
// drift this function exists to prevent. Nothing about either function changed in the move.
// =================================================================================================

/** HAS A W RESULT EVER COUNTED - the permanent half of `activeLadderOf`'s professional arm.
 *
 *  ⚠ THE EVIDENCE FOR "EVER" CANNOT BE THE RESULTS LEDGER: `world.results` is pruned to the 52-week
 *  window (RESULTS_WINDOW), so a pro on a long layoff would watch her own debut delete itself. The
 *  v34 migration solved the identical problem for the on-ramp latches with `bestFinishByTier` - a
 *  high-water mark written at tournament finalize and NEVER pruned - and this reads the same mark:
 *  a recorded finish whose points-table row pays > 0 was a counting result the week it landed
 *  (`isCountingResult` IS `points > 0`), and the table is monotone non-increasing, so the BEST
 *  finish paying zero means every finish did. Exact, for every save, however long ago it happened -
 *  no new persisted field, no schema bump. */
export function wtaEverCounted(world: WorldState): boolean {
  return everCountedOn(world, 'wta')
}

/** ⭐ THE SAME TEST FOR ANY TABLE (ruling C, 18.09) – `wtaEverCounted` generalised rather than
 *  copied, which is the only way the three tables can be guaranteed to answer by one rule.
 *
 *  ⚠ THE EVIDENCE IS THE SAME NEVER-PRUNED MARK for exactly the same reason: `world.results` prunes
 *  to 52 weeks, so a junior who left the J rungs three years ago would watch her own evidence delete
 *  itself, which is the defect the WTA arm was already written around. `bestFinishByTier` is a
 *  high-water mark written at finalize and never pruned, and a recorded finish whose points-table row
 *  pays > 0 was a counting result the week it landed.
 *
 *  ⚠ AND A SCORELESS EXIT IS NOT EVIDENCE, which is a property and not an accident: a W15 first-round
 *  loss pays a cheque and no points, and `tests/round41-kid-share-first-w.test.ts` pins that this
 *  predicate says «she has never been there» about it. «Counting result» is the standard on all three
 *  tables or on none. */
export function everCountedOn(world: WorldState, track: LadderTrack): boolean {
  return (Object.keys(world.bestFinishByTier) as TierId[]).some((tier) => {
    const finish = world.bestFinishByTier[tier]
    return finish !== undefined && TIERS[tier].track === track && TIERS[tier].points[finish] > 0
  })
}

/** WHICH TABLE IS SHE ACTUALLY COMPETING IN - one rule, one place, so Home, Stats and the Kid screen
 *  cannot answer it three ways.
 *
 *  docs/specs/two-ladders.md, "Which rank is her rank": the ITF one once she has it, because that is
 *  the table the international rungs open on and the one the game is about. Before her first counting
 *  ITF result she is unranked internationally and the screens show her national standing instead.
 *  "That is the real shape of a junior career, and the moment the first ITF point lands is a beat
 *  worth having."
 *
 *  ⚠ THE PROFESSIONAL ARM IS A ONE-WAY DOOR (architect's ruling, 02.08, on the owner's «для тех кому
 *  актуально уже и мировую можно показывать, она с ней до конца игры будет»). Her first counting
 *  W-series result makes the professional table her table TO THE END OF THE GAME - it never falls
 *  back to 'itf'/'domestic' when the 52-week window later empties, which is why the arm reads the
 *  never-pruned mark (`wtaEverCounted`) and not the live window alone. The junior arm stays a live
 *  read on purpose: J is a stage she passes through, the paid tour is where the story ends. The
 *  live `kidPoints` OR is the latchOnRamps discipline - the fresh fact answers correctly on its
 *  own, the memory only ever adds, so no caller is order-sensitive on when finalize last ran. */
export function activeLadderOf(world: WorldState): LadderTrack {
  if (wtaEverCounted(world) || kidPoints(world, 'wta') > 0) return 'wta'
  return kidPoints(world, 'itf') > 0 ? 'itf' : 'domestic'
}

/** ⭐⭐⭐ RULING C, 18.09 – THE HIGHEST TABLE SHE WAS EVER ON, which is a DIFFERENT QUESTION from
 *  `activeLadderOf` and now has its own name instead of borrowing that one's answer.
 *
 *  > «делаем на высшей ступени из тех, на которых она была, если ушла после J – значит это высшая,
 *  > если ушла с W – значит эта высшая.»
 *
 *  ⚠⚠ WHERE THE TWO ANSWERS COME APART, because they agree on most careers and a rule that only ever
 *  agreed would not be worth a function. `activeLadderOf`'s professional arm is a ONE-WAY DOOR and so
 *  matches this rule already; its JUNIOR arm is a LIVE read – `kidPoints(itf) > 0` – and that is
 *  deliberate there, because «which table is she competing in» is a question about now and «J is a
 *  stage she passes through» (its own note). So a girl who played the junior circuit, aged out of it
 *  and never reached a counting W result reads `'domestic'` from that function once her ITF book
 *  decays out of the 52-week window – and her epilogue would then print her best NATIONAL standing
 *  over a career whose high-water mark was international. That is exactly the career his sentence
 *  names: «если ушла после J – значит это высшая».
 *
 *  ⚠ SO `activeLadderOf` IS NOT TOUCHED, and that is the load-bearing half of this change. Home's
 *  chip, the Stats tabs, the wrap-up card and the album's own ladder all ask that function «which
 *  table is hers TODAY», and answering it with a permanent high-water mark would have put a
 *  thirty-year-old's professional chip on a woman who has not held a W point in eight years. Two
 *  questions, two readers, one rule each – which is the same discipline the two-ladders spec exists
 *  to keep.
 *
 *  ⚠ THE LIVE TERM STAYS IN THE OR, on the `latchOnRamps` discipline every predicate in this file
 *  obeys: the fresh fact answers correctly on its own and the memory only ever adds, so no caller is
 *  order-sensitive on when finalize last ran.
 *
 *  ⚠ AND IT WALKS `LADDER_TRACKS` BACKWARDS RATHER THAN NAMING THE THREE. That array is derived from
 *  `LADDER_LABEL`, is documented «lowest first», and is the repo's one exhaustive list of tables – so
 *  a fourth table joins this rule the day it gets a player-facing name, instead of being forgotten in
 *  a hand-written chain of ternaries.
 *
 *  Pure read: no draw, no clock, no mutation. */
export function highestLadderReached(world: WorldState): LadderTrack {
  for (let i = LADDER_TRACKS.length - 1; i >= 0; i--) {
    const track = LADDER_TRACKS[i]
    if (everCountedOn(world, track) || kidPoints(world, track) > 0) return track
  }
  return 'domestic'
}

/** ⭐⭐⭐ ROUND 46 #10 – THE BEST RANK SHE EVER HELD, and it is ONE reader because there were two.
 *
 *  THE OWNER, 18.09: «некорректный BEST RANK на финале (лучший 27)» – his career touched #17.
 *
 *  ⚠⚠ WHAT THE EPILOGUE ACTUALLY DID, AND IT WAS WRONG TWICE OVER. `buildEndingView` folded
 *  `min(seasonHistory[].endRank)`, and that field is documented on `SeasonHistoryEntry.endRank` as
 *  «⚠ THE ITF ONE, always – the wrap writes `world.kidRank`»:
 *
 *    (a) THE WRONG TABLE. A woman who spent twenty seasons on the professional tour was handed her
 *        best JUNIOR year-end. Measured on the probe career (`tools/album-money-probe.ts`): the
 *        epilogue printed #14, which is an ITF close, for a girl whose best professional standing
 *        was #11 – and #14 is not even her best junior figure, which was #8.
 *    (b) SEASON CLOSES ONLY. A peak reached in May and lost by December is invisible, and a career
 *        that ends MID-season never wrote its last close at all (`maybeFireSeasonWrapUp` fires at
 *        week 49 of a season and nowhere else), so her final year could not be seen from here.
 *
 *  ⚠ WHICH TABLE IS ASKED OF `activeLadderOf` AND NEVER DECIDED HERE – the engine's own one answer
 *  to «which table is hers», the same one Home's chip, the Stats tabs and the wrap-up card read. Two
 *  answers to that question is the defect the whole two-ladders spec exists to have ended, and a
 *  «best» that took the smallest number across all three tables would be the cross-table comparison
 *  `prevRankIn` and the wrap-up's movement arrow both refuse: #3 at home at fourteen is not a better
 *  standing than #11 in the world at twenty-two.
 *
 *  ⚠ THE LIVE RANK IS IN THE FOLD, and that is what answers (b)'s second half: the rank she is
 *  standing on at the moment of the read is the only evidence there is of a season the wrap never
 *  reached. Asked only where she holds a point in that table – «unranked is not a number», the rule
 *  every rank surface in this file obeys – because `rankIn` otherwise answers with the tie floor.
 *
 *  ⚠⚠ AND IT IS STILL NOT THE WEEKLY MINIMUM, WHICH IS STATED RATHER THAN SMUGGLED. Nothing on any
 *  save retains the rank she held in an ordinary week: there is no rank history, and `prevKidRank*`
 *  keeps one week. So a peak that rose and fell inside one season is beyond ANY reader, and closing
 *  that last gap is a persisted running minimum – a schema move, and therefore the owner's call
 *  rather than an agent's. Measured on the probe career, what is left of the gap after this fix is
 *  one place (#12 read against a true #11); the defect this replaces was three places on the right
 *  table and read the wrong one.
 *
 *  ⭐⭐⭐ HE MADE THAT CALL ON 18.09 AND REFUSED IT (ruling 1): «достаточно лучшего ранга по итогам
 *  сезона, они у нас все есть, можно даже все ранги перечислить из каждого уровня чемпионатов
 *  отдельно.» So THIS is the final reader, the one place of residual gap is the gap he has chosen,
 *  and ⚠ the running minimum is not to be proposed again – see docs/specs/the-reckoning-2026-09.md
 *  §4a, which keeps the refusal rather than deleting the proposal. His second sentence is a separate
 *  ask – list her best on EACH table instead of one number – and it needs nothing added to this
 *  file: `bestRankOn` below takes the track, `bestSeasonClose` under it takes the track, and every
 *  table already has a shipped player-facing name in `LADDER_LABEL`. What it needs is a page that has
 *  one row to have three, which is his layout call and his copy; it stops at a written proposal in
 *  §4b.
 *
 *  =================================================================================================
 *  ⭐⭐⭐ AMENDED 18.09 – RULING C: THE TABLE IS THE HIGHEST SHE EVER REACHED, NOT THE ONE SHE IS ON
 *  =================================================================================================
 *
 *  > «делаем на высшей ступени из тех, на которых она была, если ушла после J – значит это высшая,
 *  > если ушла с W – значит эта высшая. Остальные отдельно ниже можно написать или на отдельных
 *  > слайдах до этого.»
 *
 *  ⚠⚠ ONE WORD OF THE FOLD MOVED AND THE WHOLE PARAGRAPH ABOVE STILL HOLDS. The table is now
 *  `highestLadderReached` instead of `activeLadderOf` – the note on that function carries the
 *  argument and, more importantly, the reason `activeLadderOf` itself was NOT changed: «which table
 *  is she competing in today» is a live question and its junior arm is deliberately a live read, so a
 *  permanent high-water mark there would have put a professional chip on a woman eight years retired
 *  from it. The careers where the two answers differ are exactly the ones his sentence is about: a
 *  girl who left after the J rungs reads `'domestic'` from the live function once her ITF book decays
 *  out of the 52-week window, and her epilogue then printed a national standing over an
 *  international career.
 *
 *  ⚠ THE REFUSAL OF THE CROSS-TABLE MINIMUM IS UNCHANGED AND IS NOT WHAT THIS IS. «Highest table she
 *  reached» is a choice of WHICH TABLE to read; it is not «the smallest number across all three»,
 *  which `prevRankIn` and the wrap-up's movement arrow both refuse and which would say #3 at home at
 *  fourteen beats #11 in the world at twenty-two.
 *
 *  ⚠ HIS SECOND SENTENCE – «остальные отдельно ниже … или на отдельных слайдах» – is what
 *  `bestRankOn` exists for, and it is built rather than promised: all three tables are one call away
 *  and the fold is written once. What has NOT shipped is the page, because turning one `<dl>` row
 *  into three is a layout decision at 375px AND new copy («Best rank» cannot survive the split), and
 *  both are his. Drafts R46-4/5/6 in docs/plans/life-wave-7-strings-2026-09.md §7c.
 *
 *  Pure read: no draw, no clock, no mutation. */
export function bestRankEver(world: WorldState): { rank: number; track: LadderTrack } | null {
  const track = highestLadderReached(world)
  const rank = bestRankOn(world, track)
  return rank === null ? null : { rank, track }
}

/** ⭐⭐ RULING C's SECOND SENTENCE, BUILT – the best rank she ever held on ONE NAMED TABLE.
 *
 *  ⚠ IT IS `bestRankEver`'s WHOLE FOLD with the table handed in rather than chosen, which is the
 *  point: «остальные отдельно ниже можно написать» needs the same arithmetic three times and a second
 *  copy of it is how the epilogue and the album came to disagree in the first place. Every recorded
 *  close on that table, plus the rank she is standing on now – the live term being the only thing
 *  that can see a final, partial season the wrap never reached, and asked only where she holds a
 *  point in that table, because «unranked is not a number».
 *
 *  ⚠ A CAREER THAT NEVER TOUCHED THE TABLE ANSWERS `null`, not a floor – which is what lets a caller
 *  render one row for a girl who never left the national ladder and three for a woman who went all
 *  the way, with no branch of its own. */
export function bestRankOn(world: WorldState, track: LadderTrack): number | null {
  const closed = bestSeasonClose(world, track)
  let best = closed?.rank ?? null
  if (kidPoints(world, track) > 0) {
    const live = rankIn(world, track)
    if (best === null || live < best) best = live
  }
  return best
}

/** ⭐⭐ ROUND 46 #10 – THE BEST SEASON SHE EVER CLOSED, on one named table, with the week it closed on.
 *
 *  ⚠ THE SECOND HALF OF THE ONE READER, and it exists because the album's slot 4 asks a NARROWER
 *  question than the epilogue does and its own copy says so: the fallback page reads «#N at the close
 *  of YYYY», so a live mid-season rank folded into it would make that sentence false. Same track
 *  rule, same fold, one sentence's worth of difference – which is what stops a third copy of «what is
 *  her best rank» appearing the next time somebody needs one.
 *
 *  ⚠ THE WEEK IS THE WRAP'S OWN WEEK (`seasonWrapDue`'s test, read forwards), so this is the same
 *  week the matching `season-rank` milestone carries and the page's date does not move for any career
 *  whose table is the junior one – which is every career the old milestone scan could see at all. */
export function bestSeasonClose(
  world: WorldState,
  track: LadderTrack,
  /** ⭐ ROUND 54 STEP 7 – only the seasons whose close came on or before this week (absent = all, the shipped reading). */
  closedByWeek?: number,
): { rank: number; seasonIndex: number; week: number } | null {
  let best: { rank: number; seasonIndex: number; week: number } | null = null
  for (const s of world.seasonHistory) {
    if (closedByWeek !== undefined && s.seasonIndex * WEEKS_PER_YEAR + (WEEKS_PER_YEAR - OFF_SEASON_WEEKS) > closedByWeek) continue
    // ⚠ `byTrack` IS v46 AND OPTIONAL, and the bare `endRank` is the ITF one – so a row banked
    // before v46 can answer for the junior table and for neither of the others. That is «not
    // recorded» rather than zero, the distinction `SeasonHistoryEntry.byTrack` was built around.
    const closed = track === 'itf' ? (s.byTrack?.itf?.endRank ?? s.endRank) : s.byTrack?.[track]?.endRank
    if (closed === undefined) continue
    if (best !== null && closed >= best.rank) continue
    best = {
      rank: closed,
      seasonIndex: s.seasonIndex,
      week: s.seasonIndex * WEEKS_PER_YEAR + (WEEKS_PER_YEAR - OFF_SEASON_WEEKS),
    }
  }
  return best
}

/** Pure eligibility check for a tier (Phase-4 "Season Life" slice 1, increment 2). A tier is a WINDOW
 *  `[minPoints, maxPoints]` on the kid's EARNED ranking points: eligible ⇔ the points sit inside the
 *  band. Points (not dense-rank POSITION) so a fresh/point-less kid starts at the BOTTOM (local only)
 *  and climbs local → regional → national as she earns results. No world/RNG dependency, so the bench
 *  and tests call it directly. */
export function isTierEligible(tier: TierId, points: number): boolean {
  const [minPoints, maxPoints] = TIERS[tier].enterPointBand
  return minPoints <= points && points <= maxPoints
}

/** The acceptance list as an absolute position, for the one field we actually have this week.
 *
 *  ⚠ ONE FUNCTION, TWO UNITS, AND THE UNIT IS A PROPERTY OF THE TABLE (W2-FIELD2). The ITF and
 *  domestic rungs keep a SHARE (`enterPct`): their tables are population artefacts – 199 juniors
 *  with no external anchor – so position 120 means nothing except "of these people", and a count
 *  there really would be the time bomb TierDef.enterPct describes.
 *
 *  The W rungs take an ABSOLUTE RANK (`acceptsRank`), because their table stopped being an
 *  artefact. Since this wave the merged W standings carry the REAL points-to-rank curve, so #350
 *  in it is an attempt at world #350; the real tour's entry lists are rank cuts (a W100 accepts to
 *  about #350 whether the world holds 500 players or 5,000), and a share of OUR population is the
 *  thing that would drift. It had already drifted: W35's 0.5 resolved to ~219 W points against a
 *  best-16 W15-title ceiling of 160, i.e. the second rung was unreachable from the first.
 *
 *  ⚠ THE FIELD GREW ONCE BEFORE (living-field phase W, 01.08) and the share survived it, which is
 *  why the share was right then: W35's 0.5 went from "top 100 of 200" to "top 250 of 500" with
 *  nobody editing a rule. What changed is not the size of the table but its MEANING. */
export function acceptanceRank(world: WorldState, tier: TierId): number | undefined {
  const absolute = TIERS[tier].acceptsRank
  if (absolute !== undefined) return Math.max(1, absolute)
  const pct = TIERS[tier].enterPct
  if (pct === undefined) return undefined
  // ONE derivation of "how big is this table", shared with the unranked sentinel – see `tableSize`.
  return Math.max(1, Math.round(pct * tableSize(world, TIERS[tier].track)))
}

/** THE ONE GATE, now that there are three tables (docs/specs/two-ladders.md, and the third one in
 *  docs/specs/adult-tour-and-endings.md).
 *
 *  A DOMESTIC rung reads her domestic best-6 against its band, exactly as the single ladder always
 *  did - those bands are denominated in domestic points and did not move, because the domestic
 *  point tables did not move either.
 *
 *  An ITF rung reads her ITF RANK POSITION against `enterRank`. That is the acceptance list, it is
 *  how the real tour works, and it is the same signal `entrantPctBand` already uses to pick the AI
 *  field - which is what closes the "two different entry rules for the same event" finding in
 *  rank-plateau.md 2b. A rung with no `enterRank` is open to anyone, which is what a J30 is.
 *
 *  ⚠ A WTA RUNG IS THE ITF ARM ONE TABLE UP, AND THE ON-RAMP READS THE TABLE BELOW IT. This is the
 *  same shape twice and it has to be, because it is the same problem twice: a player cannot hold a
 *  ranking in a table she has never played in, so the BOTTOM rung of every table must be opened by
 *  the table beneath it or the gate is a closed loop.
 *
 *      domestic points -> j30      (the on-ramp of the ITF table)
 *      ITF rank        -> j60/j300
 *      ITF JUNIOR points -> w15    (the on-ramp of the WTA table)
 *      WTA rank        -> w35/w100
 *
 *  So W15's `enterPointBand` of [120, MAX] is read against her ITF JUNIOR total - the currency of the
 *  table she is standing in, not the one she is stepping into - exactly as J30's [250, MAX] is read
 *  against her DOMESTIC total. The tier comments in season/calendar.ts spell out what 120 buys; this
 *  is the code they describe. Note the on-ramp is detected the same way in both arms - by the tier
 *  having no `enterPct` at all - so a future W50 that gains an acceptance list needs no change here.
 *
 *  ⚠⚠ AND SINCE 06.08 IT IS THE FLOOR ALONE. The ceiling is still computed, still named, still shown
 *  - it is simply not a REFUSAL any more. The owner's ruling on backlog #84, quoted verbatim in
 *  docs/specs/ladder-floor-2026-08.md: do not have a lower bound at all, let her play, and just lead
 *  with the more relevant tournament of the week when there is one. Measured on his own save before
 *  the change: 165 of 189 future events blocked, 112 of them for `outgrown`, and 27 of his 46
 *  remaining event weeks with nothing enterable on them at all - three fifths of a season spent
 *  standing in a slot one rung wide. The upper bound stays exactly where it was: an acceptance cut
 *  is the tour's own rule and is not ours to waive.
 *
 *  WHERE THE LOWER BOUND WENT, rather than what deleted it: `hasOutgrown` is the same verdict as a
 *  SORTING KEY. It rides on `EntryStatus.outgrown` and on `Snapshot.tierOutgrown`, the feed's
 *  per-week pick prefers the rung she has NOT passed (`preferredWeekEvent`'s ladder tiebreak, and
 *  an outgrown rung is below her working one by construction), and the card says so. See
 *  docs/specs/ladder-floor-2026-08.md. */
export function tierOpenFor(world: WorldState, tier: TierId, eventId?: string): boolean {
  // ⭐⭐ THE DOOR THAT HAS SHUT BEHIND HER (round 28 #12 Part 0). A rung she has AGED OUT of is not
  // open, and until this line the engine said it was: `tierFloorOpen` for j30 is `onRampOpen('itf')`
  // - a LATCH on domestic points crossed once and never re-examined - so `Snapshot.tierOpen.j30`
  // stayed true for ever and the oracle told the feed that a Junior Tour 30 was available to a
  // twenty-six-year-old. The feed was only ever saved from printing it by re-deriving the age gate
  // in the UI (`feedContext` in composables/tierState.ts), which is precisely the visibility-vs-
  // access shape act2-pro-tour.md §4 rules against: the closure is the ENGINE's, not the UI's guess.
  //
  // ⚠ 'old' ONLY, NEVER 'young', and the asymmetry is the same one the feed already states. A rung
  // she has aged out of can never open again, so calling it open is simply false; a rung she is too
  // YOUNG for opens on a birthday, and the oracle saying "shut" about it would take the aspiration
  // card away and put the empty weeks back (the 06.08 ruling).
  //
  // ⚠ AND IT IS `tierOpenFor` AND NOT `tierFloorOpen`, DELIBERATELY. `tierOutgrown` reads the FLOOR
  // of the rung three above, and its own age clause is the one that decides what a shut door up
  // there means for the rung below it («a door she cannot open yet cannot close the one behind
  // her»). Putting the age gate in the floor would answer that question a second time, from here,
  // for rungs this change has no business touching. R10-5 still holds in the direction it is
  // written: `availabilityStatus`' age branch already blocks an aged-out event, so a rung the
  // calendar now shuts was never enterable anyway.
  if (tierAgeBlock(tier, kidAgeAt(world, world.week)) === 'old') return false
  return tierFloorOpen(world, tier, eventId)
}

/** HOW MANY RUNGS OF THE LADDER ARE LIVE AT ONCE – the sliding window's width (act2-pro-tour.md §11,
 *  owner ruling 11). Three, and the three are her working rung plus the two she overlaps with.
 *
 *  ⚠ MEASURED, NOT PICKED (§11.1). Two-rung windows carry 2.6-5.1 playable weeks of eight and half
 *  of them are too thin; three-rung windows carry 5.2-6.0 through the middle of the ladder. So three
 *  is the narrowest width that still leaves a real week-to-week choice at every stage. */
const WINDOW_RUNGS = 3

/** ...AND THE TOP OF THE LADDER NEVER SLIDES (§11.1's «в этом случае добавить еще диапазон... 50 +
 *  75 + 100 + 125, когда какой-то совсем перерастает - добавляем новый, а старый уходит», and
 *  «предыдущие тиры никуда не уходят»). The last four rungs have no ceiling at all, so the window
 *  WIDENS to four when she reaches the top - which is exactly what the measurement asks for: three
 *  of the rare top rungs carry only 2.2-2.3 playable weeks of eight, four carry 3.6. Above them is
 *  act 3's mandatory regime, where the big events are compulsory and the rungs below stay open as
 *  filler; until it exists, "the ladder ran out" is the honest reason a rung stops closing. */
const TERMINAL_RUNGS = 4

/** HAS SHE PASSED THIS RUNG? The CEILING half of the window, and the half that did not exist before
 *  W2-WINDOW on any rung above the domestic three.
 *
 *  ⚠ ONE RULE, NO NEW NUMBERS, AND THAT IS THE POINT. A rung closes when the rung THREE ABOVE IT
 *  opens to her – so its ceiling is the next-but-two rung's floor, read through that rung's own
 *  gate in that rung's own currency (domestic points for the domestic rungs, an ITF rank for the
 *  junior ones, the real tour's absolute WTA cuts for the professional ones). Nothing is converted
 *  between tables, nothing is invented, and a re-tuned floor re-tunes the ceiling under it for free.
 *
 *  What it produces, walked end to end: {local} -> {local, regional} -> {local, regional, national}
 *  -> {regional, national, j30} -> {national, j30, j60} -> {j30, j60, j300} -> {j60, j300, w15} ->
 *  {j300, w15, w35} -> {w15, w35, w50} -> {w35, w50, w75} -> {w50, w75, w100} -> {w50, w75, w100,
 *  wta125}. Three rungs at every stage, sliding one at a time, widening to four at the top: the
 *  owner's own worked example («Local 0-100, Regional 80-180, National 150-250, J30 = National +
 *  0-100...  цифры примерные, я хочу показать логику скользящего окна») expressed as its logic
 *  rather than as its numbers.
 *
 *  ⚠ WHY THE FLOOR AND NOT THE NET VERDICT. It asks `tierFloorOpen` of the rung above, never
 *  `tierOpenFor`: reading the net verdict would make the closure a chain, so a rung closing three
 *  storeys up would RE-OPEN the rung at the bottom (a professional's feed would recover its
 *  Regionals). "Has she reached it" is the question; "is it still hers" is a different one.
 *
 *  ⚠ AND IT IS A ROLLING TEST, NOT A LATCH, ON PURPOSE. If her ranking falls back out of the rung
 *  above's acceptance list, the rung below re-opens - the window slides DOWN with her. A latch would
 *  be the boredom failure the owner has ruled against twice: a career that slips must still have
 *  tennis somewhere, and «игрок должен иметь возможность играть... чтобы не скучал» governs.
 *
 *  ⚠⚠ AND THE RUNG ABOVE MUST BE ONE SHE CAN ACTUALLY WALK THROUGH TODAY - THE AGE CLAUSE, and it
 *  is not a special case, it is the same sentence. The three cross-table seams open on LATCHES
 *  («she has crossed this table's front door»), and a latch does not know about birthdays: a
 *  thirteen-year-old with a J300 title holds 300 ITF points, which clears W15's 120-point on-ramp
 *  instantly - so without this clause J30 would close three years before W15's age gate lets her
 *  in, and a girl whose acceptance-list rungs then slipped would have NOTHING open. That is exactly
 *  the boredom failure the owner has ruled against twice, arriving through the ceiling instead of
 *  through the cap. A door she cannot open yet cannot close the one behind her. */
export function tierOutgrown(world: WorldState, tier: TierId): boolean {
  const i = TIER_LADDER.indexOf(tier)
  if (i < 0 || i >= TIER_LADDER.length - TERMINAL_RUNGS) return false
  // ⚠⚠ THE PRO CAP RE-OPENS THE LADDER BELOW IT - ruling 2, and it is an ACCESS rule rather than the
  // visibility one it replaces. «игрок должен иметь возможность играть, если не w-серии то где-то
  // еще, чтобы не скучал»: the tour's own age rule (the AER, §5) caps a sixteen-year-old at 12
  // professional entries and a seventeen-year-old at 16, and once that allowance is spent the
  // window - which by then is all professional - has nothing left to offer her for the rest of the
  // season. MEASURED before this clause, tools/boredom-guard.ts, 8 maximal-grinder careers x 260
  // weeks: 516 cap refusals over 317 weeks, and 144 of those weeks had NOTHING else, every one of
  // them because the ceiling had closed the J or domestic event sitting on it. So a spent pro
  // allowance lifts the ceiling on the NON-professional rungs until her next birthday - she may
  // enter the junior and national tennis she has technically outgrown, which is exactly what
  // ruling 2 promises and what the old feed-level "substitution" could only ever SHOW her.
  //
  // It is deliberately narrow: professional rungs never re-open (the cap is about them), it lasts
  // only while the allowance is spent, and the allowance turns over on her birthday - so it can never
  // be the reason a twenty-year-old is offered a J30, because `proPerYearByAge` is unlimited from 18.
  //
  // ⚠⚠ "UNTIL HER NEXT BIRTHDAY" AND "TURNS OVER ON HER BIRTHDAY", AND BOTH SAID "SEASON" UNTIL 26.09
  // (B-P3-09's class, found by reading this note against the function it calls). The line below asks
  // `proEntryCapUsage`, whose window is `kidAgeAt(row) === kidAgeAt(event)` - her BIRTHDAY YEAR since
  // P2, never the season block (`world/entryCaps.ts` carries the measurement that moved it). So the
  // lift this clause grants ended on a date this note named wrongly, in the same direction and for the
  // same reason as `world/medical.ts`' two refusal notes. The mechanism is untouched: nothing here
  // changes, only the sentence describing when it stops.
  if (TIERS[tier].track !== 'wta' && proEntryCapUsage(world, world.week).remaining <= 0) return false
  const above = TIER_LADDER[i + WINDOW_RUNGS]
  // ⚠ HER AGE, NOT THE BAND'S (owner ruling 1, 09.08 - world/age.ts). «A door she cannot open yet
  // cannot close the one behind her» is the rule this line implements, and the door in question opens
  // on HER birthday: a December girl keeps her junior rungs eleven months longer than a January one
  // because W15 is eleven months further away from her. Reading the band shut them a year early.
  if (!isTierAgeOpen(above, kidAgeAt(world, world.week))) return false
  // ⚠ AND THE ACCELERATOR RIDES THE SAME SENTENCE FOR FREE (P1) – no clause was added here, which is
  // the point worth recording. «A door she cannot open yet cannot close the one behind her» is
  // exactly what a junior's Accelerator ceiling is, and because that ceiling lives INSIDE
  // `tierFloorOpen` (unlike the age gate, which `tierFloorOpen` does not ask), the line below already
  // says it. What it produces is the right shape and was checked rather than assumed: a junior
  // outside the year-end top twenty never outgrows J300 (W35 is shut to her), and W15 never closes
  // behind her while she is a junior (W75 is shut to her) - so the rungs she is allowed to play stay
  // open, which is the boredom failure the owner has ruled against twice, prevented rather than
  // caused. docs/specs/junior-access-2026-08.md §2d.
  return tierFloorOpen(world, above)
}

/** THE PLAY DOWN RULES (P1 step 2, docs/specs/play-down-2026-08.md; the owner, 15.08: «да, делаем
 *  тоже»). The 2026 WTT Regulations' own ceiling on the bottom of the ladder, quoted verbatim in
 *  docs/research/ranking-points-by-tier.md §4c C:
 *
 *    > *"Players with a WTA ranking of 1-50 in Singles … cannot Enter, accept a Wild Card and/or
 *    >  compete"* – in the ITF World Tennis Tour's events;
 *
 *  and its second limb, docs/research/real-ladder-pace.md §4: **a player ranked WTA #1-150 may not
 *  enter W15 or W35 at all**, which that document names *"the real `tierOutgrown` … a hard rank cut
 *  at #150, not a sliding window"*.
 *
 *  ⚠ A PLAIN MUTABLE OBJECT for the A/B idiom, like every other table in this wave. `0` on either
 *  cut is a meaningful OFF: nobody is barred.
 *
 *  ⚠ SCOPE IS THE W SERIES, NOT THE W TABLE – `isWSeriesTier`. A WTA 125 is a WTA event, and the
 *  rule is about the ITF's. Barring a top-50 from the rungs she is top-50 BECAUSE of would be the
 *  opposite of the rule. */
export const PLAY_DOWN = {
  /** a WTA ranking at or inside this is barred from EVERY W-series event */
  fromAllW: 50,
  /** ...and at or inside this, from the two bottom rungs (`lowW`) */
  fromLowW: 150,
  /** which rungs "the bottom" means. The two the regulation names. */
  lowW: ['w15', 'w35'] as readonly TierId[],
  /** ⭐⭐ AND THE DOMESTIC LADDER IS SHUT ONCE SHE IS ON THE PROFESSIONAL TABLE – round 28 #12,
   *  docs/specs/the-calendar-she-can-reach-2026-08.md Part 0. `false` is a meaningful OFF, like a
   *  `0` cut above.
   *
   *  ⚠ IT IS A TABLE AND NOT A RANK CUT, AND THAT IS THE WHOLE OF WHY IT IS A SEPARATE LIMB. The two
   *  cuts above are quoted from the WTT Regulations, which govern the ITF's OWN events; the domestic
   *  ladder is OURS (TIERS.j30's note: «it is ours, not the ITF's»), so no regulation has a number
   *  for it. A rank cut also cannot express the rule act2-pro-tour.md §4 actually gives – «Если
   *  national доступен - показывать только их», the domestic family collapsing upward – because a
   *  professional ranked #400 is past the club draws exactly as surely as one ranked #40 is.
   *  `activeLadderOf` is the engine's own one answer to which table is hers, and it is already what
   *  the FEED filters on (round-21 #5, `paysIntoHerTables` in composables/tierState.ts). This limb
   *  is that rule moved off the screen and into the ladder, which is what §4 asks for: the closure
   *  is the engine's latch, not the UI's guess. */
  domesticFromProTable: true,
}

/** IS SHE TOO STRONG FOR THIS RUNG? A rank READ, and the difference between a read and a latch is
 *  the whole of what makes it safe.
 *
 *  ⚠⚠ THE OWNER NAMED THE PROPERTY HIMSELF (15.08): «когда она вывалится из топ-50 и топ-150 оно
 *  само откроется обратно». It re-reads `kidRankWta` every time it is asked and persists NOTHING, so
 *  the week she drops back the rung is hers again. `tests/play-down.test.ts` asserts both directions
 *  in one case – cross the line and lose the rung, fall back and get it back – and that the world's
 *  serialisation is byte-identical across the round trip, which is "nothing persists" made mechanical
 *  rather than promised.
 *
 *  ⚠ IT IS THE SAME SHAPE AS `tierOutgrown` ON THE W RUNGS AND THE OPPOSITE OF IT ON THE JUNIOR ONES,
 *  and the distinction is worth stating because it is easy to get backwards. `tierOutgrown`'s own
 *  note calls it "a ROLLING TEST, NOT A LATCH", and on a W rung it is: it asks `tierFloorOpen` of the
 *  rung three above, whose W arm is a live rank read. On a JUNIOR rung it is not, because there the
 *  rung three above is W15 and W15's door is `onRampOpen` – a latch, set once and never cleared. So
 *  "the window slides back down with her" is true of the professional ladder and false of the junior
 *  one, by construction. This rule is a live read everywhere, on every rung it touches.
 *
 *  ⚠ AND "UNRANKED IS NOT A RANK" ONE LAST TIME. A girl with no W points holds no W ranking, so she
 *  cannot be barred by one – the sentinel would otherwise read a missing cache as a number. */
export function playDownBars(world: WorldState, tier: TierId): boolean {
  // ⭐⭐ THE DOMESTIC LIMB (round 28 #12 Part 0) – the same rule pointing at the bottom of the
  // ladder, and it is here rather than in a gate of its own precisely so it inherits everything
  // this one already has: `hasOutgrown` folds it into the ONE "she is past this rung" answer,
  // `tierFloorOpen` closes the rung, `entryVerdict` refuses with a sentence that says she is too
  // GOOD for it, and none of the three can drift from the others.
  //
  // ⚠ WHY THE DOMESTIC RUNGS NEEDED IT AND THE SLIDING WINDOW COULD NOT REACH THEM. Both of their
  // ceilings are denominated in DOMESTIC points, a currency a world-tour player stops earning:
  // `outgrewTier` reads a total that is 0 for a professional (⚠ ROUND 42 #7: season-to-date when
  // this was written, a rolling 52 weeks now – the CONCLUSION is unchanged, because a professional
  // stops entering domestic events and a book she never adds to ages out to zero inside a year;
  // what moved is how long it takes, not where it ends), and `tierOutgrown`
  // asks whether the rung THREE ABOVE is open - j30/j60/j300, which are U18 and therefore shut for
  // ever past eighteen, so its own age clause vetoes the closure. Measured on the owner's save at
  // 26, WTA #110: `Local Open` OPEN with `outgrown=n` and four of her twelve open slots, while
  // Regional and National refused her for want of national points she can no longer earn. One
  // disease, both signs.
  //
  // ⚠ IT IS THE SAME SHAPE AS THE W LIMBS ONE STOREY UP, WITH ONE HONEST DIFFERENCE: those reverse
  // themselves when her rank falls back, and this does not, because `activeLadderOf`'s professional
  // arm is permanent by construction (`wtaEverCounted` reads the unpruned high-water mark). That is
  // deliberate and it is not the boredom failure: a professional whose W book has aged out still
  // holds her W15/W35 on-ramp latch, so the rungs she keeps are the ones one table UP, not one
  // table down. `tests/tier-window.test.ts` asserts she is never stranded.
  if (TIERS[tier].track === 'domestic') {
    return PLAY_DOWN.domesticFromProTable && activeLadderOf(world) === 'wta'
  }
  if (!isWSeriesTier(tier)) return false
  if (kidPoints(world, 'wta') <= 0) return false
  const rank = world.kidRankWta ?? tableSize(world, 'wta')
  if (PLAY_DOWN.fromAllW > 0 && rank <= PLAY_DOWN.fromAllW) return true
  return PLAY_DOWN.fromLowW > 0 && PLAY_DOWN.lowW.includes(tier) && rank <= PLAY_DOWN.fromLowW
}

/** The refusal's own words, shared by the calendar's verdict and the turnstile so they cannot drift.
 *  It says what she may play INSTEAD, which is the promise every refusal in this engine carries
 *  («игрок должен иметь возможность играть… чтобы не скучал»), and it says the rule is about being
 *  too good – there is nothing here to apologise for. */
export function playDownRefusalDetail(tier: TierId, rank: number): string {
  // ⭐ THE DOMESTIC LIMB'S OWN SENTENCE, in this one function so the copy cannot drift from the
  // rule. It names a TABLE rather than a cut because the limb is a table (see PLAY_DOWN), and it
  // keeps the family's voice: the refusal is about being too good, and it says what is hers instead.
  if (TIERS[tier].track === 'domestic') {
    return `${TIERS[tier].label} pays national points – she is on the world tour now, at #${rank}. The bigger draws are hers.`
  }
  const cut = PLAY_DOWN.lowW.includes(tier) && rank > PLAY_DOWN.fromAllW ? PLAY_DOWN.fromLowW : PLAY_DOWN.fromAllW
  return `${TIERS[tier].label} is closed to the world's top ${cut} – she is #${rank}. The bigger draws are hers now.`
}

/** MAY A JUNIOR STAND ON THIS RUNG AT ALL – the Junior Accelerator, asked of the kid (P1,
 *  docs/specs/junior-access-2026-08.md; the rulebook and the modelling choice are documented at
 *  length in world/entryCaps.ts, which owns the table).
 *
 *  ⚠ THREE THINGS IT IS DELIBERATELY NOT, each of which is a way this could have gone wrong:
 *
 *  1. **It is not asked of an adult.** Past junior eligibility (`isJuniorAge`, derived from the J
 *     rungs' own U18 ceiling) this returns true and she enters on her professional ranking exactly
 *     as she does today. The Accelerator is a junior's route, not a professional's ceiling – and the
 *     day it started capping professionals it would be modelling a rule that does not exist.
 *  2. **It is not asked about W15.** The bottom rung has its own door, the junior-reserved place,
 *     and it is the one rung of the professional ladder the sport genuinely holds open for juniors.
 *     So this can never leave a junior with nothing: her whole junior calendar and W15 remain.
 *  3. **It is not asked about a WTA rung.** `isWSeriesTier` is the ITF World Tennis Tour's five, and
 *     the Accelerator's table stops at W100 – see `W_SERIES` for why reading it against the whole
 *     `track === 'wta'` family would have barred a seventeen-year-old from the majors.
 *
 *  A rank READ, not a latch: it re-reads the banked year-end standing every time, so a season that
 *  ends inside the junior top twenty opens the rungs for the season that follows and a season that
 *  does not closes them again. Nothing persists. */
export function juniorAccessOpen(world: WorldState, week: number, tier: TierId): boolean {
  if (!isWSeriesTier(tier) || tier === 'w15') return true
  if (!isJuniorAge(kidAgeAt(world, week))) return true
  // ⭐⭐ THE ORDINARY DOOR FIRST – OWNER, 16.08, AND THE CLAUSE UNDER THIS ONE WAS A REAL DEFECT.
  //
  // He asked why we refuse a fifteen-year-old at W35/W50/W75 when the regulations admit her and cap
  // only how MANY she may play. He is right, and the research says it in a primary-source quote
  // (`docs/research/ranking-points-by-tier.md` §4-C2): *"W75 HAS NO AGE FLOOR OF ITS OWN. The only
  // age thresholds anywhere in the 2026 ITF WTT Regulations are 14 ... and 18, the AER cut-off. A
  // 15-, 16- or 17-year-old is limited only by her per-year COUNT."* The four rungs share one
  // section, "System of Merit", and §4-A is equally blunt about it: there is no threshold anywhere
  // in it – an unranked player is not refused a W75, she is placed at the bottom of the list.
  //
  // ⚠ SO THE ACCELERATOR IS A RESERVED PLACE, NOT A TURNSTILE. It sets main-draw places ASIDE for
  // juniors near the top of the junior list – an extra way in for a girl who would not make the
  // acceptance list at all. P1 made it the only way in, which turns a privilege into a ceiling and
  // models a rule that does not exist. Its own note argued the OR "would change nothing, because our
  // acceptance cut already admits 93% of careers to a W75" – true when written, and P3 then tightened
  // every cut on the ladder while P1 and P2 slowed her down. Measured after all of it: **62 careers
  // of 90 clear W35's own #700 cut at seventeen and are refused by their birthday.**
  //
  // ⚠ AND THE BRAKE IS NOT REMOVED WITH THE CEILING, which is why this is a correction rather than a
  // loosening: the per-year count he names is the AER, it ships, and P2 put it on a birthday-to-
  // birthday window (14 -> 8 of which at most 3 at W75+, 15 -> 10, 16 -> 12, 17 -> 16). What comes
  // back is the GRADIENT – a seventeen-year-old who has earned the rank may enter the rung she has
  // earned, and the Accelerator still lets a top-twenty junior in above it.
  return meetsAcceptanceCut(world, tier) || juniorReservedPlace(world, week, tier)
}

/** THE RESERVED PLACE ALONE – the Accelerator's own answer, and FALSE for everyone it does not apply
 *  to: an adult, W15 (which has its own junior-reserved method), and every rung outside the ITF
 *  five, because the programme's table stops at W100.
 *
 *  ⚠ IT EXISTS BECAUSE `juniorAccessOpen` CANNOT BE THE SECOND ARM OF AN OR, and the guard caught me
 *  trying (16.08). That function answers "do the junior rules stand in her way", so it says TRUE for
 *  everything it has no opinion about – an adult, a WTA 125 – and an OR against it therefore admits a
 *  twenty-five-year-old who misses the cut by four hundred places. `tests/rankingGate.test.ts` went
 *  red on exactly that, on six worlds, with the message it was written for: the calendar says open
 *  and the turnstile says locked. This is the same question narrowed to what it actually grants. */
export function juniorReservedPlace(world: WorldState, week: number, tier: TierId): boolean {
  if (!isWSeriesTier(tier) || tier === 'w15') return false
  if (!isJuniorAge(kidAgeAt(world, week))) return false
  return acceleratorAdmits(world, week, tier, yearEndJuniorRank(world))
}

/** ⭐⭐ HER OWN WILD CARD (round 21 #2b) – the SAME rule the eight held places in the AI draw are
 *  filled by, asked about her instead of about a cohort id. `wildCardWindow` is one function and
 *  both sides call it, which is the whole of what "on the same rule as everybody else" means here:
 *  it is not a promise, it is the absence of a second implementation to drift from the first.
 *
 *  ⚠ IT TAKES AN EVENT ID, WHICH IS WHY IT IS NARROW AND SEPARATE – the same shape and the same
 *  argument as `juniorReservedPlace` above. A wild card is a fact about ONE tournament (this Slam is
 *  played in her country; the other three are not), while every other clause on this ladder is a
 *  fact about a RUNG. So this is the question narrowed to exactly what it grants, and it answers
 *  FALSE for everything it has no opinion about – every rung but the Slam, an unranked girl, a girl
 *  the acceptance list already admits, and a Slam played anywhere else.
 *
 *  ⚠ AND `eventId` IS OPTIONAL BECAUSE THE CALENDAR'S VERDICT IS PER-RUNG AND THE TURNSTILE'S IS
 *  PER-EVENT. `tierFloorOpen(world, tier)` with no event is the honest per-rung summary – "the Slam
 *  takes the top 112" – which is what `Snapshot.tierOpen` and the tier guide should keep saying. The
 *  two gates only have to agree when they are asked about the SAME event, and since 17.08
 *  `tests/rankingGate.test.ts` asks them that way. See the ⚠ note there.
 *
 *  ⚠ A GIFT SHE MAY STILL DECLINE: it opens a door, it never enters her. Every availability rule
 *  below it – exams, injury, the doctor's veto, the entry cap, a booked family week – is asked
 *  afterwards and unchanged. */
export function homeWildCardPlace(world: WorldState, tier: TierId, eventId?: string): boolean {
  if (tier !== WILD_CARD.tier) return false
  // ⚠⚠ THE WORLD-LEVEL GATES COME FIRST, AND THE ORDER IS A MEASURED FIX RATHER THAN A TIDY-UP
  // (18.08). The event-less scan below was added the same day and sat UNDERNEATH the per-event work,
  // so `toSnapshot` - which asks `tierOpenFor` for ALL SIXTEEN rungs - ran a season scan with a
  // `hostNationOf` draw per event, sixteen times per snapshot. Two test files began timing out at 5s
  // with zero assertion failures. These three checks decide almost every player in O(1) and none of
  // them looks at an event, so hoisting them is free and the semantics are unchanged.
  //
  // UNRANKED IS NOT RANK ONE, the same guard `meetsAcceptanceCut` carries and for the same reason:
  // with nobody holding a point the whole field ties at zero and a fresh fourteen-year-old reads as
  // world #1. A wild card is for a player of roughly the level, and "no professional result at all"
  // is not that.
  if (kidPoints(world, 'wta') <= 0) return false
  const total = tableSize(world, 'wta')
  if (!wildCardWindow(tier, world.kidRankWta ?? total, total, acceptanceRank(world, tier))) return false
  // ⚠ WITHOUT AN EVENT, ASK THE CARD SHE IS ACTUALLY LOOKING AT (18.08, the owner: «есть дефект -
  // чиним»). This used to return FALSE for a missing `eventId`, which was right for the turnstile and
  // wrong for the CALENDAR: `Snapshot.tierOpen` is built per rung with no event, `tierState.ts` judges
  // every card on it, and so a girl holding a wild card to a Slam was shown a SHUT rung and admitted
  // at the door. The calendar can never be more generous than the turnstile - both ask this one
  // function - only as generous. An empty season answers false, exactly as before.
  if (eventId === undefined) {
    return world.season.some(
      (e) => e.tier === tier && e.week >= world.week && hostNationOf(world.seed, e.id) === world.profile.country,
    )
  }
  return hostNationOf(world.seed, eventId) === world.profile.country
}

/** ⭐⭐ THE ALTERNATES LIST – her queue position below the cut, and whether the queue has reached her.
 *
 *  Returns 0 when she is not on the list at all; otherwise her place in it, 1-based. `1` means she is
 *  first in line. The CALLER compares that against `alternatePlacesOpen` – see `alternateListPlace`.
 *
 *  ⚠⚠ PURE ARITHMETIC OFF THE TABLE, AND THAT IS THE OWNER'S WHOLE POINT. The world rolls how many
 *  players withdrew; her position among those waiting is her rank minus the cut and nothing else. She
 *  can read it on the card before she commits, which is what makes this MORE plannable than the cliff
 *  it replaces rather than less - «доп. окно допуска… тогда как раз и проще планировать будет».
 *
 *  ⚠ IT NEEDS A REAL PROFESSIONAL RANKING, the same guard `meetsAcceptanceCut` carries: with nobody
 *  holding a point the field ties at zero and an unranked fourteen-year-old reads as world #1, which
 *  would put her first in every queue in the game. */
export function alternateQueuePosition(world: WorldState, tier: TierId): number {
  const accepts = acceptanceRank(world, tier)
  if (accepts === undefined) return 0
  if (kidPoints(world, 'wta') <= 0) return 0
  const rank = world.kidRankWta ?? tableSize(world, 'wta')
  if (rank <= accepts) return 0
  const behind = rank - accepts
  return behind <= ALTERNATES.places ? behind : 0
}

/** ...and whether the queue actually reached her at THIS event: she is on the list and enough chairs
 *  opened. Both halves are visible to her before she decides – `Snapshot` carries them. */
export function alternateListPlace(world: WorldState, tier: TierId, eventId?: string): boolean {
  const queue = alternateQueuePosition(world, tier)
  if (queue === 0) return false
  const event = eventId === undefined ? null : world.season.find((e) => e.id === eventId)
  if (event === null || event === undefined) return false
  return queue <= alternatePlacesOpen(world.seed, event)
}

/** HER OWN WAY IN: the rung's published acceptance cut, read against the W table. Extracted so the
 *  ordinary door and the reserved place are the SAME sentence in both places that ask – `tierFloorOpen`
 *  returns it and `juniorAccessOpen` offers it first, and one expression cannot disagree with itself. */
function meetsAcceptanceCut(world: WorldState, tier: TierId): boolean {
  const accepts = acceptanceRank(world, tier)
  if (accepts === undefined) return false
  // ⚠ THE SENTINEL IS THE W TABLE'S OWN SIZE, NOT THE COHORT'S – see `tableSize`. With
  // `cohort.length + 1` a missing cache read as world #200 and cleared this cut and five above it.
  return kidPoints(world, 'wta') > 0 && (world.kidRankWta ?? tableSize(world, 'wta')) <= accepts
}

/** ⭐⭐⭐ v85 T6 – **THE FOURTH DOOR: HER FROZEN ENTRY STANDING.** The ruled protected rank
 *  (20.09: her rank at `pausesWeek`, 12 entries, 156 weeks) asked as the only question an acceptance
 *  list can use – does the standing she paused on clear this rung's cut, and is the entitlement still
 *  live.
 *
 *  ⚠⚠ IT LIVES **HERE**, BESIDE `meetsAcceptanceCut`, `juniorReservedPlace`, `homeWildCardPlace` AND
 *  `alternateListPlace`, AND THAT IS R10-5 RATHER THAN TIDINESS. `tierFloorOpen` below says it in as
 *  many words about the door that taught it: «a door the calendar does not know about shows her a
 *  SHUT rung and admits her anyway». A freeze written only into `entryVerdict` would be exactly that
 *  – the season feed hiding the very cards a returning mother can enter, while the turnstile let her
 *  through – which is the disagreement `tests/rankingGate.test.ts` exists for. One function, both
 *  gates, and neither can drift.
 *
 *  ⚠ IT IS A **DOOR** AND NOT A SECOND RANK. Nothing here touches `world.kidRankWta`; her chip, her
 *  stats tab and the AI field all go on saying what they said. She really is where the table says she
 *  is, and the freeze is a list admitting her anyway – which is the real rule, and is also what makes
 *  §2 T6's trap mechanical: she gets INTO the big draws and the staged factor is what loses them.
 *
 *  ⭐⭐ AND HER LIVE RANKING NEEDS NO NEW CODE TO FALL WHILE SHE IS AWAY. `WINDOW_BY_TRACK` and
 *  `windowedBestSum` count only results inside the window, so 51 weeks with no new entry age her
 *  points out BY CONSTRUCTION. There is no decay to write here and writing one would be a second,
 *  disagreeing spelling of a rule that already ran; T9 MEASURES it.
 *
 *  ⚠ FOUR CLAUSES, EACH ITS OWN LINE:
 *    · SOMETHING WAS FROZEN – `protectedRank` is null for a career that paused holding no counting W
 *      result («unranked is not rank one», this file's own sentence), and a comeback with no freeze is
 *      a real state rather than a gap (`ComebackState`'s own argument: a comeback is a FACT and a
 *      freeze is an ENTITLEMENT);
 *    · SHE HAS ENTRIES LEFT – the twelfth is the last, and at 0 this is false for ever after;
 *    · IT HAS NOT EXPIRED – `week >= validUntilWeek` closes it, asked of the **EVENT's** week and never
 *      today's on R10-17's rule (`layoffCovering` and `pauseCovering`'s own discipline): a December
 *      horizon must not book her into a March draw on a protection that runs out in January;
 *    · AND THE **W TRACK ONLY**, which is a narrowing with an argument. A frozen RANK can only act
 *      where a rung reads a rank cut in the same currency, and `acceptanceRank` is an ABSOLUTE rank
 *      only on the W rungs – the ITF and domestic tables keep a SHARE, the domestic band is
 *      denominated in POINTS, the junior rungs are shut on AGE for every woman this arc can reach
 *      (24–35 against under-19), and both on-ramps LATCH and never un-latch. There is no second table
 *      where this number would mean anything, and `rankAtPause` is captured in that currency for it.
 *
 *  ⚠ ONE CONSEQUENCE IS REPORTED RATHER THAN DISCOVERED: `tierOutgrown` is `tierFloorOpen(world,
 *  above)`, so a live freeze that opens a rung three up also makes the rungs below read `outgrown`.
 *  That is a LABEL and never a refusal (the 06.08 ruling), and it is arguably true of a woman whose
 *  ENTRY standing is top-50 – but it is a real interaction with the sliding window and it is carried
 *  to the owner as a question rather than special-cased here.
 *
 *  Pure read, ZERO RNG draws, and identically false for every career that never paused – which is
 *  every career in the frozen corpus. */
export function protectedRankPlace(world: WorldState, tier: TierId, week: number): boolean {
  const freeze = world.comeback?.protectedRank ?? null
  if (freeze === null) return false
  if (freeze.entriesLeft <= 0) return false
  if (week >= freeze.validUntilWeek) return false
  if (TIERS[tier].track !== 'wta') return false
  const accepts = acceptanceRank(world, tier)
  return accepts !== undefined && freeze.rank <= accepts
}

/** THE FLOOR half – "has she reached this rung", which is the whole of what `tierOpenFor` used to
 *  ask. Kept as its own exported name because the ceiling above has to ask it about a DIFFERENT rung
 *  than the one being judged, and because "reached" and "still hers" are two questions. */
export function tierFloorOpen(world: WorldState, tier: TierId, eventId?: string): boolean {
  const def = TIERS[tier]
  if (def.track === 'itf') {
    // The on-ramp rung is a threshold she crossed once (see WorldState.onRampCleared and
    // `latchOnRamps`); the rungs above it read her CURRENT ITF rank, because they are acceptance
    // lists and an entry list is never judged on a ranking she used to hold.
    const accepts = acceptanceRank(world, tier)
    if (accepts === undefined) return onRampOpen(world, 'itf')
    return kidPoints(world, 'itf') > 0 && world.kidRank <= accepts
  }
  if (def.track === 'wta') {
    // ⚠⚠ THE PLAY DOWN RULES COME FIRST, AND ABOVE THE ON-RAMP BRANCH DELIBERATELY (P1 step 2). W15
    // returns out of the `accepts === undefined` arm below, so a check placed after it would never be
    // asked about the one rung the #150 limb is most about. It is the only refusal on this ladder
    // that fires because she is too GOOD, and it self-reverses – see `playDownBars`.
    if (playDownBars(world, tier)) return false
    // Same shape one table up, and the latch matters MORE here: the J rungs shut at eighteen on age,
    // so from her birthday she can never earn another junior point - a W15 on-ramp read against a
    // rolling junior window would close on its own a year later with nothing she could do about it.
    const accepts = acceptanceRank(world, tier)
    if (accepts === undefined) return onRampOpen(world, 'wta')
    // ⚠⚠ A JUNIOR HAS TWO WAYS IN AND EITHER WILL DO – see `juniorAccessOpen`, which offers the
    // rung's own cut first and the Accelerator's reserved place second. It was an AND until 16.08 on
    // an argument that had gone stale ("read as an extra door it would change nothing, because our
    // acceptance cut already admits 93% of careers to a W75") – P3 then tightened every cut on this
    // ladder.
    //
    // ⚠ THE AGE CLAUSE IS LOAD-BEARING AND IT IS EASY TO DROP. `juniorAccessOpen` answers TRUE for an
    // adult – the junior rules simply do not apply to her – so an unguarded OR against it would admit
    // a twenty-five-year-old who misses the cut by four hundred places. For a junior this reads
    // "her own cut OR the Accelerator"; for an adult it reads "her own cut", and that is the whole of
    // the difference.
    // ⭐ AND SINCE 17.08 A THIRD DOOR, ASKED LAST AND ONLY WHEN AN EVENT IS NAMED (round 21 #2b).
    // `eventId` is absent for every per-rung caller – `Snapshot.tierOpen`, the coach market's week
    // scan, `tierOutgrown` – so all of them read exactly the acceptance cut they read before and
    // this line is provably inert for them. It is the TURNSTILE that names an event, and
    // `entryVerdict` asks the same three doors in the same order.
    // ⭐ AND A FOURTH SINCE 18.08 – THE ALTERNATES LIST, which is the rung's MIDDLE. Above the cut she
    // enters; within four places below it she is in the queue, and she takes a chair when enough of
    // the field withdrew. Asked here as well as at the turnstile on the lesson the wild card taught
    // the same day: a door the calendar does not know about shows her a SHUT rung and admits her
    // anyway. See `alternateQueuePosition` - her place in the queue is arithmetic, never a roll.
    // ⭐⭐⭐ AND A FIFTH SINCE v85 T6 – THE FREEZE (`protectedRankPlace` above). It is asked HERE as
    // well as at the turnstile on the lesson the wild card taught on 18.08, quoted one line up: a
    // door the calendar does not know about shows her a SHUT rung and admits her anyway. For a woman
    // whose W book has aged out across a 51-week pause that is not an edge case – it is every card of
    // her comeback. ⚠ `world.week`, exactly as the junior reserved place above reads it: this
    // function answers «where does she stand with this rung TODAY», and `entryVerdict` asks the same
    // predicate of the EVENT's week where an event is named. Inert for every career with no
    // `world.comeback`, which is every career in the corpus.
    return (
      meetsAcceptanceCut(world, tier) ||
      juniorReservedPlace(world, world.week, tier) ||
      homeWildCardPlace(world, tier, eventId) ||
      alternateListPlace(world, tier, eventId) ||
      protectedRankPlace(world, tier, world.week)
    )
  }
  // ⚠⚠ THE FLOOR HALF ONLY, AND THIS LINE IS WHERE THE 06.08 RULING NEARLY LEAKED PAST. It read
  // `isTierEligible(tier, ...)`, which is the WHOLE band - both bounds - so the domestic ceiling was
  // living inside the FLOOR test as well as in `tierOutgrown`. Taking the ceiling out of
  // `tierOpenFor` alone would therefore have left Local shut at 86 domestic points while
  // `entryStatus`' domestic arm (which only ever tested `points < minPoints` for the floor) admitted
  // her - the calendar saying shut and the turnstile letting her through, which is the exact R10-5
  // disagreement `tests/rankingGate.test.ts` was written for, arriving from the opposite side.
  // `isTierEligible` stays as it is: it is the BAND predicate, and its only other readers are the
  // on-ramps, whose bands have no ceiling (`[250, MAX]`, `[120, MAX]`) so the two readings agree
  // there by construction.
  //
  // ⭐⭐ THE PLAY DOWN RULES COME FIRST HERE TOO (round 28 #12 Part 0), and above the floor for the
  // same reason they sit above the on-ramp branch in the W arm: the floor is denominated in
  // domestic points, so for a professional it answers the wrong question in both directions at once
  // - it holds Local open on a book of zero and refuses Regional on the same zero.
  if (playDownBars(world, tier)) return false
  return kidPoints(world, 'domestic') >= TIERS[tier].enterPointBand[0]
}

// =================================================================================================
// THE SAME DOOR, ASKED OF A COHORT PLAYER (W3-ONRAMP, 04.08) – `tierFloorOpen`'s W arm, read for an
// AI id instead of for the kid.
// =================================================================================================
//
// WHY IT IS HERE AND NOT IN season/tournament.ts: the rule is the LADDER's, and this module is where
// the ladder lives. `selectEntrants` is handed the finished predicate (`OnRamp.admits`) and never
// learns what a track or a ranking table is – the same shape `universeForTier` uses to keep the
// field's population out of the bracket code.
//
// WHY IT IS THE KID'S OWN RULE, LINE FOR LINE, and not a second one tuned for the AI: the closed
// loop this closes exists precisely BECAUSE the cohort never had her rule. Two doors onto one tour
// would be two things to keep in step, and the first time they drifted the standings would stop
// meaning anything. So:
//
//     the on-ramp rung (no acceptance list) -> her ITF JUNIOR points against `enterPointBand`
//     every rung above it                   -> a professional result, AND `acceptsRank` on the
//                                              merged W table
//
// ⚠ THE ONE PLACE IT DIVERGES, AND WHY IT HAS TO. The kid's on-ramp is a LATCH (`onRampCleared`,
// v34) because "the J rungs shut at eighteen on age, so from her birthday she can never earn another
// junior point" – a rolling junior window would close her professional door a year later with
// nothing she could do about it. A latch for 199 rivals would be persisted state and a schema bump,
// so the cohort gets the SECOND of `latchOnRamps`' two proofs instead of the flag: **a W-track row
// inside the ranking window**, i.e. she has actually been out there playing professional
// tournaments this year. That is the stronger of the two proofs in `latchOnRamps`' own words, it is
// derived from the ledger the pruner already maintains, and it costs zero bytes. What it does not
// do is remember a player who has been off the professional tour for a full year – which is the
// honest reading of that state rather than a gap in it.
export interface ProDoors {
  /** the rung's acceptance door, for a cohort id */
  at(tier: TierId): (id: string) => boolean
}

/** Every W rung's door for this week, folded ONCE. `merged` is the kid-free merged W standings the
 *  caller has already built (world.ts's `TourWeek.ranking`), so the professional half is two map
 *  builds over an array the caller already has.
 *
 *  ⚠ THE ON-RAMP HALF IS LAZY, AND THAT IS A TICK-COST DECISION RATHER THAN A STYLE ONE. Only the
 *  entry rung reads the junior table, and only some weeks carry an entry rung – so the extra
 *  `computeRanking` and the ledger scan behind it are built on first use and never on a week that
 *  does not ask. `feat/field-in-brackets` bought this tick a real speed-up and this wave is not
 *  entitled to spend it on a fold nobody reads.
 *
 *  ZERO draws on any stream, and `at()` is a W-track question: every caller asks it of a W rung. */
export function proDoors(world: WorldState, merged: readonly RankingRow[]): ProDoors {
  const rankOf = new Map<string, number>()
  const wtaPointsOf = new Map<string, number>()
  for (const r of merged) {
    rankOf.set(r.playerId, r.rank)
    wtaPointsOf.set(r.playerId, r.points)
  }
  /** The on-ramp's own currency: the ITF junior table, folded WITHOUT the kid on the same
   *  independence rule every other AI-side fold obeys – plus the second proof, that she has played a
   *  professional tournament inside the window. An APPEARANCE, not a counting result: a first-round
   *  exit is still a week she spent on the tour, which is exactly the split `SeasonResult` was
   *  widened to carry (wave-b-first-round-zero). */
  let onRampRead: { itfPointsOf: Map<string, number>; itfRankOf: Map<string, number>; played: Set<string> } | null = null
  const onRampFacts = () => {
    if (onRampRead) return onRampRead
    const itfPointsOf = new Map<string, number>()
    // ⚠ THE RANK RIDES ALONG SINCE P1, because the door it feeds is a RANK now – see `onRampOpen`.
    // The fold already produces it; taking it costs one `set` and keeps the cohort reading the kid's
    // rule rather than a second one that would drift the first time either moved.
    const itfRankOf = new Map<string, number>()
    for (const r of computeRanking(
      world.results.filter((x) => x.playerId !== KID_ID),
      world.week,
      BEST_N_BY_TRACK.itf,
      cohortIds(world),
      inTrack('itf'),
      // Stated rather than defaulted, exactly as the N beside it is: this is the ITF table and the
      // ITF table is a rolling 52 weeks. Reading it off `WINDOW_BY_TRACK` means a future ruling
      // about that table reaches the cohort's door without anybody having to remember this line.
      WINDOW_BY_TRACK.itf,
    )) {
      itfPointsOf.set(r.playerId, r.points)
      itfRankOf.set(r.playerId, r.rank)
    }
    const played = new Set<string>()
    for (const r of world.results) {
      if (r.playerId === KID_ID) continue
      if (r.week > world.week || world.week - r.week > RESULTS_WINDOW) continue
      if (r.tier && TIERS[r.tier].track === 'wta') played.add(r.playerId)
    }
    onRampRead = { itfPointsOf, itfRankOf, played }
    return onRampRead
  }
  return {
    at(tier: TierId) {
      const accepts = TIERS[tier].track === 'wta' ? acceptanceRank(world, tier) : undefined
      if (accepts === undefined) {
        const { itfPointsOf, itfRankOf, played } = onRampFacts()
        // ⚠ THE SAME DOOR THE KID WALKS THROUGH, RE-AIMED WITH IT (P1). It was `isTierEligible` on
        // the point band, spelled through the helper rather than by hand precisely so the two could
        // not drift; the band stopped being the rule, so this reads the junior RESERVED RANK instead
        // – one place derives the cut (`juniorReservedRank`), which is the fact tests/round10.test.ts
        // R10-5 exists to keep true. The kid's LATCH has no cohort equivalent by design (persisted
        // state for 199 rivals is a schema bump), so the second proof stays exactly as it was: a
        // W-track appearance inside the ranking window.
        //
        // ⚠ IT IS THE COHORT'S TABLE SIZE, NOT THE KID'S. The AI-side fold is built WITHOUT her (the
        // independence rule every AI-side fold obeys), so its table is one row shorter and the cut is
        // resolved against that – reading `tableSize(world, 'itf')` here would be the kid leaking
        // into a fold that exists to exclude her.
        const cut = juniorReservedRank(itfRankOf.size)
        return (id: string) =>
          ((itfPointsOf.get(id) ?? 0) > 0 && (itfRankOf.get(id) ?? Number.MAX_SAFE_INTEGER) <= cut) || played.has(id)
      }
      return (id: string) =>
        (wtaPointsOf.get(id) ?? 0) > 0 && (rankOf.get(id) ?? Number.MAX_SAFE_INTEGER) <= accepts
    },
  }
}

/** The GRADUATED-OUT half of the band, on its own: her points have passed the tier's ceiling.
 *  Round-10: pulled out as a named rule because two places need exactly this direction (the entry
 *  gate's 'outgrown' verdict and the deadline release), and each used to spell the comparison out
 *  by hand – which is how "outgrown" came to mean slightly different things on different surfaces. */
export function outgrewTier(tier: TierId, points: number): boolean {
  return points > TIERS[tier].enterPointBand[1]
}

/** HAS SHE PASSED THIS RUNG – EITHER CEILING, ONE ANSWER, ONE CONSEQUENCE.
 *
 *  ⚠ THIS FUNCTION IS THE INVARIANT, not a convenience. `world.ts` states the rule the retired
 *  `releaseOutgrownEntries` left behind: `outgrewTier` (a domestic band's ceiling) and
 *  `tierOutgrown` (the sliding window's) *"are the same event for the player and must have the same
 *  consequence"*. They were kept in step by hand at three call sites and by a comment; a player who
 *  meets one gate and not the other meets a rule that cannot be explained. Written as one function
 *  the drift is unrepresentable, which is what the comment was asking for.
 *
 *  ⚠ AND THE BAND IS READ IN THE BAND'S OWN CURRENCY, never in a convenient one. A rung's
 *  `enterPointBand` is denominated in the table BELOW it - the on-ramp rule, `entryBandTrack`'s and
 *  `entryStatus`' both - so a W rung's band is ITF junior points and everything else's is domestic.
 *  Only the domestic three carry a finite ceiling today, so the first term is inert above them; it
 *  is written in its right currency anyway, because the day a J or W rung gains a ceiling this
 *  should not need to be found again.
 *
 *  Since 06.08 the consequence is NOT a refusal (see `tierOpenFor`): it is a label the card carries
 *  and a key the feed's per-week pick sorts on. */
export function hasOutgrown(world: WorldState, tier: TierId): boolean {
  const bandTrack: LadderTrack = TIERS[tier].track === 'wta' ? 'itf' : 'domestic'
  // ⚠⚠ THREE CEILINGS SINCE P1 STEP 2, AND THE THIRD ONE IS THE SPORT SAYING IT OUT LOUD. The Play
  // Down rule bars her from a rung FOR BEING TOO GOOD FOR IT – that is the whole content of "a WTA
  // top-50 may not enter a W event" – so a rung it closes is a rung she has outgrown by the plainest
  // possible definition, and this function is where "she is past this rung" is allowed to have one
  // answer (see the note above, and world.ts's own rule that the ceilings must have one consequence).
  //
  // ⚠ IT IS NOT A CONVENIENCE, IT IS A CORRECTION, and tests/ladder-floor.test.ts is what found it.
  // Without this line the sliding-window ceiling reads a top-50 player as NOT having outgrown W15:
  // `tierOutgrown('w15')` asks whether W75 is open to her, the Play Down rule has just shut W75 as
  // well, and the honest-looking answer comes out backwards – the world number forty is told she has
  // not passed the bottom rung of the ladder. The coach's arithmetic argument went quiet on exactly
  // that career. docs/specs/play-down-2026-08.md §2b.
  return outgrewTier(tier, kidPoints(world, bandTrack)) || tierOutgrown(world, tier) || playDownBars(world, tier)
}

/** CAN THIS RUNG STILL MOVE HER BOOK – or is even winning it worth nothing to her ranking?
 *
 *  ⚠ THE OWNER'S OWN THIRD CASE (08.08, on giving the coach a voice): "a season filling up with
 *  events that cannot move her book". It is the sharpest of the three arguments the coach has,
 *  because it is not an opinion at all – it is arithmetic. Her ranking is a best-N window; if that
 *  window is FULL and its weakest counted row already pays more than this tier's TITLE, then no
 *  result here can enter the window and the week is worth exactly its prize money and its match
 *  practice. That is a fact worth telling a parent before he books the flights, and it is the one
 *  thing about an outgrown rung that a points table cannot say on a card.
 *
 *  ⚠ IT IS DELIBERATELY THE TITLE AND NOT THE EXPECTED FINISH. "Even if she wins it" is the strongest
 *  form of the claim and the only one that cannot be argued with – an expectation would make the
 *  coach wrong every time she over-performed, and he is allowed to be wrong occasionally but never
 *  about arithmetic.
 *
 *  ⚠ AND THE WINDOW IS `windowSlots`, NOT A SLICE (points-by-the-book, 05.08): the professional
 *  window reserves eleven of its eighteen for Slams and 1000s, so "the counted rows" and "the best N
 *  rows" have not been the same list since a player got into those draws. This asks the same question
 *  `computeCountingResults` answers on screen, so the coach cannot contradict the list she is
 *  looking at. Points, not RANK: a rank is a fact about other people. */
export function bookClosedTo(world: WorldState, tier: TierId): boolean {
  const track = TIERS[tier].track
  const bestN = BEST_N_BY_TRACK[track]
  // ⚠ THE WINDOW IS THE TRACK'S (round 23 #12/#13) AND THE FILTER IS SPELLED THE FOLD'S WAY. It read
  // `world.week - r.week <= RESULTS_WINDOW`, which is `windowFromWeek(week, 'rolling52')` written
  // out by hand - true for the two professional-side tracks and wrong for the domestic one the day
  // its table became season-to-date. This function's whole contract is that it "asks the same
  // question `computeCountingResults` answers on screen, so the coach cannot contradict the list she
  // is looking at"; that promise is only kept if it borrows the window as well as the width.
  const from = windowFromWeek(world.week, WINDOW_BY_TRACK[track])
  const hers = world.results
    .filter(
      (r) =>
        r.playerId === KID_ID &&
        inTrack(track)(r) &&
        isCountingResult(r) &&
        r.week <= world.week &&
        r.week >= from,
    )
    .sort((a, b) => b.points - a.points || b.week - a.week)
  const counted = windowSlots(hers, bestN)
  if (counted.length < bestN) return false // a window with room takes anything
  const title = TIERS[tier].points[0]
  return counted.every((r) => r.points >= title)
}

/** COULD THIS ENTRY HAVE MOVED HER RANKING AT ALL – the season mirror's whole definition, in one
 *  place, so the wrap-up's sentence and the arithmetic behind it cannot drift apart.
 *  docs/specs/season-mirror-2026-08.md.
 *
 *  TRUE when BOTH hold:
 *
 *  1. **She had already climbed past the rung** when she entered (`hasOutgrown` – either ceiling, the
 *     ladder's own answer and the same gate the coach's voice uses). ⚠ THIS CLAUSE IS WHAT STOPS THE
 *     COUNTER FROM FLAGGING THE CLIMB. Without it the second clause alone counts a fourteen-year-old's
 *     first J30 – a junior title pays no domestic point, so it cannot move the only table she is on
 *     yet – and a line that scolds a parent for stepping UP would be worse than no line at all.
 *
 *  2. **A title there could not have changed her position on `against`**, which happens two ways and
 *     they are the same fact in two currencies:
 *       - the rung pays into a DIFFERENT table. A Local title is thirty domestic points and thirty
 *         domestic points are exactly zero on the professional list;
 *       - or it pays into that table and her book there was shut to it: the best-N window was full and
 *         its weakest counted row already paid at least the title, so winning the thing outright would
 *         have displaced nothing.
 *
 *  ⚠ `against` IS THE TABLE THE CARD ITSELF NAMES, and passing it in rather than reading it here is a
 *  fix for a contradiction found in the browser. Judged against `activeLadderOf` at ENTRY time, the
 *  wrap-up printed «Final national rank #3» over «13 could not move her ranking» – and all thirteen
 *  were the domestic events that had made her third. The season's table is `dominantTrackOfSeason`,
 *  which only the wrap knows, so the wrap is where the comparison belongs. The two clauses that need
 *  her live BOOK are captured at the commit (`SeasonEntryRow`); this one needs a fact about the
 *  calendar, which does not decay.
 *
 *  ⚠ THE SECOND CLAUSE'S FIRST TERM IS THE ONE THE MEASUREMENT ADDED, and it is why this is not simply
 *  `bookClosedTo`. `bookClosedTo` alone is exact and very nearly silent: measured over 7,869 entries on
 *  the econ bench's own careers it fires on 6.4% of them and its MEDIAN is zero in five seasons of six,
 *  so the line it produced would have read "0 could not move her ranking" on most seasons of most
 *  careers – decoration, not statistics. The full table is in the spec; the point here is that the
 *  definition was chosen from a measurement rather than from an argument. */
export function entryCouldNotMove(row: SeasonEntryRow, against: LadderTrack): boolean {
  return row.outgrown && (row.track !== against || row.bookShut)
}

/** The two facts about her BOOK that an entry has to carry out of the week it was made in, because
 *  `pruneResults` deletes the evidence for both 52 weeks later and the wrap-up asks 49 weeks later.
 *  The third field is the tier's own track, which never decays. */
export function captureEntryRow(world: WorldState, id: string, tier: TierId): SeasonEntryRow {
  return {
    id,
    track: TIERS[tier].track,
    outgrown: hasOutgrown(world, tier),
    bookShut: bookClosedTo(world, tier),
  }
}

/** HER PLACE in one named table – the one number every rank surface reads, so a chip and the entry
 *  gate that used the same number to decide her entries cannot disagree. */
export function rankIn(world: WorldState, track: LadderTrack): number {
  if (track === 'itf') return world.kidRank
  // ⚠ EACH TABLE'S OWN SIZE IS ITS OWN "unranked" – see `tableSize`. The W one is 564 rows.
  if (track === 'wta') return world.kidRankWta ?? tableSize(world, 'wta')
  return world.kidRankDomestic ?? tableSize(world, 'domestic')
}

/** ...and her place in the SAME table a week ago. Its own function beside `rankIn` for the reason
 *  `prevKidRankDomestic` exists at all: a movement is (previous - current), and the two halves have to
 *  come from one table or the difference is a subtraction across two currencies. */
export function prevRankIn(world: WorldState, track: LadderTrack): number | null {
  if (track === 'itf') return world.prevKidRank
  if (track === 'wta') return world.prevKidRankWta ?? null
  return world.prevKidRankDomestic ?? null
}

// ⚠ MOVED HERE FROM world/snapshot.ts (TB-07), UNCHANGED. It is `kidPoints` and `rankIn` in one
// line, both of which are declared in this file, so the projection layer was never where it
// belonged – and keeping it there forced world/college.ts, a MUTATION module, to import the
// aggregate snapshot builder. That single edge closed two runtime cycles
// (birthday → college → snapshot → birthday, and coachMarket → endings → college → snapshot →
// coachMarket), since snapshot imports birthday, endings and coachMarket to assemble its views.
// snapshot.ts now imports it from here like every other ladder reader; its original notes follow.

/** HER PLACE IN ONE TABLE, or null when she holds no counting result in it.
 *
 *  ⚠ ONE IMPLEMENTATION, TWO CONSUMERS, and the second one is why it was extracted (31.07): the
 *  tournament overlay prints her rank too, and it must print the SAME number the Home chip and the
 *  Stats tab are showing at that moment or the app contradicts itself on the one screen where the
 *  player is looking hardest. That is not automatic - on a reveal week the tick DEFERS the rank
 *  recompute to `finalizeTournament` (see step 5) while the week's AI results are already in the
 *  ledger, so a freshly-folded rank and the cached one legitimately differ by a place or two until
 *  she finishes her run. Reading the cache through one function is what makes the two agree by
 *  construction instead of by coincidence. */
/** ⚠ THE TEST IS HER POINTS, NOT THE LENGTH OF HER RESULTS LIST (points-by-the-book, 05.08), and
 *  the two came apart when §VIII.A.2.b's minimum landed. It used to ask `countingResults.length > 0`,
 *  which was the same question while every counting result paid something: a player with rows had
 *  points and a player without had neither. Two rules broke that equivalence – a `mandatoryMiss`
 *  zero is a counting row worth nothing, and a professional below the minimum has rows that do not
 *  put her on the list – and under either she would have read as a RANK on a total of zero, which is
 *  the "unranked is not a number" bug this function exists to prevent, arriving from the other side.
 *  Behaviour-identical on the domestic and ITF tables, where neither rule applies. */
export function kidLadderRank(world: WorldState, track: LadderTrack): number | null {
  return kidPoints(world, track) > 0 ? rankIn(world, track) : null
}

/** ⭐⭐ HER PLACE AS THE TABLE ITSELF HAS IT THIS INSTANT – round 41 #26, and what every rank SURFACE
 *  reads now.
 *
 *  The owner, 12.09: «в тайле под аватаркой professional #3 а реальный в таблице #4». Both numbers
 *  were right; they were taken at different MOMENTS. `kidLadderRank` above reads the persisted cache
 *  (`world.kidRankWta` through `rankIn`), written by `recomputeRankAndMilestones` during the tick;
 *  the standings printed beside it are a fresh `rankingFor` fold at snapshot time. One aggregate, two
 *  evaluation moments – and the tick has at least three places where the second moves after the first
 *  has been taken: the season wrap clears `world.fieldSeasonPoints` AFTER the weekly recompute (one
 *  week a season, exactly the era he photographed), the reveal week defers the recompute to
 *  `finalizeTournament` (`kidLadderRank`'s own note above says so in as many words), and
 *  `settleMandatoryQuota` writes later still.
 *
 *  ⚠ SO THE FIX IS NOT A REORDERING OF THE TICK. All three orderings are deliberate and moving one
 *  reprices engine behaviour; what was wrong is that the VIEW asked the question twice. The tile, the
 *  Stats caption and the table are now one fold, so the disagreement he photographed is
 *  unrepresentable rather than merely unlikely.
 *
 *  ⚠ AND IT COSTS NOTHING, for the same reason the bug exists: `rankingFor` is memoised on a key that
 *  folds `world.fieldSeasonPoints` itself (`fieldPointsToken`), which is precisely why the CACHE FIELD
 *  goes stale while the FOLD does not. `computeLadderView` therefore asks for the table and hands
 *  `computeStandings` nothing – the second call is a memo hit on the same key.
 *
 *  ⚠⚠ THE CACHE STAYS, AND EVERY ENGINE READER STAYS ON IT. `world.kidRankWta` still decides home
 *  wild-card places (`homeWildCardPlace`), the acceptance cuts and the entry gates, where a rank is a
 *  DECISION the tick made and must not be re-folded underneath it. Only the projection layer moved.
 *
 *  ⚠ «UNRANKED IS NOT A NUMBER» IS THE SAME GUARD, BYTE FOR BYTE (`kidPoints > 0`, exactly as
 *  `kidLadderRank` asks it), so `rank === null` still means "she holds nothing in this table" and the
 *  screens that lean on that property are untouched. The `?? null` beyond it is a tripwire, not a
 *  path: `rankingFor`'s roster is `[...cohortIds(world), KID_ID]` and the merged W table keeps every
 *  live row, so she is in her own table by construction. */
export function kidLadderRankFolded(world: WorldState, track: LadderTrack): number | null {
  if (kidPoints(world, track) <= 0) return null
  return rankingFor(world, track).find((r) => r.playerId === KID_ID)?.rank ?? null
}
