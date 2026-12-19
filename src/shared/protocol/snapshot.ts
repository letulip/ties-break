// THE SNAPSHOT – the ONE object the UI is ever handed.
//
// Every field is either persisted state the worker copied out or a view it derived at snapshot time;
// the types themselves live in the sibling modules this file imports.
//
// Part of the `shared/protocol` module set – see src/shared/protocol.ts, which re-exports every
// name below under the historical public path. Nothing here imports that barrel back.

import type { LifeMoment } from './narrative'
// ⭐ RU-23 (11.10): the coach's three reads on her room carry a CopyRef beside the string, grouped in ONE key (`coachNotesC`) – the `*C` convention of docs/specs/i18n-2026-10.md §3.2.
import type { CopyRef } from '../i18n'
import type { LadderTrack, TierId } from '../../engine/season/types'
// ⭐ v85 T10: which pregnancy painting the week wears. Declared beside the two paintings it names,
// in the module that already owns every «which picture is this» union the wire carries.
import type { PregnancyFace } from '../avatarEmotion'
// ⭐ v76 T3: the year-focus union, `Temperament`'s own precedent in `./narrative` – an ENGINE fact
// the wire happens to carry, imported TYPE-ONLY so the arrow stays engine -> shared and is erased at
// compile time. Declared beside the world field it types (`engine/world/state.ts`).
import type { PsyFocus } from '../../engine/world/state'
import type { CollegeOffer, CollegeState, EndingView, RetirementOffer } from './career'
import type { ArrivalPreview, EntryCapUsage, LossStreak, PendingView, SeasonHistoryEntry, SeasonSummary, SeasonSupply, TierOpenMap, TierRefusal, TierTrophies, UpcomingEvent } from './competition'
import type { CareerMoney, CareerTotals, DebtView, FinanceWeekPoint, FinanceWindow, StopReason, WorldEvent } from './events'
import type { InjuryReport, InjuryView, Knock, KnockPrompt, MasseurReleaseView } from './health'
import type { CountingResult, LadderViews, StandingRow } from './ladder'
import type { BirthdayPrompt, DiarySnapshot, KidLife, LifeBeatPrompt, Milestone, RadarAxis, SoftBeatInvite, TrainingRead } from './narrative'
import type { AdPortfolioRow, CoachMarketRow, KitDealView, KitLineView, Offer, ShootClashPrompt, ShopView, SnapshotAcademy, TourBriefing } from './offers'
// ⚠ `RecoveryBuff` is no longer imported here – E-07 removed the `recoveryBuff` member. The type
// still lives in `./profile` and is still re-exported by `shared/protocol.ts`, because
// `engine/world/state.ts` types the persisted field with it.
import type { CoachEdgePlacement, PlayerProfile, PracticeBooking, VacationBooking, WeekPlan } from './profile'

/** ⭐⭐ ROUND-28 #8 – THE WHOLE HOUSEHOLD'S WEEK, IN THREE NUMBERS.
 *
 *  THE OWNER, 28.08: «На странице коучей в верхнем блоке с недельными тратами и доходами можно
 *  совокупную всю цифру показывать с учётом массажиста (и психолога в будущем), и даже на магазин
 *  растянуть, т.к. там тоже есть и с доходностью инструменты и с расходом».
 *
 *  The coaching meter above it answers "can this family afford THIS COACH" and is unchanged – that
 *  is round-21 #12's claim and it is still true. This answers the different question he asked for:
 *  what does the whole household take in and pay out in a week, the masseur included. A seat added
 *  later – the psychologist he names next – joins `outgoingCents` and NOTHING else has to move.
 *
 *  ⚠ MEASURED WHEN THAT SEAT ACTUALLY ARRIVED (v76, wave 5 T2), AND THE SENTENCE ABOVE IS KEPT WITH
 *  ITS PRICE WRITTEN BESIDE IT: the psychologist cost `householdWeekly` (world/coachMarket.ts) ONE
 *  TERM in `staffCents`, because that figure NAMES its seats rather than totalling the week's
 *  `category: 'staff'` rows. Everything downstream of it – this type, `HouseholdStrip`, both tabs
 *  that mount it – did move by itself, which is the half the promise was really about; but «nothing
 *  has to move» read literally was one line short, and a later seat should budget for the same line.
 *
 *  ⚠ A STANDING QUOTE, NOT LAST WEEK'S RECEIPT, and that is what makes it a budget rather than a
 *  history. The training line is `coachBilling.weeklyCents` – the same midpoint quote the rows on
 *  this screen are priced at, with no week jitter and no corridor roll – so the figure a player reads
 *  before hiring is the figure the meter beside it is drawn from. What a week ACTUALLY cost is a
 *  question the Money screen and the week recap already answer off `financeWeeks`.
 *
 *  ⚠ Derived at snapshot time; persists nothing, bumps no schema. */
/** ⭐ WHAT THE NINE YEARS OF HER CHILDHOOD ADDED, as one of three keys – the second dimension of the
 *  coach's read (childhood prologue, phase 7; re-aimed from her arrival to her realisation by round
 *  40 #4). See `Snapshot.handoverBaseBand`.
 *
 *  ⚠ IT IS DECLARED HERE AND NOT BESIDE ITS DERIVATION, and the direction is invariant 1's: the
 *  engine imports the protocol and never the other way round, so a wire type belongs to the protocol
 *  even when only one engine function produces it – the same move `PrologueYear` made in phase 4.
 *
 *  ⚠ AND THEY ARE KEYS, NOT LABELS. Nothing renders these three strings; `src/prologue/handover.ts`
 *  looks the coach's sentence up by them. A lowercase key cannot be mistaken for a sentence, which
 *  is what keeps invariant 4 out of a snapshot field, and the union makes that copy table TOTAL. */
export type HandoverBaseBand = 'behind' | 'level' | 'ahead'

export interface HouseholdWeekly {
  /** everything that arrives in a week, in cents: `weeklyIncomeCents` (the parents' contribution,
   *  the savings interest, a kit retainer pro-rated and net of her cut). CASH ONLY since round 51 #6
   *  (13.10): the shelf's weekly valuation GAIN used to be added here and no longer is – the owner's
   *  ruling, see `shelfCents`. */
  incomeCents: number
  /** everything that leaves in a week, as a POSITIVE magnitude: the training bill (the coach and the
   *  court – `coachBilling.weeklyCents`, which is court time alone for a self-coached family) plus a
   *  hired masseur's salary, plus what the shelf costs to keep (`upkeepCents`, which is cash). CASH
   *  ONLY since round 51 #6 (13.10): the shelf's weekly valuation LOSS used to be added here and no
   *  longer is. */
  outgoingCents: number
  /** `incomeCents - outgoingCents`. Signed: a household spending more than it earns reads negative,
   *  which is most junior careers and is the truth of them. */
  netCents: number
  /** ⭐ THE SHELF'S OWN WEEK, signed – what the owned assets gain (positive) or lose (negative) in
   *  one more week of holding, 0 with nothing owned. His «и даже на магазин растянуть, т.к. там тоже
   *  есть и с доходностью инструменты и с расходом»: a deposit at +2% a year yields, a car at -9%
   *  costs, and a family holding both sees the net of the two.
   *
   *  ⚠⚠⚠ ROUND 51 #6 (13.10) – A MEMO, AND IN NONE OF THE THREE FIGURES ABOVE. THE OWNER, on the
   *  coaches screen: «вообще не должно его быть на экране тренеров, мы им не оперируем там никак, он
   *  только заблуждает». This USED to be inside `incomeCents` / `outgoingCents` (its positive part in
   *  the one, its negative part in the other – `FinanceWeek.kidShare`'s memo discipline), and a
   *  household whose houses were gaining on paper read «left over» while the cash was short. It is
   *  carried now so the engine's market tests can measure the shelf's week; NO screen reads it, and a
   *  consumer that adds it to a total has put the defect back.
   *
   *  ⚠ AND IT IS NOT CASH. A car's depreciation never leaves the wallet and a fund's growth never
   *  enters it – the value only becomes money on a sale. That is the whole reason it is out of the
   *  totals, and why it is deliberately NOT in `weeklyIncomeCents`, which is the coach market's
   *  affordability cap and must stay the money that really arrives. */
  shelfCents: number
  /** ⭐⭐ ROUND 29 #5, §3f – WHAT THE SHELF COSTS TO KEEP, as a POSITIVE magnitude, and unlike
   *  `shelfCents` THIS ONE IS CASH. A yacht's crew, berth, fuel, survey and insurance leave the
   *  wallet every week whether anybody sails or not, which is the whole argument for owning one
   *  being a statement rather than an investment.
   *
   *  ⚠⚠ IT IS ALREADY INSIDE `outgoingCents` – `shelfCents`' own discipline, in the same words: a
   *  consumer that adds it again has misread it. It is carried so the strip can NAME the bill.
   *
   *  ⚠ AND IT IS IN THIS TOTAL BY DESIGN RATHER THAN BESIDE IT. Round 28 #8 exists because the
   *  masseur's $525 was a real weekly cost the household block did not know about; a $23,080 yacht
   *  that bypassed the same total would be that defect again, larger. Zero for every family that
   *  owns nothing with an upkeep. */
  upkeepCents: number
  /** ⭐⭐ ROUND 29 PART FOUR P7 – WHAT THE MERCH BRAND BRINGS IN A WEEK, in cents, and it is CASH:
   *  `resolveBusinessIncome` banks exactly this figure each week it is positive. Follows FAME
   *  (world/fame.ts), never rank. Zero for every family that never started one.
   *
   *  ⚠⚠ ALREADY INSIDE `incomeCents` – `upkeepCents`' own discipline mirrored to the income side:
   *  a consumer that adds it again has misread it. Carried so the strip can NAME the line (round
   *  28 #8's law: a real weekly stream the household block does not know about is the defect). */
  merchCents: number
  /** ⭐⭐ ...AND WHAT THE ACADEMY'S DELIVERED STAGES BRING IN, same contract in every clause: cash,
   *  already inside `incomeCents`, carried so the strip can name it. Scales with the stages built
   *  and with reputation (seasons ended in band – «чем выше и дольше место – тем выше доход»).
   *  ⚠ NOT the scholarship: that is the academy SHE attends ('academy' category); this is the
   *  business HE built ('business'). Two facts, two names – the v44 lesson. */
  academyIncomeCents: number
}

export interface Snapshot {
  schemaVersion: number
  careerId: string
  seed: string
  week: number
  /** derived: detailed simulation starts at 14 */
  ageYears: number
  /** W4-SCHOOL – THE CAREER WEEK HER SCHOOL YEARS END, and the only school fact the UI is given.
   *
   *  ⚠ A WEEK AND NOT A BOOLEAN, and that is the whole reason it is shaped this way. Three surfaces
   *  ask about weeks that are not this one – the calendar's seven-week look-ahead, the Season
   *  screen's rows, the planner's future bookings – and a boolean captured at the current week would
   *  paint a lesson block on a week she will not be at school in. Every caller asks the same
   *  question: `w >= snap.schoolEndsWeek`.
   *
   *  DERIVED, never persisted: `schoolEndWeek(profile.birthMonth)`, a pure function of her birth
   *  month, so a save from any version answers it the moment it is loaded and nothing can drift out
   *  of step with `world.week`. */
  schoolEndsWeek: number
  /** ⭐⭐⭐ ROUND 24 #5 – THE WEEK SHE LEAVES FOR COLLEGE, or null when no departure is in front of
   *  her. Non-null in exactly two states, and it is the same fact in both: while the fork is OPEN it
   *  is the prospective `nextAcademicYearStart(askedWeek)` (what the college answer would book – the
   *  dialog prints it), and through the HOLD (college answered, not yet enrolled) it is the booked
   *  `fork.departsWeek` (the calendar's look-ahead marks it). Null once she enrols, on every other
   *  fork answer, and behind any latched ending – a voided reservation never resurfaces.
   *
   *  DERIVED, never persisted as its own field: `toSnapshot` reads the fork. A week and not a
   *  boolean, `schoolEndsWeek`'s own reason one line up – the look-ahead asks about weeks that are
   *  not this one. */
  collegeDepartsWeek: number | null
  /** ⭐ AD STEP 2 (the-face-and-the-court.md §4a) – EVERY RUNNING ENDORSEMENT'S SHOOT WEEKS, one
   *  row per live deal, empty when none is in force this week. The calendar look-ahead marks them
   *  the way it marks the college departure – a decision already made, visible before it arrives –
   *  and the brand rides along so a row can say WHOSE shoot a week is without the UI re-deriving a
   *  deal.
   *
   *  ⚠ PLURAL SINCE ROUND 29 PART FOUR P6 (it was `adShoot`, one deal's row): the portfolio runs
   *  several deals at once and each names its own weeks. DERIVED, never persisted: `toSnapshot`
   *  reads each live deal's own frozen terms (`activeAdDeals`), so the markers and the recovery the
   *  engine actually charges can never name different weeks. Weeks are absolute career weeks,
   *  `weekLabel`'s own unit. */
  adShoots: { brand: string; weeks: number[] }[]
  /** ⭐⭐ ROUND 29 PART FOUR P6/§8 – THE ADVERTISING PORTFOLIO, AS THE SHELF THE OWNER DESCRIBED:
   *  one row per category in shelf order, filled or empty, with the live deal named. `filled` rows
   *  carry the deal's own frozen numbers; `open` rows carry the cheque her CURRENT band would be
   *  written at, so the surface can say what an empty slot is worth today; `closed` rows carry the
   *  standing (or, for the capstone, the seasons-in-top-10 tenure) still needed. The capstone row
   *  is last and appears once any professional band is open, so the shelf always shows where the
   *  ladder ends.
   *
   *  DERIVED at snapshot time from the offers and the catalogue – the screen prices nothing and
   *  re-derives no gate, the same rule every other derived block on this snapshot keeps. Empty
   *  before her eighteenth birthday: there is no shelf to show a junior. */
  adPortfolio: AdPortfolioRow[]
  /** ⭐⭐ ROUND 29 PART FOUR P7/P8 – HOW KNOWN SHE IS, 0–100: the fame stock of
   *  docs/specs/fame-and-the-shoots-2026-08.md, first shipped here. AN ACCOUNTED FOLD, NEVER A
   *  ROLL – results the world noticed set the floor, the shoot weeks she has lived multiply it,
   *  and everything decays slowly (world/fame.ts; zero draws, nothing persisted).
   *
   *  A WHOLE NUMBER, rounded ONCE by `toSnapshot` – `condition`'s own boundary rule («у
   *  пользователя целые в интерфейсе»). Surfaced modestly where the sponsors live (the Bills
   *  portfolio card) and read by exactly one income line today (merch); the fame-gated advertising
   *  ladder of the spec's §4 is a later wave, deliberately. */
  fame: number
  fundsCents: number
  profile: PlayerProfile
  plan: WeekPlan
  /** v47 – HOW MANY SESSIONS ONE DAY MAY HOLD in the week the plan is about to be lived in: 1 on an
   *  ordinary school day, 2 on a day with no school (docs/specs/training-dials.md §3). THE PLAN TAB'S
   *  CAPACITY DOTS READ THIS, so the limit is visible before he bumps into it rather than arriving as
   *  a refusal.
   *
   *  DERIVED, never persisted, and carried as data for the reason `CalendarWeek.schoolOver` is: the
   *  screen may not ask the engine, and `summerBlockWeek` is not a predicate it could re-derive – it
   *  refuses on an injury, a booked family week, a tournament and a rested knock as well as on the
   *  calendar. It is the capacity of `week + 1`, the week the main button plays. */
  planDayCapacity: number
  /** the kid's per-week condition 0..100 (100 = fresh); fatigue is the derived 100 - condition
   *  (Season-Life slice B, schema v12).
   *
   *  ⭐⭐ A WHOLE NUMBER, ALWAYS – rounded ONCE by `toSnapshot` (the long goodbye §4a, owner 26.08:
   *  «у нас в логике могут быть дробные числа – это окей, а у пользователя целые в интерфейсе»).
   *  `world.condition` behind it is FRACTIONAL in the professional era, because the recovery a rest
   *  week returns fades with her body from 29 on. No screen may round this again: the boundary owns
   *  the decision, and `tests/condition-boundary.test.ts` is the ratchet that says so. */
  condition: number
  /** the kid's active injury, or null when healthy. Always null in slice B (Slice C populates it).
   *  ⚠ `InjuryView`, NOT `SnapshotInjury`, SINCE ROUND 41 #19: the wire carries one derived number
   *  (`expectedWeeks`, the masseur's forward cadence) that the SAVE must never hold, and the two
   *  types are what keeps that a compiler fact rather than a promise. `WorldState.injury` stays the
   *  persisted shape. */
  injury: InjuryView | null
  /** ⭐ R2-02 – WHAT THAT INJURY DID, as facts rather than as sentences: the door it came in by, the
   *  entries the layoff cancelled, the ones it stranded, and the money that came back. Non-null on
   *  exactly the weeks `injury` is. The dialog that renders it is a FORMATTER: it parses no feed
   *  prose for anything it shows, so re-wording a news line can no longer silence a report. */
  injuryReport: InjuryReport | null
  /** whether physio recovery is active (its cost lever is billed in Slice C; in B this just
   *  reflects/sets the flag, default = every coach tier but self-coached). */
  physioActive: boolean
  /** v59, the travelling team step 1: is the masseur on the payroll. Suspends (does not cancel) at
   *  college and on booked family weeks – the coach's own stand-down pair. */
  masseurHired: boolean
  /** ...whether the hire is even on offer – her first counting W-series result opens the door
   *  (`masseurUnlocked`, the professional table's own one-way latch). The card locks with
   *  `MASSEUR_LOCKED_DETAIL` until this is true, so the disabled state and the refused click can
   *  never tell two stories. */
  masseurUnlocked: boolean // ⚖ 19.12 r54 step 2: ALWAYS true now (the gate is open from day one); the key stays – the wire is pinned
  /** ...the weekly bill at the family's chosen rung, in cents – a FLAT contract per rung (sessions
   *  × the professional session rate, no corridor, no jitter), so the card's quote IS the ledger's
   *  row. */
  masseurSalaryCents: number
  /** ⭐⭐ ROUND 43 #4 – WHAT ONE SESSION COSTS **THIS CAREER**, in cents. `ECONOMY.masseur
   *  .perSessionCents` is the OPENING price now and no longer the price: the masseur asks for a
   *  rise once a year on the payroll, so a career six years in is paying more per session than a
   *  career that hired him last week (`masseurSessionCents`, engine/world/masseur.ts).
   *
   *  ⚠⚠ IT IS ON THE SNAPSHOT BECAUSE THE SEAT'S CARD PRICES ITS OWN RUNGS. The three rung labels
   *  read `sessions × the rate`, and a screen that read the constant instead would quote the entry
   *  rung at the price the family stopped paying years ago while the ledger charged the real one –
   *  and the card's own doctrine is that its quote IS the ledger's row. DERIVED, never persisted:
   *  the save holds the employment history the rate is read off, not the rate. */
  masseurPerSessionCents: number
  /** ⭐ v59 step 2 – THE DIAL (the owner's own idea): sessions a week on the table, one of the
   *  `ECONOMY.masseur.rungs` sessions values (2 / 4 / 7). The bill, the rehab cadence and the
   *  condition bonus all follow the rung. */
  masseurSessionsPerWeek: number
  /** ...and THE TRAVEL STANCE (step 2, ruling Б: «массажист ездит») – the coach's
   *  `coachOnEventWeeks` pattern for the next seat: default off, the switch buys one more fare on
   *  every trip to a paying rung, and the fare buys table work between rounds (the strain relief at
   *  finalize). */
  masseurTravels: boolean
  /** What the booked trips would cost the masseur's seat – priced with the stance forced ON (the
   *  coach billing's as-if rule: a price the switch's row quotes must not change when the switch is
   *  flipped), summed over the entries currently held at paying rungs. */
  masseurTravelFareCents: number
  /** ...over how many booked trips. */
  masseurTravelTrips: number
  /** ⭐ THE MASSEUR'S OWN ROOM NOTE (the plan's §4 law): one plain sentence that says what his
   *  hands did lately – the rehab he is working, the layoff that ended early, the quiet weeks –
   *  quoting no figure, '' when nobody is hired. See `masseurRoomNote`. */
  masseurNote: string
  /** ⭐ ROUND 53 STEP 2 – what letting the masseur go would do to the running layoff and which entries it
   *  would withdraw. ABSENT unless a masseur is hired, she is injured and his cadence saves weeks. */
  masseurRelease?: MasseurReleaseView
  /** ⭐⭐⭐ v80, WAVE F2 – is the THIRD salaried seat on the payroll (the hitting partner). The
   *  masseur's flag two seats over, and the same stand-down pair behind it – suspends (does not
   *  cancel) at college and on booked family weeks – PLUS one the other two do not have: a partner
   *  who does not travel stands down on a week she is away at an event, which is the whole of what
   *  his travel switch buys. */
  sparringHired: boolean
  /** ...whether the hire is even on offer – the SAME one-way door the other two seats use (her
   *  first counting W-series result). The card locks with `SPARRING_LOCKED_DETAIL` until this is
   *  true, so the disabled state and the refused click can never tell two stories (R10-16). */
  sparringUnlocked: boolean // ⚖ 19.12 r54 step 2: ALWAYS true now (the gate is open from day one); the key stays – the wire is pinned
  /** ⭐⭐ ...AND WHETHER THE ARRANGEMENT IS STANDING DOWN THIS WEEK – hired, but the college freeze or
   *  a booked family week has suspended it, so no salary is charged and no rust is cut. The owner's
   *  17.09 copy review named this as a state the card was missing, and it was: the engine has had it
   *  since the seat shipped and no screen said a word about it, so a family at a university watched a
   *  salaried seat quietly charge nothing and were told neither half of that.
   *  ⚠ THE AWAY-WEEK STAND-DOWN IS NOT IN THIS FLAG – see `sparringStoodDown` for why (it is what the
   *  travel switch sells rather than a suspension, and it needs a fact a snapshot cannot honestly
   *  hold). */
  sparringStoodDown: boolean
  /** ...the weekly bill at the family's chosen rung, in cents – a FLAT contract per rung, no
   *  corridor, no jitter, no draw, so the card's quote IS the ledger's row. */
  sparringSalaryCents: number
  /** ⭐⭐⭐ ROUND 45 #3 – WHAT EACH OF THE THREE RUNGS COSTS A WEEK **THIS CAREER**, in cents, index = rung (the
   *  index `sparringRung` holds). `ECONOMY.sparring.rungs[n].weeklyCents` is the OPENING price now and no
   *  longer the price: once the family has granted the hitting partner's yearly raise request all three rungs
   *  drift together, and the dial must quote what choosing each would bill – never the flat constant.
   *
   *  ⚠ DERIVED BY THE BILL'S OWN FUNCTION (`sparringRungWeeklyCents`, which `sparringWeeklyCents` shares),
   *  so the row for the rung he is on is the headline above and both are the ledger's row. A screen that
   *  re-derived the drift would be the parity class. */
  sparringRungSalaryCents: number[]
  /** ⭐ ROUND 53 №1 – IS THE TOP RUNG ON THE MARKET THIS WEEK (`sparringTopRungCents` is not null): a hired coach
   *  whose week carries it at 60% (docs/specs/coach-pay-ladder-2026-10.md §3.2). The dial shows two rungs when false. */
  sparringTopRungOffered: boolean
  /** ⭐ THE ROSTER DIAL – which of the three hits with her: an INDEX into `ECONOMY.sparring.rungs`
   *  (0 a college hitter · 1 a journeyman pro · 2 a top-100 partner), the psychologist's kind of dial
   *  and not the masseur's count. */
  sparringRung: number
  /** ...AND THE TRAVEL STANCE, the owner's 15.09 override («у остальных есть галочка "ездит"»).
   *  Default OFF, and here that default is a MEASUREMENT: round 42 #48 priced the switch at 10.6% of
   *  the rust for $60,604 a season, so staying home is the shape a junior career buys. */
  sparringTravels: boolean
  /** What the booked trips would cost his seat – priced with the stance forced ON (the coach
   *  billing's as-if rule: a price the switch's row quotes must not change when the switch is
   *  flipped), summed over the entries currently held at paying rungs. */
  sparringTravelFareCents: number
  /** ...over how many booked trips. */
  sparringTravelTrips: number
  /** ⭐ v76, the psychologist's year (wave 5 T2): is the SECOND salaried seat on the payroll. The
   *  masseur's flag one seat over, and the same stand-down pair behind it – suspends (does not
   *  cancel) at college and on booked family weeks. */
  psychologistHired: boolean
  /** ...whether the hire is even on offer – the SAME one-way door as the masseur's (the
   *  travelling-team §2 ruled table: both seats unlock with the professional career). The card locks
   *  with `PSYCHOLOGIST_LOCKED_DETAIL` until this is true, so the disabled state and the refused
   *  click can never tell two stories. */
  psychologistUnlocked: boolean // ⚖ 19.12 r54 step 2: ALWAYS true now (the gate is open from day one); the key stays – the wire is pinned
  /** ...the weekly retainer at the family's chosen rung, in cents. FLAT, and with nothing to
   *  multiply it by: one session a week at every rung, so the person's retainer IS the week (the
   *  spec's «the rung buys WHO comes to the call»). The card's quote IS the ledger's row. */
  psychologistSalaryCents: number
  /** ⭐⭐⭐ ROUND 45 #3 – WHAT EACH OF THE THREE RUNGS COSTS A WEEK **THIS CAREER**, in cents, index = rung (the
   *  index `psychologistRung` holds). `ECONOMY.psychologist.rungs[n].salaryCents` is the OPENING price now
   *  and no longer the price: once the family has granted the psychologist's yearly raise request all three
   *  rungs drift together, and the dial must quote what choosing each would bill – never the flat constant.
   *
   *  ⚠ DERIVED BY THE BILL'S OWN FUNCTION (`psychologistRungWeeklyCents`, which `psychologistWeeklyCents`
   *  shares), so the row for the rung she is on is the headline above and both are the ledger's row. A
   *  screen that re-derived the drift would be the parity class. */
  psychologistRungSalaryCents: number[]
  /** ⭐ THE ROSTER DIAL – which of the three takes the call: an INDEX into
   *  `ECONOMY.psychologist.rungs` (0 counsellor · 1 sport psychologist · 2 tour-grade), NOT a
   *  quantity. That is the whole difference from `masseurSessionsPerWeek` above, which is a count. */
  psychologistRung: number
  /** ⭐⭐ v76 T3 – WHAT THE SEAT IS WORKING ON THIS YEAR, or null while nobody has picked.
   *
   *  ⚠⚠ IT ARRIVED IN T3 AND NOT IN T2, AND A SHIPPED GATE DECIDED THAT. The wave-5 brief lists it
   *  among T2's snapshot fields and T2 was written that way – then E-07's contract test («a Snapshot
   *  member with no reader is a promise to the UI that nothing collects») went red on exactly one
   *  name: this one. The focus ROW on the staff card is T3's, so this is the commit where the field
   *  arrives WITH its reader, which is this repo's own rule and the same call `spiritShock` got one
   *  wave down. The note that stood here through T2 said exactly that would happen; it is kept as
   *  this paragraph because it turned out to be right. */
  psychologistFocus: PsyFocus | null
  /** ...WHICH OF THE FOUR THE ENGINE WOULD ACCEPT THIS WEEK. `[]` means the row is closed outright
   *  (she declines, or the year is already running); a shorter list than four means one option is
   *  closed on its own (`'herself'` needs her readiness at any age).
   *
   *  ⚠⚠ IT IS ON THE WIRE BECAUSE THE CARD MAY NOT DERIVE IT, and that is the FOG LAW rather than a
   *  convenience: both consent gates read the BOND BAND, and `bond` may never cross to the UI as a
   *  number or as a band (`lifeBeatPrompt`'s own note below). So the engine answers the only question
   *  the screen has – which buttons are live – and keeps the reason to itself. Derived per snapshot
   *  from `psychologistFocusOpen`, which is the very function the command's refusal is written from,
   *  so a disabled option and a refused click cannot tell two stories (R10-16). */
  psychologistFocusOpen: PsyFocus[]
  /** ...AND THE SENTENCE FOR WHATEVER IS CLOSED, `''` when all four are open. Literally the string
   *  `setPsychologistFocus` throws (`psychologistFocusDetailOf`), never a second wording of it: the
   *  R10-16 one-story doctrine, the same shape `PSYCHOLOGIST_LOCKED_DETAIL` has for the lock above –
   *  except that this one is DERIVED rather than a constant, because which of the three sentences
   *  applies is a fact about the week and the bond. Every one of them is a DRAFT (invariant 4). */
  psychologistFocusDetail: string
  /** W4 – THE UNANSWERED KNOCK, or null. Non-null on exactly the weeks a decision is outstanding
   *  (`knock.choice === null`), which is the same condition `advanceWeeks` blocks on – so the dialog
   *  and the engine can never disagree about whether the career is waiting for him.
   *
   *  DERIVED, not the persisted `Knock`: the copy is assembled per snapshot (buildKnockPrompt) and
   *  the state it is assembled from lives on the world. Once he answers, this goes null while the
   *  knock itself stays live for its weeks – there is nothing left to ask. */
  knockPrompt: KnockPrompt | null
  /** ⭐ v48 – HER BIRTHDAY, AND THE QUESTION IT ASKS. Non-null on exactly the weeks a birthday is
   *  waiting to be answered, which is the same condition `advanceWeeks` blocks on – so the dialog and
   *  the engine can never disagree about whether the career is waiting for him.
   *
   *  DERIVED, not persisted: assembled per snapshot (buildBirthdayPrompt) off the birth date and the
   *  record. Once he answers, the row appears in `birthdays` and this goes null. */
  birthdayPrompt: BirthdayPrompt | null
  /** ⭐⭐ v73 – THE LIFE BEAT WAITING TO BE ANSWERED, or null. DERIVED per snapshot from the first
   *  `lifeLog` row whose `answer` is null (`buildLifeBeatPrompt`), exactly as `birthdayPrompt` is
   *  assembled rather than stored – so the copy is the engine's and the dialog owns no sentence.
   *
   *  ⚠ THE FOG LAW REACHES THIS FIELD. `spirit` and `bond` colour which beat fires and what she
   *  wants, and neither may cross to the UI as a number: nothing here carries one, and no component
   *  prints one. */
  lifeBeatPrompt: LifeBeatPrompt | null
  /** ⭐⭐⭐ v74 T15 – SHE CAME BY WITH SOMETHING SMALL, AND THE WEEK DID NOT STOP FOR IT
   *  (who-she-is §5b's «SOFT BLOCK CONCRETIZED» amendment). Non-null while a tier-1 row is inside
   *  its three-week window and unanswered; it carries the Home card's line AND the prompt that card
   *  opens, because they are one state.
   *
   *  ⚠⚠ THE CONTRAST WITH THE FIELD ABOVE IS THE WHOLE OF THE FEATURE. `lifeBeatPrompt` is non-null
   *  exactly when the engine has REFUSED to tick; this one is non-null on a week that ticks on
   *  regardless, so a surface must never treat it as a stop, and `blockingOverlay` deliberately does
   *  not read it. The dialog it opens is the same `LifeBeatDialog` on the same prompt contract –
   *  modal only because the player chose to listen.
   *
   *  DERIVED, not persisted (`buildSoftBeatInvite`): the row is in `lifeLog`, and whether it is still
   *  live is `week − row.week` against `ECONOMY.life.smallTalkTtlWeeks`, computed per snapshot. After
   *  the window this goes null and the ROW stays – answered, or the honest record that she came and
   *  it went unasked. */
  softBeat: SoftBeatInvite | null
  /** ⭐⭐ ROUND 46 #11c – THE WEDDING OR THE BIRTH THAT LANDED THIS WEEK, as the full-screen moment's own
   *  payload, or null on every other week. Derived (`lifeMomentOf`), never stored. */
  lifeMoment: LifeMoment | null
  /** ⭐ ROUND 46 #11b – THE WEEK AN ANNOUNCED WEDDING LANDS (`upcomingWeddingWeek`), or null: the calendar's
   *  mark reads this and restates nothing. */
  weddingWeek: number | null
  /** ⭐ v92 (SUCCESSION S1) – THE CALENDAR YEAR SEASON 0 OPENED IN: `world.startYear`, handed over as a plain number
   *  so a screen can ask `shared/dates` the same question the engine does (every formatter there takes it as its
   *  optional last argument). 2031 for every career born before the succession wave. DERIVED – the world owns it
   *  and this is its one reading. The UI's own call sites still format against the default and are the follow-up;
   *  this field is what they will be fed. */
  startYear: number
  /** ⭐ SUCCESSION S2d – DOES THIS CAREER CARRY A MOTHER'S ALBUM: true on a generation-2 world whose `legacy` block holds the finished book, false on every
   *  other career (every career the game created before the succession wave included). DERIVED off `engine/world/heirloom.ts`'s one reading – the world
   *  owns the book and this is its ONE-BIT view, so the book itself (1 to 9 KB) never rides the weekly snapshot: the album screen draws its control off
   *  this flag and asks for the book once, with the `heirloomAlbum` query, when that control is pressed. */
  hasHeirloom: boolean
  /** ⭐ r51 №5 (13.10) – WHAT A DYNASTY CAREER REALLY OPENED WITH, in cents: `world.legacy.savingsSliceCents`, the grant the career was handed (the band's base times her
   *  mother's multiplier, the childhood's deduction on it). The Money screen's starting-budget line quotes THIS and not the tier's base, which a daughter of a held
   *  champion never held. ABSENT on a career with no legacy block – the line then quotes the tier base, as it always did. DERIVED (class b) off the
   *  persisted block and persisted on the snapshot nowhere.
   *  ⚠ THE KEY IS ABSENT – NOT `null`, NOT `undefined` – ON A CAREER WITH NO LEGACY BLOCK. Measured both ways on 13.10: a `null` moves the L3-7 twin's JSON digest of every
   *  career in the corpus (a linux one that cannot be regenerated on a Mac included), and a key that is always present with no value breaks D-07's per-key size census
   *  (`JSON.stringify(undefined)` is `undefined`). So the wire carries the keys every career carries, and this one more on a dynasty career. */
  openingFundsCents?: number
  /** ⭐ r54 STEP 5 (19.12) – WHICH SEATS HER MOTHER HAD (`dynasty.motherCareer.hadMasseur | hadPsychologist`): the masseur's and the psychologist's cards each carry one line addressed to the parent. ABSENT – the key – unless a dynasty career's mother had at least one (D-07's census, as `openingFundsCents`). Derived, no save key. */
  motherSeats?: { masseur: boolean; psychologist: boolean }
  /** ⭐ ROUND 46 #22 – IS THE DEV LIFE-EVENT BOOST ON in the worker right now. Transient, never saved: the More
   *  screen's switch shows the worker's own state rather than a belief of its own. */
  devLifeBoost: boolean
  /** ⭐⭐⭐ v85 T10 – **WHICH PREGNANCY PAINTING HER PORTRAIT WEARS THIS WEEK**, or null on every
   *  week of every career that is not inside one. The two portrait surfaces (`useKidEmotion`) read
   *  it; nothing else does.
   *
   *  ⚠⚠ IT IS THE **ANSWER** AND NOT THE RECORD, AND THAT IS THE SHAPE DECISION T10 WAS ASKED TO
   *  MAKE. `PregnancyState` was kept OFF the wire on purpose (T1, quoting `spiritShock`'s own
   *  argument: «a wire field belongs to the task that has the READER»), and this is that task. The
   *  record has six fields – the carrying episode, the announcement, the pause, the due date, the
   *  parent's support grade and the frozen rank – and the UI has ONE question: which picture. So the
   *  wire carries a three-state answer and not two dates:
   *
   *    * it is the SMALLEST thing that answers it. Two numbers (`announcedWeek`, `dueWeek`) would
   *      also work, and would additionally hand every surface in the app a COUNTDOWN TO THE BIRTH –
   *      a date this wave deliberately tells the player nowhere (`PAUSE_EVENT` «names no return»,
   *      `BIRTH_EVENT` «names no date», and rule 4 forbids a figure on a life card). A field that
   *      cannot be arithmetic cannot become a due-date ticker by accident;
   *    * it says nothing the FOG LAW would mind: no `support` grade, no rank, no episode id, no
   *      marriage. A mid-pregnancy divorce is ordinary life (§0's decoupling ruling) and this field
   *      reads identically on both sides of one, because it never knew about him;
   *    * and it is `heroEmotion`'s own precedent one type over – the ENGINE names a painting, the UI
   *      builds the URL. `pregnancyFaceAt` (shared/avatarEmotion.ts) is the one spelling of the
   *      window, so the engine and a test cannot come apart about which week wears which.
   *
   *  ⚠ NULL AGAIN FROM THE BIRTH WEEK ON, not from the record being cleared: `world.pregnancy`
   *  outlives `dueWeek` by up to `decisionWeeksAfterBirth` weeks, and the predicate closes the window
   *  at the birth. §2 T10's «after the birth, the standing stage rules resume untouched», as one
   *  comparison. */
  pregnancyFace: PregnancyFace | null
  /** ⭐⭐ ROUND 29 #3 – THE SHOOT ON A TOURNAMENT WEEK, AND THE FOUR ANSWERS TO IT. Non-null on
   *  exactly the weeks `shootClashOpen` is true, which is the predicate `advanceWeeks` blocks on –
   *  so the dialog cannot be missing on a week the engine has refused to tick. Same contract as
   *  `knockPrompt` and `birthdayPrompt` above, same reason.
   *
   *  DERIVED, not persisted: assembled per snapshot (`buildShootClashPrompt`) off the signed deal's
   *  own named weeks and her entries. What IS persisted is only the latch for «do both»
   *  (`WorldState.shootClashAccepted`), which is optional and moves no schema. */
  shootClash: ShootClashPrompt | null
  /** ⭐ round-18 #8 – THE TOUR'S COMMITMENT RULES, EXPLAINED THE FIRST TIME THEY BIND HER. Non-null on
   *  every week `mandatoryBindsRank` is true; the shell shows it ONCE per career and then never again
   *  (a per-career localStorage watermark, exactly like the injury report's). See `TourBriefing`. */
  tourBriefing: TourBriefing | null
  /** W4: the knock that is LIVE this week, decided or not – what the week is being spent under.
   *  Null on a week with nothing wrong. The UI reads `choice` off this to say "resting the ankle"
   *  rather than re-deriving anything. */
  knock: Knock | null
  /** most recent 60 events, chronological (oldest first) */
  events: WorldEvent[]
  /** category-accurate spending/income over the full retained finance history (survives the
   *  60-event cap). window12w = last 12 weeks; season = the current 52-week season block;
   *  weekly12 = the SAME 12 weeks kept week-by-week, for the Home budget card's chart (a fold
   *  cannot be un-folded, so the shape over time has to be carried separately). */
  finance: { window12w: FinanceWindow; season: FinanceWindow; weekly12: FinanceWeekPoint[] }
  /** most recent financial transactions (amountCents present), id-ascending, up to 50 –
   *  independent of the mixed 60-event `events` cap so the ledger isn't starved by news. */
  financialEvents: WorldEvent[]
  /** scheduled events over the next 8 weeks, with entry state */
  upcoming: UpcomingEvent[]
  /** ...and how much tennis is left in the WHOLE season, by rung - the planning counter. See
   *  `seasonSupply` in world.ts for what "available" means and why this is not a longer `upcoming`. */
  seasonSupply: SeasonSupply
  /** R12-15/R12-3: the engine's verdict on the entered event for `week + 1` – the week the sticky
   *  bar's button is about to play – or null when nothing is entered there. See ArrivalPreview. */
  arrival: ArrivalPreview | null
  /** the ITF annual entry cap for the CURRENT season – what the Home tier ladder needs to tell
   *  "capped for the year" apart from "locked on points" and "nothing scheduled". Derived at
   *  snapshot time from the persisted ledger, so it persists nothing of its own. */
  entryCap: EntryCapUsage
  /** THE PRO AER allowance for the CURRENT season (W2-LADDER §5, schema v36's `proEntryWeeks`
   *  behind it) – the junior cap's exact parallel one table up, never merged: the WTA age rule is
   *  "separate from and additional to" the ITF junior one, so a sixteen-year-old holds both
   *  budgets at once. The planner's «Pro entries this season: N of M» line and the W rungs'
   *  "capped" tier state both read THIS, and unlimited seasons read as
   *  `limit: Number.MAX_SAFE_INTEGER` exactly as the junior field does at 17+. */
  proEntryCap: EntryCapUsage
  /** the engine's own per-tier entry verdict - see TierOpenMap */
  tierOpen: TierOpenMap
  /** ...AND WHICH OF THE OPEN ONES SHE HAS ALREADY PASSED (`hasOutgrown`, 06.08). Since the lower
   *  bound stopped refusing, `tierOpen` alone can no longer tell a working rung from one she has
   *  outgrown – they are both `true` – and the two are a completely different sentence on a screen.
   *  ⚠ IT IS NOT A LOCK AND NO SURFACE MAY DRAW IT AS ONE: it is the ladder's own "she is past this
   *  level", and the reason the feed's per-week pick can lead with the more relevant rung.
   *  Derived at snapshot time, persists nothing, and every rung it is true of is a rung she may
   *  still enter. */
  tierOutgrown: TierOpenMap
  /** THE ACCEPTANCE LIST, AS A POSITION, per rung that has one – `acceptanceRank(world, tier)`, absent
   *  for every rung that gates on points instead.
   *
   *  ⚠ IT IS HERE SO THE LOCKED PLAQUE CAN SAY WHEN THE RUNG OPENS (31.07, the owner: «когда
   *  открываются турниры разных типов? Что-то раньше было в интерфейсе видно и понятно, а теперь не
   *  очень»). J60 and J300 gate on her ITF rank position, so their `enterPointBand` is `[0, MAX]` and
   *  every surface that read a band to explain them said either nothing or "0+". The number cannot be
   *  written down in the UI either: it is `enterPct × (cohort + 1)`, so it moves with a re-picked
   *  acceptance list AND with the population – the illustrative "top 50" that used to sit in a comment
   *  was stale by two re-pins when it was found. Derived at snapshot time, persists nothing. */
  tierAcceptance: Partial<Record<TierId, number>>
  /** ⭐⭐ WHY A RUNG IS SHUT, IN THE ENGINE'S OWN WORDS (PR-09 / TB-05, 19.08). Present only for a
   *  rung the engine refuses; ABSENT means open, so this map never restates `tierOpen`.
   *
   *  ⚠ IT EXISTS BECAUSE THE UI USED TO REBUILD THE REASON. `tierOpen` has answered "may she" since
   *  W2-LADDER, but not "why not" - so `composables/tierState.ts` kept its own age gate, its own
   *  point band and its own copy of `entryBandTrack` to produce the sentence. That is the "two sides
   *  asking different functions about one question" class, and it has shipped as a defect four times
   *  (the wild cards, the age gates, the bench pre-filter, and a W15 reading "68 / 120 international
   *  pts" while the engine held it open).
   *
   *  ⚠ THE SAME FIELDS AN EVENT'S REFUSAL ALREADY CARRIES, deliberately - `ineligibleReason` and its
   *  numbers, one shape for both scopes, so a card and a tournament row explain a refusal the same
   *  way. What is NOT here is anything already on the Snapshot: `outgrown` is `tierOutgrown`, open is
   *  `tierOpen`, and duplicating either would be this proposal's own defect.
   *
   *  ⚠ IT IS THE RUNG'S BASELINE, not a promise about any one tournament: computed with no per-event
   *  door (`tierVerdict`'s `id: null`). The home wild card, the alternates list and the reserved
   *  junior place can only ever ADMIT, so a named event may be MORE permissive than this and never
   *  less. Derived at snapshot time, persists nothing. */
  tierRefusal: Partial<Record<TierId, TierRefusal>>
  /** ⚠ `onRampCleared` STOOD HERE UNTIL E-07 (05.09 engine review) AND ITS OWN DOC RECORDED THE
   *  DRIFT WITHOUT NOTICING IT. R15-9 surfaced the v34 latches read-only; W2-LADDER §4 then had the
   *  calendar derive its pair from `tierOpen` instead ("the on-ramp rungs' openness IS the latch",
   *  `composables/tierState.ts`), and the sentence left behind – "Still surfaced: the pure UI reads
   *  them for context" – had stopped being true: no screen, store, composable or viz module named
   *  it. A member of this interface is a promise to the UI, and an unread one is a promise nothing
   *  collects, rebuilt into every snapshot after every command. The v34 WorldState field is
   *  untouched and `world/ladder.ts` still reads it; only the wire copy is gone. Put it back in one
   *  line if a screen wants it – and `tests/snapshot-contract.test.ts` now fails on the next member
   *  that goes unread. */
  /** WHO SHE TRAINS WITH (v23): the roster coach's id, or null for the parent on the court. */
  coachId: string | null
  /** ⭐⭐ ROUND 52 (14.10) – HOW SHE FEELS ABOUT THE COACH SHE HAS: one of six steps, never a number (`CoachFeel`). The owner: «ребенок может намекать, что ей
   *  ок, норм или вообще не ок с этим тренером, чтобы у игрока была какая-то обратная связь от ребенка для принятия решения в случае если химия не растет или
   *  незаметно». DERIVED (class b) at snapshot time by `engine/world/coachFeel.ts` from the pair's affinity, its level and the stint's age – no save key, no
   *  schema move, zero MAIN draws. The step is the UI's to word; this wave ships ids and no copy.
   *  ⚠ THE KEY IS ABSENT – NOT `null`, NOT `undefined` – WHEN NOBODY IS EMPLOYED (the parent on the court has no coach to feel anything about; `openingFundsCents`
   *  above has the measurement: a `null` moves every L3-7 twin digest and an always-present key with no value breaks D-07's byte census). */
  coachFeel?: CoachFeel
  /** THE COACH MARKET (screen T): every coach, priced and read for her. Derived, never stored. */
  coachMarket: CoachMarketRow[]
  /** What the coach costs, weekly and over the coming year.
   *
   *  ⚠ ONE SEASON FIGURE SINCE 08.08, not the OFF/ON pair. The retainer is charged on every week the
   *  coach is not stood down - which is no longer a question the tournament calendar answers - so
   *  there is nothing left to compare. See `coachWorksThisWeek`. */
  coachBilling: {
    /** ⭐ ROUND-21 #2: does he TRAVEL with her. A persisted stance, and since this wave a LIVE one –
     *  the row on screen T sets it, the till charges a second fare for it, and the flow, the
     *  commentary and the week's story all say when he came. */
    onEventWeeks: boolean
    /** ⭐ v49: ...and to the rungs that pay her nothing too – the NESTED half of the stance, and the
     *  one the bench says can end a career in the junior years. Only meaningful while `onEventWeeks`
     *  is on, which is how screen T draws it: a second and more expensive choice, not a second row. */
    onJuniorEvents: boolean
    weeklyCents: number
    /** ⭐⭐ U-03 (05.09 review): the week's real spread, and what the week is made of. Two screens
     *  used to compute both for themselves out of `seed` - see the note on `coachBilling` in
     *  `engine/world/coachMarket.ts` for the drift that cost, and why they are projected now.
     *  `split.totalCents === weeklyCents` by construction. */
    weekRangeCents: [number, number]
    split: { totalCents: number; coachCents: number; facilityCents: number }
    /** ⭐ r54 step 8 – her mother's courts: the whole-percent share off the court half while she is a junior
     *  (`herCourtsDiscount`). ABSENT when zero, so a career without it has a byte-identical wire. */
    herCourtsPct?: number
    /** weeks of the season she is entered for – the season she is in, or the one just finished */
    eventWeeks: number
    /** weeks of the coming year the retainer is actually charged for */
    billedWeeks: number
    seasonCents: number
    /** ⭐ ROUND-21 #2: what the second seat would add over the trips he WOULD BE ON this season, in
     *  cents. Priced whether the switch is on or off – it is the price of the decision, not a
     *  receipt. 0 for a self-coached family (nobody to send) and 0 with nothing booked.
     *  ⚠ GROSS since 15.08: the support pays for HER seat and never for his, so this is the full
     *  fare. It is read out of `coachTravelFareFor` itself, which is what stops the row on screen T
     *  and the line on the till quoting different money. */
    travelFareCents: number
    /** ...and how many trips that figure covers, so the screen never prints a total with nothing to
     *  divide it by. Trips he would be ON – which is fewer than she has booked whenever the rungs on
     *  her card are ones he is not sent to. */
    travelTrips: number
    /** ⭐ 15.08: what HER seats cost over those same trips, net of every cover. Equal to
     *  `travelFareCents` for a family paying full price, and SMALLER for one holding a scholarship or
     *  a brand's travel share – which is precisely the case where "twice the fare" stopped being
     *  true and the screen has to print both figures instead. */
    travelHerFareCents: number
    /** ⭐ v49: what opening junior travel would add on top, and over how many further trips. Disjoint
     *  from `travelFareCents` by construction – a rung either pays prize money or it does not. */
    travelJuniorCents: number
    travelJuniorTrips: number
    /** ⭐ 15.08: is any support reducing HER travel this week? Asked of the one fare definition rather
     *  than of a list of covers, so a support stream added later is inside the answer. It is what
     *  lets screen T say "his seat is not covered" only to the families that hold a cover. */
    travelCovered: boolean
    /** ⭐⭐ ROUND-21 #2, 17.08: and is a sponsor's contract reducing **HIS** seat, as a whole
     *  percentage – 0 for every family holding no deal that pays towards travel.
     *
     *  ⚠ IT IS THE SAME SHARE HER OWN FARE READS (`KitOfferTerms.travelShare`), because that is the
     *  whole rule: one sponsor number, two seats. What differs between the seats is the SCHOLARSHIP -
     *  `travelCovered` above answers "is anything covering HERS", and a needs-based rescue is in that
     *  answer and may never be in this one. Two fields because they answer two questions, not because
     *  there are two sponsor terms. */
    coachFareCoverPct: number
    /** ⭐ ROUND-21 #12: WHAT ARRIVES EVERY WEEK, ALL OF IT – the parents' contribution plus the
     *  savings interest the balance earns plus a signed kit deal's retainer, pro-rated. It is the cap
     *  the coaching budget meter draws against and the denominator every `overBudgetCents` is cut
     *  from, and it is carried here rather than reverse-engineered on the screen (which only worked
     *  while some row happened to be over budget). See `familyWeeklyIncomeCents`.
     *
     *  ⚠ NET OF HER CUT OF A KIT RETAINER since round-28 #15 – the till pays the family
     *  `retainer - herShare`, so the cap has to quote what actually arrives. See
     *  `familyWeeklyIncomeCents` for what that moves and by how much. */
    weeklyIncomeCents: number
    /** ⭐⭐ ROUND-28 #8 – THE WHOLE HOUSEHOLD'S WEEK, not the coaching line alone. See
     *  `HouseholdWeekly`. */
    household: HouseholdWeekly
  }
  /** ONE SENTENCE ABOUT HOW MUCH ROOM IS LEFT IN HER (08.08) – the context every uplift on screen T
   *  is relative to, since a rung's worth is a share of remaining headroom and collapses as she
   *  fills her ceiling. Never quotes the ceiling itself; see `coachRoomNote`.
   *
   *  ⚠ PAST HER OWN PEAK IT IS THE DECLINE READ INSTEAD – the identical string this field's sibling
   *  below carries, because a headroom sentence about a career that has no headroom left was telling
   *  a 35-year-old she had «Huge potential» (round 38 #7b). */
  coachRoomNote: string
  /** ⭐⭐⭐ ROUND 38 #6d/#7b – THE DECLINE HALF OF THE COACH'S READ, AND '' WHILE SHE IS STILL
   *  GROWING. Home renders this field and NEVER `coachRoomNote`, which is what makes round 34 #2a's
   *  ruling structural instead of a condition on a screen: «Тренер на главном экране … написал 14
   *  летней девочке Close to her ceiling … звучит как приговор». A child's snapshot carries an empty
   *  string here, so there is nothing for Home to print however the template is later edited; only a
   *  career past its own `declineStart` has anything in it. The owner, 07.09: «вполне можно вернуть
   *  на home и как раз расширить на старение тоже, чтобы было видно, что оно пошло».
   *
   *  ⚠ IT IS THE ONE STRING ON THIS INTERFACE THAT CARRIES DIGITS ABOUT HER, and they are her RANK
   *  and her body's remaining seasons – both already public (`kidRank` on four screens,
   *  `physicalShare` since round 31 #9). Her CEILING is still behind the fog: nothing in
   *  `coachDeclineNote` reads `skills` against `potential`.
   *
   *  ⚠ DERIVED AT SNAPSHOT TIME, exactly like `coachRoomNote`: it persists nothing, owes no
   *  migration and does not move `SAVE_SCHEMA_VERSION`. */
  coachDeclineNote: string
  /** ⭐⭐ ROUND 39 #2a/#2b (REOPENED 08.09) – HOME'S SHORT PLATE, either read, exactly one at a time.
   *  The short sibling of `coachRoomNote` above, with the same fallthrough: past her peak it is the
   *  decline read in 3-5 words, and on a growing career it is her headroom band compressed to the
   *  3-5 words he sized («вот это тоже всё-таки можно показывать буквально в 3-5 слов на home») –
   *  the round-34 removal reversed by his own word, with the child guarantee narrowed to its
   *  data-level core: '' where the engine has nothing to say, no digit in any growing read, and
   *  «Past her peak» still unreachable before her own `declineStart`.
   *
   *  ⚠⚠ THE DECLINE HALF ROTATES WITH THE SEASON (the 08.09 re-reopen: «можно же чередовать как раз
   *  на спаде эти фразочки … это даст живости и вариативности, уберет статичность»). Early in the
   *  season it is «she's down N places», late it is the below-her-best ladder, and the middle – plus
   *  every week neither rank fact is true on – is «Past her peak – about N seasons left». The driver
   *  is `declinePhaseOf(world.week)` off the ledger's own season clock: deterministic, drawless, and
   *  the same string on the same week for ever. See `world/coachMarket.ts` for the table.
   *
   *  ⚠ ONE FIELD, so Home cannot render both reads however the template is later edited; one
   *  derivation per half (`declineRead` / `roomBandRow` in `world/coachMarket.ts`), shared with the
   *  long forms, so the plate and the coach card can never disagree. Replaces wave A's
   *  `coachDeclineShort`, whose two rank arms moved to the card on the same ruling. */
  coachRoomShort: string
  /** ⭐ RU-23 (11.10) – THE REFS BESIDE THE THREE NOTES ABOVE, in one key: each `CopyRef` is the sentence as `{ k, p }` so a screen can show it under the player's language (`eventText({ text, c })`), and `null` exactly
   *  where its string is ''. `room` is `coachRoomNote`'s, `decline` is `coachDeclineNote`'s, `short` is `coachRoomShort`'s. A note is a READ – a label, the short dash and an argument, joined by `coachRead` – and
   *  the argument of a decline read is a whole sentence with the rank move and the seasons as holes, so Russian owns the order and the plural of each.
   *
   *  ⚠ ONE KEY AND ALWAYS PRESENT, because the wire has one shape in one order on every career (D-P8, tests/principles-d07-inbox-bound.test.ts): three optional siblings would have been three keys a career
   *  sometimes lacks. Class (b): derived at snapshot time, persists nothing, owes no migration and does not move `SAVE_SCHEMA_VERSION`; each string above is its ref rendered in English – one decision, two spellings. */
  coachNotesC: { room: CopyRef | null; decline: CopyRef | null; short: CopyRef | null }
  /** ⭐⭐ THE HANDOVER'S READ, AND IT IS EMPTY ON EVERY WEEK BUT THE FIRST (childhood prologue §5).
   *
   *  One of the three words this game already grades remaining room in – `Huge potential` /
   *  `Still room to grow` / `Close to her ceiling` – answering the question the prologue's last
   *  screen asks: how much was in her when she was born. `engine/world/coachMarket.ts`'s
   *  `handoverRoomBand` is the derivation and carries the measurement behind it.
   *
   *  ⚠⚠ IT IS `''` FROM WEEK 1 ONWARDS, AND THAT BOUND IS STRUCTURAL RATHER THAN A CONVENTION. A
   *  three-way reading of her TRUE ceiling, published every week for the whole career, is the fog
   *  undone by a field – «you finish the career still not certain how good she could have been»
   *  (SkillsRadar.vue) is the thesis this would quietly retire. So the engine emits it for the one
   *  week the handover exists and for no other, and `tests/prologue-handover.test.ts` pins both
   *  halves: it is non-empty at week 0 and empty at week 1.
   *
   *  ⚠ DERIVED AT SNAPSHOT TIME, exactly like `coachRoomNote` and `radar`: it persists nothing, owes
   *  no migration and does not move `SAVE_SCHEMA_VERSION`. */
  handoverBand: string
  /** ⭐⭐ THE HANDOVER'S OTHER READ – WHAT THE NINE YEARS DID, and it is empty on every week but the
   *  first for exactly the reasons `handoverBand` above is (childhood prologue, phase 7).
   *
   *  ⚠⚠ THE TWO FIELDS SAY DIFFERENT THINGS AND ONLY ONE OF THEM MOVES WITH THE CHILDHOOD:
   *
   *      this one       = what you BUILT       how much of her own room the childhood filled
   *      `handoverBand` = what she was BORN with   the potential roll, which nine years cannot touch
   *
   *  So a neglected childhood and a devoted one from the SAME seed get different sentences here and
   *  the same sentence there, which is the potential rule (§4) working rather than a bug in it.
   *  ⭐ ROUND 40 #4 MADE THE FIRST HALF OF THAT TRUE ON EVERY SEED: this used to read her ARRIVAL
   *  against the fresh-fourteen distribution and the sentence moved on a measured 52% of them.
   *  `engine/world/coachMarket.ts`'s `handoverBaseBand` carries the derivation, the measurement and
   *  the two cuts.
   *
   *  ⚠ `''` FROM WEEK 1 ONWARDS. `world.skills` is her arrival build only at week 0; from week 1 the
   *  difference this reads stops being what the childhood did and starts being her career.
   *
   *  ⚠ A CAREER STARTED THROUGH THE WIZARD READS `level`, ALWAYS – with no prologue there is nothing
   *  between her birth build and her arrival, so the reading is exactly 0. No screen outside the
   *  prologue's own handover reads this field.
   *
   *  ⚠ DERIVED AT SNAPSHOT TIME: persists nothing, owes no migration, does not move
   *  `SAVE_SCHEMA_VERSION`. */
  handoverBaseBand: HandoverBaseBand | ''
  /** WHAT THE COACH'S EDGE IS WORTH HERE (docs/specs/coach-match-edge.md §4 and §7): the corridor of
   *  the rung she is on, and WHERE IN IT the man she actually has turned out to sit, once she has
   *  had him for a full season.
   *
   *  ⚠ THERE IS NO NUMBER FOR HIM ON THIS SNAPSHOT, and that is structural rather than a matter of
   *  discipline (§7). `realisedPct` used to be here and the card printed it to two decimals; the
   *  owner's objection – «как это вообще измеримо, если абстрагироваться от нашей механики?» – is
   *  that nobody inside the world could ever produce that figure. A field the UI cannot read is a
   *  rule that cannot be broken by the next screen that wants to be helpful. The engine still knows
   *  the value (`coachEdgePp`) and composes her match player from it; the UI gets `placement`.
   *
   *  ⚠ `placement` IS null UNTIL `revealed`, and the ENGINE decides that – the reveal is a rule about
   *  the career (a season with him), not a formatting choice, and it is the anti-shopping gate §4
   *  exists for. Derived at snapshot time; nothing about the edge is persisted, because the value is
   *  re-derived off his id like every other sub-stream in the engine. */
  coachEdge: {
    /** [lo, hi] pp per match for her rung – [0, 0] self-coached, which is not a corridor */
    corridorPct: [number, number]
    /** ⭐ ROUND-21 #2: ...and the same band DOUBLED on the trips the coach is on, or `null` when this
     *  family would not send him. A bracket, like the one above it – no coach id is read anywhere in
     *  its derivation, so §7's "no figure for him on any screen" survives it. */
    travelCorridorPct: [number, number] | null
    /** which third of that corridor he landed in, or null while there is nothing honest to show */
    placement: CoachEdgePlacement | null
    revealed: boolean
    weeksTogether: number
    /** ⭐ ROUND-21 #7c: THE WEEK THE VERDICT LANDS IN, and it is an OFF-SEASON week rather than a
     *  duration. It was `revealAfterWeeks: 52` – a rolling bar off the hire date that never looked
     *  at the calendar, which is how the card came to print "49 weeks of 52" in an off-season with
     *  the season already played. See `coachRevealWeek`. */
    revealWeek: number
    /** ...and the same clock in seasons, which is what the plaque's CONFIDENCE is banded on (§8a) */
    seasonsTogether: number
    /** THE PLAQUE, WRITTEN (§7/§8a). One sentence, composed engine-side from the place and the
     *  clock, because the two halves answer to different things and a screen holding both would be
     *  the second copy of that rule. The card prints it and formats nothing. */
    plaqueLine: string
    /** ⭐ ROUND-21 #2: THE CONDITION UNDER THE SECOND FIGURE, or '' when there is no second figure.
     *  It says «twice that on the trips the coach travels to» rather than «doubled», because the
     *  helping follows `coachTravelFareFor` and a junior week doubles nothing unless that stance is
     *  open too. Composed engine-side and quoting no number – see `TRAVEL_EDGE_LINE`. */
    travelLine: string
  }
  /** season planner (schema v13): booked vacation weeks from the current week onward. The
   *  calendar renders them by package name; a booked week is a hard blackout for entries. */
  vacations: VacationBooking[]
  /** season planner (schema v13): booked practice-match weeks from the current week onward. */
  practices: PracticeBooking[]
  /** ⚠ `recoveryBuff` STOOD HERE UNTIL E-07 (05.09 engine review). Its doc said it was "surfaced so
   *  the UI can show that the expensive package is still working" – an intention, not a description:
   *  nothing outside the engine ever read it. The buff itself is unaffected (persisted on
   *  `WorldState`, applied by `world/injury.ts` and `world/planner.ts`); restoring it to the wire is
   *  one line here and one in `world/snapshot.ts` on the day a screen is ready to show it. */
  /** HER KIT, LINE BY LINE (schema v37): the rung she is on, what it costs to move, and how worn
   *  each line is right now. Derived at snapshot time from the persisted `KitState` - the SCREEN
   *  never prices a rung or reads a wear curve, for the reason every other derived block on this
   *  snapshot exists. */
  kit: KitLineView[]
  /** THE DEAL BEHIND THOSE LINES, or null when nobody is kitting her out. See `KitDealView` - the
   *  running allowance is the fact the Bills page was missing. */
  kitDeal: KitDealView | null
  /** ⭐⭐ THE SHELF (schema v63, docs/specs/the-shop-2026-08.md §2): every rung, its price, whether
   *  the family owns it and what it is worth now. `kit`'s own shape and `kit`'s own rule – the
   *  SCREEN never prices a rung, never applies a rate and never subtracts two figures to find a
   *  loss; the engine does all three and hands over the answers. See `ShopView`. */
  shop: ShopView
  /** her academy scholarship, or null when nobody is backing her (schema v21). Surfaced because
   *  every travel figure the planner quotes is already net of it, and a smaller number with no
   *  explanation is worse than no discount at all. */
  academy: SnapshotAcademy | null
  /** the kid's current dense rank among the cohort + kid */
  kidRank: number
  /** the kid's rank at the start of the last resolved week; null before any tick (schema v7) */
  prevKidRank: number | null
  /** top 10 + 5 around the kid, deduped, rank order. THE ITF TABLE - an alias of `ladders.itf`. */
  standings: StandingRow[]
  /** the kid's counted best-6 results (round-5 item 1b), strongest first. THE ITF TABLE - an alias of
   *  `ladders.itf.countingResults`. */
  countingResults: CountingResult[]
  /** BOTH TABLES (docs/specs/two-ladders.md). `kidRank`, `standings` and `countingResults` above are
   *  the ITF ones and remain as aliases of `ladders.itf`, so nothing that already reads them changes;
   *  a test pins the aliasing, because two names for one fact is precisely how the rank bug began. */
  ladders: LadderViews
  /** WHICH TABLE SHE IS ACTUALLY COMPETING IN, decided by the engine (`activeLadderOf`) so the screens
   *  cannot answer it three different ways: the international one once she holds a counting result in
   *  it, her national one before that. A screen showing "her rank" with no further question asked
   *  should show THIS ladder's. */
  activeLadder: LadderTrack
  /** best (smallest) finish index the kid has ever reached per tier (schema v10); drives the
   *  Home season strip's real tier progress. Untouched tiers are absent. */
  bestFinishByTier: Partial<Record<TierId, number>>
  /** EVERY TITLE AND EVERY LOST FINAL OF HER CAREER, per tier, as weeks (schema v31). Behind the
   *  Trophy Cabinet. See `TierTrophies` above for the shape and for why `finals` excludes titles.
   *
   *  ⚠ IT IS PERSISTED STATE AND NOT A DERIVATION, WHICH IS UNUSUAL FOR THIS SNAPSHOT, and the
   *  reason is that nothing already in a save can answer the question. `milestones` is firsts-only
   *  (its identity is `title:<tier>`, so five J30 titles leave one row); `bestFinishByTier` is a
   *  single high-water mark with no year on it, and it is OVERWRITTEN the week a silver becomes a
   *  gold; `results` is pruned to a 52-week ranking window; `events` is capped at 400 rows and only
   *  the trailing 60 reach this snapshot. A career-wide "how many, and when" is therefore not
   *  recoverable from any of them, which is exactly what the cabinet has to print.
   *
   *  Every tier is present from week 0 with two empty arrays - the screen shows all eighteen
   *  trophies from the start, locked, so an absent key would be a shape the reader has to defend
   *  against for no gain. */
  trophiesByTier: Record<TierId, TierTrophies>
  /** THE LETTERS THIS WEEK STILL NEEDS, oldest first – not the career's post. See `Offer`.
   *
   *  ⚠⚠ IT WAS THE WHOLE INBOX UNTIL T6.2 · D-07 (28.09) AND THE LIST YOU RENDER IS NOT THIS FIELD.
   *  `world.offers` holds every letter a career was ever sent and is never pruned – a signed deal has
   *  to outlive every prune, which is why the record lives on the world rather than in the 400-row
   *  event feed. What changed is what rides the WEEKLY wire: measured at career end, the field was
   *  261 rows of which none were live, 45 % of the snapshot's bytes and 94 % of everything a career
   *  added to it. So the snapshot carries the letters that are still a decision plus the deals in
   *  force, and the whole post is served on demand by the worker's `inbox` query when `InboxSheet`
   *  opens (`useGameStore().loadInbox()`). The engine's own predicate decides it – see
   *  `carriedOnTheWire` in `engine/world/snapshot.ts`.
   *
   *  ⭐ WHAT IT IS STILL EXACTLY RIGHT FOR, and the reason it is not empty: every question about what
   *  is IN FORCE this week. `activeKitDeal`, `activeAdDeals` and `apparelBondCost` each apply their
   *  own week clause to the list they are handed, and the carried set is a superset of what any of
   *  them can select – so asking them about this field and about `world.offers` cannot differ.
   *  ⚠ WHAT IT IS NOT FOR: «has anything arrived» (that is `newestLetterId`, below) and «show me my
   *  letters» (that is the query). Both of those read the FULL list, and a filtered one answers them
   *  wrongly while looking right. */
  offers: Offer[]
  /** ⚠ THE INBOX DOT, AND THE ENGINE DECIDES IT. Exactly the bell's discipline (HomeScreen's own
   *  comment: "the bell's dot asserts one FACT and not the 'unread' it cannot know"): this asserts
   *  that AN OFFER IS OPEN AND ITS DEADLINE HAS NOT PASSED, which is a fact the engine holds. It is
   *  never "unread" – the engine cannot know what the player has looked at, and a dot that claims to
   *  is a dot that lies on the second visit.
   *
   *  It goes out on its own: the last open offer being signed, refused or expiring is the same
   *  event as this turning false. */
  offerOpen: boolean
  /** ⭐⭐ THE NEWEST LETTER'S ID, or null for a career nobody has written to yet (T6.2 · D-07, 28.09).
   *
   *  ⚠ IT IS A FIELD AND NOT A LIST SCAN, AND THAT IS THE WHOLE POINT. `inboxCue.newestLetterId` read
   *  the last element of `offers` and argued – correctly – that the list is append-only at the END and
   *  pruned only at the front, so the last element changes exactly when a letter arrives. The argument
   *  is about the WORLD's list; the last element of a filtered one is a different letter. And the
   *  letter it matters most for is the one the owner said the player misses: since 04.08 a kit deal
   *  ends with a NOTICE (`state: 'info'`), which is never live and therefore never carried, so a dot
   *  reading the carried list would stop ringing for exactly that arrival.
   *
   *  ⚠ AND IT DELIBERATELY DOES NOT ASK `state`, which `offerOpen` above does. Two dots, two facts:
   *  «is a decision waiting» and «did something land in the family's post». */
  newestLetterId: string | null
  /** the CURRENT season's kid W-L (round-8, the R6 debt): mirrors the v10 world counters that
   *  accumulate at finalizeTournament and reset at each season wrap-up.
   *
   *  ⚠ THE TOTAL, BOTH LADDERS TOGETHER, and it stays that on purpose. `matchesEverPlayed` folds it
   *  with `seasonHistory` into the radar's confidence, which is documented as a count that may only
   *  ever go UP; `SeasonSummary` and `seasonHistory` bank it per season. Splitting it per ladder is
   *  `seasonRecord` below, which is ADDED beside it rather than replacing it. */
  seasonWins: number
  seasonLosses: number
  /** THE SAME W-L, TOLD APART BY LADDER (31.07, the owner: «national/international разделить победы и
   *  поражения, мне кажется они не должны быть общими»).
   *
   *  Every match the counters see is a tournament match, so every one of them is attributable without
   *  inventing anything: `finalizeTournament` knows the event, the event knows its tier, and the tier
   *  knows its track. Nothing lands in neither bucket and nothing lands in both – a practice friendly
   *  never reaches finalize (R11-2: nothing was on the line), and a walkover or a medical withdrawal
   *  never reaches it either, because she never took the court.
   *
   *  ⚠⚠ RESTATED BY THE RETIREMENT SLICE (10.08), because the clause after the dash is now a
   *  half-truth and a reader would take the wrong rule out of it. "She never took the court" is still
   *  the correct test and still excludes the walkover and the medical withdrawal – but she CAN now
   *  take the court and not finish, and a RETIREMENT does reach finalize. It is counted, and counted
   *  as a LOSS in the event's own track, which is what it is: the tournament counts on her record and
   *  the opponent's win counts on theirs (2026 ITF WTT Regs, Women's §XII.C.1.b; the WTT's System of
   *  Merit §VI.B says it from the other side – "wins by retirement or default (after the match has
   *  started) count as wins, but byes and walkovers do not"). Two comments in engine/world.ts, at the
   *  prize money and the appearance fee, carried the same assumption and are restated there.
   *
   *  ⚠ WHY A SPLIT W-L IS NOT MERELY COSMETIC. The Stats screen switches every other figure it shows
   *  – rank, points, the standings table, the counting results – with the ladder picker at the top of
   *  it, and left this one figure standing still underneath. A 24–9 that does not move when the
   *  National/International switch does reads as a claim that those 24 wins are in the table currently
   *  on screen, which for a domestic career is false about all of them. */
  seasonRecord: Record<LadderTrack, { wins: number; losses: number }>
  /** her current run of consecutive competitive losses + the threshold that turns it angry, or
   *  null when her last competitive match was a win (or she has never played one). Derived at
   *  snapshot time from the event log – persists nothing, bumps no schema. */
  lossStreak: LossStreak | null
  /** Diary-1: the facts + the selected lines for every diary surface (photo card, condition
   *  note, Memory). Derived at snapshot time – only the milestone ledger behind `memory`
   *  persists (schema v18). */
  diary: DiarySnapshot
  /** THE DURABLE MILESTONE LEDGER, whole (`world.milestones`, schema v18) – her firsts, one row per
   *  identity, never pruned.
   *
   *  ⚠ IT IS ON THE SNAPSHOT BECAUSE `events` IS THE WRONG PLACE TO READ A PERMANENT FACT FROM.
   *  `events` is capped at the trailing 60 rows, positionally, so any surface that scrapes a
   *  milestone out of it works for a couple of months and then silently empties – which is precisely
   *  what happened to the Kid screen's moments strip. `diary.memory` is not a substitute either: it
   *  is ONE rotating card, chosen for this week's story, not the list. A surface that wants "what has
   *  she done so far" reads this. */
  milestones: readonly Milestone[]
  /** HER LIFE OFF THE COURT: the Personality / School / Friends tiles of screen C, derived in
   *  engine/kidLife.ts from her play style, her age and birth month, and the week's facts. Derived
   *  at snapshot time, persists nothing, bumps no schema. */
  life: KidLife
  /** THE SKILLS RADAR: four axes, always in `SKILL_KEYS` order (serve, ret, composure, stamina).
   *  An ESTIMATE of her build and a haze over her ceiling – never the truth, which stays in the
   *  engine. Derived at snapshot time, persists nothing, bumps no schema. See RadarAxis. */
  radar: RadarAxis[]
  /** THE WEEKLY STORY'S TRAINING LINE: what came along this week, in words, or null for a quiet
   *  week. The same fog as `radar`, one step further on – see TrainingRead. */
  trainingRead: TrainingRead | null
  /** the most recent end-of-season recap (schema v10), or null before the first season ends */
  lastSeasonSummary: SeasonSummary | null
  /** ⭐ ROUND-19 #2 – THE SEASON WHOSE WRAP-UP IS STILL OWED THIS WEEK (its INDEX), or null.
   *
   *  The recap popup used to be gated on the `'season-end'` STOP REASON, and a stop reason is a
   *  property of the last ADVANCE: any later command builds a snapshot without one. The retirement
   *  offer is raised on the wrap week by construction and outranks the recap, so answering it – a
   *  real command – erased the reason behind it and the season's summary was never shown. The fork
   *  did the same one rank up.
   *
   *  So the recap now reads STATE, like the ending, the fork, the offer and the injury report before
   *  it: `seasonWrapDue` in engine/world/milestones.ts, derived from `lastSeasonSummary` and the
   *  week, persisting nothing. The number is the season's IDENTITY and the UI keeps it as the
   *  watermark of what it has already shown – a per-snapshot dismiss flag can only gate a per-advance
   *  reason, which is round-16 #19's lesson about the injury popup. */
  seasonWrapPrompt: number | null
  /** every finished season, oldest first (schema v14, R10-9) – the season-by-season table on
   *  Stats. Empty until the first wrap-up. */
  seasonHistory: SeasonHistoryEntry[]
  /** EVERY reason the WEEK-SPENDING command reported, in STOP_PRECEDENCE order; absent when it ran
   *  its full course. R11-1: this replaced a single `stopReason`, which could only ever report one
   *  of the week's true reasons and silently dropped the rest (a fresh injury on the wrap-up week
   *  came back as 'season-end' alone). The UI dispatches off the SET, so an injury and the season
   *  wrap-up are both reachable from one advance.
   *
   *  ⚠ TWO PRODUCERS SINCE THE COLLEGE WAVE, and the noun above changed for it: `advanceWeeks`, and
   *  `resumeFromCollege`, which spends a college YEAR in one command and has to report the
   *  national-team week played inside it ('call-up'). No consumer changes – both hand the same array
   *  through the same `mutate` – but "an advance" was the wrong word for the field as soon as there
   *  was a second one, and a wrong word here is quoted back as a rule three comments away. */
  stopReasons?: StopReason[]
  /** present while a tournament reveal is in progress (drives TournamentFlow) */
  pending?: PendingView
  /** THE EPILOGUE, or null while the story still has a next week (schema v39).
   *
   *  ⚠ THE TAKEOVER GATES ON THIS FIELD AND NEVER ON THE STOP REASON, for exactly the reason
   *  App.vue gives for the knock: a stop reason is a property of the LAST ADVANCE, and permanent
   *  state has to survive any fresh snapshot. Reload an ended career and the album is there again;
   *  the stop reason is long gone. */
  ending: EndingView | null
  /** the debt spell while she is under water, else null – the warning phase before bankruptcy */
  debt: DebtView | null
  /** the fork at nineteen while it is OPEN and unanswered, else null */
  fork: {
    askedWeek: number
    ageYears: number
    /** ⭐⭐ WHAT THE THIRD ANSWER COSTS, so the card can say it (v51). ⚠ THIS IS NOT `collegeOpen`
     *  COMING BACK. That flag decided whether the button was DRAWN; this one decides what the button
     *  SAYS, and there is no value of it that removes an answer – an offer whose every quote is a
     *  walk-on still draws three answers and still lets her enrol, at the full price. The owner's
     *  ruling of 16.08 is about the answer's existence and it is untouched.
     *
     *  ⚠ AND UNLIKE `collegeOpen` IT IS PERSISTED STATE RATHER THAN A SNAPSHOT DERIVATION – it is
     *  copied off `world.fork.offer`, which is why v51 is a schema move and the removal of
     *  `collegeOpen` was not. `null` on a career migrated from v50. */
    offer: CollegeOffer | null
    /* ⚠ `collegeOpen: boolean` WAS HERE (round-17 #6) AND IS REMOVED ON THE OWNER'S RULING OF 16.08:
     *  «Колледж – это независимая ветка карьеры … альтернативная.» The flag existed so the card could
     *  stop drawing an answer `answerFork` would refuse; there is no such refusal any more, so the
     *  third answer is unconditional and the card has nothing to be told. It was derived from
     *  `bestFinishByTier`, never persisted – no save field moved and none moves back. */
  } | null
  /** the natural end's offer while it is OPEN and unanswered, else null */
  retirementOffer: RetirementOffer | null
  /** ⭐⭐⭐ ROUND 31 #9 – HOW MUCH OF HER OWN BODY IS LEFT: `physicalMean(skills) / peakPhysical`
   *  (`physicalShareOf`, engine/world/endings.ts). 1 at her peak, falling every week from HER OWN
   *  `declineStart` – 100% at 28, 95.2% at 31.0, 93.1% at 31.7 on the owner's saves.
   *
   *  ⚠⚠ IT EXISTS BECAUSE THE ONLY THING THE GAME DID WITH IT WAS READ IT AS A BOOLEAN. The ending
   *  asks `physicalShare <= ENDINGS.lastOfferPeakShare` (0.55) to decide whether this winter's
   *  question is the last one, and between 100% and 55% lie forty-five points of the story this game
   *  is about, none of which reached a screen. The owner, 31.08: «да, заведи находку про пик и спад,
   *  и тренер вполне может что-то такое говорить. Да и она сама в конце сезона … могла бы что-то
   *  тоже сказать на эту тему.» He had spent a season believing the software was broken (round 31
   *  #7) because nothing ever told him she was past her peak.
   *
   *  ⚠ AND IT IS THE GATE AS WELL AS THE READING, which is why nothing that reads it needs to know
   *  her `declineStart`. The share is exactly 1 until she is past her own peak – see
   *  `physicalShareOf` – so `< 1` IS "past it", per career, including the pair round 31 #10 drew for
   *  her and the pull her layoffs put on it. Reading `ECONOMY.development.ageCurve.declineStart`
   *  instead would be the shipped 29 for everybody, which is precisely the bug that round fixed.
   *
   *  DERIVED, AND NOT A SCHEMA MOVE – the `oneMoreYearCount` precedent exactly. Nothing new is
   *  stored: this is computed from `world.skills` and `world.peakPhysical`, both of which have been
   *  on the save since v62, so `SAVE_SCHEMA_VERSION` does not move for it. */
  physicalShare: number
  /** ⭐⭐⭐ ROUND 40 #14b – HOW MANY OFF-SEASONS ARE LEFT BEFORE THE LAST ONE, or null when nothing
   *  should be said. 1 means the NEXT winter is the one the offer arrives `final` on.
   *
   *  ⚠⚠ IT IS THE WARNING THE SHARE ABOVE COULD NOT GIVE. `physicalShare` says how far gone she is;
   *  it does not say when the question runs out, and nothing on any screen did – «nothing tells the
   *  parent the last winter is coming until it arrives» is the whole of the item. The owner, 08.09:
   *  «Где-то тренер может подсветить, где-то она сама, где-то финальный экран сезона.»
   *
   *  ⚠ ONE FIELD FOR THREE SURFACES, DELIBERATELY. The coach's card, her own line on the winter card
   *  and the season's wrap-up all read THIS number, so no two of them can warn about different
   *  winters – `declineRead`'s own guarantee for the coach's two, widened to the three voices.
   *  `lastWinterIn` (engine/world/coachMarket.ts) is the derivation and carries the argument, the
   *  measurement and the two gates: nothing before `ENDINGS.askFromAgeYears`, nothing further out
   *  than `LAST_WINTER_WARN_SEASONS`, and silence on the last winter itself.
   *
   *  DERIVED AT SNAPSHOT TIME – `physicalShare`'s own precedent. Persists nothing, owes no migration
   *  and does not move `SAVE_SCHEMA_VERSION`. */
  lastWinterIn: number | null
  /** ⭐⭐ HOW MANY TIMES SHE HAS SAID «one more year» (the long goodbye step 4). On the snapshot
   *  ALWAYS, not only at the end, and that is the change: `EndingView.oneMoreYearCount` has carried
   *  it since the album shipped, but the ending view is null until a career has one – and the
   *  surface that needs it now is the retirement card, which is drawn while the career is still
   *  running. Her last word reads it (`lastWordLine`, engine/ending.ts), and one who has said those
   *  words four times is telling a different story from one who never had to.
   *
   *  ⚠ IT COUNTS BOTH QUESTIONS – the age offer's refusals and the plateau's – which is what the
   *  sentence claims: how often she has said those words, not which reading prompted them.
   *
   *  DERIVED IS THE WRONG WORD AND THE FIELD IS STILL NOT A SCHEMA MOVE: it is copied straight off
   *  the persisted `world.oneMoreYearCount`, which has existed since the album. Nothing new is
   *  stored, so `SAVE_SCHEMA_VERSION` does not move for it. */
  oneMoreYearCount: number
  /** her college years, once she has chosen them – null for every career that did not. ⭐ P5: she may
   *  leave after any of them, so this is a span she is LIVING rather than a four-year block. */
  college: CollegeState | null
  /** career-total money (v39). On the snapshot always, not only at the end: the Money screen's
   *  "since week one" row reads it, and it is what makes the reckoning cheap. */
  careerTotals: CareerTotals
  /** ⭐ ROUND 46 #9 – the same three counters read honestly: what left the family FOR GOOD, what
   *  turned into something it still owns, and what the tennis paid HER. A fold at snapshot time over
   *  facts every save already carries – nothing new is persisted and `SAVE_SCHEMA_VERSION` does not
   *  move, on `oneMoreYearCount`'s own standing four fields up. See `CareerMoney`. */
  careerMoney: CareerMoney
  /** ⭐⭐⭐ v87 (the weight, wave 11 T1 – docs/specs/the-weight-2026-09.md §1) – **IS THE WEIGHT ON
   *  IN THIS CAREER.** Copied straight off the persisted `world.weightEnabled`, which is why this is
   *  not a derivation and still not a second source of truth: the settings row READS this and WRITES
   *  through `setWeightEnabled`, so the screen can never hold an answer the world does not.
   *
   *  ⚠ IT IS ON THE WIRE AND THE WAVE'S OTHER THREE KEYS ARE NOT, and the line between them is the
   *  one `pregnancy` and `comeback` drew in v85: a wire field belongs to the task that has a READER.
   *  The switch has one – a row on the settings screen, which is where the ruling put the door – and
   *  `pregnancyLossWeeks`, `bereavementWeeks` and `conceivedWeek` have none outside the engine. */
  weightEnabled: boolean
}

// =================================================================================================
// ⭐⭐ ROUND 42 #28 – THE OFF-SEASON MARKER, AS ONE SENTENCE TWO SCREENS SHARE
// =================================================================================================
//
// The owner, 14.09: «в межсезонье привлекать внимание к выбору новой ветки психолога … маркер жёлтый
// на плашку на home и на support stuff» (quoted here rather than in a template –
// tests/round13-nav.test.ts bans Cyrillic inside one).
//
// ⚠ IT IS A SELECTION OVER TWO FIELDS THE WIRE ALREADY CARRIES, and it derives nothing: the ENGINE
// decides whether a focus change would be accepted (`psychologistFocusOpen`, which is the very
// function `setPsychologistFocus`'s refusal is written from – not hired, she declines, the window is
// shut, this season's change is spent: every one of those empties the list), and the ENGINE decides
// whether this is an off-season week (`diary.facts.offSeasonWeek`). The marker cannot outlive either
// fact, so «dies on use or on the window closing» is arithmetic rather than a second rule.
//
// ⚠⚠ AND THE `offSeasonWeek` TERM IS NOT REDUNDANT, which is the one thing worth reading twice. The
// open list is non-empty MID-SEASON TOO, on the weeks the first pick is still free
// (`psychologistFocusRefusal` returns null while `psychologistFocus === null` – «the first pick is
// free», engine/world/psychologist.ts) – a hired seat with nothing chosen yet would otherwise wear
// the dot for fifty-two weeks running, which is the opposite of «в межсезонье привлекать внимание».
//
// ⚠ ONE FUNCTION, TWO SCREENS. Home's plate and the Coach Market's Support-staff tab read exactly
// this, so the marker cannot appear on one and not the other – `rankChipTrack`'s own reason, three
// modules over, and this repo's named recurring disease when it is skipped.
/** Should the yellow marker be up this week – the off-season nudge towards the psychologist's next
 *  year of work? Total over a null snapshot (`false`), like every selector in this module set. */
export function psychologistFocusNudge(
  snap: Pick<Snapshot, 'psychologistFocusOpen' | 'diary'> | null | undefined,
): boolean {
  if (!snap) return false
  return snap.diary.facts.offSeasonWeek && snap.psychologistFocusOpen.length > 0
}

/** ⭐⭐ ROUND 52 (14.10) – HOW SHE FEELS ABOUT HER COACH, as one of six steps (`Snapshot.coachFeel`; the arithmetic is `coachFeelOf` in `engine/chemistry.ts`).
 *
 *  `too-early` – they have worked together under six weeks; she has nothing to say yet.
 *  `unsure` – «я пока не очень поняла»: the pair leans neither way far enough for her to say.
 *  `seems-good` / `seems-off` – «вроде нормально, но»: she leans one way and is NOT certain. These two are where her doubt lives, and the coach card's gauge is
 *  what confirms or refutes them.
 *  `good` / `off` – she is sure, and ONLY when the gauge would show a figure of the same sign: a confident step against the truth is impossible by construction.
 *
 *  The ids are machine-readable and carry no wording; the words are the screens' to add. */
export type CoachFeel = 'too-early' | 'unsure' | 'seems-good' | 'seems-off' | 'good' | 'off'
