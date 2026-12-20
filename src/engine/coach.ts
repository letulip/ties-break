// THE COACH MARKET (docs/specs/coach-tiers.md) - a ladder of tiers, a roster of people on it, and
// a price that depends on which world you are hiring in.
//
// WHAT IT REPLACES. `coachSetup: 'parent' | 'hired'` and two expense bands: parent $120-400/wk,
// hired $250-700/wk. The bench's verdict on that model was unambiguous - 25k middle + hired went
// bankrupt in 120 careers out of 120, at week 61 - and the spec's reading of the owner's price
// research says why: today's single `hired` band is a smear across three real tiers, and its
// midpoint (~$475/wk) is an ELITE coach. The middle family was never choosing a coach; it was being
// handed the most expensive one in the game.
//
// THE WEEKLY BILL IS FOUR NUMBERS MULTIPLIED, and each one is a decision the family owns:
//
//   RATE      what THIS coach charges an hour, drawn once from his tier's band and kept for the
//             career. Tier bands follow the owner's per-hour research, by her AGE band - three rows
//             and not four, because his own caveat is that 17-22 and 22-28 barely differ and 29+
//             holds level once the work becomes maintenance.
//   HOURS     how much of him she gets, off the SAME plan slider that drives development. This is
//             the half the old model was missing: `plan.train` scaled the development rate and
//             (barely) the bill, but hours are what a coach actually charges for. 4 / 5 / 6 sessions
//             across light / balanced / grind.
//   CORRIDOR  which market she trains in. NOT a discount for being poor - the same rung costs
//             different money in a working-class club, an ordinary academy and a premium one,
//             because the court, the city and the queue for that coach's time are different. The
//             owner's correction, and the reason the wealthy family pays MORE for the same rung.
//   JITTER    the week itself: a session moved, a court at a worse hour, an extra half hour before
//             a tournament. This is the ONE main-stream draw the bill spends.
//
// ...and FIT is the fifth number, on the development side rather than the price side: whether this
// coach can teach the game she plays. Screen T's great / good / off pills, sourced from her
// `playStyle` against HIS - a coach coaches the game he played.
//
// RNG DISCIPLINE. The weekly bill spends EXACTLY ONE main-stream draw - the jitter `pickInt`, in
// the same position the old expense `pickInt` held - and rate, hours and corridor are all post-draw
// multiplies off pure look-ups or private sub-streams. The roster is built on `seed:coaches`, its
// own stream. The frozen MAIN capture (41550 draws / e6b0c709) cannot move.

import { ECONOMY } from './economy'
import { pickInt, rngFromSeed } from './rng'
// ⚠ FROM season/names.ts, NOT season/cohort.ts (TB-07). Importing SURNAMES from cohort put this file
// inside a runtime cycle – cohort imports `relativeAgeHeadStart` from development, and development
// imports `coachFactor` / `coachFitFor` / `tierOf` back from here – over a list of surnames that
// depends on none of it. Same array, same draw; cohort re-exports it for older call sites.
import { SURNAMES } from './season/names'
// ⚠ ONE-WAY EDGE, AND IT MUST STAY ONE. `engine/chemistry.ts` is a LEAF – it imports `ECONOMY`, the
// two rng helpers and two TYPES, and nothing from this file – so this arrow closes no cycle. The
// roster needs the manner list to draw from and `coachFactor` needs nothing from over there at all.
import { COACH_MANNERS, type CoachManner } from './chemistry'
import type { CoachEdgePlacement, CoachTier, FamilyBackground, PlayStyle, WeekPlan } from '../shared/protocol'

/** The ladder, cheapest first. Exported as an array so the UI, the bench and the tests iterate the
 *  rungs in ONE agreed order instead of each re-listing them. */
export const COACH_TIERS: readonly CoachTier[] = ['self', 'budget', 'middle', 'high', 'elite']

/** The four rungs you can actually hire someone at. `self` is the parent, and has no roster. */
export const HIREABLE_TIERS: readonly CoachTier[] = ['budget', 'middle', 'high', 'elite']

/** Screen T's three pills. `great` = he coaches this game for a living, `good` = he can work with
 *  it, `off` = she would be learning someone else's game. */
export type StyleFit = 'great' | 'good' | 'off'

/** Player-facing rung names. Short dash only - never an em dash. */
export const COACH_TIER_LABEL: Record<CoachTier, string> = {
  self: 'Self-coached',
  budget: 'Budget',
  middle: 'Middle',
  high: 'High',
  elite: 'Elite',
}

/** One person on the market. Pure derivation of the world seed - never persisted, so a roster can
 *  never desync from the career that hired off it. */
export interface Coach {
  /** stable id, and also the art stem: 'budget-1', 'elit-3'. Readable in a save. */
  id: string
  tier: CoachTier
  /** the game HE plays, which is what makes him great / good / off for hers.
   *  ⚠ STILL THE ROSTER CONSTANT'S, and not drawn - C1a asked for a per-career draw and the bench
   *  sent it back. `buildCoachRoster`'s header carries the three numbers and the hand-back. */
  style: PlayStyle
  name: string
  /** his own hourly rate in cents, MIDDLE-corridor anchored (see coachWeeklyCents) */
  rateCents: number
  /** ⭐⭐ HOW HE WORKS, drawn per career (the chemistry wave, C1). NOT `style`: that is the game he
   *  PLAYED and it feeds the match-day edge; this is how he WORKS and it feeds development, through
   *  the (temperament x manner) affinity in engine/chemistry.ts. Two facts, two jobs, no overlap. */
  manner: CoachManner
}

// Adult first names for the roster. The junior pool in season/cohort.ts is girls' names by
// construction (it names a field of teenage players), so coaches need their own; SURNAMES is the
// shared pool and they draw from it like everyone else. Split by gender because the portraits are
// of specific people - a name that fights the face is a bug you can see.
const COACH_FIRST_M = [
  'Andres', 'Bruno', 'Cesar', 'Damir', 'Emil', 'Ferran', 'Goran', 'Hugo',
  'Ivan', 'Janko', 'Karel', 'Lucas', 'Marek', 'Niko', 'Otto', 'Pavel',
  'Rafa', 'Stefan', 'Tomas', 'Viktor',
]
const COACH_FIRST_F = [
  'Adela', 'Barbara', 'Carla', 'Daniela', 'Eva', 'Fiona', 'Gabi', 'Helena',
  'Irina', 'Judit', 'Katrin', 'Lidia', 'Magda', 'Nadia', 'Paula', 'Renata',
  'Sabine', 'Tania', 'Ulrike', 'Vesna',
]

/** Which age-rate row `ageYears` falls in: 0 = the 12-16 development years, 1 = 17-22, 2 = 23+.
 *
 *  Three rows, not four, and that is the owner's own caveat: 17-22 and 22-28 barely differ, and
 *  29+ holds level because past the peak the work becomes maintenance rather than construction. */
export function coachAgeBand(ageYears: number): 0 | 1 | 2 {
  const [devEnd, proEnd] = ECONOMY.coach.ageBandUpper
  if (ageYears <= devEnd) return 0
  if (ageYears <= proEnd) return 1
  return 2
}

/** The [lo, hi] hourly rate band for one rung at one age, in cents, MIDDLE-corridor anchored. */
export function coachRateBandCents(tier: CoachTier, ageYears: number): readonly [number, number] {
  return ECONOMY.coach.hourlyRateCents[tier][coachAgeBand(ageYears)]
}

/** Billed court hours this week, from the training split. An hour is a session (the owner's own
 *  conversion), and `ECONOMY.coach.sessionsByTrain` anchors the three plan presets at 4 / 5 / 6.
 *
 *  Clamped at both ends, so a plan outside the preset range (the RNG-invariance test pokes
 *  `train: 100`) bills the top of the ladder rather than running off it. Pure arithmetic - ZERO
 *  draws on any stream, so nothing here can move the frozen MAIN capture. */
export function coachHoursForPlan(plan: WeekPlan): number {
  const anchors = ECONOMY.coach.sessionsByTrain
  const train = plan.train
  if (train <= anchors[0][0]) return anchors[0][1]
  for (let i = 1; i < anchors.length; i++) {
    const [x0, y0] = anchors[i - 1]
    const [x1, y1] = anchors[i]
    if (train <= x1) return y0 + ((y1 - y0) * (train - x0)) / (x1 - x0)
  }
  return anchors[anchors.length - 1][1]
}

/** WHAT THE COURT COSTS AN HOUR AT ONE RUNG - the middle of the `self` band, times the venue that
 *  rung trains at (`ECONOMY.coach.courtTierFactor`).
 *
 *  ⚠ THIS USED TO BE CALLED `selfRateCents` AND THE RENAME IS THE WHOLE POINT OF THE SPLIT
 *  (docs/specs/split-the-bill-2026-08.md). The band expresses "court time costs $10-30/h" and the
 *  self rung took the middle of it because a parent's hour is free and the court's is not - so the
 *  number was ALWAYS the facility price wearing a coaching name, and the owner could not read his own
 *  bill because of it. It is now named for what it is and it is charged to every rung, not just the
 *  parent's: `self` pays this and nothing else, and a hired rung's price is inclusive of it.
 *
 *  ⚠ AND IT USED TO TAKE NO RUNG ARGUMENT AT ALL, which is what the 08.08 pass fixed
 *  (docs/specs/court-follows-the-coach-2026-08.md): an Elite coach worked on the same court as a
 *  self-coaching parent, because her age and the corridor were the court's only inputs. `tier` is
 *  REQUIRED rather than defaulted on purpose - a default would let a forgotten argument silently hand
 *  the coach line the court's money, and the type checker finding every call site is the cheap way to
 *  be sure none of them did.
 *
 *  Self has no roster and nobody to be dearer than, so unlike a hired coach it does not draw a rate
 *  of its own. Rounded to whole cents so the ledger stays integer. */
export function facilityRateCents(ageYears: number, tier: CoachTier): number {
  const [lo, hi] = coachRateBandCents('self', ageYears)
  return Math.round(((lo + hi) / 2) * ECONOMY.coach.courtTierFactor[tier])
}

// =================================================================================================
// ⭐⭐⭐ WHERE THE CORRIDOR STOPS – round 41 P1, and it is the owner's own narrowing
// =================================================================================================
//
// «Коридор ±25–30% остаётся только на сервисах (физио, перелёты, тренер) и то только на НИЖНИХ
//  ТИРАХ, мне кажется что в про карьере с большими чеками цены для всех должны быть равны. По
//  крайней мере элит тренеры и массажисты мне кажется вполне могут стоить одинаково для всех.»
//  (12.09, immediately after approving P1's gear half.)
//
// ⚠ THE CUT IS AT THE RUNG AND NOT AT THE FAMILY, which is why it can be stated in one predicate.
// `self`, `budget` and `middle` are the bottom of the market – a school hall, a club court, a
// municipal physio – and the corridor there is the honest fiction the 25.07 ruling bought it for: the
// same hour really does cost differently in a working-class club and a premium academy. `high` and
// `elite` are the other thing. A tour-level coach has ONE rate, his clinic has ONE price list, and a
// family standing in front of him is by definition in the «про карьера с большими чеками» he named –
// so the corridor there was never a market, it was a surcharge for having answered a questionnaire
// nine years earlier.
//
// ⚠ IT CUTS BOTH WAYS AND THAT IS THE RULING, NOT A SIDE EFFECT. A wealthy family's elite week loses
// its 1.20-1.30 (it gets ~21% cheaper) and a WORKING family's elite week loses its 0.70-0.80 (it gets
// ~33% dearer). «Цены для всех должны быть равны» has no version where only one side moves, and the
// measured size of both is in docs/specs/one-market-2026-09.md §4.
//
// ⚠ HIGH, NOT ELITE-ONLY. His sentence names elite («по крайней мере элит…»), and «по крайней мере»
// is a floor rather than a bound – the reason given is the big cheques, and `high` is where they
// start. The narrower reading is a ONE-LINE retune (drop `'high'` from the list below), it is written
// up with his quote in the spec's §4, and it is his to take.
//
// ⚠ THE MASSEUR IS NOT HERE BECAUSE HE WAS NEVER IN. `ECONOMY.masseur` is a flat contract per rung –
// «STILL A FLAT CONTRACT PER RUNG: no corridor, no jitter, no draw» – and `world/masseur.ts` bills
// `rung.sessions × perSessionCents` with no background anywhere on the path. His «массажисты… вполне
// могут стоить одинаково для всех» is a description of the shipped game, and the honest answer to it
// was to say so rather than to invent a change.

/** Does the wealth corridor still price this rung? See the block above for the ruling.
 *
 *  ⚠ WRITTEN AS THE POSITIVE LIST rather than `tier !== 'high' && tier !== 'elite'`, so a rung added
 *  to `CoachTier` above the elite one is uniform by default: the direction this ladder grows in is
 *  the direction the corridor is leaving. */
export function corridorAppliesAt(tier: CoachTier): boolean {
  return tier === 'self' || tier === 'budget' || tier === 'middle'
}

/** The [lo, hi] this rung is priced in for this family – the ONE place the cut above is applied, so
 *  the quote, the week's roll and every band helper cannot disagree about where the corridor ends. */
export function corridorBandFor(background: FamilyBackground, tier: CoachTier): readonly [number, number] {
  return corridorAppliesAt(tier) ? ECONOMY.wealthCorridor[background] : ECONOMY.uniformCorridor
}

// =================================================================================================
// ⭐⭐⭐ ROUND 42 #19 – THE RETAINER FOLLOWS HER RANK (docs/specs/elite-retainer-2026-09.md)
// =================================================================================================
//
// The constants, the owner's quote and the whole argument live on `ECONOMY.coach.retainerBandByRank`;
// these two functions are the arithmetic and nothing else. Both are PURE - no world, no draw, no
// date - which is what lets the market card, the budget meter and the till read one number.

/** The retainer multiplier for a player standing at `wtaRank` in the professional table, or 1.0 when
 *  she holds nothing in it.
 *
 *  ⚠ `null` IS THE COMMON CASE AND IT MUST RETURN THE IDENTITY. `kidLadderRank(world, 'wta')` is
 *  null for every junior career and for every professional career that has not yet earned a counting
 *  W result - which is most of the game - so this function's ordinary answer is 1, and 1 is what
 *  makes the mid game byte-identical rather than approximately unchanged. */
export function coachRetainerBand(wtaRank: number | null): number {
  if (wtaRank === null) return 1
  for (const row of ECONOMY.coach.retainerBandByRank) {
    if (wtaRank <= row.atOrBetter) return row.factor
  }
  return 1
}

/** His hourly rate once the band has re-priced HIS LABOUR, with the court's share of that rate left
 *  exactly where it was.
 *
 *  ⚠ THIS IS THE ONE PLACE THE BAND IS APPLIED, and it is applied to a RATE rather than to a bill so
 *  that every existing price path keeps its shape: `coachWeeklyCents`, `weeklyBillSplit` and
 *  `coachBillRangeCents` are untouched by this round and simply receive a different rate. The
 *  alternative - a factor threaded through three signatures - would have put the multiply in three
 *  places and given the split's `coach + facility === total` identity three chances to drift.
 *
 *  ⚠ AT `band === 1` IT IS THE IDENTITY ON THE INTEGERS: `court + Math.round(rate - court)` is
 *  `rate` for any integer rate, so a career outside the tail bills the same cents it always did.
 *  `Math.max(0, …)` is a floor and not a fix - every hired rung's band low is above its own court
 *  (tests/split-the-bill.test.ts holds the whole table to it) - but a rate below its court would
 *  otherwise turn a raise into a discount, which is worse than a clamp.
 *
 *  ⚠ THE PRACTICE-MATCH FEE IS DELIBERATELY NOT BANDED. `practiceCoachRateCents` quotes an extra
 *  hour of the same man for one friendly; the research prices a RETAINER, «a fixed retainer paid
 *  weekly/monthly regardless of results», and banding a one-off hour would be extending his figures
 *  past what they say. */
export function bandedRateCents(rateCents: number, ageYears: number, tier: CoachTier, band: number): number {
  const court = facilityRateCents(ageYears, tier)
  return court + Math.round(Math.max(0, rateCents - court) * band)
}

// =================================================================================================
// ⭐⭐⭐ ROUND 42 #51 / ROUND 44 – THE FEE IS FIXED AT HIRE AND HE ASKS
//     (docs/specs/the-coachs-raise-2026-09.md)
// =================================================================================================
//
// THE OWNER, 17.09, on finding his coach's weekly figure had fallen 2.2k -> 1.8k across a season
// that went well: «мне кажется это не корректно», and on the fix: «"зафиксировать при найме и пусть
// просит, как массажист" – верно».
//
// ⚠⚠ THE PARTITION IS THE WHOLE FIX, AND IT IS THE ONE THE GAME ALREADY PRINTS IN TWO LINES.
// `bandedRateCents` one screen up is `court + labour`: the COURT is the venue's rent, a fact about
// the market that the family pays a club for, and the LABOUR is the man's own retainer, which is
// what two parties shake hands on. So the labour half is agreed once and stops floating; the court
// half goes on floating, because no coach's contract has ever fixed what a tennis club charges, and
// `weeklyBillSplit` already shows the family which is which («нам нужно отдельной строчкой списывать
// тренера, а отдельной рент залов и прочего», 08.08).
//
// ⭐ AND THE COURT CAN ONLY EVER RISE, which is what makes the partition a complete answer to his
// complaint rather than a partial one. `facilityRateCents` is the middle of the `self` band at her
// age band times a fixed per-rung factor, and `ECONOMY.coach.hourlyRateCents` ascends down every
// column – so once the labour is pinned, the rate this family pays is MONOTONE NON-DECREASING for
// the life of the arrangement. A fee that falls is not merely discouraged; it is unreachable.
// `tests/round44-coach-raise.test.ts` §A sweeps the whole table to say so.

/** THE CONTRACT WITH THE MAN ON THE PAYROLL (v82). Persisted; `WorldState.coachDeal`.
 *
 *  ⚠ THE OBJECT IS TWO THINGS AND THE FIELD NAMES SAY WHICH IS WHICH. `coachId` / `labourCents` /
 *  `agreedWeek` are the CONTRACT – written once when hands are shaken and never touched until they
 *  are shaken again. `mark*` and `residualSince` are the MARKS the next ask is judged against –
 *  re-taken at the same moment, and `residualSince` accrued weekly in between. Keeping them in one
 *  key rather than two is not tidiness: they are re-stamped together or the score would be measured
 *  against a year the fee was not agreed in. */
export interface CoachDeal {
  /** WHOSE deal it is. ⚠ A deal cannot outlive its man: every reader checks this against
   *  `world.coachId` and falls back to the market's own derivation when they disagree, so a save
   *  hand-built in a test, or a coach released and replaced inside one week, can never bill the
   *  previous man's fee. */
  coachId: string
  /** HIS AGREED HOURLY LABOUR, in cents, above the court (`coachLabourCents`). The one number this
   *  whole item exists to store, and the one that stops floating. */
  labourCents: number
  /** the week the figure was agreed – a hire, or an ask that was taken */
  agreedWeek: number
  /** her place in the professional table that week, or `null` when she held none. ⚠ `null` is the
   *  ordinary case and it is not a zero: an unranked girl who ranks at all has moved further than
   *  any climb inside the table, and the score reads it that way. */
  markWtaRank: number | null
  /** the SUM of her skills that week – the floor the realised-development component measures from */
  markSkills: number
  /** the SUM of her potential that week. ⚠ STORED RATHER THAN RE-READ FROM `world.potential`, which
   *  would agree today and stop agreeing the week a psychologist's `composureBonus` lifts a ceiling.
   *  A figure that is right by coincidence is the kind that survives review. */
  markPotential: number
  /** ⭐ HER RESULTS AGAINST THE ODDS RING, SUMMED SINCE `agreedWeek` (wave F1's own residual, banked
   *  rather than re-derived). ⚠ IT HAS TO BE BANKED: `formResidualsOf` reads the event feed, the feed
   *  prunes at 400 rows, and a year of a busy career does not survive that window – so a derived
   *  answer would quietly shrink on exactly the careers it matters most on. */
  residualSince: number
}

/** HIS LABOUR – the part of an hourly rate that is the man and not the hall, in cents.
 *
 *  ⚠ THE EXACT COMPLEMENT OF `bandedRateCents`, expressed by subtraction rather than by a second
 *  copy of the arithmetic, so `court + labour === rate` holds on the integers by construction and
 *  can never drift the way two spellings of one formula do. That identity is what lets the agreed
 *  figure be stored ALONE: the rate the till bills is this number plus whatever the court costs on
 *  the week it bills it. */
export function coachLabourCents(rateCents: number, ageYears: number, tier: CoachTier, band: number): number {
  return bandedRateCents(rateCents, ageYears, tier, band) - facilityRateCents(ageYears, tier)
}

/** WHAT THE ASK IS WORTH THIS YEAR, as a fraction – the owner's corridor with the progress score
 *  positioned inside it. A flat year is the FLOOR and never nothing, and never less: «he never asks
 *  for less» is the ruling, and the floor is where that is enforced in one place.
 *
 *  `score` is `[0, 1]` and is clamped here rather than trusted, because the score is a weighted mean
 *  of four components and a component added later that forgets to clamp itself would otherwise walk
 *  the fee outside a corridor the owner named. Pure; zero draws. */
export function coachAskFraction(score: number): number {
  const { askFloor, askCeiling } = ECONOMY.coach.raise
  const s = Math.max(0, Math.min(1, score))
  return askFloor + (askCeiling - askFloor) * s
}

/** The middle of the corridor this rung is priced in - the number a QUOTE uses.
 *
 *  The engine bills through one roll mapped into `[lo, hi]` (see coachCorridorFactor), so a real
 *  week lands either side of this. A price on a card has to be one number, and the honest one is
 *  the middle of the market she is buying in.
 *
 *  ⚠ `tier` IS REQUIRED AND NOT DEFAULTED, for `facilityRateCents`' own reason one screen up: a
 *  forgotten argument here would silently put an elite bill back inside a corridor the owner took it
 *  out of, and a price is exactly the kind of fact where that would never be noticed. */
export function coachCorridorMid(background: FamilyBackground, tier: CoachTier): number {
  const [lo, hi] = corridorBandFor(background, tier)
  return (lo + hi) / 2
}

/** The corridor factor for ONE week, off the private `seed:coachbg:<week>` sub-stream - the same
 *  roll, on the same stream, that priced coaching before the tier slice took it off. Mirrors
 *  travelBgFactor / medicalBgFactor: one uniform roll into the background's band, POST-draw, so the
 *  main-stream sequence can never depend on background.
 *
 *  ⚠ THE ROLL IS STILL SPENT AT A UNIFORM RUNG (round 41 P1). `ECONOMY.uniformCorridor` is `[1, 1]`,
 *  so `lo + roll * (hi - lo)` is exactly 1.0 and this sub-stream's position after the call is
 *  identical at every rung – the price moved, the stream did not, on any week of any career. */
export function coachCorridorFactor(
  seed: string,
  week: number,
  background: FamilyBackground,
  tier: CoachTier,
): number {
  const [lo, hi] = corridorBandFor(background, tier)
  return lo + rngFromSeed(`${seed}:coachbg:${week}`)() * (hi - lo)
}

/** THE QUOTE: what this rate costs a week in this market, at this plan. `corridor` defaults to the
 *  quoting midpoint; the engine passes the week's own roll when it charges.
 *
 *  One rounding, in one place, so the card, the budget meter and the ledger cannot disagree. */
export function coachWeeklyCents(
  rateCents: number,
  plan: WeekPlan,
  background: FamilyBackground,
  tier: CoachTier,
  corridor: number = coachCorridorMid(background, tier),
): number {
  return Math.round(rateCents * coachHoursForPlan(plan) * corridor)
}

// =================================================================================================
// ⚠ TWO LINES, ONE TOTAL - the split (docs/specs/split-the-bill-2026-08.md)
// =================================================================================================
//
// THE OWNER COULD NOT READ HIS OWN BILL, and both halves of his report are true:
//
//   «на неделях всё еще списывается какая-то рандомная сумма и как будто не за тренера, мне кажется
//    нам нужно отдельной строчкой списывать тренера, а отдельной рент залов и прочего»
//
// The "random" half is the week jitter, which is real, deliberate and stays (see weekJitterBps). The
// "as if not for the coach" half is the one that was actually wrong: coach-tiers.md §3 ruled that
// "simpler to keep the tier price inclusive [of court rental] and say so", and the consequence
// nobody stated is that a SELF-COACHED family's line labelled `coaching` is 100% court rental for a
// parent who works free, while every hired rung is coach plus court in one number that cannot be
// decomposed by anyone, including us.
//
// ⚠ THIS REVERSES §3, and it reverses it as a PARTITION rather than a re-price. The facility line is
// the court rental the `self` rung was already priced at; the coach line is what is left of his rate
// above it. So `coach + facility` is byte-identical to the number the ledger charged before, at
// every rung, in every corridor, on every week - which is the claim the bench and
// tests/split-the-bill.test.ts both hold, and the reason a legibility fix cannot smuggle a balance
// change. What changes is that the family can SEE the two, and that `self` books no coach line at
// all.
//
// ⚠ THE CORRIDOR IS ALREADY ON THE FACILITY LINE and needed nothing added: the corridor multiplies
// the whole bill, so splitting it splits the corridor with it. That is the owner's own second ask
// («с разным тиром для разного уровня семей») satisfied by arithmetic that was already there - a
// working-class club charges 0.7-0.8 of the court, a premium academy 1.2-1.3.
//
// ⚠ ONE DRAW PRODUCES BOTH LINES, and that is a design choice rather than a constraint we were stuck
// with. The frozen MAIN capture is a documented measurement and not a change-gate (CLAUDE.md
// invariant 2: "a wave that legitimately adds a MAIN draw updates the pin"), so a second jitter was
// available and was not taken. THE REASON IS THE FICTION: the jitter is a property of the WEEK - a
// session moved, an extra half hour, a court at a busy time - and not of the coach or of the court
// separately. Two independent wobbles would read as noise; one week's jitter carried by both lines
// reads as a week. So the week's single `pickInt` is passed IN as `jitter` and every quantity here
// is a post-draw multiply off pure look-ups. The capture cannot see the split.

/** The weekly training bill, decomposed. `coachCents + facilityCents === totalCents` exactly. */
export interface WeeklyBillSplit {
  /** what the family pays this week - the SAME number the unsplit bill charged */
  totalCents: number
  /** his labour: the rate above the court, 0 at the `self` rung */
  coachCents: number
  /** the court, the hall and the queue for it - corridor-priced, charged at every rung */
  facilityCents: number
}

/** THE SPLIT, in one place so the ledger, the Money screen and the market cannot disagree.
 *
 *  `rateCents` is the WHOLE hourly rate the family pays - her coach's own rate, or `facilityRateCents`
 *  when nobody is hired. The facility half is that same arithmetic run at the court's rate, and the
 *  coach half is the remainder, so the two are guaranteed to sum to the total whatever the roundings
 *  do. `Math.min` is a floor and not a fix: every rung's band LOW is above its OWN court
 *  (asserted over the whole table in tests/split-the-bill.test.ts, and it is the constraint that pins
 *  `courtTierFactor`'s top two values), so a facility quote can only exceed the total if someone
 *  re-prices one of them, and a negative coach line would be worse than a zero one. */
export function weeklyBillSplit(input: {
  rateCents: number
  ageYears: number
  /** the rung she trains at - `tierOf(coach)`. It picks the VENUE, not the coach's own price. */
  tier: CoachTier
  plan: WeekPlan
  background: FamilyBackground
  /** the week's own corridor roll; defaults to the quoting midpoint */
  corridor?: number
  /** the week's own jitter as a multiplier; 1 = the quote */
  jitter?: number
  /** ⭐ r54 step 8 – the share off the COURT half only (`herCourtsDiscount`, world/herCourts.ts); 0 or absent = the old bill to the cent */
  courtShareOff?: number
}): WeeklyBillSplit {
  // ⚠ THE SPLIT TAKES THE CORRIDOR ONCE AND BOTH LINES RIDE IT (round 41 P1 changes nothing here):
  // the rung decides whether there is a corridor at all, and `coach + facility === total` survives
  // because they are still two readings of ONE factor. A uniform rung's court is uniform too, which
  // is the right answer – the premium academy charges the premium academy's price to everybody.
  const corridor = input.corridor ?? coachCorridorMid(input.background, input.tier)
  const jitter = input.jitter ?? 1
  const at = (rate: number): number =>
    Math.round(coachWeeklyCents(rate, input.plan, input.background, input.tier, corridor) * jitter)
  const totalCents = at(input.rateCents)
  const facilityCents = Math.min(totalCents, at(facilityRateCents(input.ageYears, input.tier)))
  const coachCents = totalCents - facilityCents
  // ⭐ r54 step 8 – HER MOTHER'S COURTS. The share comes off the court and nothing else: his labour is
  // the remainder of the UNDISCOUNTED bill, so it is byte-identical with and without, and the total is
  // re-summed so `coach + facility === total` still holds. At 0 this is the line above to the cent.
  const off = input.courtShareOff ?? 0
  if (off <= 0) return { totalCents, coachCents, facilityCents }
  const courtCents = Math.round(facilityCents * (1 - off))
  return { totalCents: coachCents + courtCents, coachCents, facilityCents: courtCents }
}

/** The [lo, hi] weekly bill ONE rate can produce here - what the family's own coaching line will
 *  land between, week to week. Carries the corridor's spread and the week jitter, which are the two
 *  things that still move once a coach is hired and his rate is fixed. */
export function coachBillRangeCents(
  rateCents: number,
  plan: WeekPlan,
  background: FamilyBackground,
  tier: CoachTier,
): [number, number] {
  // ⚠ `tier` REQUIRED, round 41 P1 – the envelope has to know whether the corridor still applies, or
  // the screens would draw a ±25-30% spread around a bill that no longer has one.
  const [cLo, cHi] = corridorBandFor(background, tier)
  const [jLo, jHi] = ECONOMY.coach.weekJitterBps
  const hours = coachHoursForPlan(plan)
  return [
    Math.floor((rateCents * hours * cLo * jLo) / 10_000),
    Math.ceil((rateCents * hours * cHi * jHi) / 10_000),
  ]
}

/** The [lo, hi] weekly bill a whole RUNG can produce here - the range screen T prints on a tier
 *  section header, and the bound the tests hold a drawn bill inside. Carries the week jitter at
 *  both ends, so it is the true envelope rather than the quote's. */
export function coachWeeklyBandCents(
  tier: CoachTier,
  ageYears: number,
  plan: WeekPlan,
  background: FamilyBackground,
): [number, number] {
  const [rLo, rHi] = coachRateBandCents(tier, ageYears)
  // ⚠ round 41 P1 – at `high` and `elite` this band collapses onto one number for every background,
  // which is the visible half of the ruling: the tier header on screen T reads the same range for a
  // working family and a wealthy one.
  const [cLo, cHi] = corridorBandFor(background, tier)
  const [jLo, jHi] = ECONOMY.coach.weekJitterBps
  const hours = coachHoursForPlan(plan)
  return [
    Math.floor((rLo * hours * cLo * jLo) / 10_000),
    Math.ceil((rHi * hours * cHi * jHi) / 10_000),
  ]
}

/** How a coach's game reads against hers. His own style is always `great`; the affinity table says
 *  which neighbours are `good`; everything else is `off`.
 *
 *  Its sharpest consequence is worth saying out loud: aggressive and serve-first read across (both
 *  are first-strike tennis) while counterpuncher is the opposite philosophy and does not, and
 *  all-court is never wrong for anybody in either direction - the generalist's whole job. */
export function styleFitBetween(coachStyle: PlayStyle, kidStyle: PlayStyle): StyleFit {
  if (coachStyle === kidStyle) return 'great'
  return ECONOMY.coach.styleAffinity[coachStyle].includes(kidStyle) ? 'good' : 'off'
}

/** The fit of whoever she actually trains with - `null` being the parent, who taught her the game
 *  she plays and so is never wrong for it and never a specialist in it. */
export function coachFitFor(coach: Coach | null, kidStyle: PlayStyle): StyleFit {
  return coach ? styleFitBetween(coach.style, kidStyle) : ECONOMY.coach.selfFit
}

/** THE DEVELOPMENT MULTIPLIER - what the rung is worth, against what it costs.
 *
 *  Replaces `ECONOMY.development.coachParent` (0.82) and `coachHired` (1.15). Those two values are
 *  kept as the ENDS of the ladder on purpose: they are the measured, tuned numbers Phase 4's
 *  "roughly a factor of two between the laziest and the most committed setup" was measured against,
 *  so pinning the ladder to them means the spread cannot widen by accident and any change the bench
 *  reads comes from the CHOICE becoming real rather than from a bigger ruler.
 *
 *  The steps between them shrink as they climb (+0.13, +0.09, +0.07, +0.04) while the price roughly
 *  doubles every two rungs. That asymmetry is the design: Elite is a luxury, not an optimisation.
 *
 *  ⭐⭐ AND SINCE THE CHEMISTRY WAVE THE RUNG'S NUMBER MOVES WITH THE RELATIONSHIP (spec §5 / §5a).
 *  Chemistry raises the effective development factor from the coach's CURRENT tier toward the NEXT
 *  one's, in proportion, and lowers it toward the tier BELOW in exactly the same proportion. One
 *  term, symmetric, and the fit pill then multiplies as it always has.
 *
 *  ⚠ WHAT THIS IS WORTH, AND WHY THAT IS THE RIGHT SIZE. The relationship's own reach is ONE TIER
 *  (C2, ruled: keep it) - a click is worth what a rung is worth and no more, which keeps affection
 *  and competence legible as two different things a player can tell apart. What is NOT capped is
 *  where the pair ENDS UP, because wave C2 lets the coach's own tier climb with her results: a
 *  budget coach at 100 chemistry who has climbed twice reaches 1.15, which IS the elite pairing to
 *  the third decimal. The rarity of the draw and the decade it takes are the brakes; the old
 *  one-tier CEILING was a second, redundant one, and the owner struck it down on 16.09.
 *
 *  ⚠ `self` HAS NO PAIR. The parent is not hired, there is no relationship to accrue, and every
 *  caller that passes no chemistry gets today's arithmetic to the bit - which is what keeps every
 *  read of this function outside the weekly growth path (the profile lens, the college rate,
 *  `bestCoachedRate`) byte-identical.
 *
 *  ⚠ `elite` HAS NO NEXT TIER and takes a token step up (C3, ruled: «a flat zero would say the best
 *  coach cannot grow closer to her, which reads wrong») and the FULL symmetric fall down, because
 *  `high` is a real rung beneath it. */
export function coachFactor(tier: CoachTier, fit: StyleFit, chemistry = 0): number {
  const dev = ECONOMY.coach.developmentFactor
  const rung = COACH_TIERS.indexOf(tier)
  const neighbour =
    chemistry >= 0
      ? // up: the next rung's number, or elite's token step, which has no rung above it to read
        (rung + 1 < COACH_TIERS.length ? dev[COACH_TIERS[rung + 1]] : dev[tier] + ECONOMY.chemistry.eliteUpStep)
      : // down: the rung below, and `self` is the floor of the ladder as well as its no-pair case
        dev[COACH_TIERS[Math.max(0, rung - 1)]]
  const effective = dev[tier] + (neighbour - dev[tier]) * (Math.abs(chemistry) / 100)
  return effective * ECONOMY.coach.fitFactor[fit]
}

/** Does this rung come with the physio relationship `physioActive` defaults to?
 *
 *  The old rule was "a hired coach comes with a physio", and self-coaching is the only rung that is
 *  not a hire - so the rule survives the ladder unchanged. */
export function coachIncludesPhysio(tier: CoachTier): boolean {
  return tier !== 'self'
}

// =================================================================================================
// ⚠ HOW GOOD THE MEDICAL TEAM IS – the lever the load bench found, and the reason it was needed
// =================================================================================================
//
// docs/specs/coach-as-load-manager.md §4(c) named `coachIncludesPhysio` as the ONE thing a rung has ever
// changed about her body, and called it "a boolean that is true for every hired rung equally". The load
// bench then measured what that means, and the answer is blunter than the spec put it:
//
//   MEASURED, 120 paired seeds, after the routing landed. Across budget -> middle -> high -> elite:
//     weeks lost   -0.1     injuries  8.7 / 8.8 / 8.9 / 9.2     rank  86.8 / 85.7 / 89.1 / 86.0
//   Four rungs, ~$100k of fees between the ends, and NOT ONE of those columns is a ladder. The §8 fog
//   mechanism produced a real, monotone ladder on how often he INTERRUPTS you (6.7 -> 2.0 taps) and
//   nothing whatsoever on outcomes - which is what a ±12-point misread on a binary decision taken 13
//   times a career can honestly be expected to do.
//
// So the outcome ladder needed a lever with more leverage, and the honest one was already in the model
// being wasted: A BUDGET COACH'S PHYSIO AND AN ELITE COACH'S PHYSIO ARE THE SAME PHYSIO. That is the
// boolean the spec complained about, and it is not a small thing to fix - injury weeks are 28 of a
// 208-week career even after the routing, so anything that moves them moves everything downstream.
//
// ⚠ ADDITIVE, ANCHORED AT BUDGET, and that is deliberate rather than convenient. §4(c) argues the slice
// "necessarily adds capability to the hired tiers rather than redistributing it", so BUDGET KEEPS EXACTLY
// TODAY'S NUMBERS (quality 1.0 reproduces `riskReduction` 0.76 and `recoverySpeedup` 0.12 byte for byte)
// and the rungs above it improve. Nothing that ships today gets worse; the ladder is built upward. The
// alternative - re-centring on middle and nerfing budget - would have been a balance change nobody asked
// for, dressed as a fix.
//
// ⚠ AND IT IS A POST-DRAW MULTIPLY at both call sites, the invariance pattern `injuryTau` already
// documents for `knockTauFactor` and the vacation buff: the THRESHOLD moves, the draw does not. Zero
// draws on any stream, so the frozen MAIN capture (41550 / e6b0c709) cannot move.

/** How much of the physio's effect this rung's medical team actually delivers. 1.0 = today's shipped
 *  numbers, which is what BUDGET gets - see the note above for why the anchor is there and not in the
 *  middle. `self` is 0 and unreachable through `physioActive`, which is false without a hire; it is
 *  listed so the record is total and a self-coached career cannot silently inherit a hired rung's team. */
const PHYSIO_QUALITY: Record<CoachTier, number> = {
  self: 0,
  budget: 1.0,
  middle: 1.15,
  high: 1.35,
  elite: 1.6,
}

export function physioQuality(tier: CoachTier): number {
  return PHYSIO_QUALITY[tier]
}

/** The injury-threshold multiplier her medical team earns. Budget reproduces `riskReduction` exactly. */
export function physioRiskFactor(tier: CoachTier): number {
  return 1 - (1 - ECONOMY.physio.riskReduction) * physioQuality(tier)
}

/** ...and the layoff-length multiplier. Same anchoring: budget is today's `recoverySpeedup`. */
export function physioRecoveryFactor(tier: CoachTier): number {
  return 1 - ECONOMY.physio.recoverySpeedup * physioQuality(tier)
}

// --- THE ROSTER --------------------------------------------------------------------------------

/** Every coach on the market for this career, cheapest tier first.
 *
 *  A PURE DERIVATION of the seed, which is the whole design: nothing is persisted, so a roster can
 *  never drift away from the career that hired off it, and `coachById` can resolve a saved id years
 *  later without a migration. Drawn on `seed:coaches` - its own stream, never the weekly one.
 *
 *  Who these people ARE is fixed (portrait, tier, style and gender come from ECONOMY.coach.roster,
 *  because the art is of specific people); what the seed draws is their names, their individual
 *  rates and - since the chemistry wave - their MANNER.
 *
 *  ⚠⚠ C1a ASKED FOR `style` TO BE DRAWN PER CAREER TOO, AND THE BENCH SENT IT BACK. It is the one
 *  item of the chemistry spec that is not built as written, and the reason is measured rather than
 *  argued (tools/chemistry-bench.ts, 4,000 careers a rung):
 *
 *    · WHAT IT WAS FOR. «Which tier plays which style» is byte-identical in every career this game
 *      has ever run, and C1a shuffles it so the owner's corners B, C and D can happen at all.
 *    · WHAT IT BOUGHT. Corner B 41.3% -> 42.8%, corner C 25.7% -> 28.6%, and A, D and E unmoved to
 *      within noise. The corners are made by the CHEMISTRY draw; the style shuffle adds ~1.5 and ~3
 *      points to two of them.
 *    · WHAT IT COST. A 4.7% COACHING DISCOUNT AT EVERY RUNG ABOVE BUDGET, in every career in the
 *      game. `bestFitCoachAt` breaks a tie by PRICE, and a shuffled shelf creates ties: measured at
 *      Middle/High/Elite, 24% of careers drew TWO great-fit coaches at the rung (the cheaper wins)
 *      and 25% drew NONE (she falls to the cheapest good fit). The Elite opening rate went
 *      $149.93/h -> $142.92/h, and `tests/economy-calibration.test.ts` went red on the wealthy cell:
 *      an idle year flipped from a $2,970 BURN to break-even, which reverses round 7's «premium
 *      everything must hurt» - an owner principle, not a tuning note.
 *
 *  ⭐ So the manner alone ships, the corners arrive anyway, and the economy is untouched. The style
 *  draw is handed back to the owner with those three numbers, because trading a shipped economic
 *  principle for three points of corner C is his call and not an agent's.
 *
 *  ⚠ THE NEW DRAW COMES AFTER EVERY LEGACY ONE, IN A SECOND PASS, and the order is the point: the
 *  name and rate draws below are untouched in count, key and position, so every career that already
 *  exists meets the same sixteen people at the same prices under the same names as it did before
 *  this wave. What is new is what those people are LIKE. A per-slot manner draw inside the map would
 *  have shifted the stream from slot 1 onward and moved every name in the game.
 *
 *  ⚠ The rate depends on her AGE, so a coach's price rises with her - the same person, the same
 *  POSITION in his tier's band, more money because what he is teaching has changed. The draw order
 *  is age-independent, so that position is stable for the whole career even as the band moves under
 *  it: a coach who is dear for his rung at 14 is dear for it at 22. */
export function buildCoachRoster(seed: string, ageYears: number): Coach[] {
  const rng = rngFromSeed(`${seed}:coaches`)
  const people = ECONOMY.coach.roster.map((slot) => {
    const pool = slot.gender === 'm' ? COACH_FIRST_M : COACH_FIRST_F
    const first = pool[pickInt(rng, 0, pool.length - 1)]
    const last = SURNAMES[pickInt(rng, 0, SURNAMES.length - 1)]
    const [lo, hi] = coachRateBandCents(slot.tier, ageYears)
    return {
      id: slot.portrait,
      tier: slot.tier,
      style: slot.style,
      name: `${first} ${last}`,
      rateCents: pickInt(rng, lo, hi),
    }
  })
  // THE MANNER, one draw a slot, uniform over the four. No constraint is wanted here: unlike style,
  // a manner cannot make a career unplayable - every temperament has one manner that suits it and
  // one that does not (ECONOMY.chemistry.affinityCentre's Latin square), so a shelf of four
  // identical manners is a hard market rather than a broken one, and it is a market that should be
  // able to happen.
  return people.map((person) => ({
    ...person,
    manner: COACH_MANNERS[pickInt(rng, 0, COACH_MANNERS.length - 1)],
  }))
}

/** THE BEST COACH AT ONE RUNG for the game she plays: best fit first, cheapest among equals.
 *
 *  ONE definition, three callers - the coach a career opens with, the coach the practice friendly
 *  falls back to when she is self-coached, and the market's own "which of these is for her". A
 *  second copy of this rule would let two surfaces disagree about who her natural coach is. */
export function bestFitCoachAt(
  seed: string,
  ageYears: number,
  tier: CoachTier,
  style: PlayStyle,
): Coach | null {
  const FIT_RANK: Record<StyleFit, number> = { great: 0, good: 1, off: 2 }
  const candidates = buildCoachRoster(seed, ageYears).filter((c) => c.tier === tier)
  if (candidates.length === 0) return null
  return candidates.sort(
    (a, b) =>
      FIT_RANK[styleFitBetween(a.style, style)] - FIT_RANK[styleFitBetween(b.style, style)] ||
      a.rateCents - b.rateCents,
  )[0]
}

/** One coach by id, or null for the parent (and for an id no roster knows). */
export function coachById(seed: string, ageYears: number, id: string | null): Coach | null {
  if (!id) return null
  return buildCoachRoster(seed, ageYears).find((c) => c.id === id) ?? null
}

/** THE HOURLY RATE THE PRACTICE FRIENDLY'S COACH CHARGES (owner's ruling, Round 3):
 *  «справедливо будет завязать на стоимость выбранного тренера или best-fit если не выбран».
 *
 *  Her own coach, when she has one - so «+ тренер на игру» costs what HER coach costs, and there is
 *  no second, unrelated price for an hour of coaching anywhere in the game.
 *
 *  SELF-COACHED FALLS BACK TO THE CHEAPEST RUNG, which is the honest reading of "best-fit if none
 *  chosen": a family with no coach is hiring one for a single afternoon, so what it pays is the
 *  bottom of the market and not a retainer it does not hold. Best fit within that rung, by the same
 *  rule a career opens on.
 *
 *  Lives HERE rather than in world.ts so the planner sheet quotes the number the engine charges by
 *  calling the same function, instead of re-deriving the fallback and drifting from it. Pure: the
 *  roster is a derivation of the seed, so this draws nothing on any stream. */
export function practiceCoachRateCents(
  seed: string,
  ageYears: number,
  coachId: string | null,
  style: PlayStyle,
): number {
  const hers = coachById(seed, ageYears, coachId)
  if (hers) return hers.rateCents
  return bestFitCoachAt(seed, ageYears, HIREABLE_TIERS[0], style)?.rateCents ?? 0
}

/** The rung she is training at - `self` when nobody is hired. */
export function tierOf(coach: Coach | null): CoachTier {
  return coach ? coach.tier : 'self'
}

/** THE RUNG AN ID SITS ON, without rebuilding a roster. `tierOf(coachById(seed, age, id))` spends a
 *  full sixteen-slot derivation - three draws a slot on `seed:coaches` - to answer a question the
 *  roster LITERAL already answers, and whose answer cannot depend on the seed or on her age: which
 *  rung a portrait belongs to is written down in ECONOMY.coach.roster and nowhere else.
 *
 *  ⚠ AND THE ID'S PREFIX IS NOT THE TIER. `middle-4` is a BUDGET coach (R3 moved him down a rung and
 *  the stem still names the master art file - see the roster's own note), so parsing the string would
 *  be wrong for one of the sixteen. Look him up.
 *
 *  `self` for the parent, and for an id no roster knows - the safe direction for both, since `self`
 *  is the rung that buys nothing. */
export function coachTierById(id: string | null): CoachTier {
  if (!id) return 'self'
  return ECONOMY.coach.roster.find((slot) => slot.portrait === id)?.tier ?? 'self'
}

// =================================================================================================
// THE COACH'S EDGE ON A MATCH – what you are actually buying (docs/specs/coach-match-edge.md)
// =================================================================================================
//
// WHILE A COACH IS PAID, every match she plays carries a small edge, drawn once for THAT MAN and
// constant for as long as he is hers. The owner's ask, 12.08: «что если мы за каждый тир тренера
// будем добавлять шанс на победу в турнире? Крохотный, но шанс … т.е. мы в прямом смысле покупаем
// что-то ощутимое.» It is lever L1 of docs/specs/the-wall-2026-08.md - the only one of the four he
// chose to build - and that spec's §Measured is the whole measurement behind it. Nothing here
// re-argues it.
//
// ⚠ ONE DRAW PER COACH, OFF HIS ID. Never per match: over the ~450 matches of a career a per-match
// roll averages out and nobody could ever feel it. Never per hire: firing and re-hiring the same man
// would re-roll him, and «этот оказался находкой» has to be a fact about a PERSON. The draw is a
// purpose-scoped sub-stream, re-derived wherever it is needed and persisting nothing - so MAIN cannot
// see it, no schema moves, and no player action can re-roll it (it is a pure function of seed and id).
//
// ⚠ AND IT IS EXACT RATHER THAN APPROXIMATE, BECAUSE THE ID IS A CONSTANT. `buildCoachRoster` sets
// `id: slot.portrait` straight off the ECONOMY.coach.roster literal: what the seed draws is a coach's
// NAME and his RATE, never his identity, and her age moves only which rate band that draw lands in.
// So the same man keeps the same number across her whole career, across every ageing step, and across
// fire-then-rehire - which is the same fact the roster's own note states one storey down («a coach
// who is dear for his rung at 14 is dear for it at 22»).

/** EACH TIER'S CORRIDOR, in percentage points of her match-win probability, per match.
 *
 *  THE RULE THAT CUT THEM (spec §1): **each tier's ceiling is the next tier's midpoint, and no tier
 *  reaches two rungs up.** The owner asked whether a budget coach can come out ahead of a middle one
 *  - «есть тихие никому не известные гении?» - and the answer is yes: that is a real thing about
 *  coaching and it is the reason to hire anyone at the bottom of a market. Unbounded it would
 *  dissolve the ladder, so the rule bounds it.
 *
 *  WIDTH FALLS AS PRICE RISES, which is the whole fiction: a cheap coach is a lottery you might win,
 *  an expensive one is what you buy when you cannot afford a lottery. At a uniform draw the rule
 *  costs exactly 10% / 17% / 8% of overlap between neighbours - budget beats middle, middle beats
 *  high, high beats elite. One cheap coach in ten is a find.
 *
 *  `self` IS 0.0 AND IS NOT A CORRIDOR. Coaching her yourself buys no edge and never will: the parent
 *  is buying the plan, and «если родитель талантлив и прочитает хорошо – пусть побеждает» stays true
 *  because the plan is where his talent lives. A zero here also keeps a self-coached career on
 *  literally the code path it is on today - see `kidMatchPlayerFor`'s early return.
 *
 *  ⚠ MUTABLE FOR THE BENCH AND NOTHING ELSE (tools/wall-l1-bench.ts, the what-money-buys §8 pattern:
 *  mutate per arm, restore in a `finally`, exit non-zero if the restore did not take). Nothing in the
 *  app writes it. */
export const COACH_EDGE_CORRIDOR_PP: Record<CoachTier, [number, number]> = {
  self: [0, 0],
  budget: [0.2, 0.7],
  middle: [0.5, 0.9],
  high: [0.7, 1.0],
  elite: [0.9, 1.1],
}

// =================================================================================================
// ⭐ AND A SECOND HELPING OF IT WHEN HE COMES WITH HER (owner, 14.08) – the travel bonus, tied to
//    the ladder because the ladder is the only scale in the room
// =================================================================================================
//
// ROUND-21 #2 shipped PRESENCE and nothing else: he travels, the family pays a second fare
// (`coachTravelFareFor`), the flow and the commentary and the week's story all say he is there - and
// she gains nothing by it. `docs/specs/coach-travel-2026-08.md` measured what a gain would be worth
// and recommended a match-strength edge «big», at +3.0 pp. Told that +3.0 pp is about three times the
// entire coach ladder, the owner refused the free-floating constant and named the scale himself:
//
//     «что если мы привяжем это как раз к тренерской лестнице? у нас там есть уже верхний процент,
//      будет не так сильно влиять как будто.»
//
// ⚠ SO THE TRAVEL EDGE IS HIS OWN EDGE AGAIN, and `COACH_EDGE_CORRIDOR_PP` above is the whole of the
// definition. A coach who travels delivers a second helping of exactly what HIS tier is worth: elite
// adds 0.9-1.1 pp, budget adds 0.2-0.7, and at most it DOUBLES what a coach was already worth. That
// is the decision he wants to exist - an expensive coach's fare is worth paying and a cheap one's is
// marginal - and it is a decision the ladder makes rather than a second table somebody has to keep in
// step with it.
//
// ⚠ THE BOUND IS THE CORRIDOR'S OWN TOP, BY CONSTRUCTION AND NOT BY A CLAMP. The helping IS his draw
// from the bracket, so it cannot exceed the bracket's ceiling and there is nothing to clamp; «у нас
// там есть уже верхний процент» is satisfied by reading the table rather than by guarding it.
//
// ⚠ AND THE LADDER SURVIVES THE DOUBLING UNCHANGED, which is why scaling is the safe operation here
// and shifting would not have been. Every corridor is multiplied by the same 2, so the overlap rule
// §1 was cut to («each tier's ceiling is the next tier's midpoint, and no tier reaches two rungs up»)
// holds among travelling coaches exactly as it holds among staying ones - the budget lottery is still
// one cheap coach in ten, at either setting. What a shift would have done is squash the ladder: +3.0
// pp makes 0.2 and 1.1 into 3.2 and 4.1, i.e. it makes every rung nearly the same coach.
//
// ⚠⚠ ZERO NEW RANDOMNESS, AND THAT IS LOAD-BEARING RATHER THAN CONVENIENT (invariant 2). The travel
// helping is the SAME uniform, multiplied - no second draw, no second sub-stream, not one extra tap
// on `seed:coachedge:<id>` and nothing whatsoever on MAIN. A career that does not travel therefore
// runs byte-identically to the one it ran before this shipped: same stream, same draw, same
// arithmetic, same bits (the arithmetic asserted in tests/coach-travel-edge-helping.test.ts, the
// byte identity in tests/coach-travel-edge.test.ts). It also keeps the property the whole design
// rests on - the number is a fact about a PERSON - because a coach who is a find is a
// find twice over on the road, rather than being re-rolled into somebody else at the airport.

/** HIS OWN NUMBER, in percentage points per match: one uniform into his tier's corridor, off his id
 *  and nothing else - and TWICE that when he is on the trip with her.
 *
 *  ⚠ NOBODY HIRED IS ZERO, FULL STOP - and it returns before the corridor is even read, so a bench
 *  arm that puts a corridor on `self` still cannot give the parent an edge. That is invariant 4 of
 *  the spec: a self-coached career must be byte-identical to what it was before this shipped. It is
 *  also the second half of `coachTravelsWithHer` («the switch is on, AND there is somebody to send»)
 *  living where it always lived: a parent who is already in the car cannot travel with her, so
 *  `travelling` has nothing to double.
 *
 *  ⚠ `travelling` DEFAULTS TO FALSE, so every pure caller that had no world to ask - and
 *  `coachEdgePlacement` below, which reads the MAN and not the trip - gets the same number it got
 *  before, to the bit. The plaque is a fact about who he is; where she happened to be playing on the
 *  Tuesday is not part of it.
 *
 *  A DEGENERATE CORRIDOR IS ITS OWN ANSWER and spends no draw. `self` is [0, 0] by design and a
 *  bench arm zeroes the whole table to build its control, so this is the common path, not a corner -
 *  and twice nothing is still nothing, which is why the travel arm needs no `self` case of its own. */
export function coachEdgePp(seed: string, coachId: string | null, travelling = false): number {
  if (coachId === null) return 0
  const [lo, hi] = COACH_EDGE_CORRIDOR_PP[coachTierById(coachId)]
  const own = hi > lo ? lo + rngFromSeed(`${seed}:coachedge:${coachId}`)() * (hi - lo) : lo
  return withTravelHelping(own, travelling)
}

/** A SECOND HELPING OF THE SAME MAN - the multiply is the whole mechanic, and it is deliberately not
 *  a named dose: a constant here would be a second scale beside the corridor, and the corridor is the
 *  scale the owner named («что если мы привяжем это как раз к тренерской лестнице?»).
 *
 *  ⚠ IT IS A FUNCTION RATHER THAN A LITERAL IN TWO PLACES, and that is the whole reason it exists.
 *  Round-21 #2's last open item was that the SCREEN still quoted the home corridor to a family that
 *  travels; fixing it means the doubling has to be applied to a BRACKET as well as to a draw, and two
 *  `* 2`s in two files is precisely how a screen comes to quote a dose the engine no longer uses.
 *
 *  ⚠ AND IT IS APPLIED TO THE RESULT, NOT TO THE CORRIDOR `coachEdgePp` DRAWS FROM. Drawing inside a
 *  pre-doubled band is the same number in exact arithmetic and NOT the same number in floating point
 *  (`2*lo + u*(2*hi - 2*lo)` can differ in the last bit from `2*(lo + u*(hi - lo))`), and a last bit
 *  here is a different match. The draw is untouched: same stream, same uniform, same multiply. */
function withTravelHelping(pp: number, travelling: boolean): number {
  return travelling ? pp * 2 : pp
}

/** ⭐ WHAT A SCREEN MAY QUOTE FOR A RUNG - the tier's corridor, and TWICE IT for a family whose coach
 *  is on the trip with her (round-21 #2, the last open item: «edgePct prints the rung's HOME corridor
 *  to a family that travels»).
 *
 *  ⚠ TWICE A BRACKET IS STILL A BRACKET, which is what keeps this inside §4's anti-shopping rule. The
 *  market may say what a PRICE BRACKET buys and may never say what THIS MAN is worth: a number on an
 *  unhired card turns the market into a shop window with the prices written on the back. Both figures
 *  here are cut from `COACH_EDGE_CORRIDOR_PP` and neither reads a coach id, so no draw can leak
 *  through this function even by mistake.
 *
 *  ⚠⚠ AND THE PLACEMENT SURVIVES THE DOUBLING UNTOUCHED, which is why the plaque needs no disclaimer
 *  beside these numbers. The helping SCALES the corridor rather than shifting it (§1's own argument
 *  for scaling), so equal thirds map onto equal thirds: the upper third of 0.5-0.9 is the upper third
 *  of 1.0-1.8, and «the upper end of that band» is true of the band he trains in AND of the band he
 *  travels in. `coachEdgePlacement` therefore still reads the MAN and not the trip, and the travel
 *  figure cannot turn into a precision claim about him - it is the bracket that moved, not his place
 *  in it.
 *
 *  ⚠ IT ANSWERS FOR A TIER AND ASKS NO WORLD. Whether this family's stance would actually send him is
 *  `coachTravelsWithHer`'s question, and the caller that has a world asks it there - see
 *  `coachMarket` / `coachEdgeView`. A pure tier lookup keeps this usable from the bench, which mutates
 *  the table per arm. */
export function coachEdgeCorridorPp(tier: CoachTier, travelling = false): [number, number] {
  const [lo, hi] = COACH_EDGE_CORRIDOR_PP[tier]
  return [withTravelHelping(lo, travelling), withTravelHelping(hi, travelling)]
}

/** WHERE HE FELL IN HIS OWN CORRIDOR, in thirds – and this, not the number, is what a screen may say
 *  (docs/specs/coach-match-edge.md §7, owner 13.08: «как это вообще измеримо, если абстрагироваться
 *  от нашей механики?»).
 *
 *  ⚠ THE VALUE IS NOT OBSERVABLE AND THE PLACE IS. At ~0.7 pp over a fifty-match season his edge is
 *  buried orders of magnitude under the variance of her own results - separating a 0.62 coach from a
 *  0.74 one would take thousands of matches - so a sentence quoting two decimals claims a precision
 *  nothing inside the world could produce. Which THIRD of his bracket he landed in is exactly what a
 *  family does learn: by working with a man for a year, and by talking to the other parents.
 *
 *  ⚠ EQUAL THIRDS, AND THAT IS A CHOICE ABOUT INFORMATION. The draw is uniform inside the corridor
 *  (§2), so equal WIDTHS are also equal PROBABILITIES: each of the three verdicts comes up one time
 *  in three, none of them is the default answer, and the sentence carries the most it can (log2(3)
 *  bits) without any band being rare enough to read as a special event. A wider middle would make
 *  "about what the price says" the thing you almost always hear, and the two ends would turn into
 *  praise and blame by scarcity alone - which is exactly what §7 forbids.
 *
 *  ⚠ THIRDS OF HIS OWN CORRIDOR, never of the ladder. A third of `budget` is 0.167 pp and a third of
 *  `elite` is 0.067 - the same sentence over different widths, because the sentence is about a place
 *  inside a PRICE BRACKET and the elite bracket is narrow precisely because an elite coach is a known
 *  quantity. The upper third of `budget` still outruns the lower third of `middle`, which is the
 *  lottery §1 sells.
 *
 *  `null` for nobody hired and for a degenerate corridor (`self` is [0, 0], and a bench arm may zero
 *  the whole table): there is no place to name inside a band of zero width. */
export function coachEdgePlacement(seed: string, coachId: string | null): CoachEdgePlacement | null {
  if (coachId === null) return null
  const [lo, hi] = COACH_EDGE_CORRIDOR_PP[coachTierById(coachId)]
  if (!(hi > lo)) return null
  const third = (hi - lo) / 3
  const pp = coachEdgePp(seed, coachId)
  if (pp < lo + third) return 'lower'
  if (pp < lo + 2 * third) return 'middle'
  return 'upper'
}

/** THE ELITE GATE, and it is ON since wave 5 T13 (owner, 13.09: «elite gate включим здесь же»). He
 *  asked for it as an option first, so it shipped modelled and switched off; the flag is turned now.
 *  An Elite coach does not take a fourteen-year-old with nothing to show, so the top rung is
 *  something earned rather than something rich families buy in week 1.
 *
 *  Every surface asks THIS - the market's row state, the hire command's refusal and the screen's
 *  lock - so turning it on was one flag and not a hunt. That the three agree for every state is
 *  swept in `tests/wave5-elite-gate.test.ts`, and the screen's own four readers in
 *  `tests/component/wave5-elite-gate-row.test.ts`.
 *
 *  ⚠ IT GATES THE HIRE, NOT THE HAVING. `openingCoachId` never asks it - but the wizard offers only
 *  `self` and `middle`, so no shipped career opens on the elite rung and the seam is latent. See the
 *  ⚠ block on `ECONOMY.coach.eliteGate` for the whole of it. */
export function coachHireable(coach: Coach, kidPoints: number): boolean {
  const gate = ECONOMY.coach.eliteGate
  if (!gate.enabled || coach.tier !== 'elite') return true
  return kidPoints >= gate.minPoints
}

/** How many ranking points short of an Elite coach she is, or null when he is not refusing. */
export function eliteGateShortfall(coach: Coach, kidPoints: number): number | null {
  if (coachHireable(coach, kidPoints)) return null
  return ECONOMY.coach.eliteGate.minPoints - kidPoints
}

// --- WHAT A RUNG IS WORTH TO HER, RIGHT NOW ----------------------------------------------------

/** The share of her remaining headroom a season of weekly growth takes, at one coach factor and one
 *  luck draw. `growWeek` gains `rate x headroom x luck` each week, so what is left of the headroom
 *  decays by `(1 - rate x luck)` per week and the share taken is one minus that, compounded. */
function headroomShareTaken(rateWeekly: number, luck: number, weeks: number): number {
  return 1 - Math.pow(Math.max(0, 1 - rateWeekly * luck), weeks)
}

/** ...and the same thing for a season she does not buy the whole of: `coached` weeks at his rate and
 *  the rest at the parent's. The two factors compound in either order, so this is exact rather than
 *  an interpolation - which matters, because the quantity it corrects used to be wrong by 43%. */
function headroomShareTakenMixed(
  rateCoach: number,
  rateSelf: number,
  luck: number,
  weeks: number,
  coached: number,
): number {
  const withHim = Math.pow(Math.max(0, 1 - rateCoach * luck), coached)
  const without = Math.pow(Math.max(0, 1 - rateSelf * luck), Math.max(0, weeks - coached))
  return 1 - withHim * without
}

/** WHAT THIS COACH WOULD ADD, FOR HER, RIGHT NOW - the projection screen T prints on a coach row.
 *
 *  THE OWNER ASKED FOR THIS AS A NUMBER and sketched the answer himself: «"budget может добавить
 *  0-2%", "middle 1-3%", "high 2-4%" но всё зависит от ребенка». It is COMPUTED rather than written
 *  down, because the game already knows it and a hand-written band drifts the moment a knob moves.
 *  (Measured on a fresh 14-year-old at the balanced plan, the computation reproduces his three
 *  bands almost exactly - the strongest evidence available that this is the quantity he meant.)
 *
 *  WHAT IT MEASURES, precisely: the extra overall level she would reach over one season with THIS
 *  rung rather than self-coached, as a percentage of the level she is at today. The baseline is the
 *  parent because the parent is the free option, so this answers "what am I buying".
 *
 *  "ВСЁ ЗАВИСИТ ОТ РЕБЕНКА" IS NOT A DISCLAIMER - IT IS THE HEADROOM. `growWeek` takes a share of
 *  the distance still to go, so the same coach is worth more to a thirteen-year-old with room than
 *  to a girl already against her ceiling, and this returns exactly that. It also falls away as the
 *  age curve flattens, which is true and which no written band could say.
 *
 *  A RANGE, NEVER A NUMBER: the weekly luck draw is real spread (0.55-1.45), so the two ends are
 *  that band's ends. And never a promise - the copy says what a rung CAN add.
 *
 *  ⚠⚠ AND IT QUOTES THE WEEKS SHE ACTUALLY BUYS (owner, 08.08). This projected over 52 COACHED weeks
 *  unconditionally and never asked how many weeks of the year the coach is really there - so under
 *  the R4 rule, which stood him down for every competition week, the owner's own save was quoted
 *  +0.2-0.5% a season on a rung it was delivering 57% of. He was being shown a number the game had
 *  no intention of paying. `coachedWeeks` is now an input, the mixed compounding above is exact, and
 *  the two can no longer drift: whatever stands the coach down, the quote follows it.
 *
 *  Pure: zero draws on any stream. Returns [lo, hi] as percentages of her current level. */
export function coachSeasonUplift(input: {
  /** her attributes today, in any fixed order */
  skills: readonly number[]
  /** her ceilings, in the SAME order */
  potential: readonly number[]
  plan: WeekPlan
  /** the rung being priced */
  tier: CoachTier
  /** how that rung's coach reads against her game */
  fit: StyleFit
  /** the age and train factors, injected so this file does not import development.ts back */
  ageFactor: number
  trainFactor: number
  /** how many of the horizon's weeks he is actually there for. Defaults to the whole horizon, which
   *  is what every pure caller that has no world to ask means - and what the projection assumed
   *  silently before 08.08. */
  coachedWeeks?: number
}): [number, number] {
  const n = input.skills.length
  if (n === 0) return [0, 0]
  const current = input.skills.reduce((a, b) => a + b, 0) / n
  const headroom = input.skills.reduce((a, v, i) => a + Math.max(0, input.potential[i] - v), 0) / n
  if (current <= 0 || headroom <= 0) return [0, 0]

  const weeks = ECONOMY.coach.upliftHorizonWeeks
  const coached = Math.max(0, Math.min(weeks, input.coachedWeeks ?? weeks))
  const [luckLo, luckHi] = ECONOMY.development.weekLuck
  const base = input.ageFactor * input.trainFactor
  const rateCoach = base * coachFactor(input.tier, input.fit)
  const rateSelf = base * coachFactor('self', ECONOMY.coach.selfFit)

  // The baseline is a WHOLE season self-coached, because that is the free option end to end. The
  // coached arm is the mixed season she would really get, so a rung she only buys 40 weeks of is
  // quoted at what 40 weeks of it is worth.
  const at = (luck: number): number =>
    ((headroomShareTakenMixed(rateCoach, rateSelf, luck, weeks, coached) -
      headroomShareTaken(rateSelf, luck, weeks)) *
      headroom *
      100) /
    current

  // Luck is shared by both arms, so the ends of the band are the ends of the DIFFERENCE too: a
  // lucky season grows the gap as well as the gain. Clamped at zero - a rung never subtracts.
  const lo = Math.max(0, at(luckLo))
  const hi = Math.max(0, at(luckHi))
  return lo <= hi ? [lo, hi] : [hi, lo]
}
