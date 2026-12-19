// THE MONEY FROM OUTSIDE THE FAMILY: sponsors, the offers they make, and what a trip costs once
// somebody else is helping pay for it.
//
// One module because they are one question asked twice a year – who is willing to back her, and how
// much of the bill does that actually take off the table. `travelCostFor` lives here rather than with
// the calendar because the number a surface prints is the number AFTER an academy's cover, and the
// cover is a sponsorship by another name.
//
// ⚠ DEPENDENCY DIRECTION. `WorldState` is a TYPE-ONLY import (erased at compile time), so world.ts
// imports these values with no runtime cycle. Everything else comes from leaves.
//
// ⚠ RNG: the sponsor review draws on a PURPOSE-SCOPED sub-stream, never MAIN.
// ⚠ `kidPrizeShareBps` / `kidPrizeShareCents` LEFT THIS FILE WITH ROUND 29 P3 and are not to be
// re-imported here on a hunch: the ramp is the PRIZE money's rule (finalizeTournament) and sponsor
// cash now pays a flat manager's fee. Two rates in one file is how the two would drift back together.
import { ECONOMY, managerCommissionBps, managerCommissionCents } from '../economy'
// ⭐ ROUND 42 #5 – the cameo's cadence is DERIVED from a purpose-scoped sub-stream rather than
// remembered (see `cameoWillingWeeks`). MAIN is not reached from this file.
import { pickInt, rngFromSeed } from '../rng'
import { formatCents } from '../../shared/money'
import { TIERS, TIER_LADDER, WEEKS_PER_YEAR } from '../season/calendar'
import { netTravelCents, travelCoverShare } from '../academy'
// The rung ladder, for the cameo's coach cut. coach.ts is a leaf (it imports ECONOMY and rng and
// nothing else), so this runs one way exactly as every other import in this file does.
import { COACH_TIERS } from '../coach'
import { pedigreeTradeInChair } from './coachDeal'
import { COACH_PEDIGREE } from '../coachPedigree'
import { AD_CATEGORIES, isOfferLive, offerRefusal, activeAdDealIn, activeAdDeals, activeKitDeal, adBandFor, adCapstoneTerms, adFeeFor, adJuniorAt, adJuniorFeeCents, adJuniorOpen, adJuniorTerms, adLetterRng, adLifetimeTerms, adSpokenFor, adTermsForCategory, adWritesAt, chooseShootWeeks, contractEndWeek, dealEndingWithSeason, dealUnderReview, endDealWithSeason, isSponsorWindowCloseWeek, isSponsorWindowWeek, kitTravelShare, lastSignedAdBrand, letDownThisWindow, pickAdHouse, raiseAdOffer, raiseKitEndLetter, raiseKitOffers, raiseKitRenewal, refuseOffer as refuseOfferIn, signOffer as signOfferIn, sponsorWindowOpensAt, standingClears, type SponsorStanding } from '../offers'
import type { SeasonEvent, TierId } from '../season/types'
import { LADDER_LABEL, type AdCategory, type AdOfferTerms, type AdPortfolioRow, type CoachTier, type KitEndReason, type KitOfferTerms, type Offer, type SaleOfferTerms, type WorldEventCategory } from '../../shared/protocol'
import { accrueKidShare, addEvent } from './ledger'
import { kidPoints, tableSize } from './ladder'
import { returnAfterFor } from './houseWritesAgain'
// ⚠ ROUND 29 #5 – the leaf, never `./shop`: `shop.ts` imports `./endings`, `endings` imports
// `./entries` and `entries` imports `./medical`, which is a real cycle. `world/assets.ts` imports
// the catalogue and a type and nothing else.
import { ownsDeliveredOfFamily } from './assets'
// ⭐ THE SECONDARY MARKET (S3) – the settle a buyer's signature ends in, and the re-validation in front of it. ⚠ NOT A CYCLE, and
// checked rather than assumed: world/shop.ts reaches neither this file nor anything that imports it at runtime.
import { saleLotSettles, settleAssetSale } from './shop'
import { KID_ID } from './constants'
import { kidAgeAt } from './age'
import type { WorldState } from '../world'
import { guardNotEnded, guardNotEndedForGood } from './endings'
import { coachRaiseStands, settleCoachRaise } from './coachDeal'
import { cp, joinCopy, type CopyRef } from '../../shared/i18n'

// --- the sponsors decide, in the off-season -----------------------------------
// Who is willing to put this girl in their kit next year, and on what terms. Three rungs since
// 01.08 (feat/brand-ladder) – the full argument for every number is on ECONOMY.sponsorship, the
// argument for the SHAPE is `SponsorTier`, and the mechanism is engine/offers.ts.
//
// ⚠ SINCE 31.07 IT ARRIVES AS A LETTER RATHER THAN AS WEATHER. This function used to do
// `world.fundsCents += amount` and drop a line in the feed; the player was never asked. It now RAISES
// AN OFFER (docs/specs/offers-and-the-inbox.md §4.1), which the parent signs or refuses inside a
// four-week window, and signing pays in KIT rather than in money. The old cheque is gone entirely:
// «кит вместо денег».
//
// ⚠ AND SINCE 01.08 IT IS A LADDER RATHER THAN A SINGLE SHOP. The owner finished a season #1
// national and #13 international and asked whether two contracts would arrive; they did not, because
// the terms function read the DOMESTIC table and nothing else. A girl who is thirteenth in the world
// is interesting to very different people than a shop in her town. So `local` keeps the domestic
// gate it always had and two rungs above it read the INTERNATIONAL one, and what steps up is WHICH
// OF HER LINES the brand covers – strings, then frames, then everything and a hand with the travel.
//
// ⚠ AND IT HAPPENS IN THE OFF-SEASON, NOT ON WEEK ONE (01.08; owner: «мне кажется было бы логичным
// их как раз к старту сезона привязывать… Что в реальности происходит в этом плане?»). In the real
// sport sponsorship is negotiated in November and December so that the deal is signed and effective
// when the season opens in January – you go out already kitted. The letter used to land on the first
// week of the new year and its four-week window ran through the first tournaments, which is the worst
// possible moment to be weighing a contract; the quiet weeks are where a decision like this belongs.
// The RANK IT READS DID NOT MOVE: her competitive year is over before the off-season starts (the
// calendar puts nothing in weeks 49-51), so reading the table three weeks earlier reads the same
// table. `isSponsorReviewWeek` is what keeps it firing exactly once a season now that the window it
// fires in is three weeks wide rather than one.
//
// ⚠ AND A BRAND ONLY STAYS IF SHE HELD UP HER END. Two conditions, judged in this same off-season:
//   * SHE PLAYED. A sponsor pays to be SEEN, and a season inside the deal that did not reach
//     `minEventsPerSeason` entries ends the relationship (spec §4.1). This is the design's best trap
//     and it gets worse as the deal gets better – the coach's whole job is load management, and a
//     bigger contract is a bigger standing bribe to do the thing the bench says loses.
//   * AND, FOR THE NATIONAL RUNG, SHE IS STILL SOMEBODY AT HOME. `keepDomesticRank` is the one term
//     that gives the domestic ladder a job on the way OUT: her domestic points are a rolling 52-week
//     best-6, so a season spent entirely abroad decays them to nothing and she slides out of the
//     band. Stop playing National, slide down the table, lose the letter.
// Nothing is clawed back in either case – a junior kit deal is not a loan – the contract simply ends
// with the season it failed and the brand does not write this winter.
//
// RNG DISCIPLINE. Reads two cached numbers, counts entries off a persisted ledger, and takes at most
// ONE draw – on `seed:offer:<week>`, its own purpose-scoped sub-stream, created and discarded inside
// `raiseKitOffers`. ZERO draws on the main weekly stream, so the frozen MAIN capture (41550 draws /
// e6b0c709) cannot move by one. It runs in the same zero-draw region at the top of the tick that the
// season-boundary block occupies, and on the same reading of her year: the rank she carries out of
// the season just played, before the next one can touch it.

/**
 * THE KIT ALLOWANCE STARTS AGAIN AT THE SEASON BOUNDARY (owner, 08.08) - because the letter has
 * always said «up to {allowance} of kit OVER THE SEASON», and until this wave it was over the TERM.
 *
 * `signOffer` sets `coveredCents` to 0 once, at signature; `resolveGear` and now `setKitGrade` only
 * ever add to it. So a one-season rung was correct by accident and every multi-season rung - the
 * national deal runs two, the global three - quietly gave the brand one pot to cover the whole
 * contract. A parent reading the paper had no way to know his second season came with nothing.
 *
 * ⚠ THE CALLER IS `tickWeek`'s SEASON-BOUNDARY BLOCK, and that placement is what makes this
 * idempotent without a persisted `coveredSeasonIndex`: a week happens exactly once, so a reset hung
 * on `week % WEEKS_PER_YEAR === 0` fires exactly once per season by construction. No schema bump, no
 * migration, no golden fixture - which is the whole reason it is written as a week-triggered reset
 * rather than as a lazy "is this a new season" check inside the till.
 *
 * ⚠ IT RESETS THE ACTIVE DEAL ONLY. An expired contract keeps whatever it spent, because that number
 * is read after the fact by the season wrap ("$X of kit") and by the trophy-cabinet ledger; zeroing
 * a finished deal would erase the record of what signing it was worth. Pure state, zero draws.
 */
export function rolloverKitAllowance(world: WorldState): void {
  const deal = activeKitDeal(world.offers ?? [], world.week)
  if (!deal) return
  deal.coveredCents = 0
}

/** What the local shop's deal is worth this season, in cents – 0 if she is not on their radar.
 *  Pure, so the tests and the bench can ask directly. `nationalRank` is her place in the DOMESTIC
 *  table (`world.kidRankDomestic`), never the ITF one.
 *
 *  ⚠ IT IS AN ALLOWANCE NOW, NOT A CHEQUE. The number is unchanged and the gate is unchanged; what
 *  changed is that it is the ceiling on what the shop SPENDS on her kit rather than what it hands
 *  over. See ECONOMY.sponsorship, and `KitOfferTerms.kitAllowanceCents` for where a signed deal
 *  freezes it. */
export function localSponsorCents(nationalRank: number): number {
  const s = ECONOMY.sponsorship
  if (nationalRank <= s.topMaxRank) return s.topSeasonCents
  if (nationalRank <= s.maxRank) return s.seasonCents
  return 0
}

// =================================================================================================
// THE WEEKLY CAMEO'S GATE – NEED, NOT BACKGROUND (10.08)
// =================================================================================================
//
// ⚠ THE INTENT WAS ALWAYS NEED AND THE IMPLEMENTATION WAS A PROXY FOR IT. `docs/rounds/round-7.md`,
// 24.07, records the original design in one line: «спонсор нужде-ориентирован (платит только
// working)». Background was taken as a stand-in for need because at the time the two coincided. They
// have come apart, and `docs/specs/round15-triage.md` measured how far: the cameo was worth a median
// $12,866 over four seasons – 22.6% of a working family's parent income, fired for 50/50 careers –
// against $0 and 0/50 for `middle`, with no cause, no relationship and no player agency. It paid the
// owner's own career in week 2, before a ball was struck.
//
// The owner, 10.08: «порог по деньгам на счету, а не по строчке в анкете – всё именно так, и с самого
// начала так и затевалось». So the gate reads the BALANCE.
//
// ⚠ AND IT IS A RUNWAY, NOT A DOLLAR FIGURE, for the reason `ECONOMY.sponsorship` already argues at
// length about the valve it replaced: a flat threshold is not the same test in two families. The
// weekly bill runs through the coach rung, the court that follows it and the wealth corridor, so
// $3,000 is most of a season to one family and a fortnight to another. "Fewer than N weeks of the
// bill" is the same test everywhere, and it is background-blind by construction.
//
// ⚠ THE DENOMINATOR IS THE COURT AND NOT THE WHOLE BILL, and that is the anti-exploit half. The
// owner named the hazard himself: «порог по нужде награждает трату – найми элиту, приблизишься к
// благотворительности». Measured against the TOTAL bill it is real and large – tools/runway-probe.ts,
// 50 seeds x 4 seasons, the same 2x2 tools/two-cells.ts runs – because hiring up shrinks the runway
// twice over: it drains the balance AND inflates the unit the balance is measured in. Against the
// COURT (`weeklyBillSplit().facilityCents`, the half she cannot get out of – you cannot train without
// booking one, and it is charged at every rung including `self`) only the first of those two survives,
// and the first one is not an exploit: hiring an expensive coach genuinely makes a family poorer, and
// a gate that did not notice would not be a need gate at all. The split that separates the man from
// the court was built in the split-the-bill wave for a different reason; this is the second thing it
// turns out to be for.
//
// ⚠ AND ABOVE `maxCoachTier` NOBODY WRITES AT ALL, which is the owner's own rule and is a STORY rule
// before it is an anti-exploit one: «у нас есть маркер трат в неделю, если тренер стоит дороже, то
// нечего и помогать». A shop backs the girl whose family is doing this on a shoestring, not the one
// that has hired the best coach in the city. Both of his own careers – 8k self-coached, 25k middle –
// stay inside it.
//
// ⚠ IT CUTS ON THE RUNG AND NOT ON THE WEEKLY DOLLARS, and the difference matters here more than
// anywhere else in the file. The wealth corridor prices the SAME rung differently by background
// (`coachCorridorFactor`: ~0.7-0.8x working against 1.2-1.3x wealthy), so a dollar cut would refuse a
// wealthy family's `middle` coach while allowing a working family's – background sneaking back in
// through the side door, in the exact mechanic this wave exists to take it out of. THE RUNG IS THE
// CHOICE; THE PRICE IS THE MARKET. Cut on the choice.
//
// ⚠ THE TWO RULES DO NOT DOUBLE-COUNT, checked rather than assumed. The court denominator flattens the
// GRADIENT below the cut (`courtTierFactor` is 1.0 / 1.0 / 1.2 across self / budget / middle, against
// the total bill's measured 1.0 / 1.5 / 2.5) and the cut removes the TOP of the ladder outright.
// Neither does the other's job: without the cut a `high` or `elite` family is the likeliest recipient
// in the game (99-100% of its weeks inside the gate against 53-60% at `middle`), and without the court
// denominator the same gate is an order of magnitude more lopsided across the eligible rungs – the
// self-to-middle ratio measures 39x on the court and 409x on the total bill.
//
// ⚠ AND WHAT IS *NOT* REMOVED, STATED PLAINLY, because it cannot be and a comment that implied
// otherwise would be lying. Below the cut, hiring up still raises the chance of the cameo – not
// because the unit moved but because THE FAMILY IS POORER, and a need gate that could not see that
// would not be a need gate. What is removable is the PRICE of the gradient, and it is measured: a
// working family that goes from self-coached to `budget` pays $8,320 more over four seasons and gets
// $1,196 more cameo (14 cents on the dollar); to `middle`, $23,504 more for $6,830 (29 cents). The
// step after that is the cut, where the extra $46,176 buys MINUS the whole cameo. Nobody farms an
// instrument that pays 29 cents on the dollar and then confiscates itself, and that is before
// docs/specs/round15-triage.md's finding that the coach is a net negative on every measured axis
// anyway. Reported per rung in docs/specs/need-not-background-2026-08.md §4.

/** IS THIS FAMILY IN NEED? – the whole gate under the weekly local-sponsor cameo, in one function so
 *  the engine, the bench and the tests cannot answer it differently. Pure, zero draws, no `world`.
 *
 *  `fundsCents` is the balance AT THE MOMENT THE CAMEO IS DECIDED – after the week's training bill
 *  has been taken, which is where `resolveBaseCosts` sits. A negative balance is deep need and
 *  returns true, as it must.
 *
 *  ⚠ MULTIPLIES RATHER THAN DIVIDES, so a zero court can never produce a NaN or an Infinity that
 *  reads as "in need". The guard above it is belt and braces – `weeklyBillSplit` cannot return a zero
 *  facility line for any rung the market offers – but a silent NaN here would pay every family in the
 *  game and nothing downstream would notice. */
export function sponsorNeedMet(input: { fundsCents: number; courtCents: number; tier: CoachTier }): boolean {
  const s = ECONOMY.sponsor
  if (COACH_TIERS.indexOf(input.tier) > COACH_TIERS.indexOf(s.maxCoachTier)) return false
  if (input.courtCents <= 0) return false
  return input.fundsCents < s.runwayWeeks * input.courtCents
}

// =================================================================================================
// ⭐⭐⭐ ROUND 42 #5 – WHEN THE SHOP IS WILLING: A COOLDOWN, DERIVED AND NOT REMEMBERED
// ⭐⭐⭐ ROUND 42 #43 – ...AND THE SEASON CAP THAT SHIPPED BESIDE IT IS GONE, by his word off the
//                     printed table: «сними потолок, а кулдаун давай 4».
// =================================================================================================
//
// THE OWNER, 15.09: «Спонсор деньгами реально засыпает рабочую раз в 3-4 недели». The number, the
// measurement and the argument for 4 are on `ECONOMY.sponsor` beside the constant; this is the
// mechanism, and the only thing worth explaining here is WHY IT IS A SCHEDULE.
//
// ⚠⚠ A COOLDOWN NEEDS A MEMORY, AND THIS CAREER HAS NOWHERE TO PUT ONE. The three roads were:
//   (a) PERSIST the last cameo week – a save-schema move (invariant 3: bump, append-only migration,
//       golden fixture), which this item was explicitly told not to make;
//   (b) READ IT BACK off the record – `world.events` is capped at 400 rows and pruned oldest-first
//       (`diary/travelHome.ts` already writes down that the feed «alone cannot answer this»), and
//       `financeWeeks.byCategory.sponsor` cannot tell a cameo from a retainer or an ad cheque: FIVE
//       call sites book that category. Both are guesses wearing a lookup;
//   (c) DERIVE IT. A season's willing weeks are a pure function of (seed, season), so the chain can
//       be re-walked from nothing every time it is asked. No state, no schema, no drift.
// (c) is what ships.
//
// ⚠⚠ AND THE PRICE OF (c) IS PAID IN THE MAIN STREAM, OUT LOUD. The hit test used to BE the weekly
// MAIN draw in `phaseFinance`, and a past MAIN draw cannot be re-derived – the whole point of the
// persisted position (invariant 2) is that the stream moves forward and does not replay. So the test
// moved onto a purpose-scoped sub-stream, and the two MAIN draws it used to be STAY EXACTLY WHERE
// THEY WERE, unread. That is deliberate and it is the cheaper of two prices: leaving them costs a
// wasted draw a week, and removing them would move the frozen capture (41550 / e6b0c709) and every
// per-week draw count pinned in tests/condition.test.ts and tests/rivals.test.ts. See the block at
// the cameo's site in `world/phaseFinance.ts`, which is written against the same constraint.
//
// ⚠ THE SEASON IS WHERE THE WALK STARTS, so the cost is O(52) and not O(week). ⚠ It started there
// because a sub-stream has to be keyed on something bounded, NOT because the (now removed, #43) cap
// counted seasons – the walk is unchanged by the cap's removal. The cooldown does not respect the
// wrap – a cheque in week 51 must still silence week 2 – so the PREVIOUS season is walked first and
// its last willing week is carried in.
// ⚠ THAT CARRY IS EXACT TO ONE SEASON AND NOT TO THE WHOLE CAREER, which is a real and named
// approximation: the previous season is walked with no carry of its own, so a cheque in the last
// weeks of the season BEFORE it could in principle have pushed that season's first willing week
// later than this walk thinks. It can only matter when the shifted chain also moves the LAST willing
// week of the previous season to within `cooldownWeeks` of the wrap, which is a third-order case;
// walking from week 0 instead would make every week O(week) for a guarantee nobody can see.
//
// ⚠ RNG DISCIPLINE (invariant 2). One sub-stream per (seed, season), drawn EXACTLY ONCE PER WEEK OF
// THE SEASON IN ORDER whatever the branches do – so the draw at week `i` is the same number however
// many cheques came before it, and the schedule is a pure function of its two inputs. MAIN is not
// reached. Nothing is persisted: the stream is re-derived at the call site, which is the contract
// every sub-stream in this engine has.
/** The weeks of `season` on which a shop is willing, in order. `carry` is the last willing week of
 *  the season before, for the cooldown that crosses the wrap – or null when there is none. */
function cameoWillingWeeks(seed: string, season: number, carry: number | null): number[] {
  const { rollChance, cooldownWeeks } = ECONOMY.sponsor
  const rng = rngFromSeed(`${seed}:sponsor:cameo:${season}`)
  const out: number[] = []
  let last = carry
  for (let i = 0; i < WEEKS_PER_YEAR; i++) {
    // ⚠ DRAWN FIRST AND UNCONDITIONALLY – see the RNG note above. A draw taken inside the branches
    // would make week `i`'s number depend on how many cheques preceded it, and the schedule would
    // stop being a function of (seed, season).
    //
    // ⭐⭐⭐ ROUND 42 #43 – AND THE SEASON CAP THAT STOOD ON THE NEXT LINE IS GONE, by his ruling off
    // the printed table: «сними потолок, а кулдаун давай 4». It read
    // `if (out.length >= seasonCap) continue` and it was costing a further fifth of the cameo money
    // on top of the cooldown (spec §3). ⚠ ITS REMOVAL CANNOT MOVE A DIE: the draw above is taken
    // before every branch and always was, precisely so the walk's arithmetic and its dice are
    // independent. The SEASON is still the unit the walk starts from – that is the cost argument in
    // the block above (O(52) rather than O(week)) and never was a statement about the cap.
    const roll = rng()
    const week = season * WEEKS_PER_YEAR + i
    if (last !== null && week - last < cooldownWeeks) continue
    if (roll >= rollChance) continue
    out.push(week)
    last = week
  }
  return out
}

/** ⭐ IS A SHOP WILLING THIS WEEK? The cadence half of the cameo's gate – the NEED half is
 *  `sponsorNeedMet` and the two are deliberately separate: one is about the shop, one about the
 *  family, and a single predicate would hide which of them refused. Zero state, zero MAIN draws. */
export function sponsorCameoWilling(seed: string, week: number): boolean {
  const season = Math.floor(week / WEEKS_PER_YEAR)
  const before = season > 0 ? cameoWillingWeeks(seed, season - 1, null) : []
  const carry = before.length > 0 ? before[before.length - 1] : null
  return cameoWillingWeeks(seed, season, carry).includes(week)
}

/** ⭐ WHAT THE SHOP PUTS IN, in whole cents. Its own per-week sub-stream for the same reason the
 *  willingness is on one: the MAIN `pickInt` that used to draw this is still taken at the cameo's
 *  site and is no longer read, and an amount drawn off a stream the schedule cannot see would make
 *  the cheque's size depend on the rest of the week's dice.
 *
 *  ⭐⭐⭐ ROUND 42 #47, SECOND READING (16.09) – IT IS A FLAT DRAW AGAIN, AND THE FIRST READING OF
 *  HIS RULING IS WHY IT STOPPED BEING ONE. #47 built `shortfall × U(0.60, 0.80)` because it read
 *  «60-80% закрытия» as the size of the cheque. His correction: «фраза про закрытие 80% была
 *  **не про сумму**, а про то, что помощь должна **срабатывать в 80% случаев** примерно» – a
 *  frequency, not a fraction. And the size was never the broken part: «механизм нормально давал
 *  денег, нормальными суммами, просто делал это без оглядки на общий бюджет семьи, а смотрел только
 *  на кошелек».
 *
 *  ⚠ SO THE TRIP GATE SURVIVES AND ONLY THE SIZING IS REVERTED. `unpayableTrip` still decides
 *  WHETHER a cheque is written, reading the family's whole reachable budget rather than the wallet –
 *  which is the defect he actually named and the one thing #47 got right. What is gone is the idea
 *  that the gap should also decide HOW MUCH: a gift is sized to what a J trip costs ($1,100–3,600
 *  before staff fares), not to a residual, and the fraction paid a median $129.
 *
 *  ⚠ THE CADENCE HALF OF HIS RULING IS NOT IN THIS FUNCTION AND IS NOT DONE. Help reaches about 4%
 *  of need cases against the 60–80% he asked for, and the binding constraint is the cooldown in
 *  `sponsorCameoWilling`. Re-deriving it needs a bench and ships with the chemistry/sparring wave –
 *  docs/specs/cameo-gap-closer-corrected-2026-09.md §3.
 *
 *  ⚠ ONE DRAW ON THE SAME STREAM, unchanged through both readings: `pickInt` spends one `rng()` on
 *  the identical key, so the sub-stream's shape never moved and MAIN is untouched – the same
 *  discipline #5 and #43 were built under. */
export function sponsorCameoCents(seed: string, week: number): number {
  const [lo, hi] = ECONOMY.sponsor.amountCents
  return pickInt(rngFromSeed(`${seed}:sponsor:cameo:gift:${week}`), lo, hi)
}

/** How many tournaments she entered in the season that is finishing at `reviewWeek` – the count a kit
 *  deal's obligation is judged on, and it is the count the season really played (spec §5: "nothing
 *  may be offered that cannot be honoured"). Read off `world.results` plus the entry ledger would
 *  double-count a withdrawal, so it reads the one record that is written per entry and never
 *  rewritten: the tournament events her season produced.
 *
 *  ⚠ IT IS A ROLLING YEAR, AND SINCE THE WINDOW OPENED TWO WEEKS EARLY THAT IS THE HONEST NAME FOR
 *  IT (05.08). While the review fired on the first off-season week the 52-week window
 *  `[reviewWeek - 52, reviewWeek)` landed on exactly one season - it reached back over this season's
 *  whole competitive block and the previous season's three event-free off-season weeks. The review
 *  now runs on week 47, so the same window reaches back over weeks 0-46 of this season and weeks
 *  47-48 of the last one. It is still 49 competitive weeks - a full year of tennis, which is the
 *  unit the obligation is written in ("at least N tournaments a season") - it is simply offset by a
 *  fortnight, and the alternative was to judge a season block with two of its weeks unplayed and
 *  fail a girl for events she had not had the chance to enter yet.
 *
 *  ⚠ AND `reviewWeek` IS THE WINDOW'S OPENING WEEK, WHOEVER IS ASKING (06.08). Every caller passes
 *  `sponsorWindowOpensAt(world.week)` rather than today, because the verdict may now be taken on any
 *  week of the window and the window it counts over must not depend on which one. Asked on week 51
 *  instead, the rolling year would have slid forward off weeks 47-48 of the season just played - two
 *  competitive weeks, real tournaments - and a deal could fail its obligation for events she had
 *  actually entered.
 *
 *  ⚠ AND ANCHORING THE WINDOW IS NECESSARY BUT NOT SUFFICIENT, WHICH IS WORTH KNOWING BEFORE ANYONE
 *  TRUSTS THIS NUMBER ON A LATE WEEK. `world.results` is ITSELF pruned on a rolling 52 weeks
 *  (`RESULTS_WINDOW`, world.ts `pruneResults`), relative to `world.week` and not to `reviewWeek`. So
 *  the anchored window is read against a ledger that has already lost its own oldest weeks: asked on
 *  week 48 the count is missing week 47 of the season before, on week 49 weeks 47-48, and there it
 *  stops, because weeks 49-51 carry no events. THE NUMBER RETURNED ON A LATER WEEK IS THEREFORE A
 *  LOWER BOUND, short by at most two competitive weeks' tournaments. `reviewSponsors` is written
 *  around that: a lower bound may confirm that she played enough and may never declare that she did
 *  not. Measured, not deduced - a `tour` deal counted 14 against a minimum of 14 on the window's
 *  opening week and 13 the next, and was ended for it. */
export function eventsPlayedInSeason(world: WorldState, reviewWeek: number): number {
  const from = reviewWeek - WEEKS_PER_YEAR
  // ⚠ THE RESULTS LEDGER, NOT THE FEED (owner, 04.08: «а какие конкретно старты они считают? я много
  // где играл, ни одной травмы за сезон и очень крутые показатели»). He was right to disbelieve the
  // number. This read `world.events` — the NEWS FEED — which `pruneEvents` caps at EVENTS_CAP = 400
  // ROWS and trims oldest-first. Measured on his own W230 career: the sponsor counted 7 tournaments
  // where the results ledger holds 10, because the feed was at its cap and its earliest surviving
  // tournament row was week 199 of a window that opens at 178. Everything she played before that had
  // been displaced by later matches and news.
  //
  // So the obligation was judged on a record whose retention depends on HOW MUCH ELSE HAPPENED —
  // and it fails in the exact direction that punishes the career the term is meant to reward: the
  // busier her season, the more rows compete for the cap, the fewer of her own tournaments survive
  // to be counted. A deal could end for "not playing enough" BECAUSE she played a lot.
  //
  // `world.results` is the right source and always was: one row per appearance, written at
  // finalizeTournament, never rewritten, and pruned on a rolling 52-WEEK window (RESULTS_WINDOW) —
  // by TIME, which is the same unit the question is asked in. A withdrawal writes no row, so the
  // double-count the original comment feared cannot happen; a scoreless first-round exit writes one
  // (wave B), which is correct here — a sponsor pays to be SEEN, and she was there.
  return world.results.filter((r) => r.playerId === KID_ID && r.week >= from && r.week < reviewWeek).length
}

// ⚠ THE WHOLE INBOX GETS THE SAME FEED BUDGET THE CHEQUE HAD: AT MOST ONE ROW PER SEASON BOUNDARY.
// This looks like a writing preference and is a MEASURED constraint, so it is worth stating before
// anyone adds a second `addEvent` to this file.
//
// `pruneEvents` trims to EVENTS_CAP = 400 by COUNT, oldest-first. So every non-match row a feature
// adds permanently displaces a MATCH from the retained window - and `axisEvidence` measures the
// radar's rate over exactly the matches that window still holds. Measured on the radar bench's own
// careers (radar-mono-elite, 150 weeks): adding ONE extra row a season - an "offer expired" line -
// pushed the worst weekly re-widening of the fog from 0.36 to 0.64 points, straight through the 0.5
// bound tests/radar-read.test.ts guards, without anything about the radar itself changing. The evidence
// base got thinner, which is exactly what that test is for.
//
// So this function says everything the sponsor has to say in ONE line: what last season's deal was
// worth, and whether they are writing again. Signing, refusing and expiring write NOTHING here - the
// player took those actions himself (behind a confirm, in the case of the one that matters), and the
// inbox holds all three states for the life of the career, which the feed could never do anyway.
//
// ⚠ AND SINCE 05.08 IT RUNS ON EVERY WEEK OF A FIVE-WEEK WINDOW rather than on one week a year, with
// its three jobs split across it (feat/sponsor-window, docs/specs/sponsor-window-2026-08.md):
//
//   * THE OUTGOING DEAL IS JUDGED ONCE A SEASON and the brand's goodbye posted with the verdict.
//     ⚠ SINCE 06.08 THAT IS "ONCE, ON WHICHEVER WEEK OF THE WINDOW THE CAREER FIRST REACHES", not
//     "on week 47" (fix/sponsor-catchup). Pinning it to the opening week made that one week do work
//     no other week could do, so a career that arrived at week 48 - which is where the owner's own
//     save sat when the wave merged - skipped the year's verdict entirely. See the note above
//     `reviewSponsors` for the three things that make re-reading it return the same answer.
//   * EVERY WEEK OF THE WINDOW RAISES WHATEVER OF `windowLadder` HAS COME DUE and has not yet
//     written - which is at most one letter a week for a career that has been here since the window
//     opened, and the whole queue in one post for one that has only just arrived.
//   * THE WINDOW'S LAST WEEK (51) WRITES THE ONE FEED ROW. Not the first, because by the last week
//     the row can report the whole winter - what the season of kit was worth, who wrote, and whether
//     anything was signed - in a single line. That is not a preference: the feed budget below is a
//     MEASURED constraint of one row per season, and four letter weeks could otherwise become four
//     rows and cost the radar its evidence base.
/** WHERE SHE STANDS, AS THE BRAND LADDER READS IT – the one place the three tables are assembled
 *  into the object `standingClears` / `windowLadder` / `kitTermsFor` all take.
 *
 *  ⚠ EXTRACTED FROM `reviewSponsors` (06.08) SO THAT THE BENCH CAN ASK THE ENGINE'S OWN QUESTION.
 *  `tools/sponsor-window-bench.ts` now reports how often a winter passes with a clear ladder and no
 *  letter, which is the number the catch-up argument turns on - and it can only be an HONEST number
 *  if the bench reads the same standing the review does. A second copy of these five lines in a tool
 *  would have been a measurement of the copy. Nothing about the values moved in the extraction. */
export function sponsorStandingOf(world: WorldState): SponsorStanding {
  // Both cached ranks, with the same fallback rankIn uses: a career that has never held a point in a
  // table sits below the whole field rather than at the top of an empty one. `itfRanked` is the
  // guard that stops an empty table reading as a standing at all - see `SponsorStanding`.
  return {
    nationalRank: world.kidRankDomestic ?? tableSize(world, 'domestic'),
    itfRank: world.kidRank,
    itfRanked: kidPoints(world, 'itf') > 0,
    // The third table, on the same terms as the other two (02.08). `wtaRanked` uses the LIVE
    // window rather than the never-pruned mark on purpose: a sponsor asks what she is worth NOW,
    // and a professional who has not scored in a year is not holding a professional standing.
    // ⚠ AND THE W TABLE'S "below the whole field" IS 564, NOT 200 (`tableSize`): it carries 364
    // derived professionals as well as the cohort, so the old sentinel valued an UNRANKED girl as
    // world #200 – a top-200 professional's brand, on no ranking at all.
    wtaRank: world.kidRankWta ?? tableSize(world, 'wta'),
    wtaRanked: kidPoints(world, 'wta') > 0,
  }
}

export function reviewSponsors(world: WorldState): void {
  // Belt and braces: the tick already gates on the window, and a second caller (a test, a bench, a
  // future dev tool) must not be able to raise a letter in April.
  if (!isSponsorWindowWeek(world.week)) return
  const standing = sponsorStandingOf(world)
  const nationalRank = standing.nationalRank

  // 1. THE SEASON NOW FINISHING, IF IT WAS UNDER A DEAL. What the brand actually spent is the one
  //    number that says what signing was worth - the same job `AcademySupport.coveredCents` does -
  //    and the two conditions below are what decide whether it stays.
  //
  // ⚠ ONCE A SEASON, ON WHICHEVER WEEK OF THE WINDOW THE CAREER FIRST REACHES - NOT ON WEEK 47
  //   (06.08, fix/sponsor-catchup). It used to be gated on `isSponsorWindowOpenWeek`, which made the
  //   window's opening week do work no other week could do: a career that was at week 48 when the
  //   code changed under it never had a week 47, so its season's verdict was never taken, the brand
  //   never said goodbye, and `letDownThisWindow` could not see a failure that had never been
  //   judged. The owner hit exactly that on the first career he loaded after the wave merged. The
  //   shipped spec called it a known consequence for migrated saves (§4); it is not only a migration
  //   problem - any career inside the window when the app updates has the same hole - so the fix is
  //   to make the verdict IDEMPOTENT PER SEASON rather than to pin it to a different week.
  //
  //   Three things make re-reading it on every week of the window return the same verdict, which is
  //   what "idempotent" has to mean here:
  //     * ITS SUBJECT is `dealUnderReview`, anchored on the window's opening week - the deal that was
  //       already running when the brands' window opened. Constant across the window, and it cannot
  //       accidentally pick up a letter signed on week 47 and end it before it starts.
  //     * ITS COUNT is `eventsPlayedInSeason` read at the window's OPENING week rather than today, so
  //       the rolling year it judges is the same rolling year on week 51 as on week 47. Judging a
  //       later week's window would drop the two competitive weeks 47-48 of the season just gone and
  //       could fail a girl for events she did play.
  //     * ITS OUTPUTS are idempotent one by one: `endDealWithSeason` snaps to the same
  //       `contractEndWeek` from any week of the window, and `raiseKitEndLetter` now returns the
  //       notice already in the inbox instead of posting a second copy.
  //   The one input that is still read fresh each week is her STANDING, which is the same reading the
  //   letters themselves are gated on - a brand judges what the table says today, and a girl who has
  //   slid out of the band is neither kept nor written to.
  const opened = sponsorWindowOpensAt(world.week)
  const deal = dealUnderReview(world.offers, world.week)
  const dealTerms = deal ? (deal.terms as KitOfferTerms) : null
  const played = deal ? eventsPlayedInSeason(world, opened) : 0
  // ⚠ AND A VERDICT MAY ONLY FAIL HER FROM THE WINDOW'S OPENING WEEK, WHICH IS THE ONLY WEEK THE
  //   SEASON IT JUDGES IS STILL VISIBLE (06.08). Anchoring the review week was necessary and is not
  //   sufficient: `world.results` is itself PRUNED on a rolling 52 weeks (`RESULTS_WINDOW`, world.ts
  //   `pruneResults`), so the evidence underneath the anchored window erodes a week at a time. Caught
  //   in the bench rather than reasoned about - a `tour` deal on `bench-working-2` counted 14 events
  //   against a minimum of 14 on week 255 and 13 on week 256, because week 203's tournament had aged
  //   out of the ledger overnight. It was ended for not playing enough, on a season it had played
  //   enough of, and the career lost four seasons of retainer and bonus ($49,252 -> $21,960).
  //
  //   So `played` read on a later week is a LOWER BOUND on the true count - short by at most the two
  //   competitive weeks 47-48 of the season before, since weeks 49-51 carry no events. A lower bound
  //   is sound for confirming that she DID play enough and unsound for declaring that she did not,
  //   and the same is true of the standing (see `keptAtHome`). So a later week's verdict does
  //   everything except fail her: it identifies the deal, ends one whose TERM is up - which is
  //   arithmetic on `untilWeek`, not a judgement - and posts the brand's goodbye. That is the whole
  //   of what the owner's save was missing, and none of it needs evidence that has aged out.
  const openWeekVerdict = world.week === opened
  // ⚠ FAILING EITHER CONDITION COSTS THE DEAL, NOT THE FAMILY'S SAVINGS (spec §4.1). Nothing is
  //   clawed back - a junior kit deal is not a loan, and NOT ONE LINE BELOW TOUCHES
  //   `world.fundsCents`. The contract ends with the season it failed and the brand is free to write
  //   again the year after, because the penalty is a missed season and not a blacklist. This is the
  //   promise the LETTER makes in the brand's own words, and the two have to agree.
  const playedEnough = !dealTerms || !openWeekVerdict || played >= dealTerms.minEventsPerSeason
  // ...and the second one is the national rung's own, and the reason the domestic ladder still
  // matters to a girl who has left it behind. `keepDomesticRank` is absent on every other rung, so
  // this reads true for them without a tier check.
  //
  // ⚠ OR THE RUNG'S OWN STANDING, IN WHICHEVER TABLE SHE IS IN (02.08, the owner: «спонсор вполне
  // может жить и дальше»). The domestic clause was written when going abroad meant going abroad as
  // a JUNIOR; a professional is not less visible than the girl they signed. `standingClears` is the
  // one place that question is answered - the same predicate that decides who WRITES to her - so a
  // deal can never be killed by a rule that would have offered it back the same winter.
  //
  // ⚠ AND IT IS THE OPENING WEEK'S READING OR NOBODY'S, exactly as the events count above is, and for
  // a sibling reason: her domestic points are a rolling 52-week best-6, so during weeks 48-51 the
  // previous year's weeks 47-48 age out of the table and her rank slides for a reason that has
  // nothing to do with the season the brand is judging. Both halves of the verdict therefore read
  // "she held up" on any week but the first - a later week can confirm a pass and must not declare a
  // failure.
  //
  // ⚠ THE ONE ASYMMETRY IT LEAVES, stated: a career that reaches the window after its opening week
  // has no opening-week reading, so its deal is not failed that winter. That is the SAFE direction -
  // a deal kept, never one killed - it is confined to a career the app updated under, and the
  // alternative is to fail her on evidence that has already begun to age out. Pinned in
  // tests/offers.test.ts.
  const keptAtHome =
    !dealTerms?.keepDomesticRank ||
    !openWeekVerdict ||
    nationalRank <= dealTerms.keepDomesticRank ||
    standingClears(standing, dealTerms.tier)
  const heldUp = playedEnough && keptAtHome
  // ...and the verdict is recorded ON the letter, so the inbox can still answer "what happened to
  // that deal?" a decade later. The count is the one the season really played (spec §5).
  // ...and it is stamped from the opening week's reading alone, for the reason above: a later week's
  // count is a lower bound, and overwriting a true number with a lower bound would make the record
  // worse the longer the window ran. A career that only met the window later leaves this season
  // unstamped on the contract; the brand's goodbye letter still carries the count it was written
  // with, and the feed reads it from there.
  if (deal && openWeekVerdict) deal.eventsPlayed = played
  // A deal that failed does not limp to its contractual end: it stops with the season it failed.
  // A deal that held up simply runs on - a two-season contract has another year to go.
  if (deal && !heldUp) endDealWithSeason(deal, world.week)

  // ⚠ ...AND THE BRAND SAYS SO IN WRITING (owner, 04.08: «I believe we need to send an email with
  // the termination message»). The status line on the signed letter was already right and already
  // unread; the first thing the player actually noticed was gear bills he thought the brand was
  // paying. So a NEW letter lands in the inbox - which is the surface that knocks - for BOTH ways a
  // deal can end: the terms it failed, and a term served in full. `untilWeek` is now final either
  // way, so "does it cover next season" is the one question asked here.
  if (deal && dealTerms && (deal.untilWeek ?? -1) <= contractEndWeek(world.week)) {
    const reason: KitEndReason = !playedEnough ? 'events' : !keptAtHome ? 'standing' : 'term'
    raiseKitEndLetter(world.offers, world.week, deal, reason, played)
  }

  // 2. AND WHETHER ANYBODY WRITES, THIS WEEK. ⚠ ONE BRAND AT A TIME is enforced inside
  //    `raiseKitOffers` - `seasonSpokenFor`, so a multi-season contract with a year left to run turns
  //    the whole window away by itself and there is no second rule here to keep in step with it.
  //    What this line adds is the ONE case the offers module cannot see: a brand that was let down
  //    this season does not turn round and write a fresh letter in the same winter, even though its
  //    own contract has just been ended.
  //
  //    ⚠ AND IT HAS TO SURVIVE THE WHOLE WINDOW, not just the week it was decided on. The verdict is
  //    reached on week 47 and letters go out until week 50, so `letDownThisWindow` re-reads it off
  //    the goodbye letter already in the inbox rather than carrying a flag across four ticks. One
  //    fact, one place it is written down.
  const letDown = !heldUp || letDownThisWindow(world.offers, world.week)
  if (!letDown) raiseKitOffers({ offers: world.offers, seed: world.seed, week: world.week, standing })

  // 3. ONE LINE A SEASON, ON THE WINDOW'S LAST WEEK, CARRYING WHICHEVER OF THOSE HAPPENED. It names
  //    the TABLE the letters were gated on, because the whole point of the 30.07 fix was that the
  //    player could not tell which ladder any gate was reading - and the brand ladder makes that
  //    question sharper rather than softer, since the rungs read different tables on purpose. And it
  //    names the INBOX, because a letter nobody opens is worse than the cheque it replaced.
  //
  //    ⚠ WRITTEN LAST RATHER THAN FIRST, WHICH IS THE FEED BUDGET SPEAKING. Four letter weeks could
  //    have become four rows; the measurement above this function says one extra row a season is
  //    already worth 0.36 -> 0.64 points of radar re-widening, so four is not available. Waiting
  //    until the window closes is what turns four possible rows back into one, and it can then say
  //    MORE than the old line could - what the year of kit was worth, who wrote, and what he did
  //    about it.
  // ⚠ ...AND IT IS ALSO THE WEEK THE INCUMBENT WRITES, WHICH IS THE 10.08 ADDITION (owner: renewal is
  //    a letter, not an automatic re-signing; new letters still arrive; the five-week window stays).
  //    Everything above this line has already happened by the time the closing week runs - every rung
  //    she clears has had its turn (`raiseKitOffers` walks slots 0-3) - so the brand she already knows
  //    is the LAST letter on the table and can never crowd a better one out. That ordering is the
  //    whole design and the reason it is here rather than beside the goodbye: see `raiseKitRenewal`,
  //    and see `seasonSpokenFor` for the trap it is written around.
  if (!isSponsorWindowCloseWeek(world.week)) return
  const parts: string[] = []
  // ⭐ v93 (L3-1): the same parts as refs, pushed in pairs with `parts`; the row's `c` is their join (the frozen table's joined family, up to 287 sentences)
  const refs: CopyRef[] = []
  const ended = dealEndingWithSeason(world.offers, world.week)
  const endedTerms = ended ? (ended.terms as KitOfferTerms) : null
  // Raised BEFORE the row is composed, so the one line a season can report it - and so `post` below
  // sees it. `raiseKitRenewal` holds every condition itself (the closing week, one brand at a time,
  // and a term served rather than a relationship failed), which is why there is no second test here
  // to keep in step with it.
  const renewal = ended ? raiseKitRenewal(world.offers, world.week, ended) : null
  if (ended && endedTerms) {
    // ⚠ WHAT THE SEASON OF KIT WAS WORTH IS REPORTED EITHER WAY, and the failure case is the one
    //   that needs it most: a deal that ends is precisely the moment the player should be able to
    //   see what he just lost. Reporting the value only on a renewal would make the number a reward
    //   for having done well, which is the opposite of what it is for. The REASON is read off the
    //   goodbye letter the brand already posted, so the feed and the paper cannot disagree.
    // ⚠ E-12: `formatCents`, which this module already imports – the hand-roll was that function's
    // body written out. Byte-identical: what a kit deal covered is never negative.
    const worth = formatCents(ended.coveredCents ?? 0)
    const goodbye = world.offers.find((o) => o.id === `kit-end-${ended.id}`)
    const why = goodbye ? (goodbye.terms as KitOfferTerms).ended : 'term'
    // ⚠ THE COUNT COMES OFF THE GOODBYE LETTER, like the reason one line up (06.08). The letter was
    //   written by the verdict that ended the deal and carries that verdict's own number; the
    //   contract's `eventsPlayed` is only stamped from the window's opening week, so a career that
    //   met the window later has a goodbye with a count and a contract without one. Reading the
    //   paper is what keeps the feed and the letter from saying different things.
    const playedThen = (goodbye?.terms as KitOfferTerms | undefined)?.endedEventsPlayed ?? ended.eventsPlayed ?? 0
    parts.push(
      why === 'events'
        ? `${endedTerms.brand} kitted her out all season – ${worth} of kit – but they asked for ${endedTerms.minEventsPerSeason} events and she played ${playedThen}, so they are done.`
        : why === 'standing'
          ? `${endedTerms.brand} kitted her out all season – ${worth} of kit – but they back a girl inside the ${LADDER_LABEL.domestic} top ${endedTerms.keepDomesticRank} and she is #${nationalRank}, so they are done.`
          : `${endedTerms.brand} kitted her out all season – ${worth} of kit, ${playedThen} events played.`,
    )
    refs.push(
      why === 'events'
        ? cp`${endedTerms.brand} kitted her out all season – ${worth} of kit – but they asked for ${String(endedTerms.minEventsPerSeason)} events and she played ${playedThen}, so they are done.`
        : why === 'standing'
          ? cp`${endedTerms.brand} kitted her out all season – ${worth} of kit – but they back a girl inside the National top ${String(endedTerms.keepDomesticRank)} and she is #${nationalRank}, so they are done.`
          : cp`${endedTerms.brand} kitted her out all season – ${worth} of kit, ${playedThen} events played.`,
    )
  }
  // THE WINTER'S POST, as one clause however many brands wrote. `signed` is checked first because it
  // is the news: a letter already answered should not be described as waiting in the inbox.
  //
  // ⚠ THE RENEWAL IS EXCLUDED HERE AND REPORTED ON ITS OWN CLAUSE BELOW. It is a kit offer raised
  // this window, so it would otherwise be swept into "letters from X and Y – they all want to put her
  // in their kit", which is the one thing a renewal is not: they already have her, and the row would
  // name the same brand twice in two different voices one sentence apart.
  // ⭐⭐⭐ ROUND 39 #17, WAVE G2 – AND THE APPAREL BOND'S NOTICE IS EXCLUDED FOR THE RENEWAL'S OWN
  // REASON. His ruling of 08.09 makes that letter «уведомление о продлении»: the house is already
  // dressing her and already paying for the posters, so sweeping it into «letters from X and Y –
  // they all want to put her in their kit» would describe a relationship as a pitch, which is the
  // one thing the ruling says it is not. It gets its own clause below, in its own voice, exactly as
  // the incumbent's renewal does.
  //
  // ⚠ ONLY WHILE IT IS STILL OPEN, and that is load-bearing rather than tidy. A SIGNED bond letter
  // must stay in `post` or `signedNow` below would miss it and the row would not report the news it
  // exists to report – «She is in X's kit for next season.» The renewal cannot hit that seam (it is
  // raised on this very week and cannot have been answered yet); this letter can, because it is
  // raised on the window's opening week and he has four more to sign it in.
  const bondNotice =
    world.offers.find((o) => o.id === `kit-bond-${opened}` && o.state === 'open') ?? null
  const post = world.offers.filter(
    (o) => o.kind === 'kit' && o.week >= opened && o.state !== 'info' && o !== renewal && o !== bondNotice,
  )
  const signedNow = post.find((o) => o.state === 'signed')
  if (signedNow) {
    const terms = signedNow.terms as KitOfferTerms
    parts.push(`She is in ${terms.brand}'s kit for next season.`)
    refs.push(cp`She is in ${terms.brand}'s kit for next season.`)
  } else if (post.length > 0) {
    const gate = post.every((o) => (o.terms as KitOfferTerms).tier === 'local')
      ? `${LADDER_LABEL.domestic} #${nationalRank}`
      : `${LADDER_LABEL.itf} #${world.kidRank}`
    const names = post.map((o) => (o.terms as KitOfferTerms).brand)
    const brands = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0]
    parts.push(
      post.length === 1
        ? `A letter from ${brands} – they want to put her in their kit (${gate}). It is in the inbox.`
        : `Letters from ${brands} – they all want to put her in their kit (${gate}). They are in the inbox.`,
    )
    // the ladder word is part of each key (the table inlines it), and one letter means one brand, several letters several – so four whole sentences, not eight
    const local = post.every((o) => (o.terms as KitOfferTerms).tier === 'local')
    refs.push(
      post.length === 1
        ? local
          ? cp`A letter from ${names[0]!} – they want to put her in their kit (National #${nationalRank}). It is in the inbox.`
          : cp`A letter from ${names[0]!} – they want to put her in their kit (International #${world.kidRank}). It is in the inbox.`
        : local
          ? cp`Letters from ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]!} – they all want to put her in their kit (National #${nationalRank}). They are in the inbox.`
          : cp`Letters from ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]!} – they all want to put her in their kit (International #${world.kidRank}). They are in the inbox.`,
    )
  }
  // ⭐⭐⭐ ROUND 39 #17, WAVE G2 – THE BOND'S NOTICE IN ITS OWN VOICE: a house that has her on its
  //   posters asking for her back in its kit is not one of the winter's suitors, and the row would
  //   be naming a relationship as a stranger if it said otherwise. It sits ABOVE the incumbent's
  //   clause because the incumbent's is always last – it is the last letter of the winter. The two
  //   can never both appear (`apparelBondLetter` stands down for the winter its own house renews in),
  //   which is why neither clause has to know about the other. DRAFT copy.
  if (bondNotice) {
    const t = bondNotice.terms as KitOfferTerms
    parts.push(`${t.brand} already have her on their posters and would like her back in their kit – their renewal is in the inbox.`)
    refs.push(cp`${t.brand} already have her on their posters and would like her back in their kit – their renewal is in the inbox.`)
  }
  // ⚠ AND THE INCUMBENT GETS ITS OWN SENTENCE, in its own voice. It is the last clause because it is
  //   the last letter: by the time the parent reads this line every rung that would have her has
  //   already written, and this is the one he can still take instead. It says the deadline out loud
  //   because the renewal's deadline is TODAY - the window closes with this week - and a letter whose
  //   window is one week long is the one case where "it is in the inbox" is not enough on its own.
  if (renewal) {
    const t = renewal.terms as KitOfferTerms
    parts.push(`${t.brand} would like another season on the same terms – their letter is in the inbox, and it goes when the season opens.`)
    refs.push(cp`${t.brand} would like another season on the same terms – their letter is in the inbox, and it goes when the season opens.`)
  }
  if (parts.length === 0) return
  addEvent(world, { week: world.week, type: 'info', text: parts.join(' '), c: joinCopy(' ', refs) })
}

// =================================================================================================
// THE ADVERTISING LETTER'S GATE (round 24 item 2, the-face-and-the-court.md §6 step 1)
// =================================================================================================
//
// «Рекламные контракты будем добавлять какие-то?» – and step 1 of the plan's answer, whole: ONE
// non-endemic offer, gated on results only, cash only, no cost at all. The paper and its dice live
// in engine/offers.ts (`raiseAdOffer` / `adWritesAt`); this function is the gate, because the gate
// is made of things only the world knows – her age, her standing, what is already on the table.
//
// ⚠ THE COLLEGE FREEZE IS NOT CHECKED HERE, AND THAT IS THE SPONSOR REVIEW'S OWN LAYOUT. «Nobody
// writes to an amateur» is enforced where the tick calls this – `if (!inCollege(world))
// reviewAdOffer(world)`, the exact gate `reviewSponsors` stands behind one line up – so the two
// kinds of sponsor can never disagree about what the freeze silences. A deal SIGNED before she
// enrols is deliberately untouched: the fee was banked the week the paper was signed, so the term
// simply keeps running and lapses on its own clock – no pause, no clawback – and a shoot week the
// freeze swallows lapses silently with it (`accrueCondition` guards the freeze before it charges;
// no penalty, no makeup week): «мы ни за что не наказываем» applies to contracts too (plan §4c).
//
// RNG DISCIPLINE: at most ONE draw, on `seed:ad:<week>` – its own purpose-scoped sub-stream inside
// `adWritesAt`, created, read once, discarded. ZERO draws on MAIN, and the draw is keyed on the
// week, so a save reloaded and replayed gets the same letter on the same Monday. The frozen MAIN
// capture (41550 / e6b0c709) cannot see it.

/** ⭐⭐ THE CAPSTONE'S TENURE, counted where the world already banks it: seasons that ENDED inside
 *  the professional top 10 – `seasonHistory[].byTrack.wta.endRank`, appended once a year at the
 *  wrap, capped at 30 seasons, never pruned. A fold over an existing persisted field, so the gate
 *  the owner ruled («4 seasons ended in top 10», round-29 part four) costs NO schema move (65
 *  stays). `byTrack` is optional (v46) and absent means «not recorded», never «unranked» – a
 *  missing row is skipped, exactly as the reach bench reads the same field. */
export function capstoneSeasonsOf(world: WorldState): number {
  let n = 0
  for (const h of world.seasonHistory) {
    const r = h.byTrack?.wta?.endRank
    if (r !== undefined && r <= 10) n++
  }
  return n
}

/** WHY A CATEGORY IS SHUT, when it is – the gate's reason, so a surface can say the true thing
 *  rather than the convenient one. `'age'` is the whole shelf's own gate («no shelf for a junior»),
 *  `'junior'` the two-category shelf between sixteen and eighteen, `'band'` an unpriced cell at her
 *  standing (which is also «no standing at all»), `'tenure'` / `'slam'` the two crowning rows' gates,
 *  and `'kit'` the double programme's: nobody dresses her, so nobody writes the poster. */
export type AdCategoryClosedReason = 'age' | 'junior' | 'band' | 'tenure' | 'slam' | 'kit'
export type AdCategoryGate = { open: true } | { open: false; reason: AdCategoryClosedReason }

/** ⭐⭐⭐ IS THIS CATEGORY OPEN TO HER THIS WEEK – the letter's own question, asked by the letter and
 *  by the shelf (B-03, 26.09; the owner's ruling 5a).
 *
 *  ⚠⚠ IT EXISTS BECAUSE THE TWO SURFACES HAD DRIFTED, INSIDE ONE ENGINE. `reviewAdOffer` refuses a
 *  clothing letter without a live kit deal («двойной программой»: no kit deal, nobody to write it);
 *  `toSnapshot`'s portfolio IIFE marked the same category `open` whenever its fee cell was priced and
 *  asked nothing about kit, so the Money shelf promised «A letter here writes about $X a year» on
 *  weeks the engine could not write one. Measured over three whole careers, every fourth week:
 *  316 / 331 / 302 sampled weeks read `open`, and a live kit deal existed on NONE of them
 *  (docs/review-principles-2026-09-26/probes/b-ad-shelf-parity.ts). The review's shape is the repo's
 *  most-caught defect – two spellings of one fact – and the fix is the parity spec's FORM A: one
 *  exported primitive, called by both, so there is nothing left to drift
 *  (docs/specs/engine-ui-parity-2026-09.md §1).
 *
 *  ⚠ WHAT IT DELIBERATELY DOES NOT ASK: whether the SLOT IS TAKEN. `adSpokenFor` (a letter still on
 *  the table or a term still running) is the letter side's own question and `activeAdDealIn` is the
 *  shelf's – «is a deal live in this category» is what the `filled` row is for, and folding it in here
 *  would turn every week a letter is in the inbox into a `closed` row that says «Not open yet» about a
 *  category she is being written to. This answers ONE question: is the category open AT HER STANDING.
 *
 *  ⚠ PURE, AND ZERO DRAWS. It reads her age, her standing and the paper trail; the arrival dice stay
 *  where they were (`adWritesAt` on `seed:ad:<category>:<week>`, reached only when this says open, and
 *  the set of category-weeks that reach it is unchanged by construction). The frozen MAIN capture
 *  (41550 / e6b0c709) cannot see any of it.
 *
 *  ⚠ THE ORDER OF THE CLAUSES IS THE SHELF'S COPY, not a preference: the junior refusal is read
 *  BEFORE the band's, because a sixteen-year-old inside the watch band's rank is refused on her AGE
 *  and a row that answered `'band'` there would blame a rank she has (round 41 #15's own ruling, kept
 *  verbatim at the row).
 *
 *  ⚠⚠ WHICH CLAUSE HAS WHICH LIVE READER – MEASURED 26.09, one clause disabled at a time, because two
 *  of these clauses READ AS REDUNDANT AND ARE NOT. The per-reason cases are
 *  `tests/round29p4-ad-portfolio.test.ts` §2c; what each arm reddened:
 *    * `'age'` – NO caller reaches it. `reviewAdOffer` returns before its loop and `adPortfolioView`
 *      returns `[]`, both on `fromAgeYears`, so across `round29p4-ad-portfolio`, `round41-ad-junior`
 *      and `ad-offer` (80 cases) exactly ONE moved – its own – with the two mounted shelf files (13)
 *      untouched: the direct case is the only cover this line has. Kept deliberately (the architect, 26.09): a
 *      primitive that answers «is this category open» incompletely is this same defect one storey
 *      down, because a third caller would either re-spell the age gate or be told a category is open
 *      to a fourteen-year-old.
 *    * `'junior'` – BOTH surfaces, together: the letter (`round41-ad-junior` §2, «a watch … written to
 *      nobody before eighteen») and the shelf (§3, «CLOSED, and says nothing about a rank»).
 *    * `'band'` – ⚠⚠ THE SHELF IS ITS ONLY LIVE CONSUMER TODAY. Disabling it left every letter-side
 *      suite green (79 passed, `ad-offer` and `round29p2-ad-ladder` included) because
 *      `adTermsForCategory` refuses an unpriced cell on its own (`offers.ts:2138-2139` → `if (!terms)
 *      continue`), and reddened only the SCREEN – the round-29 fragrance row read «Not open yet» where
 *      it states «Opens inside WTA #10» – plus the parity sweep. That second refusal is a SECOND LINE
 *      OF DEFENCE and not a duplicate: it cannot answer WHY, so a shelf that lost this clause would
 *      print the reasonless row over a category a rank explains, which is exactly what the arm did.
 *      So do not delete this clause believing the letter covers it: only a UI test objects.
 *    * `'tenure'` – BOTH surfaces: the letter (§3's capstone boundary, «three top-10 seasons buy no
 *      letter») and the shelf (the panel's capstone row flipped to open).
 *    * `'slam'` – the letter (`r39-term-ladder` §3, «four top-10 seasons and no Slam is not a legend»)
 *      and this primitive. ⚠ NO mounted witness: the panel's fixture holds no tenure, so its lifetime
 *      row is closed either way – the one row in this gate whose screen side is unmeasured.
 *    * `'kit'` – B-03 itself: the shelf's kitless arm, the parity sweep and the mounted row. The letter
 *      stays green here, because its author read (`if (!kit) continue` below, which exists for
 *      `clothing`'s empty house list) refuses independently – which is why THAT arm reddens the shelf
 *      alone and is the file's arm-B asymmetry. */
export function adCategoryOpen(world: WorldState, category: AdCategory): AdCategoryGate {
  const s = ECONOMY.advertising
  // FROM SIXTEEN SINCE ROUND 41 #15 – her real age, `kidAgeAt`, the one-clock ruling: never the
  // band's clock, never a birthday approximation.
  const ageYears = kidAgeAt(world, world.week)
  if (ageYears < s.fromAgeYears) return { open: false, reason: 'age' }
  // ⭐⭐ THE TWO YEARS THE SHELF OPENED ARE THEIR OWN SHELF – two categories, half the cheque, half
  // the arrivals, one year. Before eighteen a watch, a car, an airline and a fragrance write nothing
  // at all, and neither do the two crowns (whose own tenure gates could not be met at seventeen
  // either – refused twice on purpose, because an unreachable gate is a gate somebody deletes).
  if (adJuniorAt(ageYears) && !adJuniorOpen(category)) return { open: false, reason: 'junior' }
  // RESULTS ONLY: a counting professional standing inside a band of the gradient. The `wtaRanked`
  // guard is the brand ladder's own – a floor tie is not a standing, and `adBandFor` holds it. The
  // band sets every category's cheque at once (§8: the cheque is the only axis that scales).
  const band = adBandFor(sponsorStandingOf(world))
  if (band === null) return { open: false, reason: 'band' }
  // ⭐⭐ THE CAPSTONE GATE IS TENURE, NOT TODAY'S RANK – four seasons ENDED inside the top 10 (his
  // ruling; `capstoneSeasonsOf` above), one such deal at a time for its whole eight years.
  if (category === 'capstone') {
    return capstoneSeasonsOf(world) >= s.capstone.seasonsInTop10 ? { open: true } : { open: false, reason: 'tenure' }
  }
  // ⭐⭐⭐ ROUND 39 #3 – THE LIFETIME LETTER («А некоторые и пожизненно»). The gate is the capstone's
  // own tenure read – the SAME fold, never a second derivation – plus the one thing the capstone never
  // asks: a Slam title on the ledger. A legend without a Slam is not one, in this sport.
  if (category === 'lifetime') {
    if ((world.trophiesByTier?.slam?.titles?.length ?? 0) < s.lifetime.slamTitles) return { open: false, reason: 'slam' }
    return capstoneSeasonsOf(world) >= s.lifetime.seasonsInTop10 ? { open: true } : { open: false, reason: 'tenure' }
  }
  // A `null` fee cell IS the category's gate at this band – watches/cars/drinks/clothing from the
  // first professional cash, the airline from the top 100, fragrance at the top 10 (§7).
  if (adFeeFor(category, band) === null) return { open: false, reason: 'band' }
  // ⭐ THE DOUBLE PROGRAMME («двойной программой»): the clothing category's author is the live kit
  // deal's own brand – the poster campaign on top of the racket bag, two deals, one brand, separate
  // letters, separate money. No kit deal, nobody to write it, and since B-03 nobody to promise it
  // either.
  if (category === 'clothing' && activeKitDeal(world.offers, world.week) === null) return { open: false, reason: 'kit' }
  return { open: true }
}

/** WHETHER THIS IS THE WEEK A CAMPAIGN NOTICES HER – and if it is, the letter is raised. Weekly,
 *  not windowed: an endorsement is not an off-season ritual, and the plan's own table says the deal
 *  LAGS results – `ECONOMY.advertising.offerChance` a week, from the week she qualifies, is that
 *  lag with no second calendar.
 *
 *  ⭐⭐⭐ SINCE ROUND 29 PART FOUR P6/§8 THE POST IS A PORTFOLIO, so this walks the CATEGORY SHELF
 *  rather than one ladder: each category that is open at her band and not already spoken for rolls
 *  its own arrival dice, so several houses can notice her in one season – «Таких контрактов может
 *  быть несколько», which is his ruling and what overturned the plan's one-at-a-time §4.1 (see
 *  `adSpokenFor`, re-aimed per category rather than deleted).
 *
 *  RNG DISCIPLINE, RESTATED FOR THE SHELF: at most one arrival draw PER CATEGORY, each on its own
 *  purpose scope `seed:ad:<category>:<week>`, plus the letter's own author/term draws on
 *  `…:<week>:letter` when a letter is actually written. ZERO draws on MAIN – the frozen capture
 *  (41550 / e6b0c709) cannot see any of it – and every stream is keyed on the week, so a reloaded
 *  career gets the same letters on the same Monday. Which categories ROLL depends only on the
 *  world's own facts (her standing, the paper trail), never on undecided player input this week,
 *  and each category's stream is untouched by whether another category rolled – so no choice can
 *  re-roll anybody's dice. */
export function reviewAdOffer(world: WorldState): void {
  const s = ECONOMY.advertising
  // FROM SIXTEEN SINCE ROUND 41 #15 – her real age, `kidAgeYears` through `kidAgeAt`, the one-clock
  // ruling: never the band's clock, never a birthday approximation.
  //
  // ⚠⚠ IT SAID «FROM EIGHTEEN («от 18+ лет начиная»)» AND THAT QUOTE WAS BEING ASKED TO CARRY A
  // RULING IT NEVER MADE – the whole exhibit is on `ECONOMY.advertising.fromAgeYears`. The owner,
  // 12.09: «А рекламных контрактов правда не предлагают до 18 лет или это наше ноу-хау? кажется
  // молодые тоже в рекламах снимаются», and then, on option A1: «реклама открывается с 16
  // (юниорские суммы, реже) … согласен».
  const ageYears = kidAgeAt(world, world.week)
  // ⚠ THE WHOLE POST'S EARLY-OUTS, NOT A SECOND VERDICT (B-03, 26.09). `adCategoryOpen` holds these
  // same two facts and holds them PER CATEGORY – it is the decision, and it is asked below for every
  // category. These two lines only stop the loop before it starts, and they are safe in the one
  // direction that matters: an early-out that was wrong could admit nothing the gate does not admit.
  // `band` also has to be a number for the terms the letter is written from, which is why it is read
  // here at all.
  if (ageYears < s.fromAgeYears) return
  // ⭐⭐ AND THE TWO YEARS IT OPENED ARE THEIR OWN SHELF – two categories, half the cheque, half the
  // arrivals, one year. From her eighteenth birthday this is false and every line below is the
  // shipped code, byte for byte.
  const junior = adJuniorAt(ageYears)
  const standing = sponsorStandingOf(world)
  const band = adBandFor(standing)
  if (band === null) return
  const deadline = world.week + s.decideWeeks - 1
  const topBand = band === s.bands.length - 1
  for (const category of AD_CATEGORIES) {
    // ONE DEAL PER CATEGORY (P6/§7): a letter still open for the category, or a signed term still
    // running in it, turns the category's next house away before any dice are read. A bigger
    // cheque interrupting a running term would make the letter's own exclusivity clause («in no
    // other <trade> campaign while that runs») untrue – the same argument the one-post rule always
    // made, now made per slot.
    if (adSpokenFor(world.offers, world.week, category)) continue
    // ⭐⭐⭐ B-03 (26.09) – AND HERE IS THE GATE, IN ONE LINE AND IN ONE PLACE. The junior shelf, the
    // band's priced cell, the two crowns' tenure and the double programme's kit deal all live in
    // `adCategoryOpen` above, which the Money shelf calls for the very same verdict
    // (`adPortfolioView`). What used to be a check per branch here, restated per row there, is now
    // one primitive with two callers – the parity spec's form A.
    if (!adCategoryOpen(world, category).open) continue
    // ⚠ «РЕЖЕ» IS THE ARRIVAL BAR AND NOTHING ELSE – the SAME sub-stream at a lower threshold, so the
    // draw count, the stream and its position are untouched at every age. A career that crosses
    // eighteen mid-week does not re-roll anything; it simply starts clearing the adult bar.
    const baseChance = junior ? (s.offerChance * s.junior.chanceBps) / 10_000 : s.offerChance
    // ⭐ ROUND 53 №2 (spec §3.4) – THE SPONSORS TRADE OF A FAMOUS NAME: the letters come at three weeks in four of the
    // cadence (the arrival bar × 1/0.75) while he is in the chair. The SAME sub-stream at a higher threshold – the
    // draw count, key and position are untouched (the junior bar's own argument above). The two crowns are not a
    // cadence («once per career») and keep their bar.
    const famous = category !== 'capstone' && category !== 'lifetime' && pedigreeTradeInChair(world, 'sponsors')
    const chance = famous ? Math.min(1, baseChance / COACH_PEDIGREE.sponsorCadenceFactor) : baseChance
    let terms: AdOfferTerms | null = null
    if (category === 'capstone') {
      // ⭐⭐ THE CAPSTONE'S TENURE GATE IS `adCategoryOpen`'S (B-03) – four seasons ENDED inside the
      // top 10, his ruling, read through `capstoneSeasonsOf` in the one place both surfaces read it.
      // What is left here is the AUTHOR: the kit house that already dresses her – his own sentence is
      // a kit brand paying for a face – falling back to the icon rung's brand between kit deals so
      // the tenure gate he ruled is the only gate there is.
      const kit = activeKitDeal(world.offers, world.week)
      const author = kit ? (kit.terms as KitOfferTerms).brand : ECONOMY.sponsorship.icon.brand
      if (!adWritesAt(world.seed, world.week, chance, category)) continue
      terms = adCapstoneTerms(author)
    } else if (category === 'lifetime') {
      // ⭐⭐⭐ ROUND 39 #3 – THE LIFETIME LETTER («А некоторые и пожизненно»), once per career. Its
      // two-part gate is `adCategoryOpen`'s since B-03 – the capstone's own tenure read plus the one
      // thing the capstone never asks, a Slam title on the ledger; a legend without a Slam is not
      // one, in this sport – and the shelf's crowning row now reads that same verdict.
      //
      // ⚠ «ONCE PER CAREER» IS NOT A COUNTER, it is `adSpokenFor` above doing what it always does:
      // a signed lifetime deal never lapses, so its slot never re-opens and no second letter can
      // ever be raised. A refused or expired letter shuts nothing – the house may notice her again
      // («мы ни за что не наказываем» priced against a mis-tap on the biggest paper in the game).
      //
      // ⚠ RNG: the arrival roll on `seed:ad:lifetime:<week>` is the category's own purpose scope,
      // the same shape every category rolls; NO letter rng and NO term draw – the term is «for
      // ever» and the author is the rule, so this letter, like the capstone, draws exactly once.
      const kit = activeKitDeal(world.offers, world.week)
      const author = kit ? (kit.terms as KitOfferTerms).brand : ECONOMY.sponsorship.icon.brand
      if (!adWritesAt(world.seed, world.week, chance, category)) continue
      terms = adLifetimeTerms(author)
    } else {
      // The priced cell at her band – watches/cars/drinks/clothing from the first professional cash,
      // the airline from the top 100, fragrance at the top 10 (§7) – is `adCategoryOpen`'s `'band'`
      // arm since B-03, and the shelf's own `opensAtRank` hint reads the same verdict.
      //
      // ⭐ THE DOUBLE PROGRAMME («двойной программой»): the clothing category's author is the live
      // kit deal's own brand – the poster campaign on top of the racket bag, two deals, one brand,
      // separate letters, separate money. No kit deal, nobody to write it.
      //
      // ⚠ THE GATE ABOVE HAS ALREADY REFUSED A KITLESS WEEK (`adCategoryOpen`'s `'kit'` arm, which is
      // the DECISION and the one the shelf reads too). What this read is for is the AUTHOR, and it
      // must stay a read of the LIVE deal: `clothing`'s house list is empty on purpose, so there is
      // no catalogue to fall back on and a `pickAdHouse` here would have nothing to pick from.
      let author: string | undefined
      if (category === 'clothing') {
        const kit = activeKitDeal(world.offers, world.week)
        if (!kit) continue
        author = (kit.terms as KitOfferTerms).brand
      }
      if (!adWritesAt(world.seed, world.week, chance, category)) continue
      // The letter's own dice, split from the arrival roll by scope: the author (P6's churn – at
      // the top band the previous signed house steps back, `pickAdHouse`) and the term (1–3
      // years, the research's non-endemic law).
      const rng = adLetterRng(world.seed, world.week, category)
      if (author === undefined) {
        author = pickAdHouse(
          ECONOMY.advertising.categories[category].houses,
          lastSignedAdBrand(world.offers, category),
          topBand,
          rng(),
        )
      }
      // ⭐⭐ ROUND 39 #3 – ONE DRAW, A BAND-DEPENDENT MAPPING (owner 08.09: «давай так попробуем,
      // как ты предложил»). The rising career signs a year, the top 10 signs two to five – the
      // band's own `termYearsMin`/`termYearsMax` – and the DRAW COUNT IS UNCHANGED at every band:
      // a 1-year band still spends its uniform (mapping it onto {1}), so the letter rng's draw
      // order is byte-identical to the flat-1–3 code and no recorded stream shifts by one.
      const ladder = s.bands[band]
      const years = ladder.termYearsMin + Math.floor(rng() * (ladder.termYearsMax - ladder.termYearsMin + 1))
      terms = adTermsForCategory(category, band, years, author)
      // ⭐⭐⭐ ROUND 41 #15 – AND THE JUNIOR PAPER IS THE ADULT PAPER, RE-SIZED. Half the cheque, one
      // year, everything else the band's own.
      //
      // ⚠⚠ IT RUNS **AFTER** THE TERM DRAW AND NOT INSTEAD OF IT, and that is round 39 #3's own
      // lesson applied one item later: the uniform is spent at every band precisely so the letter
      // rng's draw ORDER never depends on a branch. Forcing one year by skipping the draw would
      // shift every subsequent value on this stream, and a seventeen-year-old's stream is the same
      // one her eighteen-year-old self reads.
      if (junior && terms) terms = adJuniorTerms(terms)
    }
    if (!terms) continue
    // ⭐ ROUND 53 №2 – ...AND THE CHEQUE ×1.2, on the same categories, after the junior re-size (the shelf quotes it
    // through `famousAdFeeCents` below, so the letter and the row cannot disagree).
    if (famous) terms = { ...terms, cashCents: famousAdFeeCents(terms.cashCents) }
    // Terms are frozen at arrival from the catalogue – the snapshot rule – and the deadline gives
    // him `ECONOMY.advertising.decideWeeks` counted INCLUSIVELY from today, so the arrival week is
    // one of them and the letter is still answerable on the last (round 28 #2's five, on its own
    // clock). `shootCount` is on the paper from the first read (step 2, §4a): the letter states
    // its own price in time, and a catalogue retune between arrival and signature cannot change
    // what this letter promised. The WEEKS themselves are the signature's to name – `acceptOffer`.
    // ⭐ ROUND 54 STEP 7 – A HOUSE THAT WAS REFUSED WRITES AGAIN AND SAYS SO. A pure read of the paper trail and her
    // results, after every figure is fixed: it adds a marker and nothing else, so the cheque, term and shoot weeks are
    // those of any letter this week, and no draw is taken here (the arrival dice above are untouched).
    const returnAfter = returnAfterFor(world, terms.brand)
    if (returnAfter) terms = { ...terms, returnAfter }
    raiseAdOffer(world.offers, world.week, terms, deadline)
  }
}

// =================================================================================================
// THE SHELF – the letter's own gate, read from the other side (B-03, 26.09)
// =================================================================================================
//
// ⚠⚠ MOVED HERE OUT OF `toSnapshot`'s `adPortfolio` IIFE (world/snapshot.ts:1754-1849 at the
// 26.09 baseline), where it had grown a SECOND SPELLING of the letter's gate and drifted from it –
// B-03, and the review's own reason for the move: «the gate's second spelling was not a function,
// so no `git grep` for the gate's name could find it». It is a projection and nothing else: zero
// draws, zero writes, and every number it prints comes off the same functions `reviewAdOffer` is
// written from. The snapshot calls it in the same position in the same key, so the wire is unchanged.

/** ⭐⭐ ROUND 29 PART FOUR P6/§8 – THE PORTFOLIO SHELF, one row per category in shelf order,
 *  filled/open/closed, every number the engine's own. Empty before eighteen: no shelf for a junior
 *  (`reviewAdOffer`'s own age gate, read through the same constant).
 *
 *  ⚠ «BEFORE EIGHTEEN» IS «BEFORE SIXTEEN» SINCE ROUND 41 #15 (12.09) and the sentence above predates
 *  the junior shelf – corrected here, 26.09, rather than left to read as a constant: the age is
 *  `ECONOMY.advertising.fromAgeYears`, read by this function and by `adCategoryOpen`, never typed. */
export function adPortfolioView(world: WorldState): AdPortfolioRow[] {
  const adAge = kidAgeAt(world, world.week)
  if (adAge < ECONOMY.advertising.fromAgeYears) return []
  // ⭐⭐⭐ ROUND 41 #15 – THE SHELF KNOWS ABOUT THE JUNIOR BAND, AND IT HAS TO. The owner opened
  // the letters at sixteen with «юниорские суммы, реже», so between sixteen and eighteen the
  // engine writes two categories at half the cheque – and a shelf that went on quoting the adult
  // figure would be promising $80,000 over a letter that brings $40,000. Two sides asking
  // different functions about one question is this repo's most-caught defect; both sides ask
  // `adJuniorOpen` and `adJuniorFeeCents`.
  //
  // ⚠⚠ AND THAT IS PRECISELY WHAT B-03 FOUND HAD HAPPENED ANYWAY, one category along: the row's
  // `state` was its own reading of the gate, and it did not ask about kit. Every verdict below is
  // now `adCategoryOpen`'s; what is left here is the row's NUMBERS.
  const junior = adJuniorAt(adAge)
  const band = adBandFor(sponsorStandingOf(world))
  const rows: AdPortfolioRow[] = []
  for (const category of AD_CATEGORIES) {
    const deal = activeAdDealIn(world.offers, category, world.week)
    if (deal) {
      const t = deal.terms as AdOfferTerms
      // ⭐ ROUND 39 #3 – a filled LIFETIME row carries the flag instead of a years-and-runs-to
      // pair the paper does not have; the screen branches on it and says «for life».
      rows.push({
        category,
        label:
          category === 'capstone' ? 'The capstone' : category === 'lifetime' ? 'The lifetime deal' : ECONOMY.advertising.categories[category].label,
        state: 'filled',
        brand: t.brand,
        cashCents: t.cashCents,
        ...(t.lifetime === true
          ? { lifetime: true as const }
          : { termYears: Math.max(1, t.termYears ?? 1), untilWeek: deal.untilWeek ?? deal.week }),
      })
      continue
    }
    // THE VERDICT, ASKED ONCE – the letter's own gate (`adCategoryOpen`, above `reviewAdOffer`).
    // Every `state` below is this answer; the row decides only how to SAY it.
    const gate = adCategoryOpen(world, category)
    // ⭐ ROUND 39 #3 – the crown above the crown: once the shelf exists for her, the lifetime
    // row shows its two-part gate the way the capstone row shows its tenure – held and needed,
    // counted plainly, so the ladder's true end is visible from the first professional rung.
    if (category === 'lifetime') {
      if (band === null) continue
      const l = ECONOMY.advertising.lifetime
      const seasonsHeld = capstoneSeasonsOf(world)
      const slamsHeld = world.trophiesByTier?.slam?.titles?.length ?? 0
      rows.push(
        gate.open
          ? { category, label: 'The lifetime deal', state: 'open', lifetime: true, openCashCents: l.cashCents }
          : {
              category,
              label: 'The lifetime deal',
              state: 'closed',
              lifetime: true,
              seasonsInTop10: { held: seasonsHeld, needed: l.seasonsInTop10 },
              slamTitles: { held: slamsHeld, needed: l.slamTitles },
            },
      )
      continue
    }
    if (category === 'capstone') {
      const held = capstoneSeasonsOf(world)
      const needed = ECONOMY.advertising.capstone.seasonsInTop10
      // The crowning row shows only once the shelf itself exists for her – any band open – so
      // the ladder's end is visible from the first professional rung, tenure counted plainly.
      if (band === null) continue
      rows.push(
        gate.open
          ? { category, label: 'The capstone', state: 'open', openCashCents: ECONOMY.advertising.capstone.cashCents }
          : { category, label: 'The capstone', state: 'closed', seasonsInTop10: { held, needed } },
      )
      continue
    }
    const def = ECONOMY.advertising.categories[category]
    if (!gate.open) {
      // ⚠⚠ ROUND 41 #15 – A CATEGORY THE JUNIOR BAND DOES NOT WRITE IS CLOSED WITH NO RANK HINT,
      // AND THAT IS THE HONEST ROW RATHER THAN A CONVENIENT ONE. `opensAtRank` answers «how far up
      // the ladder does this open», which is TRUE and NOT THE REASON here: a sixteen-year-old
      // inside WTA #180 meets the watch band's rank and is still refused, on her age. So the row
      // falls through to the shelf's own existing «Not open yet» – the string the template has
      // carried since round 29 for exactly a closed row with nothing more to say, so this item
      // adds no player-facing copy and needs no template edit.
      //
      // ⭐⭐⭐ B-03 / RULING 5a (26.09) – AND THE KITLESS CLOTHING ROW IS THE SAME SHAPE, for the same
      // reason and in the same words: «двойной программой» means the poster is written by the house
      // that already dresses her, so a week nobody dresses her is not a week a rank would explain.
      // The owner's ruling: `closed`, with the EXISTING «Not open yet». No new sentence.
      //
      // the weakest band whose cell is priced = the standing the category opens at
      const openIdx = def.feeCentsByBand.findIndex((c) => c !== null)
      rows.push(
        gate.reason === 'band'
          ? {
              category,
              label: def.label,
              state: 'closed',
              opensAtRank: openIdx >= 0 ? ECONOMY.advertising.bands[openIdx].maxWtaRank : undefined,
            }
          : { category, label: def.label, state: 'closed' },
      )
      continue
    }
    // ⚠ AND THE OPEN ROW QUOTES THE JUNIOR CHEQUE, off the same function the letter is written
    // with, so the promise on the shelf is the money in the envelope.
    //
    // ⚠ THE `null` LIMB IS THE GATE'S OWN `'band'` ARM AND CANNOT BE REACHED FROM IT: the cell is
    // priced at her band on every week `adCategoryOpen` opens the category. It is kept as the SAFE
    // direction rather than a `?? 0` – a shelf that cannot price a slot says nothing about it, and
    // never promises a cheque no letter would carry.
    const fee = band === null ? null : adFeeFor(category, band)
    rows.push(
      fee === null
        ? { category, label: def.label, state: 'closed' }
        : {
            category,
            label: def.label,
            state: 'open',
            openCashCents: pedigreeTradeInChair(world, 'sponsors') ? famousAdFeeCents(junior ? adJuniorFeeCents(fee) : fee) : junior ? adJuniorFeeCents(fee) : fee,
          },
    )
  }
  return rows
}

/** THE PARENT SIGNS. Returns the signed offer, or throws with the engine's own reason – past the
 *  deadline, already answered, or no such letter. Irreversible: there is no unsign, on purpose.
 *
 *  Writes NOTHING in the feed, on the budget stated above `reviewLocalSponsor`: he did this himself,
 *  behind a confirm that restated the deal, and the letter carries "Signed" in the inbox for the rest
 *  of the career - which is longer than any feed row survives. */
export function acceptOffer(world: WorldState, offerId: string): Offer {
  // ⚠ W2-ENDINGS: the career must still have a next week. The engine re-validates every command
  // because the worker is not the gate - a tab left open behind the epilogue must not be able to
  // spend money for a girl who has retired.
  // ⭐⭐⭐ THE SECONDARY MARKET, S3 – A BUYER'S LETTER IS ANSWERED ON THE SHOP'S GUARD, NOT THE TOUR'S: the paper is about the family's OWN
  // property, so it stays answerable inside the college freeze exactly as `listAsset` / `sellAsset` stay usable there (the S2 ruling on
  // `guardNotEndedForGood`: «the letters it will attract land in the parent's inbox and are answered there»). Every other letter keeps
  // `guardNotEnded` and its freeze sentence.
  const sale = world.offers.find((o) => o.id === offerId && o.kind === 'sale')
  if (sale) guardNotEndedForGood(world)
  else guardNotEnded(world)
  // ⚠ RE-VALIDATED AGAINST THE WORLD BEFORE THE PAPER MOVES (CLAUDE.md invariant 1 – the worker is not the gate): a live letter whose lot
  // is no longer owned, no longer listed or no longer delivered is refused with the sentence a gone letter already gets, and NOTHING is
  // written – the worker commits a command only if it returns, so a refusal that half-wrote would be rolled back anyway.
  if (sale && isOfferLive(sale, world.week) && !saleLotSettles(world, (sale.terms as SaleOfferTerms).itemId)) {
    throw offerRefusal(offerAnswerErrorFor(world, offerId))
  }
  // ⭐⭐⭐ ROUND 45 #3 – A STAFF RAISE REQUEST IS RE-VALIDATED AGAINST THE WORLD TOO (invariant 1): a live
  // request whose seat has left the payroll since the letter was written is refused with the sentence
  // a gone letter already gets, and NOTHING is written. Declining needs no such check – a refusal is
  // always allowed to say no.
  const askLetter = world.offers.find((o) => o.id === offerId && o.kind === 'staff')
  if (askLetter && isOfferLive(askLetter, world.week)) {
    const seat = (askLetter.terms as { seat?: string }).seat
    const stands =
      seat === 'masseur'
        ? (world.masseurHired ?? false)
        : seat === 'psychologist'
          ? (world.psychologistHired ?? false)
          : seat === 'sparring'
            ? (world.sparringHired ?? false)
            : seat === 'coach'
              ? // ⭐ ROUND 45 #3b – THE COACH'S PAPER STANDS ONLY WHILE ITS ARRIVAL WEEK IS AN ANNIVERSARY OF THE
                // CONTRACT THAT STANDS NOW: a coach released (and perhaps replaced) inside the window leaves a
                // paper that cannot raise anybody's fee. `coachRaiseStands`, world/coachDeal.ts.
                coachRaiseStands(world, askLetter)
              : false
    if (!stands) throw offerRefusal(offerAnswerErrorFor(world, offerId))
  }
  const signed = signOfferIn(world.offers, offerId, world.week)
  if (!signed) throw offerRefusal(offerAnswerErrorFor(world, offerId))
  // ⭐ THE MONEY MOVES HERE, AT THE PRICE PRINTED ON THE PAPER – `t.priceCents`, never a number asked of the market now (offers-and-the-
  // inbox law). ONE body, two doors: the wallet, the ledger sentence and the row removal are `settleAssetSale`'s, the very body
  // `sellAsset` ends in, and it also lapses the lot's other open letters (the thing is sold). Zero draws.
  if (signed.kind === 'sale') {
    const t = signed.terms as SaleOfferTerms
    settleAssetSale(world, t.itemId, t.priceCents)
    return signed
  }
  // ⭐ THE ADVERTISING FEE IS PAID HERE, THE WEEK THE PAPER IS SIGNED (plan §6 step 1: «cash only…
  // done when it arrives, it can be signed, and the ledger shows it»). Signature-time and not
  // settled weekly, because that is what the letter promises – one fee, once – and the till and the
  // paper may not tell two stories.
  //
  // ⭐⭐ AND SINCE ROUND-28 #15 IT IS SPLIT ON THE WAY IN. This comment used to end «INTO THE FAMILY
  // WALLET: step 5 is where the plan routes an endorsement to her own account (`kidFundsCents`), and
  // until that ships this money lands beside every other sponsor dollar the family banks» – true
  // when it was written, false now, and left standing it would have sent the next reader looking for
  // a rail that is already live. ⚠ WHAT THE OWNER RULED IS NOT STEP 5. Step 5 gives her the WHOLE
  // fee («the deal pays HER, not the family»); he asked for the prize ramp instead – «ребёнку тоже
  // нужно % перечислять, как и с призовых» – which is a SHARE, at her age's rate, with the family
  // keeping the rest. So step 5 is still open and still means what it meant; this is smaller and it
  // is his. See `bankSponsorCheque` for which cheques it reaches and why.
  //
  // ⚠ THE LEDGER ROW IS THE RECEIPT, under 'sponsor' – the category brand money has always used –
  // so the Money breakdown files the fee with the other backing rather than under the family's own
  // income. One row per signing (at most one a year, `termWeeks` deep), which is inside the feed
  // budget the retainer's four-a-season already spends. Zero draws: arithmetic on a decided deal.
  if (signed.kind === 'ad') {
    const t = signed.terms as AdOfferTerms
    // ⭐ STEP 2 (§4a) – THE SIGNATURE NAMES THE SHOOT WEEKS, before the money moves, so the paper is
    // complete the moment it is a record: `shootCount` weeks PER SEASON of the term (the field is
    // the catalogue's `shootWeeksPerYear` under a shorter name – the 23.09 cancel-share defect grew
    // exactly in that gap), in-season and spaced by construction, anchored on the signing week
    // (`chooseShootWeeks` – the choice's own comment carries the whole design). On the ad sub-stream at the moment of the player's action, exactly as the arrival
    // roll is; ZERO draws on MAIN, so signing can never move the world's dice (input-independence).
    // The lead is read from the catalogue at signature rather than frozen at arrival because it is
    // mechanics of the choosing, not a promise on the paper – the letter never states it.
    t.shootWeeks = chooseShootWeeks(
      world.seed,
      world.week,
      t.termWeeks,
      t.shootCount,
      ECONOMY.advertising.shootLeadWeeks,
    )
    bankSponsorCheque(world, t.cashCents, {
      category: 'sponsor',
      text: `${t.brand} endorsement – the campaign fee, on signing`,
      c: cp`${t.brand} endorsement – the campaign fee, on signing`,
    })
  }
  // ⭐⭐⭐ ROUND 45 #3b – THE COACH'S SIGNATURE MOVES HIS ONE STORED FEE. The three derived seats' fee is read
  // off their signed papers, so the paper IS the write; his is a stored deal (`WorldState.coachDeal`), so the
  // signed paper re-strikes it here, in the same command that signed it (`settleCoachRaise`, which has
  // already been told by `coachRaiseStands` above that the paper stands). Zero draws, no cash moves.
  if (signed.kind === 'staff' && (signed.terms as { seat?: string }).seat === 'coach') settleCoachRaise(world, signed)
  return signed
}

/** THE PARENT REFUSES. Terminal in the same way signing is: a "no" he could take back would make the
 *  deadline a formality on the other side of the decision. Same feed budget, same reason. */
export function declineOffer(world: WorldState, offerId: string): Offer {
  // ⚠ W2-ENDINGS: the career must still have a next week. The engine re-validates every command
  // because the worker is not the gate - a tab left open behind the epilogue must not be able to
  // spend money for a girl who has retired.
  // ⭐ S3 – the same guard split as `acceptOffer`: a buyer's letter is the family's own business and answers inside the freeze.
  // Refusing one writes nothing beyond the paper's own state – the listing simply continues.
  if (world.offers.some((o) => o.id === offerId && o.kind === 'sale')) guardNotEndedForGood(world)
  else guardNotEnded(world)
  const refused = refuseOfferIn(world.offers, offerId, world.week)
  if (!refused) throw offerRefusal(offerAnswerErrorFor(world, offerId))
  return refused
}

export function offerAnswerErrorFor(world: WorldState, offerId: string): string {
  const offer = world.offers.find((o) => o.id === offerId)
  if (!offer) return 'That letter is not in the inbox.'
  if (offer.state === 'signed') return 'That deal is already signed.'
  return 'That offer has already gone.'
}

/** WHAT THE TRIP COSTS THE FAMILY – the scholarship applied to the calendar's full fare.
 *
 *  THE ONE definition, and it has to be: the charge (chargeTravel), the refund (skipEvent) and the
 *  price the planner quotes (the snapshot's UpcomingEvent) all read this. If any of them computed
 *  its own number the discount would be arbitrageable – enter at the covered price, withdraw at the
 *  full refund, bank the difference, repeat for every J30 on the calendar.
 *
 *  ⚠ AND SINCE THE BRAND LADDER IT CARRIES A SECOND HAND (01.08). The top rung of the sponsorship
 *  ladder pays a share of the fare - `junior-economics.md`: "travel sponsorship only after
 *  national/international wins" - and it arrives HERE, in the one definition, for exactly the reason
 *  the paragraph above gives. A sponsor discount computed at the till and not at the refund would be
 *  free money in four keystrokes.
 *
 *  The two covers COMPOSE rather than add: the brand takes its share of what the family still owes
 *  after the academy has taken its own, so a girl carrying both is never handed more than the fare.
 *  A scholarship at 80% plus a brand at 25% is 85% of a trip covered, not 105%.
 *
 *  ⚠⚠ ROUND 29 #5 PUT A THIRD HAND ON IT AND IT IS NOT A COVER – IT IS THE FAMILY'S OWN AEROPLANE
 *  (the-shop §3f, the owner: «Теоретически может вполне резать косты на перелеты до соревнований,
 *  почему бы и нет»). It composes the same way and it comes LAST, off what the family still owes
 *  after everybody else's help, so a plane can never hand the family more than the fare.
 *
 *  ⚠ AND THE SPLIT BELOW IS THE WHOLE REASON THIS IS TWO FUNCTIONS. `travelCoverReachesHer` in
 *  world/coachMarket.ts asks «is any SUPPORT taking anything off her travel right now», and its own
 *  note says it is asked of this function precisely so that a support stream added tomorrow is
 *  inside the answer automatically. A plane is not support – it is the family paying for itself –
 *  so it must NOT make that sentence true, and the honest way to keep both is to name the support
 *  half (`supportedTravelCents`) and leave that question pointed at it. */
export function travelCostFor(world: WorldState, event: SeasonEvent): number {
  return afterOwnPlaneCents(world, supportedTravelCents(world, event))
}

/** THE SUPPORT HALF ALONE – the academy's scholarship and the brand's share, composed, and NOTHING
 *  the family bought for itself. This is the body `travelCostFor` has always had; only the plane
 *  sits outside it (round 29 #5). Every future SUPPORT stream belongs in here.
 *
 *  ⚠ THE PARAMETER IS `Pick<SeasonEvent, 'travelCostCents'>` AND THAT IS THE NOTE MADE INTO A TYPE
 *  (B-P3-11, 26.09). `travelCoverReachesHer` (world/coachMarket.ts) asks this question with a probe
 *  object that is not a real trip, and the promise it rested on – «the callee reads the world and
 *  `event.travelCostCents`, and nothing else on the event» – was a sentence in a comment plus an
 *  `as SeasonEvent` cast that would have hidden the day this function started reading `week` or
 *  `tier`. Now the compiler holds it and the cast is gone. Every real caller passes a whole
 *  `SeasonEvent` and is unaffected. */
export function supportedTravelCents(world: WorldState, event: Pick<SeasonEvent, 'travelCostCents'>): number {
  const afterAcademy = netTravelCents(event.travelCostCents, world.academy)
  const share = kitTravelShare(world.offers, world.week)
  if (share <= 0) return afterAcademy
  return afterAcademy - Math.round(afterAcademy * share)
}

/** ⭐⭐ ROUND 29 #5, the-shop §3f – WHAT THE FAMILY'S OWN PLANE TAKES OFF A SEAT.
 *
 *  ⚠ ONE SHARE, ONE FUNCTION, EVERY SEAT. Hers goes through `travelCostFor` above and the staff's
 *  through `staffSeatFareCents` below, and both arrive here, because it is ONE aircraft carrying all
 *  of them and a second arithmetic for the second seat is how two figures start disagreeing.
 *
 *  ⚠⚠ IT DOES NOT TOUCH THE 15.08 RULING that the support may not pay for the entourage – «этот
 *  механизм не должен поддерживать их чрезмерные траты». That ruling is about somebody ELSE's money
 *  reaching the coach's ticket; this is the family flying its own people in its own plane, having
 *  paid $18,000,000 for it and paying $27,692 a week to keep it. `tests/support-never-pays-the-coach.test.ts`
 *  measures the scholarship and the brand, and neither of them moved.
 *
 *  ⚠ DELIVERED ONLY (`ownsDeliveredOfFamily`) – a contract flies nobody anywhere. Zero draws. */
function afterOwnPlaneCents(world: WorldState, fareCents: number): number {
  if (fareCents <= 0) return fareCents
  if (!ownsDeliveredOfFamily(world, 'plane')) return fareCents
  return fareCents - Math.round(fareCents * ECONOMY.shop.planeTravelShare)
}

/** What the ACADEMY alone took off this fare - its own tally must never be credited with the brand's
 *  share, or a season of sponsored travel would inflate the scholarship's reported value. */
export function academyCoverOf(world: WorldState, event: SeasonEvent): number {
  return event.travelCostCents - netTravelCents(event.travelCostCents, world.academy)
}

/** ⭐ ROUND-21 #2 - WHAT THE SECOND SEAT COSTS, and it is her own fare over again.
 *
 *  ⚠ THE MULTIPLIER IS THE OWNER'S AND IT IS THE ONLY PRICED FARE THAT SURVIVES ANYWHERE. The 30.07
 *  build DID price a per-trip fare and every line of it was reverted while still uncommitted (commit
 *  `77e08aa`: "ALL THE ENGINE WORK IS REVERTED... the `coachTravelsFrom` threshold, the per-trip
 *  fare... are gone"), so that number is not recoverable from git or from any doc - I looked. What IS
 *  on the record is his own pricing of the same thing on 12.08, in `docs/specs/the-wall-2026-08.md`
 *  §L1: «a per-tournament top-up when the coach travels with her, AT DOUBLE THE TRAVEL COST».
 *
 *  So: one more flight, one more room, and a trip he comes on costs exactly twice what it costs
 *  without him. That reading is the one the screen can say in four words - "twice the fare" - and it
 *  is the conservative one; the other reading of the same sentence (a top-up that is ITSELF double,
 *  i.e. a trip at 3x) is not what "double the travel cost" describes.
 *
 *  ⚠⚠ AND HIS SEAT IS **GROSS** – THE SUPPORT DOES NOT PAY FOR HIM. This shipped through
 *  `travelCostFor`, which subtracts the academy scholarship and the brand's travel share, so for one
 *  wave the mechanism built to keep a struggling family in the game was **buying the coach a plane
 *  ticket**. The owner caught it as a principle rather than as a bug (15.08): «Мы делали механизм
 *  точечной поддержки нуждающихся, этот механизм не должен поддерживать их чрезмерные траты, только
 *  помочь дожить до призов. Вот что надо проконтролировать.»
 *
 *  So HER fare keeps every cover it has ever had and HIS is `event.travelCostCents`, the full price.
 *  That is also how a scholarship works in the world: it covers the player, not her entourage.
 *
 *  ⚠⚠ AMENDED 17.08, AND THE AMENDMENT IS ONE RULE RATHER THAN A SECOND MECHANISM
 *  (`docs/specs/the-second-seat-2026-08.md`):
 *
 *      **A SPONSOR'S TRAVEL SHARE COMES OFF BOTH SEATS. A SCHOLARSHIP COMES OFF HERS ALONE.**
 *
 *  The 15.08 ruling above is untouched, and the split is the whole reason it can be: a SCHOLARSHIP is
 *  gated on NEED and may not buy the entourage a plane ticket, while a CONTRACT is gated on STANDING,
 *  is the brand's own money, and a brand already flying her is one that can be asked about the second
 *  seat. `tests/support-never-pays-the-coach.test.ts` §1 still holds the first half strictly and §4
 *  is the two-way guard on the second.
 *
 *  ⚠ IT WAS BUILT ONCE AS A SEPARATE FLAT TERM AND THE OWNER REJECTED THAT, correctly: «может быть
 *  нам не надо лишней логики делать… тогда у нас не будет этого слоя противоречивой логики нигде».
 *  Measured before the rework, the separate term produced **byte-identical fares** to this rule for
 *  every family without a scholarship - the `global` rung's own share is 25% and the flat term was
 *  25%, so it was a second concept arriving at the same number. What it cost was a constant, a
 *  mapping function, a persisted `KitOfferTerms` field and its migration question. All four are gone.
 *
 *  ⚠ SO HIS COVER IS `kitTravelShare` - THE SAME NUMBER HER OWN FARE READS, and it steps with the rung
 *  (25 / 25 / 50 / 75) for the same reason hers does. There is nothing here to keep in step with
 *  anything: one share, read once, applied to two seats.
 *
 *  ⚠ THE ONE SCOPE ON IT IS THE OWNER'S OWN, and it is the gate three lines down rather than a second
 *  rule: «только для профессиональной лиги». His seat takes the cover at the rungs that pay prize
 *  money; at the junior rungs a player bought with `coachOnJuniorEvents` the family pays in full,
 *  which is right - nothing comes back from them and no brand sponsors a trip to one. HER fare keeps
 *  the cover everywhere, as it always has. §2 is the guard.
 *
 *  ⚠ AND WHAT IT IS A MODEL OF, STATED HONESTLY BECAUSE THE RESEARCH IS BLUNTER THAN THE MECHANIC.
 *  `docs/research/sponsor-travel-terms.md`: no published endorsement contract pays competition
 *  travel, and the one primary document that mentions the coach's - the ITF's own W50/W75/W100
 *  hospitality guidelines - names him a cost the PLAYER carries, in a room she is billed for. So this
 *  is an abstraction of a CASH FLOW (a retainer she spends on the road), not a model of a contract
 *  clause. The instrument that really does pay whole fares is a federation grant, and it is specced
 *  separately in `docs/specs/federation-grant.md`.
 *
 *  ⚠ IT CHANGES WHAT "DOUBLE" MEANS FOR A COVERED FAMILY, AND DELIBERATELY. Uncovered, the trip
 *  still costs exactly twice - the sentence on screen is unchanged for everybody paying full price.
 *  Covered, it costs her discounted seat plus his whole one, so the discount stops scaling with the
 *  luxury: the better her scholarship, the LARGER the share of the trip he represents, which is the
 *  right direction. Screen T says his seat is not covered instead of quoting a bare multiple, and
 *  prints both figures for a family that holds a cover - see `coachBilling` and CoachMarketScreen.
 *
 *  ⭐ v49 – AND WHICH RUNGS HE GOES TO IS TWO DECISIONS NOW, not one. `coachOnEventWeeks` buys the
 *  rungs that pay; `coachOnJuniorEvents` buys the ones that do not. See the gate below for the
 *  owner's ruling and for what the bench measured about the second one.
 *
 *  ⚠ AND IT IS NOT REFUNDABLE, BECAUSE IT IS NEVER COMMITTED IN ADVANCE. `chargeTravel`'s note warns
 *  that a discount computed at the till and not at the refund is free money in four keystrokes. That
 *  hazard cannot reach here: this is charged on the PLAY week, inside the arm where she actually
 *  boarded (world.ts, `else if (enteredThisWeek)`), so the two arms that do not travel - the injury
 *  walkover and the medical withdrawal - never pay it and have nothing to hand back.
 *
 *  Zero draws on any stream: two reads and a multiply. */
export function coachTravelFareFor(world: WorldState, event: SeasonEvent): number {
  // ⚠ SELF-COACHED FAMILIES SEND NOBODY. `coachId === null` is the parent on the court, and the
  // parent is already in the car - charging a second seat for somebody who was going anyway is the
  // "tax, not a decision" the 30.07 boolean was killed for.
  if (world.coachId === null) return 0
  if (!world.coachOnEventWeeks) return 0
  // ⚠⚠ HE COMES TO THE EVENTS THAT PAY - UNLESS THE PLAYER HAS DECIDED OTHERWISE (v49). This gate
  // shipped ABSOLUTE and it is now CONDITIONAL, on the owner's ruling of 15.08: «делаем тогда», and
  // his model of whose decision it is - «По мне игрок сам решает: есть деньги - едет тренер, нет - не
  // едет, или едет, но быстрее банкротится.»
  //
  // ⚠ WHAT THE PLAYER IS CHOOSING, MEASURED. `docs/specs/coach-travel-2026-08.md`, 30 seeds: at this
  // very price an UNGATED fare bankrupted **8 of 30** wealthy·elite careers and **15 of 30**
  // middle·middle ones, and EVERY bankruptcy was in the junior years (ages 15-19). "Ever ranked" fell
  // 96.7% -> 46.7% and the median middle career's whole prize money went to $0. The 30.07 record
  // priced this mechanic at +$21,000; on a career that actually plays it is +$995,979, because
  // nothing stopped it buying a second seat on a `local` at fourteen. That is why screen T warns
  // before the first junior fare is charged - and why it WARNS rather than refuses: «едет, но быстрее
  // банкротится» is an outcome the owner has ruled is the player's own, and this engine does not
  // protect a player from a price he was quoted.
  //
  // ⚠ THE DEFAULT SIDE OF THE GATE IS STILL THE OWNER'S OWN ARGUMENT. Cancelling the mechanic on
  // 30.07 he said why - «Никто никуда не ездит… в про карьере - там другое дело» - and the commit
  // spelled it out: *"JUNIOR TENNIS HAS NO PRIZE MONEY. A fare can only be a decision if something
  // might come back, and on the junior tour nothing ever does."* So it stays the automatic answer;
  // what v49 adds is the player's right to overrule it for his own family.
  //
  // ⚠ AND THE TEST IS THE RUNG'S OWN `prizeCents`, not an age and not a second ladder: present from
  // W15 up, absent on every domestic and junior rung. A rung that starts paying starts being worth
  // the fare, by construction, with nothing to keep in step. It lives HERE and nowhere else -
  // `chargeCoachTravel` already returns on a zero fare, and the match-strength helping is handed
  // `coachTravelFareFor(world, event) > 0` rather than the stance (world.ts, snapshot.ts), so opening
  // junior travel opens the helping at those events too, in one move and for free. "Does he come",
  // "what does it cost" and "is he at this court" are ONE question with one answer. (`coachMarket.ts`
  // cannot import this file back anyway - it is imported BY it, which is why this is not a predicate
  // over there.)
  const paysPrizeMoney = TIERS[event.tier].prizeCents !== undefined
  if (!paysPrizeMoney && !(world.coachOnJuniorEvents ?? false)) return 0
  // ⭐ NOT `travelCostFor`, AND THAT IS THE 15.08 RULING IN ONE LINE. That helper composes BOTH covers
  // - the academy scholarship and the brand's share - and the scholarship is a needs-based rescue that
  // may not buy the entourage a plane ticket. So his seat is built from the calendar's own printed
  // price, and the one cover that reaches it is named here explicitly rather than inherited.
  //
  // ⭐⭐ AND THAT ONE COVER IS THE BRAND'S, AT THE RUNGS THAT PAY (17.08, round-21 #2). The owner
  // scoped it himself - «про спонсоров и оплату доли поездки тренера я говорю только для
  // профессиональной лиги и контракте с большими спонсорами» - and then, seeing the machinery a
  // separate flat term cost, replaced it with the simpler rule this now implements: «может быть нам не
  // надо лишней логики делать… тогда у нас не будет этого слоя противоречивой логики нигде».
  //
  // ⚠ `kitTravelShare` AND NOT A TERM OF ITS OWN. It is the same number her own fare reads, so there
  // are not two definitions of what a sponsor pays towards a trip and nothing can drift out of step.
  // It steps with the rung exactly as hers does; a rung that pays nothing towards travel pays nothing
  // here either, which is what keeps `local` and `national` out without naming them.
  //
  // ⚠ THE PRIZE-MONEY GATE IS THE OWNER'S «только для профессиональной лиги», and it is the same test
  // three lines up that decided whether he comes at all - not a second rule. A junior rung the player
  // bought with `coachOnJuniorEvents` is paid for by the family in full: nothing comes back from it,
  // and no brand sponsors a trip to a tournament with no prize money. HER fare keeps the cover there,
  // as it always has, which is the asymmetry §2 of the guard exists to hold.
  //
  // ⚠ ONE MULTIPLY AGAINST THE PRINTED PRICE, NEVER AGAINST AN ALREADY-REDUCED NUMBER. `travelCostFor`
  // composes two covers on her seat; his has exactly one payer besides the family.
  return staffSeatFareCents(world, event, paysPrizeMoney)
}

/** ⭐ ONE MORE SEAT, PRICED ONCE – the arithmetic shared by every travelling member of the staff
 *  (the coach's fare above, the masseur's below), extracted so the travelling team can never grow
 *  a second price model. It is the round-22 ruling in one function («просто стоимость поездки на 2
 *  умножать»): a seat is the calendar's own printed price – never `travelCostFor`, whose academy
 *  cover is a needs-based rescue that may not buy the entourage a plane ticket (15.08) – and the
 *  ONE cover that reaches it is the brand's travel share, at the rungs that pay prize money
 *  (17.08: «a sponsor's travel share comes off both seats; a scholarship comes off hers alone»).
 *  One multiply against the printed price, zero draws. */
function staffSeatFareCents(world: WorldState, event: SeasonEvent, paysPrizeMoney: boolean): number {
  // ⭐ ROUND 29 #5 – the family's own plane carries the staff too (§3f). Wrapped around the whole
  // expression rather than added to one arm of it, so his seat is halved at a junior rung the brand
  // does not touch as well as at a W event it does: the aeroplane does not care which tier it is.
  if (!paysPrizeMoney) return afterOwnPlaneCents(world, event.travelCostCents)
  const share = kitTravelShare(world.offers, world.week)
  if (share <= 0) return afterOwnPlaneCents(world, event.travelCostCents)
  return afterOwnPlaneCents(world, event.travelCostCents - Math.round(event.travelCostCents * share))
}

/** ⭐ THE HIRED SEAT'S WHOLE QUESTION, ASKED ONCE (F P3-14, 26.09) – «is he hired, has the family
 *  switched the trips on, and does this rung pay prize money»: the three gates the masseur's fare and
 *  the hitting partner's shared line for line, over a different pair of flags. They were two
 *  identical five-line bodies until this wave, which is the same drift `staffSeatFareCents` below was
 *  extracted to prevent one level down – the PRICE had one owner and the GATE had two.
 *
 *  ⚠ THE COACH'S FARE IS NOT A CALLER AND MUST NOT BECOME ONE. His gates are genuinely different –
 *  `coachId === null` is the parent on the court, and `coachOnJuniorEvents` buys the rungs that pay
 *  nothing, an override no other seat has (see `coachTravelFareFor`, where the owner's ruling and the
 *  bankruptcy measurement behind it live). Folding a fourth flag in here to cover him would put the
 *  two seats' rules back in one body under a flag, which is the shape this extraction is against.
 *
 *  Zero draws: three reads and `staffSeatFareCents`. */
function staffSeatFareFor(world: WorldState, event: SeasonEvent, hired: boolean, travels: boolean): number {
  if (!hired) return 0
  if (!travels) return 0
  const paysPrizeMoney = TIERS[event.tier].prizeCents !== undefined
  if (!paysPrizeMoney) return 0
  return staffSeatFareCents(world, event, true)
}

/** ⭐ TRAVELLING TEAM STEP 2 – WHAT THE MASSEUR'S SEAT COSTS, and it is the coach's own rule asked
 *  for one more seat (`staffSeatFareCents`), NOT a second implementation – the owner refused a
 *  parallel travel model at round 22 and the same reasoning holds for a third seat.
 *
 *  THE GATES ARE THE STANCE'S OWN: hired, and the family has switched the trips on
 *  (`masseurTravels`, the coach's `coachOnEventWeeks` pattern – default off, the switch is what
 *  adds the seat). He goes to the rungs that pay prize money and to no others: the hire is
 *  pro-career gated in the first place, and no junior override exists here because no junior
 *  career can hold the hire – the coach's junior stance answers a question this seat is never
 *  asked.
 *
 *  ⚠ WHAT THE FARE BUYS IS RECORDED WHERE IT IS CHARGED: the play arm sets
 *  `pendingTournament.masseurThere` beside this charge, and `finalizeTournament` relieves the
 *  run's strain through `masseurTourRelief` – so the bill and the effect are one decision about
 *  one week by construction. Charged on the PLAY week only (the arm where she actually boarded),
 *  so the injury walkover and the medical withdrawal never pay it. Zero draws. */
export function masseurTravelFareFor(world: WorldState, event: SeasonEvent): number {
  return staffSeatFareFor(world, event, world.masseurHired ?? false, world.masseurTravels ?? false)
}

/** ⭐ ONE CHARGE FOR ONE SEAT, WRITTEN ONCE (F-05, 26.09) – the body the coach's fare, the masseur's
 *  and the hitting partner's each carried in full, differing only in the label and the return type:
 *  category `travel` (a fare moves with the calendar, not with the week), its own line, the payer
 *  named on the line itself, and the fare returned so a caller's play arm can record the presence the
 *  money bought.
 *
 *  ⚠ THE LABEL IS THE CALLER'S AND PASSES THROUGH VERBATIM, so every row this writes is byte-identical
 *  to the row its own seat wrote before: «Coach travel to …», «Masseur travel to …», «Hitting partner
 *  travel to …». The WORDING of a row belongs to the seat (the 17.09 copy review's rewrite of the
 *  hitting partner's is recorded at `chargeSparringTravel`, where it was ruled); what belongs here is
 *  the SHAPE, which is the thing that was copied three times.
 *
 *  ⚠ AND THAT 17.09 REVIEW HAD TO BE APPLIED PER COPY – the cost this extraction pays off. The next
 *  pass over the shape of this row is one edit rather than three, and the honesty rule below has one
 *  body to keep honest rather than three.
 *
 *  ⚠ NO PRONOUN NAMES ANY OF THE THREE in player copy: R15-7 (owner, 09.08) for the coach, and the
 *  same standing order carried to the two seats after him. The labels above are the whole reason a
 *  caller passes one.
 *
 *  Zero draws. */
function chargeStaffFare(world: WorldState, event: SeasonEvent, fare: number, label: string): number {
  if (fare <= 0) return 0
  world.fundsCents -= fare
  // ⭐ ROUND-21 #2 (17.08) – WHO PAID FOR IT, ON THE LINE ITSELF, exactly as `chargeTravel` says it
  // for her seat and for the same stated reason: a cost that quietly shrinks is the dishonesty that
  // text exists to prevent. The share is re-read rather than reverse-engineered off `fare`, so a
  // rounded cent can never turn 25% into "24%" on the paper.
  const share = fare < event.travelCostCents ? kitTravelShare(world.offers, world.week) : 0
  const deal = share > 0 ? activeKitDeal(world.offers, world.week) : null
  const payer = deal ? ` (${(deal.terms as KitOfferTerms).brand} covers ${Math.round(share * 100)}%)` : ''
  addEvent(world, {
    week: world.week,
    type: 'expense',
    category: 'travel',
    text: `${label} travel to ${TIERS[event.tier].label} – one additional fare${payer}`,
    c: deal
      ? cp`${label} travel to ${TIERS[event.tier].label} – one additional fare (${(deal.terms as KitOfferTerms).brand} covers ${Math.round(share * 100)}%)`
      : cp`${label} travel to ${TIERS[event.tier].label} – one additional fare`,
    amountCents: -fare,
  })
  return fare
}

/** THE CHARGE – `chargeStaffFare`'s shape, with the masseur's own label. Returns the fare actually
 *  charged so the play arm can record the presence the money bought. Zero draws. */
export function chargeMasseurTravel(world: WorldState, event: SeasonEvent): number {
  return chargeStaffFare(world, event, masseurTravelFareFor(world, event), 'Masseur')
}

/** ⭐⭐⭐ v80, WAVE F2 – WHAT THE SPARRING PARTNER'S SEAT COSTS, and it is `masseurTravelFareFor`'s
 *  own rule asked for a THIRD seat (`staffSeatFareCents`), never a second implementation: the owner
 *  refused a parallel travel model at round 22 and the same reasoning holds one seat on.
 *
 *  THE GATES ARE THE STANCE'S OWN: hired, and the family has switched the trips on
 *  (`sparringTravels`, the owner's 15.09 override). He goes to the rungs that pay prize money and to
 *  no others – the hire is pro-career gated in the first place, so no junior override is needed.
 *
 *  ⚠⚠ AND THE SWITCH IS THE LUXURY RATHER THAN THE JOB, which is the opposite of the spec's own
 *  first draft and is a MEASUREMENT (round 42 #48): a tournament occupies one week and writes its
 *  result that week, so the not-travelling seat already reaches 89.4% of the rust and this fare buys
 *  the other 10.6% at $60,604 a season. The card says so; the default is off.
 *
 *  ⚠ WHAT THE FARE BUYS IS THE WEEK ITSELF and not a second effect: with the switch on, the seat no
 *  longer stands down on an away week (`sparringWorksThisWeek`), so it is paid AND it cuts the drift
 *  of the comeback week she would otherwise have walked onto court rusty for. Charged on the PLAY
 *  week only, beside the coach's and the masseur's, so a walkover and a medical withdrawal never pay
 *  it. Zero draws. */
export function sparringTravelFareFor(world: WorldState, event: SeasonEvent): number {
  return staffSeatFareFor(world, event, world.sparringHired ?? false, world.sparringTravels ?? false)
}

/** THE CHARGE – `chargeStaffFare`'s shape, with the hitting partner's own label. Zero draws.
 *
 *  ⭐⭐ THE ROW IS HIS, FROM THE 17.09 COPY REVIEW. «Your hitting partner travels to the …» became
 *  «Hitting partner travel to …»: a ledger row is a LABEL and not a sentence addressed to the reader,
 *  and every other row in this feed is written that way («Hitting partner – weekly salary»). ⚠ AND
 *  «one more fare» became ONE ADDITIONAL FARE, which is the terminology sheet's single wording for
 *  the travel cost – the card's switch and the feed entries carry the same three words now. ⚠ THE
 *  LABEL IS THE HALF OF THAT SENTENCE THAT LIVES HERE; «travel to … – one additional fare» is the
 *  shared shape's, and the review's second half is why the three words are spelled there once. */
export function chargeSparringTravel(world: WorldState, event: SeasonEvent): number {
  return chargeStaffFare(world, event, sparringTravelFareFor(world, event), 'Hitting partner')
}

/** THE CHARGE, on the week she travelled and he came with her. One row, its own line in the feed:
 *  the coach's fare is not the coach's retainer and must never be folded into it (owner, 08.08 -
 *  «нам нужно отдельной строчкой списывать тренера, а отдельной рент залов», the same instinct one
 *  bill over).
 *
 *  ⚠ CATEGORY `travel`, NOT `coaching`. It is a fare, it moves with the calendar rather than with
 *  the week, and the Money breakdown should show it beside the trip it paid for. It also means no
 *  `WorldEventCategory` is added, so nothing here touches the save schema.
 *
 *  ⚠ NO PRONOUN NAMES THE COACH (R15-7, owner 09.08): `buildCoachRoster` puts a woman on every
 *  roster by construction, so "his fare" would print under Sabine Kobayashi.
 *
 *  ⚠ THE BODY IS `chargeStaffFare`'s, AND ROUND-21 #2's PAYER RULE MOVED THERE WITH IT (F-05, 26.09)
 *  – it was written here first and the two seats after this one copied it. The return type stays
 *  `void`: nothing records a presence the coach's fare bought, because `coachTravelFareFor(world,
 *  event) > 0` is the one question the helping and the commentary already ask. */
export function chargeCoachTravel(world: WorldState, event: SeasonEvent): void {
  chargeStaffFare(world, event, coachTravelFareFor(world, event), 'Coach')
}

export function chargeTravel(world: WorldState, event: SeasonEvent): void {
  const net = travelCostFor(world, event)
  const covered = event.travelCostCents - net
  const byAcademy = academyCoverOf(world, event)
  world.fundsCents -= net
  if (world.academy && byAcademy > 0) world.academy.coveredCents += byAcademy
  // WHO PAID FOR IT, on the line itself. Two payers can reduce the same fare and the family should
  // be able to tell which one did - a cost that quietly shrinks is the dishonesty this text exists
  // to prevent, and "quietly shrank by a different amount than last month" is the same fault twice.
  const brandShare = kitTravelShare(world.offers, world.week)
  const deal = brandShare > 0 ? activeKitDeal(world.offers, world.week) : null
  const payer = deal
    ? world.academy
      ? `academy ${Math.round(travelCoverShare(world.academy) * 100)}% + ${(deal.terms as KitOfferTerms).brand} ${Math.round(brandShare * 100)}%`
      : `${(deal.terms as KitOfferTerms).brand} covers ${Math.round(brandShare * 100)}%`
    : `academy covers ${Math.round(travelCoverShare(world.academy) * 100)}%`
  addEvent(world, {
    week: world.week,
    type: 'expense',
    category: 'travel',
    // The sponsor valve's wording, for the same reason: the line is still emitted at its reduced
    // amount so the Money breakdown shows the relationship instead of the cost quietly shrinking.
    text: covered > 0 ? `Travel to ${TIERS[event.tier].label} – ${payer}` : `Travel to ${TIERS[event.tier].label}`,
    // the payer clause is inlined in each key (the frozen table's four spellings): academy + brand, brand alone, academy alone, nobody
    c: covered > 0
      ? deal
        ? world.academy
          ? cp`Travel to ${TIERS[event.tier].label} – academy ${Math.round(travelCoverShare(world.academy) * 100)}% + ${(deal.terms as KitOfferTerms).brand} ${Math.round(brandShare * 100)}%`
          : cp`Travel to ${TIERS[event.tier].label} – ${(deal.terms as KitOfferTerms).brand} covers ${Math.round(brandShare * 100)}%`
        : cp`Travel to ${TIERS[event.tier].label} – academy covers ${Math.round(travelCoverShare(world.academy) * 100)}%`
      : cp`Travel to ${TIERS[event.tier].label}`,
    amountCents: -net,
  })
}

// =================================================================================================
// THE PROFESSIONAL RUNGS' MONEY (W3-ACT2, act2-pro-tour.md §7)
// =================================================================================================
//
// Three income lines that did not exist below `tour`, and every one of them is a cheque somebody
// writes to the PLAYER rather than a price the family pays - so, exactly like prize money, NONE of
// them scales with the wealth corridor. See `prizeCentsFor`'s note; it is the same rule and it is
// stated there for the same reason.
//
// ⚠ RNG: zero draws, all three. They are lookups on a signed deal plus post-draw arithmetic, so the
// frozen MAIN capture cannot see any of this.

// =================================================================================================
// ⭐⭐ ROUND-28 #15 – AND FROM EIGHTEEN A SPONSOR'S CHEQUE IS SPLIT TOO, EXACTLY LIKE THE PRIZE
// =================================================================================================
//
// THE OWNER, 28.08: «С чеков спонсоров мне кажется ребёнку тоже нужно % перечислять, как и с
// призовых, давай сделаем». A ruling, not a question, and «как и с призовых» is the whole spec: the
// SAME ramp (`ECONOMY.kidShare` – 10% at 18, +5 a birthday, half from 26), the same single rounding,
// the same family-keeps-the-remainder subtraction, the same memo on the durable ledger. Nothing is
// invented here and no second rate exists to drift.
//
// ⚠⚠ WHICH CHEQUES, AND WHY – the one real decision in this item, because it moves money every week
// for the rest of a career. The line is NOT drawn by taste: it is the one the paragraph directly
// above already drew, for a different purpose, before this ruling existed:
//
//     «every one of them is a cheque somebody writes to the PLAYER rather than a price the family
//      pays»
//
// So the test is: is this money written TO HER, or is it a price the family pays being reduced?
//
//   HERS – her cut applies:
//     * the ADVERTISING FEE (`AdOfferTerms.cashCents`). The plan's own words, the-face-and-the-court
//       §4b.1: «a brand buys her face, not the family's». The unambiguous one.
//     * the KIT RETAINER (`KitOfferTerms.retainerCents`) – a quarterly cheque for HER wearing the
//       brand, and named as a cheque on the ledger row it writes. It is the largest sponsor money in
//       the game, and excluding it would make «как и с призовых» mean "some cheques" – a rule he
//       would find in a later round. ⚠ Its one consequence is at `familyWeeklyIncomeCents`, which
//       had to stop quoting the gross; see the note there.
//     * the APPEARANCE FEE (`appearanceFeeCents`) – money for HER turning up, conditional on her
//       appearing, committed at the same point the prize is. ⚠ NOT NAMED IN HIS SENTENCE. It is
//       included because it is indistinguishable from the two above and a rule that skipped it would
//       be arbitrary – but it is the one line here he has not personally ruled on, so it is the one
//       to take back out if he wants it out.
//     * the RESULT BONUS (`bonusShare`) – it is LITERALLY a fraction of the prize cheque she just won
//       (`resultBonusFor` = share x TIERS[tier].prizeCents[finish]). If the prize is split and its
//       own multiplier is not, her realised share of a winning week FALLS as sponsorship grows,
//       which inverts the ramp he asked for.
//
//   NOT HERS – no cut, no row:
//     * the KIT ALLOWANCE (`allowanceCents`) – it buys her rackets, shoes and strings. Money that
//       pays a cost is not money that is paid; a cut of her racket budget leaves her half a racket.
//     * the KIT TRAVEL SHARE (`kitTravelShare`) – it reduces a FARE inside `travelCostFor`. Nothing
//       lands in a wallet, so there is nothing to split.
//     * the LOCAL SPONSOR CAMEO (`localSponsorCents`) – need-based, gated on the family being short
//       («порог по деньгам на счету, а не по строчке в анкете»). It is written to the FAMILY to keep
//       a career alive, and a cut of a rescue is the opposite of what the rescue is for.
//     * the ACADEMY SCHOLARSHIP and its kit grant – cost covers, on the allowance's reasoning.
//
// ⚠⚠ NO NEW WAY FOR THE PARENT TO GO NEGATIVE – the standing «мы ни за что не наказываем» check.
// Every site below is an INCOME line: the family banks `gross - herShare`, and `herShare <= gross`
// for every rate the ramp can produce (`capBps` is 5000), so a cheque can only ever add less. It can
// never subtract, so no balance that was not already falling can be pushed through zero by this.
//
// ⚠ AND IT IS FORWARD-ONLY. `kidFundsCents` is persisted state: this changes what LANDS there from
// the week the code ships and touches no save that already exists – no migration back-fills a
// career's sponsor history and none should. `SAVE_SCHEMA_VERSION` does not move, because no field is
// added anywhere: the memo this writes is `FinanceWeek.kidShare`, live since round 26.

/** ⭐ ROUND-28 #15 – BANK ONE SPONSOR CHEQUE INTO THE TWO ACCOUNTS. Returns what each side got.
 *
 *  ⭐⭐⭐ ROUND 29 PART THREE P3 SUPERSEDES THE SPLIT THIS FUNCTION SHIPPED WITH, AND ONLY THE SPLIT.
 *  The owner, 29.08: «как менеджер может от этого что-то получать в свою очередь. 10-20% например…
 *  контракт на полную сумму ребенку приходит на почту, после подписания видим на счету уже
 *  родительский кат.» So the cheque is HERS and the parent takes a MANAGER'S FEE off it, rather than
 *  the other way round. Everything the header above establishes still stands and is why this is one
 *  function: WHICH cheques are «чеки спонсоров» is unchanged to the line, the row order is unchanged,
 *  the memo is unchanged, the single rounding is unchanged. What is inverted is who the small side
 *  belongs to.
 *
 *  ⚠⚠ AND THE DROP IS BIGGER THAN THE HEADLINE «50% -> 15%». The ramp paid the family 100% before
 *  her eighteenth and 50% only from her twenty-sixth; measured over 72 careers the parent kept
 *  **63.1% of gross sponsor money**. The real move is 63.1% -> `ECONOMY.managerCommission.bps`.
 *
 *  ⚠ ONE FUNCTION FOR ALL FOUR SITES, AND THAT IS THE POINT. Four copies of "split, credit, receipt,
 *  memo" is four chances to forget the memo or to round twice – this repo's most-repeated defect in a
 *  new hat. A fifth sponsor line added later reaches the ruling by calling this and nothing else.
 *
 *  ⚠ ONE ROUNDING, AND NOW **SHE** GETS THE REMAINDER – `kidPrizeShareCents`' discipline with the
 *  sides swapped, for the reason the ruling gives: the fee is what is computed and the rest is hers,
 *  so the two balances still re-add to the brand's cheque to the cent and a player can put them side
 *  by side on screen.
 *
 *  ⚠ ROW ORDER IS THE PRIZE PATH'S. The income row the family actually banked comes FIRST, with the
 *  fee named on it – a row that quietly shrank would read as a bug in the till – and the transfer
 *  follows as an `info` row with NO `amountCents`: booking her share as a family expense would count
 *  the same cents twice against `careerTotals.spentCents`, the denominator of the album's break-even
 *  page.
 *
 *  ⚠ HER REAL AGE IS NO LONGER READ HERE, and that is the ruling too. The ramp's `kidAgeAt` call is
 *  gone because the commission has no age term: «контракт на полную сумму ребенку» is addressed to
 *  her whatever her age. Her age still decides the PRIZE split, in `finalizeTournament`, untouched.
 *
 *  ⚠⚠ NO NEW WAY FOR THE PARENT TO GO NEGATIVE, re-checked under the inversion because the standing
 *  «мы ни за что не наказываем» rule deserves the check rather than the assumption: every site is
 *  still an INCOME line, the family banks `round(gross x bps / 10_000)` which is `>= 0` for any
 *  non-negative rate, and a cheque can therefore only ever add less. It can never subtract.
 *
 *  ZERO DRAWS on any stream: integer arithmetic on a cheque that has already been decided. */
export function bankSponsorCheque(
  world: WorldState,
  grossCents: number,
  row: { category: WorldEventCategory; text: string; c?: CopyRef },
): { herCents: number; familyCents: number } {
  if (grossCents <= 0) return { herCents: 0, familyCents: 0 }
  const bps = managerCommissionBps()
  const familyCents = managerCommissionCents(grossCents)
  const herCents = grossCents - familyCents
  world.fundsCents += familyCents
  addEvent(world, {
    week: world.week,
    type: 'income',
    category: row.category,
    // ⚠ THE ROW NAMES THE FEE AND THE CHEQUE IT CAME OFF, which is «после подписания видим на счету
    // уже родительский кат» in one line: the figure on the row is the parent's, and the gross beside
    // it is what she was actually worth. The old clause said «less her N% share» because the row WAS
    // the cheque minus a deduction; it is now the deduction, so a subtraction reading would be a lie.
    // Silent only on a rate of zero, where there is no fee to name – the prize row's own conditional.
    text: familyCents > 0 ? `${row.text}, the manager's ${bps / 100}% of ${formatCents(grossCents)}` : row.text,
    // ⭐ v93 (L3-1): the caller's sentence carries its ref when it has one; the manager's clause is joined on, the frozen table's `<sentence>, the manager's {n}% of {n+1}`
    ...(row.c
      ? { c: familyCents > 0 ? joinCopy('', [row.c, cp`, the manager's ${bps / 100}% of ${formatCents(grossCents)}`]) : row.c }
      : {}),
    amountCents: familyCents,
  })
  if (herCents > 0) {
    world.kidFundsCents = (world.kidFundsCents ?? 0) + herCents
    addEvent(world, {
      week: world.week,
      type: 'info',
      text: `${world.profile.kidName}'s share of the sponsor money – ${formatCents(herCents)} into her own account`,
      c: cp`${world.profile.kidName}'s share of the sponsor money – ${formatCents(herCents)} into her own account`,
    })
    // The same cents onto the durable ledger so the week recap's memo can say it too (round-26 #5b).
    // `accrueKidShare` SUMS within a week, which is exactly what a title week paying a prize, an
    // appearance fee and a result bonus needs.
    // ⭐⭐ ROUND 29 #10 – the base is `grossCents`, the brand's whole cheque. A title week reaches
    // this function twice (the result bonus, and the retainer when the quarter lands on it) and the
    // prize path a third time; `accrueKidShare` sums all three bases, so the memo's «N% of $X» is a
    // share of everything she was paid that week rather than of whichever cheque happened to be last.
    // ⚠⚠ P3 IS WHY `accrueKidShare` NOW STORES AN EFFECTIVE RATE. Two rates reach one week the moment
    // a title pays a prize (her ramp) and a result bonus (this fee's complement); the rate handed in
    // here is this cheque's own, and the sum is reconciled there. See its header.
    // ⭐⭐⭐ ROUND 30 #21 – tagged `sponsor`, so the week recap can name THIS rule («hers, less the
    // manager's fee») instead of averaging it with her prize ramp. The rate handed in is unchanged.
    accrueKidShare(world, world.week, herCents, 10_000 - bps, grossCents, 'sponsor')
  }
  return { herCents, familyCents }
}

/** THE RETAINER'S PAY WEEKS. Quarterly, and quarterly means "every thirteenth week of the season
 *  block", which is `WEEKS_PER_YEAR / 4` exactly - so the four arrivals land on season offsets 0,
 *  13, 26 and 39 in every year, and a player can plan against them. Deliberately NOT the season
 *  boundary alone: one number a year at the boundary would read as the old cheque this whole system
 *  replaced, and the spec asks for a quarterly retainer because a wage is what it is. */
export function isRetainerWeek(week: number): boolean {
  return week % (WEEKS_PER_YEAR / 4) === 0
}

/** Pay the quarter's retainer, if a deal that carries one is running. Idempotent per week by
 *  construction (the tick calls it once) and silent when nobody is paying.
 *
 *  ⭐⭐ ROUND-28 #15 – AND HER SHARE COMES OFF IT. The retainer is the biggest cheque a sponsor
 *  writes in this game and the header above `bankSponsorCheque` carries the whole argument for why
 *  it is one of «чеки спонсоров». ⚠ THE ONE FIGURE THAT MOVES WITH IT is the coach market's weekly
 *  income cap, which pro-rates this cheque across the year – `familyWeeklyIncomeCents` nets it now,
 *  because a meter quoting money the till no longer banks is the round-21 #12 defect in mirror. */
export function payRetainer(world: WorldState): void {
  if (!isRetainerWeek(world.week)) return
  const deal = activeKitDeal(world.offers, world.week)
  if (!deal) return
  const terms = deal.terms as KitOfferTerms
  const cents = terms.retainerCents ?? 0
  if (cents <= 0) return
  bankSponsorCheque(world, cents, {
    category: 'income',
    text: `${terms.brand} retainer – quarterly`,
    c: cp`${terms.brand} retainer – quarterly`,
  })
}

/** ⭐⭐ PAY THE PORTFOLIO'S ANNIVERSARIES (round 29 part four P6) – the year-fee of every running
 *  multi-year advertising deal, on each anniversary of its signature while the term runs. Year one
 *  is banked at the signature (`acceptOffer`); this pays years two and on, so «три однолетних
 *  контракта платят ровно то же, что один трёхлетний» – the ledger's own stated equivalence – holds
 *  in the till and not only on paper.
 *
 *  ⚠ EVERY LETTER WRITTEN BEFORE THE PORTFOLIO IS UNREACHABLE BY CONSTRUCTION: a 52-week term's
 *  first anniversary is the week AFTER `untilWeek`, so the guard below never fires for it and an
 *  old save's money is byte-identical. Zero draws on any stream: arithmetic on decided deals, and
 *  each cheque runs through `bankSponsorCheque`, so her ramp share comes off it exactly as it does
 *  off the signature fee. Idempotent per week by construction – the tick calls it once and the
 *  modulus is exact. */
export function payAdAnniversaries(world: WorldState): void {
  for (const deal of activeAdDeals(world.offers, world.week)) {
    const from = deal.fromWeek ?? deal.decidedWeek ?? 0
    const at = world.week - from
    if (at <= 0 || at % WEEKS_PER_YEAR !== 0) continue
    const t = deal.terms as AdOfferTerms
    const years = Math.max(1, t.termYears ?? 1)
    const yearIndex = at / WEEKS_PER_YEAR + 1
    // ⭐ ROUND 39 #3 – the lifetime deal's anniversary arrives through the SAME window and the same
    // splitter for ever (`activeAdDeals` holds it live with no untilWeek to stop at); only the
    // ledger sentence differs, because «year N of 1» would be a lie on a paper with no term.
    if (t.lifetime === true) {
      bankSponsorCheque(world, t.cashCents, {
        category: 'sponsor',
        text: `${t.brand} endorsement – year ${yearIndex}, for life`,
        c: cp`${t.brand} endorsement – year ${yearIndex}, for life`,
      })
      continue
    }
    // ⚠ NO `yearIndex > years` GUARD, AND ITS ABSENCE IS A MEASURED FACT, NOT AN OVERSIGHT. The
    // first draft carried one and the mutation log killed it as a dead guard: `activeAdDeals`'
    // own window is the stop – untilWeek = fromWeek + years×52 − 1, so the year-(years+1)
    // anniversary falls one week PAST the term and the deal is simply not live to be paid
    // (52k ≤ years×52 − 1 ⇔ k ≤ years − 1, provably). A second spelling of the same stop would
    // be unreachable code wearing a safety's clothes – the market test's own precedent for
    // recording a mutant that moves nothing rather than covering it.
    bankSponsorCheque(world, t.cashCents, {
      category: 'sponsor',
      text: `${t.brand} endorsement – year ${yearIndex} of ${years}`,
      c: cp`${t.brand} endorsement – year ${yearIndex} of ${years}`,
    })
  }
}

/** WHAT AN EVENT PAYS HER TO TURN UP, in cents, 0 when nothing does. Read at the moment a run
 *  COMMITS, so a skipped event or a walkover pays nothing - the same commit point the prize money
 *  uses, and for the same reason: a fee for appearing has to be conditional on appearing. */
export function appearanceFeeFor(world: WorldState, tier: TierId): number {
  const deal = activeKitDeal(world.offers, world.week)
  if (!deal) return 0
  const terms = deal.terms as KitOfferTerms
  const fee = terms.appearanceFeeCents ?? 0
  const from = terms.appearanceFromTier
  if (fee <= 0 || !from) return 0
  return TIER_LADDER.indexOf(tier) >= TIER_LADDER.indexOf(from) ? fee : 0
}

/** THE RESULT BONUS, as a share of the tournament's own cheque for that finish.
 *
 *  ⚠ A SHARE AND NOT A SECOND TABLE, which is the whole design. The prize curve is already anchored
 *  per rung and per finish by the research doc, so a bonus expressed against it inherits that shape
 *  for free: it can never invert (a semi-final bonus larger than a title one is unrepresentable),
 *  it scales with the rung she is winning at, and there is exactly one table to retune if the money
 *  ever moves. It also means a rung that pays no prize money - the whole junior ladder - pays no
 *  bonus by construction rather than by a second rule saying so. */
export function resultBonusFor(world: WorldState, tier: TierId, finish: number): number {
  const deal = activeKitDeal(world.offers, world.week)
  if (!deal) return 0
  const terms = deal.terms as KitOfferTerms
  const share = terms.bonusShare ?? 0
  const from = terms.bonusFromTier
  if (share <= 0 || !from) return 0
  if (TIER_LADDER.indexOf(tier) < TIER_LADDER.indexOf(from)) return 0
  return Math.round(share * (TIERS[tier].prizeCents?.[finish] ?? 0))
}

/** ⭐ ROUND 53 №2 – a band category's cheque with a famous name's sponsors trade in the chair: ×1.2, rounded. */
export function famousAdFeeCents(cents: number): number {
  return Math.round(cents * COACH_PEDIGREE.sponsorFeeFactor)
}
