// THE GATES: condition, the doctor's veto, the layoff, and whether she may enter at all.
//
// One module because they are one decision with several answers, ranked: injury > too-young >
// capped > unavailable > medical > fatigued. `availabilityStatus`, `entryStatus` and
// `arrivalStatus` are three questions about the same body on the same week, and they are wired at
// three engine surfaces (enterEvent / upcomingEvents / advanceWeeks) precisely so the gate cannot
// desync between them.
//
// ⚠ DEPENDENCY DIRECTION. `WorldState` is a TYPE-ONLY import (erased at compile time), so world.ts
// imports these values with no runtime cycle. Everything this file needs at runtime comes from
// SIBLING leaves – ledger, age, entryCaps, ladder, bookings – plus the engine leaf offers.ts
// (ad step 2's shoot-week read) – which is what made the cut clean:
// measured at 11 call-backs into world.ts before those landed, 0 after.
//
// ⚠ RNG: nothing here draws. These are pure reads over persisted state plus the ECONOMY knobs, so
// the frozen MAIN capture cannot notice this file.
// ⭐ ROUND 34 #9: `vacationPackage` beside `ECONOMY`, out of the same leaf – the booked holiday's own
// condition gain, read where the fatigue caution is decided (see `bookedRestGainBetween`).
import { ECONOMY, vacationPackage } from '../economy'
import { clamp } from '../condition'
import { TIERS, isBlackoutWeek, isJuniorAge, isOffSeasonWeek, tierAgeBlock } from '../season/calendar'
import { schoolIsOver } from '../kidLife'
import type { LadderTrack, SeasonEvent, TierId } from '../season/types'
import { LADDER_LABEL, LADDER_POINTS_LABEL, type EntryCapUsage } from '../../shared/protocol'
// ⭐ THE LONG GOODBYE §4a: her body as one number, and the continuous age `declineFactor` reads.
// `development.ts` is an engine LEAF (rng / economy / coach / plan / protocol / dates – no world.ts
// edge), which is the same reason world/endings.ts imports `physicalMean` from it for the ending's
// own share. The dependency direction in this file's header is unchanged.
import { ageCurveOf, physicalMean } from '../development'
// ⚠ ROUND 31 #13: the same one answer `phaseGrowth` asks, for the same reason – the two files must
// not disagree about how many weeks this body has lost.
import { weeksLostSoFar } from '../ending'
import { kidAgeAt, kidAgeExact } from './age'
import { alternateListPlace } from './ladder'
import {
  tierCapClosure,
  proSubCapRefusalDetail,
  acceleratorRefusalDetail,
  acceleratorUsage,
  juniorReservedRank,
} from './entryCaps'
import {
  acceptanceRank,
  activeLadderOf,
  hasOutgrown,
  juniorAccessOpen,
  juniorReservedPlace,
  homeWildCardPlace,
  kidPoints,
  // ⭐ v85 T6 – THE FREEZE, AS A DOOR. It lives in `world/ladder.ts` beside the other four and NOT
  // here, which is R10-5: `tierFloorOpen` asks the same function, so the calendar and this turnstile
  // cannot disagree about a rung a protected ranking opens. See its own note for the whole rule.
  protectedRankPlace,
  onRampOpen,
  playDownBars,
  playDownRefusalDetail,
  rankIn,
  tableSize,
  yearEndJuniorRank,
} from './ladder'
import { vacationForWeek, practiceForWeek, vacationBlackoutDetail } from './bookings'
import { masseurRehabWeeksAhead, masseurRungOf, masseurWorksThisWeek } from './masseur'
// ⚠ ROUND 29 #5 – the LEAF and never `./shop`: this file is imported by `./entries`, `entries` by
// `./endings` and `endings` by `world/shop.ts`, so a value import of the shop from here would close
// a cycle. `world/assets.ts` exists for exactly this and imports nothing from this package.
import { ownsDeliveredOfFamily } from './assets'
// ⭐ Ad step 2 (§4a): the one question the recovery ladder asks the signed endorsement – is this a
// shoot week? `offers.ts` is an engine LEAF (it reaches only economy/rng/calendar/world-ledger), so
// the edge runs the same direction as every other import in this file.
import { adShootWeek } from '../offers'
import { isSuspendedAt, suspensionWeeksLeft } from './mandatory'
import type { WorldState } from '../world'

// --- Season-Life: condition + availability gate (slice B) --------------------
// The condition MATH (clamp / matchDrain / tournamentRunStrain / conditionMatchFactor) and the
// week-TYPE predicates (isExamWeek / isBlackoutWeek) were extracted to ./condition and
// ./season/calendar by the rival-life slice, so the AI cohort can run the SAME rules without a
// world.ts import cycle. They are re-exported here under their historical names – every existing
// call site and test import keeps working, and there is still exactly one implementation.

/** The train/rest slider's recovery bonus for a MATCH-FREE week (round-9 owner redesign):
 *  threshold-based on plan.rest, first (highest) matching threshold wins, never interpolated –
 *  the 60/40 preset earns +2, 75/25 earns +1, the 85/15 grind earns 0. Pure, integer. */
export function restRecoveryBonus(restPercent: number): number {
  for (const { minRest, bonus } of ECONOMY.condition.restRecoveryBonus) {
    if (restPercent >= minRest) return bonus
  }
  return 0
}

/** ⭐ THE BASE A WEEK RETURNS, BY CAREER PHASE (owner 22.08, the recovery question's variant C –
 *  docs/specs/the-masseur-2026-08.md §10-11). The professional grind recovers on
 *  `proPhaseRecoveryBase` (5); the junior era – and every rival, who reads the constant directly
 *  in season/rival.ts – keeps `recoveryBase` (8). The boundary is the masseur's own unlock gate,
 *  `activeLadderOf === 'wta'`: her first counting W-series result on the never-pruned mark, a
 *  one-way door, so the base can never flap back mid-career.
 *
 *  ⚠ ONE HELPER, TWO READERS IN THIS FILE, BY CONSTRUCTION: `accrueCondition` below plus
 *  `withheldFreeWeekRecovery`, which is the one oracle the three refund sites read (the two 18.08
 *  makeup expressions in world.ts – the medical-withdrawal arm and `skipEvent` – plus planner.ts's
 *  practice cancellation; the round-25 collect folded them into it, so this header's old «three
 *  readers in world.ts» wording named the shape before that merge). The makeups hand back «what a
 *  non-playing week pays», so they MUST pay the same phase's base or the doctor's veto becomes worth
 *  3 condition more than an ordinary week in the pro era. Pure read, zero draws.
 *
 *  ⭐⭐⭐ AND FROM `declineStart` IT FADES WITH HER BODY (the long goodbye §4a, his own addition on
 *  26.08: «для концовок и возраста предлагаю еще уменьшать недельное восстановление после матчей,
 *  т.е. и физика будет падать и восстанавливаться будет дольше»). The base is multiplied by the
 *  share of her own peak physical she has left – v62's stored `peakPhysical` against today's
 *  `physicalMean`, the SAME ratio §3a's ending trigger reads – floored at
 *  `ECONOMY.condition.recoveryAgeFloor`. 5.00 at 29, 4.46 at 33, 3.45 at 38, 2.79 at 41, 2.50 from
 *  ~43 where the floor first bites.
 *
 *  ⚠⚠ THE FADE GOES HERE PRECISELY SO THAT BOTH READERS INHERIT IT. A slower rest week that the
 *  medical withdrawal then refunded at the un-faded rate would make the doctor's veto worth MORE
 *  than an ordinary week in exactly the years this is about – the same incoherence the 22.08 phase
 *  split had to close, one step further on. `withheldFreeWeekRecovery` carries the faded base on
 *  both sides of its practice arm, so a friendly still forfeits only the slider.
 *
 *  ⚠ THE JUNIOR ERA CANNOT MOVE, AND IT IS THE AGE GATE THAT GUARANTEES IT RATHER THAN THE RATIO.
 *  The share is not identically 1 before the peak: a rested knock lowers `skills` while the running
 *  maximum keeps the number the good week earned, so a fifteen-year-old with a sore shoulder reads
 *  below 1 for a few weeks. Multiplying by that would slow the junior recovery, and the junior
 *  benches are pinned reference tables where a drift is invisible (fatigue-reprice-2026-08.md §5).
 *  So: below `declineStart` the multiplier is exactly 1, by construction and not by arithmetic.
 *
 *  ⚠ `kidAgeExact` AND NOT `kidAgeAt`, because `declineFactor` reads the continuous age and
 *  `growWeek` hands it `kidAgeExact` (world/phaseGrowth.ts). Two clocks here would open a gap of up
 *  to a year in which her body is falling and her recovery is not.
 *
 *  ⚠ RIVALS ARE UNTOUCHED and must stay so: season/rival.ts:185 reads `c.recoveryBase` directly, not
 *  this helper. Field-pro ageing is its own backlog item and is not this spec's.
 *
 *  ⚠ FRACTIONAL ON PURPOSE (owner 26.08: «у нас в логике могут быть дробные числа – это окей, а у
 *  пользователя целые в интерфейсе»). The engine keeps the fraction and it keeps falling; the
 *  rounding happens ONCE, where a number crosses into `Snapshot` for a person to read – see
 *  world/snapshot.ts. Quantising the mechanic would deliver the fade as three visible jumps instead
 *  of a slope, which is the opposite of what §4a is for. Still zero draws: a division. */
export function recoveryBaseFor(world: WorldState): number {
  const base = activeLadderOf(world) === 'wta' ? ECONOMY.condition.proPhaseRecoveryBase : ECONOMY.condition.recoveryBase
  return base * recoveryAgeFade(world)
}

/** THE MULTIPLIER ABOVE, ALONE – 1 through the whole junior era and the whole pre-peak career, then
 *  the share of her own peak physical that is left, floored at `recoveryAgeFloor`.
 *
 *  Exported because the fade is a claim about a career and the tests have to be able to state it at
 *  an age without walking `accrueCondition` a thousand times to infer it. Pure read, zero draws. */
export function recoveryAgeFade(world: WorldState): number {
  const age = kidAgeExact(world.week, world.profile.birthMonth, world.profile.birthDay, world.startYear)
  // ⭐⭐ ROUND 31 #10/#13 – THIS GATE FOLLOWS HER OWN DECLINE AGE, NOT THE CONSTANT, AND THE DECISION
  // IS THE PARAGRAPH FOUR LINES UP. That note already says two clocks here «would open a gap of up to
  // a year in which her body is falling and her recovery is not»; a per-career curve makes that gap a
  // permanent two years for every direct-route career if this line stayed on 29. So the gate is
  // `ageCurveOf`'s answer, and the junior-era guarantee it exists for is untouched: a career under
  // nineteen has no stored curve and reads exactly the 29 it read before.
  if (age < ageCurveOf(world.ageCurve, weeksLostSoFar(world)).declineStart) return 1
  const share = physicalMean(world.skills) / world.peakPhysical
  return Math.max(ECONOMY.condition.recoveryAgeFloor, share)
}

/** ⭐ AD STEP 2 (§4a): IS A SHOOT WEEK IN FORCE – the signed endorsement's named week, outside the
 *  college freeze? ONE predicate, read by the accumulator below AND by every withheld-recovery
 *  refund (`withheldFreeWeekRecovery`), so the charge and its refunds can never disagree about
 *  what kind of week this was.
 *
 *  ⚠ THE FREEZE HALF IS `inCollege`'s own comparison INLINED, not a second opinion:
 *  `world/college.ts` is the middle of the package and this file is a gate leaf (see the header's
 *  dependency note – the same reason `guardNotEnded` in world/constants.ts reads `ending.type`
 *  instead of importing it). A shoot week the freeze swallows lapses silently – no penalty, no
 *  makeup week («мы ни за что не наказываем», plan §4c). Pure read, zero draws.
 *
 *  ⚠ ROUND 29 #3 WIDENED IT TO TAKE A WEEK, DEFAULTING TO THE CURRENT ONE – a widening, not a
 *  second opinion. The shoot/tournament collision is raised the week BEFORE it lands (that is the
 *  only week on which withdrawing an entry or moving a shoot is still possible), so it has to ask
 *  this question about `world.week + 1`. Every existing caller passes nothing and is byte-identical.
 */
export function adShootHolds(world: WorldState, week: number = world.week): boolean {
  const atCollege = world.college !== null && week < world.college.untilWeek
  return !atCollege && adShootWeek(world.offers, week)
}

/** ⭐⭐ ROUND 45 #1b, REFINED 02.10 (THIRD BATCH) – THE CLASH SHOOT IS TWO DAYS LONG, AND TWO AT EVERY RUNG.
 *
 *  owner (02.10, third batch): «у нас же там когда съемки + турнир нагрузка сильнее, но съемочных дней всего 2… можно за каждый съемочный день по 2 или даже по 3 кондишна снимать. Что думаешь?»
 *  – ruled with the architect's concurrence: the clash shoot is 2 days, each costing 3 (`ECONOMY.advertising.clashConditionPerDay`),
 *  so 6 per clash, flat across tiers; and the schedule «redraws the Shoot block on exactly two trip days to match the fiction –
 *  the per-match-day drawing was round 30's agent choice, never his» (docs/decisions.md 02.10, «THIRD BATCH»).
 *
 *  ⚠ A CONSTANT, WHERE THE FIRST BUILD HAD A FUNCTION OF THE EVENT. Round 45 #1b's first build (B12, the same day) read «за каждый
 *  съемочный день» as the entered event's MATCH DAYS – `Math.log2(TIERS[tier].drawSize)`, 3 local / 4 regional / 5 / 6 / 7 Slam – because
 *  the schedule drew the Shoot block on every match day (`TRIP_SHOOT`, hung by `tripMatchDay` in composables/weekGrid.ts since
 *  round 30 #2). That drawing was an agent's choice and never his; his fiction is a shoot of two days, so the count came off the
 *  tier and the drawing came with it. Before B12 the multiplier was the week's seven (`PLAN_DAYS`, round 29 #3's reading of
 *  «+1 в день»); both earlier readings are kept below as the history they are.
 *
 *  ⚠ THE SCREEN'S HALF IS `TRIP_SHOOT_DAYS` (composables/weekGrid.ts), which draws the Shoot block on the trip's first two match days
 *  and may not import this module (the grid takes no value from the engine). The two numbers are pinned equal by the mounted
 *  file tests/component/round29-shoot-clash-ui.test.ts, over this module's own `clashShootDays`, so a day-count that drifted on one
 *  side would redden there. Pure constant, zero draws – the frozen MAIN capture cannot see it. */
export const CLASH_SHOOT_DAYS = 2

/** ⭐⭐ ROUND 45 #1b (owner 02.10) – THE DAYS A SHOOT-AND-TOURNAMENT WEEK IS PRICED OVER: the days the
 *  entered event RUNS, one condition point each (`ECONOMY.advertising.clashConditionPerDay`).
 *
 *  ⚠⚠ THE FIRST BUILD, KEPT VERBATIM BELOW AS HISTORY – REFINED THE SAME DAY (see `CLASH_SHOOT_DAYS` above): the function no
 *  longer reads the event's tier. What survives unchanged is the zero when she is entered in nothing and the ONE function
 *  behind both sites.
 *
 *  «неделя съёмок… давай по 1 за каждый съемочный день, это может быть вполне справедливо» – and the
 *  flat week of seven this replaces (`PLAN_DAYS`, round 29 #3's reading of «+1 в день») was never a
 *  shoot's length. On a week she is also playing, the schedule draws the shoot on the MATCH DAYS
 *  (`TRIP_SHOOT`, hung on every match day by `tripMatchDay` in composables/weekGrid.ts since round 30
 *  #2), and the match days are the draw's own rounds – `Math.log2(TIERS[tier].drawSize)`, the same
 *  arithmetic `tripRoundsFor` asks for the picture and `runTournament` for the draw. So his own table,
 *  «на локалах 3 дня, National 4 (вроде), основная масса 5, а на 1000 вообще 6 (Шлем 7)», is also what
 *  the clash costs: 3 / 4 / 5 / 6 / 7, and the old seven is the Slam's price only.
 *
 *  ⚠ THE EVENT'S LENGTH AND NOT HER RUN. It is the draw's rounds, never the rounds she survives: the
 *  price is named in a dialog the week BEFORE, so it has to exist before a ball is hit – and the
 *  schedule draws every match day for the same reason (`TripFacts.rounds`).
 *
 *  ⚠ ZERO WHEN SHE IS ENTERED IN NOTHING THAT WEEK: no event, no collision, nothing to price. Both
 *  callers (the accumulator below and `buildShootClashPrompt`) already know an entry exists, so this is
 *  the answer for a hand-built world and never one a live career reaches.
 *
 *  ⚠ ONE FUNCTION FOR BOTH SITES – the charge and the card – which is what keeps them from ever
 *  naming different numbers (the parity class, docs/specs/engine-ui-parity-2026-09.md). It takes a week
 *  the way `adShootHolds` does, for the same reason: the collision is raised the week BEFORE it lands.
 *  Pure read, zero draws – the frozen MAIN capture cannot see it. */
export function clashShootDays(world: WorldState, week: number = world.week): number {
  const entered = world.season.some((e) => e.week === week && world.entries.includes(e.id))
  return entered ? CLASH_SHOOT_DAYS : 0
}

/** THE WITHHELD RECOVERY, OWED WHEN A "PLAYING" WEEK ENDS MATCH-FREE – the one oracle behind the
 *  three refund sites (the medical withdrawal and `skipEvent` in world.ts, the practice medical
 *  cancellation in planner.ts). `accrueCondition` pays a week believing she will play; when the
 *  match then never happens, the difference between the MATCH-FREE figure and what was banked is
 *  handed back, "the week resolves as a normal non-playing week" (owner 18.08: «она и в одном
 *  случае не играла и в другом»).
 *
 *  ⭐ AND IT IS SHOOT-AWARE, which is why it is a function and not three inline expressions any
 *  more: on a shoot week the match-free figure IS the travel figure (§4a – the week recovers like
 *  a trip whatever else it holds), and `accrueCondition` already banked exactly that, so NOTHING
 *  is owed. Without this the refund paths quietly handed a shoot week its rest back – measured
 *  live by tools/ad-shoot-bench.ts's first draft: a medically-withdrawn entry on a shoot week
 *  netted +9, the full rest week the ruling says she does not get.
 *
 *  `paid` names the rung `accrueCondition` banked when it believed she would play: 'tournament'
 *  weeks banked `matchWeekRecoveryBase`, 'practice' weeks banked `recoveryBase` (the friendly
 *  forfeits only the slider). Pure integer, zero draws – the caller clamps. */
export function withheldFreeWeekRecovery(world: WorldState, paid: 'tournament' | 'practice'): number {
  const c = ECONOMY.condition
  if (adShootHolds(world)) return 0
  // ⭐ MERGED AT THE ROUND-25 COLLECT: the oracle now carries the PHASE'S OWN BASE (owner 22.08,
  // recovery variant C – `recoveryBaseFor`, 8 junior / 5 pro) and the MASSEUR'S AT-HOME TABLE
  // (v59 step 2) – the two waves rebuilt this same seam in parallel and both were right: one
  // expression, every refund site. The masseur term sits on BOTH sides of the practice arm (his
  // table worked the practice week and was banked), so a friendly still forfeits only the slider;
  // a tournament-paid week banked neither the base nor the table, so both come back.
  const base = recoveryBaseFor(world)
  const masseur = masseurWorksThisWeek(world) ? masseurRungOf(world).conditionBonusPerWeek : 0
  const matchFree = base + restRecoveryBonus(world.plan.rest) + masseur
  return matchFree - (paid === 'tournament' ? c.matchWeekRecoveryBase : base + masseur)}

/** Pure INTEGER condition accumulator (zero RNG). Round-9 owner redesign: fatigue comes from
 *  MATCHES (matchDrain, applied when a run COMMITS at finalizeTournament – so a skipped event
 *  week (R9-9) or a walkover costs nothing by construction); recovery comes from TIME:
 *  the phase's base (`recoveryBaseFor` – 8 junior, 5 pro since the owner's 22.08 ruling) every
 *  week, + the train/rest slider bonus on match-free weeks only, + the physio bonus while the
 *  retainer runs (R9-14 – the billed value finally visible), + the blackout bonus on
 *  off-season/exam weeks. Clamps to [min,max]. */
export function accrueCondition(world: WorldState, playedThisWeek: boolean): void {
  const c = ECONOMY.condition
  // WEEK-TYPE RECOVERY LADDER (season-planner spec §4, owner 25.07 – 0 / base / base+slider):
  //  - TOURNAMENT week: matchWeekRecoveryBase (0 shipped) – travel + competition, not rest;
  //  - ⭐ SHOOT week (ad step 2, the-face-and-the-court.md §4a, owner 22.08): the SAME travel
  //    figure – a campaign shoot is lights, flights and a working day, not rest, so the week
  //    recovers «like a travel week rather than a rest week». His own design, verbatim: no second
  //    calendar, no blocking – the week stays hers, and what changes is how much of it she gets
  //    back. ⚠ NO STACKING on a played week, again by his design: a tournament on a shoot week
  //    already recovers at the travel figure, and the match drain (at finalizeTournament) is what
  //    makes it the worse week – she simply recovers worse, no rule needed. Physio and blackout
  //    still add on top, exactly as they do on a real trip.
  //  - PRACTICE week: the base only – she keeps it but FORFEITS the slider rest bonus, because
  //    she played, even if the match was a friendly (the drain lands in resolvePractice);
  //  - free / vacation week: recoveryBase + the rest-slider bonus (the vacation's package gain
  //    rides on top in resolveVacation).
  // The practice and shoot flags are read off world state (not parameters) so the signature – and
  // with it the zero-RNG, arity-2 contract the B1 invariance test pins – stays exactly as it was.
  // The freeze-lapse rule (a shoot the college years swallow charges nothing) lives in
  // `adShootHolds`, the one predicate this and every refund site read.
  const shooting = adShootHolds(world)
  const practiced = !playedThisWeek && practiceForWeek(world, world.week) !== undefined
  const base = recoveryBaseFor(world)
  let recovery = playedThisWeek || shooting
    ? c.matchWeekRecoveryBase
    : practiced
      ? base
      : base + restRecoveryBonus(world.plan.rest)
  if (world.physioActive) recovery += ECONOMY.physio.conditionBonusPerWeek
  // The masseur's at-home table (travelling team steps 1+2): the RUNG's bonus beside the physio's
  // +1, THROUGH THE ONE PREDICATE his bill reads – a suspended week (college, family holiday) buys
  // nothing, which keeps the paid week and the bought week the same week.
  //
  // ⚠ AND NOT ON A WEEK SHE PLAYS, since step 2 – she is away at the event and nobody is on the
  // home table. Step 1 paid this bonus on tournament weeks too, which was the incoherence the
  // owner's deep-run question exposed: tournament-week recovery is now exactly what the TRAVEL
  // stance sells (the fare, `masseurTourRelief` at finalize), so a masseur left at home earns
  // nothing on the weeks she is not home. Pure read, zero draws, arity untouched.
  // ⚠ ...NOR ON A SHOOT WEEK (round-25 collect): lights and flights, not his table – the same
  // reason the week recovers at the travel figure at all.
  if (!playedThisWeek && !shooting && masseurWorksThisWeek(world)) recovery += masseurRungOf(world).conditionBonusPerWeek
  if (isBlackoutWeek(world.week, schoolIsOver(world.week, world.profile.birthMonth, world.startYear))) {
    recovery += c.blackoutBonus
  }
  // ⭐⭐ ROUND 29 #3 – SHE SHOT AND SHE PLAYED IN THE SAME WEEK, and the owner priced it himself:
  // «+1 в день, т.к. съемка занимает не один час, то нагрузка будет мощной на всю неделю». One
  // point per day of the week, taken off the week's recovery.
  //
  // ⭐⭐ ROUND 45 #1b (02.10) – ...AND «THE WEEK'S DAYS» ARE THE SHOOTING DAYS NOW, NOT SEVEN. Shown the
  // condition table's «shoot week −7», the owner: «неделя съёмок… давай по 1 за каждый съемочный
  // день, это может быть вполне справедливо». The shoot was never seven days long – on a week she is
  // also playing, the schedule draws it on the event's match days – so the multiplier is the days the
  // entered event RUNS (`clashShootDays`: the draw's rounds, 3 local / 4 regional / 5 / 6 / 7 Slam),
  // and the flat `PLAN_DAYS` that stood here is the Slam's price only. One function for this charge
  // and for the card, so the two cannot name different numbers.
  //
  // ⭐⭐ ROUND 45 #1b, REFINED (02.10, THIRD BATCH) – ...AND THE SHOOTING DAYS ARE TWO, NOT THE EVENT'S. Shown the
  // per-match-day table above, the owner: «у нас же там когда съемки + турнир нагрузка сильнее, но съемочных дней всего 2… можно за каждый съемочный день по 2 или даже по 3 кондишна снимать. Что думаешь?» – ruled, 2 days × 3 = 6
  // per clash. `clashShootDays` is now the flat `CLASH_SHOOT_DAYS` and the rate `clashConditionPerDay` is 3, so
  // this line charges 6 at every rung; the paragraph above is the first build's reasoning, kept as the
  // history it is.
  //
  // ⚠⚠ IT IS CHARGED OFF THE FACT AND NEVER OFF THE ANSWER. Round 28's note two paragraphs up says
  // «NO STACKING on a played week ... she simply recovers worse, no rule needed» – that was true for
  // as long as the collision was nobody's decision, and the owner has now made it one: «жарить прямо
  // с чемпионатом с последствиями». The three other answers to the question REMOVE the collision
  // (the entry is withdrawn, or the week leaves `shootWeeks`), so by the time both are true here the
  // parent has chosen this. Reading the world rather than `shootClashAccepted` is what makes that
  // safe for a save written before the question existed, and keeps this arithmetic a function of
  // the week rather than of a click.
  //
  // ⚠ NOT A SECOND SPELLING OF EITHER PREDICATE: `adShootHolds` is the one shoot-week oracle this
  // file already reads, and `playedThisWeek` is `isCompetitionWeek`, handed in by the caller.
  if (shooting && playedThisWeek) recovery -= ECONOMY.advertising.clashConditionPerDay * clashShootDays(world)
  // ⭐⭐ ROUND 29 #5 – ...AND THE FAMILY'S OWN PLANE MAKES THE ROAD ONE POINT KINDER.
  // docs/specs/the-shop-2026-08.md §3f, the owner: «Самолёт не её, а родителей =) ... По усталости
  // по аналогии с кортом может 1 накинуть, не вижу причин не делать, не такая большая величина».
  //
  // ⚠⚠ IT IS A HIDDEN BONUS AND THAT IS HIS OWN RULING, made about the court this is the analogy of:
  // «верно, но только если знают об этом, я предложил сделать бонус скрытым». §3d rule 4 says what
  // hidden means – «never a number on a card» – so the shelf row, the confirm dialog and every
  // sentence about the plane say what the thing IS and never what it is worth. There is nothing to
  // suppress on the way out: no surface in this game itemises the terms of `recovery`, which is why
  // the physio's own +1 and the masseur's rung bonus have never been printed either. The effect is
  // visible where every effect in this game is visible – in the condition line, over weeks.
  //
  // ⚠⚠ AND IT CANNOT STACK WITH §3d's COURT, BY CONSTRUCTION RATHER THAN BY A CAP. §3f: «the two
  // effects land on DIFFERENT WEEKS» – the court pays on weeks she is NOT competing and this one on
  // weeks she IS. `playedThisWeek` is `isCompetitionWeek`, handed in by the caller, so a family
  // owning everything gets a corridor one point kinder across the board and never two.
  //
  // ⚠ ON THE PLAYED WEEK AND NOT ON A SHOOT WEEK. §3f's own row is «weeks she IS TRAVELLING TO AN
  // EVENT»; a campaign shoot is lights and flights the family's aeroplane was not booked for, and
  // widening this to `shooting` would be a rule the spec does not have. Zero draws: a read and an
  // addition, post-draw, so the frozen MAIN capture (41550 / e6b0c709) cannot see it.
  if (playedThisWeek && ownsDeliveredOfFamily(world, 'plane')) recovery += ECONOMY.shop.planeTravelRestBonus
  world.condition = clamp(world.condition + recovery, c.min, c.max)
}

// HER AGE (band, exact age, birthday) moved to world/age.ts (P4 extraction); re-exported below
// under the historical names so every existing call site keeps working.

/** Pure age gate for a tier: the junior tour is 13-18, the domestic ladder has no gate, the adult
 *  rungs are 16/16/17 and never close. No world/RNG dependency, so the childhood prologue and the
 *  tests call it directly. MOVED to season/calendar.ts with the adult rungs (task #17) so the AI
 *  entrant selection can read the same one implementation without importing this file; re-exported
 *  here under its historical name, so every existing call site keeps working. `tierAgeBlock` is its
 *  companion for the two surfaces that must say WHICH end she failed (§4.1). */

// entryCaps: moved to world/entryCaps.ts (P4 extraction). Imported back below and re-exported under
// the historical names, so every existing `from '...engine/world'` call site keeps working.

/** Whether the kid can currently ENTER `event`, at three levels. One helper, wired at three engine
 *  surfaces (enterEvent / upcomingEvents / advanceWeeks) so the gate can never desync. Precedence
 *  is injured > too-young > capped > unavailable > medical > fatigued.
 *   - 'blocked' HARD stops entry: `injured` (she is already out), `unavailable` (too young for the
 *     tier, or AGED OUT of it – the junior rungs are U18 since §4.1, and that is the one refusal
 *     here that never lifts / school exams / off-season / a booked family vacation – WEEK-level
 *     reasons, so they name the week), `capped` (the annual entry cap: she has spent this SEASON's allowance of
 *     international entries – the one block that lifts by itself, when the year turns), and
 *     `medical` (the doctor's veto below ECONOMY.availability.medicalFloor).
 *   - 'caution' is a SOFT warning that still ALLOWS entry: `fatigued` (condition below the tier's
 *     floor). The owner's call: racing tired is a tough-parent CHOICE with emergent consequences
 *     (deeper condition hole now, higher injury risk), not a forbidden action.
 *   - 'ok' is clear.
 *
 *  The 'medical' branch (owner R9-19b, shipped with the Wave-2 tuning slice) is the FIRST hard
 *  body-gate in the game and the single exception to "the parent may push": under the floor she is
 *  not cleared to play at all. It sits far below every tier caution floor (20-45), so a normal
 *  career never meets it – it exists for the pathological zone the fatigue bench found (a
 *  self-coached grinder competing at condition 0 for ~4.4% of her weeks). */
export interface AvailabilityStatus {
  level: 'ok' | 'caution' | 'blocked'
  reason?: 'injured' | 'fatigued' | 'unavailable' | 'medical' | 'capped'
  detail?: string
  /** 'capped' only: the season's allowance and what she has spent of it, so every surface prints
   *  the ENGINE's own numbers for THIS event instead of re-deriving them (see `pointsToEnter`). */
  entryCap?: EntryCapUsage
}

/** What the doctor says about a body at `condition`, as ONE pure knob-driven rule read at BOTH
 *  medical surfaces – the entry gate (`availabilityStatus`) and the ARRIVAL check on the play week
 *  (`tickWeek` step 2). Owner 26.07:
 *    'withdraw' – under ECONOMY.availability.medicalFloor: not cleared, at any price. The single
 *                 exception to "the parent may push";
 *    'warn'     – in [medicalFloor, medicalWarningCeiling): she plays, and he warns the family
 *                 ("я вас предупреждаю о последствиях, формально запретить не могу");
 *    'clear'    – above the band: medicine has nothing to say (the tier fatigue caution still may).
 *  Pure integer comparison, zero RNG. A ceiling at or below the floor collapses the band to
 *  nothing, which is how the warning is switched off without touching the veto. */
export type MedicalClearance = 'withdraw' | 'warn' | 'clear'
export function medicalClearance(condition: number): MedicalClearance {
  const a = ECONOMY.availability
  if (condition < a.medicalFloor) return 'withdraw'
  if (condition < a.medicalWarningCeiling) return 'warn'
  return 'clear'
}

/** THE VETO AS A VERDICT – `medicalClearance` decided, phrased once. Every surface that has to
 *  REFUSE on medical grounds (tournament entry, and since the practice gate the friendly too) reads
 *  THIS, so the three of them cannot drift into three different sentences about the same doctor.
 *  Null = nothing to say, i.e. she is at or above the floor.
 *
 *  Shaped as an `AvailabilityStatus` because that is what the tournament gate returns and what the
 *  UI already knows how to render; `detail` is non-optional here so a caller can print it without a
 *  fallback. Pure integer comparison, zero RNG. */
export interface MedicalBlock {
  level: 'blocked'
  reason: 'medical'
  detail: string
}
export function medicalBlock(condition: number): MedicalBlock | null {
  if (medicalClearance(condition) !== 'withdraw') return null
  return { level: 'blocked', reason: 'medical', detail: 'Not cleared to play – she needs rest.' }
}
/** R10-17, AS ONE FUNCTION – "will she still be laid up in `week`?".
 *
 *  A layoff is a RANGE OF WEEKS: an injury with `weeksRemaining` to run covers
 *  `[world.week, world.week + weeksRemaining)`. The upper bound is EXCLUSIVE because `rollInjury`
 *  clears the injury at the TOP of week `world.week + weeksRemaining`, before anything else reads
 *  it – so the return week is already hers. That is also exactly the week the UI has been printing
 *  all along ("back wk {week + weeksRemaining}"), so the label and every lock tell one story.
 *
 *  R10-17 was the owner's playtest 26.07 – "the news said she is out until week 21, but at week 22
 *  and every week after, no tournament could be entered": `availabilityStatus` was asking "is she
 *  hurt TODAY?" about an event WEEKS away, which blacked out the whole 8-week horizon for the
 *  entire layoff. It fixed the ENTRY gate. F45-2 (27.07) found the same question being skipped
 *  outright in the ONSET sweep, where `rollInjury` cancelled every still-refundable entry no matter
 *  how far past her return it sat. Rather than a third spelling of the comparison, the rule now
 *  lives here and the three surfaces that ask it – the entry gate, the planner and the onset sweep –
 *  all call this. Returns the active injury (so callers can quote `weeksRemaining` without
 *  re-deriving the window) or null.
 *
 *  NOT for "is she hurt right now" – that is a plain `world.injury !== null` on the current week. */
export function layoffCovering(world: WorldState, week: number): WorldState['injury'] {
  const injury = world.injury
  return injury !== null && layoffCoversWeek(world.week, injury.weeksRemaining, week) ? injury : null
}

/** R10-17's window as PURE ARITHMETIC, with no WorldState in sight.
 *
 *  R12-5b (owner playtest 27.07 – the planner sheet still rendered the Practice tab bookable
 *  during a 5-week layoff, and booking would have thrown) needs this comparison on the UI side of
 *  the wire, where there is a Snapshot and no world. Rather than let a component re-spell
 *  `week < currentWeek + weeksRemaining` – the fourth spelling of the rule R10-17 exists to make
 *  singular – the arithmetic is extracted here and BOTH shapes call it: `layoffCovering` for the
 *  engine, `layoffBlock` for anything holding a snapshot. Same comparison, one implementation.
 *
 *  `weeksRemaining` is nullable so a caller can pass `snapshot.injury?.weeksRemaining` straight in;
 *  null/undefined/0 all mean "no layoff". Pure integer comparison, zero RNG. */
export function layoffCoversWeek(
  currentWeek: number,
  weeksRemaining: number | null | undefined,
  week: number,
): boolean {
  return weeksRemaining !== null && weeksRemaining !== undefined && weeksRemaining > 0 && week < currentWeek + weeksRemaining
}

/** ⭐⭐ ROUND 46 R1 (owner, 06.10: «показывать injured когда уже здорова – это не ок и вводит в
 *  заблуждение») – `layoffCoversWeek` FOR THE ONE WEEK THE MAIN BUTTON PLAYS, as the tick will find it.
 *
 *  The clinic's number (`weeksRemaining`) is what the plaque counts down and round 34 keeps it so: the
 *  masseur's weeks arrive one receipt at a time. But `rollInjury` pays his week INSIDE the tick, so
 *  for the NEXT tick – and only the next – the figure that decides whether she is still out is
 *  `expectedWeeks` (`weeksRemaining − masseurRehabWeeksAhead`, the replay the wire has carried since
 *  round 41 #19). There it is not a forecast but the arithmetic the tick is about to run. B2 gave the
 *  home preview and the Calendar that read (round 46 #16); this is the SAME read for the surfaces that
 *  GATE or LABEL that week – the entry gate's display, the planner's friendly, the planner sheet's lock
 *  and the injury report's «stranded» rows – so none of them says injured for a week the tick clears
 *  her for.
 *
 *  ⚠ THE PLAYED WEEK IS `currentWeek + 1`, the week `advance(1)` resolves (`tickWeek` increments first
 *  and rolls the injury before anything else reads it). ⚠ EVERY OTHER WEEK KEEPS THE CLINIC'S WINDOW,
 *  which is what makes this a fence and not a rewrite: a week two or more ticks away is a FORECAST (the
 *  parent can fire him, drop a rung or book a holiday before it comes), and the owner's own word on
 *  those is «прогнозные ладно ещё».
 *
 *  ⚠⚠ SUPERSEDED IN ITS FENCE BY ROUND 53 №4 (see the body): the replay now holds for EVERY week, because
 *  the owner planned against the clinic's calendar and lost entries the onset sweep had kept.
 *
 *  `expectedWeeks` is nullable so a caller can pass `snapshot.injury?.expectedWeeks` straight in: absent
 *  means «no masseur, or a layoff too short for his cadence», where the clinic's number is already
 *  the truth and this is byte-identical to `layoffCoversWeek`. Pure integer comparison, zero RNG. */
export function layoffCoversWeekAsPlayed(
  currentWeek: number,
  weeksRemaining: number | null | undefined,
  expectedWeeks: number | null | undefined,
  week: number,
): boolean {
  // ⭐⭐ ROUND 53 №4 (owner, 21.10) WIDENS THE FENCE ABOVE TO EVERY WEEK. «Показывает 4 недели, я снимаю
  // заявки, а за неделю до турнира она здорова, и подать заявку уже поздно.» The onset sweep has read the
  // honest figure since round 34 #21; the SCREENS and this gate read the clinic's for any week but the
  // next, so he withdrew by the calendar and the gate refused the re-entry by the same calendar. One
  // window now, the one the sweep keeps: `expectedWeeks` when the wire carries one, else the clinic's.
  const honest = expectedWeeks !== null && expectedWeeks !== undefined ? expectedWeeks : weeksRemaining
  return layoffCoversWeek(currentWeek, honest, week)
}

/** `layoffCovering`'s twin for the WORLD, read with the masseur's replay (see `layoffCoversWeekAsPlayed`).
 *  Since round 53 №4 it holds for EVERY week, not only the played one. The onset sweep over practices
 *  (`rollInjury`, a cancellation and not a label) stays on `layoffCovering` itself, on purpose.
 *  Pure state, zero draws. */
export function layoffCoveringAsPlayed(world: WorldState, week: number): WorldState['injury'] {
  const injury = world.injury
  if (injury === null) return null
  const expectedWeeks = injury.weeksRemaining - masseurRehabWeeksAhead(world)
  return layoffCoversWeekAsPlayed(world.week, injury.weeksRemaining, expectedWeeks, week) ? injury : null
}

/** THE LAYOFF SENTENCE, written once. Four surfaces refuse a week because she is laid up – the
 *  entry gate, the planner's `assertPlannable` throw, the arrival gate and (since R12-5b) the
 *  planner SHEET's disabled Practice button – and a disabled button whose reason differs from the
 *  message the same click would have thrown is exactly the drift R10-16 is about. */
export function injuredDetail(weeksRemaining: number): string {
  return `Injured – back in ${weeksRemaining} weeks.`
}

/** THE LAYOFF AS A BLOCK – the exact shape and role `medicalBlock` has, for the other half of the
 *  planner's body gate (R12-5b).
 *
 *  THE BUG (owner, round 12): the sheet asked `medicalBlock(condition)` and nothing else, so during
 *  a 5-week layoff the Practice tab rendered a live "Book the match" button whose click
 *  `assertPlannable` would have thrown on. The engine was right and the sheet was silent – the
 *  R10-16 doctrine in one line: every control must either act or be disabled WITH A REASON.
 *
 *  Takes the two facts a Snapshot already carries (its `week` and its `injury.weeksRemaining`), so
 *  the component needs nothing new on the wire and no world. Returns the SAME sentence
 *  `assertPlannable` throws, by construction. Null = she is free that week. */
export interface LayoffBlock {
  level: 'blocked'
  reason: 'injured'
  detail: string
}
export function layoffBlock(input: {
  /** the snapshot's current week */
  currentWeek: number
  /** the snapshot's active injury, or null when healthy. `expectedWeeks` is the wire's masseur replay
   *  (`InjuryView.expectedWeeks`) and is optional so a bare `{ weeksRemaining }` keeps working. */
  injury: { weeksRemaining: number; expectedWeeks?: number } | null
  /** the week being planned */
  week: number
}): LayoffBlock | null {
  const weeksRemaining = input.injury?.weeksRemaining
  // ⭐ ROUND 46 R1 – the played week reads the replay, every other week the clinic's window (see
  // `layoffCoversWeekAsPlayed`). The SENTENCE below still quotes the clinic's number: the countdown on
  // screen is not rewritten (round 34) and no string moved.
  if (!layoffCoversWeekAsPlayed(input.currentWeek, weeksRemaining, input.injury?.expectedWeeks, input.week)) return null
  return { level: 'blocked', reason: 'injured', detail: injuredDetail(weeksRemaining!) }
}

/** ⭐⭐⭐ v85 (wave 8 – T3) – IS THE MATERNITY PAUSE OVER `week`? The record itself when it is, null
 *  when it is not – `layoffCovering`'s shape and `layoffCovering`'s position in this file, three
 *  functions up, because they are the same KIND of question about two different absences.
 *
 *  ⚠⚠ AND THE SAMENESS STOPS THERE, WHICH IS THE ONE THING A READER MUST TAKE FROM THIS BLOCK. THE
 *  PAUSE RELEASES NOTHING. A layoff auto-withdraws her from the entries it covers and refunds them
 *  (`releaseEntry(world, id, 'injury')`, `world/injury.ts`); this refuses NEW entries and touches
 *  `world.entries` never. The brief is explicit – «already-booked events inside the window play out
 *  through the standing machinery» – so there is no `EntryReleaseReason` member here, no refund path
 *  and no auto-withdraw, and `arrivalStatus` at the bottom of this file is deliberately NOT given
 *  this question: a week she committed to before the announcement is a week she plays. A release
 *  written here would be the injury built a second time under another name.
 *
 *  ⚠⚠ IT IS READ AT THE **EVENT'S** WEEK AND NEVER AT TODAY'S – R10-17's own rule (see
 *  `layoffCovering`), and here it is load-bearing in a way it is not even for the injury. Read at
 *  `world.week` the pause would say «entries close on the week the pause begins», which sounds like
 *  the brief's sentence and is a TRAP: between the announcement and `pausesWeek` she could commit to
 *  a tournament eight months out, the gate would shut behind her, and nothing in this wave would take
 *  her back off that list – she would arrive to play it at full term. Read at the event's week the
 *  same sentence means «the weeks from `pausesWeek` on are not weeks she enters», which is what «pros
 *  play into the early months» actually describes, and the already-booked clause above is then about
 *  the entries that predate the announcement, which is the only honest thing it can be about.
 *
 *  ⚠ NO UPPER BOUND, AND THE ABSENCE IS THE DESIGN RATHER THAN AN OMISSION. A layoff names a return
 *  week because a body heals on a schedule; this does not, because nothing in the world knows whether
 *  there IS one until her decision is drawn – so THE RECORD'S OWN LIFETIME IS THE WINDOW. The day it
 *  closes is the day `world.pregnancy` goes back to null, in exactly one place, and there is no second
 *  date for the two halves of the rule to disagree about.
 *
 *  ⚠⚠ AND SINCE v85's T5 THAT ONE PLACE EXISTS AND IS NAMED: `resolveReturnDecision`
 *  (`world/endings.ts`), which clears the record on **BOTH** of its arms – she tries, or the career
 *  ends as `'family'`. The sentence this paragraph used to carry was «T5 draws her decision and T6
 *  clears the record on the return»; T5's builder moved the clear onto its own two exits instead, for
 *  a reason this comment is the whole of: a window with no upper bound that is closed by a LATER task
 *  is a career whose entries are shut for ever if that task is not reached. The bound now lives on the
 *  same function as the draw.
 *
 *  ⚠⚠ IT READS `world.pregnancy` AND NOTHING ELSE – THE DECOUPLING LAW (RULED 20.09, «развелись и
 *  развелись, жизнь продолжается»; the banner is `world/lifeBeat.ts` §14, addressed to this task by
 *  name). `episodeId` is a reference and never a liveness check: a marriage that ends mid-term is
 *  ordinary life, and a gate that asked whether it was still standing would re-open the entries under
 *  a woman who is seven months pregnant, which is the one reading of that ruling that is wrong.
 *
 *  Pure state, ZERO RNG draws, and `pausesWeek` is READ rather than re-derived – `rollPregnancy`
 *  wrote it at the announcement off `ECONOMY.motherhood.playsOnWeeks`, and a second site that knew
 *  the arithmetic is how the two halves of a rule drift apart (`PregnancyState`'s own law, T1). */
export function pauseCovering(world: WorldState, week: number): WorldState['pregnancy'] {
  const pregnancy = world.pregnancy
  return pregnancy !== null && week >= pregnancy.pausesWeek ? pregnancy : null
}

/** ⚠⚠ **DRAFT – T8's TABLE, NOT SHIPPED COPY** (invariant 4: a player-facing sentence is the owner's).
 *  The pause's refusal, written once here for `injuredDetail`'s own reason one function up: the gate
 *  is the only writer today, and a sentence spelled at its call site is a sentence the next surface
 *  copies instead of imports.
 *
 *  ⚠ IT NAMES NO DATE, deliberately, and that is the same discipline the cap's own note states as
 *  «a refusal that names the wrong date is worse than one that names none»: this wave knows the DUE
 *  week and does not know the RETURN week, and «back after the birth» would be a promise T5 is
 *  allowed to break. ⚠ AND IT NAMES THE ALREADY-BOOKED RULE, because that is the one thing a parent
 *  cannot work out from the card in front of him – every refused card is a card she is not entering,
 *  and the entries she already holds are somewhere else entirely.
 *
 *  ⚠ HUSBAND-AGNOSTIC, per §0's decoupling ruling: a mid-pregnancy divorce is ordinary life, so no
 *  line of this wave may need to know whether he is still there. Nothing here does.
 *
 *  ⚠⚠ AND SINCE v85's T4 THE WINDOW **OUTLIVES THE WORD «expecting»**, which is reported here rather
 *  than quietly reworded (invariant 4 – the sentence is the owner's). `pauseCovering` above has no
 *  upper bound of its own: it returns the record for every week from `pausesWeek` on, and the record
 *  is cleared by `resolveReturnDecision` and NOT by the birth – `landBirth` deliberately writes
 *  nothing to it, because clearing it would re-open the entry gate the week after a birth on a career
 *  that has not yet decided whether it is coming back (`world/lifeBeat.ts` §14 carries the whole
 *  argument). ⚠ T5 SHIPPED AND THE WINDOW IS NOW A MEASURED NUMBER RATHER THAN A DRAFT IN ANOTHER
 *  TASK'S FILE: `ECONOMY.motherhood.decisionWeeksAfterBirth` is 20, so this card says «She is
 *  expecting» about a woman who is not for exactly twenty weeks of every career that reaches a birth.
 *  The REFUSAL is right and the WORD is stale; it lands in T8's table with the rest of the wave's
 *  drafts.
 *
 *  ⚠⚠ **AND HIS ANSWER TO THAT IS THE ROW BELOW, PASSED 21.09 IN SESSION** (wave 8b, C2): the
 *  refusal stands and the WORD splits in two. This constant keeps every week BEFORE the child
 *  arrives, unchanged to the character – the note above is history now rather than an open
 *  question. */
export const PREGNANCY_PAUSE_DETAIL = 'She is expecting – no new entries. The ones she already holds still stand.'

/** ⭐⭐⭐ THE SAME REFUSAL, AFTER THE CHILD – wave 8b C2, **HIS STRING, PASSED 21.09 IN SESSION**
 *  («ок» per item on the review batch). NOT A DRAFT: `docs/plans/life-wave-8-strings-2026-09.md`
 *  carries it as passed, and invariant 4 binds the other way now – nobody re-words it unasked.
 *
 *  ⚠ THE WINDOW IS THE ONE `PREGNANCY_PAUSE_DETAIL` ABOVE NAMES AS STALE, AND NOTHING ELSE MOVED.
 *  `pauseCovering` still has no upper bound of its own, `landBirth` still writes nothing to the
 *  record, and `resolveReturnDecision` is still the only bound – so this sentence stands from the
 *  birth week until her decision resolves, which is `ECONOMY.motherhood.decisionWeeksAfterBirth`
 *  weeks at the shipped constant. ONE CONDITION ON THE EXISTING GATE (`availabilityStatus` below),
 *  no new machinery, no new state and no new `ineligibleReason` member.
 *
 *  ⚠ «yet» IS THE WHOLE OF WHAT IT PROMISES – no date, `PREGNANCY_PAUSE_DETAIL`'s own discipline:
 *  this wave knows the birth week and does not know the return week, and T5 is allowed to end the
 *  career instead. ⚠ HUSBAND-AGNOSTIC (§0's decoupling ruling) and CHILD-SEX-AGNOSTIC – «the baby»
 *  rather than «her daughter», so the day boys exist this line does not bend with the two that do. */
export const POSTPARTUM_PAUSE_DETAIL = 'She is home with the baby – no new entries yet.'

/** ⭐⭐⭐ ROUND 34 #9 – WHAT THE BOOKED HOLIDAYS BETWEEN NOW AND `week` WILL PUT BACK.
 *
 *  The owner: «Если отпуск назначен, то на карточке турнира в сезоне надо убрать Exhausted … Или
 *  считать из отпуска восстановится ли и тогда убирать Exhausted» – and he named the better of his
 *  own two answers. Simply hiding the word whenever a holiday exists would print "she is fine" over
 *  exactly the cases that matter: a girl at 9 with one staycation between her and a W25 is still
 *  going to arrive exhausted, and the card would have stopped saying so.
 *
 *  ⚠ THE PACKAGE'S OWN GAIN AND NOTHING ELSE, WHICH IS WHY THIS IS A FORECAST A GATE MAY READ. The
 *  comment on the layoff read above says her condition in a future week is unknowable, and that
 *  stays true of an ORDINARY week – whether she plays, how deep she runs and what it drains are all
 *  undecided. A BOOKED HOLIDAY is not that: it is a hard blackout (nothing is enterable that week,
 *  see the vacation branch below), so it cannot become a match week, and `resolveVacation` pays
 *  `pkg.conditionGain` on it unconditionally. That number is knowable today and it is the only
 *  number counted here.
 *
 *  ⚠ AND IT DELIBERATELY UNDER-COUNTS. A holiday week also earns the ordinary free-week recovery on
 *  top (`accrueCondition`'s base plus the rest slider), and so does every quiet week in between –
 *  none of that is added, because the weeks in between are the unknowable ones and a forecast that
 *  over-claims would take the warning off a card she really does arrive tired to. Under-counting
 *  fails the safe way: the word stays.
 *
 *  ⚠ STRICTLY BETWEEN THE TWO WEEKS. This week's holiday, if there is one, has already been paid
 *  into `world.condition` by the time anybody reads a card (`resolveVacation` runs at tick step 1c);
 *  a holiday ON the event's week makes the event unenterable outright, one branch up. Pure read,
 *  zero draws, and identically 0 for a family that has booked nothing. */
export function bookedRestGainBetween(world: WorldState, week: number): number {
  let gain = 0
  for (const booking of world.vacations) {
    if (booking.week <= world.week || booking.week >= week) continue
    gain += vacationPackage(booking.packageId)?.conditionGain ?? 0
  }
  return gain
}

/** ⭐⭐ WHAT SHE WILL ARRIVE AT, as far as it is honestly knowable – round 41 #20, and the ONE
 *  projection every surface that judges a FUTURE week's fatigue now reads.
 *
 *  The owner, 12.09: «при выбранном отпуске надпись о exhausted с карточки будущего турнира ушла, а
 *  при попытке оставить на него заявку всё ещё предлагает продавить.» Two surfaces, one question,
 *  two different projections – the repo's most-caught defect class. The CARD had been vacation-aware
 *  since round 34 #9 (the arithmetic was written inline in `availabilityStatus`, just below);
 *  the hired COACH's read of the same trip was `world.condition`, today's, so his sentence survived
 *  the holiday that had just silenced the card and flipped the confirm button to «Enter anyway» over
 *  a card with no warning on it.
 *
 *  ⚠ SO IT IS A FUNCTION AND NOT A SECOND COPY. `bookedRestGainBetween` above had exactly ONE reader
 *  when this round opened; the fix adds a second and a third, which is precisely when an inline
 *  expression stops being safe. Extracting it changes no number at all – `availabilityStatus` below
 *  spends the same three terms in the same order it always did.
 *
 *  ⚠ AND IT IS THE SOFT GATES ONLY. The doctor's veto (`medicalBlock`) is deliberately NOT given
 *  this forecast, for the reason `availabilityStatus` states in full: a hard refusal is about a body that is
 *  not cleared TODAY, and a medical floor lifted by a holiday that has not happened yet would be the
 *  game promising clearance it cannot give. What the holiday may quiet is the CAUTION, which is what
 *  he asked about, and nothing else. */
export function projectedConditionAt(world: WorldState, week: number): number {
  const c = ECONOMY.condition
  return clamp(world.condition + bookedRestGainBetween(world, week), c.min, c.max)
}

/** ⭐⭐ THE THREE ALLOWANCES, AS ONE BLOCK WITH A NAME (T4.13 · E-04, 27.09) – null when none of them
 *  refuses this rung on this week.
 *
 *  ⚠⚠ IT WAS INLINE IN `availabilityStatus` AND THAT MADE IT UNREACHABLE FROM A RUNG'S CARD, which is
 *  the whole of E-04's second half. `tierVerdict` asks `entryVerdict(…, availability = false)` – for a
 *  measured reason, recorded at that parameter: availability answers «can she play AT ALL this week»,
 *  which is a fact about a WEEK and not about a rung, and including it reported every rung of a resting
 *  world as refused. But the CAPS are not week facts: every one of them is keyed on the RUNG
 *  (`isCappedTier`, `isCappedProTier`, `proSubCapUsage`'s floor) and on her age-year, so they belong to
 *  the half of the verdict a card may ask for. Extracting them is what lets the chip print the engine's
 *  own sentence instead of composing two of its own and being blind to the third.
 *
 *  ⚠ `availabilityStatus` CALLS THIS, so there is exactly ONE spelling and nothing about a tournament's
 *  verdict moves: same three checks, same order, same strings, in the same slot of the precedence
 *  (injured > suspended > pause > too-young > CAPPED > vacation/exam > medical > fatigued). The block's
 *  own notes travel with it verbatim, including why it sits where it does.
 *
 *  ⚠ THE WEEK IS A PARAMETER AND NOT `world.week`: the event gate reads the EVENT's week (entries
 *  commit weeks ahead), and `tierVerdict` reads today's, exactly as it does for her age and her
 *  allowance. Zero draws on any stream – all three usages are folds over persisted ledgers.
 *
 *  ⭐ SINCE R51 ITEM 20 (14.10) THE DECISION IS NOT SPELLED HERE: `tierCapClosure` (world/entryCaps.ts)
 *  says which allowance is spent and this function turns the answer into the sentence – the same answer
 *  `mandatoryBinds` reads, so the door and the tour's obligations agree about which weeks are shut. */
export function tierCapRefusal(world: WorldState, tier: TierId, week: number): AvailabilityStatus | null {
  const ageYears = kidAgeAt(world, week)
  // ⭐ THE DECISION IS NOT SPELLED IN THIS FUNCTION ANY MORE (R51 item 20, 14.10). `tierCapClosure`
  // (world/entryCaps.ts) says WHICH allowance is spent, and `mandatoryBinds` reads the very same
  // answer – so the entry door and the tour's obligations cannot disagree about which weeks are shut.
  // What stays here is the SENTENCES, byte for byte and in the same precedence (junior year -> pro
  // age-year -> pro sub-cap); the notes below travel with the branch they were written for.
  const closed = tierCapClosure(world, tier, week)
  if (closed === null) return null
  // THE ITF ANNUAL ENTRY CAP – she has used her year's international allowance.
  //
  // Placed HERE, immediately after the tier's minimum age, because it is the same family of rule
  // from the same source: both are ITF eligibility, both are about how old she is, and the two
  // read as one paragraph rather than two unrelated gates. Precedence therefore runs
  // injured > too young > CAPPED > vacation/exam > medical > fatigued. Above the week-level
  // blackouts on purpose: an exam week tells her nothing she can act on, while "the allowance is
  // gone until her next birthday" is the fact that should reshape the rest of her year.
  //
  // ⚠⚠ "UNTIL HER NEXT BIRTHDAY", AND IT SAID "UNTIL THE SEASON TURNS" UNTIL 26.09 (B-P3-09). The
  // window is `entryCapUsage`'s, and that has been her BIRTHDAY YEAR since P2 – `world/entryCaps.ts`
  // carries the measurement that moved it (a season-block window with an age-keyed limit leaked up to
  // 28 entries in a birth year, measured at 18.8 against a rulebook 12). The refusal string below has
  // said «A fresh allowance on her next birthday» since that wave; this note went on describing the
  // window it replaced, so the file disagreed with itself about the date and only the comment was
  // wrong. Nothing else in the paragraph moves: the precedence and its argument are untouched.
  //
  // Deliberately BELOW `injured`: a layoff is the fresher, more urgent news and it names a return
  // week, whereas the cap will still be there to report the moment she is fit again.
  if (closed.cap === 'itf') {
    const cap = closed.usage
    return {
      level: 'blocked',
      reason: 'capped',
      // Short dash only, and it must read as THIS YEAR rather than "never" – a parent who has
      // spent all fourteen has to understand she is capped for the year, not shut out.
      // ⚠ "ON HER NEXT BIRTHDAY" AND NO LONGER "NEXT SEASON" (P2). The allowance's window is her
      // birthday year now, not the season block, so the old sentence named the wrong date – and a
      // refusal that names the wrong date is worse than one that names none.
      detail:
        `Year limit reached – ${cap.used} of ${cap.limit} international events at ` +
        `${ageYears}. A fresh allowance on her next birthday.`,
      entryCap: cap,
    }
  }
  // THE PRO AER (W2-LADDER §5) – the same family of rule one table up, in the same slot of the
  // precedence for the same reason: it is age eligibility from the tour's own book, and "the
  // allowance is gone until her next birthday" is the fact that reshapes the rest of her year.
  // THE REFUSAL NAMES THE RULE (owner ruling 1's transparency, §5's «the refusal names the rule»):
  // a parent reading this must know it is the tour's age rule, that it is THIS AGE-YEAR's – hers,
  // birthday to birthday – and what she is still free to play; the guard that ships with the cap
  // promises tennis exists.
  //
  // ⚠⚠ "THIS AGE-YEAR's", AND IT SAID "THIS SEASON's" UNTIL 26.09 (B-P3-09). `proEntryCapUsage` is
  // `entryCapUsage`'s birthday window verbatim over the pro ledger (`world/entryCaps.ts`), and the
  // string below has always named the right date – «A fresh allowance on her next birthday; the junior
  // and national events stay open». So this note was telling the next builder that the refusal MUST
  // say a thing the refusal does not say and should not: a builder who obeyed the note would have
  // broken the sentence. The transparency requirement itself is unchanged – the refusal still names the
  // rule, the window and what stays open.
  if (closed.cap === 'pro') {
    const cap = closed.usage
    return {
      level: 'blocked',
      reason: 'capped',
      detail:
        `Tour age rule – ${cap.used} of ${cap.limit} pro entries at ${ageYears}. ` +
        `A fresh allowance on her next birthday; the junior and national events stay open.`,
      entryCap: cap,
    }
  }
  // ...AND THE SUB-CAP INSIDE IT (P2): at most three of a fourteen-year-old's eight may be at W75
  // or above (WTA §X.A.2). It sits immediately after its parent allowance because it is the same
  // rule's second sentence, and it is a QUOTA rather than a door - it refuses this entry at this
  // rung while the smaller ones stay open, which is what the copy says.
  // `closed.cap` is 'proSub' here – the only arm left.
  const subCap = closed.usage
  return {
    level: 'blocked',
    reason: 'capped',
    detail: proSubCapRefusalDetail(ageYears, subCap, ECONOMY.entryCap.proSubCapByAge[ageYears].fromTier),
    entryCap: subCap,
  }
}

export function availabilityStatus(
  world: WorldState,
  // ⚠ WIDENED TO WHAT IT READS (PR-09): this function touches `event.tier` and `event.week` and
  // nothing else, measured. A `SeasonEvent` still satisfies it structurally, so every existing caller
  // is unchanged - what it now also accepts is the rung-level `VerdictContext`, which is what let the
  // one verdict answer both questions instead of the UI rebuilding it.
  event: Pick<SeasonEvent, 'tier' | 'week'>,
): AvailabilityStatus {
  // The injury window is read against the EVENT's week, never today's (R10-17 – see layoffCovering).
  // Note the CONDITION-driven branches below stay current-week reads: her condition in a future week
  // is unknowable, which is why the doctor re-checks her on arrival.
  //
  // ⭐ ROUND 46 R1 – AND THE WEEK THE BUTTON PLAYS IS READ AS THE TICK WILL FIND IT (`layoffCoveringAsPlayed`),
  // so this verdict and the arrival verdict at the tick are one law and a card never reads injured for
  // a week the tick clears her for (owner, 06.10). ⚠ IN THE SHIPPED CALENDAR THAT WEEK ADMITS NO NEW ENTRY
  // (a list closes at week − 2 and `enterEvent` refuses on the deadline before it asks this), so there
  // it is the display and the consistency of the gate, not a door. Every week from week + 2 on is a
  // forecast and keeps the clinic's window.
  const layoff = layoffCoveringAsPlayed(world, event.week)
  if (layoff !== null) {
    return { level: 'blocked', reason: 'injured', detail: injuredDetail(layoff.weeksRemaining) }
  }
  // ⚠ A SUSPENSION IS THE TOUR SHUTTING THE DOOR, AND IT OUTRANKS EVERY OTHER REFUSAL BUT INJURY
  // (W3-ACT2 §6). Placed here rather than lower for the reason the precedence comment below gives
  // about the caps: a parent has to be able to see the fact that reshapes the whole block of weeks,
  // and no other gate matters while this one is closed. Below `injured` for the same reason the
  // caps are - a layoff is the fresher news and names a return week, and this will still be here.
  //
  // THE REFUSAL NAMES THE RULE AND THE DATE, which is §6's transparency clause: she is not being
  // told "no", she is being told which rule, how many points bought it, and the week it ends. No
  // copy here shames her - «мы ни за что не наказываем» - and the letter that announced every one
  // of those points arrived before any of them could bite.
  if (isSuspendedAt(world, event.week)) {
    const left = suspensionWeeksLeft(world, event.week)
    return {
      level: 'blocked',
      reason: 'unavailable',
      detail:
        `Tour suspension – ${ECONOMY.mandatory.suspensionAt} penalty points inside 52 weeks. ` +
        `${left} ${left === 1 ? 'week' : 'weeks'} left; entries reopen after that.`,
    }
  }
  // ⭐⭐⭐ v85 (wave 8 – T3) – AND SHE HAS STOPPED ENTERING: THE MATERNITY PAUSE. From
  // `world.pregnancy.pausesWeek` on, no rung is enterable on any week of the window (see
  // `pauseCovering` above for the window, for why it is read at the EVENT's week, and for the fact
  // that it RELEASES NOTHING – the entries she already holds are hers to play).
  //
  // ⭐⭐ IT RIDES THE ONE GATE AND IS NOT A SECOND TURNSTILE, which is the whole of where it lives.
  // `enterEvent`'s own comment names the doctrine – «THE ONE GATE … shared with the snapshot and the
  // advance stop – so no surface can decide differently about the same event» – and every surface
  // that asks about a tournament arrives here through `entryVerdict`. So the pause is a branch of
  // this function and nothing anywhere else asks the question: the season feed's filter, the
  // shortfall check, the deadline stop in `advanceWeeks` and the turnstile all go quiet together, on
  // one read, without a line of their own.
  //
  // ⚠⚠ AND IT IS IN **`availabilityStatus`** RATHER THAN IN `entryVerdict`'s LADDER HALF, which is the
  // second half of the same choice and was measured before it was made. The pause is a WORLD-level
  // condition – it is true of every rung on every week of the window – and `entryVerdict`'s own
  // `availability = false` note records what happens when one of those is asked as a fact about a
  // RUNG: «27 disagreements, every one of them 'unavailable' and every one of them ALL rungs of one
  // world at once - which is the signature of a world-level condition wearing a rung's clothes». A
  // rung's card (`tierVerdict`) therefore keeps saying what that rung costs, exactly as it does
  // through a layoff, and the pause is answered where a WEEK is answered.
  //
  // ⚠⚠ THE SLOT IN THE RANKING IS ARGUED AGAINST THE FILE'S OWN SENTENCE rather than picked. The
  // header's order is «injury > too-young > capped > unavailable > medical > fatigued», and the
  // sentence that puts things BELOW injury is written twice above: «a layoff is the fresher, more
  // urgent news and it names a return week, and this will still be here». BOTH halves of it send the
  // pause down:
  //   · FRESHER – a layoff is this week's news; the pause is eight weeks of warning and then months
  //     of the same fact, and «this will still be here» is not merely true of it but its definition;
  //   · NAMES A RETURN – a layoff does, the suspension above does («entries reopen after that»), the
  //     two allowances below do («a fresh allowance on her next birthday»), and THE PAUSE IS THE ONE
  //     REFUSAL IN THIS FUNCTION THAT NAMES NONE, because in this wave nothing knows whether there is
  //     one to name (T5 draws the decision). A refusal that cannot name a date cannot out-rank the
  //     ones that can on the criterion this file uses to rank them.
  // So it sits below `injured` and below the suspension – whose own comment claims it «OUTRANKS EVERY
  // OTHER REFUSAL BUT INJURY», a sentence this task has no reason to falsify – and ABOVE everything
  // that follows, on the caps' own criterion one branch down: «an exam week tells her nothing she can
  // act on, while "the allowance is gone until her next birthday" is the fact that should reshape the
  // rest of her year». (⚠ THE QUOTED CLAUSE SAID «until the season turns» until 26.09, B-P3-09: the
  // window has been her BIRTHDAY YEAR since P2 and both refusals below say so in the sentence the
  // parent reads. The criterion this argument rests on is untouched – a fact that reshapes the rest of
  // her year outranks a week she can do nothing about, whichever date it turns on.)
  // The pause reshapes more than a year of it, and every refusal below is a
  // smaller truth about a rung or a week that would otherwise be printed in front of a larger one.
  //   ⚠ THE ONE SLOT BOUNDARY THAT IS UNOBSERVABLE THROUGH THE GATE, said so rather than claimed:
  //   the tier age gate immediately below can only answer 'old' at 24–35 (the junior rungs), and
  //   `entryVerdict` returns that BEFORE availability is consulted at all – so this pair's order
  //   shows only to a direct `availabilityStatus` caller, where the pause is the fact that matters.
  //
  // ⚠ IT REUSES `'unavailable'` AND DOES NOT TAKE A `reason` MEMBER OF ITS OWN, and that is the other
  // decision this wave owes an argument for. FOUR grounds, in order of weight:
  //   1. THE NEAREST NEIGHBOUR IS ALREADY THIS CODE. The suspension directly above is the same shape
  //      – a long block of weeks in which nothing is enterable, refused with the rule and, where
  //      there is one, the date – and it is `'unavailable'`. So are the vacation and the blackout.
  //   2. THE SENTENCE IS THE CHANNEL, BY DESIGN. Round-17 #19 built `ineligibleDetail` precisely
  //      because «'unavailable' is FIVE refusals wearing one code» and a client holding only the code
  //      has to guess: the engine writes the true sentence for every arm and the wire carries it. A
  //      sixth arm with its own sentence is what that fix is FOR, not a strain on it.
  //   3. ⚠⚠ A NEW MEMBER WOULD LIE ON THE WIRE IN SILENCE. `snapshot.ts` narrows this union with a
  //      CAST – `ineligibleReason: gate.reason as 'locked' | 'injured' | 'unavailable' | 'medical' |
  //      'capped'` – so a sixth member compiles there, ships a code `EventCard.ineligibleReason` does
  //      not contain, and lands in `SeasonScreen`'s `lockLabel` switch on the `default:` arm written
  //      for 'locked' (it would then print `ineligibleDetail`, correctly, by accident). Grepped
  //      rather than assumed: there is no total `Record` over this union anywhere in `src/`, so the
  //      compiler cannot find the readers and a human has to – which is the argument for not adding
  //      one in a task whose gate is the entry rule.
  //   4. AND `'capped'`'s OWN COUNTER-ARGUMENT IS NAMED AND DOES NOT CARRY. Its wire comment says it
  //      is «its own reason and not folded into 'unavailable'» because it lifts by itself – but what
  //      a surface actually needs from it is the STRUCTURED `entryCap`, which it renders as «Year
  //      limit – 12 of 14». A code earns itself when a surface must read a FIELD off it. The pause
  //      carries no field: it needs a sentence, and it has one.
  // ⚠ If T10 finds it needs the pause told apart from an exam week on a screen, the member is a
  // contained change and this note is the place it gets re-argued.
  const pause = pauseCovering(world, event.week)
  if (pause !== null) {
    // ⭐⭐ WAVE 8b C2 – THE ONE CONDITION, AND IT IS THE ONLY THING THAT MOVED. The refusal window is
    // unchanged (`pauseCovering` above); what the card SAYS now follows whether the child is here.
    // ⚠ IT ASKS THE ROSTER AND NOT THE CALENDAR, on `landBirth`'s own once-ness test verbatim
    // (`world/lifeBeat.ts` §14): a row born at or after this pregnancy's due week is THIS
    // pregnancy's child. A `world.week >= pause.dueWeek` read would agree today and would start
    // lying the day W5 lets a second pregnancy stand beside an older sibling's row.
    const born = world.children.some((child) => child.bornWeek >= pause.dueWeek)
    return { level: 'blocked', reason: 'unavailable', detail: born ? POSTPARTUM_PAUSE_DETAIL : PREGNANCY_PAUSE_DETAIL }
  }
  // THE TIER'S AGE GATE, BOTH ENDS OF IT (§4.1). The junior tour runs 13-18, the adult rungs open at
  // 16/16/17, the domestic ladder is open at every age for ever (owner's call 2 – it is ours, not
  // the ITF's, and it is where an adult who is not good enough still plays).
  //
  // ⚠ THE `minAge !== undefined` SHORT-CIRCUIT IS GONE, and removing it is load-bearing rather than
  // tidying: it meant a tier with a MAXIMUM and no minimum would never have been checked at all,
  // and `isTierAgeOpen` would have been consulted only for permission it had already granted. No
  // shipped tier has that shape today (all three J rungs carry both), so this is a trap disarmed
  // before it fires rather than a bug fixed – but it is exactly the shape a "domestic veterans"
  // rung or an U14 rung would take, and the failure would have been silent.
  //
  // ⚠ AND THIS IS THE FIRST GATE IN THE GAME THAT CAN CLOSE BEHIND HER. Every other refusal here is
  // a "not yet" – earn the points, heal, wait for the allowance to reset. Ageing out of the junior
  // tour is permanent, it arrives on a birthday she cannot plan around, and on the season she turns
  // 19 it removes J30/J60/J300 from her calendar in one week. That is the intended shape of §4 and
  // NOT a bug: the adult rungs (W15 from 16) have been open beside them for three seasons by then,
  // so what she loses is half a calendar she has already replaced rather than the whole of it. The
  // FORK that makes this a decision instead of an event – rank, balance, the ended scholarship, what
  // a W15 costs against what it pays – is §4.2 A / B2, still to come, and the copy below is
  // deliberately plain until it exists so nothing promises a screen that is not there.
  //
  // ⚠ AND IT IS ASKED OF HER, NOT OF THE BAND (owner ruling 1, 09.08 - see world/age.ts). This read
  // `ageAtWeek(event.week)` until the one-clock wave, which is why a girl born on 15 March was offered
  // and entered a W15 at week 104 while she was 15.83: `minAgeYears = 16` was being asked of the band.
  // The consequence of the fix is the ruling working rather than a regression - a December girl becomes
  // W15-eligible eleven months later than a January one, and keeps eleven months MORE junior
  // eligibility at the other end, because the U18 ceiling is the same clock read from the top.
  const ageYears = kidAgeAt(world, event.week)
  const ageBlock = tierAgeBlock(event.tier, ageYears)
  if (ageBlock !== null) {
    const tier = TIERS[event.tier]
    return {
      level: 'blocked',
      reason: 'unavailable',
      detail:
        ageBlock === 'young'
          ? `${tier.label} opens at ${tier.minAgeYears} – she is too young.`
          : `${tier.label} is under-${tier.maxAgeYears! + 1} – at ${ageYears} she has aged out.`,
    }
  }
  // ⚠⚠ THE THREE ALLOWANCES LIVE IN `tierCapRefusal` SINCE 27.09 (T4.13 · E-04) AND NOTHING HERE MOVED
  // BUT THE ADDRESS. Same three checks, same order, same sentences, same slot in the precedence – see
  // that function for why they had to become reachable from a RUNG's card, and for the notes that used
  // to stand on these lines.
  const capped = tierCapRefusal(world, event.tier, event.week)
  if (capped) return capped
  // Season planner: a booked family-vacation week is a HARD blackout – the family is away, so
  // nothing is enterable (spec §3). It outranks the exam/off-season blackout copy so the chip
  // names the actual reason she is unavailable.
  const vacation = vacationForWeek(world, event.week)
  if (vacation) {
    return { level: 'blocked', reason: 'unavailable', detail: vacationBlackoutDetail(vacation) }
  }
  // ⚠ THE WEEK'S OWN ANSWER, NOT THIS WEEK'S (W4-SCHOOL). Entries commit weeks ahead, so a girl
  // entering in August for a June that falls after her last school year must not be refused for an
  // exam she will never sit.
  if (isBlackoutWeek(event.week, schoolIsOver(event.week, world.profile.birthMonth, world.startYear))) {
    return {
      level: 'blocked',
      reason: 'unavailable',
      // Off-season weeks reach here too, and past school they are the ONLY ones that do.
      detail: isOffSeasonWeek(event.week)
        ? 'Off-season – the tour is closed.'
        : 'School exams this week – no tournaments.',
    }
  }
  // THE DOCTOR'S VETO: under the medical floor no tier is enterable, at any price. Ranked AFTER
  // the week-level blackouts (a vacation/exam week is unenterable for everyone, so it names the
  // week) and BEFORE the soft fatigue caution, which it replaces in the pathological zone.
  // The verdict itself comes from `medicalBlock`, shared with the practice gate.
  const medical = medicalBlock(world.condition)
  if (medical) return medical
  // ⭐⭐⭐ ROUND 34 #9 – AND THE FATIGUE CAUTION IS READ AT THE EVENT'S WEEK, not at today's, once the
  // family has booked a holiday in between. The owner, on the season card: «Если отпуск назначен, то
  // на карточке турнира в сезоне надо убрать Exhausted … Или считать из отпуска восстановится ли и
  // тогда убирать Exhausted» – the second of his two answers, which is the one that cannot lie.
  //
  // ⚠ THE SAME MOVE R10-17 MADE ON THE INJURY WINDOW, one gate down: the layoff read was scoped to
  // the EVENT's week years ago and the condition read was left on today's, with the note above
  // saying why (a future condition is unknowable). A booked holiday is the one piece of it that is
  // knowable – see `bookedRestGainBetween` for what is counted and what is deliberately not.
  //
  // ⚠ THE WORD IS UNCHANGED AND SO IS EVERY CAREER THAT BOOKS NOTHING: with no holiday in between
  // the gain is 0 and this is `world.condition < floor`, character for character what it was.
  // ⚠ AND THE DOCTOR'S VETO ABOVE IS NOT GIVEN THE SAME FORECAST, on purpose. It is a hard refusal
  // about a body that is not cleared TODAY, the owner asked about the Exhausted caution, and a
  // medical floor lifted by a holiday that has not happened yet would be the game promising
  // clearance it cannot give.
  // ⚠ THE ARITHMETIC LEFT THIS LINE FOR `projectedConditionAt` IN ROUND 41 #20, unchanged term for
  // term. It gained a second and a third reader – the hired coach's two entry reads – and a forecast
  // written out at three sites is the two-sides-one-question defect this card's own fix was about.
  const conditionFloor = ECONOMY.availability.minConditionToEnter[event.tier]
  if (world.condition < conditionFloor) {
    const restored = projectedConditionAt(world, event.week)
    if (restored < conditionFloor) {
      return { level: 'caution', reason: 'fatigued', detail: 'Exhausted – racing risks injury.' }
    }
  }
  return { level: 'ok' }
}

/** THE ENTRY GATE – the ONE rule that answers "may she enter THIS event, right now?".
 *
 *  Round-10 R10-5 (owner playtest): the tier POINT BAND used to be re-derived at every surface that
 *  needed it – inline in `enterEvent`, inline again in `upcomingEvents`, via `isTierEligible` in
 *  `advanceWeeks` – and absent from the fourth (the play-week resolution). `availabilityStatus`
 *  existed so the BODY/WEEK half could never desync, but nothing did that job for the band, so the
 *  band was free to drift, and it did: the owner was in a Local at 122 points (band [0, 85]) with no
 *  lock shown anywhere. This helper closes the hole – it is the only place the two halves are
 *  combined, and every gate reads it instead of re-deriving anything.
 *
 *  PRECEDENCE: the point band FIRST (it is the hard, permanent headline – "Reach N pts" /
 *  "Outgrown"), then availability (injured > unavailable > medical > fatigued). That is the order
 *  `enterEvent` threw in and the order `upcomingEvents` documented, so the wiring is a
 *  de-duplication, not a behaviour change.
 *
 *  SCOPE, and this is the subtle half of R10-5/R10-3: this gate governs ENTERING. It does NOT
 *  govern an entry already made. An entry already taken is HONOURED and the event plays – so a
 *  committed entry she has since outgrown is not "illegal", it is a decision that needs an exit,
 *  which is what `cancelEntry` (R10-13) is. Treating the entry gate's verdict as a lock on a
 *  committed entry is precisely what removed the escape and produced the R10-3 dead end.
 *
 *  ⚠ AND SINCE 05.08 THAT IS TRUE ON BOTH SIDES OF THE DEADLINE. `releaseOutgrownEntries` used to
 *  cancel the still-refundable half of the same commitment, so which of two identical entries
 *  survived depended on a date; the owner played into it and it read as the game taking a tournament
 *  off her for winning. The step is retired – see the note where it used to live in world.ts.
 *
 *  Pure state, ZERO RNG draws. */
export interface EntryStatus {
  level: 'ok' | 'caution' | 'blocked'
  reason?: 'locked' | 'outgrown' | 'injured' | 'fatigued' | 'unavailable' | 'medical' | 'capped'
  detail?: string
  /** the tier's minPoints threshold, present only when a DOMESTIC rung is 'locked' (so the UI can
   *  say "Reach N pts"). */
  pointsToEnter?: number
  /** the ITF rank an international rung accepts down to, present only when one is 'locked' - the UI
   *  says "takes the top N" rather than a points number she can never read off her own table. The
   *  number is DERIVED from the tier's `enterPct` and the live field size, never written down, so it
   *  follows both a re-picked acceptance list and a growing population (30.07: the illustrative
   *  "top 50" that used to sit here was already stale by two re-pins). */
  rankToEnter?: number
  /** 'capped' only: the season allowance behind the verdict (see AvailabilityStatus.entryCap). */
  entryCap?: EntryCapUsage
  /** SHE HAS PASSED THIS RUNG – and since 06.08 that is a LABEL, never a refusal (the owner's ruling
   *  on backlog #84, quoted verbatim in docs/specs/ladder-floor-2026-08.md: no lower bound at all,
   *  let her play, lead with the more relevant tournament of the week when there is one). Either
   *  ceiling sets it – `hasOutgrown` is the one answer both of them now have – so a card can say
   *  "outgrown" while staying enterable, which is exactly what the ruling asks for. Absent from
   *  `availabilityStatus`' own returns: it is a LADDER fact, and `entryStatus` is where the ladder
   *  and the body are combined. */
  outgrown?: boolean
  /** ⭐⭐⭐ v85 T6 – **THIS ENTRY WOULD RIDE THE FREEZE, AND SPENDING IT IS WHAT COMMITTING COSTS.**
   *  Present (and `true`) exactly when the protected rank was DECISIVE: her live standing would have
   *  refused her, no other door was open, and the frozen rank cleared the cut. `enterEvent` reads it
   *  in the branch that commits and counts one off `world.comeback.protectedRank.entriesLeft`.
   *
   *  ⚠ IT IS A LABEL AND NEVER A REFUSAL – `outgrown`'s own shape one field up, and the reason is the
   *  same: this says something TRUE about the entry the player is about to make, and the verdict's
   *  `level` is untouched by it. A surface may say «this uses one of her twelve»; nothing may use it
   *  to shut a card.
   *  ⚠ ABSENT RATHER THAN `false` ON EVERY OTHER PATH, which is the `rankToEnter` / `entryCap`
   *  convention in this same interface: a field present only where it means something cannot be read
   *  as a claim about a rung that has no freeze in front of it at all. */
  onProtectedRank?: boolean
  /** ⭐ v97 – **THIS REFUSAL IS THE W LADDER'S ACCEPTANCE CUT, AND NOTHING ELSE.** Present (and `true`) on that ONE
   *  return of `entryVerdict` and nowhere else, so `protectedEntryNote` can tell «the cut» from an availability block or
   *  a junior door without parsing `detail`. A label: it changes no `level`. ⚠ ABSENT RATHER THAN `false` – the
   *  `rankToEnter` convention in this interface. */
  missedCut?: true
  /** ⭐⭐⭐ v85 T6 – **THIS ENTRY PARTS FROM THE RAMP SHE SAID SHE WOULD TAKE.** Present (and `true`)
   *  exactly when her `'return-plan'` answer was **small events first** and this entry would ride the
   *  freeze instead – which is the same reading `onProtectedRank` one field up already computes, asked
   *  against the plan.
   *
   *  ⚠⚠ **A PREFERENCE AND NOT A LOCK**, which is §2 T6's own phrase and is the whole of this field:
   *  it never touches `level`, `enterEvent` never reads it, and a player who enters anyway is entered.
   *  «The player can still override week to week; the beat prices the default.» `outgrown`'s shape and
   *  the 06.08 ruling behind it are the precedent – a LABEL, never a refusal – and this is the second
   *  field in this interface to take it.
   *
   *  ⚠ IT IS ASYMMETRIC AND THAT IS HONEST RATHER THAN LOPSIDED. `'straight-back'` is «put her
   *  straight back in the big ones», which excludes no rung at all, so nothing is ever off ITS plan;
   *  `'small-first'` is the answer that names a boundary, and the boundary it names is «what your live
   *  standing already takes», not a tier list somebody invented. ⚠ AND IT IS ABSENT while the plan is
   *  `null`, which is every week between the return and the answer – there is no preference yet, so
   *  there is nothing to part from. */
  offReturnPlan?: boolean
}
/** ⚠ ONE READ, BOTH CEILINGS, AND IT RIDES ON EVERY RETURN OF THE VERDICT BELOW – which is why the
 *  verdict is a separate function and this is a two-line wrapper rather than a flag threaded through
 *  seven return statements. `hasOutgrown` folds the domestic band's ceiling (`outgrewTier`) and the
 *  sliding window's (`tierOutgrown`) into the one verdict world.ts demands they have; the two arms
 *  below used to spell one of them each and each returned `blocked/outgrown`. The ruling of 06.08 is
 *  that NEITHER refuses – see `tierOpenFor` and docs/specs/ladder-floor-2026-08.md. */
export function entryStatus(world: WorldState, event: SeasonEvent): EntryStatus {
  return { ...entryVerdict(world, event), outgrown: hasOutgrown(world, event.tier) }
}

/** ⭐⭐ THE SAME VERDICT, ASKED ABOUT A RUNG (PR-09 / TB-05). The UI needs one for a card whose rung
 *  has no scheduled event yet, and until now it REBUILT the rule to get it - `composables/tierState.ts`
 *  carrying its own age gate, its own point band and its own copy of `entryBandTrack`. That is the
 *  "two sides asking different functions about one question" class, and it has shipped as a defect at
 *  least four times: the wild cards, the age gates, the bench pre-filter, and the one this file's own
 *  neighbour records - a W15 reading "68 / 120 international pts" while the engine held it open.
 *
 *  ⚠ IT IS THE ONE FUNCTION, not a parallel one. `entryStatus` and this call the SAME `entryVerdict`,
 *  so the card and the turnstile cannot drift apart by construction rather than by a test noticing.
 *  What differs is only the CONTEXT: no named tournament, so no per-event door (see `VerdictContext`),
 *  and no availability tail - injury and condition are answered per event, on that event's week.
 *
 *  ⚠ THE WEEK IS `world.week`, deliberately. A rung's card means "where do I stand with this rung
 *  TODAY", and her age, her allowance and the accelerator's usage are all read at that week. */
export function tierVerdict(world: WorldState, tier: TierId): EntryStatus {
  const ladder = entryVerdict(world, { tier, week: world.week, id: null }, false)
  // ⭐⭐ AND THE RUNG'S OWN ALLOWANCES (T4.13 · E-04, 27.09). Until today this verdict could not carry a
  // cap at all – `availability = false` skips `availabilityStatus`, where all three of them lived – so
  // `Snapshot.tierRefusal` never held one and the tier chip composed two sentences of its own and was
  // BLIND TO THE THIRD (the WTA sub-cap). The day the sub-cap binds, the strip said «open» while
  // `enterEvent` refused: E-04's own reading of it.
  //
  // ⚠ THE LADDER STILL ANSWERS FIRST, which preserves the precedence a named event gets: `entryVerdict`
  // runs its ladder arms above `availabilityStatus`, so a rung that is both point-locked and capped
  // reports 'locked' on a card exactly as it does at the turnstile. This only speaks where the ladder
  // had nothing to say.
  //
  // ⚠ AND IT IS NOT THE WHOLE OF AVAILABILITY, deliberately – see `entryVerdict`'s `availability`
  // parameter for the measurement that keeps injury, condition, the off-season, an exam week and a
  // booked holiday out of a RUNG's answer: 27 disagreements, every one of them a world-level condition
  // wearing a rung's clothes. A cap is the opposite kind of fact: it is keyed on the rung.
  if (ladder.level !== 'blocked') {
    const capped = tierCapRefusal(world, tier, world.week)
    if (capped) return { ...capped, outgrown: hasOutgrown(world, tier) }
  }
  return { ...ladder, outgrown: hasOutgrown(world, tier) }
}

/** ⭐⭐ PR-09 / TB-05 – WHAT THE VERDICT ACTUALLY NEEDS, which turned out not to be an event.
 *
 *  Measured before this was written: over `entryVerdict`'s refusal half the event appears as
 *  `event.tier` twelve times, `event.week` five, and `event.id` twice. That is the whole of it - so
 *  the refusal half is a function of (world, RUNG, WEEK, and whether a named tournament's own doors
 *  are on offer), and never of anything else about an event.
 *
 *  ⚠ `id: null` MEANS "AN EVENT OF THIS RUNG, THIS WEEK, WITH NO PER-EVENT DOOR", and it is a
 *  CONSERVATIVE BASELINE rather than a different rule. The three doors that read an id - the home
 *  wild card, the alternates list, the reserved junior place - all sit in the NEGATIVE position of
 *  one condition (`&& !reserved && !wildCard && !alternate`), so holding one SKIPS a refusal and none
 *  of them can ever cause one. A named tournament can therefore only be MORE permissive than this
 *  answer, never less, which is exactly what a rung's card should promise: it explains the rule, it
 *  does not promise a door at a tournament it cannot name. */
export interface VerdictContext {
  tier: TierId
  week: number
  /** the tournament whose own doors are on offer, or null for the rung's baseline (see above). */
  id: string | null
}

function entryVerdict(
  world: WorldState,
  event: VerdictContext,
  /** ⚠ WHETHER THE WEEK'S AVAILABILITY IS PART OF THE ANSWER, and it is NOT for a rung-level ask.
   *  `availabilityStatus` answers "can she play AT ALL this week" - a layoff covering it, her
   *  condition, the off-season, an exam week, a booked holiday. None of that is a fact about a RUNG,
   *  and `tierOpenFor` has never counted it, so including it made every rung of a resting world
   *  report itself refused. Measured by the parity net the moment it was written: 27 disagreements,
   *  every one of them 'unavailable' and every one of them ALL rungs of one world at once - which is
   *  the signature of a world-level condition wearing a rung's clothes. */
  availability = true,
): EntryStatus {
  const tier = TIERS[event.tier]
  // ⭐⭐ THE DOOR THAT HAS SHUT BEHIND HER OUT-RANKS EVERY LADDER SENTENCE (round 28 #12 Part 0).
  // `availabilityStatus` has always carried the age gate, but it runs AFTER this function's ladder
  // arms, so an aged-out rung was refused by whichever ladder rule happened to fire first - and on
  // the owner's save at 26 that produced «Junior Tour 60 takes the top 100 – she has no
  // international ranking yet» and «Junior Tour 300 takes the top 50 – she has no international
  // ranking yet», sentences that invite a twenty-six-year-old to go and earn a junior ranking. j30
  // read correctly the whole time purely because its arm has no acceptance list to refuse her with,
  // which is how the inconsistency hid: one of the three J rungs told the truth.
  //
  // ⚠ 'old' ONLY. The 'young' end stays exactly where it is, in `availabilityStatus`, because it is
  // a countdown rather than a closed door and nothing about its precedence has ever been wrong.
  // ⚠ AND IT IS THE SAME `tierAgeBlock` `tierOpenFor` NOW ASKS, so the calendar and the turnstile
  // shut an aged-out rung on one function's answer (R10-5).
  if (tierAgeBlock(event.tier, kidAgeAt(world, event.week)) === 'old') {
    return {
      level: 'blocked',
      reason: 'unavailable',
      detail: `${tier.label} is under-${tier.maxAgeYears! + 1} – at ${kidAgeAt(world, event.week)} she has aged out.`,
    }
  }
  // AN ITF OR WTA RUNG IS AN ACCEPTANCE LIST, not a points threshold (docs/specs/two-ladders.md).
  // She gets in on her RANK IN THAT TABLE, the same signal the AI field is drawn on, so the two
  // sides of the same event finally obey the same rule - see rank-plateau.md 2b for what it cost
  // when they did not.
  //
  // ⚠ ONE ARM FOR BOTH TABLES, AND MERGING THEM IS THE POINT (task #17). This branch used to be
  // `tier.track === 'itf'` and the domestic fall-through below caught everything else - so the
  // moment the W rungs existed they fell into the DOMESTIC gate and W15 was refused with "Not
  // enough national pts for World Tour 15 yet (need 120)", a threshold denominated in the wrong
  // currency entirely. `tierOpenFor` had already been given its wta arm and said the rung was open,
  // so the season policy committed to an event `enterEvent` then threw on: the two gates R10-5
  // exists to keep identical had come apart, and the econ bench crashed on it mid-sweep. Writing
  // the two tables as ONE arm over `onRamp` is what makes that unrepresentable rather than
  // remembered - a fourth table would inherit the rule instead of needing this comment again.
  if (tier.track === 'itf' || tier.track === 'wta') {
    // THE ON-RAMP IS ALWAYS THE TABLE BELOW. The first rung of a table has no rank bar, because she
    // cannot own a ranking in a table she has never played in and a rank gate there would be a
    // closed loop; so J30 reads her DOMESTIC points and W15 reads her ITF JUNIOR points. Above the
    // on-ramp the acceptance list takes over, in the rung's own table's currency.
    // ⚠⚠ THE PLAY DOWN RULES, ASKED FIRST AND AT BOTH SURFACES (P1 step 2, docs/specs/
    // play-down-2026-08.md). It is the SAME predicate `tierFloorOpen` reads, in the same position –
    // above the on-ramp branch, because W15 returns out of that branch and the #150 limb is mostly
    // about W15. Placing it here rather than in `availabilityStatus` is the acceptance cut's own
    // precedence: this is a LADDER fact about her standing, not a fact about her week.
    if (playDownBars(world, event.tier)) {
      return {
        level: 'blocked',
        reason: 'locked',
        detail: playDownRefusalDetail(event.tier, rankIn(world, 'wta')),
      }
    }
    const onRamp: LadderTrack = tier.track === 'itf' ? 'domestic' : 'itf'
    // ⚠ THE CEILING USED TO REFUSE HERE, AND SINCE 06.08 IT DOES NOT (docs/specs/
    // ladder-floor-2026-08.md). W2-WINDOW gave every rung both bounds and this branch was the ITF/W
    // half of it: a rung she had passed CLOSED. It was right about the junk (measured on the owner's
    // W230 career: 48 of the 64 entries left in his season sat at rungs whose strongest entrant is
    // weaker than she is) and wrong about the remedy - measured on his NEXT save, the same rule left
    // 112 of 165 blocked events saying `outgrown` and 27 of his 46 remaining event weeks with nothing
    // enterable on them at all. The junk is now sorted below rather than refused; `outgrown` above
    // carries the fact to the card and to the feed's per-week pick.
    //
    // ⚠ THE TRAP THIS BRANCH ONCE FIXED IS GONE WITH IT, not left behind. It had to sit ABOVE the
    // on-ramp branch, because J30 and W15 have no acceptance list, so `accepts` is undefined for them
    // and the branch below RETURNS - which let `tierOpenFor` close J30 for an eighteen-year-old while
    // this gate went on admitting her (R10-5's disagreement, found in the browser). With the ceiling
    // out of BOTH gates the two agree again by construction: `tierOpenFor` is `tierFloorOpen`, and
    // this arm is the same floor asked event by event.
    const accepts = acceptanceRank(world, event.tier)
    if (accepts === undefined) {
      const [minPoints] = tier.enterPointBand
      // ⚠ THE LATCH, NOT THE LIVE BAND (v34) - and this line is why R10-5's rule matters. Reading
      // `kidPoints(world, onRamp) < minPoints` here is what USED to be written, and it is a second
      // implementation of `tierOpenFor`'s on-ramp arm: the moment that arm started latching, this one
      // went on refusing entry to a girl the calendar was showing an open rung to, and the bench
      // crashed on the disagreement mid-sweep - the identical failure this comment block already
      // describes from task #17. Both arms now read the one piece of state.
      // The MESSAGE is unchanged and still names the band, because for a girl who has not crossed yet
      // the band is exactly what she needs: that is how the latch gets set.
      if (!onRampOpen(world, tier.track)) {
        // ⚠ TWO ON-RAMPS, TWO CURRENCIES, AND SINCE P1 THEY DIFFER (docs/specs/
        // junior-access-2026-08.md). J30's door is still domestic POINTS and still says so – for a
        // girl who has not crossed yet the band is exactly what she needs, because that is how the
        // latch gets set. W15's door is now the sport's own junior RESERVED PLACE, read as an ITF
        // junior RANKING, so the sentence has to name a position instead of a point total: a number
        // she could not find on her own table is not an explanation. Both halves read the SAME
        // functions the calendar's verdict reads (`onRampOpen`, `juniorReservedRank`), which is the
        // whole of what keeps R10-5 true.
        if (tier.track === 'wta') {
          const cut = juniorReservedRank(tableSize(world, onRamp))
          const ranked = kidPoints(world, onRamp) > 0
          return {
            level: 'blocked',
            reason: 'locked',
            detail: ranked
              ? `${tier.label} holds junior places for the top ${cut} – she is #${rankIn(world, onRamp)}`
              : `${tier.label} holds junior places for the top ${cut} – she has no ${LADDER_LABEL[onRamp].toLowerCase()} ranking yet`,
            rankToEnter: cut,
          }
        }
        return {
          level: 'blocked',
          reason: 'locked',
          detail: `${tier.label} takes her on her ${LADDER_LABEL[onRamp].toLowerCase()} standing – ${minPoints} ${LADDER_POINTS_LABEL[onRamp]} needed`,
          pointsToEnter: minPoints,
        }
      }
      return availability ? availabilityStatus(world, event) : { level: 'ok' }
    }
    // ⚠ UNRANKED IS NOT RANK ONE. With nobody holding a point in this table in week 1 the whole field
    // ties at zero, and competition ranking gives every member of a tie the SAME rank - so a fresh
    // fourteen-year-old reads as #1 and the top rungs would open to her on day one. You cannot be on
    // an acceptance list BY RANKING if you have no ranking, so the gate demands a counting result IN
    // THIS TABLE before it will read a position at all. (The same `hasResults` guard the econ bench
    // already puts on its rank arm, for the same reason.) It matters twice as much on the
    // professional table, which opens EMPTY for the whole world - see topBandForPercentile.
    const ranked = kidPoints(world, tier.track) > 0
    const rank = rankIn(world, tier.track)
    // ⚠⚠ THE RESERVED PLACE IS CHECKED BEFORE THE CUT REFUSES, AND THE ORDER IS A BUG THIS CAUGHT
    // (16.08). Once the Accelerator became an extra door rather than a ceiling, a junior it holds a
    // place for is admitted by `tierFloorOpen` WITHOUT clearing the list – and this branch, sitting
    // above the programme's own, would have refused her anyway. That is the R10-5 disagreement
    // arriving from the far side: the calendar open, the turnstile shut, on the one girl the reserved
    // place exists for. `tests/rankingGate.test.ts`'s sweep could not see it, because its implication
    // runs one way (a rung the calendar SHUTS must never be enterable).
    const reserved = juniorReservedPlace(world, event.week, event.tier)
    // ⭐⭐ AND THE HOME WILD CARD, CHECKED IN THE SAME BREATH AND FOR THE SAME REASON (round 21 #2b,
    // 17.08). It is the third door `tierFloorOpen` now offers, so it has to be offered here too or
    // R10-5 re-opens from the far side – the calendar showing an enterable card and the turnstile
    // refusing it, on the one event the wild card exists for. `homeWildCardPlace` is the whole rule
    // and `wildCardWindow` inside it is the same function the AI draw's eight held places are
    // filled by; see season/tournament.ts.
    // ⚠ BOTH DOORS ARE OFF FOR A RUNG-LEVEL ASK (`id: null`), which is the conservative direction:
    // see `VerdictContext`. They can only ever admit, so withholding them cannot invent a refusal
    // that a real event would not make - it can only decline to promise one it might.
    const wildCard = event.id !== null && homeWildCardPlace(world, event.tier, event.id)
    // ⭐ THE ALTERNATES LIST (18.08) – the rung's middle, and the one door that can open BETWEEN weeks
    // without her rank moving. Four places below the cut she stands in a queue; she takes a chair when
    // enough of the field withdrew. `tierFloorOpen` asks the same function, so the calendar and this
    // turnstile cannot disagree - the mistake the wild card made earlier the same day.
    const alternate = event.id !== null && alternateListPlace(world, event.tier, event.id)
    // ⭐⭐⭐ v85 T6 – **AND THE FREEZE, THE FOURTH DOOR, CHECKED IN THE SAME BREATH AS THE OTHER THREE
    // AND FOR THE IDENTICAL REASON.** A protected ranking is an ENTRY STANDING: it does not change
    // what she is worth, it changes which list will take her. So it belongs exactly where the three
    // doors above already are – in the negative position of the one condition below – and nowhere
    // else. ⚠ THE ONE GATE (R10-5): `enterEvent`'s own comment («shared with the snapshot and the
    // advance stop – so no surface can decide differently about the same event») is why this is not a
    // second turnstile in `entries.ts`, which is where the consumption lives and where a reader would
    // first look for the rule. The rule is here; only the SPENDING is there.
    //
    // ⚠ `protectedRankPlace` (`world/ladder.ts`) IS THE WHOLE PREDICATE, and it lives there rather
    // than here so that `tierFloorOpen` can ask the SAME function – see its own note for the liveness
    // clauses (entries left, `validUntilWeek` against the EVENT's week on R10-17's rule), for why the
    // W track is the only place a frozen rank can act, and for the R10-5 argument that put it there.
    const freeze = protectedRankPlace(world, event.tier, event.week)
    // ⚠⚠ **DECISIVE, AND THAT WORD IS THE DESIGN DECISION THIS TASK OWES AN ARGUMENT FOR.** An entry
    // spends one of her twelve only when the protection was the thing that got her in: her live
    // standing refused her AND no other door was open AND the frozen rank cleared the cut. Two
    // reasons, and the second is the deciding one.
    //   (a) IT IS WHAT MAKES THE WAVE'S OWN SENTENCE TRUE. §2 T6: «the protected rank ENTERS the big
    //       draws either way – that is what makes the trap real», while «small-first books the lower
    //       tiers and rebuilds the live ranking the honest way». Under a consume-on-every-entry rule
    //       the careful ramp would burn twelve entries on rungs it never needed a freeze for, and the
    //       trap would run BACKWARDS – the cautious answer punished and the reckless one subsidised.
    //   (b) THE GAME HAS NO ELECTION UI AND MAY NOT GROW ONE HERE. The real tour makes the special
    //       ranking a thing a player ELECTS to use per tournament; we have no surface for that and
    //       adding one is a decision no brief authorises. «Decisive» is the same rule with the
    //       election DERIVED – she uses it exactly when she needs it, which is what a player who was
    //       asked would answer every time, and it can never cost her an entry she did not need.
    // ⚠ THE COST OF THAT IS NAMED: a career that could have entered on her live rank cannot CHOOSE to
    // burn a protected entry instead, which is a choice nobody can make today and nobody loses by.
    const decisive = freeze && (!ranked || rank > accepts) && !reserved && !wildCard && !alternate
    if ((!ranked || rank > accepts) && !reserved && !wildCard && !alternate && !freeze) {
      const cut = ranked
        ? `${tier.label} takes the top ${accepts} – she is #${rank}`
        : `${tier.label} takes the top ${accepts} – she has no ${LADDER_LABEL[tier.track].toLowerCase()} ranking yet`
      // ⚠ AND A JUNIOR IS TOLD ABOUT BOTH DOORS, because she has both. An adult has only the list, so
      // naming a programme she is not eligible for would be noise; a seventeen-year-old who misses
      // the cut is refused by the list AND by the junior programme, and a refusal that names one of
      // the two invites her to solve the wrong one.
      const junior = isJuniorAge(kidAgeAt(world, event.week))
      const yearEnd = junior ? yearEndJuniorRank(world) : null
      return {
        level: 'blocked',
        reason: 'locked',
        detail: junior
          ? `${cut}. ${acceleratorRefusalDetail(event.tier, yearEnd, acceleratorUsage(world, event.week, event.tier, yearEnd))}`
          : cut,
        rankToEnter: accepts,
        missedCut: true,
      }
    }
    // ⚠⚠ AND THE JUNIOR ACCELERATOR, ASKED OF THE EVENT'S WEEK (P1). It sits BELOW the acceptance cut
    // and ABOVE availability for the same reason the two entry caps sit where they do: it is an
    // eligibility rule out of the tour's own book, and "the junior programme has no place for her
    // here" is the fact that should reshape a season rather than a week. The EVENT's week, never
    // today's, on `entryCapUsage`'s own R10-17 rule – a rule about a future event has to be asked
    // about that event's future, or a December horizon reports next season's fixture against this
    // season's allowance.
    //
    // ⚠ AND IT IS THE SAME FUNCTION THE CALENDAR'S VERDICT READS (`juniorAccessOpen`, called from
    // `tierFloorOpen`), which is the whole of what stops R10-5 from re-opening: the calendar saying
    // shut while the turnstile lets her through is the disagreement `tests/rankingGate.test.ts`
    // exists for, and one function cannot disagree with itself.
    if (!juniorAccessOpen(world, event.week, event.tier)) {
      const yearEnd = yearEndJuniorRank(world)
      return {
        level: 'blocked',
        reason: 'locked',
        detail: acceleratorRefusalDetail(event.tier, yearEnd, acceleratorUsage(world, event.week, event.tier, yearEnd)),
      }
    }
    // ⭐ v85 T6 – AND THE FREEZE'S FLAG RIDES OUT ON THE **ONE** RETURN IT CAN BE TRUE ON, which is
    // this one: every branch above is a REFUSAL, and a refused card commits nothing and spends
    // nothing. Spread rather than a second return so the availability tail (a layoff, an exam week,
    // her condition) still answers exactly what it always answered – the flag is a fact about the
    // LADDER half, and it is true of this entry whether or not her body is.
    // ⚠ `undefined` RATHER THAN `false` WHEN IT IS NOT DECISIVE – the field's own convention on
    // `EntryStatus`, and it keeps every verdict this file has ever returned byte-identical for every
    // career with no freeze standing.
    // ⭐⭐⭐ v85 T6 – AND THE RAMP SHE SAID SHE WOULD TAKE, READ AS A **PREFERENCE**. The plan lives on
    // `world.comeback` (ruling A) and the seam asks it exactly one question: is this the entry that
    // parts from it. ⚠ IT IS THE SAME `decisive` READING AND NOT A SECOND RULE – «small events first»
    // means «play where your live standing already gets you in», so the entries it excludes are
    // precisely the ones the freeze had to open, which is the number half 1 already computed. No tier
    // boundary is invented, and there is none to re-tune.
    // ⚠⚠ IT CHANGES NO `level` AND NO `reason`. `enterEvent` refuses on `blocked` and nothing else, so
    // an off-plan entry commits exactly as any other does and spends one of her twelve – which is what
    // «the player can still override week to week» means mechanically.
    // ⭐⭐⭐ AND «FIRST» HAS AN END (his ruling of 21.09, `ECONOMY.motherhood.smallFirstHoldWeeks`).
    // «Small events FIRST» always meant «сначала», never «только»: past the hold the same plan stops
    // calling a big draw off-plan, which is the hybrid §15.5 measured as the better career at two
    // years. ⚠ THE LABEL STOPS, NOTHING OPENS – this line has never refused an entry and still does
    // not; `enterEvent` reads `level`, and `level` is untouched here.
    // ⚠ `?? world.week` KEEPS EVERY PRE-RETURN VERDICT BYTE-IDENTICAL: with no return week recorded
    // the comparison is `world.week < world.week + hold`, which is the `true` this line used to be.
    const withinHold =
      world.week < (world.comeback?.returnedWeek ?? world.week) + ECONOMY.motherhood.smallFirstHoldWeeks
    const offPlan = decisive && world.comeback?.returnPlan === 'small-first' && withinHold
    return {
      ...(availability ? availabilityStatus(world, event) : { level: 'ok' as const }),
      ...(decisive ? { onProtectedRank: true } : {}),
      ...(offPlan ? { offReturnPlan: true } : {}),
    }
  }
  // ⭐⭐ THE PLAY DOWN RULES ON THE DOMESTIC LADDER, ASKED FIRST (round 28 #12 Part 0, docs/specs/
  // the-calendar-she-can-reach-2026-08.md). Same position and same reason as the W arm's copy
  // twenty lines up: it is a LADDER fact about her standing, and it has to out-rank the points floor
  // below because that floor is denominated in a currency a world-tour player stops earning. The
  // owner's save at 26, WTA #110, read «Not enough national pts for Regional Championship yet (need
  // 65)» - said to the world number one hundred and ten. The rule has not changed; the sentence it
  // is refused with has, and `playDownRefusalDetail` writes it in one place for both surfaces.
  if (playDownBars(world, event.tier)) {
    return {
      level: 'blocked',
      reason: 'locked',
      detail: playDownRefusalDetail(event.tier, rankIn(world, 'wta')),
    }
  }
  const minPoints = tier.enterPointBand[0]
  const points = kidPoints(world, 'domestic')
  // ⚠ THESE TWO SENTENCES NAME THEIR CURRENCY (31.07, fix/ladder-separation), and they are shown to
  // the player: `enterEvent` throws `gate.detail` and the store puts the message on screen. They said
  // "ranking points" and "(604 pts)" while the game holds TWO point tables that never convert into
  // one another - so a girl with 604 national points and 4 international ones was told she did not
  // have enough "ranking points", which is a sentence she could check against the wrong number on
  // two different screens. `LADDER_POINTS_LABEL` is the one place those units are spelled.
  if (points < minPoints) {
    return {
      level: 'blocked',
      reason: 'locked',
      detail: `Not enough ${LADDER_POINTS_LABEL.domestic} for ${tier.label} yet (need ${minPoints})`,
      pointsToEnter: minPoints,
    }
  }
  // ⚠ THE DOMESTIC ARM'S TWO CEILINGS USED TO REFUSE HERE, AND THEY WERE TWO BRANCHES: the band's
  // own (`outgrewTier` – "her points passed this rung") and the ladder's (`tierOutgrown` – "the rung
  // three above opened, so she has walked past it"). Both are folded into `entryStatus`'
  // `hasOutgrown` now, and neither refuses. Keeping them as two branches here was the standing risk
  // world.ts's own note names: they must have the same consequence, and two branches is two places
  // to change. What `tests/rankingGate.test.ts` caught when this arm was one branch short ("local:
  // the calendar says shut, the turnstile lets her through") cannot recur in either direction – the
  // calendar's verdict is `tierFloorOpen` and so is this one.
  return availability ? availabilityStatus(world, event) : { level: 'ok' }
}

// --- THE ARRIVAL GATE (R12-15 / R12-3) ----------------------------------------------------------
//
// `entryStatus` above answers "may she ENTER this event?". Nothing answered the OTHER question the
// player asks every single week – "what will actually happen when this entered week arrives?" – so
// three surfaces answered it separately and one of them lied:
//
//   * `tickWeek` step 2 asked `world.injury !== null` and `medicalClearance(condition)` INLINE. Two
//     hand-rolled reads of rules that already exist as named functions (`layoffCovering` – the
//     R10-17 window – and `medicalBlock`), which is precisely the shape R10-5 was written to end.
//   * `composables/weekAhead.ts` asked NOTHING. It found the entered event for `week + 1` and
//     printed "🏆 Play {TIER} ▶", with a comment admitting the injury layoff was "deliberately NOT
//     a branch here".
//   * nothing at all reported that the committed entry was to a tier she has since OUTGROWN.
//
// THE OWNER'S DEAD CLICK (R12-15, the round's worst item), reproduced exactly on seed
// "r12-repro-12" at week 4: an injury onsets in week W; her entry for week W+1 is already PAST its
// deadline, so `rollInjury`'s F45-2 sweep deliberately leaves it alone (the fee is committed – "no
// refunds"); the sticky bar reads the entry and promises "🏆 Play Local ▶"; the click ticks the
// week, step 2 takes the walkover branch, and the week resolves with a single news line, no
// tournament, no refund, no dialog and no toast – `advanceWeeks` collected no stop reason at all
// (the injury was not FRESH that week, and a walkover was not a reason). No refund, no tournament,
// no error: the button did nothing a player could see.
//
// THE DIVERGENCE FROM THE PRACTICE PATH the owner noticed is right here. A booked friendly inside
// the layoff is cancelled AT ONSET by `rollInjury` and refunded in full, so the money visibly comes
// back and the injury dialog lists it. A post-deadline tournament entry is deliberately NOT
// cancelled – the fee is committed – so it rode silently into a walkover a week later with nothing
// surfacing it. The fee rule is correct and stays; what was missing is that the walkover must be
// ANNOUNCED (a stop reason, see `advanceWeeks`) and must not be PROMISED as a tournament (this
// verdict, carried to the button on the snapshot).
//
// So: ONE rule, three readers. `tickWeek` consumes it to resolve the week, `toSnapshot` previews it
// so the button can tell the truth, and the tests pin both halves. Pure state, ZERO RNG draws on
// any stream – the frozen MAIN capture (41550 / e6b0c709) cannot move, and by construction the
// verdicts are the same two comparisons step 2 already made, so nothing about a resolved week
// changed either.
export type ArrivalVerdict = 'play' | 'injured' | 'medical'
export interface ArrivalStatus {
  verdict: ArrivalVerdict
  /** player-facing reason; present exactly when `verdict !== 'play'` */
  detail?: string
  /** Her points have passed the tier's ceiling. NOT a block and never will be: once a list has
   *  closed with her on it the entry is COMMITTED and the event plays (R10-3 / R10-5 – treating a
   *  committed entry as illegal is what produced the round-10 dead end). It rides on the verdict so
   *  every surface can SAY so, which is the half R12-3 was missing. */
  outgrown: boolean
}

/** What the play week will do with `event` – asked with the SAME predicates every other surface
 *  reads: `layoffCovering` for the body (against the EVENT's week, so the R10-17 window governs
 *  here too) and `medicalBlock` for the doctor. Precedence mirrors `availabilityStatus` exactly –
 *  injured > medical – so the entry gate and the arrival gate can never disagree about which beat
 *  fires. */
export function arrivalStatus(world: WorldState, event: SeasonEvent): ArrivalStatus {
  // ⚠ BOTH CEILINGS, THE SAME ONE `entryStatus` READS (06.08). This used to be `outgrewTier` alone,
  // which was the domestic band only – so a committed W50 whose rung the SLIDING window had closed
  // arrived announcing nothing, while a Local whose band she had passed said "(outgrown)". Two
  // ceilings, one consequence: `hasOutgrown` is where that is now true by construction rather than
  // by two call sites agreeing. It matters more since the floor stopped refusing, because she now
  // routinely ENTERS the rungs she has passed and the arrival is where the game says so.
  const outgrown = hasOutgrown(world, event.tier)
  const layoff = layoffCovering(world, event.week)
  if (layoff !== null) return { verdict: 'injured', detail: injuredDetail(layoff.weeksRemaining), outgrown }
  const medical = medicalBlock(world.condition)
  if (medical) return { verdict: 'medical', detail: medical.detail, outgrown }
  return { verdict: 'play', outgrown }
}
