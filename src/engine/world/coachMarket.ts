// THE COACH MARKET: who is available at her age and rung, what they cost, and what hiring one does.
//
// ⚠ THE ROSTER IS DERIVED, NEVER PERSISTED – only the chosen id is. `coachById(seed, ageAtWeek(week),
// id)` rebuilds the same market from the seed and the AGE BAND, which is why `ageAtWeek` must stay
// birth-month-free (see world/age.ts): make the band depend on her birthday and every December
// career's roster re-rolls, and a saved coach resolves to a different person or to nobody.
//
// ⚠ DEPENDENCY DIRECTION. `WorldState` is a TYPE-ONLY import (erased at compile time), so world.ts
// imports these values with no runtime cycle. `coachLoadNote` moved here from the snapshot region: it
// is the market card's own copy, and it had two callers in two different concerns.
//
// ⚠ RNG: nothing here draws on MAIN. The market is a pure function of (seed, age).
// ⚠ `coachFactor` AND `StyleFit` JOINED FOR T12's PROFILE (wave 5), and they are a READ of the two
// shipped factor tables rather than a second home for them – see the profile block below.
import { herCourtsDiscount } from './herCourts'
import { bestFitCoachAt, buildCoachRoster, coachBillRangeCents, coachById, coachEdgeCorridorPp, coachEdgePlacement, coachFactor, coachFitFor, coachIncludesPhysio, coachRetainerBand, coachSeasonUplift, coachTierById, coachWeeklyCents, COACH_TIER_LABEL, eliteGateShortfall, practiceCoachRateCents, facilityRateCents, tierOf, weeklyBillSplit } from '../coach'
import type { Coach, StyleFit } from '../coach'
// ⭐⭐ v82 – THE TWO PURE HALVES OF THE AGREED FEE (round 42 #51). `coachLabourCents` is
// `bandedRateCents`' own complement and `coachAskFraction` is the owner's corridor; both live in
// `engine/coach.ts` with the rest of the price model, and this file is their world-reading half.
import { coachAskFraction } from '../coach'
import { MOTHER_COACH_LINE, workedWithHer } from './workedWithHer'
import { COACH_PEDIGREE, coachPedigree, type PedigreeKind, type PedigreeTrade } from '../coachPedigree'
// ⚠ THE ONE MONEY FORMATTER, across the same boundary `masseur.ts`, `shop.ts` and `sponsors.ts`
// already cross: `shared/money` is a pure function of cents and reaches for nothing in the UI, so
// invariant 1 is untouched. A hand-rolled `$` here would print `$1234` where the game prints
// `$1,234` – the masseur's own 17.09 correction, kept rather than repeated.
// ⭐⭐ ROUND 44 – THE WIRE FOR THE CHEMISTRY (spec §8b). A leaf import of the one derivation, exactly
// as `coachEdgeCorridorPp` above is imported rather than re-implemented here: the card must paint the
// same number `growWeek` grows her on, and one function is how that stays true.
import { chemistryReading } from '../chemistry'
import { OFF_SEASON_WEEKS, TIERS, TIER_LADDER, WEEKS_PER_YEAR } from '../season/calendar'
import { ECONOMY } from '../economy'
import type { LadderTrack, SeasonEvent, TierId } from '../season/types'
// ⭐ ROUND 38 #7b – the decline read's four ingredients, every one of them already this engine's own:
// her career's resolved curve (`ageCurveOf`, NOT the shipped constant), what a week past the peak
// costs her (`declineFactor`), and the body-share the ending itself reads (`physicalMean`).
import { ageCurveOf, ageFactor, coachMaintenanceSeasonPct, declineFactor, physicalMean, reachableHeadroomShare, SKILL_KEYS, trainFactor } from '../development'
import type { AgeCurveBounds } from '../development'
// ⚠ `ending.ts` IMPORTS ONLY `./kidLife` AND THE PROTOCOL'S TYPES, so this runs one way exactly as
// `./masseur` and `./business` above do. `world/college.ts` reads the same constants the same way.
// ⚠ ROUND 39 #13a – `ENDINGS` left this file with the 0.55 stop: the coach's sentence now ends at
// `COACH_BODY_END_SHARE` (see the constant), and nothing else here reads the endings config.
// ⚠⚠ ROUND 40 #14b – AND IT IS BACK, FOR THE OTHER END AND FOR NOTHING ELSE. `lastWinterIn` below
// walks to `ENDINGS.lastOfferPeakShare` and gates on `ENDINGS.askFromAgeYears`: the two numbers that
// define the winter the question runs out. The coach's own sentence still ends at
// `COACH_BODY_END_SHARE` – #13a's split is untouched, and the import is a READ of the endings dial,
// never a second home for it.
import { ENDINGS } from '../ending'
import { LADDER_LABEL, LADDER_TRACKS } from '../../shared/protocol'
// ⚠ `Snapshot` IS IMPORTED FOR TWO RETURN TYPES AND FOR NOTHING ELSE (F-06, 26.09). `coachBilling`
// and `coachEdgeView` restated `Snapshot['coachBilling']` / `Snapshot['coachEdge']` member for member
// – 17/17 and 9/9 – and now read the wire shape itself, so a member added to either one can only be
// added once. Type-only, erased at build; the protocol imports nothing back.
import type { CoachEdgePlacement, CoachMarketRow, CoachTier, HandoverBaseBand, HouseholdWeekly, KitOfferTerms, PlayerProfile, Snapshot } from '../../shared/protocol'
import { managerCommissionCents, parentIncomeForWeekCents } from '../economy'
import { activeKitDeal, coachBandAskId, coachBandAskOf, kitTravelShare, raiseStaffAsk, staffAskId } from '../offers'
import { agreedRateCentsFor, coachEnteredBand, marketLabourCentsFor, restampCoachDeal, skillSum } from './coachDeal'
// ⭐ ROUND-21 #2: the ONE fare definition, read rather than re-derived - see `coachTravelFareFor`,
// which lives beside it in world/sponsors.ts. sponsors.ts imports nothing from this module, so this
// runs one way exactly as `../offers` above does.
import { coachTravelFareFor, supportedTravelCents, travelCostFor } from './sponsors'
// ⭐ ROUND-28 #8 – the other two seats the household's week has to know about. Both are leaves that
// import nothing from this file (masseur: economy/condition/ledger/constants/ladder/college/bookings;
// shop: economy/calendar/ladder/endings/ledger/money), so there is no runtime cycle to make here.
import { masseurWeeklyCents } from './masseur'
// ⭐ v76, the psychologist's year (wave 5 T2) – THE THIRD SEAT THE HOUSEHOLD'S WEEK HAS TO KNOW
// ABOUT, and this line is what the block below predicted («A PSYCHOLOGIST joins as one more line in
// this list and nothing else moves»). Same leaf discipline as the masseur beside it – it imports
// economy/ledger/constants/ladder/college/bookings and nothing from this file – so there is no
// runtime cycle to make here either.
import { psychologistWeeklyCents } from './psychologist'
// ⭐⭐⭐ v80, WAVE F2 – the third seat's weekly quote, from the leaf that owns it (the masseur's and
// the psychologist's own arrows, one seat on).
import { sparringWeeklyCents } from './sparring'
// ⚠ REPOINTED AT THE LEAF AT ROUND 29 #5 – same functions, same behaviour. `world/assets.ts` holds
// the shelf's pure reads and `world/shop.ts` re-exports them, so this is a shorter path to the same
// symbols and not a change: this file only ever asked the shelf questions.
import { assetWorthCents, ownedAssets, shopItem, weeklyAssetUpkeepCents } from './assets'
// Round 29 part four P7 – the businesses' one arithmetic; the till banks the same two functions.
import { academyWeeklyIncomeCents, merchFamilyWeeklyIncomeCents } from './business'
import { addEvent, seasonIndexOf, seasonStartWeek } from './ledger'
// ⚠ `kidAgeExact` AND NOT `ageAtWeek` FOR THE DECLINE GATE. The roster's band is birth-month-free on
// purpose (see the header); the CURVE is not – `phaseGrowth.ts` hands `growWeek` her exact age, so
// the week her growth stops and the week this module says it stopped have to be the same week.
import { ageAtWeek, kidAgeExact, START_AGE_YEARS } from './age'
// ⭐ HER BIRTH BUILD, RE-DERIVED, and three readers need it: `handoverRoomBand` measures how big her
// room is (`potential - born`), `realisedShare` - round 34 #2b - measures how much of it she has
// FILLED over a career, and `handoverRealisation` - round 40 #4 - measures how much of it the nine
// years of her childhood filled; in all three, the skill she was born with is not an achievement.
// Pure and seed-only (`startingSkills` ignores its profile argument), and `engine/radar.ts` already
// re-derives it at snapshot time for exactly the same reason: it is cheaper than a stored field and
// it cannot go stale. `player.ts` imports nothing from this module, so this runs one way.
// ⚠ `withHeadStart` COMES WITH IT, and only `handoverRealisation` needs it: the childhood starts from
// the HEAD-STARTED build (`createWorld`), so subtracting anything else would bill the parent for her
// birth month. See that function's own note.
import { startingSkills, withHeadStart } from './player'
import { activeLadderOf, bookClosedTo, hasOutgrown, kidLadderRank, kidPoints, tierOpenFor } from './ladder'
import type { WorldState } from '../world'
import { guardNotEnded } from './endings'
// ⭐ ROUND 51 №8 – the one reader of «the parent asked her coach why» (see `coachReadingOpened` below).
import { coachRealViewedSince } from './lifeBeat/smallTalk'
import { COACH_CHANGE_KEY, coachSinceWeek } from './coachStint'
// ⭐ RU-23 (11.10) – THE ROOM AND DECLINE NOTES ARE CopyRefs NOW (class (b): assembled at snapshot time off the decline read, never stored), and the English the screens always showed is the ref
// rendered under the source locale – `knock.ts`' own precedent – so a string and its translation cannot drift. The branches, the thresholds and the words are untouched; nothing here draws.
import { cp, isCopyRef, renderCopyRef, SOURCE_LOCALE, type CopyRef } from '../../shared/i18n'

/** the English of a ref – the snapshot still carries the string beside it */
const en = (c: CopyRef): string => renderCopyRef(c, { locale: SOURCE_LOCALE })

/** ⭐ RU-23 – A NOTE'S ENGLISH, '' where the engine has nothing to say (`null`): the string every one of the three notes always was, read off the ref that carries the decision. */
export function coachNoteText(ref: CopyRef | null): string {
  return ref === null ? '' : en(ref)
}

// --- THE COACH MARKET (v23) --------------------------------------------------------------------

/** The coach a career OPENS with, from the rung onboarding chose.
 *
 *  `self` means nobody: the parent is on the court, and there is no id to store. Otherwise it is
 *  the coach at that rung who suits her game best, cheapest first among equals - which is what a
 *  parent walking into an academy and naming a budget actually gets. Pure: the roster is derived
 *  from the seed and nothing is drawn on the main stream. */
export function openingCoachId(seed: string, profile: PlayerProfile): string | null {
  if (profile.coachTier === 'self') return null
  return bestFitCoachAt(seed, START_AGE_YEARS, profile.coachTier, profile.playStyle)?.id ?? null
}

/** The friendly's coach rate for one week of THIS world - a thin read of the pure rule in
 *  engine/coach.ts, so the planner sheet and the engine quote the same number. */
export function practiceCoachRateFor(world: WorldState, week: number): number {
  return practiceCoachRateCents(world.seed, ageAtWeek(week), world.coachId, world.profile.playStyle)
}

/** THE HIRE, and it is deliberately cheap to do: no signing fee, no notice period, effective from
 *  the next weekly bill.
 *
 *  Whether swapping coach mid-season should COST something is an open question the spec raises
 *  (§5 - "a free swap makes the choice weightless") and not one this slice answers, so the command
 *  is built to take a fee later without changing shape: the refusals live here in one place, and
 *  the only mutation is the id.
 *
 *  ZERO RNG on any stream - the roster is a derivation and the id is a string. The frozen MAIN
 *  capture cannot move, and neither can the week's own bill until the week actually turns.
 *
 *  `null` fires the parent back onto the court, which must always be allowed: a family that cannot
 *  pay has to be able to stop paying. */
/** ⭐ THE ELITE GATE'S CURRENCY, re-ruled 14.09 (the owner, on T13's own measurement): «"берёт
 *  игроков с результатами" — это про КАРЬЕРУ, а не про неделю». `kidPoints` is a rolling 52-week
 *  best-6 over a pruning ledger, so it DECAYS – measured over 400-week walks, every career ends at
 *  0 domestic points and the shipped gate refused the `pro` fixture ($4.9M banked) an Elite coach.
 *  The standing is therefore the career's HIGH-WATER, two arms, both one-way:
 *    * `peakDomesticPoints` – banked in `recomputeKidRank`, the never-decaying max of the same
 *      fold the live number comes from (one currency, one exchange rate);
 *    * the W-professional door – `activeLadderOf === 'wta'` is the never-pruned mark the masseur's
 *      own unlock reads («the gate can never close behind a layoff or a pruned window», the house
 *      one-way-door doctrine this gate violated as shipped). It answers as the BAR itself, not a
 *      bigger number, so a shortfall can never print a negative and a migrated professional (whose
 *      backfilled peak is honestly 0) walks through the door her career already opened.
 *  `coachHireable`/`eliteGateShortfall` keep their signatures and their meaning – what changed is
 *  WHICH number is her standing, and all three surfaces (row state, hire refusal, screen lock)
 *  inherit it through the same two functions, so the one-story doctrine holds untouched. */
export function eliteGateStandingOf(world: WorldState): number {
  const live = kidPoints(world, 'domestic')
  const peak = Math.max(live, world.peakDomesticPoints ?? 0)
  return activeLadderOf(world) === 'wta' ? Math.max(peak, ECONOMY.coach.eliteGate.minPoints) : peak
}

export function hireCoach(world: WorldState, coachId: string | null): void {
  // ⚠ W2-ENDINGS: the career must still have a next week. The engine re-validates every command
  // because the worker is not the gate - a tab left open behind the epilogue must not be able to
  // spend money for a girl who has retired.
  guardNotEnded(world)
  if (coachId === null) {
    if (world.coachId === null) return
    world.coachId = null
    world.physioActive = false
    addEvent(world, {
      week: world.week,
      type: 'info',
      // ⚠ NOW KEPT, AND TAGGED (skills-radar). Both arms of this command are the moment a coaching
      // arrangement CHANGED, and the radar's "weeks together" is derived from exactly that moment
      // (coachSinceWeek) rather than from a new persisted field. A pruned release event would let a
      // fired coach go on lending his read to the parent who replaced him. Bounded by construction:
      // one row per hire, and a career has a handful.
      keep: true,
      milestoneKey: `${COACH_CHANGE_KEY}${world.week}`,
      text: 'You are coaching her yourself again. The weekly bill is court time only.',
      c: cp`You are coaching her yourself again. The weekly bill is court time only.`,
    })
    // ⭐ v82 – AND THE CONTRACT GOES WITH HIM. `settleCoachDeal` clears it when there is nobody on
    // the payroll, so a re-hire strikes a new deal at today's market rather than silently inheriting
    // the old man's figure. ⚠ The CHEMISTRY does not reset with it, deliberately and by its own
    // ruling («leaving pauses, it does not reset») – what is forgotten here is a price, not a
    // relationship.
    settleCoachDeal(world)
    return
  }
  const coach = coachById(world.seed, ageAtWeek(world.week), coachId)
  if (!coach) throw new Error('No such coach')
  if (world.coachId === coach.id) return
  // ⚠ DOMESTIC, and the merge with the two ladders is why this now has to say so out loud. The
  // gate's threshold (ECONOMY.coach.eliteGate.minPoints = 150) was written as "national-tier
  // eligibility" - it IS TIERS.national.enterPointBand[0] - so the domestic table is the one that
  // preserves its meaning. Reading ITF points here would also make the Elite rung strictly
  // downstream of money (no international travel, no ITF points, no Elite coach ever), which is the
  // opposite of the "earned rather than bought" shape the owner asked the gate for.
  const short = eliteGateShortfall(coach, eliteGateStandingOf(world))
  if (short !== null) {
    throw new Error(`${coach.name} only takes players with results – ${short} more ranking points`)
  }
  world.coachId = coach.id
  world.physioActive = coachIncludesPhysio(coach.tier)
  addEvent(world, {
    // ⚠ THE EVENT IS WRITTEN BEFORE THE DEAL IS SETTLED, and the order is load-bearing rather than
    // incidental: `settleCoachDeal` dates the contract from `coachSinceWeek`, which reads the tag
    // this very row carries. Settling first would date the deal from the PREVIOUS arrangement.
    week: world.week,
    type: 'info',
    keep: true,
    // See the release arm above: the tag is what makes "when did this partnership start" a read
    // over the ledger instead of a persisted field and a migration.
    milestoneKey: `${COACH_CHANGE_KEY}${world.week}`,
    text: `${coach.name} is her coach now – ${COACH_TIER_LABEL[coach.tier]} tier.`,
    c: cp`${coach.name} is her coach now – ${COACH_TIER_LABEL[coach.tier]} tier.`,
  })
  // ⭐⭐ v82 – AND THE FIGURE IS WRITTEN DOWN (round 42 #51). It is the market's own quote at this
  // moment, which is the number the card the player just pressed was showing – so the HIRE PRICE is
  // unchanged by this item and round 42 #42's «the cost shows, the hire is never refused» is
  // untouched. What changes is that from the next weekly bill onward it is a figure two parties
  // agreed rather than one the till re-derives.
  settleCoachDeal(world)
}

// ⭐ ROUND 52 F1 – `COACH_CHANGE_KEY` and `coachSinceWeek` MOVED to `./coachStint` (a leaf the life-beat hub can reach; see
// that file's header). Imported above; every reader below is unchanged.

/** ⭐⭐⭐ ROUND 51 №8 (14.10) – HAS THE PARENT OPENED THE READING OF HER COACH'S CHEMISTRY? Yes exactly
 *  when, in the stint that is running now, they answered her «is my coach actually good» (small talk
 *  `coach-real`) with «a good coach explains what they're changing» – the `view` answer, which is the
 *  parent deciding to find out.
 *
 *  The owner, 14.10, after being told the question was only a question: «вот жаль, что не привязан,
 *  потому что после такого очень хочется и мне понять "а он ок или не ок" и как-то хочется это сделать».
 *
 *  ⚠ DERIVED, NEVER STORED. The answer is on the `lifeLog` row already and the log is never pruned, so
 *  the fact is a read: no schema key, no migration, no draw on any stream.
 *  ⚠ THE STINT IS `coachSinceWeek`, NOT `coachDeal.agreedWeek` – a signed raise re-strikes the deal at a
 *  new week without changing the coach. A coach hired or released after the answer closes the reading
 *  again (`coachRealViewedSince` has the week arithmetic): the answer was about the person she had then.
 *  ⚠ NOBODY EMPLOYED IS FALSE – the parent on the court has no pair to read. */
export function coachReadingOpened(world: WorldState): boolean {
  return world.coachId !== null && coachRealViewedSince(world, coachSinceWeek(world))
}

/** ⭐⭐⭐ ROUND 51 №8 – THE ONE READER OF A COACH'S CHEMISTRY FOR A WORLD. Both surfaces that print the
 *  figure – the coach card's ring (`coachMarket` below) and the season wrap-up's coach letter
 *  (`staffLetters.ts`) – call THIS and never `chemistryReading` directly, so «what the ring shows» and
 *  «what the letter says» cannot part: a second predicate for «is the figure allowed» is exactly the
 *  parity defect (an engine verdict restated by a surface) the house keeps paying for.
 *
 *  `chemistryReading` still decides readability by the pair's own bar. THE ONLY THING THIS ADDS is that
 *  an opened reading (`coachReadingOpened`) shows the CURRENT coach's pair below that bar: the real
 *  number, however small. It never opens another coach's pair, and an absent pair stays `null` even when
 *  opened – there is nothing to read. */
export function chemistryReadingFor(world: WorldState, coachId: string): number | null {
  const pair = world.coachPairs?.[coachId]
  if (pair === undefined) return null
  if (coachId === world.coachId && coachReadingOpened(world)) return pair.chem
  return chemistryReading(pair, world.seed, coachId)
}

// =================================================================================================
// ⭐⭐⭐ v82 – THE AGREED FEE, AND THE ANNUAL ASK (round 42 #51, ruled 17.09 in round 44)
//     docs/specs/the-coachs-raise-2026-09.md
// =================================================================================================
//
// THE OWNER'S TWO SENTENCES. On the silent re-pricing: «мне кажется это не корректно». On the fix:
// «"зафиксировать при найме и пусть просит, как массажист" – верно». And on what the ask must read,
// from #51 itself: «может такое быть, что всего с 1 титулом в сезон тренер будет требовать 15%?
// Кажется, что самого факта такого единственного титула маловато, нужна какая-то общая оценка
// прогресса».
//
// ⚠ THE MARKET GOES ON FLOATING AND THAT IS CORRECT – the task's own fence, and the design's. What a
// NEW coach costs is a fact about the market and her standing, so every row of `coachMarket` below
// still quotes `bandedRateCents`. What stops floating is the fee of a man ALREADY on the payroll,
// and `coachMarket`'s `current: true` row reads the deal for exactly that reason: the card for the
// man she has must not contradict the bill she is charged for him.

/** WHAT HIS LABOUR WOULD COST TODAY IF SHE WERE HIRING HIM NOW – the market's own quote, and the
 *  CEILING an ask may climb to.
 *
 *  ⭐⭐ THE OWNER'S «ceiling = the rank band», AND IT IS THE SCENE ROUND 42 #19 DEFERRED IN WRITING.
 *  `retainerBandByRank`'s own comment says «what ships here is the arithmetic; the scene is its own
 *  item» – so the band stops re-pricing a fee that is already agreed and becomes the room that fee
 *  may be asked upward into as she climbs. Three things open room: her ranking crossing a band, her
 *  AGE crossing one of `coachAgeBand`'s two steps (a coach of a nineteen-year-old professional is
 *  paid more than a coach of a fifteen-year-old, and the rate table says so in three rows), and
 *  nothing else.
 *
 *  ⚠ AND IT IS WHAT MAKES THE WHOLE CHANGE SAFE ON A LIVE SAVE: the billed rate is
 *  `min(agreed, this)`, so it can never exceed what the shipped till was already charging. The fix
 *  can lower a family's payroll and cannot raise it. Zero draws. */
export function coachMarketLabourCents(world: WorldState, coach: Coach): number {
  // ⭐ ROUND 53 – the arithmetic lives in `world/coachDeal.ts` (`marketLabourCentsFor`) so the sparring cap
  // can read the coach's week without an import cycle; this name is the one the rest of the engine knows.
  return marketLabourCentsFor(world, coach)
}

/** THE HOURLY RATE THE TILL BILLS AND THE CARD QUOTES for the man she actually has – the court at
 *  today's price plus the labour that was agreed.
 *
 *  ⚠ THE FALLBACK IS THE SHIPPED DERIVATION AND IT IS NOT DEAD CODE. A world with no deal yet (a
 *  hand-built probe, a save between its migration and its first tick) bills exactly the cents it
 *  always billed, which is what makes `settleCoachDeal` free to run late rather than urgently. The
 *  same guard covers a deal left behind by a coach who is no longer hired.
 *
 *  ⚠ CLAMPED AT THE MARKET'S OWN QUOTE, so an agreed fee can never be dearer than hiring the same man
 *  today would be – the ceiling stated once, here, rather than trusted to the ask alone. It is the
 *  identity whenever the ask has done its clamping properly, and it is the thing that makes the
 *  property above true of the BILL rather than only of the negotiation. Zero draws. */
export function coachRateCents(world: WorldState, coach: Coach): number {
  // ⭐ ROUND 53 – one spelling, in the leaf (`agreedRateCentsFor`, world/coachDeal.ts), for the reason above.
  return agreedRateCentsFor(world, coach)
}

/** ⭐ THE HANDSHAKE – write down what was agreed, and take the marks the next ask is judged against.
 *
 *  Idempotent and cheap: it returns immediately unless there is a coach with no matching deal, so
 *  `hireCoach` and the weekly till can both call it without either having to know the other does.
 *  `labour` is the market's own quote at this moment, which is the number the card showed the player
 *  when he pressed – the hire price is UNCHANGED by this item, and that is deliberate: round 42 #42
 *  ruled «the cost shows, the hire is never refused», and a card quoting one figure while the ledger
 *  charged another would break it from the other side.
 *
 *  ⚠ `agreedWeek` IS `coachSinceWeek` AND NEVER `world.week`, which is the one line that lets a
 *  MIGRATED career keep its history. A family that has had the same man for three years gets a deal
 *  dated from the hire the ledger remembers, so his first anniversary arrives on the schedule it
 *  always had rather than three years late. ⚠ The MARKS are today's, because today is all a
 *  migrating save can honestly know – stated here rather than discovered by a later reader wondering
 *  why the first ask after an upgrade reads a short year.
 *
 *  ZERO DRAWS on any stream. */
export function settleCoachDeal(world: WorldState): void {
  const coach = coachById(world.seed, ageAtWeek(world.week), world.coachId)
  if (!coach) {
    // ⚠ A RELEASE CLEARS THE CONTRACT. There is nobody to have one with, and a stale deal left
    // lying about is how a re-hire would silently inherit a fee nobody agreed to for THIS man.
    world.coachDeal = null
    return
  }
  if (world.coachDeal?.coachId === coach.id) return
  restampCoachDeal(world, coach.id, coachMarketLabourCents(world, coach), coachSinceWeek(world))
}

/** ⭐ THE RESULTS CHANNEL, BANKED – wave F1's own per-match residual against the odds ring, summed
 *  for as long as this fee has stood.
 *
 *  Called from `world/form.ts`'s weekly pass with the residuals it has ALREADY computed, so there is
 *  one derivation of «what she did against expectation» in the engine and not two. ⚠ It is banked
 *  rather than re-derived at the ask because `formResidualsOf` reads the event feed and the feed
 *  prunes at 400 rows: a year of a busy career does not survive that window, so a derived answer
 *  would shrink on exactly the careers this component is about.
 *
 *  ⚠ NO CLAMP AND NO DECAY, unlike `world.form` itself. Form is a STOCK that reverts to neutral, so
 *  a girl who beat her odds all year reads 0 at the anniversary; this is the FLOW, and the flow is
 *  what a year's work was worth. Zero draws. */
export function bankCoachResidual(world: WorldState, residuals: readonly number[]): void {
  if (residuals.length === 0) return
  const deal = world.coachDeal
  if (!deal || deal.coachId !== world.coachId) return
  // ⚠⚠ 23.10 – QUANTISED TO A MILLIONTH, FOR THE PLATFORM LAW. Each residual is `won − p` with `p` from
  // the closed form's `Math.pow`, and V8's transcendentals differ by a last ulp between arm64 and x64
  // builds (tests/i18n-l3-7-twin.test.ts, «TWO PLATFORM FAMILIES»). Summed raw into a PERSISTED field,
  // one ulp (9e-16 at week 36 of the frozen 25k · middle · grinder career, the only leaf that differed)
  // walks into the save, the next week's maths and finally a different point – the CI runner's
  // coach-travel hashes went red on 22.10 with every Mac green. A millionth is a thousand times finer
  // than anything `residualPart` (÷ form.max, clamped to 1) can show, and both families now bank the
  // same number. Zero draws, nothing read differently by anyone.
  deal.residualSince = Math.round((deal.residualSince + residuals.reduce((a, b) => a + b, 0)) * 1e6) / 1e6
}

/** ⭐⭐⭐ THE PROGRESS SCORE, `[0, 1]` – his own «общая оценка прогресса», and the four components are
 *  #51's own list.
 *
 *  ⚠⚠ EVERY REFERENCE EACH COMPONENT DIVIDES BY IS A FIGURE THE GAME ALREADY STATES OUT LOUD, and
 *  that is a design constraint rather than an accident. A component with a private normaliser is a
 *  dial nobody can argue with, and four of those would have made the score untunable – so the only
 *  fitted numbers in this mechanic are `ECONOMY.coach.raise.weights`, and the corridor's ends are the
 *  owner's own.
 *
 *  Pure, and ZERO DRAWS on any stream. */
export function coachProgressScore(world: WorldState): number {
  const deal = world.coachDeal
  if (!deal) return 0
  const w = ECONOMY.coach.raise.weights
  const clamp01 = (x: number): number => (Number.isFinite(x) ? Math.max(0, Math.min(1, x)) : 0)

  // 1. RANK MOVEMENT – what the market itself prices (#51's own phrase).
  //
  // ⚠ MULTIPLICATIVE, because a ranking ladder is: #400 -> #200 and #20 -> #10 are the same year's
  // work and a linear reading would hand the junior the whole component for free. `rankHalving = 2`
  // is argued rather than fitted – there is no free parameter in «twice as good».
  // ⚠ AND `null` IS NOT A ZERO ON EITHER SIDE. Unranked -> ranked is FULL MARKS: entering the
  // professional table at all is a bigger move than any climb inside it, which is the same judgement
  // `coachRetainerBand` makes when it returns the identity for `null`. Ranked -> unranked is 0, and
  // it is 0 rather than negative because he never asks for less.
  const rankNow = kidLadderRank(world, 'wta')
  const rankPart =
    deal.markWtaRank === null
      ? rankNow === null
        ? 0
        : 1
      : rankNow === null
        ? 0
        : clamp01(Math.log(deal.markWtaRank / rankNow) / Math.log(ECONOMY.coach.raise.rankHalving))

  // 2. REALISED DEVELOPMENT AGAINST REMAINING HEADROOM – «literally the coach's job».
  //
  // ⭐⭐ THE REFERENCE IS HER OWN CLOCK AND NOT A CONSTANT. She has `declineStart - age` years in
  // which her headroom can still be taken (`ageFactor` returns exactly 0 past it), so the share that
  // is ON PACE for one of those years is `1 / yearsLeft` and anything above it is ahead of pace. A
  // career whose decline has begun scores an exact 0 here, which is the honest reading rather than a
  // harsh one: there is no development left to have realised, and `world/phaseGrowth` says so.
  const bounds = ageCurveOf(world.ageCurve, world.careerTotals?.weeksLostToInjury ?? 0)
  const yearsLeft = Math.max(0, bounds.declineStart - ageAtWeek(world.week))
  const headroomAtMark = Math.max(0, deal.markPotential - deal.markSkills)
  const realised = headroomAtMark > 0 ? (skillSum(world.skills) - deal.markSkills) / headroomAtMark : 0
  const devPart = yearsLeft <= 0 ? 0 : clamp01(realised * Math.max(1, yearsLeft))

  // 3. TITLES, WEIGHTED BY TIER – «as a component rather than the trigger», which is the whole of his
  // correction to the first draft.
  //
  // ⚠ THE WEIGHT IS THE RUNG'S OWN PLACE IN `TIER_LADDER` and never a second table: a Slam is 16/16
  // and a J30 is 4/16, so a Slam is worth four J30s and the ratio moves with the ladder rather than
  // with a constant somebody would have to remember to edit. `trophiesByTier` stores the WEEK each
  // title was won, so the window is a filter and nothing has to be banked.
  // ⚠ CAPPED AT 1 LIKE EVERY OTHER COMPONENT, and at weight 0.15 that caps ONE ordinary title's
  // contribution at well under a point of the corridor – «одного титула маловато» made arithmetic.
  let titleWeight = 0
  for (const [tier, cabinet] of Object.entries(world.trophiesByTier)) {
    const rung = TIER_LADDER.indexOf(tier as TierId)
    if (rung < 0) continue
    for (const week of cabinet?.titles ?? []) {
      if (week > deal.agreedWeek) titleWeight += (rung + 1) / TIER_LADDER.length
    }
  }
  const titlePart = clamp01(titleWeight)

  // 4. ⭐ THE RESIDUAL AGAINST EXPECTATION – #51 calls it «the fourth and best», and the reason is
  // its own: «a coach who got more out of her than the odds said is exactly the one who should ask».
  // It is the only component that cannot be earned by a season that was always going to happen.
  //
  // ⚠ THE REFERENCE IS `ECONOMY.form.max` – the top of the scale the residuals are denominated on,
  // so «a full form scale's worth of beating the ring, banked over the year» is full marks. Another
  // figure the game already states.
  const residualPart = clamp01(deal.residualSince / ECONOMY.form.max)

  return clamp01(w.rank * rankPart + w.development * devPart + w.titles * titlePart + w.residual * residualPart)
}

/** IS THIS THE WEEK HE ASKS – the week the arrangement's own year turns.
 *
 *  `masseurRaiseDue`'s shape, asked of a seat whose clock is a persisted week rather than a sum over
 *  ledger rows, which makes it the simpler of the two: the anniversary is exact arithmetic on
 *  `agreedWeek` and there is no re-hire week that could double-fire. ⚠ Week 0 is not an anniversary –
 *  `served > 0` – so a career that opens with a coach is not asked for a raise before it has played
 *  a match. Pure, zero draws. */
export function coachRaiseDue(world: WorldState): boolean {
  const deal = world.coachDeal
  if (!deal || deal.coachId !== world.coachId) return false
  const served = world.week - deal.agreedWeek
  return served > 0 && served % WEEKS_PER_YEAR === 0
}

/** ⭐⭐⭐ THE ASK, AS A LETTER (ROUND 45 #3b, owner 02.10) – on the anniversary week this writes ONE open staff
 *  letter (`raiseStaffAsk`: the sponsor letters' four-week window, two doors) quoting the hourly rate she is
 *  billed now and the one he asks for. NOTHING MOVES UNTIL THE PARENT SIGNS: `acceptOffer` re-strikes the
 *  deal (`settleCoachRaise`, world/coachDeal.ts – the same single stored fee `coachRateCents` bills and the
 *  card quotes), and a decline or a lapse leaves the fee exactly where it was and writes nothing else.
 *  Nobody leaves and nobody is punished: the 17.09 «no third branch» ruling, kept by the owner on 02.10.
 *
 *  ⚠⚠ SUPERSESSION NOTE – THE 02.10 RULING OVER ROUND 42 / 43. Until round 45 this applied ITSELF: it
 *  re-struck the deal at the asked figure and wrote one `info` feed row («… has asked for more after a
 *  year together – $X an hour becomes $Y»). That AUTOMATIC rise and its notice are RETIRED. The owner:
 *  «тренер тоже вполне может просить повышения – с удачных лет по-больше, с неудачных по-меньше, как и все
 *  остальные». ⚠ THE SIZE IS UNCHANGED, which is what makes the conversion value-neutral on a year the
 *  parent accepts: the corridor below (`coachAskFraction` over `coachProgressScore`, 5–15%) was ALREADY the
 *  floating fork – a better year asks for more, a flat one for the floor – so the coach keeps his own
 *  step, and the three seats that had a flat 4% get theirs from `staffRaiseStep` (world/staffRaise.ts).
 *
 *  ⚠⚠ HE NEVER ASKS FOR LESS, AND THIS FUNCTION IS WHERE THAT IS TRUE. `coachAskFraction` has a
 *  FLOOR of 5% and no negative arm at all, and the write below is gated on `next` clearing that floor
 *  – so the two ways a fee could fall (a bad year, and a ceiling that has dropped because she left a
 *  band) both resolve to «nothing happens». The downward half of the old silent re-price is deleted
 *  rather than lettered, which is the owner's ruling: a contract that falls because she had a quiet
 *  season is the thing he called incorrect.
 *
 *  ⚠ NO ROOM MEANS NO LETTER. When the market's own quote for the same man has not moved, there is
 *  nothing to ask for and nothing is written – no letter, no state, no re-stamp. A paper that
 *  announced a raise of zero would be the screen inventing an event, and the anniversary simply comes
 *  round again next year.
 *
 *  ⚠ THE LETTER'S WORDS ARE **DRAFTS** (invariant 4): R45-S23..S27 in docs/rounds/round-45.md, the staff
 *  letter's shape with the unit «an hour». They carry no masculine pronoun – R15-7's standing order, which
 *  `tests/coach-voice.test.ts` enforces on every engine literal a player can read.
 *
 *  ZERO DRAWS on any stream. */
export function resolveCoachRaise(world: WorldState): void {
  if (!coachRaiseDue(world)) return
  const deal = world.coachDeal
  if (!deal) return
  // ⭐ ONE LETTER PER SEASON, idempotent on its id – and the key is the SEASON OF THE ANNIVERSARY, never
  // «years since the deal»: a signed raise re-dates the deal (`settleCoachRaise`), so a years-served count
  // restarts at 1 every time and `staff-ask-coach-1` would collide with last year's paper, which is never
  // pruned. Two anniversaries of one contract are 52 weeks apart, so they always fall in different seasons,
  // and one coach's second anniversary can never reach a season a previous coach's already used.
  const year = seasonIndexOf(world.week)
  if (world.offers.some((o) => o.id === staffAskId('coach', year))) return
  const coach = coachById(world.seed, ageAtWeek(world.week), deal.coachId)
  if (!coach) return
  const ceiling = coachMarketLabourCents(world, coach)
  const asked = Math.round(deal.labourCents * (1 + coachAskFraction(coachProgressScore(world))))
  const next = Math.min(asked, ceiling)
  // ⚠⚠ AND AN ASK SMALLER THAN HIS OWN FLOOR IS NOT AN ASK – the corridor's bottom end is a
  // CONDITION on coming to the table and not merely a clamp on the arithmetic. Measured before this
  // line existed: 14.4% of the asks that fired were under 5% because the ceiling had left less room
  // than that, which is a letter announcing a raise of half a per cent and a corridor the owner named
  // being missed on the low side by the feature's own model.
  //
  // ⭐ NOTHING IS LOST BY WAITING, which is the reason this is a gate rather than a rounding. The
  // ceiling is `market labour at her standing`, it does not fall back when an ask is skipped, and the
  // room it leaves ACCUMULATES – so a year that could only have bought 2% is followed by an
  // anniversary that can buy more. He asks when there is something worth asking for.
  //
  // ⚠⚠ `Math.ceil` AND NOT `Math.round`, AND A TEST FOUND THE DIFFERENCE RATHER THAN A REVIEW.
  // `Math.round(labour * 1.05)` is the nearest integer to the floor and can sit BELOW it: at
  // `labour = 1109` it is 1164, and `1164 / 1109 - 1` is **4.9955%** – an ask outside the corridor the
  // owner named, by a rounding, on a row that would have announced itself as a raise. The ceiling is
  // the smallest integer that is genuinely at or above 5%, so the corridor holds on the cents rather
  // than approximately. `tests/round42-coach-raise.test.ts` §F4 is the case that caught it.
  if (next < Math.ceil(deal.labourCents * (1 + ECONOMY.coach.raise.askFloor))) return
  // ⚠ THE FIGURES ARE THE HOURLY RATE THE BILL IS BUILT FROM, not a weekly quote, because the weekly
  // number depends on the training dial and would go stale the moment the parent moved it. The court's
  // share is the same on both, so `toCents` is the rate she is billed now plus exactly the labour he asks
  // for (`before` is `court + labour`: the gate above guarantees the ceiling clears the labour, so the
  // billed rate is not clamped). Frozen on the paper at its arrival week.
  const before = coachRateCents(world, coach)
  raiseStaffAsk(world.offers, world.week, year, {
    seat: 'coach',
    seasonIndex: year,
    weeksServed: world.week - deal.agreedWeek,
    ask: { fromCents: before, toCents: before + (next - deal.labourCents) },
  })
}

/** ⭐⭐⭐ ROUND 53 №1 – THE BAND LETTER (docs/specs/coach-pay-ladder-2026-10.md §3.3; the owner, 21.10: «50–11
 *  тренер с письмом повышает цену … 1–10 еще дороже, но механизм остается»). The week she STANDS in a band her
 *  coach's contract was not struck in, he writes once: ×1.5 of his labour on entering #11–50, ×2.5 of his
 *  ORIGINAL labour on entering #1–10. The anniversary ask's own paper – the same Offer shape, window and two
 *  doors (`raiseStaffAsk` under `coachBandAskId`) – and the same signature write (`settleCoachRaise`).
 *
 *  ⚠ «ORIGINAL» IS HIS LABOUR DIVIDED BY THE BAND HE IS ALREADY PAID AT: the highest band letter this man has
 *  had SIGNED, else 1. So the #1–10 letter takes a man who signed ×1.5 to ×2.5 of the base (his anniversary
 *  rises in between travel with it, as they would on any fee), and a man who jumps straight from #60 to the
 *  top ten writes ONE letter, for ×2.5.
 *
 *  ⚠ NOT FOR A MAN HIRED IN THE BAND. His hire price was already the banded market (`coachRetainerBandOf`),
 *  so the contract's own mark (`markWtaRank`, taken at the handshake) is in the band and nothing is written.
 *  ⚠ CLAMPED AT THE MARKET, and no room means no letter (the anniversary's own floor): an ask under 5% is not
 *  an ask. Refusal – or a lapse, since only a signed letter is a signed letter – ends the arrangement at the
 *  season's end (`resolveCoachBandDeparture`). ⚠ THE LETTER'S WORDS ARE DRAFTS (invariant 4).
 *
 *  ZERO DRAWS on any stream. */
export function resolveCoachBandAsk(world: WorldState): void {
  const deal = world.coachDeal
  if (!world.coachId || !deal || deal.coachId !== world.coachId) return
  const live = coachRetainerBand(kidLadderRank(world, 'wta'))
  if (live <= 1) return
  if (coachRetainerBand(deal.markWtaRank) >= live) return
  let held = 1
  for (const o of world.offers) {
    const letter = coachBandAskOf(o)
    if (!letter || letter.coachId !== deal.coachId) continue
    if (letter.band >= live) return
    if (o.state === 'signed') held = Math.max(held, letter.band)
  }
  const coach = coachById(world.seed, ageAtWeek(world.week), deal.coachId)
  if (!coach) return
  const asked = Math.round((deal.labourCents / held) * live)
  const next = Math.min(asked, coachMarketLabourCents(world, coach))
  if (next < Math.ceil(deal.labourCents * (1 + ECONOMY.coach.raise.askFloor))) return
  const before = coachRateCents(world, coach)
  const year = seasonIndexOf(world.week)
  raiseStaffAsk(
    world.offers,
    world.week,
    year,
    {
      seat: 'coach',
      seasonIndex: year,
      weeksServed: world.week - coachSinceWeek(world),
      ask: { fromCents: before, toCents: before + (next - deal.labourCents) },
    },
    coachBandAskId(deal.coachId, live),
  )
}

/** ⭐⭐ ROUND 53 №1 – A REFUSED BAND LETTER ENDS THE ARRANGEMENT AT THE SEASON'S END (the owner, 21.10: «Отказ –
 *  уходит в конце сезона»). ⚠ THIS IS NEW, AND IT IS ONLY THE BAND LETTER'S: the anniversary ask's refusal
 *  still moves nothing and nobody leaves (the 17.09 «no third branch» ruling, kept 02.10) – the spec's «as the
 *  ordinary ask does» was checked and is not how the ordinary ask ends.
 *
 *  Derived from the paper alone, no state: on the first week of a LATER season than the one the letter was
 *  refused or lapsed in, if the man who wrote it is still the man on the payroll and was hired before it,
 *  he goes – the release command's own path, sentence and ledger row (`hireCoach(world, null)`). A re-hire of
 *  the same man afterwards is a new contract at the banded market, so his old paper cannot fire him twice.
 *  Called before the week's bill, so the family does not pay a week of the new season. ZERO DRAWS. */
export function resolveCoachBandDeparture(world: WorldState): void {
  if (!world.coachId) return
  const since = coachSinceWeek(world)
  const season = seasonIndexOf(world.week)
  const gone = world.offers.some((o) => {
    const letter = coachBandAskOf(o)
    if (!letter || letter.coachId !== world.coachId) return false
    // ⚠ A LAPSE IS A REFUSAL HERE: an `open` paper past its window has lapsed whether or not a sweep has
    // re-labelled it `expired` yet, and only a signed letter is a signed letter.
    const lapsed = o.state === 'expired' || (o.state === 'open' && o.deadlineWeek < world.week)
    if (o.state !== 'refused' && !lapsed) return false
    if (o.week < since) return false
    return seasonIndexOf(o.decidedWeek ?? o.deadlineWeek) < season
  })
  if (gone) hireCoach(world, null)
}

/** EVERY COMPETITIVE MATCH SHE HAS EVER PLAYED, off the two durable ledgers that already count them:
 *  the running season W-L counters (v10, incremented per kid match at finalizeTournament) and the
 *  per-season history rows (v14, appended at each wrap-up as those counters reset).
 *
 *  ⚠ NOT `world.events.filter(e => e.match)`. The event feed prunes at EVENTS_CAP, so her match
 *  records are a rolling window of roughly the last year and a half - measured on a busy career it
 *  holds 20-40 matches and oscillates rather than grows. The radar needs a count that can only go
 *  UP (see engine/radar.ts, axisEvidence): a confidence that fell because an old match aged out
 *  would re-thicken the fog on its own, which is exactly the shimmer the spec forbids.
 *
 *  Walkovers and medical withdrawals are absent by construction - they never reach finalize, so
 *  they were never counted, and she never took the court. Practice friendlies are absent for the
 *  same reason they are not evidence (R11-2): nothing was on the line. */
export function matchesEverPlayed(world: WorldState): number {
  return (
    world.seasonWins +
    world.seasonLosses +
    world.seasonHistory.reduce((sum, h) => sum + h.wins + h.losses, 0)
  )
}

/** THE COACH-TRAVELS-WITH-HER STANCE. Pure state, zero draws on any stream - it changes only what
 *  the arithmetic downstream of an unchanged pickInt does with the number it drew, so the frozen
 *  MAIN capture cannot move. Takes effect from the NEXT tick; this week's bill is already written.
 *
 *  ⚠ IT NO LONGER MOVES THE RETAINER (owner, 08.08). Until that wave the flag decided whether the
 *  weekly bill was charged on a competition week at all, which conflated travel with the retainer -
 *  see `coachWorksThisWeek` for the owner's own separation of the two. The retainer is unconditional
 *  and this flag means travel, and only travel.
 *
 *  ⚠⚠ ROUND-21 #2 - IT HAS A CALLER NOW, AND THAT IS THE WHOLE ITEM. Owner, 14.08, asking for the
 *  THIRD time: «Тренер всё ещё не едет на соревнования, как так? Уже 3й раз прошу сделать.» The
 *  mechanic was cancelled on 30.07 after three STAT versions of it were measured and all three failed
 *  (commit `77e08aa`), and round-20 #1 answered the second ask with an explanation instead of a
 *  build. Asking a third time overrules the cancellation - and what he asked for when asked what to
 *  build is not a fourth invisible bonus: «Присутствие в потоке и трансляции точно надо (если едет).»
 *
 *  SO WHAT THIS SWITCH BUYS IS PRESENCE, AND PRESENCE IS THE WHOLE OF IT HERE. He goes; it costs a
 *  second fare (`coachTravelFareFor`); and the tournament flow, the running commentary and the week's
 *  story all say so. NO STAT MOVES on this branch - the three that were tried are in the commit
 *  above, and re-measuring them on the rebuilt bench is a separate arm of the same wave. */
export function setCoachOnEventWeeks(world: WorldState, on: boolean): void {
  // ⚠ W2-ENDINGS: the career must still have a next week. The engine re-validates every command
  // because the worker is not the gate - a tab left open behind the epilogue must not be able to
  // spend money for a girl who has retired.
  guardNotEnded(world)
  if (world.coachOnEventWeeks === on) return
  world.coachOnEventWeeks = on
  addEvent(world, {
    week: world.week,
    type: 'info',
    // ⚠ NO PRONOUN FOR THE COACH (R15-7) – see the note on `coachLoadNote` below for the ruling.
    text: on
      ? 'Your coach travels to tournaments with her now – one additional fare per trip.'
      : 'Your coach no longer travels to tournaments – the work happens at home.',
    c: on
      ? cp`Your coach travels to tournaments with her now – one additional fare per trip.`
      : cp`Your coach no longer travels to tournaments – the work happens at home.`,
  })
}

/** ⭐ v49 – ...AND TO THE RUNGS THAT PAY HER NOTHING TOO. The nested half of the stance above, and a
 *  separate decision because it is a separate, more expensive one.
 *
 *  ⚠ IT IS THE PLAYER'S CALL AND THE ENGINE REFUSES NOTHING (owner, 15.08): «делаем тогда», and the
 *  model - «По мне игрок сам решает: есть деньги - едет тренер, нет - не едет, или едет, но быстрее
 *  банкротится.» The bench says what that costs (8/30 wealthy·elite and 15/30 middle·middle careers
 *  bankrupt, every one in the junior years - docs/specs/coach-travel-2026-08.md), so screen T warns
 *  before the first fare is charged and then does as it is told. A gate on the OUTCOME would be this
 *  engine overruling him on his own money.
 *
 *  ⚠ IT DOES NOT IMPLY THE FIRST SWITCH and does not turn it on. The fare reads both stances (the one
 *  gate, `coachTravelFareFor`), so this alone sends nobody anywhere - which is why the row on screen T
 *  is nested under the other one rather than standing beside it. Setting it with the first switch off
 *  is a stance recorded for the day it is turned on, exactly as the v24 stance is for a self-coached
 *  family. Pure state, zero draws on any stream. */
export function setCoachOnJuniorEvents(world: WorldState, on: boolean): void {
  // ⚠ W2-ENDINGS: the engine re-validates every command, because the worker is not the gate.
  guardNotEnded(world)
  if ((world.coachOnJuniorEvents ?? false) === on) return
  world.coachOnJuniorEvents = on
  addEvent(world, {
    week: world.week,
    type: 'info',
    // ⚠ NO PRONOUN FOR THE COACH (R15-7) – the roster puts a woman on every list by construction.
    text: on
      ? 'Your coach travels to junior and domestic tournaments too – one additional fare on trips that pay no prize money.'
      : 'Your coach stays home for junior and domestic tournaments – the additional fare is for the events that pay.',
    c: on
      ? cp`Your coach travels to junior and domestic tournaments too – one additional fare on trips that pay no prize money.`
      : cp`Your coach stays home for junior and domestic tournaments – the additional fare is for the events that pay.`,
  })
}

/** ⭐ ROUND-21 #2 - IS HE ON THE TRIP? The one predicate every presence surface reads, so the flow,
 *  the commentary, the week's story and the till can never disagree about whether he was there.
 *
 *  Two clauses and both are the stance stating itself: the switch is on, AND there is somebody to
 *  send. A self-coached family has no second seat to buy (`coachTravelFareFor` refuses the charge for
 *  the same reason), and a parent who is already in the car is not "travelling with her".
 *
 *  ⚠ IT DOES NOT ASK WHETHER THIS WEEK IS A COMPETITION WEEK, deliberately: every caller already
 *  knows it is - the flow is showing a tournament, the commentary is narrating a match, the week's
 *  story is captioning the drive home - and folding that question in here would make the predicate
 *  mean something different at each of them. Pure; zero draws. */
export function coachTravelsWithHer(world: WorldState): boolean {
  return world.coachOnEventWeeks && world.coachId !== null
}


/** WHAT THE COACH COSTS OVER A SEASON - one number, because since 08.08 there is only one.
 *
 *  ⚠ THE PAIR IS GONE AND SO IS THE 49-WEEK QUOTE, and the second half is a bug this wave found.
 *  The old shape returned `seasonOffCents` / `seasonOnCents` priced over `WEEKS_PER_YEAR -
 *  OFF_SEASON_WEEKS` = 49 weeks, on the reasoning that the off-season is unbilled for everyone. It
 *  is not: `resolveBaseCosts` runs on every tick and `coachWorksThisWeek` never asked about the
 *  off-season, so the coach has always billed all 52 - confirmed on the owner's save, where weeks
 *  205/206/207 cost $309/$329/$321. The quote was understating his real season by three weeks. It
 *  now prices exactly what the engine charges: every week of the year except the ones a booked
 *  holiday stands him down for.
 *
 *  ⚠ `eventWeeks` IS READ OFF THE SEASON SHE IS IN *OR* THE ONE SHE JUST PLAYED. `world.entries`
 *  empties when the calendar rolls, so a save taken in the off-season used to report 0 tournament
 *  weeks - the owner's own save did, at week 255. It is no longer load-bearing for the bill, but it
 *  is still shown, and a figure that silently reads zero for three weeks a year is worse than none.
 *
 *  Derived at snapshot time; persists nothing.
 *
 *  ⚠ THE RETURN TYPE IS THE WIRE'S OWN – `Snapshot['coachBilling']` SINCE F-06 (26.09). All 17
 *  members were declared here as well, identical to the snapshot's 17, each with its own
 *  docstring; the compiler caught a type drift in one direction only and never caught a DOC
 *  drift at all. The notes that hung off those members are kept below VERBATIM, which is also
 *  where the wire already sends readers for them: «see the note on `coachBilling` in
 *  `engine/world/coachMarket.ts` for the drift that cost, and why they are projected now».
 *
 *  **`weekRangeCents`** –
 *  ⭐⭐ U-03 (05.09 review) – WHAT A WEEK ACTUALLY LANDS AT, and what it is made of. Both were
 *  computed by MoneyScreen and ThisWeekScreen for themselves, from `seed` through `coachById`,
 *  `tierOf`, `facilityRateCents` and these two helpers - the third and fourth copies of an
 *  arithmetic that already runs here, and the copies had ALREADY drifted once: the comment above
 *  `ageAtWeek` in both screens records a December girl being quoted the development rate against
 *  a bill charged at the professional one for 49 weeks. Projected rather than re-derived, the
 *  screens cannot disagree with the till, because there is one arithmetic left.
 *  ⚠ `split.totalCents` is `weeklyCents` by construction (same call, same defaults) and is kept
 *  because a screen quoting the parts must quote the whole they add up to from the same object.
 *
 *  **`billedWeeks`** –
 *  the weeks of the coming year the retainer is actually charged for
 *
 *  **`onJuniorEvents`** –
 *  ⭐ v49: does he go to the rungs that pay her nothing too - the nested half of the stance.
 *
 *  **`travelFareCents`** –
 *  ⭐ ROUND-21 #2: WHAT SENDING HIM WOULD ADD over the trips she has actually booked this season,
 *  in cents. Zero when nothing is booked, and zero for a self-coached family - see
 *  `coachTravelFareFor`, which is the one definition this sums and the reason the row on screen T
 *  and the line on the till can never quote different money. Quoted whether the switch is ON or
 *  OFF, because it is the price of the decision rather than a receipt for one.
 *
 *  ⚠ GROSS SINCE 15.08, AND THAT IS THE FIX THIS FIGURE OWED THE SCREEN. It summed `travelCostFor` -
 *  HER fare, net of the academy scholarship and the brand's share - while the till charged his seat
 *  at the full price (`coachTravelFareFor`, and the owner's principle behind it). So the one family
 *  the number mattered most to was quoted less than it would pay. It reads the fare function itself
 *  now, which is the only way the two can never disagree again.
 *
 *  ⚠ 17.08 – AND "GROSS" IS NOW "WHATEVER THE FARE FUNCTION SAYS", WHICH IS WHY THIS FIGURE NEEDED
 *  NO CHANGE. A sponsor's travel share reduces his seat at the rungs that pay prize money, so the
 *  word above is no longer literally true - but the SUM was rewritten to read `coachTravelFareFor`
 *  rather than to re-derive a price, and that is exactly the property that made an amendment to the
 *  rule cost nothing here. The academy scholarship still never reaches it.
 *
 *  **`travelTrips`** –
 *  ...and how many trips that is, so the screen can say "over the 9 he would be on" rather than
 *  printing a season total with nothing to divide it by.
 *
 *  ⚠ TRIPS HE WOULD BE ON, NOT TRIPS SHE HAS BOOKED, since the fare gate. They are different
 *  numbers the moment a junior rung is on her card and he is not going to it, and a count that
 *  includes the trips the figure does NOT cover is the same lie in a different unit.
 *
 *  **`travelHerFareCents`** –
 *  ⭐ 15.08 – WHAT **HER** SEATS COST OVER THOSE SAME TRIPS, net of every cover she holds.
 *
 *  It exists because "twice the fare" stopped being true for the families it mattered to. His seat
 *  did not follow her covers, so for a girl on a scholarship the trip is her discounted seat plus
 *  his whole one - and the screen has to be able to print both figures rather than a multiple that
 *  is right only for a family paying full price.
 *
 *  ⚠ 17.08 – AND "TWICE THE FARE" IS TRUE AGAIN FOR ONE FAMILY IN PARTICULAR: the one whose only
 *  cover is a sponsor contract. That share now comes off both seats, so the two figures are EQUAL
 *  for her and the trip really does cost double - which is the owner's own model of the rule and
 *  the headline assertion of §4 in tests/support-never-pays-the-coach.test.ts. The scholarship is
 *  what still splits them, and it is the only thing that does.
 *
 *  **`travelJuniorCents`** –
 *  ⭐ v49 – WHAT THE NESTED OPTION WOULD ADD on top, over the same booked season, and over how many
 *  more trips. The two sets are disjoint by construction (a rung either pays prize money or does
 *  not), so this is the price of the second decision on its own, priced the same way: through
 *  `coachTravelFareFor`, with the stance not consulted.
 *
 *  **`travelCovered`** –
 *  ⭐ 15.08 – IS ANY SUPPORT REDUCING HER TRAVEL AT ALL this week (a scholarship, a brand's share,
 *  or anything added to `travelCostFor` after today)? Asked of the ONE fare definition rather than
 *  of a list of covers, so a cover invented tomorrow is inside the answer by construction - and
 *  answerable with nothing booked, which is when a junior family most needs the sentence.
 *
 *  **`coachFareCoverPct`** –
 *  ⭐⭐ ROUND-21 #2, 17.08 – AND IS A CONTRACT REDUCING **HIS** SEAT, as a whole percentage, 0 when
 *  nothing is. The one number that makes the sentence beside the switch true again: it has said
 *  since 15.08 that "the coach travels at the full fare", and for a family under a big deal at the
 *  professional rungs that is no longer so.
 *
 *  ⚠ A PERCENTAGE AND NOT A BOOLEAN, because the sentence has to name the figure - a cover the
 *  player cannot size is indistinguishable from a price that quietly moved, which is the exact
 *  dishonesty `chargeTravel`'s payer text exists to prevent.
 *
 *  ⚠ AND IT IS THE TERM ITSELF, NOT `1 - travelFareCents / gross`. Those trips are the ones he is
 *  ON, and every one of them is a prize-money rung, so the ratio would agree today - but it would
 *  start lying the day a rung is exempted, and a figure that is right by coincidence is the kind
 *  that survives review.
 *
 *  **`weeklyIncomeCents`** –
 *  ⭐ ROUND-21 #12: THE CAP THE BUDGET METER DRAWS AGAINST, carried rather than reverse-engineered.
 *
 *  The screen used to RECOVER it from any row that was over budget
 *  (`weeklyCents - overBudgetCents === the cap`), which worked only while some row was over. Fixing
 *  the income made the owner's own case - a million banked - the case where NO row is over, and the
 *  meter would then have printed a $0.00 weekly cap with a full bar beside it. A number the screen
 *  needs is a number the engine should hand over.
 *
 *  **`household`** –
 *  ⭐⭐ ROUND-28 #8 – the whole household's week, the masseur and the shelf included. Computed from
 *  `weeklyCents` below rather than from a second read of the coach, so the block on screen T and
 *  the meter inside it cannot describe two different bills. See `householdWeekly`.
 */
export function coachBilling(world: WorldState): Snapshot['coachBilling'] {
  const age = ageAtWeek(world.week)
  const coach = coachById(world.seed, age, world.coachId)
  // ⭐ ROUND 42 #19 – the quote reads the SAME rate `resolveBaseCosts` bills at, so the card, the
  // budget meter and the ledger cannot describe three different retainers.
  // ⭐⭐⭐ v82, ROUND 42 #51 – AND THAT RATE IS NOW THE AGREED ONE. `coachRateCents` is the court at
  // today's price plus the labour the family and this man actually shook hands on; it falls back to
  // the banded derivation when there is no deal yet, so the identity with the shipped quote holds on
  // every world that has not settled one. The MARKET's rows below go on floating, and that is the
  // fence: what a NEW coach costs is a fact about the market and her standing – what stops floating
  // is the fee of a man already on the payroll.
  const rate = coach ? coachRateCents(world, coach) : facilityRateCents(age, tierOf(coach))
  // ⚠ THE RUNG, round 41 P1: the quote has to know whether the corridor still prices this week.
  // ⭐ r54 step 8 – HER MOTHER'S COURTS: the quote's split takes the same share the till does, and the
  // week's figure drops by exactly what the court lost, so `split.totalCents === weeklyCents` survives.
  // At 0 the saving is 0 and every figure below is the shipped one to the cent.
  const courtShareOff = herCourtsDiscount(world)
  const split = weeklyBillSplit({
    rateCents: rate,
    ageYears: age,
    tier: tierOf(coach),
    plan: world.plan,
    background: world.profile.background,
    courtShareOff,
  })
  const courtSaved =
    courtShareOff > 0
      ? weeklyBillSplit({ rateCents: rate, ageYears: age, tier: tierOf(coach), plan: world.plan, background: world.profile.background }).facilityCents -
        split.facilityCents
      : 0
  const weeklyCents = coachWeeklyCents(rate, world.plan, world.profile.background, tierOf(coach)) - courtSaved
  const seasonStart = seasonStartWeek(world.week)
  const enteredIn = (from: number) => {
    const to = from + WEEKS_PER_YEAR
    return world.season.filter((e) => e.week >= from && e.week < to && world.entries.includes(e.id))
  }
  const countEntered = (from: number) => new Set(enteredIn(from).map((e) => e.week)).size
  // The season she is in; and if the calendar has just rolled and she has entered nothing yet, the
  // one she has just finished, which is the honest answer to "how much of her year is tournaments".
  const thisSeason = enteredIn(seasonStart)
  const booked = thisSeason.length > 0 ? thisSeason : enteredIn(seasonStart - WEEKS_PER_YEAR)
  const eventWeeks = countEntered(seasonStart) || countEntered(seasonStart - WEEKS_PER_YEAR)
  const billedWeeks = Math.max(0, WEEKS_PER_YEAR - coachedWeeksLostToRest(world))
  // ⭐ ROUND-21 #2 / 15.08 / v49 – THE SECOND SEAT, over the trips on her card, ASKED OF THE FARE
  // FUNCTION ITSELF.
  //
  // ⚠ IT USED TO SUM `travelCostFor` AND THAT WAS THE DEFECT. Her fare is net of the academy
  // scholarship and the brand's travel share; HIS is gross (the owner's principle, 15.08: «механизм
  // точечной поддержки нуждающихся... не должен поддерживать их чрезмерные траты»), so the screen was
  // under-quoting exactly the families the support exists for - and it did not apply the rung gate at
  // all, so a fourteen-year-old's junior season was priced as if he were coming to every trip of it.
  // Two wrong numbers on the one line the decision is made from.
  //
  // ⚠ SO THE FARE FUNCTION IS ASKED ON PROBE WORLDS, AND NO GATE IS COPIED HERE. `coachTravelFareFor`
  // is the ONE place that decides both "does he come to this rung" and "what does the seat cost"; a
  // second copy of either test in this file is exactly how the row and the till come to disagree. The
  // probes flip stances and nothing else.
  //
  // ⚠ AND THE TWO FIGURES ANSWER TWO DIFFERENT QUESTIONS, deliberately. `travelFareCents` is WHAT
  // SENDING HIM COSTS under the junior stance the family actually holds - so a fourteen-year-old who
  // has opened junior travel sees her real season and not a professional one she has not reached.
  // `travelJuniorCents` is WHAT THE NESTED OPTION WOULD ADD, priced with the stance forced both ways,
  // because a price the row quotes for its own switch must not change the moment the switch is
  // flipped. Only the first switch is assumed on in both: it is the price of a decision, not a
  // receipt for one.
  const asIfTravelling: WorldState = { ...world, coachOnEventWeeks: true }
  const asIfJuniorToo: WorldState = { ...world, coachOnEventWeeks: true, coachOnJuniorEvents: true }
  const asIfWSeriesOnly: WorldState = { ...world, coachOnEventWeeks: true, coachOnJuniorEvents: false }
  let travelFareCents = 0
  let travelTrips = 0
  let travelHerFareCents = 0
  let travelJuniorCents = 0
  let travelJuniorTrips = 0
  for (const e of booked) {
    const his = coachTravelFareFor(asIfTravelling, e)
    if (his > 0) {
      travelFareCents += his
      travelTrips++
      // HER seat on the same trip, net of every cover - the second half of the sentence on screen.
      travelHerFareCents += travelCostFor(world, e)
    }
    // The trips only the nested option buys. Disjoint from the W-series ones by construction (a rung
    // either pays prize money or it does not), so this is a difference and never a double count.
    const extra = coachTravelFareFor(asIfJuniorToo, e) - coachTravelFareFor(asIfWSeriesOnly, e)
    if (extra > 0) {
      travelJuniorCents += extra
      travelJuniorTrips++
    }
  }
  return {
    onEventWeeks: world.coachOnEventWeeks,
    onJuniorEvents: world.coachOnJuniorEvents ?? false,
    weeklyCents,
    eventWeeks,
    billedWeeks,
    seasonCents: weeklyCents * billedWeeks,
    travelFareCents,
    travelTrips,
    travelHerFareCents,
    travelJuniorCents,
    travelJuniorTrips,
    travelCovered: travelCoverReachesHer(world),
    // ⭐⭐ ROUND-21 #2 (17.08) – the brand's own hand on the SECOND seat, read straight off the deal.
    // The SAME share her fare reads: one sponsor number applied to two seats, not two terms. Zero for
    // every family holding no deal that pays towards travel, which is most of them.
    coachFareCoverPct: Math.round(kitTravelShare(world.offers, world.week) * 100),
    weeklyIncomeCents: familyWeeklyIncomeCents(world),
    // ⭐⭐ ROUND-28 #8 – and the same week, for the whole household. `weeklyCents` is handed over
    // rather than re-derived: one bill, quoted once, read by both figures in the block.
    household: householdWeekly(world, weeklyCents),
    // U-03: the same `rate`, `age` and `tier` the line above billed at - no second read of the coach.
    weekRangeCents: rangeLessSaving(coachBillRangeCents(rate, world.plan, world.profile.background, tierOf(coach)), courtSaved),
    split,
    // ⭐ r54 step 8 – the share in whole percent for the court row's note; ABSENT when zero, so every
    // career without her mother's courts carries a byte-identical wire.
    ...(courtShareOff > 0 ? { herCourtsPct: Math.round(courtShareOff * 100) } : {}),
  }
}

/** r54 step 8 – the week's envelope less what her mother's courts take off the quote; the identity at 0. */
function rangeLessSaving([lo, hi]: [number, number], saved: number): [number, number] {
  return saved > 0 ? [Math.max(0, lo - saved), Math.max(0, hi - saved)] : [lo, hi]
}

/** ⭐ 15.08 – IS ANY SUPPORT TAKING ANYTHING OFF HER TRAVEL RIGHT NOW?
 *
 *  ⚠ ASKED OF `travelCostFor` AND NOT OF A LIST OF COVERS, which is the whole reason it is a function
 *  rather than `world.academy !== null`. That function is THE definition every cover has to arrive
 *  through - the charge, the refund and the planner's quote all read it, and `kitTravelShare`'s own
 *  note says a fare may only ever be reduced there - so a support stream added tomorrow is inside
 *  this answer without anybody remembering to come back here. A named-cover version of this line
 *  would be stale the day the third one ships.
 *
 *  ⚠ AND IT IS A PROBE RATHER THAN A REAL EVENT, because the screen needs the sentence when nothing
 *  is booked at all - a junior family with a scholarship is exactly who has no W-series trip on her
 *  card yet and most needs to be told whose seat the scholarship pays for. The amount is large enough
 *  that no percentage cover rounds away to nothing. Pure; zero draws. */
function travelCoverReachesHer(world: WorldState): boolean {
  // ⚠ NO CAST SINCE B-P3-11 (26.09): `supportedTravelCents` takes
  // `Pick<SeasonEvent, 'travelCostCents'>`, so the promise this probe rested on – that the callee
  // reads the world and `event.travelCostCents` and nothing else on the event – is the compiler's
  // now rather than this comment's, and the probe no longer has to pretend to be a real trip.
  const probe = { travelCostCents: 10_000_00 }
  // ⚠⚠ RE-AIMED AT ROUND 29 #5, AND THE CLAIM IS UNCHANGED – it asked `travelCostFor` and it now
  // asks the SUPPORT half of it. The question on screen is «is any support taking anything off her
  // travel», and §3f gave the family a way to cut its own fare that is emphatically not support: it
  // bought an aeroplane. Left pointed at `travelCostFor`, a family with a plane and no scholarship
  // would have been told a brand or an academy was paying for her seat, which is a sentence nothing
  // in the world would support. The note above still holds in full for every SUPPORT stream added
  // later – they all arrive through `supportedTravelCents`.
  return supportedTravelCents(world, probe) < probe.travelCostCents
}

/** How many of the NEXT `WEEKS_PER_YEAR` weeks the coach is stood down for, which since 08.08 is
 *  booked family holidays and nothing else. College is not counted here: a career inside the fork is
 *  not shopping for a coach, and the market screen is the only caller.
 *
 *  ⚠ IT IS THE ONE PLACE "how much of him does she actually get" IS ANSWERED, and both callers need
 *  the same answer: the season price above, and `coachMarket`'s uplift below. A rung quoted over 52
 *  coached weeks that she only buys 49 of is exactly the over-quote this wave exists to remove, and
 *  two copies of this arithmetic would drift the first time a third exemption is added. */
function coachedWeeksLostToRest(world: WorldState): number {
  // A VacationBooking is exactly one week - `vacationForWeek` matches on `v.week === week` - so a
  // fortnight at the sea is two bookings and counting rows is counting weeks.
  const from = world.week
  const to = from + WEEKS_PER_YEAR
  const weeks = new Set((world.vacations ?? []).map((v) => v.week).filter((w) => w >= from && w < to))
  return Math.min(WEEKS_PER_YEAR, weeks.size)
}

/** ⭐ ROUND-21 #12 – WHAT ARRIVES EVERY WEEK, ALL OF IT (owner, 14.08).
 *
 *  His report, verbatim: «у нас есть ещё %, надо их тоже учитывать и суммировать, а то на счету
 *  1млн, а элитного тренера какого-то нельзя брать.»
 *
 *  ⚠ MEASURED BEFORE ANYTHING WAS CHANGED, on a real career at week 120 with his million banked:
 *  the parents' contribution was $482.94/wk, the savings interest $600.00/wk, and the market's
 *  affordability test read the FIRST NUMBER ALONE - so all four Elite coaches printed "$33-176
 *  over" while more than half of the family's weekly money was invisible to the test that was
 *  refusing them. So that was a defect in the DENOMINATOR, not a wording problem.
 *
 *  ⚠⚠ AND THE «%» HE NAMED NO LONGER EXISTS – ROUND 29 #12, HIS OWN LATER RULING. «Убрать авто
 *  начисление % на текущий счёт»: `ECONOMY.savings` is deleted and `world/phaseFinance.ts` no longer
 *  credits the balance, so the interest term is gone from the sum below too. THE PARAGRAPH ABOVE IS
 *  KEPT AS THE RECORD OF WHY THIS FUNCTION EXISTS AT ALL – the rule it established, «what counts is
 *  what ARRIVES every week», is unchanged and is what forces the term out now that nothing arrives.
 *  ⚠ The consequence he will see is written out at the deleted term itself, below: a wealthy family
 *  reads Elite rungs as «over» again, flagged and never refused, and the answer is the shelf.
 *
 *  ⚠ WHAT COUNTS IS "ARRIVES EVERY WEEK WHATEVER SHE DOES", and the two exclusions are the rule
 *  stating itself. PRIZE MONEY, appearance fees and result bonuses are not here: they are paid for
 *  a RESULT, a season of them is lumpy, and a weekly retainer underwritten by them is a family one
 *  bad draw away from not being able to pay. THE RESERVE is not here either - that is the original
 *  ruling on `overBudgetCents` below ("a reserve pays for one week of anything") and it survives
 *  untouched: this changes what the week's income IS, not what income means.
 *
 *  ⚠ AND A KIT RETAINER IS PRO-RATED RATHER THAN COUNTED ON ITS OWN WEEK. `payRetainer` pays it
 *  four times a year (`isRetainerWeek`, at season offsets 0/13/26/39), so counting it whole would
 *  make an Elite coach affordable on four weeks of the year and refused on the other forty-eight -
 *  a market that flickers. It is a contracted wage, and a wage divided by the weeks it covers is
 *  what a family can actually spend of it each week.
 *
 *  ⚠⚠ AND THE RETAINER IS QUOTED NET SINCE ROUND-28 #15 – ⚠ WHAT IT IS NET *OF* CHANGED IN ROUND 29
 *  P3 AND THE FIGURES IN THIS PARAGRAPH ARE THE OLD RULE'S. Kept because the ARGUMENT is what
 *  matters and it did not change; the new arithmetic and its own worked figures are at the line
 *  itself, below. The paragraph as written describes the ramp the sponsor cheques no longer use.
 *  ⚠⚠ THE ROUND-28 TEXT: The owner ruled her prize ramp
 *  onto sponsor cheques («с чеков спонсоров… как и с призовых»), and `payRetainer` now banks
 *  `retainer - herShare` into `world.fundsCents`. A cap that went on quoting the GROSS would be the
 *  round-21 #12 defect in mirror image – the same "the meter and the till disagree" failure, this
 *  time over-reading instead of under-reading – so this is a correctness consequence of his ruling
 *  and not a second balance decision. ⚠ WHAT IT MOVES, in closed form rather than by a bench,
 *  because it is linear: the cap falls by `bps/10000 x retainerCents x 4 / 52` for a family holding
 *  a kit deal, and by NOTHING AT ALL for a family holding none (most of them, and every family below
 *  the tour rung). At the icon rung's $37,500 a quarter that is $288/wk at her first 10% and
 *  $1,442/wk at the 50% cap; at the tour rung's $1,500 it is $11.50 and $57.70. ⚠ AND NOBODY IS
 *  LOCKED OUT BY IT: `hireCoach` does not consult the budget at all – `overBudgetCents` colours a
 *  card and nothing else – so a narrower cap warns, it never refuses. That is what keeps this inside
 *  «мы ни за что не наказываем».
 *
 *  Pure: zero draws on any stream, derived at snapshot time like everything else on this screen. */
export function familyWeeklyIncomeCents(world: WorldState): number {
  const parents = parentIncomeForWeekCents(world.seed, world.profile.background, world.week)
  // ⚠⚠ THE SAVINGS INTEREST TERM STOOD HERE AND ROUND 29 #12 TOOK IT OUT WITH THE ACCRUAL, because
  // this figure must be «the money that really arrives» and it no longer arrives. Leaving it would
  // be the round-21 #12 defect in mirror image – the meter and the till disagreeing, this time
  // over-reading – which is the same correctness argument round 28 #15 made one paragraph up.
  //
  // ⚠⚠ AND IT PARTLY UNDOES ROUND 21 #12, WHICH IS HIS OWN EARLIER RULING – SAY SO RATHER THAN LET
  // HIM REDISCOVER IT. His report then: «у нас есть ещё %, надо их тоже учитывать и суммировать, а
  // то на счету 1млн, а элитного тренера какого-то нельзя брать.» On that same million the interest
  // was $600/wk against the parents' $482 – MORE THAN HALF the family's weekly money – so a wealthy
  // family will again see Elite rungs flagged «over». ⚠ FLAGGED, NEVER REFUSED: `hireCoach` does not
  // consult the budget at all (`overBudgetCents` colours a card and nothing else), which is what
  // keeps this inside «мы ни за что не наказываем». The honest answer to the re-opened complaint is
  // the shelf, not a restored wage on the current account: a family that puts the million into the
  // index fund is earning again, deliberately, and `householdWeekly` showed that money in the
  // household's week until round 51 #6 (13.10), when the owner ruled the shelf's paper drift off the
  // coach screens – see the note at its return.
  const deal = activeKitDeal(world.offers, world.week)
  const retainerCents = deal ? ((deal.terms as KitOfferTerms).retainerCents ?? 0) : 0
  // ⚠ THE SPLIT COMES OFF THE CHEQUE BEFORE IT IS PRO-RATED, and in that order, because that is the
  // order the till pays in: `payRetainer` splits the quarter's cheque once and the family's part is
  // what has to last thirteen weeks. Pro-rating first and splitting the weekly figure would round in
  // a different place and quote a cap the ledger never delivers.
  //
  // ⚠⚠ AND SINCE ROUND 29 P3 THE FAMILY'S PART IS THE MANAGER'S FEE, NOT THE RAMP'S REMAINDER. The
  // paragraph above records why this line exists at all – a cap that quotes the GROSS while the till
  // banks less is the round-21 #12 defect in mirror image – and that argument is indifferent to WHICH
  // rule does the splitting: it says the meter must read what `bankSponsorCheque` actually banks.
  // ⚠ WHAT IT MOVES, in closed form again because it is still linear: the term falls from
  // `(1 − ramp) × retainer × 4/52` to `commission × retainer × 4/52`, i.e. at the icon rung's $37,500
  // a quarter from $2,884.62/wk (before eighteen) or $1,442.31/wk (at the 50% cap) to $432.69/wk at
  // 15%. It moves NOTHING for a family holding no kit deal, which is most of them. And nobody is locked out:
  // `hireCoach` never consults the budget, so a narrower cap warns and never refuses.
  const familyRetainerCents = managerCommissionCents(retainerCents)
  // ⭐⭐ ROUND 29 PART FOUR P7 – AND THE BUSINESSES, because they are «the money that really
  // arrives»: `resolveBusinessIncome` banks exactly these two figures every week they are
  // positive, unconditionally – no roll, no window, no stand-down – which is the test this
  // function's own #12 note sets for a stream's membership. Read off the till's own arithmetic
  // (world/business.ts), never re-derived, so the cap the coach market draws and the rows the
  // ledger writes cannot disagree.
  return (
    parents +
    Math.round((familyRetainerCents * RETAINERS_A_YEAR) / WEEKS_PER_YEAR) +
    merchFamilyWeeklyIncomeCents(world) +
    academyWeeklyIncomeCents(world)
  )
}

/** How many times a signed kit deal pays its retainer in a year - `isRetainerWeek` is
 *  `week % (WEEKS_PER_YEAR / 4) === 0`, so it is four, and the two must not drift apart. */
const RETAINERS_A_YEAR = 4

/** ⭐⭐⭐ ROUND 42 #42 – THE SUPPORT SEATS' STANDING WEEKLY BILL, DEFINED ONCE.
 *
 *  THE OWNER, 15.09: «committed должен это и показывать» – the Team-budget tile lists coach, masseur
 *  and psychologist and its meter counted only the coach, so three rows adding to $843 sat under a
 *  «committed» of $343.
 *
 *  ⚠⚠ THIS IS NOT A DISPLAY HELPER. It is now read in TWO places that must never disagree: the
 *  household strip below (round 28 #8, where it has always been) and `coachMarket`'s
 *  `overBudgetCents` (this item, where it is new). That second reader is the whole weight of item 42
 *  – the coach's affordability is now asked against the income the OTHER SEATS have not already
 *  spoken for – and two copies of «what does the support payroll cost» is precisely the
 *  two-surfaces-one-question defect this file exists to keep repeating about.
 *
 *  ⚠ GATED ON THE HIRE (`masseurHired` / `psychologistHired`), NOT on whether the seat works this
 *  week, which is deliberate symmetry with the coach: `coachBilling.weeklyCents` is a standing QUOTE
 *  that does not consult `coachWorksThisWeek` either, so a college freeze or a booked holiday stands
 *  a seat down on the LEDGER without it vanishing from the family's standing budget.
 *
 *  Pure: zero MAIN draws, derived at snapshot time. */
/** ⭐⭐⭐ ROUND 42 #19 – HER PLACE IN THE PROFESSIONAL TABLE, AS A RETAINER MULTIPLIER, in ONE place.
 *
 *  The whole argument and the constants are on `ECONOMY.coach.retainerBandByRank`; this is the world
 *  reader, and it exists so that the quote and the till ask the same question of the same field. It
 *  is 1 for every junior career and for every professional career outside the top hundred, which is
 *  the property that makes the middle arithmetically unmoved rather than merely close.
 *
 *  ⚠ `kidLadderRank` (the CACHE) and not `kidLadderRankFolded`: round 41 #26 moved only the
 *  PROJECTION layer onto the fresh fold and left every engine reader on `world.kidRankWta`, «where a
 *  rank is a DECISION the tick made and must not be re-folded underneath it». A bill is such a
 *  decision. Zero draws. */
export function coachRetainerBandOf(world: WorldState): number {
  // ⭐⭐ ROUND 53 №1 (21.10) – THE BAND SHE HAS ENTERED, NOT HER LIVE RANK: «выход из диапазона цену не
  // снижает». Still the ONE field the till and the quote read; what feeds it is `coachEnteredBand`
  // (world/coachDeal.ts), whose docblock names the three facts it is derived from and the one gap.
  return coachEnteredBand(world)
}

export function supportPayrollWeeklyCents(world: WorldState): number {
  // ⭐ v76 – AND THE SECOND SEAT IS ONE MORE LINE, gated on the hire for the identical reason the
  // note above gives for the masseur: a standing QUOTE, not a per-week reading, so a college freeze
  // or a booked holiday stands him down on the LEDGER (`resolvePsychologist` charges nothing those
  // weeks) without him vanishing from the family's standing budget.
  // ⭐⭐⭐ v80, WAVE F2 – AND THE THIRD SEAT IS ONE MORE LINE, on the identical rule: a standing
  // QUOTE and not a per-week reading, so a college freeze, a booked holiday and – his own fourth
  // stand-down – a week she is away all stand him down on the LEDGER (`resolveSparring` charges
  // nothing those weeks) without him vanishing from the family's standing budget. This function is
  // the answer to «what does the team cost a week», and the answer to that does not change because
  // she happens to be at a tournament.
  return (
    ((world.masseurHired ?? false) ? masseurWeeklyCents(world) : 0) +
    ((world.psychologistHired ?? false) ? psychologistWeeklyCents(world) : 0) +
    ((world.sparringHired ?? false) ? sparringWeeklyCents(world) : 0)
  )
}

/** ⭐⭐ ROUND-28 #8 – THE WHOLE HOUSEHOLD'S WEEK, and the shape of it is in `HouseholdWeekly`.
 *
 *  THE OWNER, 28.08: «можно совокупную всю цифру показывать с учётом массажиста (и психолога в
 *  будущем), и даже на магазин растянуть». The block on screen T showed the COACH's line and called
 *  it the week's spending; his masseur was $525 a week of it and was nowhere in the figure.
 *
 *  ⚠⚠⚠ ROUND 51 #6 (13.10) – CASH ONLY, ON THE OWNER'S RULING: «вообще не должно его быть на экране
 *  тренеров, мы им не оперируем там никак, он только заблуждает». The shelf's weekly VALUATION drift
 *  is no longer summed into `incomeCents` / `outgoingCents`; the paragraphs below still describe how
 *  that memo is DERIVED (unchanged), and where they speak of the `Math.max(0, ±shelfCents)` split
 *  they are history – the note at the return has the account. The upkeep, being cash, stays in OUT.
 *
 *  ⚠ THE INCOME SIDE IS `familyWeeklyIncomeCents` AND NOT A SECOND SUM OF THE SAME STREAMS. That
 *  function is the one definition of "what arrives every week", the cap the meter draws and the
 *  denominator every `overBudgetCents` is cut from; a household total that re-derived the parents'
 *  contribution would be exactly the two-sides-asking-different-functions defect this file's own
 *  round-21 #12 note was written about.
 *
 *  ⚠ AND THE TRAINING LINE IS THE ONE `coachBilling` QUOTES, for the same reason – `weeklyCents` is
 *  passed IN rather than recomputed here, so the household total and the meter above it can never
 *  describe two different coaches. It is court time alone for a self-coached family, which is the
 *  honest answer: the family still rents the court. (The old meter read the CURRENT ROW's price and
 *  therefore showed a self-coached family $0.00 committed while it paid the facility rate every
 *  week – a second thing this figure quietly gets right.)
 *
 *  ⚠ THE MASSEUR IS GATED ON THE HIRE (`masseurHired`) AND NOT ON `masseurWorksThisWeek`, and that
 *  is deliberate symmetry with the coach: `coachBilling.weeklyCents` is a standing QUOTE that does
 *  not consult `coachWorksThisWeek` either, so a college freeze or a booked holiday stands both
 *  seats down on the ledger without either of them vanishing from the family's standing budget. A
 *  PSYCHOLOGIST joins as one more line in this list and nothing else moves.
 *
 *  ⚠ THE SHELF IS ONE MORE WEEK OF HOLDING, ASKED OF `assetWorthCents` ITSELF. Slice 1's whole design
 *  is that there is exactly one arithmetic for what a thing is worth (`revalueAssets` is its only
 *  writer); a weekly rate derived from `annualRateBps` here would be a second one, and it would drift
 *  the day the value stops being a smooth curve. Difference of the same function at this week and the
 *  next – so when the curve changes, this changes with it, for free.
 *
 *  ⭐⭐ AND ROUND 29 PART THREE #16 IS THE DAY THAT PAID OFF, LOUDLY. The fund now rides a market, so
 *  this line is no longer a rounding-error trickle: a $50,000 holding can move a few hundred dollars
 *  in a week, either way, and the sign flips. That is the HONEST figure and it is why the split below
 *  (`Math.max(0, shelfCents)` into income, `Math.max(0, -shelfCents)` into outgoings) needed no
 *  change – it was always signed. ⚠ AND IT DOES NOT JITTER: the market's shortest anchor is half a
 *  season and the interpolation is smoothstep, which is flat at both ends, so this figure walks a
 *  curve rather than stepping when a quarter turns over. `tests/round29p3-market.test.ts` measures
 *  the week-over-week change of this very number over a real career.
 *
 *  Pure: zero MAIN draws, derived at snapshot time like everything else on this screen. */
export function householdWeekly(world: WorldState, trainingCents: number): HouseholdWeekly {
  const staffCents = supportPayrollWeeklyCents(world)
  // WHAT ONE MORE WEEK OF HOLDING DOES TO THE SHELF, signed, summed over what the family owns.
  let shelfCents = 0
  for (const owned of ownedAssets(world)) {
    const item = shopItem(owned.id)
    if (!item) continue // a rung retired from the catalogue keeps its value; see `revalueAssets`
    // ⚠⚠ THE SAME FUNCTION `revalueAssets` USES, AT TWO WEEKS – and round 29 #11 and part three #16
    // are both why. #11 rebased the holding on a top-up (`basisCents` / `basisWeek`) and this meter
    // was still reading `paidCents` / `boughtWeek`, which is the «two functions asking one question»
    // defect the note above forbids. #16 gave the fund a MARKET, which needs the seed and the
    // absolute week as well – three things to keep in step instead of two. So the `??` pair and the
    // market ratio both moved into `assetWorthCents` and this line asks it twice: the difference of
    // ONE function at 0 and at +1. When the curve changes, this changes with it, for free.
    shelfCents += assetWorthCents(world, owned, item, 1) - assetWorthCents(world, owned, item)
  }
  // ⭐⭐ ROUND 29 #5 – ...AND WHAT IT COSTS TO KEEP, WHICH IS CASH AND NOT A VALUATION. §3f's weekly
  // upkeep really leaves the wallet every week (`resolveAssetUpkeep` charges it), so unlike
  // `shelfCents` it belongs in the OUT figure without qualification. ⚠ ASKED OF THE SAME FUNCTION
  // THE TILL ASKS – `weeklyAssetUpkeepCents` – for the reason this whole file keeps repeating: the
  // meter and the bill must not be two arithmetics. A yacht is $23,076 a week, which is roughly
  // thirty-eight coaches, and a household block that did not know about it would be round 28 #8's
  // own defect (the masseur's $525) again and larger.
  const upkeepCents = weeklyAssetUpkeepCents(world)
  // ⭐⭐ ROUND 29 PART FOUR P7 – THE BUSINESSES' TWO LINES, named so the strip can say them. They
  // are ALREADY INSIDE the income figure below through `familyWeeklyIncomeCents` – `upkeepCents`'
  // own memo discipline, mirrored to the income side – and they are read off the same two
  // functions the till banks through, so the strip and the ledger cannot describe two businesses.
  // ⭐⭐ ROUND 35 #9 – AND THE MERCH LINE IS WHAT THE FAMILY BANKS, not what the brand takes in.
  // «в недельном доходе будет семье на руки сумма меньше», and the retainer three blocks up already
  // set the precedent in this very function: «the meter must read what `bankSponsorCheque` actually
  // banks». Her cut comes off before the strip sees it, for the same reason and by the same rule.
  const merchCents = merchFamilyWeeklyIncomeCents(world)
  const academyIncomeCents = academyWeeklyIncomeCents(world)
  // ⭐⭐⭐ ROUND 51 #6 (13.10) – THE HOUSEHOLD'S WEEK IS CASH, AND THE SHELF'S PAPER IS NOT IN IT.
  // THE OWNER, 13.10, once the figure he could not find on the coaches screen was traced: «вообще не
  // должно его быть на экране тренеров, мы им не оперируем там никак, он только заблуждает». His
  // save read «$1,814 in – $627 out – $1,187 left over» while the cash that really arrives was $425
  // a week against the same $627, i.e. $202 SHORT: the other $1,389 was the houses and the fund
  // getting dearer on paper (`revalueAssets` writes only `valueCents`; no cash moves until a sale).
  // Until today `Math.max(0, shelfCents)` rode into income and `Math.max(0, -shelfCents)` into
  // outgoings – round 28 #8 stretching the strip over the shop, which was right for the UPKEEP (cash,
  // above) and wrong for the VALUATION: the one place this function summed paper with money. Both
  // terms are gone. IN is what `familyWeeklyIncomeCents` says arrives; OUT is what the till charges –
  // training, the payroll, the upkeep.
  // ⚠ `shelfCents` IS STILL COMPUTED AND RETURNED, as a MEMO that sits in none of the three totals.
  // No screen reads it any more (the strip's sentence went with this ruling); it stays on the wire
  // because the engine's market tests measure the shelf's week through it (`round29p3-market`,
  // `round29-shop-topup`, `round29p5-business`), and repointing them is churn that buys no
  // behaviour. A consumer that ADDS it to a total has put the defect back.
  const incomeCents = familyWeeklyIncomeCents(world)
  const outgoingCents = trainingCents + staffCents + upkeepCents
  return { incomeCents, outgoingCents, netCents: incomeCents - outgoingCents, shelfCents, upkeepCents, merchCents, academyIncomeCents }
}

/** THE MARKET, as the screen needs it: every coach, priced in HER family's corridor at HER age and
 *  HER plan, read against HER game, with what each rung would add for her.
 *
 *  Derived at snapshot time, so it persists nothing and bumps no schema. The ENGINE decides fit,
 *  price, affordability and the gate; the screen only lays them out - the same division upcoming
 *  events already use, and the reason two surfaces can never disagree about what a coach costs. */
export function coachMarket(world: WorldState): CoachMarketRow[] {
  const age = ageAtWeek(world.week)
  const points = eliteGateStandingOf(world) // ⚠ the Elite gate's currency – see hireCoach above
  // ⭐ ROUND-21 #12: every stream that arrives every week, not the parents' line alone. See
  // `familyWeeklyIncomeCents` for the measurement that made this a bug rather than a wording fix.
  const weeklyIncome = familyWeeklyIncomeCents(world)
  // ⭐⭐⭐ ROUND 42 #42 – AND THE OTHER SEATS HAVE ALREADY SPOKEN FOR PART OF IT. The owner:
  // «committed должен это и показывать». The tile lists three people and its meter counted one, so
  // the meter and its own rows disagreed – and the fix is NOT a display fix, because the figure the
  // meter draws is the very denominator this row's `overBudgetCents` is cut from. Folding the
  // payroll into the tile without folding it in HERE would have produced the round-21 #12 defect in
  // its purest form: a meter saying the week is full while the card beside it says the rung fits.
  //
  // ⚠ ROUND 28 #8'S GUARD SAID THE OPPOSITE AND IT WAS RIGHT AT THE TIME. Its §4 pinned «the
  // committed figure is still the COACH's line and does not silently absorb the masseur», and a
  // bundle-7 arm reddened it by trying exactly this. It is re-aimed by THIS item and by his word,
  // not by an agent deciding the guard was wrong – see the ⚠ note on that suite.
  //
  // ⚠ THE CAP ITSELF DOES NOT MOVE HERE. It is still the week's income, whole; what changed is that
  // the COACH is asked to fit the part of it the payroll has left. Whether 100% of the week's income
  // is the right ceiling for a three-seat payroll is the cap's own question, measured in
  // docs/specs/team-budget-payroll-2026-09.md and ruled by the owner, not decided here.
  //
  // ⚠ AND IT STILL ONLY COLOURS A CARD. `hireCoach` does not consult the budget at all, so a
  // narrower denominator warns and never refuses – which is what keeps this inside «мы ни за что не
  // наказываем». Naming that here because «changes WHO CAN BE HIRED» is the item's own phrase and
  // the honest version of it is «changes who is FLAGGED».
  const payrollCents = supportPayrollWeeklyCents(world)
  // ⚠ FLOORED AT ZERO: a family whose support payroll already exceeds the week's income has no room
  // at all, and a negative budget would make `overBudgetCents` read LARGER than the coach's price,
  // which is a figure the card prints («$X over») and a parent can check against the rung beside it.
  const coachBudgetCents = Math.max(0, weeklyIncome - payrollCents)
  // ⚠ THE QUOTE IS OVER THE WEEKS SHE WILL ACTUALLY HAVE HIM (08.08). Same arithmetic the season
  // price uses, from the same helper, so the card and the bill can never describe different years.
  const coachedWeeks = ECONOMY.coach.upliftHorizonWeeks - coachedWeeksLostToRest(world)
  // ⭐ ROUND-21 #2, THE LAST OPEN ITEM – DOES THIS FAMILY SEND HIM? Asked ONCE, of the one predicate
  // every presence surface reads, and never per row: it is a fact about the FAMILY's stance and not
  // about the man on the card, so a row-by-row answer would be the same question asked sixteen times
  // with sixteen chances to disagree. See `edgeTravelPct` below for what it gates.
  const travels = coachTravelsWithHer(world)
  // ⭐⭐⭐ ROUND 42 #19 – AND THE WHOLE MARKET IS PRICED AT HER BAND. The market re-prices because
  // reality's does: a top-ten player shopping for a coach is not quoted a junior's fee by anybody.
  //
  // ⭐⭐ v82, ROUND 42 #51 – AND THAT IS STILL TRUE, AND IS NOW THE FENCE. The band is read INSIDE
  // `coachRateCents` per row rather than hoisted here, because the answer is no longer uniform across
  // the shelf: fifteen rows are the market's floating quote at her standing, and the sixteenth – the
  // man she already has – is the fee two parties agreed. The hoist that used to sit on this line was
  // right while one answer served every row and would now be the thing making them disagree.
  // ⭐⭐⭐ ROUND 44 – HER OWN RESOLVED CURVE, FOR THE MAINTENANCE HALF OF THE SEASON BAND
  //     (`docs/specs/the-decline-and-the-seats-2026-09.md` §6e). `ageCurveOf` and not the shipped
  //     constant, for the reason this file's import block already gives: a career that answered the
  //     fork carries its own `declineStart`, and a market quoting the table's would tell a girl whose
  //     decline began at 24.7 the same thing it tells one whose began at 27.8.
  //
  // ⚠ ASKED ONCE, LIKE `travels` AND `retainerBand` ABOVE – it is a fact about HER body and not
  //     about the man on the card, so a row-by-row read would be the same question asked sixteen
  //     times with sixteen chances to disagree.
  const bounds = ageCurveOf(world.ageCurve, world.careerTotals?.weeksLostToInjury ?? 0)
  return buildCoachRoster(world.seed, age).map((coach) => {
    const fit = coachFitFor(coach, world.profile.playStyle)
    // ⚠ THE UNHIRED QUOTE CARRIES NO CHEMISTRY, and that is the same rate `coachSeasonUplift` one
    //     line down prices the growth arm at: there is no relationship with a man nobody has hired,
    //     so the two halves of one band are read off ONE number rather than two that agree.
    const held = coachMaintenanceSeasonPct({
      ageYears: age,
      weeks: coachedWeeks,
      coachRate: coachFactor(coach.tier, fit),
      bounds,
    })
    const [upliftLo, upliftHi] = coachSeasonUplift({
      skills: SKILL_KEYS.map((k) => world.skills[k]),
      potential: SKILL_KEYS.map((k) => world.potential[k]),
      plan: world.plan,
      tier: coach.tier,
      fit,
      ageFactor: ageFactor(age),
      trainFactor: trainFactor(world.plan),
      coachedWeeks,
    })
    // ⭐⭐⭐ v82, ROUND 42 #51 – THE ROW FOR THE MAN SHE HAS QUOTES WHAT SHE PAYS HIM; every other row
    // quotes the market. `coachRateCents` returns the banded market rate for a coach who is not
    // hired, so this ONE expression serves both and there is no branch to keep in step: the deal
    // only exists for the current man, and only his row can therefore read it.
    //
    // ⚠ IT HAD TO BE HIS ROW AND NOT A SECOND SURFACE. A market that quoted the floating figure over
    // the coach she is being billed the agreed one for would be two numbers for one man on one
    // screen – the exact defect `coachBilling`'s own note about «three different retainers» exists to
    // prevent, arriving one card over.
    const rowRate = coachRateCents(world, coach)
    return {
      id: coach.id,
      tier: coach.tier,
      name: coach.name,
      style: coach.style,
      fit,
      weeklyCents: coachWeeklyCents(rowRate, world.plan, world.profile.background, coach.tier),
      current: world.coachId === coach.id,
      // AFFORDABLE MEANS "against the week's income", not "against the reserve". A reserve pays for
      // one week of anything; what the family is actually deciding is whether this bill fits the
      // money that arrives every week, which is the number the budget meter draws.
      // ⭐ ROUND-21 #12: that income is now ALL of it (`familyWeeklyIncomeCents`) and not the
      // parents' line alone. The ruling above is unchanged - the reserve is still not counted - it
      // is the week's income that was being under-read, by more than half on his own save.
      // ⭐⭐⭐ ROUND 42 #42: ...less what the OTHER SEATS already cost. See `coachBudgetCents` above.
      // ⚠ v82 – OFF THE SAME `rowRate`, so «$X over» can never be measured against a different price
      // from the one printed two lines up.
      overBudgetCents: Math.max(
        0,
        coachWeeklyCents(rowRate, world.plan, world.profile.background, coach.tier) - coachBudgetCents,
      ),
      lockedPoints: eliteGateShortfall(coach, points),
      // ⭐⭐⭐ ROUND 44 – AND THE SEASON BAND COUNTS WHAT THE RUNG HOLDS ON TO, not only what it adds
      // (spec §6e). `coachSeasonUplift` is a share of remaining HEADROOM and `ageFactor` returns 0
      // past `declineStart`, so both its arms were zero for a veteran and this card quoted an elite
      // coach «+0.0-0.0% a season» to a twenty-nine-year-old. That was TRUE while
      // `coachMaintenanceTop` was 0 and became false the week the row went live: the maintenance
      // term is a real per-cent of her level over the same horizon, in the same unit, so it ADDS.
      //
      // ⚠ NO NEW STRING AND NO SECOND BAND. The card's sentence is untouched – invariant 4 – and
      // §6e's draft second band («what this rung holds on to») is the owner's to rule on. What
      // changed is the NUMBER inside the sentence the card already said, and it changed because the
      // engine changed underneath it.
      //
      // ⚠ EXACTLY ZERO BEFORE HER OWN `declineStart`, so every junior card is byte-identical and the
      // whole era this market is mostly used in cannot have moved. `tests/round44-decline-care.test.ts`
      // asserts both ends of that.
      upliftPct: [upliftLo + held, upliftHi + held] as [number, number],
      // ⚠ THE RUNG'S CORRIDOR, NEVER HIS OWN NUMBER (spec §4). A number on an unhired card turns the
      // market into a shop window with the prices written on the back: hire, read, fire, repeat until
      // the 0.7 budget coach turns up - and since the value is a property of the MAN, that search
      // would always succeed. The corridor is genuinely all a market can tell you about a price
      // bracket, and it is what the owner asked for («может по-проще "+0.3-0.6% per match"»).
      edgePct: coachEdgeCorridorPp(coach.tier),
      // ⭐ ...AND TWICE THAT ON THE TRIPS HE IS ON (round-21 #2, the last open item). Until this the
      // card quoted the HOME corridor to a family paying a second fare to every W event: the doubling
      // shipped in the engine, was measured at 500 paired careers, and said nothing on the one screen
      // that sells the decision.
      //
      // ⚠ NULL RATHER THAN THE HOME BAND REPEATED, so a family that leaves him at home reads exactly
      // what it read before and the screen has one thing to test rather than two identical figures to
      // tell apart. The gate is the STANCE (`coachTravelsWithHer`: somebody to send, and the switch
      // on), which is the same pair the fare itself is charged on.
      //
      // ⚠ AND IT IS STILL THE RUNG AND NEVER THE MAN – §4's anti-shopping rule, which twice a bracket
      // does not touch: `coachEdgeCorridorPp` reads the tier table and no coach id, so this column
      // cannot leak an individual draw any more than `edgePct` above can.
      //
      // ⚠ WHAT IT DOES NOT PROMISE IS A FLAT DOUBLING, and the copy carries that rather than this
      // field. `coachTravelFareFor` sends him only to rungs that pay prize money unless the family has
      // opened the junior stance too, so a J-series week doubles nothing even here - which is why the
      // card says «travelling with her» and not «doubled».
      edgeTravelPct: travels ? coachEdgeCorridorPp(coach.tier, true) : null,
      loadNote: coachLoadNote(coach.tier),
      // ⭐ ROUND 53 №2 – THE PAST AND THE TRADE, two lines, only for an elite name that has one (spec §3.4). A fact of
      // the seed (`coachPedigree`, its own sub-stream), so the card prints the same on every visit and a release or a
      // hire changes nothing here. Both lines are DRAFT copy, EN and RU together; neither names the coach's sex.
      ...pedigreeCardLines(world.seed, coach),
      // ⭐ r54 STEP 5 – the one coach who worked with her mother says so, to her (spec mother-echoes §4.3); absent for everyone else.
      ...(workedWithHer(world, coach.id) ? { motherLine: MOTHER_COACH_LINE } : {}),
      // ⭐⭐⭐ ROUND 44 – AND THE RELATIONSHIP CROSSES THE WIRE AT LAST (spec §8b). Read STRAIGHT off
      // the persisted pair with no second arithmetic: `chemistryReading` decides both what the number
      // is and whether there is one, so the gauge on the card and the factor in `growWeek` are the
      // same `chem` to the bit.
      //
      // ⚠ PER ROW AND NOT PER CAREER, which is §7 («вернуться к её первому тренеру») made visible:
      // the map keeps a paused row for every coach she has ever worked with, so a former coach's card
      // still carries what the two of them had. A single snapshot field for «her coach's chemistry»
      // would have thrown that away and made going back unreadable.
      //
      // ⚠ NO GATE OF ITS OWN HERE. The bar lives in `chemistry.ts` beside the number it reads; a
      // second condition on this line would be the two-arithmetics defect this file's other notes
      // keep paying for.
      //
      // ⭐⭐ ROUND 45 #4 (18.09) – AND THE BAR IS PER PAIR NOW, WHICH IS WHY THE SEED AND THE ID ARE
      // HANDED OVER. `chemistryReadableAt` draws this pair's own threshold out of a purpose-scoped
      // sub-stream keyed on (career, coach), so every career sees its relationships surface on a
      // different schedule and every one of those schedules is reproducible. Nothing is persisted and
      // nothing is cached: the two values below are what identifies the pair, and they are what this
      // line already had in its hands.
      // ⭐ ROUND 51 №8 – through `chemistryReadingFor`, which also knows the parent has asked her coach why.
      chemistry: chemistryReadingFor(world, coach.id),
      // ⭐ ROUND 51 №11 – THE SECOND HALF OF THE «?» (shared/protocol/offers.ts has the reasoning):
      // whether the pair is ON THE BOOKS, read off the same row `chemistry` above reads and with no
      // gate of its own. A row exists from the first week she trains with this coach and is never
      // deleted (leaving pauses, it does not reset – state.ts), so this is the one bit that tells
      // «never worked together» from «working, nothing readable yet». ZERO DRAWS, nothing persisted.
      chemistryKnown: world.coachPairs[coach.id] !== undefined,
    }
  })
}

/** HOW LONG BEFORE A COACH'S OWN NUMBER GOES ON HIS PLAQUE – a full season with her (spec §4).
 *
 *  You learn what a coach is worth by employing him: that is what scouting is, and it arrives far too
 *  late to shop with. It is also the payoff of the budget lottery and the reason the corridor on the
 *  card is worth reading at all.
 *
 *  ⚠ SINCE ROUND-21 #7c IT IS THE LENGTH OF A SEASON AND NO LONGER THE GATE ITSELF – see
 *  `coachRevealWeek`, which anchors the reveal to a WEEK OF THE CALENDAR instead of counting off a
 *  stopwatch. It stays exported under this name (world.ts re-exports it, and 111 files import from
 *  there) and it stays load-bearing: half of it is the owner's first-half / second-half split. */
export const COACH_EDGE_REVEAL_WEEKS = WEEKS_PER_YEAR

/** ⭐ ROUND-21 #7c – WHEN THE VERDICT LANDS, AND IT IS A DATE IN HER YEAR RATHER THAN A STOPWATCH.
 *
 *  The owner, 14.08: «У тренера на карточке "Too early to tell 49 weeks of 52" - звучит довольно
 *  смешно, сезон уже сыгран. Мне кажется надо во-первых заменить на "обсудим в межсезонье", а
 *  во-вторых убрать привязку к 52 неделям. Если Тренера меняли в первой половине сезона, тогда это
 *  актуально, если во второй - уже можно готовить "мало времени прошло" или вроде того и сдвигать
 *  эту планку дальше по году, может у нас сейчас так - надо проверить.»
 *
 *  ⚠ IT DID NOT ALREADY WORK THAT WAY, and he asked to be told before anything was built. The old
 *  gate was `weeksTogether >= COACH_EDGE_REVEAL_WEEKS`: a ROLLING 52-week bar off `coachSinceWeek`
 *  and nothing else - no season, no calendar, no hire month anywhere in the function. A coach taken
 *  on in week 2 of a season and one taken on in week 40 were treated identically, and the card he
 *  photographed printed "49 weeks of 52" in an off-season with that season already played, counting
 *  down to a Tuesday three weeks into the NEXT year.
 *
 *  THE BAR IS THE OFF-SEASON NOW, because the off-season is when the question is answerable at all:
 *  a season of results is in, and nothing further is learned until the next one starts. This returns
 *  the FIRST off-season week (`isOffSeasonWeek` – the last `OFF_SEASON_WEEKS` of a season year) of
 *  the season he has been present for, and "present for" is the owner's own split: hired in the
 *  first half of a season, that season counts; hired in the second, it does not, and the bar moves a
 *  year down the calendar.
 *
 *  ⚠ THE ANTI-SHOPPING RULE SURVIVES THE MOVE, AND IN THE SECOND HALF IT GETS STRICTER. §4 exists so
 *  the market cannot be read by hire-look-fire, and the price of one read used to be a flat 52
 *  weeks; it is now 24 at the cheapest (hired at season-week 25, revealed at 49) and 75 at the
 *  dearest (hired at season-week 26). What keeps that honest is that the price is no longer
 *  something the player can pay whenever they like: the reveal is pinned to a week of the CALENDAR,
 *  so a hire timed one week late costs a whole extra year – and what it buys is still a THIRD of a
 *  corridor and never a number (§7).
 *
 *  Pure integer arithmetic on the absolute week. Zero draws, nothing persisted. */
export function coachRevealWeek(sinceWeek: number): number {
  const start = seasonStartWeek(Math.max(0, sinceWeek))
  // His split, in one expression: the first half of a season is a season he was there for.
  const inSecondHalf = Math.max(0, sinceWeek) - start >= COACH_EDGE_REVEAL_WEEKS / 2
  return start + (inSecondHalf ? WEEKS_PER_YEAR : 0) + (WEEKS_PER_YEAR - OFF_SEASON_WEEKS)
}

/** WHERE HE FELL, SAID IN A FAMILY'S OWN WORDS – the three halves of the plaque's second clause
 *  (docs/specs/coach-match-edge.md §7).
 *
 *  ⚠ «THAT BAND» IS THE PRE-REVEAL SENTENCE'S OWN REFERENT, and the pairing is the point. Before the
 *  season is up the card says "Too early to tell WHERE IN THAT BAND"; after it, "the upper end of
 *  that band". One question and its answer, in the same words, pointing at the corridor printed two
 *  lines above - so §4a's shipped copy needed no change at all to carry §7's reformulation.
 *
 *  ⚠ NO PRONOUN NAMES THE COACH (R15-7, owner 09.08). `buildCoachRoster` picks a first name off
 *  COACH_FIRST_M *or* COACH_FIRST_F, so a woman sits on every roster by construction - "his bracket"
 *  would print under Sabine Kobayashi. The band belongs to the RUNG anyway, which is why "that band"
 *  is both the pronoun-free phrasing and the accurate one.
 *
 *  ⚠ AND NONE OF THE THREE PRAISES OR BLAMES. They are coordinates, not verdicts: no evaluative word
 *  appears in any of them, the frame around them is byte-identical, and the card draws all three in
 *  the same colour (`.cm-plaque` is deliberately not accent-coloured). A low draw is reported exactly
 *  as a high one is - «мы ни за что не наказываем», read as a rule about copy. */
/** ⭐⭐ REWRITTEN 20.08, ALL OF THEM – the owner could not read the old ones and said so:
 *  «я значит не так понял эту фразу про "that band" и вообще что это такое, думаю, что и у игроков
 *  такой вопрос может возникнуть… фразу про "that band" точно надо переписать в более понятной
 *  манере, и, вероятно, все 3 фразы даже, а не только эту одну».
 *
 *  ⚠ THE REFERENT WAS THE WHOLE PROBLEM. "That band" pointed at the uplift corridor printed two lines
 *  above on the card (`+1.2-3.4% a season`), and a sentence whose subject lives in another element is
 *  a sentence that only works if the reader's eye has been where the author's was. He read it, wrote
 *  the game, and still did not know what it meant – so no player will.
 *
 *  ⭐ THE FIX IS TO NAME THE COMPARISON INSTEAD OF POINTING AT IT. What the placement actually means
 *  is "against other coaches costing what he costs", and now it says that. No referent, no figure,
 *  and the sentence stands alone wherever it is printed.
 *
 *  ⚠⚠ AND NO PRONOUN, WHICH IS WHY IT SAYS "THIS PRICE" AND NOT "HIS". R15-7: a slot's gender is
 *  fixed, so "his" is right today and wrong the moment a portrait is swapped - the plaque has never
 *  carried one and `coach-edge.test.ts` enforces it across all eleven states. The first draft of this
 *  rewrite said "his price" in every line and the guard caught all of them at once.
 *
 *  ⚠⚠ IT TOOK FOUR GOES, AND THE OWNER WROTE THE FOURTH. The record is short and it is the useful
 *  part of this comment:
 *    «the upper end of that band»    - the referent was an element two lines up on the card. He wrote
 *                                      this game and could not read it, so no player would.
 *    «more than most at this price»  - visible referent, WRONG SUBJECT. Centring the fee made a line
 *                                      about her progress read as a coach complaining about wages:
 *                                      «звучит как "мне недостаточно платят"».
 *    «more than most coaches would»  - still a statistic wearing a person's coat.
 *    what is here now                - HIS OWN DRAFT, edited to fit. A coach does not compare
 *                                      himself to a population; he says what he hoped for and what
 *                                      he is seeing. «Давай как-то попробуем абстрагироваться от
 *                                      бендов и цены и более доступным языком донести эти мысли.»
 *
 *  ⚠ THE REGISTER IS STILL SYMMETRIC, which is what the no-praise rule was protecting: "more than"
 *  and "less than I had hoped for" are the same sentence with one word moved, so a low draw is
 *  reported exactly as calmly as a high one.
 *
 *  ⚠ "HER PROGRESS" IS THE SHARED REFERENT. §7's pairing needs the revealed sentence and the not-yet
 *  arm to point at one thing, and now both are about the girl rather than about the man or his fee.
 *
 *  ⚠ NO PRAISE EITHER - `good`, `better`, `value`, `bargain` and their family are banned outright, so
 *  a low draw is reported in the same register as a high one. Measured: every composed sentence is
 *  50-59 characters, inside the 49-58 band the old nine occupied and under §4a's 60-character
 *  two-line ceiling at 320px. */
const PLACEMENT_PHRASE: Record<CoachEdgePlacement, string> = {
  upper: 'more than I had hoped for',
  middle: 'about the pace I expected',
  lower: 'less than I had hoped for',
}

/** THE PLAQUE, IN ONE SENTENCE (docs/specs/coach-match-edge.md §7 + §8a) - what the coach she
 *  actually has turned out to be, or that it is too early to say.
 *
 *  ⚠ IT IS COMPOSED HERE AND NOT ON THE SCREEN, because its two halves answer to DIFFERENT THINGS
 *  and keeping them apart is the whole of §8's ruling 1. The PLACE follows the MAN (a pure draw off
 *  his id, which fire-and-rehire cannot move); the CONFIDENCE follows the CLOCK (`coachSinceWeek`,
 *  which fire-and-rehire restarts). A component holding both would be a second copy of that rule,
 *  and the failure mode is silent: a re-hired coach reading as a different person.
 *
 *  ⚠ THREE BANDS OF CERTAINTY, AT ONE / TWO / THREE-AND-ON SEASONS, and the hedge is the only thing
 *  that moves between them (§8a: «one season is a small sample … by the third the hedge goes»). This
 *  is the radar's own fog applied to a person - confidence grows with observation - and it costs
 *  nothing: no number changes, only how certain the words are. Three rather than two because the
 *  product of §8a is that a long relationship is worth something ON SCREEN by itself, and with two
 *  bands the second season shows the player nothing new. It saturates at three, for the reason §8b
 *  gives for its own curve: the knowledge of a person is mostly acquired early.
 *
 *  ⚠ AND NO SENTENCE QUOTES HIS NUMBER, at any tenure. The only numerals any of these can print are
 *  the weeks of the season she has not finished yet - a clock, never a value.
 *
 *  Player copy: short dash only, and no sentence may promise the radar - the whole corridor is under
 *  half a skill point against a visibility floor of 3 (§3), so "you will see it in her game" is a lie
 *  this screen could not back. */
export function coachPlaqueLine(view: {
  placement: CoachEdgePlacement | null
  /** the week she is in now */
  week: number
  /** the off-season week the verdict lands in – `coachRevealWeek(coachSinceWeek(world))` */
  revealWeek: number
  seasonsTogether: number
}): string {
  // ⭐ ROUND-21 #7a/#7b – THE PRE-REVEAL SENTENCE NAMES THE OFF-SEASON AND COUNTS NOTHING.
  //
  // #7a: «надо во-первых заменить на "обсудим в межсезонье"». The verdict is a conversation the
  // off-season has, so that is what both arms say; "too early to tell" said only that it was not
  // now, which is why it read as absurd printed in an off-season with the season already played.
  //
  // #7b: «во-вторых убрать привязку к 52 неделям». No numeral survives on either arm. A rolling
  // 52-week bar was the wrong clock for a question the SEASON answers, and printing its progress
  // made the card argue with the calendar beside it.
  //
  // ⚠ WHICH ARM IS THE WHOLE OF #7c, AND IT IS READ OFF THE SEASON SHE IS IN rather than off the
  // hire month directly. Same season as the reveal -> the coming off-season is the one, which is
  // his «в первой половине сезона - тогда это актуально». A season short -> «мало времени прошло»
  // and the bar is named a year out. Reading it this way means the sentence FOLLOWS the calendar:
  // a coach hired in week 40 says "ask next off-season" all through that autumn and switches to the
  // near arm by himself when the new season opens, which is the «сдвигать эту планку дальше по году»
  // half. Deriving it from the hire month would have needed a second rule to do that.
  //
  // ⚠ AND «THAT BAND» IS STILL THE REFERENT ON BOTH (§7's pairing): the plaque asks where in the
  // corridor printed two lines above, and the revealed sentence answers in the same words. The
  // LENGTHS are measured, not taste - 52 and 51 characters, inside the 49-58 the nine revealed
  // sentences occupy and under the 60-character two-line ceiling §4a/§7 measured in a real browser
  // at 320px. So both wrap to exactly two lines at 320px and at 375px, and the card does not jump
  // when the reveal lands.
  if (view.placement === null) {
    return seasonIndexOf(view.week) === seasonIndexOf(view.revealWeek)
      ? 'Her progress – I will know in the off-season.'
      : 'Her progress – too soon, ask next off-season.'
  }
  const place = PLACEMENT_PHRASE[view.placement]
  // ONE SEASON IS ONE LOOK. The hedge is doing honest work here: a season is a small sample and the
  // sentence says so in the register a parent would use, not in a confidence interval.
  if (view.seasonsTogether <= 1) return `A season in – it looks like ${place}.`
  // TWO SEASONS: THE FIRST READ SURVIVED A SECOND YEAR. "It holds" is the whole of the middle band -
  // the same placement, arrived at twice.
  if (view.seasonsTogether === 2) return `Two seasons in and it holds – ${place}.`
  // THREE AND ON: THE HEDGE IS GONE, and its absence is the confidence. No counter either - "season
  // after season" saturates the way §8a says the knowledge does, and it cannot go stale at ten.
  return `Season after season – ${place}.`
}

/** WHAT THE COACH'S EDGE IS WORTH ON THIS CAREER, as the UI needs it (docs/specs/coach-match-edge.md
 *  §4 and §7) - the rung's corridor always, and WHERE IN IT HE FELL once she has had him for a season.
 *
 *  ⚠ THE ENGINE OWNS "HAS HE BEEN HERS FOR A SEASON", not the component. It is a rule about the
 *  career, it decides whether the reveal may be shown at all, and a screen that re-derived it from a
 *  hire date would be the second copy of a rule this file already keeps - `coachSinceWeek` is the
 *  SAME "weeks together" the radar's fog reads, so a coach cannot be new to his plaque and old to her
 *  confidence on the same Tuesday.
 *
 *  ⚠ FIRE-THEN-REHIRE RESETS THE CLOCK, AND DOES NOT RESET THE PLACE (§8, ruling 1). `coachSinceWeek`
 *  is the week the current arrangement began, so a man who is let go and taken back has to earn his
 *  plaque again - which is what "a full season with her" literally says, and it is the conservative
 *  direction for the anti-shopping rule §4 exists for. What he cannot do is come back a DIFFERENT
 *  coach: the placement is re-derived off his id, so it is the same verdict waiting behind the same
 *  season, and only the hedging has started over.
 *
 *  Derived at snapshot time; persists nothing, exactly like `coachMarket` and `coachBilling`.
 *
 *  ⚠ THE RETURN TYPE IS THE WIRE'S OWN – `Snapshot['coachEdge']` SINCE F-06 (26.09). All nine
 *  members were declared here too, identical to the snapshot's nine and with a second set of
 *  docstrings saying the same things in slightly different words. The notes that hung off those
 *  members are kept below VERBATIM; the wire's own remain on `Snapshot.coachEdge`.
 *
 *  **`corridorPct`** –
 *  [lo, hi] pp per match for the rung she is on - [0, 0] self-coached, which is not a corridor
 *
 *  **`travelCorridorPct`** –
 *  ⭐ ROUND-21 #2, THE LAST OPEN ITEM – ...AND THE SAME BAND DOUBLED, for a family whose coach is on
 *  the trip with her. `null` when this family would not send him (no coach, or the stance off), so
 *  a career that leaves him at home reads exactly what it read before.
 *
 *  ⚠ IT IS A BRACKET AND NOT HIS FIGURE, exactly like `corridorPct` beside it - see
 *  `coachEdgeCorridorPp`, which is cut from the tier table and reads no coach id. §7's rule that no
 *  screen may quote his own value is untouched, and so is §4's that the market may not quote a man.
 *
 *  **`placement`** –
 *  WHICH THIRD of that corridor he landed in, or null while there is nothing honest to show. His
 *  own pp figure is deliberately NOT on this view: it is not observable in principle (§7).
 *
 *  **`revealed`** –
 *  is `placement` set - the plaque's own gate, so the screen never asks twice
 *
 *  **`weeksTogether`** –
 *  how long they have been together, in weeks
 *
 *  **`revealWeek`** –
 *  ⭐ ROUND-21 #7c: ...and THE WEEK THE VERDICT LANDS IN – an off-season, absolute, not a duration.
 *  Was `revealAfterWeeks: 52`, a rolling bar that ignored the calendar; see `coachRevealWeek`.
 *
 *  **`seasonsTogether`** –
 *  the same clock in whole seasons - what §8a bands the plaque's confidence on
 *
 *  **`plaqueLine`** –
 *  the plaque, written: place x confidence, one sentence
 *
 *  **`travelLine`** –
 *  ⭐ ROUND-21 #2 – THE ONE SENTENCE THAT KEEPS THE SECOND FIGURE HONEST, or '' when there is no
 *  second figure. See `TRAVEL_EDGE_LINE` for why it names a condition instead of claiming a
 *  doubling, and why it is composed here rather than on the card.
 */
export function coachEdgeView(world: WorldState): Snapshot['coachEdge'] {
  const tier = coachTierById(world.coachId)
  const since = coachSinceWeek(world)
  const weeksTogether = Math.max(0, world.week - since)
  // ⚠ SEASONS ARE DERIVED HERE AND NOT IN THE COMPONENT, for the same reason the reveal gate is:
  // "how long has he been hers" is the engine's question, and the confidence bands are one more
  // reading of the answer. Whole seasons only - a partial one has not been observed yet.
  const seasonsTogether = Math.floor(weeksTogether / WEEKS_PER_YEAR)
  // ⭐ ROUND-21 #7c – THE GATE IS A DATE NOW. It was `weeksTogether >= COACH_EDGE_REVEAL_WEEKS`, and
  // the copy above may only promise an off-season if the reveal really arrives in one: a sentence
  // this screen could not back is the failure mode the whole plaque family is written against.
  const revealWeek = coachRevealWeek(since)
  const seasoned = world.coachId !== null && world.week >= revealWeek
  const placement = seasoned ? coachEdgePlacement(world.seed, world.coachId) : null
  // ⚠ `revealed` IS "THERE IS A PLACE TO NAME", not "the clock is up" - so a degenerate corridor
  // (a zeroed bench table, an id no roster knows) leaves the card saying it is too early rather than
  // announcing a reveal with nothing behind it. The two can only disagree in a state that cannot
  // ship, and disagreeing quietly is exactly how a screen ends up printing an empty plaque.
  const revealed = placement !== null
  // ⭐ ROUND-21 #2, THE LAST OPEN ITEM – the same stance the fare is charged on, asked of the same
  // predicate the flow, the commentary and the week's story ask. The corridor is a fact about the
  // rung; whether it is doubled this season is a fact about the FAMILY, and only one function in this
  // engine is allowed to answer that.
  const travels = coachTravelsWithHer(world)
  return {
    corridorPct: coachEdgeCorridorPp(tier),
    travelCorridorPct: travels ? coachEdgeCorridorPp(tier, true) : null,
    placement,
    revealed,
    weeksTogether,
    revealWeek,
    seasonsTogether,
    plaqueLine: coachPlaqueLine({ placement, week: world.week, revealWeek, seasonsTogether }),
    travelLine: travels ? TRAVEL_EDGE_LINE : '',
  }
}

/** ⭐ ROUND-21 #2, THE LAST OPEN ITEM – WHAT THE SECOND FIGURE IS FOR, in one sentence under it.
 *
 *  ⚠ «TWICE THAT ON THE TRIPS», NEVER «DOUBLED». The travel helping is gated on `coachTravelFareFor`,
 *  which sends him only to rungs that pay prize money unless the family has opened the junior stance
 *  as well - so a J-series week doubles nothing even for a family that always sends him, and a card
 *  that said "the corridor is doubled" would be quoting a season this girl may not be playing yet.
 *  What IS unconditionally true is the conditional: on the trips the coach travels to, twice that.
 *
 *  ⚠ IT QUOTES NO NUMBER AT ALL, deliberately, and it sits under a plaque that quotes none either.
 *  The figure is on the line above it (`edgeTravelPct`), which is a price bracket; this sentence's job
 *  is the CONDITION, and a second copy of the numbers here would be one more place for them to drift.
 *
 *  ⚠ AND IT DOES NOT TOUCH THE PLACEMENT, which needs no qualifier beside it: the helping scales the
 *  corridor rather than shifting it, so the upper third of 0.5-0.9 IS the upper third of 1.0-1.8 and
 *  «the upper end of that band» stays true of both bands at once (`coachEdgeCorridorPp`). The plaque
 *  is a fact about the man; this is a fact about the trip; neither has to hedge the other.
 *
 *  ⚠ NO PRONOUN NAMES THE COACH (R15-7, owner 09.08) - `buildCoachRoster` puts a woman on every roster
 *  by construction, so "the trips he travels to" would print under Sabine Kobayashi. Short dash, and
 *  45 characters: inside the 60 a real browser measured as the two-line ceiling for this column at
 *  320px (§4a), so it costs the card the same two lines the plaque costs. */
export const TRAVEL_EDGE_LINE = 'Twice that on the trips the coach travels to.'

/**
 * HOW MUCH ROOM IS LEFT IN HER, in one sentence - the context every number on screen T is relative to.
 *
 * ⚠ WHY THIS EXISTS (owner, 08.08). `coachSeasonUplift` is a share of REMAINING headroom, so as she
 * fills her ceiling every rung's quote collapses towards zero AND towards each other. Measured on the
 * owner's own save at 93.4% realised: the cheapest budget coach prints +0.1-0.2% and the dearest elite
 * one +0.2-0.5%, so the entire ladder fits inside four tenths of a point and his $312/wk high coach
 * reads identically to the elite rung above it. The market had stopped discriminating and the screen
 * said nothing about why - which is how a number that moves on its own reads as a swindle.
 *
 * ⚠ IT IS A SENTENCE, NOT A STAT, and deliberately: `KidScreen` keeps her ceiling behind a fog of war
 * («the truth never crosses this line - `Snapshot` carries no `skills`»), so printing "93.4% of her
 * potential" here would hand the player through the back door the whole radar design exists to shut.
 * A band of four phrasings says the thing that changes a decision - is a better coach worth buying -
 * without ever quoting the ceiling itself.
 *
 * ⭐ ROUND-23 #1 - AND THE BAND NOW HAS A NAME IN FRONT OF IT. Owner, 19.08: «Давай как-то по-другому
 * оформим подсказки про уровень девушки на карточке тренера. Может что-то вроде "она близка к своему
 * потолку" или "ещё есть куда расти" или "у неё большой потенциал" или что-то в таком духе, что даст
 * игроку понять более явно».
 *
 * ⚠ HE IS NOT ASKING FOR THE NUMBER, and the fog-of-war ruling two paragraphs up STANDS. Every one of
 * his three examples is a BAND said in plain words - "big potential", "still room to grow", "close to
 * her ceiling" - which is the quantity this function already computes and was already saying, only
 * buried inside a remark. What changes is that the band is now the first thing on the line, in its own
 * two or three words, with the argument for it after a dash. Nothing new is revealed: `realised` is
 * still bucketed to four values before a word of it is written, so the sentence carries exactly the
 * two bits it carried yesterday.
 *
 * ⚠ THE LABEL AND THE SENTENCE ARE ONE STRING, joined by `ROOM_NOTE_SEP`, because `Snapshot` carries
 * `coachRoomNote` as a plain `string` and this wave may not widen the protocol. Screen T splits on the
 * FIRST separator to set the label in bold; a note with no separator degrades to a plain sentence
 * there, so the split can never be the thing that empties the line.
 *
 * ⚠ MONOTONE IN HEADROOM AND UNABLE TO FLICKER. `realisedShare` divides a numerator that only rises
 * by a denominator that is a career CONSTANT - her birth build and her ceiling are both fixed the
 * week she is created, and round 34 bundle I's normaliser is a pure function of the shipped age
 * curve and the shipped coach ladder, so it is as still as they are - and `growSkills` adds `rate * headroom * luck` with `weekLuck` positive at
 * both ends, so skills only rise until `declineFactor` opens at 29. The band index is therefore
 * non-decreasing week over week on a career that is merely progressing, with no hysteresis needed
 * and nothing persisted to give it any. `tests/coachTiers.test.ts` ticks a real career and asserts
 * exactly that.
 *
 * ⚠⚠⚠ AND THE NO-FLICKER CLAIM ABOVE IS WHY ROUND 38 #7b HAD TO EXIST. Every word of it is true
 * WHILE SHE IS GROWING and false the week she stops: `growSkills` only ever adds until
 * `declineFactor` opens, so past that week the numerator FALLS and the band walks BACKWARDS. See
 * `coachDeclineNote` below for the sentence a 35-year-old was actually being shown. From that week
 * this function no longer reads `realisedShare` at all.
 *
 * Pure, zero draws, derived at snapshot time.
 */
export function coachRoomNote(world: WorldState): string {
  const ref = coachRoomNoteRef(world)
  return ref === null ? '' : en(ref)
}

/** ⭐ RU-23 – THE REF BESIDE `coachRoomNote`, and the string above is its English: one decision, two spellings that cannot differ. A note is a READ – a label, the separator and an argument (`coachRead`) – so a screen that sets the label in bold
 *  shows the two parts each in its own language. A band row's two parts are keys of their own (the seat `coach.room` names them from `ROOM_BANDS` itself); past the peak the argument is the decline note's, with its
 *  count and its rank move as holes. `null` where the engine has nothing to say. */
export function coachRoomNoteRef(world: WorldState): CopyRef | null {
  // ⚠⚠ PAST THE PEAK THE QUESTION CHANGES, AND SO DOES THE ANSWER (round 38 #7b). The headroom read
  // below is not wrong – it is measuring something that has stopped being the subject.
  const decline = coachDeclineNoteRef(world)
  if (decline !== null) return decline
  const band = roomBandRow(world)
  if (band === null) return null
  return coachRead({ k: band.label }, { k: band.note })
}

/** ⭐ ROUND 39 #2b (REOPENED 08.09) – ONE BAND READ UNDER TWO SENTENCES, the `declineRead` pattern
 *  applied to the growing half. The long room note (the market list, above) and the short plate
 *  (Home, `coachRoomShort` below) both resolve her band through this one lookup – one realisation,
 *  one threshold walk, one table row – so the two surfaces can never disagree about which rung she
 *  is on: mutate the band and both sentences move together, which is exactly what
 *  `tests/r39-coach-short.test.ts` walks. Null where there is nothing to say (no room at all),
 *  which both callers already treat as «say nothing» – the round-34 child guarantee, in the data. */
function roomBandRow(world: WorldState): { label: string; note: string; short: string } | null {
  const realised = realisedShare(world)
  return realised === null ? null : ROOM_BANDS[coachRoomBandIndex(realised)]
}

// =================================================================================================
// ⭐⭐⭐ ROUND 38 #7b / #6d – WHAT IS GOING, RATHER THAN WHAT IS LEFT
// =================================================================================================
//
// ⚠⚠ THE DEFECT, MEASURED ON THE OWNER'S OWN WEEK-1115 SAVE AND NOT ARGUED. `realisedShare` is
// `gained / (room x reachable)` with `gained = Σ(skills − born)`. Past `declineStart` those skills
// FALL, so `gained` falls with them, and an ageing career walks BACKWARDS down the ladder the
// no-flicker note above promises is monotone. His Alice Martin – 35.3 years old, 80.4% of the body
// she had at her peak, #141 on a table she once finished #20 on – was reading:
//
//     «Huge potential – most of her game is still ahead of her, and this is where a coach buys the
//      most.»
//
// She was in band 0 of 4 at +27.42 gained of an 80.44 room. The measure has no notion of a peak, so
// it cannot tell a girl who has not filled her room from a woman who filled it and is losing it.
//
// ⚠ THE HEADROOM MEASURE IS NOT WRONG AND IS NOT TOUCHED. It answers «is there still room worth
// buying», which is the right question right up until the week there is no room to buy at all:
// `ageFactor` returns 0 from `declineStart`, so from that week `growWeek`'s whole rate is 0 and no
// rung of the ladder adds a point to her. What changes here is which question gets answered.
//
// ⚠⚠ THE GATE IS HER OWN `declineStart` AND MAY NEVER BE THE CONSTANT. `ageCurveOf` resolves the
// pair round 31 #10 drew for this career and pulls it earlier by the weeks she has lost;
// `ECONOMY.development.ageCurve.declineStart` is the shipped 29 for everybody, which is precisely
// the bug that round fixed. Alice's is 28.85 – close, and a career that drew 31 and lost a season to
// injury is not.
//
// ⚠⚠ AND IT IS THE ONLY PLACE IN THIS MODULE THAT PRINTS A DIGIT, DELIBERATELY. The fog-of-war rule
// on `coachRoomNote` above forbids quoting her CEILING – `Snapshot` carries no `skills` and
// `KidScreen`'s whole radar design exists to keep it that way. Nothing below reads her ceiling. It
// reads her RANK, which the game prints on four screens already, and her body's share of its own
// peak, which has crossed the wire as `Snapshot.physicalShare` since round 31 #9. The owner asked
// for exactly this, 07.09, and gave three examples of the register he wanted: «ей осталось играть
// пара лет», «она упала в рейтинге за год на N», «она ниже своего лучшего года на N позиций».
//
// ⚠ WHAT IS NOT SAID IS AS MEASURED AS WHAT IS. «A couple of years» is NOT derivable as a couple:
// the number the engine can stand behind is how long her body has before `ENDINGS.lastOfferPeakShare`
// makes the winter question final, and on his save that is 6.45 years, not two. So the sentence says
// six. A prose figure that cannot move with its constant is the R2-02 hazard, and a prose figure
// that contradicts the constant is worse.
//
// ⭐⭐ ROUND 39 #13a AMENDS THE PARAGRAPH ABOVE – the 0.55 stop was the wrong END for this sentence,
// and the owner met the proof at 29.0: «Ей почти 29, а тренер говорит, что она протянет ещё 13
// сезонов, при этом она уже начинает постепенно сдавать». Both sides were right: 13 IS the walk to
// 0.55 (age ~41-42, the winter the QUESTION runs out – Federer territory, reachable and earned), and
// 13 is absurd as a coach's read on a body that is already sliding. The sentence now walks to
// `COACH_BODY_END_SHARE` below – the model's own end of a professional body – and his «пара лет»
// register lands on its own: measured on the #7b fixture's shape (35.3, 80.4%), the sentence says
// two. The full before/after table is in `tools/r39-body-seasons.ts`'s output, in the round ledger.

/** ⭐ THE LABEL – «Past her peak» – and it is deliberately NOT one of `ROOM_BANDS`'. Those four are a headroom ladder
 *  and this is not a rung of it; reusing «Close to her ceiling» here would say the one thing that is
 *  now false – there is no ceiling left to be close to. `tests/component/round24-coach-card.test.ts`
 *  sweeps all four off Home by name, so a label borrowed from that list would also silently re-open
 *  the round-34 complaint on a fourteen-year-old's screen.
 *
 *  ⭐ RU-23 – IT IS A REF NOW (a key of its own, `Past her peak`), and the label is the FIRST PART of every read below it: see `coachRead`. */
const DECLINE_LABEL_REF: CopyRef = cp`Past her peak`

/** ⭐⭐ ROUND 39 #13a – WHERE A PROFESSIONAL BODY ENDS, for the coach's sentence and nothing else.
 *
 *  ⚠ IT IS 0.70 AND NOT `ENDINGS.lastOfferPeakShare`, AND THE DIFFERENCE IS TWO DIFFERENT ENDS.
 *  0.55 is where the retirement QUESTION runs out (`ending.ts`, the owner's own 26.08 dial: age
 *  ~41.2, «Federer's age, reachable only on a body kept well») – the borrowed-time tail a career may
 *  choose to play. 0.70 is the model's own end of a professional body: it is the share the DELETED
 *  hard finish mapped to, and `tests/ending.test.ts` still pins the equivalence – the off-season her
 *  body first reads 70% is the off-season she is first 38, which is exactly the claim
 *  `stopAskingAgeYears: 38` was deleted and replaced on. A coach saying «her body has about N more
 *  seasons in it» is talking about seasons of PROFESSIONAL TENNIS, not about the last winter anybody
 *  asks – walked to 0.55 the sentence told a barely-declined 29-year-old «about 13 more seasons»
 *  (age 42) in the same breath as «down 1 place on the year», which is the contradiction the owner
 *  reported. Measured across the decline (tools/r39-body-seasons.ts, table in the round-39 ledger):
 *  29.0/99.7% says 9 instead of 13, and the #7b fixture's shape (35.3, 80.4%) says 2 – his own
 *  «ей осталось играть пара лет» register from 07.09.
 *
 *  ⚠ A DIAL, LIKE THE 0.55 IT SITS BESIDE – if the pinned 70%⇔38 equivalence ever moves, this is
 *  the constant that has to move with it, and the tripwire in ending.test.ts is what makes that a
 *  loud event instead of a silent drift. */
export const COACH_BODY_END_SHARE = 0.7

/** HOW MANY MORE SEASONS THE BODY HAS, walked forward off her CURRENT share at her OWN curve.
 *
 *  ⚠ THE STOP WAS `ENDINGS.lastOfferPeakShare` FROM ROUND 38 #6d TO ROUND 39 #13a and is
 *  `COACH_BODY_END_SHARE` now – see that constant for the two ends and the owner's report that
 *  forced the split. Still not a mood about ageing: it is the engine's own (pinned) equivalence
 *  read forward, and it moves the day the owner moves the dial.
 *
 *  ⚠ A LOOP AND NOT A FORMULA, for `ageAtPhysicalShare`'s own reason one file over: the loss
 *  compounds against a factor that rises every WEEK, and a once-a-year evaluation is 2-3 points out.
 *  ⚠ AND IT WALKS HER MEASURED SHARE RATHER THAN HER AGE, so a save whose peak was frozen anywhere
 *  but on the shipped curve still reads its own body. The cap is a guard against a `declineFactor`
 *  of 0 (impossible past `declineStart`, which is this function's only caller's gate) and never a
 *  balance number: forty seasons is longer than any career the model can produce. A body already at
 *  or under the stop walks zero weeks and the callers' `max(1, …)` says «about 1 more season» for
 *  the whole 0.70-0.55 tail, which is the honest floor: the question is still being asked there.
 *
 *  ⭐⭐ ROUND 40 #14b – THE STOP IS A PARAMETER NOW, AND THERE IS STILL EXACTLY ONE WALKER. The
 *  warning below needs the same forward walk aimed at the OTHER end – `ENDINGS.lastOfferPeakShare`,
 *  the winter the question runs out – and a second copy of this loop is a loop that can be edited in
 *  one place and not the other, which is `physicalShareOf`'s own reason for existing one file over.
 *  The default is `COACH_BODY_END_SHARE`, so every caller that does not pass one is byte-identical
 *  to what shipped.
 *
 *  Returns null when the save carries no peak to measure against. */
function seasonsOfBodyLeft(
  world: WorldState,
  bounds: AgeCurveBounds,
  age: number,
  stop: number = COACH_BODY_END_SHARE,
): number | null {
  const peak = world.peakPhysical
  if (!peak || peak <= 0) return null
  let share = physicalMean(world.skills) / peak
  if (!Number.isFinite(share)) return null
  let walked = age
  let weeks = 0
  while (share > stop && weeks < 40 * WEEKS_PER_YEAR) {
    share *= 1 - declineFactor(walked, bounds)
    walked += 1 / WEEKS_PER_YEAR
    weeks++
  }
  return weeks / WEEKS_PER_YEAR
}

// =================================================================================================
// ⭐⭐⭐ ROUND 40 #14b – HOW MANY WINTERS BEFORE THE QUESTION RUNS OUT. ONE DERIVATION, THREE VOICES.
// =================================================================================================
//
// THE OWNER, 08.09, on the recommendation that came out of r39 #14b's measurement: «да, это именно
// то, о чем я и говорил. Где-то тренер может подсветить, где-то она сама, где-то финальный экран
// сезона. Давай сделаем.» And on when it should speak: «за сезон-два до того».
//
// ⚠⚠ THIS ADDS NO BAND AND NO MECHANIC, AND THAT IS THE MEASUREMENT'S OWN VERDICT rather than a
// scoping decision (both tables are in docs/rounds/round-40.md):
//
//   * THE PLATEAU WINDOW CAN CARRY NO TRIGGER. `tools/r40-retire-trigger.ts`, 108 careers x 900
//     weeks: the card asks on 52 of them and she LATER beat the rank she held that day in 52 of 52.
//     The body cannot speak there either – `declineStart` IS 29 and the plateau branch cannot fire
//     past `askFromAgeYears` = 29, so `physicalShare` is exactly 1.000 at every one of those asks.
//   * AND PAST 29 THE SHIPPED BAND IS ALREADY THE HONEST PLACE. `tools/r40-age-branch.ts`, 108
//     careers x 1900 weeks: the median number of titles she still wins after a band fires reaches
//     ZERO only at the shipped 0.55. At 0.70 she still wins a median of 1 and as many as 11; at
//     0.80, 3 and as many as 17. An earlier «she is done» takes trophies off her.
//
// ⭐ So what was missing was never a state – it was WARNING. Nothing on any screen said the last
// winter was coming until it arrived. This is that number, and the three surfaces that speak it
// (the coach's card, her own voice on the winter card, the season's wrap-up) all read THIS function.
//
// ⚠⚠ IT IS EXACT RATHER THAN ROUNDED, AND THE EXACTNESS IS WHAT LETS THE COPY SAY «the next one».
// The walk gives the WEEK her share crosses the final band; the question is only ever raised on one
// week of the year (`resolveEndings` 7d: `week % WEEKS_PER_YEAR === WEEKS_PER_YEAR - OFF_SEASON_WEEKS`),
// so the last ask is the first such week at or after the crossing and the count is a subtraction on
// the calendar, not a rounding of years. `Math.round(years)` would have claimed «next winter is the
// last» on a career whose crossing lands two off-seasons out.
//
// ⚠ WHAT CAN STILL MOVE IT, said out loud because a warning that is quietly wrong is worse than no
// warning: `ageCurveOf` pulls her `declineStart` EARLIER by the weeks she loses to injury, so a bad
// layoff inside the window steepens the walk and can bring the last winter forward. It cannot push
// it back – nothing in the engine returns physical share – so the projection errs on the late side
// only, which is the honest direction for a warning.
//
// ZERO DRAWS, on any stream: a walk over persisted state and two subtractions on the calendar.

/** ⭐ «за сезон-два до того» – HIS WINDOW, AS A CONSTANT. It speaks at this many winters or fewer
 *  and says nothing before, because a warning that fires for eight seasons is wallpaper (the
 *  `DRAW_CLAUSES` warning in SeasonScreen.vue, which this project keeps re-learning).
 *
 *  ⚠ MEASURED, AND IT IS A COUNT OF ASKS RATHER THAN OF YEARS, so it holds on every career curve
 *  instead of on the shipped one. `tools/r40-last-winter.ts` walks four of them (a drawn 29, a
 *  direct-route 27, a late 31, and a 29 with 40 weeks lost to injury): on all four the warning opens
 *  exactly two off-seasons before the final one, counts 2 then 1, and goes quiet on the winter
 *  itself. On the drawn-29 career that is the off-seasons at 40.5 and 41.5 against a last word at
 *  42.5 – 104 weeks on the coach's card, 36 on Home's rotating plate, two cards on each of the two
 *  surfaces that only exist at the wrap. */
export const LAST_WINTER_WARN_SEASONS = 2

/** The off-season week the retirement question is raised on – `resolveEndings` 7d's own test, read
 *  forward instead of re-derived, so this count can never name a week the ask does not use. */
const RETIRE_ASK_WEEK_OF_YEAR = WEEKS_PER_YEAR - OFF_SEASON_WEEKS

/** The first week the question is raised on, at or after `week`. Correct for a negative week too:
 *  the modulo is normalised rather than assumed positive, which is `seasonIndexOf`'s own care. */
function askWeekAtOrAfter(week: number): number {
  const into = ((week % WEEKS_PER_YEAR) + WEEKS_PER_YEAR) % WEEKS_PER_YEAR
  const delta = RETIRE_ASK_WEEK_OF_YEAR - into
  return week + (delta >= 0 ? delta : delta + WEEKS_PER_YEAR)
}

/** ⭐⭐⭐ HOW MANY OFF-SEASONS ARE LEFT BEFORE THE LAST ONE, or null when nothing should be said.
 *
 *  1 means the NEXT winter is the one the offer arrives `final` on – exactly, not approximately.
 *
 *  ⚠⚠ NOTHING BEFORE `askFromAgeYears`, AND THAT GATE IS NOT REDUNDANT. Before 29 the share is
 *  exactly 1 by construction (`declineStart` IS 29, and `growWeek` freezes the peak the week the
 *  decline starts), so a projection off it would be a projection off a constant – which is precisely
 *  what r39 #14b's plateau measurement proved: a wrecked career reads 100% at 28 as surely as a kept
 *  one. The winter question itself starts at the same age, so a warning before it would be warning
 *  about a question nobody has asked yet.
 *
 *  ⚠ IT IS SILENT ON THE LAST WINTER ITSELF, structurally rather than by a condition on a screen:
 *  on that week the final ask IS this week, the count comes out 0, and `lastWordLine` is the only
 *  thing that should be speaking there.
 *
 *  Null while the save carries no peak, while she is further out than the window, and on any world
 *  whose body never reaches the band inside the walk's forty-year cap. */
export function lastWinterIn(world: WorldState): number | null {
  const age = kidAgeExact(world.week, world.profile.birthMonth, world.profile.birthDay, world.startYear)
  if (age < ENDINGS.askFromAgeYears) return null
  const bounds = ageCurveOf(world.ageCurve, world.careerTotals?.weeksLostToInjury ?? 0)
  const years = seasonsOfBodyLeft(world, bounds, age, ENDINGS.lastOfferPeakShare)
  if (years === null) return null
  // ⚠ BACK TO WEEKS, because the walk counted weeks and only divided to answer its own caller. The
  // round is the float's rounding and never a semantic one – `weeks / 52 * 52` is the same integer.
  const crossWeek = world.week + Math.round(years * WEEKS_PER_YEAR)
  const lastAsk = askWeekAtOrAfter(crossWeek)
  const nextAsk = askWeekAtOrAfter(world.week + 1)
  const winters = Math.round((lastAsk - nextAsk) / WEEKS_PER_YEAR) + 1
  return winters >= 1 && winters <= LAST_WINTER_WARN_SEASONS ? winters : null
}

/** WHERE THE TABLE HAS TAKEN HER, off the seasons the career actually banked.
 *
 *  ⚠ `byTrack.wta.endRank` AND NOT `endRank`. The flat field is and stays the ITF alias
 *  (`SeasonHistoryEntry`'s own note), which is not the table a woman past her peak is playing on;
 *  the per-track row is the professional one. Rows banked before schema v46 carry no `byTrack` at
 *  all and are skipped rather than guessed at – `pruneResults` deleted the results they came from
 *  years before this question was asked.
 *
 *  ⚠ THE YEAR-ON-YEAR MOVE IS ONLY A YEAR WHEN THE TWO SEASONS ARE ADJACENT. Alice's history skips
 *  s6-s8 (a college fork, then seasons with no counting professional result), and «she fell N places
 *  in a year» across a three-season gap is a false sentence with a true number in it. */
export function seasonRankRead(world: WorldState): { yearMove: number | null; belowBest: number | null } {
  const rows: { seasonIndex: number; rank: number }[] = []
  for (const season of world.seasonHistory ?? []) {
    const rank = season.byTrack?.wta?.endRank
    if (typeof rank === 'number') rows.push({ seasonIndex: season.seasonIndex, rank })
  }
  if (!rows.length) return { yearMove: null, belowBest: null }
  const last = rows[rows.length - 1]
  const prev = rows.length > 1 ? rows[rows.length - 2] : null
  const best = rows.reduce((a, b) => (b.rank < a.rank ? b : a))
  return {
    yearMove: prev && last.seasonIndex - prev.seasonIndex === 1 ? last.rank - prev.rank : null,
    belowBest: last.rank - best.rank,
  }
}

/** ⭐⭐⭐ THE COACH'S READ ON A CAREER PAST ITS PEAK, or '' while she is still climbing.
 *
 *  ⚠⚠ '' IS THE WHOLE OF HOME'S GUARANTEE, AND IT IS STRUCTURAL RATHER THAN A `v-if` ON THE SCREEN.
 *  Round 34 #2a took the ceiling read off Home on the owner's own words – «Тренер на главном экране
 *  … написал 14 летней девочке Close to her ceiling … звучит как приговор» – and it may not come
 *  back: a girl who is still growing must see no such line there. `Snapshot.coachDeclineNote` is
 *  EMPTY until the week her body turns, so Home cannot render a verdict on a child even if every
 *  condition on the screen were deleted. Only a career past its peak has anything in the field.
 *  The owner, 07.09: «вполне можно вернуть на home и как раз расширить на старение тоже, чтобы было
 *  видно, что оно пошло».
 *
 *  ⚠ THE SHAPE IS `ROOM_BANDS`', down to `ROOM_NOTE_SEP`, so screen T's ONE splitter (`coachRoomBand`)
 *  sets this label in bold exactly as it sets the other four. A second separator convention would be
 *  the "two sides asking different functions about one question" defect this project keeps finding.
 *
 *  ⚠ THE THREE ARMS ARE FALLBACKS AND NOT MOODS. Every one of them says the seasons her body has
 *  left, because that is the number that always exists past this gate; what varies is which RANK
 *  fact the history can support. She may still CLIMB past her peak – the table is not her body – so
 *  a year she improved falls through to «below her best season», and a career sitting on its own
 *  best falls through to the coach clause, which is the mechanical truth (`ageFactor` is 0 here, so
 *  no rung of the market adds a point to her) rather than a consolation.
 *
 *  Pure, zero draws, derived at snapshot time – exactly like `coachRoomNote` above. */
/** ⭐ ROUND 39 #2a/#2b – ONE DERIVATION UNDER TWO SENTENCES. The long note (the coach card in the
 *  market list) and the short plate (Home) read the same three numbers from the same gate, so the
 *  two surfaces can never disagree about whether she is past her peak or by how much – the "two
 *  sides asking different functions about one question" defect, prevented structurally. Null while
 *  she is still growing, which is the '' guarantee both formatters inherit. */
/** ⭐⭐⭐ ROUND 40 #14b – AND THE WARNING JOINS THE ROW RATHER THAN ARRIVING BESIDE IT. The near-final
 *  case is a fourth field on the SAME read, so the long sentence and the short plate cannot end up
 *  one warning apart: whichever of them speaks this week is speaking off this row. `lastWinter` is
 *  null on every week outside his window, which is what keeps both formatters byte-identical to what
 *  shipped for the whole of the decline before it. */
export type DeclineRead = { seasons: number; yearMove: number | null; belowBest: number | null; lastWinter: number | null }

/** ⭐ RU-23 – exported for `tests/i18n-coach-market.test.ts`, whose oracle rebuilds the pre-ref English from this read and holds the refs to it. */
export function declineRead(world: WorldState): DeclineRead | null {
  const bounds = ageCurveOf(world.ageCurve, world.careerTotals?.weeksLostToInjury ?? 0)
  const age = kidAgeExact(world.week, world.profile.birthMonth, world.profile.birthDay, world.startYear)
  if (age < bounds.declineStart) return null
  const years = seasonsOfBodyLeft(world, bounds, age)
  if (years === null) return null
  return { seasons: Math.max(1, Math.round(years)), lastWinter: lastWinterIn(world), ...seasonRankRead(world) }
}

/** ⚠ ROUND 39 #13c – «down 1 places» had no singular. The seasons clause next to it always had one
 *  (`season/seasons`), so the defect was one word wide and lived in both rank arms.
 *
 *  ⭐ RU-23 – A REF NOW, and the two forms are two keys under one context tag (`gap|`): the singular is its own sentence and the count a hole, the house rule for a counted phrase. The tag keeps the
 *  generic words «1 place» / «{0} places» from ever sharing a Russian row with another surface's places (a nation's place, a seed); Russian has three forms and carries them inside its own row. */
const placesRef = (n: number): CopyRef => (n === 1 ? cp`gap|1 place` : cp`gap|${n} places`)

/** ⭐⭐⭐ ROUND 40 #14b (DRAFT COPY, AWAITING THE OWNER'S WORD) – HIS VOICE FOR THE NEAR-FINAL CASE.
 *
 *  ⚠⚠ IT REPLACES THE `left` CLAUSE RATHER THAN STANDING BESIDE IT, which is the shape the item was
 *  approved in: «Extend that voice for the near-final case rather than adding a second sentence
 *  beside it.» All three arms of his sentence keep their grammar and their rank halves; what changes
 *  is the clause they share, and only on the weeks the warning is on.
 *
 *  ⚠ AND THE CLAUSE IT REPLACES IS DEGENERATE EXACTLY THERE, which is why this is information and
 *  not decoration. `seasonsOfBodyLeft` stops at `COACH_BODY_END_SHARE` and the callers floor it at
 *  1, so «her body has about 1 more season in it» is what he says for the WHOLE 0.70-to-0.55 tail –
 *  three and a half years of an unchanging number. The warning is the part of that tail the parent
 *  can act on.
 *
 *  ⚠ DIGITS, because this note is deliberately the one string on the wire that carries them (see
 *  `Snapshot.coachDeclineNote`). Her own voice spells its counts instead; that split is not an
 *  accident of two authors. */
function lastWinterClauseRef(winters: number): CopyRef {
  return winters === 1 ? cp`her last winter is the next one` : cp`her last winter is ${winters} seasons away`
}

/** ⭐ RU-23 – THE BODY CLAUSE, the ordinary arm of what the note says she has left: one whole sentence per form (1 / many), the count a hole. */
function bodyClauseRef(seasons: number): CopyRef {
  return seasons === 1 ? cp`her body has about 1 more season in it` : cp`her body has about ${seasons} more seasons in it`
}

/** ⭐ RU-23 – THE LONG NOTE'S ARGUMENT, one whole sentence per arm (the rank move and the clause as nested refs): the Russian row owns the order and the plural of each. The label before it is `DECLINE_LABEL_REF`
 *  and the two are joined by `coachRead`. */
function declineArgumentRef(read: DeclineRead): CopyRef {
  const { seasons, yearMove, belowBest } = read
  const left = read.lastWinter !== null ? lastWinterClauseRef(read.lastWinter) : bodyClauseRef(seasons)
  return yearMove !== null && yearMove > 0
    ? cp`down ${placesRef(yearMove)} on the year, and ${left}.`
    : belowBest !== null && belowBest > 0
      ? cp`${placesRef(belowBest)} below her best season, and ${left}.`
      : cp`${left}, and no coach buys that back.`
}

export function coachDeclineNote(world: WorldState): string {
  const ref = coachDeclineNoteRef(world)
  return ref === null ? '' : en(ref)
}

/** ⭐ RU-23 – THE REF BESIDE `coachDeclineNote` (class (b): derived at snapshot time, persists nothing, owes no migration). `null` while she is still growing – the same data-level guarantee the string has. */
export function coachDeclineNoteRef(world: WorldState): CopyRef | null {
  const read = declineRead(world)
  return read === null ? null : coachRead(DECLINE_LABEL_REF, declineArgumentRef(read))
}

// =================================================================================================
// ⭐⭐⭐ ROUND 39 #2b (REOPENED A SECOND TIME, 08.09) – THE DECLINE PLATE ROTATES WITH THE SEASON
// =================================================================================================
//
// The owner, on wave A2's single static sentence:
//
//     «слушай, а можно же чередовать как раз на спаде эти фразочки. давай оставим и «Past her peak
//      – about N seasons left», и «she's down N places» в начале сезона, например или в конце
//      наоборот, «she's below her best» или «she's way below her best» или «she's far below her
//      best», это даст живости и вариативности, уберет статичность.»
//
// ⚠⚠ THE DRIVER IS THE SEASON'S OWN CLOCK AND IT ADDS NO DRAW (invariant 2). He named the axis
// himself – «в начале сезона … или в конце наоборот» – and the week already knows where it sits:
// `seasonStartWeek` (world/ledger.ts) is THE definition of "this season" in this engine, the one
// every money window and every banked row keys on, so the offset below is a subtraction on the
// clock the game already has and not a second one. Nothing is persisted, nothing is rolled, and the
// same world at the same week produces the same sentence for ever – which is what makes this
// rotation and not randomness.
//
// ⚠ WHY THIS MAPPING, AND WHY THE THIRDS FALL WHERE THEY DO. The season is `WEEKS_PER_YEAR` long
// with its last `OFF_SEASON_WEEKS` the off-season, and the year's row is BANKED at week 49
// (`milestones.ts`, the wrap) – the first off-season week. So:
//
//   * EARLY (season weeks 0-16) – the row banked six weeks ago is a whole finished year, and the
//     year-on-year move is at its freshest. His «she's down N places» goes here, his own placement.
//   * LATE (35-51) – the wrap happens INSIDE this third, so the season she has just played becomes
//     the row the comparison reads. «below her best» is the career-spanning measure and it lands
//     exactly as a season closes. His «или в конце наоборот».
//   * MID (17-34) – neither rank fact is news, so the middle holds the body read, «Past her peak –
//     about N seasons left», which is also the one that is always true past this gate.
//
// Thirds of `WEEKS_PER_YEAR` rather than written weeks, so a season that ever changes length keeps
// three phases. Against the round-5 real-dates epoch (week 0 = early January) they read as
// Jan-Apr / May-Aug / Sep-Dec, which is how a tennis year is actually spoken about.

/** WHERE A WEEK SITS IN ITS OWN SEASON. Exported for the pins – the rotation is a claim about the
 *  calendar and a test that cannot name the phase can only re-derive it. */
export type DeclinePhase = 'early' | 'mid' | 'late'

/** The two cuts, as thirds of the season rather than as written week numbers. */
const PHASE_EARLY_END = Math.round(WEEKS_PER_YEAR / 3)
const PHASE_MID_END = Math.round((2 * WEEKS_PER_YEAR) / 3)

export function declinePhaseOf(week: number): DeclinePhase {
  // ⚠ `seasonStartWeek` AND NOT A SECOND MODULO. Same clock as the banked rows, the money windows
  // and the wrap – one definition of "this season" is a standing rule here, and it is correct for
  // negative weeks too because `seasonIndexOf` floors.
  const offset = week - seasonStartWeek(week)
  if (offset < PHASE_EARLY_END) return 'early'
  if (offset < PHASE_MID_END) return 'mid'
  return 'late'
}

/** The three things the plate can say. `seasons` is the FLOOR – `declineRead` guarantees it past
 *  the gate – and the two rank arms exist only when the history supports them. */
type DeclineVariant = 'fell' | 'below' | 'seasons'

/** ⭐⭐ THE ROTATION, AND THE FALLTHROUGH ORDER, IN ONE TABLE. Every row is a preference order and
 *  every row ENDS AT `seasons`, so a phase whose own variant has no true sentence degrades to one
 *  that does rather than to silence: «a variant may only show when it is TRUE» is enforced by the
 *  order, not by a condition on the screen. The two rank arms are each other's second choice, which
 *  keeps the liveliness he asked for on a career where one of them never becomes true. */
const DECLINE_ROTATION: Record<DeclinePhase, readonly DeclineVariant[]> = {
  early: ['fell', 'below', 'seasons'],
  mid: ['seasons'],
  late: ['below', 'fell', 'seasons'],
}

/** ⭐⭐⭐ THE INTENSITY LADDER – MEASURED, NOT PICKED (invariant 5). `tools/r39-decline-rotation.ts`
 *  walks 27 real careers (econ-bench's nine presets x three seeds, the 'player' policy) to the
 *  endings horizon and records the `belowBest` every past-peak week would have rendered: 21,843
 *  past-peak weeks, 21,196 of them with a true below-best (min 1, max 738 places).
 *
 *      1-4    4.2% | 5-9    6.0% | 10-19  8.9% | 20-39   3.7% | 40-79 10.9%
 *      80-149 12.4% | 150-299 28.2% | 300-599 24.9% | 600+   0.8%
 *
 *  ⚠⚠ THE TWO CUTS ARE THAT DISTRIBUTION'S OWN TERCILES – p33 = 79 places, p67 = 257 – so all three
 *  rungs genuinely occur (measured: 33.1% / 33.5% / 33.4% of past-peak weeks) instead of one of them
 *  being decoration. That is the failure mode every round-numbered pair walks into and it is not a
 *  small one: 10/40 puts 77.3% of weeks on «way below» and 10.1% on «below», 25/100 still leaves
 *  60.6% on the top rung, 50/150 leaves 54.0%. The per-BANKED-SEASON view (one row per career-season,
 *  n 445) puts its own terciles at 79 and 273, which is the same answer from a unit that cannot be
 *  outvoted by a long career. The full table is in the round-39 ledger; the tool's `--dump` writes
 *  the sample so the pair can be re-cut without walking 27 careers again.
 *
 *  ⚠ THEY ARE ODD-LOOKING NUMBERS BECAUSE THEY ARE MEASURED ONES. A round pair here would be the
 *  guess invariant 5 exists to stop, and this is copy rather than balance: nothing else reads them.
 *
 *  ⚠ ORDERED LOWEST-FIRST and scanned from the top with `>=`, so the table IS the thresholds: an
 *  edit here is the whole change, and `tests/r39-coach-short.test.ts` pins both edges on both sides. */
export const BELOW_BEST_LADDER: readonly { from: number; text: string }[] = [
  { from: 1, text: "She's below her best" },
  { from: 79, text: "She's far below her best" },
  { from: 257, text: "She's way below her best" },
]

function belowBestShort(behind: number): string {
  for (let i = BELOW_BEST_LADDER.length - 1; i >= 0; i--) {
    if (behind >= BELOW_BEST_LADDER[i]!.from) return BELOW_BEST_LADDER[i]!.text
  }
  return BELOW_BEST_LADDER[0]!.text
}

/** ⭐ RU-23 – A LADDER RUNG IS ITS OWN KEY (the sentence IS the key, a seat names the three: `coach.room`). */
const belowBestRef = (behind: number): CopyRef => ({ k: belowBestShort(behind) })

/** ONE VARIANT'S SENTENCE, or null when the history cannot stand behind it.
 *
 *  ⚠⚠ THE WORDS ARE HIS, VERBATIM (invariant 4). «she's down N places» / «she's below her best» /
 *  «she's far below her best» / «she's way below her best» are quoted out of his 08.09 message,
 *  and CAPITALISED on his word of 08.09 («поправь пожалуйста») – the plate opens a line, so the
 *  sentence case is his own second ruling on the same copy. «Past her peak – about N seasons left» is byte-identical to
 *  the string wave A2 shipped. #13c's singular care rides on `places`. */
function declineVariantRef(variant: DeclineVariant, read: DeclineRead): CopyRef | null {
  switch (variant) {
    case 'fell':
      return read.yearMove !== null && read.yearMove > 0 ? cp`She's down ${placesRef(read.yearMove)}` : null
    case 'below':
      return read.belowBest !== null && read.belowBest > 0 ? belowBestRef(read.belowBest) : null
    case 'seasons':
      // ⭐⭐⭐ ROUND 40 #14b (DRAFT COPY) – THE BODY CLAUSE BECOMES THE WARNING INSIDE HIS WINDOW, and
      // it is the LONG sentence's own clause compressed, exactly as this variant has always been the
      // compression of «her body has about N more seasons in it». ⚠ IT IS NOT OPTIONAL FOR THE PLATE
      // TO STAY OUT OF THIS: past 0.70 the shipped clause is pinned at «about 1 season left», so a
      // plate that kept it while the card said «her last winter is 2 seasons away» would put two
      // different numbers about her remaining time on two of the coach's own surfaces – which is the
      // contradiction the owner reported in #13a, arriving from the other side.
      //
      // ⭐ RU-23 – the label and one of four clauses (1 / many for each), joined as the long note is. The clause «her last winter is {0} seasons away» is the long note's own, one key for both.
      return coachRead(
        DECLINE_LABEL_REF,
        read.lastWinter !== null
          ? read.lastWinter === 1
            ? cp`her last winter is next`
            : lastWinterClauseRef(read.lastWinter)
          : read.seasons === 1
            ? cp`about 1 season left`
            : cp`about ${read.seasons} seasons left`,
      )
  }
}

/** ⭐⭐ ROUND 39 #2b – THE DECLINE HALF OF HOME'S SHORT PLATE: the same state, one clause, in the old
 *  ceiling plate's shape (owner: «на home хотелось бы увидеть что-то короткое, емкое и яркое (в
 *  плане цвета), как было до этого про потолок»). The LONG sentence moved to the coach card in the
 *  market list (#2a: «много текста» for Home), and this is what Home keeps.
 *
 *  ⚠⚠ RE-AIMED BY THE FIRST REOPEN (owner, 08.09), which ruled on wave A's three draft arms: «Past
 *  her peak хорошо и коротко, остальное всё пусть на карточке тренера живет, может быть разве что –
 *  about 4 seasons left еще можно оставить». That made the plate ONE sentence – and he read the
 *  result and asked for the opposite of static: see the rotation block above for his words. So the
 *  clause he kept is now the MIDDLE of a three-way rotation on the season's own phase, still the
 *  floor every phase falls back to, and the two rank arms return to Home in his own shorter
 *  phrasings while keeping their long forms on the coach's card.
 *
 *  ⚠ SAME GATE, SAME DERIVATION as `coachDeclineNote` – `declineRead` is the one source, so the
 *  plate and the card always describe the same week, and the seasons figure is the long sentence's
 *  own («her body has about N more seasons in it», compressed). '' while she is growing: round 34
 *  #2a's guarantee (no ageing verdict on a child's Home) holds for this field exactly as it holds
 *  for the long one, in the data rather than in a template condition. #13c's singular care carries
 *  to both surviving digits; `ROOM_NOTE_SEP` keeps the seasons label splittable by the one splitter.
 *
 *  ⚠ PURE AND DRAWLESS. The only new input is `world.week`, read through the ledger's own season
 *  clock – no stream is touched, nothing is persisted, and calling it twice on one world is the
 *  same string twice. */
export function coachDeclineShort(world: WorldState): string {
  const ref = coachDeclineShortRef(world)
  return ref === null ? '' : en(ref)
}

/** ⭐ RU-23 – THE REF BESIDE `coachDeclineShort`: the rotation's pick, as the sentence it is. `null` while she is still growing. */
export function coachDeclineShortRef(world: WorldState): CopyRef | null {
  const read = declineRead(world)
  if (read === null) return null
  for (const variant of DECLINE_ROTATION[declinePhaseOf(world.week)]) {
    const ref = declineVariantRef(variant, read)
    if (ref !== null) return ref
  }
  // Unreachable while every row above ends at `seasons`; the floor is spelled out rather than
  // thrown so a future row edit degrades to the body read instead of emptying Home's plate.
  return declineVariantRef('seasons', read)!
}

/** ⭐⭐⭐ ROUND 39 #2b (REOPENED 08.09) – THE ONE SHORT READ HOME RENDERS, either half. The owner: «И
 *  до этого были фразочки про то, что ей недалеко до потолка, что потолок достигнут и прочее, вот
 *  это тоже всё-таки можно показывать буквально в 3-5 слов на home». So a GROWING career's plate
 *  says its headroom band again – compressed to the 3-5 words he sized – and a declining one says
 *  the seasons read above. `coachRoomNote`'s own fallthrough shape one function up: past the peak
 *  the question changes, and exactly one of the two reads can ever be in the string, so Home
 *  renders one field and the exclusivity lives here rather than in a template condition.
 *
 *  ⚠ THE BAND COMES THROUGH `roomBandRow`, THE SAME LOOKUP THE LONG NOTE READS – so the market's
 *  sentence and Home's plate cannot disagree about her rung, exactly as `declineRead` already
 *  guarantees for the ageing half. And the round-34 child guarantee narrows, on his 08.09 word,
 *  from «no band on Home» to its data-level core: '' where the engine has nothing to say (no room
 *  at all), no digit in any growing read (the fog rule), and «Past her peak» still unreachable
 *  before her own `declineStart` (`declineRead`'s gate). */
export function coachRoomShort(world: WorldState): string {
  const ref = coachRoomShortRef(world)
  return ref === null ? '' : en(ref)
}

/** ⭐ RU-23 – THE REF BESIDE `coachRoomShort`: past the peak the rotation's pick, on a growing career the band's short as its own key (a seat names the four: `coach.room`). `null` where the engine says nothing. */
export function coachRoomShortRef(world: WorldState): CopyRef | null {
  const decline = coachDeclineShortRef(world)
  if (decline !== null) return decline
  const band = roomBandRow(world)
  return band === null ? null : { k: band.short }
}

/** ⭐⭐ ROUND 34 #2b – HOW MUCH OF WHAT SHE COULD BECOME SHE HAS ACTUALLY BECOME. One definition,
 *  read by `coachRoomNote` and by `coachRoomBandOf`, so the sentence and the index can never be
 *  computed two different ways.
 *
 *  ⚠⚠ IT IS `(skills - born) / (potential - born)`, AND THE SUBTRACTION IS THE WHOLE ITEM. Until
 *  round 34 this was `level / (level + room)` - i.e. `mean(skills) / mean(potential)` - which counts
 *  the skill she was BORN with as achievement. A career is born around 45-49 on the mean attribute
 *  with a ceiling around 56-61, so that ratio opens at ~0.80 (measured, week 0) before anybody has
 *  coached her for a week - and worse, it opens HIGHER the SMALLER her ceiling is, because the birth
 *  build it is counting is most of the number. Measured on the owner's own save: Vera heard «Close
 *  to her ceiling» with 41.6% of her headroom actually realised and «At her ceiling» at 76.3%, while
 *  a high-ceiling girl heard the same two sentences at 72.3% and 87.7%. ⭐ The verdict arrived
 *  EARLIER for the girl with LESS talent, which is the inversion this fixes.
 *
 *  ⚠ THE MODEL IS `handoverRoomBand`, NOT A NEW IDEA. That function (childhood prologue, on
 *  `prologue/wave`) already measures against `potential - startingSkills(seed, profile)` and says
 *  why: it is the potential ROLL itself, pure talent, uniform by construction in
 *  `ECONOMY.development.potentialBand`. This is the same denominator with her CURRENT build over it
 *  instead of her ceiling.
 *
 *  ⚠⚠⚠ ROUND 34 BUNDLE H – AND IT IS DIVIDED BY WHAT IS REACHABLE, NOT BY THE ASYMPTOTE (owner,
 *  02.09: «да, перенормируй показ сразу»). `potential` is a limit `growWeek` approaches and never
 *  arrives at: the gain is `rate * headroom * luck`, a SHARE of what is left, and `ageFactor` returns
 *  0 from `declineStart`. So `gained / room` is a fraction of something nobody can have. Measured on
 *  the shipped curve, the raw ratio peaked at 0.855 / 0.879 / 0.895 on the budget / middle / high
 *  rungs – every one of them short of the approved 0.90 – so «At her ceiling» was a band only an
 *  elite-coached career ever entered, and a parent whose girl had genuinely stopped growing was never
 *  told to stop paying for a coach who could no longer buy anything. ⭐ The EDGES were never the
 *  defect and they are untouched: 0.40 / 0.75 / 0.90 are the owner's approved numbers, and dividing
 *  by `reachableHeadroomShare()` is what makes them mean what he approved them to mean.
 *
 *  ⚠ THE NORMALISER IS DERIVED FROM THE AGE CURVE AND THE COACH LADDER AND IS NOT WRITTEN DOWN
 *  ANYWHERE – see `reachableHeadroomShare` in engine/development.ts for why a literal would rot the
 *  day the approved `plateauStart` / `declineStart` wave lands.
 *
 *  ⚠⚠⚠ BUNDLE I – AND IT IS THE BEST COACHING AVAILABLE, NOT THE BARE CURVE. Bundle H normalised by
 *  `ageFactor` alone, i.e. by the growth of a girl with NO COACH AT ALL and no matches, and a girl
 *  who has a coach grows FASTER than that: she exceeded the denominator and hit the clamp below. A
 *  middle-coached career read «At her ceiling» from about NINETEEN and for ever after, while an elite
 *  coach demonstrably still added to her – the owner's own «звучит как приговор» moved from fourteen
 *  to nineteen, with the fourth band's advice false where it was being shown. The band's job is to
 *  answer «is there still room worth BUYING», so the yardstick is what the best available coaching
 *  could reach.
 *
 *  ⚠ IT IS STILL A CAREER CONSTANT, which is what keeps the no-flicker claim above mechanical, and
 *  that is also the answer to bundle H's objection that a best-coached denominator would «put the
 *  parent's chequebook inside his daughter's ceiling». It is ONE CONSTANT FOR EVERY CAREER – a pure
 *  function of the shipped curve and the shipped ladder, with nothing about this world, this family
 *  or this week in it – so two identical girls read identically whatever their parents can afford.
 *  What differs is the NUMERATOR, how much she actually gained, and that difference is real. The
 *  denominator is as fixed as her birth build and her ceiling are.
 *
 *  Returns null when there is no room to speak of, which both callers already treat as "say
 *  nothing"; clamped to [0, 1] so the relative-age head start (which lands her a fraction above her
 *  birth build in week one) and a fully-filled ceiling both read as the ends of the scale rather
 *  than as a band that does not exist.
 *
 *  ⚠⚠ AND SINCE BUNDLE I THE UPPER CLAMP IS A GUARD RATHER THAN A WORKING PART, which is the clearest
 *  single symptom of what H had wrong. Under the bare-curve denominator every coached career ran past
 *  1.0 and was PINNED there – a middle rung from about nineteen – so the clamp was doing the reading
 *  and the scale above it did not exist. Normalised against the best coaching available, an ordinary
 *  well-coached career peaks near 0.94 and the clamp never fires; only a maximally optimised one (an
 *  elite coach AND a grinding plan every week AND the match bonus at its cap, 0.9919 raw against the
 *  0.9766 denominator) can still reach it, and 1.0 is the right thing to say about her.
 *  `tests/round34-reachable-ceiling.test.ts` walks a real career and asserts the raw ratio stays
 *  under 1, so a denominator that goes back to doing the reading through the clamp reddens. */
function realisedShare(world: WorldState): number | null {
  const born = startingSkills(world.seed, world.profile)
  let gained = 0
  let room = 0
  for (const k of SKILL_KEYS) {
    gained += world.skills[k] - born[k]
    room += world.potential[k] - born[k]
  }
  if (room <= 0) return null
  const reachable = reachableHeadroomShare()
  if (reachable <= 0) return null
  return Math.max(0, Math.min(1, gained / (room * reachable)))
}

/** What separates the named band from its argument. One definition, two readers - this module writes
 *  it and screen T splits on it - so the two can never disagree about where the label ends. Short
 *  dash, spaced, which is the app's own prose separator (CLAUDE.md style). */
export const ROOM_NOTE_SEP = ' – '

/** ⭐⭐ THE BAND ALONE – the plain-language reading of how much of her game is still ahead of her,
 *  without the argument that follows it (round 23 #1, re-aimed 20.08).
 *
 *  ⚠ IT EXISTS SO THAT TWO SCREENS DO NOT EACH SPLIT THE SAME STRING. `CoachMarketScreen` had the
 *  split inline; the coach card on Home now needs the same clause, and a second `indexOf` would be
 *  the "two sides asking different functions about one question" defect this project keeps finding.
 *  One splitter, one separator, one answer.
 *
 *  Returns '' when there is no note or no separator, which is what both callers already treat as
 *  "say nothing" – the fog stays intact and no digit can appear, because none is in the note. */
export function coachRoomBand(note: string): string {
  const at = note.indexOf(ROOM_NOTE_SEP)
  return at > 0 ? note.slice(0, at) : ''
}

/** ⭐ RU-23 – THE ARGUMENT, the splitter's other half: what follows the first separator (the whole note when there is none). `coachRoomBand(note)` + `ROOM_NOTE_SEP` + this IS the note, for a note that has a band.
 *  A screen that reads each half through the catalog (the profile's four sentences are a pure look-up with no ref) splits the ENGLISH first, here, and translates the halves – never the sentence it has already translated. */
export function coachRoomArgument(note: string): string {
  const at = note.indexOf(ROOM_NOTE_SEP)
  return at > 0 ? note.slice(at + ROOM_NOTE_SEP.length) : note
}

/** ⭐ RU-23 – A READ AS ONE REF: `label – argument`, each part a ref of its own. English renders it to the string the engine always wrote; a screen that sets the label in bold takes the two halves apart
 *  with `coachReadParts` and shows each in the player's language – so the bold label is the Russian label, with no sentence translated first and cut after.
 *
 *  ⚠ THE SEPARATOR IS A PARAM, NOT PART OF THE KEY: `read|{0}{1}{2}` joins the label, `ROOM_NOTE_SEP` and the argument. The dash is code (the one definition the splitter `coachRoomBand` cuts on too) and is
 *  never a row the translator can lose; the key is tagged so its row is the coach's reads' alone, and its shape (three holes, nothing between) cannot be mistaken for any other join in the catalogue. */
export function coachRead(label: CopyRef, tail: CopyRef): CopyRef {
  return cp`read|${label}${ROOM_NOTE_SEP}${tail}`
}

/** The key a read carries, taken off the one template that writes it. */
export const READ_JOIN_KEY: string = coachRead(DECLINE_LABEL_REF, DECLINE_LABEL_REF).k

/** ⭐ RU-23 – THE TWO HALVES OF A READ, or null for a ref that is not one (a short plate that is a single sentence, a note an older worker wrote with no ref at all). */
export function coachReadParts(ref: CopyRef | undefined): { label: CopyRef; tail: CopyRef } | null {
  if (ref === undefined || ref.k !== READ_JOIN_KEY) return null
  const [label, sep, tail] = ref.p ?? []
  return sep === ROOM_NOTE_SEP && isCopyRef(label) && isCopyRef(tail) ? { label, tail } : null
}

// =================================================================================================
// ⭐⭐⭐ THE HANDOVER'S READ – the same three WORDS, a different question (childhood prologue, §5)
// =================================================================================================
//
// docs/specs/childhood-prologue-build-2026-09.md §8a asks the handover to speak «in the register of
// COACH_FIELD_LINES» and in the vocabulary this file already owns – `Huge potential` /
// `Still room to grow` / `Close to her ceiling`. It does. What it may NOT do is reuse
// `coachRoomBandIndex`, and the reason is measured rather than argued:
//
//   ⚠⚠ AT WEEK 0 THAT LADDER SAYS `Huge potential` TO 93% OF CAREERS. Walked over 300 seeds on a
//   fresh world: 280 band 0, 19 band 1, 1 band 2, 0 band 3. That is not a defect in the ladder –
//   its own note above records the calibration, «band 0 from week 0, band 1 at weeks 12-82» – it is
//   what a REALISATION SHARE means at fourteen, when nobody has realised anything yet. A handover
//   built on it would promise nearly every player a star, which is the wizard's «anything is
//   possible» (§8b) walking back in through the one screen written to stop it.
//
// SO THE HANDOVER READS THE OTHER QUANTITY: how much was in her when she was born. And there are
// two claims in that sentence, both load-bearing:
//
//   1. IT IS `potential - BIRTH BUILD`, WHICH IS THE POTENTIAL ROLL ITSELF – pure talent, uniform in
//      `ECONOMY.development.potentialBand` by construction (`rollPotential`). ⚠⚠ IT IS NOT
//      `potential - world.skills`. Measured: reading her ARRIVAL build moves the band on 23.9% of
//      seeds between the cheapest and the dearest childhood, and it moves it DOWNWARD for the girl
//      whose parents did everything – so the screen would answer nine good years with «she is near
//      what she has». §5 puts the rose and the read side by side precisely because they are
//      different statements: the rose is who you raised, the read is the truth about her ceiling.
//      Reading the arrival would collapse the two into one and invert the second.
//   2. THE THIRDS ARE THE BAND'S OWN, so no threshold is chosen here. Measured over 2,000 seeds the
//      shares are about 10% / 80% / 10% – which is what a mean of five uniforms does, and which is
//      the honest shape: most girls are ordinary, one in ten is a dud (§1c: «a career at the bottom
//      of this band is a girl who was never going to make it, and that has to be a career the game
//      can tell») and one in ten is a star. Every low-ceiling girl reads honest: 0 misreads in 4,000.
//
// ⚠ AND THE FOURTH BAND IS NOT REACHABLE FROM HERE. `At her ceiling` is a ceiling claim in three
// words and §5 forbids the coach ever naming one; this returns three labels, never that one.
//
// Pure, zero draws, derived at snapshot time – exactly like `coachRoomNote` above.
export function handoverRoomBand(world: WorldState): string {
  const born = startingSkills(world.seed, world.profile)
  let room = 0
  for (const k of SKILL_KEYS) room += world.potential[k] - born[k]
  room /= SKILL_KEYS.length
  const [lo, hi] = ECONOMY.development.potentialBand
  const t = hi > lo ? Math.max(0, Math.min(1, (room - lo) / (hi - lo))) : 0
  // Index 2 is the most room and index 0 the least, which is `ROOM_BANDS` read from the bottom –
  // the ladder there is ordered most-room-first and this is the same three strings, not a copy.
  return ROOM_BANDS[2 - Math.min(2, Math.floor(t * 3))].label
}

// =================================================================================================
// ⭐⭐⭐ THE HANDOVER'S SECOND DIMENSION – WHAT THE NINE YEARS ADDED (childhood prologue, phase 7;
// RE-AIMED FROM HER ARRIVAL TO HER REALISATION BY ROUND 40 #4)
// =================================================================================================
//
// THE OWNER, 02.09: «оставляем туман, у нас есть слова тренера – вот ими надо добавить понимание про
// базу и перспективы как раз в дополнение к туману», answering his own ask that a player must
// understand «на сколько мощно сейчас (на момент 13-14) и какой запас впереди».
//
// ⭐⭐ SO THERE ARE TWO BANDS AND THEY ANSWER DIFFERENT QUESTIONS, AND THE DIFFERENCE IS THE POINT:
//
//     the BASE = WHAT THE YEARS DID     `handoverBaseBand` – how much of her room they filled
//     the ROOM = what she was BORN with `handoverRoomBand` – the potential roll, above
//
// ⚠⚠ WHICH IS WHY THE ROOM BAND DOES NOT RESPOND TO THE CHILDHOOD AND THIS ONE DOES. That asymmetry
// reads like a bug to every new reader and it is the design: `handoverRoomBand` re-derives her BIRTH
// build on purpose (its own note records the measurement – reading her arrival moves the band on
// 23.9% of seeds and moves it DOWNWARD for the girl whose parents did everything), so nine good
// years cannot buy potential. They buy a fourteen-year-old who has filled more of the room she was
// born with, which is exactly what this band reads. ⚠ Do not "fix" the room band to respond to the
// player; the second sentence is where the player's nine years are answered.
//
// ⚠ NO CEILING CONTOUR AND NO SECOND NUMBER. §5's rule is unchanged – the potential is never drawn
// and the coach never names a ceiling – and this band names no ceiling either: it grades a SHARE,
// buckets it to three values before a word is written, and is spoken in a three-band vocabulary with
// no digit in it (`src/prologue/handover.ts` holds the sentences and the test sweeps them).
//
// =================================================================================================
// ⭐⭐ ROUND 40 #4 – WHY THIS STOPPED READING HER ARRIVAL, AND THE MEASUREMENT THAT DECIDED IT
// =================================================================================================
//
// THE OWNER, 08.09: «что если мы здесь как раз будем говорить о той разнице в реализации, которой уже
// к этому моменту она достигла? тогда это не нарушит ничего, но и отразить разный прогресс» → «делай».
//
// ⚠ IT CAME OUT OF A PROMO FILM AND NOT A BUG REPORT. One seed was walked down two childhoods for a
// 32-second recording and the payoff screen said the SAME SENTENCE both times. That was not a defect
// – the arrival reading moved the band on about half of seeds and the film drew one of the others –
// but it is what made the reading worth re-measuring (`tools/r40-span-and-realisation.ts`):
//
//     200 seeds x 32 paired runs, the cheapest childhood against the dearest on each seed
//     ------------------------------------------------------------------------------------
//     reading                 span between the two childhoods   the SENTENCE differs on
//     arrival (was shipped)   2.44 points                       104 of 200 seeds – 52%
//     realisation             16.2 percentage points            200 of 200 seeds – 100%
//
// ⭐ AND THE REASON IS THE DENOMINATOR, NOT A BIGGER EFFECT. The same 2.44 points are being divided
// by two different things: the arrival grades them against a POPULATION whose bands are ~2.2 points
// wide, so 2.44 rarely crosses one; realisation grades them against HER OWN room (`potential − born`,
// five draws from `potentialBand` = [4, 26], so ~15 points on the mean attribute), and there the same
// 2.44 is most of a band. Nothing about the childhood was made stronger – §8c's balance question is
// untouched and still the owner's.
//
// =================================================================================================
// ⭐⭐⭐ THE DERIVATION, AND WHICH HALF OF ROUND 34 #2b IT KEEPS
// =================================================================================================
//
// `realisedShare` above is the same idea for the career-long question, and it is READ rather than
// re-invented here: the rule it exists to keep is that the reading may never become a function of
// how big her ceiling is. It survives in this one intact –
//
//   * THE NUMERATOR SUBTRACTS HER BIRTH BUILD. Round 34's defect was `mean(skills) / mean(potential)`,
//     which counts the skill she was BORN with as achievement and therefore reads HIGHER the SMALLER
//     her ceiling is: measured on the owner's own save, «Close to her ceiling» arrived at 41.6% of
//     realised headroom for the less gifted girl and at 72.3% for the gifted one. The verdict
//     arriving earlier for the less talented girl IS the inversion, and only the subtraction stops it.
//   * THE DENOMINATOR IS THE ROOM AND NOT THE ASYMPTOTE, for the same reason.
//
// ⚠⚠ AND `realisedShare` ITSELF CANNOT BE CALLED HERE. Three of its four parts are wrong for week 0,
// and the first of them is fatal rather than untidy:
//
//   1. ⚠⚠ IT CLAMPS TO [0, 1], AND THIS READING IS SIGNED. A childhood can leave her BELOW the build
//      she started it with – the measured range is −26.1% to +24.1% – and the whole bottom band is
//      that case. Under the clamp every neglected childhood reads exactly 0.0, the p20 cut below zero
//      is unreachable, and `behind` becomes a band no career can enter. A career reading has no use
//      for a negative share (skills only fall past `declineStart`, which is what round 38 #7b handles
//      with a different sentence); a nine-year reading has nothing else to say about half its range.
//   2. IT DIVIDES BY `reachableHeadroomShare()` – what the BEST COACHING AVAILABLE can reach over a
//      whole career. That is the right yardstick for «is there still room worth buying» and the wrong
//      one for «what did the nine years do»: at week 0 it is a constant, so it could only rescale the
//      cuts below, and it would put a career-long coaching dial inside a childhood's reading for no
//      change in the sentence.
//   3. ITS BIRTH BUILD IS THE PRE-HEAD-START ONE, so the relative-age effect lands in its NUMERATOR.
//      See the birth-month note below – here that would be ~2.2 points of «realisation» nobody earned,
//      against a childhood span of 2.44.
//
// So this is a second READING of one quantity rather than a second definition of it, the same
// relationship `coachRoomShort` and `coachRoomNote` have through `roomBandRow`, and the two live
// beside each other so the divergence is a paragraph rather than a discovery.
//
// ⚠ THE TWO BASELINES ARE DIFFERENT ON PURPOSE, AND EACH IS THE HONEST ONE FOR ITS HALF:
//
//   NUMERATOR  `world.skills − withHeadStart(startingSkills(...))` – the build `createWorld` handed
//              `childhoodArrival`, so the difference is EXACTLY what the nine years added and nothing
//              else. At week 0 there is no other growth, so a career with no prologue reads 0.000.
//   DENOMINATOR `potential − startingSkills(...)` – the potential ROLL itself, uniform by construction
//              in `ECONOMY.development.potentialBand` and the same quantity `handoverRoomBand` grades.
//              `rollPotential` is fed the pre-head-start build (world.ts says why: a January birthday
//              may not raise a CEILING), so this is her room as it was rolled.
//
// ⚠⚠ THE BIRTH MONTH ALMOST LEAVES THIS READING, WHICH IS A CHANGE FROM THE ARRIVAL BAND AND IS THE
// RIGHT WAY ROUND – AND THE «ALMOST» IS MEASURED RATHER THAN GLOSSED. `withHeadStart` is applied
// BEFORE the childhood, so a January girl arrives about 2.2 points above a December girl of the same
// seed, and the arrival band this replaces moved on 43.4% of seeds between them. That belonged there:
// that band was a statement about where she stands against her AGE GROUP today. This one is a
// statement about what the YEARS did, and eleven months of being older is not something a parent did
// – it stands in both terms of the numerator and cancels.
//
// ⚠ IT DOES NOT CANCEL COMPLETELY, AND THE RESIDUE IS THE CLAMP, NOT THE MODEL. `childhoodArrival`
// holds her inside `STARTING_SKILL_BAND` (its own note: the set of girls a prologue can hand over is
// the SAME SET a fresh fourteen-year-old is drawn from), and at the ends of the card table that clamp
// binds on a measured 15.0% of attribute-childhoods – so a January girl near the top of an axis has
// some of her gain truncated and a December girl near the bottom has some of her loss truncated.
// Measured through the shipped band: the birth month moves the sentence on 13.5% of seeds against the
// arrival reading's 43.4%. `tests/prologue-handover.test.ts` pins the direction of travel rather than
// a zero, because a zero would be a claim the clamp makes false.
//
// ⚠ WHAT IS LEFT OF THE CEILING IN THE READING, STATED RATHER THAN HIDDEN. Realisation is a SHARE, so
// for the same nine years the girl with less room reads a higher one – she really has filled more of
// what she has. That is realisation being realisation and it is not round 34's inversion, which was
// the reading being decided by the ceiling INSTEAD of by the work (a girl who had gained nothing
// still read near the top). Here a girl who gains nothing reads 0.000 whatever her ceiling is.
//
// ⚠ A WIZARD CAREER READS `level`, ALWAYS, AND THAT IS NOT A HOLE. With no prologue `world.skills` IS
// the head-started birth build, so the numerator is 0 by construction. The field only crosses the wire
// at week 0 and the only screen that reads it is the prologue's own handover, which a wizard career
// never sees; the three bands are graded over the childhoods the shipped card table can actually
// produce, which is the population this sentence is spoken to.
//
// =================================================================================================
// ⭐ THE CUTS ARE MEASURED, NOT CHOSEN (CLAUDE.md invariant 5)
// =================================================================================================
//
// Same principle the arrival cuts were chosen by – p20/p80 of the reading's OWN distribution at
// fourteen – and the population is the one that hears the sentence: every childhood the shipped card
// table can produce. `tools/r40-handover-realisation-cuts.ts` walks it through the SHIPPED derivation
// below.
//
//     REALISATION AT FOURTEEN – 100,000 seeds x all 32 runs of the card table = 3,200,000 childhoods
//       min −26.1%   p05 −7.9%   p20 −5.0%   p50 −0.1%   p80 +3.6%   p95 +7.4%   max +24.1%
//
//   * THE CUTS ARE p20 AND p80: −0.050 and +0.036, so the three bands hold 20 / 60 / 20 of the
//     childhoods the table can produce. ⚠ The middle band therefore holds MORE THAN HALF, which is
//     not a taste – `COACH_BASE_READS.level` says «where most girls her age are» and the copy would
//     be false otherwise. That is the same test that killed the tertiles when the arrival cuts were
//     chosen (measured then: the middle third held 37.6%).
//   * ⭐ STABLE TO THE THOUSANDTH ACROSS THREE SAMPLE SIZES, which is what says these are the
//     distribution's quantiles and not the sample's: p20/p80 read −0.0504/+0.0365 at 2,000 seeds,
//     −0.0504/+0.0364 at 20,000 and −0.0503/+0.0364 at 100,000.
//   * ⚠ THE PROBE THAT AUTHORISED THE ITEM READ −5.0% / +2.7% ON 200 SEEDS AND A SLIGHTLY DIFFERENT
//     QUANTITY (it applied no head start at all, so its numerator and denominator shared a baseline,
//     and it doubled its corpus by a Local Open answer that cannot reach the arrival). The lower cut
//     reproduces exactly; the upper one moves by 0.9 of a point on the shipped derivation.
//   * ⚠ AND THE DISTRIBUTION IS NOT SYMMETRIC. `childhoodWalk` normalises against the MEDIAN
//     childhood, which is exactly 0 – and the shipped card table's own runs sit a shade below it, so
//     p50 is −0.1% and the negative tail is the longer one.
//
// THE SHARE THE SENTENCE MOVES ON, at these cuts and on the same corpus the item was argued from:
// the cheapest childhood and the dearest one on the same seed land in DIFFERENT bands on 200 of 200
// seeds – 100% – against 52% for the arrival reading. `tests/prologue-handover.test.ts` re-runs both.
//
// Pure, zero draws, derived at snapshot time – exactly like `handoverRoomBand` above.

/** ⭐⭐ HOW MUCH OF THE ROOM SHE WAS BORN WITH THE NINE YEARS FILLED, signed, at week 0.
 *
 *  Positive: the childhood added to the build she started it with. Negative: it did not, and she
 *  arrives below it – which is a real outcome of the model and is what the bottom band says.
 *
 *  ⚠ IT IS ONLY MEANINGFUL AT WEEK 0, exactly as `handoverBaseBand` is: from week 1 `world.skills` is
 *  her CURRENT build and the numerator stops being «what the childhood did». The snapshot enforces
 *  that (`world/snapshot.ts` sets the band at week 0 only) and nothing else calls this.
 *
 *  ⚠ 0 WHEN THERE IS NO ROOM AT ALL, which reads as `level` – the same boring answer a tie gets, and
 *  the honest one about a girl the model can say nothing about. `potentialBand` starts at 4, so on a
 *  world this engine builds the branch is unreachable; it is here so a hand-built world cannot make
 *  this return a division by zero. */
export function handoverRealisation(world: WorldState): number {
  const birth = startingSkills(world.seed, world.profile)
  const born = withHeadStart(birth, world.profile.birthMonth)
  let gained = 0
  let room = 0
  for (const k of SKILL_KEYS) {
    gained += world.skills[k] - born[k]
    room += world.potential[k] - birth[k]
  }
  return room > 0 ? gained / room : 0
}

/** ⭐ THE CUTS, AS A SHARE OF HER OWN ROOM – p20/p80 of the measurement above.
 *
 *  ⚠⚠ THE UNIT CHANGED WITH ROUND 40 #4 AND THE NAME DID NOT. Until then these were 46.3 / 50.7 in
 *  MEAN-ATTRIBUTE POINTS, cut from the fresh-fourteen distribution; they are now a signed SHARE of
 *  `potential − born`, and the lower one is BELOW ZERO because a childhood can leave her under the
 *  build she started with. A reader who takes these for points will be off by a factor of ten – the
 *  test re-measures the distribution and asserts both cuts are its own quantiles, so a stale unit
 *  cannot survive a run. */
export const HANDOVER_BASE_CUTS = { below: -0.05, ahead: 0.036 } as const

// ⚠ THE THREE KEYS LIVE IN `shared/protocol/snapshot.ts` (`HandoverBaseBand`) rather than here,
// which is the one place this deliberately differs from `handoverRoomBand`. That function returns
// `ROOM_BANDS[i].label` because those three strings are the COACH MARKET's own player-facing
// vocabulary and predate the handover by months – reusing them invents nothing. There is no shipped
// vocabulary for «what the nine years added», so this returns KEYS, not labels: a lowercase key
// cannot be mistaken for a sentence, which keeps invariant 4 out of a snapshot field, and the union
// makes the copy table in `src/prologue/handover.ts` TOTAL – there is no fallback band to get wrong.
// It is declared in the protocol because it crosses the wire and the engine imports the protocol,
// never the reverse.

/** What the nine years added, against the room she was born with.
 *
 *  ⚠ A TIE READS AS `level`. A share landing exactly on a cut is the boring answer, and the boring
 *  answer is the right one to give about a child. */
export function handoverBaseBand(world: WorldState): HandoverBaseBand {
  const realised = handoverRealisation(world)
  if (realised < HANDOVER_BASE_CUTS.below) return 'behind'
  if (realised > HANDOVER_BASE_CUTS.ahead) return 'ahead'
  return 'level'
}

/** THE FOUR BANDS, cheapest headroom last, in the owner's own vocabulary.
 *
 *  ⚠ THE ORDER IS THE LADDER. Index 0 is the most room left and index 3 the least, so a reader can
 *  compare two careers by index without re-reading the thresholds - which is what makes "monotone in
 *  headroom" a mechanical claim rather than a promise about four strings.
 *
 *  ⚠ AND NOT ONE OF THEM CONTAINS A DIGIT. That is the fog-of-war rule restated as a property a test
 *  can check on the RENDERED line, and it is why the labels are words ("Huge potential") rather than
 *  the obvious grades ("Band 1 of 4"), which would be the percentage wearing a hat.
 *
 *  ⭐ ROUND 39 #2b (REOPENED 08.09) – `short` IS HOME'S 3-5 WORD COMPRESSION OF THE SAME ROW («вот
 *  это тоже всё-таки можно показывать буквально в 3-5 слов на home»), drafted for the owner's
 *  review in the round ledger. Three are the labels verbatim – already inside the window he sized,
 *  inventing nothing – and band 0's is its own note's first clause compressed («most of her game is
 *  still ahead of her»), because «Huge potential» is two words. No digit in any of them: the fog
 *  rule holds on Home exactly as it holds here, and the row is ONE row, so the market's long
 *  sentence and Home's short can only ever describe the same rung. */
export const ROOM_BANDS: { label: string; note: string; short: string }[] = [
  {
    label: 'Huge potential',
    note: 'most of her game is still ahead of her, and this is where a coach buys the most.',
    short: 'Most of her game ahead',
  },
  {
    label: 'Still room to grow',
    note: 'there is real room left in her game, and a coach is what buys it.',
    short: 'Still room to grow',
  },
  {
    label: 'Close to her ceiling',
    note: 'she is running out of room, and every rung is worth less than it was.',
    short: 'Close to her ceiling',
  },
  {
    label: 'At her ceiling',
    note: 'no coach can add much more now, whatever the price.',
    short: 'At her ceiling',
  },
]

/** Which band a realisation share falls in, as an INDEX rather than a string - the form the
 *  monotonicity and no-flicker checks need, and the form that keeps the thresholds in one place.
 *
 * ⚠⚠⚠ ROUND 34 #2b CHANGED THE MEASURE ITSELF, NOT ONLY THE EDGES, SO READ THE TABLE BELOW AS
 * HISTORY. `realisedShare` no longer divides `mean(skills)` by `mean(potential)`: the skill she was
 * BORN with stopped counting as achievement, and the quantity thresholded here is now the share of
 * her own headroom she has actually taken. ⚠⚠ AND BUNDLE H OF THE SAME ROUND RE-NORMALISED IT AGAIN,
 * against what is REACHABLE rather than against the asymptote nobody arrives at - then BUNDLE I
 * corrected WHAT is reachable: `reachableHeadroomShare` walks the curve at the best coaching money
 * can buy (0.9766 of her headroom on the shipped curve and ladder), not at the bare `ageFactor`
 * (0.8668) that H shipped, which was the growth of a girl with no coach at all and which every
 * coached career therefore ran past and was clamped at. The edges below did not move for any of the
 * three changes - they are the owner's, approved 02.09 - and bundle I is what makes them land
 * where he was told they would. THE ROUND-23 MEASUREMENT BELOW THEREFORE DESCRIBES A
 * SUPERSEDED QUANTITY - it is kept, unedited, because it is the evidence for how the four bands came
 * to be four bands and because the reason 0.92 was earned is still worth reading, but no figure in
 * it can be compared with a number this function sees today. Both are here on purpose.
 *
 * THE EDGES ARE NOW 0.40 / 0.75 / 0.90, on TRUE realisation, approved by the owner 02.09 with the
 * measurement behind them in docs/rounds/round-34.md §A1. His ask: «At her ceiling будет звучать на
 * 90% реальной реализации … а Close to her ceiling с 75 до 90». What the two numbers buy, measured
 * on his own save: her whole remaining headroom is worth 31 rating points, which is 54.4% instead of
 * 50% against an opponent she splits with today and compounds to +29%/+40%/+52%/+66% of a title over
 * a 3/4/5/6-round draw - so saying «at her ceiling» at 75% writes off 8 rating points and at 90% it
 * writes off 3. ⭐ On this scale his Vera reads «Still room to grow» at 16 and «Close to her ceiling»
 * at 24: the verdict arrives after twenty rather than at fourteen, which was the complaint («звучит
 * как приговор … не рановато ли?»). ⚠ NO ENGINE BEHAVIOUR MOVES WITH THEM, and that is still true -
 * this function is read by one sentence of copy and by nothing else.
 *
 * ------------------------------------------------------------------------------------------------
 * ⚠ SUPERSEDED BY THE PARAGRAPH ABOVE - the round-23 measurement, against `mean(skills) /
 * mean(potential)`, kept because it is why there are four bands at all:
 *
 * ⚠⚠ THE BOTTOM TWO THRESHOLDS MOVED, AND THEY MOVED BECAUSE THEY WERE MEASURED (round-23 #1). The
 * 08.08 ladder was 0.6 / 0.8 / 0.92, written before anybody had looked at what `realised` actually
 * does over a career - and the first thing this item did was look. Twelve careers, budget and middle
 * rungs, ticked ten seasons, realised share by age:
 *
 *     age    min    p25    med    p75    max
 *      14   68.2   78.2   80.6   82.7   87.2
 *      16   82.8   87.8   88.9   90.0   92.8
 *      18   89.4   92.1   92.8   93.3   95.2
 *      20   92.5   94.2   94.6   95.1   96.4
 *      24   94.9   95.3   95.9   96.1   97.2
 *
 * SHE IS NEVER BELOW 68%, at any age, in any career. So the first band was DEAD COPY - a string no
 * player could ever be shown - and under those thresholds the second one lasted five to thirty-five
 * weeks of the first season before expiring (walked week by week on three seeds: every one opened on
 * band 1 and was in the top band by 17, 17 and 18). Four bands were really two, and the loud version
 * of this item would have shipped that fact in bold, which is the reason they were re-cut here rather
 * than reported and left. ⚠ NO ENGINE BEHAVIOUR MOVES WITH THEM: this function is read by one
 * sentence of copy and by nothing else - no draw, no bill, no schema, no frozen hash.
 *
 * ⚠ THE TOP THRESHOLD DID NOT MOVE, and that is the other half of the same measurement. What the band
 * is for is whether a better coach is still worth buying, so the calibration target is the SPREAD the
 * market still offers - `coachSeasonUplift`'s dearest elite quote minus its dearest budget one:
 *
 *     realised    70%    80%    84%    88%    91%    93%    95%    96%
 *     spread     2.44   1.48   0.98   0.66   0.44   0.31   0.20   0.08  pp
 *
 * 0.92 is where that falls under half a point, which is the owner's own «весь ладдер в четырёх
 * десятых» at 93.4% - the complaint this sentence was written for on 08.08. It is earned; it stays.
 * The two below it are placed on the same curve, at roughly a doubling of the spread each: under 0.82
 * the top rung is worth about three times the bottom one in absolute terms, and by 0.92 the whole
 * market is inside a rounding error. Re-walked on five seeds afterwards, EVERY ONE of them now enters
 * all four in order and never steps back: band 0 from week 0, band 1 at weeks 12-82, band 2 at weeks
 * 78-159, band 3 from ages 17-19. Four readings a player actually passes through, which is what the
 * owner asked for when he asked to be told «более явно». */
export function coachRoomBandIndex(realised: number): number {
  if (realised < 0.4) return 0
  if (realised < 0.75) return 1
  if (realised < 0.9) return 2
  return 3
}

/** The band a WORLD is in, or null when there is nothing to say (a career with no ceiling at all).
 *  Exported for the tests that walk a real career week by week; the screen never sees a world. */
export function coachRoomBandOf(world: WorldState): number | null {
  const realised = realisedShare(world)
  return realised === null ? null : coachRoomBandIndex(realised)
}

/** The label of one band, for a test that wants the words without re-deriving them from a sentence. */
export function coachRoomBandLabel(index: number): string {
  return ROOM_BANDS[index].label
}

/** The short of one band, for the same kind of test – Home's 3-5 word form (round 39 #2b reopen)
 *  without re-deriving it from the plate. */
export function coachRoomBandShort(index: number): string {
  return ROOM_BANDS[index].short
}

/** WHAT EACH RUNG DOES ABOUT HER BODY, for the market card - the load wave's two new differences said
 *  in one sentence each: how good the medical team is, and how much deciding he takes off the parent.
 *
 *  Written as PROSE rather than numbers on purpose. The measured spread between hired rungs is a few
 *  injury weeks over four years - real, and far too small to print as a figure without promising a
 *  precision 120 seeds do not support. What IS crisply different is the second half (taps per career run
 *  6.7 at budget to 2.0 at elite, a 3.4x ladder), and that is a thing a sentence can say honestly.
 *
 *  ⚠ AND NO PRONOUN NAMES THE COACH ON ANY OF THEM (R15-7, owner 09.08). `buildCoachRoster` picks a
 *  first name off COACH_FIRST_M *or* COACH_FIRST_F by `slot.gender`, so a woman sits on every roster
 *  by construction, and these four rungs all called her "he". The owner's own fix: drop the pronoun
 *  and join the two halves with a dash. The LADDER these sentences draw is untouched - each rung still
 *  says how good the medical team is and how much of the deciding comes off the parent - and the
 *  parent stays the subject wherever the sentence has one, so none of them slid into a form's voice. */
export function coachLoadNote(tier: CoachTier): string {
  switch (tier) {
    case 'self':
      return 'You manage her load – every call is yours, and nobody is watching her but you.'
    case 'budget':
      return 'Basic physio – the easy calls are handled, and the rest come to you.'
    case 'middle':
      return 'Proper physio – most weeks are decided without you.'
    case 'high':
      return 'A good medical team – you are rarely the one asked.'
    case 'elite':
      return 'The best medical team money buys – her body is handled, and you hear about it after.'
  }
}

// =================================================================================================
// ⭐⭐ WAVE 5 T12 – THE PROFILE: A LENS ON TWO MULTIPLIERS THE CARD ALREADY CARRIES, NEVER A LEVER
// =================================================================================================
//
// Owner, 13.09: «профили тренеров давай в эту волну после психолога». The gap the ruling names is
// that a coach's individuality is invisible on the card – and MEASURED AGAINST THIS FILE, three
// quarters of that is already false. The pill says the fit, `coachLoadNote` says the physio in
// prose, `upliftPct` is the season projection in figures, and the one axis genuinely not on the
// card – WHERE HE FELL IN HIS OWN CORRIDOR – is the one docs/specs/coach-match-edge.md §4 forbids
// putting there («a number on an unhired card turns the market into a shop window»). §9c is
// blunter still: what a season of employing him buys «is still a third of a corridor and never a
// number», so the THIRD is the protected quantity and a profile that leaked it would undo the
// whole anti-shopping rule at a stroke. It is therefore NOT read here, at any rung, in any state.
//
// ⚠⚠ SO WHAT IS ACTUALLY MISSING IS A JOIN, NOT A FACT. `coachFactor` is `developmentFactor[tier] x
// fitFactor[fit]` – two numbers the card shows SEPARATELY (the rung section, the fit pill) and
// never multiplies. Round 38 #17 widened `fitFactor` to 1.25 / 1.00 / 0.75, which is a wider span
// than the whole hireable rung ladder (0.95 -> 1.15), so the product reorders the market: a great
// fit at the budget rung (1.1875) out-teaches a good fit at the elite one (1.15), and an off fit at
// the budget rung (0.7125) is BELOW the parent's own 0.82. The card cannot say either, because each
// card is drawn alone and the uplift that would show it is CLAMPED at zero for the losing half
// («a rung never subtracts», `coachSeasonUplift`) – so today a coach who would teach her slower
// than her own parent prints «+0.0-0.0% a season» and nothing explains the zero.
//
// ⚠ EVERY NUMBER THIS DESCRIBES ALREADY EXISTS AND NONE OF THEM MOVE. The band below is three
// comparisons of `coachFactor` against itself at the rung's NEUTRAL fit and at the parent's rung.
// No constant is added, no threshold is written down, and the yardstick is the ladder: retune
// `developmentFactor` or `fitFactor` and the words follow, because there is nothing else for them
// to follow.
//
// ⚠⚠ AND IT IS A PURE LOOKUP THE SCREEN CALLS, exactly as `coachBlurb` and `coachRoomBand` below and
// above are, with data the row already carries. No `CoachMarketRow` member, no `Snapshot` member, no
// schema: the lens is invisible to the engine, and `tests/wave5-coach-profiles.test.ts` §E pins that
// no module under src/engine imports it. A lens that no engine module can reach cannot be a lever.
//
// ⚠ IT TAKES THE FIT AND NEVER HER STYLE, which is what keeps one rule for one question. The screen
// hands it `fitNow` – `coachFitFor`'s own answer, or the style lens's re-read through the same
// `styleFitBetween` – so the sentence and the pill are two renderings of ONE value and cannot
// disagree. A second implementation here would be the defect this whole file is written against.
//
// ⚠ DRAFTS (CLAUDE.md invariant 4). Four strings, none of them the owner's yet; the wave's вычитка
// pass over T12 and T13 is where they are settled. Short dash, no pronoun for the coach (R15-7 –
// `tests/coach-voice.test.ts` sweeps this file), no figure, and no praise or blame: «Off-style» is
// already the card's word for the same fact and the profile only says what it is worth.

/** How this coach's teaching reads against the two anchors the player already has: the rung he is
 *  priced at, and the parent, who is free.
 *
 *  `above` / `level` / `under` is the fit's effect on the rung's own rate; `under-self` is the
 *  corner `under` hides – an off fit at the bottom two rungs falls BELOW `self`, so the family
 *  would be paying for teaching slower than its own court time. */
export type CoachProfileBand = 'above' | 'level' | 'under' | 'under-self'

/** THE DERIVATION, and it is three comparisons of one existing function against itself.
 *
 *  ⚠ THE NEUTRAL FIT IS `ECONOMY.coach.selfFit` AND NOT THE LITERAL `'good'`. The engine already
 *  names that value as the read with no specialty in it either direction – «he taught her the game
 *  she plays, so he is never wrong for it and never a specialist in it» – so asking the rung at the
 *  neutral fit is asking what the PRICE alone buys. A literal here would be a second place to keep
 *  that choice in step.
 *
 *  ⚠ THE EQUALITY IS EXACT BY CONSTRUCTION, not by tolerance: at `fit === neutral` the two sides are
 *  the same expression. The two inequalities are safe for the same reason – `x * f` against `x * 1`
 *  for positive `x` is decided by `f`, whatever the floating-point spelling of `x`.
 *
 *  Pure: no world, no seed, no stream. A function of the rung and the fit and nothing else. */
export function coachProfileBand(tier: CoachTier, fit: StyleFit): CoachProfileBand {
  const neutral = ECONOMY.coach.selfFit
  const his = coachFactor(tier, fit)
  const rung = coachFactor(tier, neutral)
  const parent = coachFactor('self', neutral)
  if (his > rung) return 'above'
  if (his === rung) return 'level'
  return his < parent ? 'under-self' : 'under'
}

/** ⚠ THE SHAPE IS `ROOM_BANDS`', down to `ROOM_NOTE_SEP`, so screen T's ONE splitter
 *  (`coachRoomBand`) sets the label of this line in bold too, and there is no second `indexOf` on a
 *  card. `band + tail === note` for every one of the four, which is the check that catches a screen
 *  quietly editing copy it does not own. */
const PROFILE_NOTE: Record<CoachProfileBand, string> = {
  above: `Above the rung${ROOM_NOTE_SEP}the style match buys more here than the price does.`,
  level: `The rung's pace${ROOM_NOTE_SEP}the style adds nothing to it and takes nothing away.`,
  under: `Under the rung${ROOM_NOTE_SEP}the style gives back much of what the price buys.`,
  'under-self': `Under your own hours${ROOM_NOTE_SEP}for her game, this teaches slower than you do.`,
}

/** THE PROFILE, as the card prints it: a short label, a dash, and one line saying what the label is.
 *
 *  Derived rather than written down – the words are a table, the CHOICE between them is
 *  `coachProfileBand` above, and that reads nothing but the two shipped factor tables. */
export function coachProfileNote(tier: CoachTier, fit: StyleFit): string {
  return PROFILE_NOTE[coachProfileBand(tier, fit)]
}

// =================================================================================================
// ⭐ ROUND-23 #5 – WHO THIS ONE IS, and the point of it is that he is not the other three
// =================================================================================================
//
// Owner, 19.08: «Разный текст для каждой из карточек тренеров с микро описанием каждого из них в
// своём тире». The card already said three things about a coach and every one of them was a fact
// about his RUNG or about a table: the fit pill is `styleAffinity`, the uplift band is
// `coachSeasonUplift` on his tier, the per-match corridor is `coachEdgeCorridorPp` on his tier, and
// `coachLoadNote` above is literally a `switch (tier)`. Four coaches on a rung therefore printed four
// identical arguments under four drawn names - one man with four faces - and the choice between them
// read as arbitrary because nothing on the card was about the PERSON.
//
// ⚠ KEYED ON THE ID, WHICH IS THE PORTRAIT STEM, so this is the one column of the card that belongs
// to the individual and not to his bracket. `buildCoachRoster` draws a coach's NAME and his RATE off
// `seed:coaches` and takes everything else - portrait, tier, style, gender - from
// `ECONOMY.coach.roster`, so the man in the picture is the same man in every career and his
// description can be too. Nothing is rolled here, at render time or at snapshot time: two careers on
// two seeds meet `high-2` under two names with one description, exactly as they meet her under one
// face. A drawn line would have made the same card say different things on two consecutive snapshots.
//
// ⚠ DISTINCT WITHIN THE TIER IS THE WHOLE ASK, and it is checked mechanically rather than admired -
// `tests/coachTiers.test.ts` groups the real roster by rung and refuses a duplicate. They happen to
// be distinct GLOBALLY too, which is a stronger property and free, but the tier is what the owner
// asked about and the tier is what the test asserts.
//
// ⚠ NO PRONOUN NAMES THE COACH ON ANY OF THEM. This is R15-7 (owner, 09.08) applied one level
// further in: `ECONOMY.coach.roster` fixes a gender per slot, so a pronoun here would be CORRECT
// today and silently wrong the day somebody swaps a portrait's gender - the failure R15-7 already
// paid for once, when four tier sentences called Sabine Kobayashi "he". Writing them with no personal
// pronoun at all costs nothing at this length and cannot rot; the test pins it.
//
// ⚠ AND NOT ONE OF THEM QUOTES A NUMBER. Spec §4's anti-shopping rule says a coach's own value may
// never appear on an unhired card - that is what `edgePct` quotes a RUNG for, and what the plaque
// waits a season to say. A CV line reading "two into the top 200" would be that number wearing a
// story, so the descriptions carry character and no arithmetic.
//
// Length: 60 characters or under, each. That is the ceiling a real browser measured for this column
// at 320px (§4a, and see TRAVEL_EDGE_LINE above), so every one of these costs the card at most the
// two lines `.cm-load` already costs it and no row grows a third.

/** The micro-description for one coach, by id. Empty for an id no roster knows - the same shape
 *  `coachById` takes, so a save holding a retired portrait degrades to a card with one less line
 *  rather than to `undefined` printed on screen. */
export function coachBlurb(id: string): string {
  return COACH_BLURB[id] ?? ''
}

/** ⚠ ONE ENTRY PER `ECONOMY.coach.roster` SLOT, and the test asserts the two lists match - a portrait
 *  added to the roster without a line here is a coach who says nothing about himself, which is the
 *  defect this item exists to close. Ordered as the roster is: budget, middle, high, elite. */
const COACH_BLURB: Record<string, string> = {
  // BUDGET – the club end of the market. Nobody here has been anywhere; what separates them is what
  // they believe, and each of the four believes something the other three do not.
  'budget-1': 'A club-court lifer – patience first, power much later.',
  'budget-2': 'Teaches the basics, and drills them until they hold.',
  'budget-3': 'An ex-satellite hitter who still swings for the lines.',
  // ⚠ `middle-4` IS A BUDGET SLOT. The stem names the master art file and not the rung (see the
  // roster's own note in economy.ts), so the description follows the SLOT, not the filename.
  'middle-4': 'Cheap, blunt, and obsessed with a repeatable toss.',

  // MIDDLE – the first rung where somebody is running a programme rather than an hour.
  'middle-1': 'Builds a whole game slowly, one shot at a time.',
  'middle-2': 'Keeps a notebook on every opponent in the region.',
  'middle-3': 'Serve and forehand first – the rest can wait.',
  'middle-5': 'Drills the first strike until it lands more often.',

  // HIGH – people who have been on the road with somebody else's daughter already.
  'high-1': 'Has taken pupils onto the tour – thinks in seasons.',
  'high-2': 'Believes the extra ball back wins more than the winner.',
  'high-3': 'Short points, high risk – coaches the way the tour plays.',
  'high-4': 'Rebuilt a serve from scratch once, and teaches it that way.',

  // ELITE – a CV, and the price of one.
  'elit-1': 'A tour-bench veteran with a plan for every draw.',
  'elit-2': 'A Grand Slam quarter-final on the CV, and no time to waste.',
  'elit-3': 'Built two tour serves, and prices the third accordingly.',
  'elit-4': 'A chess player – will make a pupil think a set ahead.',
}

/** What he says when he would rather she skipped a trip. Three sentences, picked by HOW tired she is
 *  rather than by luck - a draw here would make the same coach say different things about the same
 *  Tuesday, and the card is re-derived on every snapshot. Player copy: short dash only.
 *
 *  The J300 line names the stake because that is the honest argument at the top of the ladder: the
 *  entry fee and the flights are real money, and a first-round exit spends them for nothing. */
export function coachEntryLine(tier: TierId, condition: number): string {
  return en(coachEntryLineRef(tier, condition))
}

/** ⭐ r51 №7 (13.10) – THE REF BESIDE `coachEntryLine`, and the string above is its English: one decision, two spellings that cannot differ (the `coachDeclineNoteRef` shape; class (b) – derived at snapshot time,
 *  persists nothing, owes no migration, draws nothing). The owner met these three under the Russian build as the engine's English on the card and in the entry confirm. The three sentences are whole keys with no hole, so
 *  the Russian rows are the sentences. The threshold walk is untouched: the same `floor` and the same `- 5` margin pick the same line for the same body. */
export function coachEntryLineRef(tier: TierId, condition: number): CopyRef {
  const floor = ECONOMY.availability.minConditionToEnter[tier]
  if (condition < floor - 5) return cp`Your coach would not take her. She is empty.`
  if (condition < floor) return cp`Your coach would skip this one and get her legs back.`
  return cp`Your coach thinks she is a week short of her best for this.`
}

// =================================================================================================
// THE COACH AS SCHEDULER – his opinion about WHICH EVENT (the owner's ruling of 08.08, quoted
// verbatim in docs/specs/ladder-floor-2026-08.md §4: yes, take that route, start with scheduling)
// =================================================================================================
//
// ⚠ WHY THIS EXISTS, AND IT IS NOT A BRAKE BOLTED ONTO A LADDER FIX. The coach was a skill-growth
// multiplier and nothing else, and growth is a share of REMAINING headroom - so past ~90% realised
// he buys nothing measurable (budget and elite were measured printing the SAME number at 93.4%
// realised, while elite still bills $312 a week). The role did not degrade gracefully; it ran out of
// a job. The owner's answer is an arc: early years he buys growth, later he buys SCHEDULING, load,
// opponent preparation and the emotional part. The reason to pay him at twenty-two is not that he
// makes her better - she is at her ceiling - it is that he stops her wasting seasons.
//
// SCHEDULING IS THE FIRST PILLAR AND THIS IS IT. It arrives with the ladder floor because the floor
// is what created the decision: having somewhere to play every week is the correct state of the
// world (his ruling), what she does with those weeks is the PLAYER's, and this is the person he is
// already paying making that decision informed rather than blind.
//
// ⚠ IT INVENTS NO MECHANIC, which is `docs/specs/coach-as-load-manager.md`'s own standing rule for
// this family - "what moves is WHO DECIDES". The surface is built: `coachCaution` renders on the
// event row in both feeds, and SeasonScreen already folds it into the enter-confirm and turns the
// button from "Enter" into "Push through" when he speaks. What is added is one thing he has an
// opinion about. Today he only ever talks about her CONDITION and has no view on WHICH event.
//
// ⚠ HE ONLY EVER TALKS ABOUT A RUNG SHE HAS WALKED PAST. That single gate is what bounds the rate:
// her working rung is where he wants her and he has nothing to add there, and a genuine choice
// INSIDE her window is the player's taste, not his business. Measured in
// docs/specs/ladder-floor-2026-08.md §4.
//
// ⚠ AND HE SPEAKS ONLY WITH AN ARGUMENT. A rung she has outgrown on a week with nothing better and
// nothing to say about her book gets SILENCE - because there she should play, which is exactly what
// the owner ruled. A caution on every row is wallpaper inside two seasons; a high rate is a wrong
// threshold, not thoroughness.

/** HOW FAR AHEAD HE PLANS, by his own rung – and it is what makes paying for him a decision again.
 *
 *  The owner's arc in one constant: «a budget coach notices the obvious, an elite one sees the block
 *  ahead». A budget coach is on the court with her, so he can tell you the W50 on Tuesday is a
 *  better draw than the club event on the SAME Tuesday - both are in front of him. He is not sitting
 *  with a calendar three weeks out. Nobody is on a self-coached career, which is the load wave's own
 *  rule ("nobody is being paid to have a view") read one storey up.
 *
 *  ⚠ ZERO IS NOT "SILENT". A budget coach still answers the same-week question, which is the one a
 *  player asks most often; what a horizon of 0 buys is that he never volunteers a plan. */
export const COACH_HORIZON_WEEKS: Record<CoachTier, number> = {
  self: -1,
  budget: 0,
  middle: 2,
  high: 4,
  elite: 6,
}

/** ...AND WHETHER HE IS TRACKING HER RANKING WINDOW AT ALL – the other half of the tier read, and
 *  the same distinction stated as a job rather than as a number. "Even a title here would not move
 *  her ranking" is not something you see from the court: it is a fact about her best-N book that
 *  somebody has to be keeping. Budget does not; middle and up do, which is precisely what
 *  `coachLoadNote` already promises of those rungs ("Proper physio – most weeks are decided without
 *  you"). */
export function coachReadsTheBook(tier: CoachTier): boolean {
  return tier === 'middle' || tier === 'high' || tier === 'elite'
}

/** WOULD HE RATHER SHE SPENT THIS WEEK SOMEWHERE ELSE? Null when he has nothing to say, which is
 *  most of the time by construction.
 *
 *  The clauses, in the order a player needs them:
 *    0. she has not passed this rung, or nobody is paid to have a view -> silence.
 *    1. THIS WEEK'S CHOICE. A rung she has NOT passed, on a table she is CLIMBING, is on the same
 *       week -> he names it. The most actionable thing he can say, because it tells the player what
 *       to click instead. The half-sentence after the dash is whichever of three claims is TRUE:
 *         a. the card pays into a table she is not climbing -> he says THAT, and names the currency.
 *            Checked FIRST, even when that dead table's window also happens to be full: the track is
 *            the situation's own name, and it stays true when the window empties. A National Series
 *            title may still move her national standing - it just is not the table her career is on.
 *         b. her book is shut to this card's title -> "this one will not move anything". The
 *            strongest claim in the function, and it is bookClosedTo's sentence, so it now asks
 *            bookClosedTo - and only a coach who keeps the book may say it (`coachReadsTheBook`).
 *            After (a), the card is on a climbing table, so a shut window really does mean nothing
 *            anywhere can move: a title pays into exactly one table.
 *         c. otherwise -> "she has outgrown this one", the gate that let him speak at all. A result
 *            here could still move her ranking, so no stronger claim is available to him.
 *    2. THE BOOK. Even a title here cannot enter her ranking window -> he says so. Arithmetic rather
 *       than opinion, and only from a coach who keeps the book (see `coachReadsTheBook`).
 *    3. THE BLOCK AHEAD. A rung she has not passed lands inside HIS horizon -> he would save her for
 *       it, and he NAMES it: a caution that only says no is a guard rail, not a coach.
 *    4. otherwise -> silence. Nothing better exists, so playing is right.
 *
 *  ⚠ WHY 1b IS GATED AND 1a/1c ARE NOT (the owner's card of 12.08: «the National Series is the week
 *  - this one will not move anything» on a World Tour 35 whose book had room). "Will not move
 *  anything" borrowed clause 2's arithmetic without asking clause 2's question: measured on the
 *  probe's careers (tools/coach-ladder-claim-probe.ts), 87% of the cards it dismissed had room in
 *  their own best-N book - the sentence was false - and 84% of the alternatives it held up paid into
 *  a DIFFERENT table, usually a domestic rung held up against her professional card. The claim is
 *  arithmetic, so it now fires only when the arithmetic says it (a shut book moves nothing anywhere:
 *  a title pays into exactly one table, and that table's window cannot take it). Which table an
 *  event pays into and which table she is on are court-visible facts, so 1a/1c stay open to every
 *  hired rung - the same license split clause 2 has always had.
 *
 *  ⚠ AND THE ALTERNATIVE MUST BE ON A TABLE SHE IS CLIMBING - `activeLadderOf` and up, never down.
 *  `better()` used to rank candidates by TIER_LADDER alone, so a domestic rung whose band her decayed
 *  domestic points no longer clear ("not outgrown" by the window's arithmetic, not by her level)
 *  outranked nothing-this-week on a professional card. The professional arm is a one-way door
 *  (activeLadderOf's own rule); the coach does not point back through it.
 *
 *  ⚠ THE ALTERNATIVES ARE A RUNG TEST AND NOT AN EVENT GATE, deliberately. Asking `entryStatus` of
 *  every candidate would put a second full gate walk inside the snapshot's per-card loop for an
 *  opinion, and the honest content of the sentence is "there is a W50 on the calendar in three
 *  weeks", which is a fact about the RUNG. If she turns out to be unavailable that week he was wrong
 *  about a Tuesday, which is a thing a coach is allowed to be.
 *
 *  ⚠ THE TIER IS A PARAMETER RATHER THAN A LOOKUP. `coachById` rebuilds the whole roster from the
 *  seed, and the caller already holds the answer (`toSnapshot` computes it once per snapshot for the
 *  body arm). Passing it in also makes whose opinion this is impossible to get wrong. */
export function coachLadderNote(world: WorldState, event: SeasonEvent, coachTier: CoachTier): string | null {
  const ref = coachLadderNoteRef(world, event, coachTier)
  return ref === null ? null : en(ref)
}

/** ⭐ r51 №7 (13.10) – THE REF BESIDE `coachLadderNote`, which carries the whole argument above; the string is this ref's English, so a clause cannot be reworded on one wire and not the other (the owner met «Your coach
 *  would save her for…» under the Russian build as English, in the entry confirm and on the Season card). Class (b): derived at snapshot time, persists nothing, draws nothing – the clause walk, the horizon and the
 *  candidate picker are the function they always were; only what each clause RETURNS changed, from a finished sentence to its `cp` ref.
 *
 *  ⚠ THREE KINDS OF HOLE, EACH READ BY THE UI THE WAY ITS KIND IS READ ELSEWHERE. A TOURNAMENT'S LABEL (`alt`, the rung ahead) is passed raw – the app prints tournament names untranslated everywhere and this
 *  sentence does not get to be the one place that decides otherwise; the Russian row quotes it and translates only the words around it. The TABLE (`currency`, `national | international | professional`) is
 *  the hole-table's class `ladder` (`wordHoles.ts`), the same compact words the Stats tiles print. The COUNTED TAIL (`when`) is a ref of its own, the `placesRef` shape: one key per English form, so the Russian row
 *  owns the plural of «in {0} weeks» instead of the engine pre-spelling a number into a string the catalog could not reach. The `when|` tag keeps these two fragments from ever becoming the translation of a
 *  stand-alone «next week» elsewhere (the tag is stripped before English is shown). */
export function coachLadderNoteRef(world: WorldState, event: SeasonEvent, coachTier: CoachTier): CopyRef | null {
  const horizon = COACH_HORIZON_WEEKS[coachTier]
  if (horizon < 0) return null
  if (!hasOutgrown(world, event.tier)) return null
  const firstClimbed = LADDER_TRACKS.indexOf(activeLadderOf(world))
  const climbs = (track: LadderTrack): boolean => LADDER_TRACKS.indexOf(track) >= firstClimbed
  const better = (from: number, to: number) =>
    world.season
      .filter(
        (e) =>
          e.week >= from && e.week <= to && climbs(TIERS[e.tier].track) && tierOpenFor(world, e.tier) && !hasOutgrown(world, e.tier),
      )
      .sort((a, b) => a.week - b.week || TIER_LADDER.indexOf(b.tier) - TIER_LADDER.indexOf(a.tier))[0]
  const shut = coachReadsTheBook(coachTier) && bookClosedTo(world, event.tier)
  const sameWeek = better(event.week, event.week)
  if (sameWeek) {
    const alt = TIERS[sameWeek.tier].label
    if (!climbs(TIERS[event.tier].track)) {
      const currency = LADDER_LABEL[TIERS[event.tier].track].toLowerCase()
      return cp`Your coach says the ${alt} is the week – this pays ${currency} points, not the table she is climbing.`
    }
    if (shut) return cp`Your coach says the ${alt} is the week – this one will not move anything.`
    return cp`Your coach says the ${alt} is the week – she has outgrown this one.`
  }
  if (shut) return cp`Your coach says even a title here would not move her ranking.`
  const ahead = horizon > 0 ? better(event.week + 1, event.week + horizon) : undefined
  if (!ahead) return null
  const weeks = ahead.week - event.week
  const when = weeks === 1 ? cp`when|next week` : cp`when|in ${weeks} weeks`
  return cp`Your coach would save her for the ${TIERS[ahead.tier].label} ${when}.`
}

/** ⭐ ROUND 53 №2 – WHAT A FAMOUS NAME'S CARD SAYS (spec §3.4): the past in one line, the trade in another. Names and
 *  titles stay fictional – «a World Tour title» is the game's own tournament family, never a real event. No pronoun
 *  for the coach (R15-7). DRAFT copy (invariant 4). `{}` – no field at all – for everyone else, so a plain card is
 *  byte-identical to the card that shipped. */
export const PEDIGREE_PAST_LINE: Record<PedigreeKind, string> = {
  'slam-winner': 'Won a World Tour title as a player',
  'former-no1': 'A former world number one',
}
export const PEDIGREE_TRADE_LINE: Record<PedigreeTrade, string> = {
  chemistry: 'Her chemistry grows faster with a coach like this',
  ceiling: 'Her ceiling sits a little higher with a coach like this',
  sponsors: 'Sponsors call more often while this name is in her corner',
  sparring: "Top hitting partners come at the middle rung's price",
}
export function pedigreeCardLines(seed: string, coach: Coach): { pedigree?: { past: string; trade: string; labourPct: number } } {
  const p = coachPedigree(seed, coach.id, coach.tier)
  // labourPct is the card's rate line (owner 22.10): the +50 % read off the constant, never typed in a template
  return p
    ? { pedigree: { past: PEDIGREE_PAST_LINE[p.kind], trade: PEDIGREE_TRADE_LINE[p.trade], labourPct: Math.round((COACH_PEDIGREE.labourFactor - 1) * 100) } }
    : {}
}
