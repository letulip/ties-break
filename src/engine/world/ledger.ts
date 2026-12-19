// THE LEDGER: the two write primitives every world mutation goes through, and the pure folds that
// read the finance ledger back out.
//
// ⚠ DEPENDENCY DIRECTION. This module knows about `WorldState` as a TYPE ONLY (the import below is
// erased at compile time), so `world.ts` can import these values without a runtime cycle. Nothing
// here calls back into world.ts, and nothing here draws on any RNG stream — `addEvent` and
// `accrueFinance` are pure state writes, which is why the frozen MAIN capture cannot notice them.
import { WEEKS_PER_YEAR } from '../season/calendar'
import type {
  FinanceWeek,
  FinanceWeekPoint,
  FinanceWindow,
  WorldEvent,
  WorldEventCategory,
} from '../../shared/protocol'
import type { WorldState } from '../world'

export function addEvent(world: WorldState, e: Omit<WorldEvent, 'id'>): void {
  world.events.push({ id: world.nextEventId++, ...e })
  // Every financial event (amountCents present) also folds into the persisted finance ledger –
  // the single choke point that captures income/coaching/sponsor/gear/stringing/travel/entry with
  // zero call-site changes, and (unlike `events`) survives pruning so the Money breakdown stays
  // window-accurate. `amount === 0` sponsored line-items move no cash, so they're skipped.
  if (e.amountCents !== undefined && e.amountCents !== 0) accrueFinance(world, e.week, e.category ?? 'other', e.amountCents)
}

// Fold one financial delta into financeWeeks: find-or-create the week entry (keeping the array
// week-ascending – the common case is appending the current, newest week) and add into its category.
export function accrueFinance(world: WorldState, week: number, category: WorldEventCategory, amountCents: number): void {
  // W2-ENDINGS (v39): the same delta also folds into the CAREER totals, which is the one thing the
  // window below cannot answer. `financeWeeks` prunes to sixty weeks (FINANCE_WEEKS), so by season
  // three the early bills are gone from the save – and the epilogue's reckoning, and the break-even
  // crossing the album's central page is about, are both questions about the whole career.
  //
  // ⚠ `prize` IS COUNTED APART FROM the rest of the income, and that separation IS slot 6. Parent
  // wages, sponsor money, the academy grant and savings interest are all income; none of them is the
  // tennis paying for itself. Zero draws, at the choke point every money movement already passes.
  // Defensive `??=` because hand-built probe worlds in tests predate the field.
  world.careerTotals ??= { earnedCents: 0, spentCents: 0, prizeCents: 0, weeksLostToInjury: 0, longestLayoff: null, everMasseur: false, everPsychologist: false }
  if (amountCents > 0) world.careerTotals.earnedCents += amountCents
  else world.careerTotals.spentCents += -amountCents
  if (category === 'prize') world.careerTotals.prizeCents += amountCents

  const entry = financeWeekEntry(world, week)
  entry.byCategory[category] = (entry.byCategory[category] ?? 0) + amountCents
}

/** ⭐⭐⭐ ROUND 46 #9 – THE CATEGORY THAT IS NOT A COST. Money that goes out under `'shop'` did not
 *  leave the family: it turned into a house, an academy stage or a slice of a fund that is still on
 *  `world.assets`. Every other outgoing category is consumption – a coach was paid, a fare was
 *  bought, a court was hired – and that is the whole distinction `careerMoney` is built on
 *  (world/reckoning.ts – see the note below this function for why it is not in this file).
 *
 *  ⚠ ONE NAME FOR IT, IN THE ONE PLACE THAT ALREADY OWNS THE LEDGER'S SHAPE, because the question is
 *  asked twice (`careerMoney` and `captureBreakEven`'s week arm) and two copies of the answer is how
 *  the album and the milestone that gates it come to disagree. */
export function isHoldingCategory(category: WorldEventCategory): boolean {
  return category === 'shop'
}

/** ⚠⚠ `careerMoney` MOVED TO world/reckoning.ts ON 18.09 AND IS NOT RE-EXPORTED FROM HERE, which is
 *  the one departure from this repo's usual courtesy for a moved symbol – and the departure IS the
 *  point. Ruling 5 made the fold need `careerAssetUpkeepCents`, which lives in `world/assets.ts`;
 *  a value import of that file from THIS one closes a twelve-module runtime cycle (ledger -> assets
 *  -> brand -> season/preview -> season/tournament -> season/cohort -> season/rival -> kidLife ->
 *  world/age -> ledger), and `tests/import-cycles.test.ts` caught it with `NATION_POOL is not
 *  iterable` – the cycle biting for real rather than in theory. A re-export here would restore the
 *  edge, so the four callers name the new module instead.
 *
 *  Nothing about the fold changed in the move. `isHoldingCategory` above stays here, because it is
 *  about a LEDGER CATEGORY and `captureBreakEven`'s week arm reads it beside `financeWindow`. */

/** Find-or-create this week's ledger row, keeping the array week-ascending (the common case is
 *  appending the current, newest week). Shared by the two writers below it so "which row is this
 *  week's" is spelled once – the same reason `seasonStartWeek` exists further down. */
function financeWeekEntry(world: WorldState, week: number): FinanceWeek {
  const found = world.financeWeeks.find((w) => w.week === week)
  if (found) return found
  const entry: FinanceWeek = { week, byCategory: {} }
  const last = world.financeWeeks[world.financeWeeks.length - 1]
  if (!last || week >= last.week) world.financeWeeks.push(entry)
  else world.financeWeeks.splice(world.financeWeeks.findIndex((w) => w.week > week), 0, entry)
  return entry
}

/** ⭐⭐ WHAT THE TILL PAID HER THIS WEEK, PARKED BESIDE THE ARITHMETIC AND NOT IN IT.
 *
 *  ⚠⚠ THIS IS NOT `accrueFinance` AND MUST NEVER BECOME IT. Her share is not a family expense – the
 *  family was credited `prize − herShare` in the first place, and `finalizeTournament`'s own note
 *  says why booking it a second time is forbidden: it «would count the same cents twice - once
 *  against `careerTotals.spentCents`, which is the denominator of the album's break-even page». So
 *  this writes `FinanceWeek.kidShare` and touches neither `byCategory` nor `careerTotals`, which is
 *  what lets a screen print the figure under a balance the figure cannot move.
 *
 *  Cents ACCUMULATE (a week that ever pays two cheques owes her both).
 *
 *  ⚠⚠ AND THE RATE IS THE WEEK'S EFFECTIVE ONE SINCE ROUND 29 P3, WHICH IS A REAL CHANGE OF MEANING.
 *  Until the manager's commission there was exactly one rate in the game – her age ramp – so «two
 *  cheques in one week are one age and therefore one rate by construction» was true and this stored
 *  the last rate handed in. P3 puts a SECOND rate on the same weeks: a title pays a prize at her ramp
 *  and a result bonus at `10_000 − managerCommissionBps()`, and on the shipped numbers that is 50%
 *  beside 85%. Storing either one would print a percentage that is not a percentage of the base
 *  printed beside it, which is precisely the defect round 29 #10 exists to have ended.
 *
 *  So `bps` is now `cents / baseCents` – what she actually kept of everything she was actually paid.
 *  ⚠ THAT IS THE SAFE DIRECTION OF THE DIVISION AND THE FORBIDDEN ONE IS STILL FORBIDDEN. The rule
 *  below («never re-derive the base by dividing cents by the rate») is about reconstructing MONEY
 *  from a rounded figure, and it stands. This derives a LABEL from two figures the till really paid,
 *  neither of which is invented, and it makes `cents === round(baseCents × bps / 10_000)` true by
 *  construction instead of by coincidence. On a week with a single rate it reproduces that rate
 *  exactly for any cheque above a few cents, so nothing about the pre-P3 weeks reads differently.
 *

 *  ⭐⭐ ROUND 29 #10 – AND SO DOES THE BASE, WHICH IS THE WHOLE OF THAT ITEM. `baseCents` is the
 *  GROSS of the same cheque, handed in by the site that banked it, and it accumulates in lockstep
 *  with `cents` for exactly the reason `cents` does: a title week pays a prize, a result bonus and
 *  sometimes a quarterly retainer, and her «50%» is 50% of all three added up. Summing the two
 *  together is what keeps `cents === round(baseCents * bps / 10_000)` true across a multi-cheque
 *  week – ⚠ to within the per-cheque rounding, since each cheque rounds once on its own way in and
 *  a sum of rounded halves is not the rounded half of a sum. `tests/round29-kid-cut-base.test.ts`
 *  pins that tolerance at one cent per cheque rather than pretending it is zero.
 *
 *  ⚠ NEVER RE-DERIVED BY DIVIDING `cents` BY THE RATE. That division is the arithmetic that
 *  produced two wrong readings of this item before it was measured, and it re-introduces the penny
 *  `kidPrizeShareCents`' own comment forbids.
 *
 *  =================================================================================================
 *  ⭐⭐⭐ ROUND 30 #21 – AND THE EFFECTIVE RATE IS NOT A RULE, SO IT MAY NOT BE LABELLED AS ONE
 *  =================================================================================================
 *
 *  THE OWNER, 30.08, off his w896 save: «Почему-то мне пишут "Her cut 61% – $69,750 into her own
 *  account", и до этого было про 56%… При том, что на экране бюджета написано "She keeps 50% of
 *  every prize cheque now"».
 *
 *  ⚠⚠ HE IS RIGHT AND NEITHER FIGURE IS WRONG – MEASURED ON HIS SAVE. Week 894 banked $80,000 of
 *  GROSS prize (the ledger's row is the family's net $40,000) at her ramp of 50%, and $35,000 of
 *  brand money at 85%. $40,000 + $29,750 = $69,750 out of a $115,000 base is 60.65%, which rounds to
 *  the 61% he read. Week 891 was a sponsor cheque alone and printed 85%, correctly. The arithmetic
 *  has never been wrong; ONE SENTENCE WAS BLENDING TWO RULES AND CALLING THE AVERAGE A RULE.
 *
 *  ⚠⚠ AND THE BLEND WAS A CORRECT ANSWER TO A SCREEN THAT NO LONGER EXISTS. P3 chose it so that
 *  `cents === round(baseCents × bps / 10_000)` would hold against the BASE ROUND 29 #10 HAD PUT IN
 *  THE SENTENCE. Part two #2 took the base out of the sentence at the owner's ask («это усложнило и
 *  фразу и интерфейс») and round 30 #1 took it off the card entirely – so the constraint the blend
 *  was serving went away, and what was left was a percentage with nothing to be a percentage of and
 *  no rule behind it. That is round 29 #10's own class, one turn later.
 *
 *  So the SOURCE's own rate is stored beside the blend, and a label quotes the part. The blend is
 *  kept, unchanged, because it is the only rate a save written before this can offer and because
 *  `kidSharePct` still rides on it – see `FinanceWeekKidShare.bps`.
 *
 *  ⚠ THE PARTS ARE CARRIED, NOT SOLVED. Two rules and one blended pair is a solvable 2x2, and
 *  solving it is exactly the forbidden direction: it reconstructs MONEY from rounded figures and it
 *  assumes both rules were the ones live at read time. Weeks banked before this field fall back.
 *
 *  A pure state write on integers already decided: no draw, no clock, so the frozen MAIN capture
 *  cannot notice it – `addEvent`'s own guarantee at the top of this file. */
export function accrueKidShare(
  world: WorldState,
  week: number,
  cents: number,
  bps: number,
  baseCents: number,
  source: 'prize' | 'sponsor' | 'brand',
): void {
  if (cents <= 0) return
  const entry = financeWeekEntry(world, week)
  const summedCents = (entry.kidShare?.cents ?? 0) + cents
  const summedBase = (entry.kidShare?.baseCents ?? 0) + baseCents
  // ⭐⭐⭐ ROUND 30 #21 – AND THE SOURCE'S OWN RULE IS KEPT BESIDE THE BLEND, WHICH IS THE ITEM.
  // `bps` above answers "what fraction of everything she was paid did she keep"; this answers "under
  // which rule". A part is one source, so its rate is the one handed in and it never averages: the
  // caller passes her ramp for a prize and the manager's complement for a brand cheque, and both are
  // the very numbers the till divided by. Cents and base accumulate within the source for the same
  // reason the parent row does – a title week reaches the sponsor path twice.
  const prev = entry.kidShare?.[source]
  const part = {
    cents: (prev?.cents ?? 0) + cents,
    bps,
    baseCents: (prev?.baseCents ?? 0) + baseCents,
  }
  entry.kidShare = {
    ...entry.kidShare,
    cents: summedCents,
    // ⚠ THE FALLBACK IS THE RATE HANDED IN, not zero and not a guess: a caller that has no base to
    // offer (none does today, and the parameter is optional-by-convention rather than by type) still
    // gets an honest rate for its single cheque. See the header for why the division is the safe one.
    bps: summedBase > 0 ? Math.round((summedCents * 10_000) / summedBase) : bps,
    baseCents: summedBase,
    [source]: part,
  }
}

/** ⭐⭐ ROUND 29 PART TWO #13 – WHAT THE COACH TOOK OFF THE WEEK'S CHEQUE, parked beside the
 *  arithmetic in the same way `accrueKidShare` parks hers, and for the MIRROR-IMAGE reason.
 *
 *  THE OWNER, 29.08: «вот и можно как раз добавить cut тренера на weekly экране для прозрачности.»
 *
 *  ⚠⚠ THIS IS NOT `accrueFinance` EITHER, AND HERE THE DANGER RUNS THE OTHER WAY. Her share was
 *  never a family expense and must not become one; the coach's share ALREADY IS one –
 *  `finalizeTournament` writes it through `addEvent` as a `coaching` expense the same tick – so
 *  booking it again here would double it inside `byCategory`, `expenseCents` and
 *  `careerTotals.spentCents`. This writes `FinanceWeek.coachCut` and touches neither, which is what
 *  lets a screen print the figure under a balance the figure has already moved once.
 *
 *  ⚠ AND IT IS CARRIED RATHER THAN RE-DERIVED, for a harder reason than hers: `byCategory.coaching`
 *  is the week's WHOLE coaching bill – the retainer, the travel fare, the facility – so the share
 *  genuinely cannot be recovered from the ledger once it is folded in. The cents handed in are the
 *  very `coachShare` variable the wallet was debited by, at the same commit point.
 *
 *  Cents ACCUMULATE on `accrueKidShare`'s reasoning; the rate is the finish's own and a week reaches
 *  `finalizeTournament` for at most one tournament, so there is no second rate to reconcile.
 *
 *  A pure state write on integers already decided: no draw, no clock. */
export function accrueCoachCut(world: WorldState, week: number, cents: number, bps: number): void {
  if (cents <= 0) return
  const entry = financeWeekEntry(world, week)
  entry.coachCut = { cents: (entry.coachCut?.cents ?? 0) + cents, bps }
}

/** ⭐⭐⭐ ROUND 46, MORNING ITEM 4 – WHAT A SALE REALISED, PARKED BESIDE THE ARITHMETIC AND NOT IN IT (`FinanceWeek.realisedCents`).
 *
 *  ⚠⚠ THIS IS NOT `accrueFinance` AND MUST NEVER BECOME IT, `accrueCoachCut`'s warning in its situation. The sale's whole proceeds
 *  were already booked as a `+shop` row by the same `addEvent`; the cents handed in here are only the part of them that was a gain or a
 *  loss against cost, so booking them through `accrueFinance` would count one sale twice – in `byCategory`, in the wallet's net and in
 *  `careerTotals`. This writes the memo and touches none of them.
 *
 *  Signed and ACCUMULATING (a week may settle two sales); a zero delta writes nothing, so a week that sold something at exactly its
 *  cost is a week like any other. A pure state write on an integer already decided: no draw, no clock. */
export function accrueRealised(world: WorldState, week: number, deltaCents: number): void {
  if (deltaCents === 0) return
  const entry = financeWeekEntry(world, week)
  entry.realisedCents = (entry.realisedCents ?? 0) + deltaCents
}

/** THE SEASON'S IDENTITY: the 0-based index of the 52-week block a week belongs to.
 *
 *  Pure integer arithmetic on the absolute week – no calendar, no date, nothing that can drift.
 *  It is the ONLY thing allowed to identify a season: the wrap-up milestone key, the "already
 *  banked?" guard on `seasonHistory` and the row it writes all key on this. The season year the
 *  player READS is derived from it (`seasonYear` in shared/dates.ts), never the other way round –
 *  see SeasonHistoryEntry.seasonIndex for the season that went missing when it was. */
export function seasonIndexOf(week: number): number {
  return Math.floor(week / WEEKS_PER_YEAR)
}

/** The first week of the 52-week season block a week belongs to. THE ONE definition of "this
 *  season" for money: the Money screen's "This season" window and the end-of-season summary both
 *  read it, so a season can never mean two different spans on two surfaces (R11-12a). */
export function seasonStartWeek(week: number): number {
  return seasonIndexOf(week) * WEEKS_PER_YEAR
}

/** Pure category-accurate fold of `financeWeeks` from `fromWeek` onward (inclusive). No world
 *  dependency, so the bench and tests call it directly. income/expense/net are derived from the
 *  aggregated per-category totals, so `netCents === incomeCents - expenseCents === Σ byCategory`. */
export function financeWindow(financeWeeks: FinanceWeek[], fromWeek: number): FinanceWindow {
  const byCategory: Partial<Record<WorldEventCategory, number>> = {}
  // ⭐⭐ ROUND 42 #11 – AND THE COACH'S RESULT SHARE IS SUMMED ALONGSIDE, NEVER OUT OF, `byCategory`.
  // The owner could not find the share anywhere («не вижу отчислений тренеру за победы на w серии
  // нигде»), and the reason is that it is a plain `coaching` expense row: real money, correctly
  // booked, with nothing on the Money screen naming it. `FinanceWeek.coachCut` is the memo the site
  // that PAID him writes, and this is the same memo folded to the window the screen draws.
  //
  // ⚠⚠ IT IS NOT A TERM IN THE ARITHMETIC BELOW AND MUST NEVER BECOME ONE. The cents are already
  // inside `byCategory.coaching`, therefore already inside `expenseCents` and `netCents`; a fold
  // that added them again would charge the family twice for one cheque. This loop reads `coachCut`
  // and the income/expense loop reads `byCategory`, which is what keeps the two provably separate –
  // `FinanceWeek.kidShare`'s own «a sibling, never a key inside it» design, in its mirror image.
  let coachCutCents = 0
  for (const w of financeWeeks) {
    if (w.week < fromWeek) continue
    coachCutCents += w.coachCut?.cents ?? 0
    for (const [cat, amt] of Object.entries(w.byCategory) as [WorldEventCategory, number][]) {
      byCategory[cat] = (byCategory[cat] ?? 0) + amt
    }
  }
  let incomeCents = 0
  let expenseCents = 0
  for (const amt of Object.values(byCategory)) {
    if ((amt ?? 0) > 0) incomeCents += amt!
    else expenseCents += -(amt ?? 0)
  }
  return { startWeek: fromWeek, byCategory, incomeCents, expenseCents, netCents: incomeCents - expenseCents, coachCutCents }
}

/** ⭐⭐⭐ ROUND 46 #8 + #19 – A WINDOW READ A SECOND WAY: WHAT WAS CONSUMED, WHAT CAME IN, AND WHAT ONLY MOVED.
 *  See `seasonMoneyOf` below for the argument; the three figures are what the year-end card banks. */
export interface SeasonMoney {
  /** consumption only: every category except the holding one whose net over the window is negative (positive cents). */
  spentCents: number
  /** income only: every category except the holding one whose net over the window is positive (positive cents). */
  earnedCents: number
  /** the holding category's net over the window, signed as the wallet felt it (negative = cash went out to the shelf). */
  shelfNetCents: number
}

/** ⭐⭐⭐ ROUND 46 #8 + #19 – THE SEASON'S MONEY, TOLD APART THE WAY THE RECKONING ALREADY TELLS IT.
 *
 *  THE OWNER, 05.10: «В попапе итогов года что-то странное с доход-расход, в расходы явно что-то
 *  лишнее попадает, а в доходах общее состояние и прирост не учитываются» and, on the same card,
 *  «Потраченные суммы на итогах снова не соответствуют действительности».
 *
 *  ⚠⚠ THE DEFECT WAS IN THE ENGINE'S SEASON FOLD AND NOT IN THE CARD. `maybeFireSeasonWrapUp` banked
 *  `financeWindow`'s `expenseCents` and `incomeCents` whole – the wallet's own GROSS arithmetic, which
 *  sums every category – so «Spent this season» carried the entire `'shop'` row: the house, the academy
 *  stage and the fund deposit (money that MOVED onto `world.assets` and did not leave the family), the
 *  weekly upkeep of the cars and boats and, because a category is classified by its NET over the window,
 *  a year of asset sales read as «Earned». The card printed exactly what it was handed.
 *
 *  ⚠ WHY IT WAS SUCH A SLOW MISS. R11-12a (the first time this card disagreed about spend) was about the
 *  WINDOW and the CATEGORY COVERAGE – popup against wallet, cent for cent – and it was fixed; it never
 *  asked whether a deposit is «spent». Round 46 #9 (18.09) asked exactly that of the CAREER-level
 *  reckoning (`careerMoney`; the break-even week arm reads `isHoldingCategory` too) and left the season
 *  fold alone, so the album and the year-end card told two stories about one family. This is the season
 *  fold finally using the same rule.
 *
 *  ⚠ THE WALLET'S OWN FOLD IS NOT TOUCHED. `financeWindow` stays gross – the Money screen's donut sums its
 *  slices and «The shop» is one of them – so this is a SECOND reading of the same window and never an
 *  edit to the first. `shelfNetCents` carries the row that was taken out, which is what makes
 *  `earnedCents - spentCents + shelfNetCents === window.netCents` hold to the cent: the card can show all
 *  three and its rows still add up to the bottom line.
 *
 *  ⚠ THE UPKEEP RIDES WITH THE SHELF, NOT WITH «SPENT» – ruling 5 of 18.09 («вообще не про теннис, мимо
 *  (машины, дома, яхты, самолеты)»). `resolveAssetUpkeep` books it under `'shop'` and `captureBreakEven`'s
 *  week arm already excuses it together with the purchase. The ledger has no category of its own for it, so
 *  it cannot be split back out of the row exactly: this is the engine's own rule applied to a window, not a
 *  second approximation of it.
 *
 *  Pure integer arithmetic on a window already folded: no draw, no clock, no world. */
export function seasonMoneyOf(window: FinanceWindow): SeasonMoney {
  let spentCents = 0
  let earnedCents = 0
  let shelfNetCents = 0
  for (const [cat, amt] of Object.entries(window.byCategory) as [WorldEventCategory, number | undefined][]) {
    const cents = amt ?? 0
    if (isHoldingCategory(cat)) shelfNetCents += cents
    else if (cents > 0) earnedCents += cents
    else spentCents += -cents
  }
  return { spentCents, earnedCents, shelfNetCents }
}

/** ⭐⭐⭐ ROUND 46, MORNING ITEM 4 – THE YEAR'S REALISED LOSS: THE ONE PART OF THE SHELF THAT IS A REAL EXPENSE.
 *
 *  THE OWNER, 06.10: «а) мне нужно видеть реальные расходы и доходы, мы это уже обсуждали. Инвестиция это не совсем расход, только
 *  если мы не в минусе зафиксировались». `seasonMoneyOf` took the whole `'shop'` category out of «spent» (round 46 #8: a deposit
 *  moved, it did not leave) and put its net on the shelf. A sale that fixed a loss is the exception his sentence names: the family got
 *  back less than it had put into what it sold, and that difference is gone.
 *
 *  THE FIGURE: the window's NET realised result (`Σ FinanceWeek.realisedCents`) read as a loss only when it is negative, so a net
 *  realised GAIN is 0 here on purpose – it does not join income, the card's «Portfolio growth» row already tells that story – and a
 *  gain on one sale hides a loss on another inside the same year: a family that fixed +$5M on its fund and -$1M on a boat has not fixed a
 *  loss. Positive cents, 0 when there is none.
 *
 *  ⚠⚠ HOW IT RELATES TO `seasonMoneyOf`'S `shelfNetCents` – NAMED INSIDE IT, NEVER ADDED TO IT. The shelf is the `'shop'` net as the
 *  wallet felt it: -purchases + proceeds - upkeep. A sale's proceeds are the cost basis it released plus what it realised, so
 *      shelfNetCents = -(purchases - basis released) + realised result - upkeep
 *  – principal that moved, plus the result, minus the upkeep. The loss is the negative of the middle term, which makes it ALREADY
 *  INSIDE `shelfNetCents`, and `earnedCents - spentCents + shelfNetCents === window.netCents` is untouched by this function. A card that
 *  prints the loss as an expense row keeps its rows adding up to the bottom line by printing the shelf row WITHOUT it:
 *  `shelfNetCents + realisedLossCents`. Display decomposition – one loss, counted once. (tests/round46-season-money.test.ts pins the
 *  relation on a real sale, from the wallet and the sold row's own basis rather than from this memo.)
 *
 *  The window is `financeWindow`'s own (`week >= fromWeek`, no upper bound), so the two cannot disagree about which sales were this
 *  year's. Pure integer arithmetic over rows already written: no draw, no clock, no world. */
export function realisedLossOf(financeWeeks: FinanceWeek[], fromWeek: number): number {
  let netCents = 0
  for (const w of financeWeeks) {
    if (w.week >= fromWeek) netCents += w.realisedCents ?? 0
  }
  return netCents < 0 ? -netCents : 0
}

/** DENSE per-week income/expense over `[fromWeek, toWeek]` – the Home budget card's chart series.
 *
 *  Dense is the whole point, and the reason this is not a `.map` over `financeWeeks`: that ledger
 *  only holds weeks that HAD a financial event, so a fortnight with nothing in it simply is not
 *  there, and a chart plotted straight off it would silently close the gap and draw a quiet
 *  stretch as if it never happened. Every week in the span gets a bar, zero-valued when the ledger
 *  is silent about it.
 *
 *  Pure (no world dependency), and the same sign convention `financeWindow` folds by: positive
 *  category totals are income, negative ones are spend, reported as a magnitude. */
export function financeSeries(
  financeWeeks: FinanceWeek[],
  fromWeek: number,
  toWeek: number,
  /** what the family has RIGHT NOW, i.e. at the end of `toWeek`. The running balance is walked
   *  backwards from it, so the series can never drift away from the funds the card prints above the
   *  chart – they are the same number by construction. Defaults to 0 for callers that only want the
   *  in/out shape. */
  endBalanceCents = 0,
): FinanceWeekPoint[] {
  const byWeek = new Map<number, FinanceWeek>()
  for (const w of financeWeeks) byWeek.set(w.week, w)
  const out: FinanceWeekPoint[] = []
  for (let week = fromWeek; week <= toWeek; week++) {
    let incomeCents = 0
    let expenseCents = 0
    // ⭐⭐ ROUND 31 #2 – AND THE TOURNAMENT'S OWN HALF OF THE INCOME, SPLIT OUT OF THE SAME PASS.
    //
    // The owner asked for the week's money to read as an ADDITION: «Income – то, что пришло с
    // турнира / Other income – другие семейные доходы / Spent / Balance». `incomeCents` above is the
    // family's WHOLE week, so a row labelled "what came from the tournament" could not be drawn from
    // it, and the recap's "Family income" line was being derived from her cut's base instead – which
    // is why it appeared only on weeks that split a cheque and why the column never visibly added up.
    //
    // ⚠⚠ NOTHING NEW IS PERSISTED AND NO SAVE MOVES. `'prize'` has been its own ledger category since
    // task #17 – «the only income the tennis itself produces», its own header two files over – so the
    // fact was already on every save, in `byCategory`, and only the READOUT was missing. That is the
    // whole reason this is a display change: `FinanceWeekPoint` persists nothing, `FinanceWeek` is
    // untouched, `SAVE_SCHEMA_VERSION` does not move and no migration is owed. It also means the
    // split is right on a career loaded from an old save rather than only from the next cheque on.
    //
    // ⚠ THE SAME `> 0` GATE AS `incomeCents` ITSELF, and that is what makes the card's arithmetic
    // true by construction rather than by luck: a category whose week nets negative is spend, so
    // taking prize under any other condition could make `prize > income` and leave the card printing
    // a negative "Family income" for a week that had none.
    let prizeIncomeCents = 0
    for (const [category, amt] of Object.entries(byWeek.get(week)?.byCategory ?? {})) {
      if ((amt ?? 0) > 0) {
        incomeCents += amt!
        if (category === 'prize') prizeIncomeCents += amt!
      } else expenseCents += -(amt ?? 0)
    }
    // ⚠ HER CUT RIDES ALONG AND IS NOT SUMMED – it is not in `byCategory`, so the loop above cannot
    // have seen it, and the two figures the card prints (`incomeCents`, `expenseCents`) are byte for
    // byte what they were before this field existed. That is the point of it: `finalizeTournament`
    // credits the family `prize − herShare`, so income here is ALREADY net of her cut and a memo is
    // the only honest place for it. Absent on a week that split no cheque.
    // ⚠ ROUNDED ONCE, HERE (basis points are a hundredth of a percent) – the snapshot boundary, per
    // the owner's whole-numbers rule of 26.08 and `shopView`'s `annualRatePct`. No component divides
    // the rate a second time; `FinanceWeekPoint` persists nothing, so this is a display figure born
    // whole. Cents are already integers and stay integers (tests/condition-boundary.test.ts).
    // ⭐⭐ ROUND 29 PART TWO #13 – AND THE COACH'S CUT RIDES ALONG THE SAME WAY, WITH THE OPPOSITE
    // RELATIONSHIP TO THE SUM. Hers is outside `byCategory` and therefore outside `expenseCents`;
    // his is a real `coaching` expense row, so the loop above has ALREADY counted it and this is a
    // name for a figure the week's spend contains. Neither is added here. Rounded once, here.
    const coachCut = byWeek.get(week)?.coachCut
    const kidShare = byWeek.get(week)?.kidShare
    out.push({
      week,
      incomeCents,
      expenseCents,
      balanceCents: 0,
      // ⭐⭐ ROUND 31 #2 – omitted on a week the tennis paid nothing, which is the same shape every
      // other memo on this point uses, and reads as the zero it is. ⚠ IT IS A SLICE OF
      // `incomeCents`, NEVER A TERM BESIDE IT: a consumer that adds it to income has counted the
      // prize twice. The rest of the week's income is `incomeCents − this`.
      ...(prizeIncomeCents > 0 ? { prizeIncomeCents } : {}),
      ...(coachCut ? { coachCutCents: coachCut.cents, coachCutPct: Math.round(coachCut.bps / 100) } : {}),
      ...(kidShare
        ? {
            kidShareCents: kidShare.cents,
            kidSharePct: Math.round(kidShare.bps / 100),
            // ⭐ ROUND 29 #10 – the gross the percentage is a share OF, straight through and only
            // when the ledger row actually carries it. A week banked before that field existed has
            // no base and gets none invented here (see `FinanceWeekKidShare.baseCents`): the recap
            // reads its absence and prints the older, base-less line.
            ...(kidShare.baseCents ? { kidShareBaseCents: kidShare.baseCents } : {}),
            // ⭐⭐⭐ ROUND 30 #21 – AND THE PARTS, so a label can quote a RULE rather than the blend
            // above. Each part's rate is rounded once here, `kidSharePct`'s own rule; the order is
            // fixed (prize, then sponsor) so the card cannot print two orderings on two weeks.
            // Omitted entirely on a week that recorded no part – the fallback the recap reads.
            ...(kidShare.prize || kidShare.sponsor || kidShare.brand
              ? {
                  kidShareParts: (['prize', 'sponsor', 'brand'] as const).flatMap((source) => {
                    const part = kidShare[source]
                    return part ? [{ source, pct: Math.round(part.bps / 100), cents: part.cents }] : []
                  }),
                }
              : {}),
          }
        : {}),
    })
  }
  // Backwards: the last week ends on today's funds, and every earlier week ends on the next week's
  // opening balance. Undoing week i means removing ITS OWN net from the balance it closed on.
  let running = endBalanceCents
  for (let i = out.length - 1; i >= 0; i--) {
    out[i].balanceCents = running
    running -= out[i].incomeCents - out[i].expenseCents
  }
  return out
}
