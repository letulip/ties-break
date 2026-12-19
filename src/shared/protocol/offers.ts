// THE INBOX AND THE MARKET: everything that arrives as paper, and what it commits her to.
//
// Five kinds of letter (kit, entry, tour, academy, ad) behind one `Offer`, the kit ladder a signed
// deal moves her along, the tour's penalties and briefing, and the coach market she hires from.
//
// Part of the `shared/protocol` module set – see src/shared/protocol.ts, which re-exports every
// name below under the historical public path. Nothing here imports that barrel back.

import type { LadderTrack, TierId } from '../../engine/season/types'
import type { PsyFocus } from '../../engine/world/state'
import type { AssetSaleQuote } from '../../engine/world/resale'
import type { CoachTier, PlayStyle } from './profile'
import type { CopyRef } from '../i18n'

// --- THE INBOX (schema v32) --------------------------------------------------------------------
// docs/specs/offers-and-the-inbox.md §2. One durable list on the world: the letters somebody has
// written to this family, and what the parent did about each one.
//
// ⚠ THIS SLICE CARRIES THE KIT SPONSOR AND NOTHING ELSE, on the spec's own build order (§6): it is
// the smallest step that proves the whole shape - arrival, deadline, sign, refuse, expiry - against
// a number that is already balanced. The agent (§4.2) and the investor (§4.3) are later slices and
// deliberately have no representation here yet; `OfferKind` is a union of one so that adding them is
// a widening rather than a redesign.

/** Which instrument wrote. `kit` is the sponsor; `entry` is THE TOURNAMENT DESK (W2-LADDER §6,
 *  owner ruling 1: «у нас уже система писем есть для этого, надо использовать») - the letter that
 *  arrives when she registers for a professional event, and the short confirmation when she
 *  cancels in time. The agent (§4.2) and the investor (§4.3) still have no representation.
 *
 *  ⭐ `academy` IS ROUND 24 #1 – the junior scholarship's three notices, on paper. See
 *  `AcademyLetterTerms` for what it says and why the feed alone could not keep it.
 *
 *  ⭐ `ad` IS THE OTHER KIND OF SPONSOR ENTIRELY (docs/plans/the-face-and-the-court.md §6 step 1):
 *  a NON-ENDEMIC brand – a watch house, not a racquet maker – paying cash for her FACE rather than
 *  kit for her tennis. See `AdOfferTerms` for what step 1 deliberately is and is not.
 *
 *  ⭐⭐⭐ `call-up` IS ROUND 27 #6 – THE NATIONAL SQUAD'S INVITATION, AND IT ARRIVES BEFORE THE WEEK.
 *  The owner: «можно письмо об этом пользователю нормальное присылать с приглашением на турнир и
 *  проводить этот турнир по обычному флоу турнира. А этот попап не нужен для этого флоу вообще.»
 *  See `CallUpLetterTerms` for what it states and `settleCallUpLetter` for how a week that has not
 *  happened yet can be written about truthfully.
 *
 *  ⭐⭐ `build` IS ROUND 43 #11 – THE LETTER THAT SAYS THE WAIT IS OVER. The owner: «давай на почту
 *  присылать письмо про те объекты, которые у нас строятся в магазине, в момент, когда они
 *  достроены», and his own ruling on the SET it covers: «только те, которые имеют сроки построек» –
 *  so a fund bought and held the same week writes nothing, because the letter exists for the WAIT.
 *  See `BuildLetterTerms`, and `deliverAssets` for why it is raised where it is.
 *
 *  ⭐⭐⭐ `staff` IS THE YEAR-END LETTER FROM THE PEOPLE THE FAMILY PAYS. The owner, 18.09, having
 *  finished a career: «письмо от тренера по итогу года мне так и не пришло, да и ни от одного
 *  специалиста не пришло.» It was never a defect – no such letter had ever been built. The academy
 *  writes at the year's end, the brands write, the shop writes; the four salaried seats said
 *  nothing. One letter per HIRED seat per season, raised on the wrap week off the season row the
 *  wrap-up has just banked. See `StaffLetterTerms` for what each seat may state and – the harder
 *  half – for what the world does not retain and so no seat may claim.
 *
 *  ⭐⭐⭐ `sale` IS THE SECONDARY MARKET'S BUYER (docs/specs/secondary-market-2026-09.md §2b, S3): a thing the family has LISTED attracts
 *  letters, and each is a DECISION – `open`, with a price printed on it and a window of arrival week + 2, refused or signed or lapsed like
 *  a kit proposal. Letters ACCUMULATE (the owner's ruling §5.2: «может же 2 и больше людей написать … выбор за игроком»). See
 *  `SaleOfferTerms`.
 *
 *  ⚠ THE WIDENING COSTS NO SCHEMA MOVE, and that is this union's own precedent rather than a
 *  shortcut taken here: commit 2763caa added the whole `entry` family – the kind, the terms shape
 *  and `cancelled` – and left `SAVE_SCHEMA_VERSION` at 36, because no save written before a kind
 *  exists can contain it, nothing is renamed and no existing shape gains a required field. There is
 *  nothing to migrate and nothing to back-fill; see `settleAcademyLetters` for the one thing an old
 *  career CAN have derived for it, which is derived in the engine rather than in a migration. */
export type OfferKind = 'kit' | 'entry' | 'tour' | 'academy' | 'ad' | 'call-up' | 'build' | 'staff' | 'sale'

/** WHICH RULE A PENALTY WAS (W3-ACT2, act2-pro-tour.md §6). A closed union, and it is closed on
 *  purpose: «мы ни за что не наказываем» means every charge has to be nameable, so a row that could
 *  not say which rule it came from would be exactly the thing the ruling forbids.
 *
 *  ⚠ EVERY MEMBER HERE HAS A PRODUCER, AND THAT IS NOW THE RULE (YAGNI-2, round-22 review). A
 *  fifth member `conduct` sat here reserved for the psyche wave - §6 lists on-court conduct as a
 *  penalty source «once psyche (v38) exists» - and nothing anywhere ever wrote it. A reserved
 *  member is not free: it is a value every reader of a save, a screen or a test has to consider and
 *  no career can ever contain, so it reads as coverage that does not exist. The psyche wave adds it
 *  back in the commit that first CHARGES it, which is one line and the same widening the
 *  reservation was meant to buy.
 *
 *  Removing it needed no migration and no schema bump: with no producer, no save - shipped or
 *  fixture - can hold the value, so this narrows a declaration and not any persisted data. */
export type PenaltyReason =
  /** she never entered a mandatory event her standing obliged her to play */
  | 'skip'
  /** she pulled out after the entry list closed - the draw was published with her in it */
  | 'late-withdrawal'
  /** she was in the draw on the day and did not appear */
  | 'no-show'
  /** she finished the season short of the 500-level commitment */
  | 'quota'

/** ONE PENALTY, as the tour charged it. Persisted (schema v38, `WorldState.penalties`). */
export interface PenaltyRow {
  /** the absolute week it was charged in - the unit the rolling 52-week window counts */
  week: number
  points: number
  reason: PenaltyReason
  /** the event it was about, where there was one. Absent on the season-end quota row. */
  eventId?: string
  /** true once this row has been spent on a suspension, so the same ten points cannot buy a second
   *  one the following week. The row STAYS in the ledger - it is a record of what she was charged
   *  for, and a career should be able to read its own history back. */
  spent?: boolean
}

/** WHAT A TOUR LETTER SAYS. The desk's third voice: `entry` letters are receipts for something she
 *  did, `kit` letters are a brand's, and these are the REGIME's - the warning that an obligation is
 *  about to fall due, the notice that one was missed and what it cost, and the suspension notice.
 *
 *  ⚠ THE WARNING ARRIVES AT THE ENTRY DEADLINE, A WEEK BEFORE THE EVENT, which is the whole of
 *  «every obligation is announced in a letter BEFORE it can bite». A letter that only ever arrived
 *  after the fact would be a receipt for a punishment, which is the thing the ruling is against. */
export interface TourLetterTerms {
  /** which of the four this is */
  notice: 'due' | 'penalty' | 'suspension' | 'season'
  /** the rung and its label as the letter was written */
  tier?: TierId
  label?: string
  /** the week she is expected on court (a `due` letter), and the last week to enter free */
  eventWeek?: number
  freeUntilWeek?: number
  /** what it cost, and which rule (a `penalty` letter) */
  points?: number
  reason?: PenaltyReason
  /** her running total inside the rolling window, and the number that triggers a suspension - both
   *  quoted on the paper so the player never has to find them on a screen */
  runningPoints?: number
  suspensionAt?: number
  /** the last week of a suspension, inclusive (a `suspension` letter) */
  untilWeek?: number
  /** ⭐ THE SEASON NOTICE (round-18 #8). The quiet half of the briefing: one letter at the opening of
   *  every season the regime binds her in, so a player who has already read the blocking briefing is
   *  reminded without being stopped.
   *
   *  ⚠ NUMBERS, NEVER ASSEMBLED PROSE, AND THE REASON IS THAT THIS IS PERSISTED. `world.offers` goes
   *  into the save, so a sentence written here would survive a retune of `ECONOMY.mandatory` and go
   *  on stating a rule that no longer exists. Terms are what the rule WAS the week the desk wrote,
   *  which is what a letter is; the sentence is rebuilt from them by `OfferLetter.vue` every time it
   *  is read. `requirements` is the one list, and its entries are rung LABELS with a count - the same
   *  kind of value `label` above already carries, not copy. */
  maxRank?: number
  requirements?: string[]
  countingSlots?: number
  suspensionWeeks?: number
  windowWeeks?: number
}

/** ⭐ ONE LINE OF THE BRIEFING'S REQUIREMENT LIST – one rung, what the tour asks for at it, and how
 *  that is counted. */
export interface TourBriefingRow {
  tier: TierId
  /** the rung's own label, as the calendar names it */
  label: string
  /** what the tour asks for there, in one phrase ("All 4 Grand Slams") */
  ask: string
  /** how it is counted – per event, or once at the season's end */
  detail: string
  /** ⭐ v93 (L3-3): `ask` / `detail` as CopyRefs, BESIDE the English (the `LifeMoment.lineC` shape). The briefing is derived at snapshot time and never stored, so
   *  these are the whole of its localization surface: the dialog renders them under the locale (`eventText`), and under English they are `ask` / `detail` byte for byte. */
  askC?: CopyRef
  detailC?: CopyRef
}

/** ⭐ THE BRIEFING – round-18 #8, the owner: «перед началом сезона больших призов и чемпионатов
 *  присылать уведомление или попап … что она реально должна там участвовать, что есть такой
 *  регламент».
 *
 *  ⚠ THE REGULATION ALREADY EXISTED; WHAT DID NOT WAS ANYBODY SAYING SO. `mandatoryBindsRank` was
 *  read by engine internals only, so a career crossed into the top 50, the tour became compulsory,
 *  and the first the player heard of it was a per-event invoice at an entry deadline. That is what
 *  made a season read as a trap: forced entries, losses, and no one having told him the rule.
 *
 *  ⚠ EVERY NUMBER IN EVERY STRING HERE IS READ FROM `ECONOMY.mandatory` (and from the calendar's own
 *  anchor weeks), never typed into the copy. A briefing that can drift from the rule it explains is
 *  worse than no briefing – `tests/tour-briefing.test.ts` mutates the economy and watches each
 *  sentence move.
 *
 *  DERIVED, never persisted: non-null on exactly the weeks `mandatoryBindsRank` is true. Whether the
 *  player has already been shown it is a question about a DEVICE, not about a career, so it is a
 *  per-career localStorage watermark in App.vue – the same shape the injury report, the news, the
 *  trophy cabinet and the This-week dot all use, and the reason this shipped with no schema bump. */
export interface TourBriefing {
  /** the week the regime was first read as binding, for the kicker */
  week: number
  /** the standing that binds (ECONOMY.mandatory.maxRank), and hers */
  maxRank: number
  rank: number
  /** the one sentence that says which rule has started applying and why */
  lead: string
  /** what the tour requires, rung by rung */
  requirements: TourBriefingRow[]
  /** what declining costs – the zero that takes a counting slot first, because that is the price
   *  the design is actually about, then the ledger, then what is never owed at all */
  costs: string[]
  /** ⚠ THE CLOSING LINE IS THE RULING. «Мы ни за что не наказываем»: the tour has rules and the game
   *  has none, so the last thing the briefing says is that none of this is advice. */
  closing: string
  /** ⭐ v93 (L3-3): `lead`, `costs[i]` and `closing` as CopyRefs, BESIDE the English – index for index with `costs` (see `TourBriefingRow.askC`). */
  leadC?: CopyRef
  costsC?: CopyRef[]
  closingC?: CopyRef
}

/** Where an offer is in its life. `open` is the only state a decision is possible in; the others
 *  are terminal and the letter stays in the inbox as a record.
 *
 *  ⚠ `info` IS THE INFORMATIONAL LETTER'S STATE (W2-LADDER §6): a tournament-desk letter is not a
 *  decision - there is nothing to sign and nothing to refuse - so it is born terminal. It never
 *  lights the inbox dot (`isOfferLive` reads `open` only), never enters `offerAnswerError`'s happy
 *  path, and expiry means nothing to it. The obligations it announces get their TEETH in act 3
 *  (§6's penalty regime); in this wave the letter is the transparency itself. */
export type OfferState = 'open' | 'signed' | 'refused' | 'expired' | 'info'

/** WHOSE LETTERHEAD IS ON THE PAPER. The brand ladder a sponsor climbs: the shop in her town, a
 *  national label, a global one. `public/images/sponsors/<tier>.webp` is the mark, looked up by this
 *  key and by nothing else.
 *
 *  ⚠ THE RUNG SAYS WHICH OF HER LINES THE DEAL COVERS, AND THAT IS THE WHOLE LADDER (01.08,
 *  feat/brand-ladder). It is deliberately NOT a prestige number, because a prestige number would be
 *  a new stat the game would then have to explain. Main carries gear condition - strings, frame,
 *  shoes, each feeding the match attributes - so "how many of my lines are covered" is a sentence
 *  the player can already read off a screen he has:
 *
 *    local     strings only. The most frequent line and the truest lever (ECONOMY.equipment: the
 *              string bed dwarfs the frame), but frames and shoes stay hers.
 *    national  strings and frames.
 *    global    everything, and a hand with the travel.
 *
 *  AND IT IS READ OFF THE ARTWORK RATHER THAN INVENTED HERE, which is the same rule
 *  `ECONOMY.sponsorship.localBrand` already keeps. The three marks shipped before this slice did:
 *  local.webp says "STRING HOUSE – LOCAL. HONEST. TIGHT.", national.webp says "NETRALLY
 *  DISTRIBUTION – STRINGS. FRAMES. NATIONWIDE." and global.webp says "PLAY BEYOND – EQUIP. SUPPORT.
 *  ELEVATE.". The coverage ladder is written on the pictures; this type only names it. */
export type SponsorTier = 'local' | 'national' | 'global' | 'tour' | 'premium' | 'icon'

/** ⭐⭐ THE ADVERTISING LADDER – round 29 part two #19/#20, and it is a SECOND ladder rather than
 *  three more rungs of the one above. Weakest-first, like `SPONSOR_TIERS`, so an index comparison
 *  is a ladder comparison in both files that do one.
 *
 *    watch     WTA <= 200   a watchmaker, 2 shoot weeks – the rung that already shipped
 *    campaign  WTA <= 50    an airline's campaign, 4 shoot weeks
 *    house     WTA <= 10    a cosmetics house, 6 shoot weeks – the plan's cap for a whole year
 *
 *  ⚠ IT IS NOT THE KIT LADDER AND MUST NEVER BE FOLDED INTO IT. Every rung of `SponsorTier` is
 *  ENDEMIC – a tennis brand paying for tennis, in kit, fares and result bonuses – and every rung
 *  here is NON-ENDEMIC: a house that makes something else entirely, paying cash for her FACE. The
 *  two run at once by construction (`adSpokenFor` and `seasonSpokenFor` never read each other), so
 *  a girl may wear Baseline Athletic and be photographed for Quiet Hour in the same season, which
 *  is exactly what happens in the sport.
 *
 *  ⚠ AND THE PRICE IS TIME, WHICH IS WHY THE LADDER IS SHORT. A rung here asks for SHOOT WEEKS
 *  (`AdOfferTerms.shootCount`), and the plan's own ceiling is six a year – so three rungs at 2 / 4
 *  / 6 spend the whole allowance and there is no room for a fourth. See
 *  `ECONOMY.advertising.houses`, where the money and the weeks are sized against each other. */
export type AdTier = 'watch' | 'campaign' | 'house'

/** ⭐⭐⭐ ROUND 29 PART FOUR P6/P7 – THE PORTFOLIO IS CATEGORIES, NOT ABSTRACT SLOTS. The owner, off
 *  Bublik's actual sponsor list («одежда и обувь · ракетки и экипировка · часы · автомобили ·
 *  гидратация и напитки»): «У нас они частично есть уже. Можно даже текущих использовать двойной
 *  программой. И еще парочку накинуть – будет полный список.»
 *
 *  So concurrency is not «N deals» – it is ONE DEAL PER CATEGORY, which is how a real portfolio
 *  works (no portfolio read for the research holds two brands of one trade at once –
 *  docs/research/endorsement-tiers-and-academy-money.md §2/§7) and is instantly legible on screen:
 *  a shelf of named categories, filled or empty. The cap of «up to 4–6 concurrent» (§8) needs no
 *  constant at all – it is how many categories a standing has opened.
 *
 *    watches    the rung that already shipped (Quiet Hour) – opens first
 *    cars       §7 «add» – a local dealer at the bottom band, a marque at the top
 *    drinks     §7 «add» – hydration & drinks, Bublik's own list
 *    clothing   the DOUBLE PROGRAMME: the kit brand she already wears buys an ad campaign on top –
 *               two deals, one brand, separate letters, separate money (kit ≠ face)
 *    airline    Northmere Air, the shipped `campaign` rung's own trade
 *    fragrance  Rivelle, the shipped `house` rung's own trade – the icon-band category
 *    capstone   NOT a trade: the one $10M/yr × 8yr kit-shaped deal on top (§8), gated on tenure
 *               (4 seasons ENDED inside the top 10), one at a time by the same one-per-category rule
 *    lifetime   ⭐ ROUND 39 #3 – NOT a trade either: the once-per-career «пожизненно» letter, gated
 *               on the capstone's own tenure PLUS a Slam title, paying its year-fee for ever
 *               (`AdOfferTerms.lifetime` marks the paper; a signed one never lapses, which is
 *               what makes «once per career» fall out of the one-per-category rule for free)
 *
 *  ⚠ `AdTier` ABOVE IS NOT DELETED AND MUST NOT BE: letters written under the three-rung ladder are
 *  persisted in real saves, and `adCategoryOf` (engine/offers.ts) maps each old tier onto the
 *  category its house always was – watch→watches, campaign→airline, house→fragrance – so an old
 *  signed deal fills its category exactly as a new one would. */
export type AdCategory = 'watches' | 'cars' | 'drinks' | 'clothing' | 'airline' | 'fragrance' | 'capstone' | 'lifetime'

/** The categories that ARE trades – the six the catalogue prices per band. The capstone and the
 *  lifetime letter sit on top of the shelf with their own constants, so every reader of
 *  `ECONOMY.advertising.categories` speaks in this type and cannot index a row that is not there. */
export type AdTradeCategory = Exclude<AdCategory, 'capstone' | 'lifetime'>

/** THE THREE PROFESSIONAL RUNGS (W3-ACT2, act2-pro-tour.md section 7 - the owner's «да, надо
 *  продумать, предложи что-то», built). They are gated on the WTA rank, which is exactly as real as
 *  the two tables the rungs below read, and what they add is a KIND of money the junior ladder never
 *  had:
 *
 *    tour     WTA <= 200   full kit + a quarterly cash RETAINER + result bonuses from W75 up
 *    premium  WTA <= 50    retainer x5, APPEARANCE FEES (events that pay her to come, real at 250+),
 *                          and a bonus schedule that reaches the Slam rounds
 *    icon     WTA <= 10    the multi-year guarantee - the biggest retainer, the widest bonus, and a
 *                          term long enough to be an epilogue rather than a season
 *
 *  THE SECTION-7 QUESTION IS ANSWERED HERE, AND THE ANSWER IS "ONE LADDER, ORDERED BY GATE". The
 *  spec left it open («either `tour` replaces `global` for professionals, or the two ladders run side
 *  by side with one deal at a time across both - an owner's call at build time»), and W2-FIELD2
 *  settled it by moving the numbers: `global.maxWtaRank` went 31 -> 87 and `national`'s 125 -> 350
 *  when the W cuts were re-derived, so the professional gates now read
 *
 *      national 350  >  tour 200  >  global 87  >  premium 50  >  icon 10
 *
 *  which is a single monotone ladder with `tour` slotting in between the two junior-era rungs rather
 *  than colliding with either. `rungFor` reads it strongest-first and `raiseKitOffers` allows one deal
 *  at a time, so "side by side, one deal across both" is what ships - and it needed no new rule.
 *
 *  AND NONE OF IT SCALES WITH THE WEALTH CORRIDOR (the principle section 7 carries over). A
 *  retainer, an appearance fee and a result bonus are cheques somebody writes to the PLAYER, exactly
 *  like prize money, so they are identical for a working family and a wealthy one. See
 *  `prizeCentsFor`'s note, which is the same rule stated for the same reason. */

/** THE THREE LINES OF KIT the equipment model reads, and the unit the brand ladder is denominated
 *  in. `KitWear` is `Record<KitLine, number>` (engine/equipment.ts) so a fourth line - or a renamed
 *  one - cannot make the two disagree about what a deal covers. Apparel is NOT here: it is not a
 *  line the match reads, and a kit deal is not a clothing allowance. */
export type KitLine = 'strings' | 'frame' | 'shoes'

/** THE QUALITY LADDER, one rung per line, and the thing the PLAYER chooses (W3-KIT, owner: «давайте
 *  сделаем эти ручки для ракеток, обуви и прочего, чтобы пользователь мог выбирать»).
 *
 *  ⚠ FOUR RUNGS, AND THE SECOND ONE IS THE GAME AS IT SHIPPED. `composite` is exactly today's
 *  behaviour on every axis - no handicap, the service life `ECONOMY.equipment` already names, the
 *  injury factor it already produces - which is what lets a career from before this wave migrate onto
 *  it and open byte-identical. `alloy` sits BELOW it and the two above it are what money buys. See
 *  `ECONOMY.equipment.grades` for every number and for why the ladder cannot break the anti-destiny
 *  bound even in principle.
 *
 *  ⚠ AND THE ORDER IS THE LADDER'S OWN ORDER - `KIT_GRADES` (engine/equipment.ts) walks it to decide
 *  what "up" and "down" mean at the till. A rung inserted in the middle re-prices every save that
 *  holds a rung above it, so the array is the one place the sequence is written down. */
export type KitGrade = 'alloy' | 'composite' | 'performance' | 'pro'

/** Which rung she is on, per line. Persisted (schema v37) - it is a DECISION the parent took, and a
 *  decision is the one class of fact this engine never re-derives. */
export type KitGrades = Record<KitLine, KitGrade>

/** HER KIT AS THE SAVE HOLDS IT (schema v37): the rung on each line, and the week she was last put on
 *  a brand-new one of them BY CHOICE.
 *
 *  ⚠ `sinceWeek` IS NOT A SECOND PURCHASE SCHEDULE. The family's recurring gear buys stay exactly
 *  where they always were - drawn off `seed:gear:<category>`, billed by `resolveGear` - and this
 *  records only the over-the-counter purchase the PLAYER made, so that buying a frame today means she
 *  is holding a new frame today. `kitWearAt` reads whichever of the two is more recent. Zero for a
 *  line she has never bought by hand, which is what every migrated career carries and what makes the
 *  migration a no-op on wear. */
export interface KitState {
  grade: KitGrades
  sinceWeek: Record<KitLine, number>
}

/** One line of her kit, as the Money screen reads it. Derived at snapshot time from `KitState` plus
 *  `ECONOMY.equipment` - no screen re-derives a price, a rung order or a condition. */
export interface KitLineView {
  line: KitLine
  /** the rung she is on now */
  grade: KitGrade
  /** the catalogue's own name for that rung, in the game's fictional-brand voice */
  label: string
  /** one line of what it IS - the shop's blurb, not a stat sheet */
  blurb: string
  /** her CONDITION on this line right now, 0 = as new, 1 = spent (`kitWearAt`'s units) */
  wear: number
  /** ⚠ HOW MANY OF THE RUNG'S GOOD WEEKS ARE STILL IN FRONT OF HER (round 21 item 10, owner: «В
   *  разделе bills возле выбранной позиции и "# good weeks" написать "(3 left)" - сколько осталось»).
   *
   *  `rungs[].goodWeeks` is what a rung BUYS from new and says nothing about the set she is actually
   *  holding, so a fourteen-week-old string job read exactly like a fresh one. This is that same
   *  number minus the line's real age, and it hits 0 on the week `wear` reaches the Worn edge - one
   *  clock, so the count and the condition word cannot disagree. See `goodWeeksLeftFor`.
   *
   *  null when a signed deal is holding this line under that edge: the brand keeps it fresh, so
   *  nothing is counting down and the screen prints no countdown. */
  goodWeeksLeft: number | null
  /** what the family's recurring bill for this line costs at each rung, cents - the mid of the
   *  background's own band times the rung's price factor, so the corridor is visible at the till.
   *
   *  `payableCents` is what the FAMILY would actually hand over for that rung today, after a signed
   *  deal's allowance (08.08). It equals `priceCents` when nobody is covering the line, and the
   *  screen must print IT rather than deriving the discount itself - the till is the only authority
   *  on what a purchase costs, and until this wave the two disagreed by the whole price.
   *
   *  `goodWeeks` is what the rung BUYS, in weeks before the line reads "Worn" - the only honest unit
   *  for a model in which fresh kit is exactly neutral and wear only ever subtracts. See
   *  `goodWeeksFor`; it is not a power figure because there is no power figure to give. */
  rungs: {
    grade: KitGrade
    label: string
    blurb: string
    priceCents: number
    payableCents: number
    goodWeeks: number
    owned: boolean
  }[]
  /** true while a signed deal covers this line - the brand is supplying her, so the rung she picks
   *  changes what she is billed and almost nothing about how fresh she is (see `kitFreshCap`) */
  sponsored: boolean
}

/** THE SIGNED KIT DEAL AS THE BILLS PAGE READS IT - one running contract, or null.
 *
 * ⚠ IT EXISTS BECAUSE THE QUOTA WAS INVISIBLE (09.08, and the owner diagnosed it himself): «Списались
 * расходы на весь шмот на 38 неделе 34 года, несмотря на наличие спонсора, bills подсвечивает, что
 * всё на нём, но значки free ушли… а почему цена в bills отличается от цены в списаниях? Я понял
 * почему – видимо мы выбрали квоту.»
 *
 * `kitAllowanceCents` is a per-SEASON pot and `world/kit.ts` has always computed what is left of it,
 * but only the purchase dialog ever quoted the figure - so kit that was free last week was charged
 * this week with no warning, the "free" badges vanished unexplained, and the Bills sticker disagreed
 * with the ledger's charge. Both are the same fact seen from two sides, and the missing half is the
 * RUNNING BALANCE. Derived at snapshot time from the persisted offer, like every other view block:
 * a screen that subtracted `coveredCents` itself would be a second authority on the one number the
 * till is the authority on.
 *
 * ⚠ AND IT CARRIES THE TERM (`fromWeek` / `untilWeek` / `seasons`), which is the other half of the
 * same complaint - «Непонятно на какое количество лет спонсор контракт заключает, нигде не видно
 * этой информации». All three were persisted and none of them reached a surface. */
export interface KitDealView {
  /** whose kit she is in - see SponsorTier. */
  tier: SponsorTier
  /** the brand as it signs, frozen on the deal at arrival. */
  brand: string
  /** which of her three lines this deal pays for. */
  covers: readonly KitLine[]
  /** the season's pot, in cents - what the brand will spend on her kit before it stops. */
  allowanceCents: number
  /** ...how much of it this season has already been spent (`Offer.coveredCents`). */
  spentCents: number
  /** ...and what is left, which is the number the parent needs and never had. Never negative. */
  remainingCents: number
  /** how many seasons the contract runs for, and the two weeks that bound it. */
  seasons: number
  fromWeek: number
  untilWeek: number
  /** tournaments she owes them this season, so the obligation is legible where the money is. */
  minEventsPerSeason: number
}

// --- THE SHOP (schema v63, docs/specs/the-shop-2026-08.md) ---------------------------------------
// The parent's own money, on the Budget tab beside Spend / Bills / Ledger. `KitLineView`'s shape and
// `KitLineView`'s rule: the screen never prices a rung and never derives a loss.

/** ⭐⭐⭐ ROUND 34 #19 – THE FOUR WINDOWS ON THE FUND'S CHART, IN MONTHS, and they are HIS four:
 *  «с возможностью выбрать промежуток… 6 месяцев, 1 год, 2 года, 5 лет».
 *
 *  ⚠ THE NUMBERS LIVE HERE AND THE WORDS LIVE ON THE SCREEN, which is this protocol's usual split.
 *  The engine reads the LARGEST of them to know how long a series to send (`shopView`), the screen
 *  reads all four to draw the picker, and a fifth window added tomorrow is one entry rather than two
 *  edits that could disagree about what «2 years» means.
 *
 *  ⚠ WHOLE CALENDAR MONTHS, so the five-year window is exactly the 60 points his own sentence
 *  arrives at – see `unitPriceHistory`, which is where a month is defined. */
export const SHOP_PRICE_RANGE_MONTHS = [6, 12, 24, 60] as const

/** One point of a rung's price chart: the career week the month opened on, and that month's AVERAGE
 *  unit price in WHOLE cents. Rounded once, in the engine – no screen divides a price. */
/** ⭐⭐⭐ v78, ROUND 41 #22 – ONE MARK ON THE FUND'S CHART: when the family bought, what left the
 *  wallet, and what a unit cost them that week.
 *
 *  ⚠⚠ IT IS A VIEW AND NOT THE PERSISTED `AssetEntry`, and the extra field is the whole reason.
 *  `unitPriceCents` is `cents / units` – money arithmetic – and THE SHELF'S SCREEN DOES NOT PRICE
 *  ANYTHING (`ShopRowView.unitPriceCents`'s own rule, and `MoneyScreen`'s: every figure is whole
 *  cents the engine already rounded, and the chart geometry maps cents onto a viewBox and does no
 *  money arithmetic at all). Rounded ONCE, in `shopView`, exactly as the row's own unit price is.
 *  Storing it would have been the alternative and it is refused for the reason `avgUnitPriceCents`
 *  is not stored either: it is derivable from two numbers the save already holds, to the cent.
 *
 *  ⚠ `units` AND `unitPriceCents` ARE BOTH NULL ON A RUNG WITH NO UNITS – a car, a house, a boat, an
 *  academy stage. Those rungs carry no chart either, so nothing draws these marks today; the fields
 *  are null rather than absent because a view is read by a template and `null` renders as a decision
 *  while `undefined` renders as a bug. */
export interface ShopPurchaseView {
  /** the week the money left the wallet. */
  week: number
  /** what left the wallet for THIS purchase, in whole cents – never the holding's running total. */
  cents: number
  /** what it bought, in units, or null on a rung that has none. Fractional, like `unitsHeld`. */
  units: number | null
  /** what ONE unit cost them that week, in whole cents – `cents / units`, rounded once here. */
  unitPriceCents: number | null
}

export interface ShopPricePoint {
  week: number
  cents: number
}

/** ⭐ WHICH KIND OF THING ON THE SHELF, DECLARED ONCE (F-06, 26.09). It was spelled out here and
 *  again on `ShopItem` (`engine/world/assets.ts`) – the catalogue rung and the row the screen reads –
 *  and round 29 #5 and P7 each had to edit both. `assets.ts` imports it; the engine may read the
 *  protocol and this closes no cycle.
 *
 *  Both declarations' notes, kept verbatim:
 *
 *  ⭐ ROUND 29 #5 added 'boat' | 'plane' | 'academy' (§3f, §3g): the COMMISSIONED families –
 *  ordered, waited for, and kept every week – and the one thing on the shelf that is built in
 *  stages and outlives the career. ⭐ ROUND 29 PART FOUR P7 added 'business': the rungs that
 *  EARN every week – the merch brand, the parent's first business, income riding on fame.
 *
 *  ⭐ ROUND 29 #5 added 'boat' | 'plane' | 'academy' (§3f, §3g) – the two commissioned families
 *  and the one thing on the shelf that is built in stages. ⭐ ROUND 29 PART FOUR P7 added
 *  'business' – the rungs that EARN every week (the merch brand; see world/business.ts). */
export type ShopFamily = 'investment' | 'car' | 'house' | 'business' | 'boat' | 'plane' | 'academy'

/** One rung of the shelf, as the Money screen reads it. */
export interface ShopRowView {
  id: string
  family: ShopFamily
  /** 'fixed' – one price. 'open' – the family names an amount, at least `entryCents`. */
  stake: 'fixed' | 'open'
  label: string
  blurb: string
  /** the price, or the MINIMUM on an 'open' rung. */
  entryCents: number
  /** ⚠ A WHOLE NUMBER OF PERCENT A YEAR, SIGNED, and negative on every car by design (§3b: «this
   *  family exists to LOSE money and that is the point»). Derived from `annualRateBps` at the
   *  boundary rather than on screen – the owner's rule of 26.08, «у пользователя целые в
   *  интерфейсе», the same one `shownCondition` follows. */
  annualRatePct: number
  /** ⭐⭐⭐ ROUND 30 #9 – HOW MANY YEARS OF ITS OWN INCOME THIS RUNG IS WORTH, or null on every rung
   *  that is not a business (which is all but one of them today).
   *
   *  ⚠ IT IS ON THE VIEW BECAUSE `annualRatePct` CANNOT DESCRIBE THIS RUNG. A merch brand's worth is
   *  not what was paid for it worn down by a rate – it is years of what it takes in, and its rate is
   *  a dead 0. A screen reading only the rate would say «neither gains nor loses» about the one thing
   *  on the shelf whose value moves with her career, which is exactly the sentence round 30 #11 is
   *  about. See `assetWorthCents`' third branch.
   *
   *  ⚠⚠ ROUND 30 #23 – IT IS THE CAREER'S OWN MULTIPLE AND NOT THE CATALOGUE CONSTANT, and the
   *  distinction is load-bearing since 30.08: the rung's `ShopItem.earningsMultipleX` is now the BASE
   *  a brand starts at, and `world/brand.ts` adds what her seasons, her top-20 finishes, her finals
   *  and her win rate earned on top. So this field MOVES over a career, where it used to be a
   *  constant, and a consumer that compares it against the catalogue is comparing two different
   *  numbers. WHOLE, rounded once in `shopView` – «у пользователя целые в интерфейсе». */
  earningsMultipleX: number | null
  /** ⭐⭐⭐ ROUND 30 #8 AND #10 – WHAT THE FAMILY CALLED THIS FAMILY OF RUNGS, or null on a rung whose
   *  family carries no name (every car, house, boat, plane and investment) and on one it has not
   *  bought yet. ⚠ IT IS THE **FAMILY'S** NAME AND NOT THE ROW'S, so all four academy stages read the
   *  same string – the institution has one name and it was given when the land was bought. */
  name: string | null
  /** ⭐⭐⭐ ROUND 30 #8 AND #10 – THE NAMES THE GAME OFFERS FOR THIS PURCHASE, best first, and EMPTY
   *  on every row that is not about to name anything.
   *
   *  ⚠⚠ NON-EMPTY IS THE PREDICATE THE SCREEN DRAWS THE PICKER ON, and the engine decides it – a
   *  nameable family the household does not own yet. The screen never works out whether a purchase
   *  names something; `buyAsset` re-derives the same question and would ignore a name it did not ask
   *  for (invariant 1: every command is re-validated engine-side).
   *
   *  ⚠ EVERY ENTRY IS ALREADY SANITISED AND WITHIN `ASSET_NAME_MAX_CHARS`, so a suggestion is
   *  something the player could have typed and the chip and the field cannot disagree about length. */
  nameOptions: string[]
  /** what the family paid for it, or null when it does not own one. */
  paidCents: number | null
  /** what it is worth now (the stored `valueCents`), or null when it does not own one. */
  valueCents: number | null
  /** ⚠ THE LOSS, AS ONE SIGNED NUMBER OF CENTS, computed here so no screen subtracts two figures
   *  and no two screens can subtract them differently (§5's whole argument for storing the value).
   *  Null when unowned. */
  changeCents: number | null
  /** ...and the same difference as a WHOLE percentage of what was paid, rounded ONCE here. Null when
   *  unowned, and null on a zero-paid row rather than a division by nothing. */
  changePct: number | null
  /** which week it was bought, so the screen can say how long they have had it. Null when unowned. */
  boughtWeek: number | null
  /** ⭐⭐⭐ ROUND 30 #14 – WHAT ONE UNIT COSTS THIS WEEK, in whole cents. Null on every rung that is
   *  not held in units, which is every car, house, boat, plane, academy stage and business.
   *
   *  THE OWNER: «доли… будут давать разные точки входа, как в жизни.» The entry price is a fact
   *  about the WEEK and not about the family, so it is on the row whether or not they own one –
   *  that is what makes «зашёл на пике при цене 7-8к» a thing a player can see himself doing. */
  unitPriceCents: number | null
  /** ...HOW MANY THEY HOLD. Null when unowned or when the rung is not unit-priced.
   *
   *  ⚠ THE ONE FRACTIONAL FIGURE ON THIS VIEW, and it is deliberate: units are a COUNT of shares,
   *  not money, and $5,000 into a $4,000 unit is 1.25 of them. The owner's «у пользователя целые в
   *  интерфейсе» is about money – rounding this would hide a quarter of a holding. Two places on
   *  screen; `tests/shop.test.ts`'s whole-numbers arm names it as the exception it is. */
  unitsHeld: number | null
  /** ...AND THE PRICE THEY AVERAGED AT, in whole cents – `paidCents / units`. Null when unowned or
   *  not unit-priced.
   *
   *  ⭐⭐ THE NUMBER THE DECISION IS MADE AGAINST. Below today's price and the family is up; above it
   *  and «усредниться или зафиксировать убыток» is a real fork rather than a feeling. It moves only
   *  when they BUY – a part sale takes the same fraction of the cash and of the units, so realising
   *  a loss leaves the average where it was. */
  avgUnitPriceCents: number | null
  /** ⭐⭐⭐ ROUND 34 #19 – WHAT ONE UNIT HAS COST, ONE AVERAGED FIGURE A MONTH, oldest first – or null
   *  on every rung that has no chart to draw.
   *
   *  THE OWNER, 02.09: «для индексного фонда давай график нарисуем с точками его стоимости за пай с
   *  возможностью выбрать промежуток… 6 месяцев, 1 год, 2 года, 5 лет. Мы же сможем хранить по одной
   *  цифре за месяц средней»
   *
   *  ⚠⚠ NON-NULL IS THE PREDICATE THE SCREEN DRAWS THE CHART ON, and the engine decides it: a rung
   *  that RIDES THE MARKET (`ShopItem.volBps`), which is the index fund he named and any wilder fund
   *  added to the catalogue tomorrow. The deposit is deliberately not one – its price is a dead-flat
   *  exponential, so a chart of it would be a line with nothing to read, and he did not ask for one.
   *  ⚠ AND IT IS ON THE ROW WHETHER OR NOT THEY OWN ONE, like `unitPriceCents` above and for the same
   *  reason: «зашёл на пике при цене 7-8к» is a decision made BEFORE buying.
   *
   *  ⚠ NOTHING IS STORED IN THE SAVE. The series is derived from the career seed on every read –
   *  `unitPriceHistory`'s header carries the argument and the one thing storage would have bought.
   *  A career of any age therefore has its whole chart, including one that predates this item.
   *
   *  ⚠ SHORT ON A YOUNG CAREER, and that is the honest answer rather than a padded one: a family in
   *  its first season has three points because three months have happened. Never longer than the
   *  largest of `SHOP_PRICE_RANGE_MONTHS`. */
  priceHistory: ShopPricePoint[] | null
  /** ⭐⭐⭐ v78, ROUND 41 #22 – WHERE THE FAMILY BOUGHT, oldest first: one row per purchase into this
   *  holding, each with its own week, its own money and the units that week's price bought.
   *
   *  THE OWNER, round 41 #22: «В index fund можем делать отметки на графике когда была покупка с
   *  микро попап при hover/клике с суммой и датой?»
   *
   *  ⚠⚠ IT IS THE ROW'S `OwnedAsset.entries`, COPIED, and that field's own block carries the whole
   *  argument for why it had to be persisted rather than derived – `boughtWeek` is the first buy
   *  only, `paidCents` a blended net sum, the feed prunable, the ledger a weekly total. This is the
   *  one thing on this view that a save written before v78 genuinely cannot supply.
   *
   *  ⚠ EMPTY ON EVERY RUNG NOBODY OWNS, and empty on every holding bought before v78 – which is the
   *  same sentence the save makes rather than a gap: no purchase was recorded, so no mark is drawn.
   *  Unlike `priceHistory` above it is never null, because «not owned» and «owned, nothing recorded»
   *  are both honestly the empty list and a third state would be a distinction with no reader.
   *
   *  ⚠ THE SUM OF `cents` HERE IS NOT `paidCents` ON THIS SAME ROW once a part sale has happened,
   *  and nobody should make it one: `paidCents` is the cost of what is STILL HELD, and these are what
   *  the family DID. See `AssetEntry`. */
  purchases: ShopPurchaseView[]
  /** can the family afford to open this rung THIS WEEK? False never hides the row and never draws a
   *  progress bar (§2: «never a locked row, a progress bar or a teaser») – the price stays on screen
   *  and the control is simply not pressable. */
  affordable: boolean
  /** ⭐⭐ ROUND 29 #5, §3f – WHAT IT COSTS EVERY WEEK TO KEEP, in cents, once it is delivered. Zero
   *  on every rung that has no upkeep, which is every car, house and investment.
   *
   *  ⚠ IT IS THE PRICE'S OWN PERCENTAGE AND NOT THE CURRENT VALUE'S, so the figure a player was
   *  quoted on the day he ordered is the figure he goes on paying – see `assetUpkeepCents`. */
  upkeepCents: number
  /** ⭐⭐ ROUND 29 PART FOUR P7 – WHAT IT BRINGS IN EVERY WEEK, RIGHT NOW, in cents: the merch
   *  brand's fame-driven line and a delivered academy stage's reputation-driven one, each read off
   *  the same functions the till banks through (world/business.ts – one arithmetic, so the card
   *  and the ledger cannot quote two businesses). Zero on every rung that earns nothing, on every
   *  rung not owned, and on a stage still on order.
   *
   *  ⚠ THE MIRROR OF `upkeepCents` ONE FIELD UP, and deliberately NOT netted against it (round 29
   *  #10's lesson): a rung that both kept a crew and sold shirts would carry both figures. */
  incomeCents: number
  /** ⭐ §3f – HOW MANY WEEKS FROM THE ORDER TO THE THING, for a rung that is commissioned rather
   *  than bought. Zero on everything that arrives at once. */
  buildWeeks: number
  /** ⭐ §3f – THE WEEK THIS ONE ARRIVES, while the family is still waiting for it; null once it is
   *  here and null when it is not owned. A contract cannot be sold, so the screen draws no Sell
   *  control against it – it says when the thing is due instead. */
  readyWeek: number | null
  /** ⭐ §3g – the rung that has to be owned before this one can be bought (the academy's stages),
   *  or null when the rung stands on its own. Never hides the row: the price and the stage are on
   *  screen, and the control is simply not pressable yet. */
  requiresId: string | null
  /** ...and whether that requirement is met. True on every rung that has none. */
  requirementMet: boolean
  /** ⭐⭐⭐ THE SECONDARY MARKET, S5 (spec §2g) – THE ENGINE'S QUOTE FOR THIS ROW, verbatim, and ABSENT on everything that cannot be listed:
   *  parked cash, a rung nobody owns and a contract still in delivery. ⚠ FOR THE ACADEMY IT IS THE LOT'S: every delivered stage's row carries
   *  the same quote, because any stage's id names the lot. The popup PRINTS it and derives nothing (the parity law,
   *  docs/specs/engine-ui-parity-2026-09.md): every week, price and the fire figure below is `assetSaleQuote`'s own number. */
  quote?: AssetSaleQuote
  /** ⭐ S5 – PRESENT ONLY WHILE THE ROW (FOR THE ACADEMY, THE LOT) IS ON THE MARKET: the week the ad went up and the ABSOLUTE week it goes
   *  stale (`listingStaleWeek` – the quote's span less the market's memory of an earlier ad). The badge flips at that week and the stale letter
   *  arrives in it, both off the one function. */
  listing?: { sinceWeek: number; staleAtWeek: number }
  /** ⭐ S5 – WHAT «SELL NOW» WILL WRITE IN THE LEDGER, asked of the engine rather than worked out on a screen: the name the ledger row carries
   *  (`listingLabel` – the academy answers to the name the family gave it) and the SIGNED difference between the fire price and what the lot cost
   *  (`saleTail`'s own number, summed over the stages for the academy). Present exactly when `quote` is. The confirm sentence prints both, so it
   *  cannot say a different thing from the row the sale writes. */
  fire?: { label: string; changeCents: number }
}

/** THE SHELF. Present on every snapshot, and OPEN on every snapshot since round 29 part two #6.
 *
 *  ⚠ `unlocked: boolean` AND `lockedDetail: string` STOOD AT THE TOP OF THIS INTERFACE and went with
 *  the gate, on his ruling of 29.08 («магазин открыт всегда с начала игры»). §2's «visible from the
 *  first week of the PROFESSIONAL era, never in the junior years» is overturned by the owner; the
 *  reasoning, and what the two fields carried, are written out where the predicate stood in
 *  engine/world/shop.ts. Not persisted, so nothing is owed: `ShopView` is a snapshot view. */
export interface ShopView {
  /** every rung, cheapest first. */
  rows: ShopRowView[]
  /** ⭐ §2 – WHAT AN EMPTY SHELF SAYS: the cheapest thing on it and its price, so the screen names a
   *  real object at a real number rather than teasing one. Null once the family owns anything. */
  cheapestId: string | null
  /** how many rungs the family owns – the screen's own «is the shelf empty» question, answered here
   *  rather than by counting rows on the far side. */
  ownedCount: number
  /** what everything they own is worth added up, in cents. Zero when they own nothing. */
  ownedValueCents: number
  /** ⭐⭐ ROUND 29 #5, §3f – WHAT THE SHELF COSTS TO KEEP, every week, in cents. The sum of every
   *  DELIVERED rung's upkeep; zero for a family that owns nothing that has any, which is every
   *  family that has not commissioned a boat or a plane. Already inside
   *  `coachBilling.household.outgoingCents` – this is the shelf's own share of it, named. */
  upkeepCents: number
  /** ⭐⭐ §3f -> ROUND 29 PART TWO #8 – THE VACATION PACKAGES THE SHELF HAS MADE FREE, by id. Empty
   *  for every family that has not taken delivery of a yacht.
   *
   *  THE OWNER, #5: «а неделя на яхте (при наличии яхты) вполне может стать новой строкой
   *  отпуска.» Then #8: «на постоянку добавить в ленту сначала с реальной стоимостью, а после
   *  покупки яхты это станет бесплатным» – so since #8 the row is on every family's sheet and this
   *  list answers "is it free for THIS family", not "may they see it".
   *
   *  ⚠ THE ENGINE ANSWERS THE PRICE, NEVER THE SCREEN, and this is the field that carries the
   *  answer to the sheet: quote, recommendation and booking all go through `vacationPriceCents`
   *  with the granted list, and `bookVacation` re-prices off the WORLD's own grant – so a sheet
   *  left open on a career that has just sold the boat books at the real quote (and the
   *  affordability guard still refuses a family that cannot pay it), never at the stale free one.
   *  A package that is not `freeOnceGranted` is never in here – it never needed granting. */
  vacationIds: string[]
  /** ⭐⭐⭐ ROUND 43 #5 – HER SHARE OF WHAT THE BUSINESS SHELF EARNS, as WHOLE PERCENT, rounded ONCE
   *  here at the snapshot boundary (`kidSharePct`'s rule, two files over, and for the same reason: a
   *  component may not do money arithmetic).
   *
   *  ⚠⚠ IT EXISTS BECAUSE THE TAB WAS LYING BY OMISSION AND HE CAUGHT IT. He asked whether Zoe's
   *  brand was right: «13000 в неделю при стоимости бренда 28м+». It was: `worth = weekly GROSS
   *  × 52 × multiple` with the multiple hard-capped at `value.maxX = 20`, so $13k of GROSS could never
   *  support $28M – but $13k is not gross. `familyWeeklyCents` hands the family
   *  `assetWeeklyIncomeCents − assetKidShareCents`, and her share is the PRIZE ramp (10% from 18,
   *  capped at 60% at 23). Unwound: $13,000/0.40 = $32,500/wk → $1.69M/yr → a multiple of 16.6×,
   *  inside the band and near its top, which is right for a mature star. The arithmetic was never
   *  wrong; the SCREEN put his 40% of the income beside the whole business's worth and named neither.
   *
   *  ⭐ SO THE LINE IS LIVE AND NOT A LITERAL. Her share ramps, and a hard-coded «60/40» would lie to
   *  a nineteen-year-old – which would be the same defect this field exists to remove.
   *
   *  ⚠ ZERO BEFORE THE RAMP OPENS, and that is a fact rather than a placeholder: under eighteen she
   *  takes nothing from the shelf, so the family's figures ARE the whole income and the line has
   *  nothing to explain. */
  kidBusinessSharePct: number
}

/** What a kit deal actually commits both sides to. FIXED AT ARRIVAL and never re-read from
 *  `ECONOMY` afterwards, which is the rule that makes the deadline mean something: a letter held for
 *  three weeks is the same letter, and the spec's §2 warning ("terms never improve while you hold
 *  the letter") is enforced by the terms being a snapshot rather than a formula.
 *
 *  ⚠ EVERY FIELD HERE IS ON THE PAPER, and that is a hard rule rather than a nicety
 *  (spec §3): "a letter whose consequence is not on its face is a trap rather than a decision". If a
 *  term is added to this interface it has to appear in the letter's own words in the same commit. */
export interface KitOfferTerms {
  /** whose letterhead – see SponsorTier. */
  tier: SponsorTier
  /** the shop's name, as it signs the letter. */
  brand: string
  /** WHAT THE SHOP SPENDS ON HER KIT over the season, in cents. A ceiling, not a cheque: it pays her
   *  racquet, string and shoe bills as they land until this much has been spent, and the family
   *  never sees a penny of it as money. `ECONOMY.sponsorship`'s already-balanced figure. */
  kitAllowanceCents: number
  /** ...AND THE FLOOR UNDER HER KIT'S CONDITION, 0..1 in `KitWear`'s units (0 = as new, 1 = spent).
   *  A sponsored player restrings when the bed dies, not when the budget allows, so no COVERED line
   *  of her kit is allowed past this much wear while the deal runs. See `kitWearAt`.
   *
   *  ⚠ IT APPLIES TO `covers` AND TO NOTHING ELSE (01.08). Before the brand ladder there was one
   *  rung and it supplied all three lines, so a scalar cap and a per-line cap were the same object.
   *  They are not any more, and the difference IS the ladder: a local deal keeps her strings fresh
   *  and lets her frame age exactly as it always did. */
  freshCap: number
  /** ⚠ WHICH OF HER LINES THIS DEAL COVERS - the rung, as a fact rather than as a label, and the one
   *  field the whole slice turns on. It governs BOTH halves of what a sponsor does: which gear BILLS
   *  the brand picks up (`resolveGear`) and which wear lines the freshness ceiling holds down
   *  (`kitFreshCap` -> `kitWearAt`). One list, both effects, so the letter's promise and the match's
   *  arithmetic cannot drift apart.
   *
   *  Frozen at arrival like every other term: a deal signed when `local` meant one thing goes on
   *  meaning that for its whole life, which is why this is stored rather than re-derived from
   *  `tier`. */
  covers: readonly KitLine[]
  /** WHAT SHARE OF A TRIP'S FARE THE BRAND PICKS UP, 0..1. Zero for every rung that does not touch
   *  travel, which today is local and national - `junior-economics.md`: "travel sponsorship only
   *  after national/international wins", so it is the top rung's and nobody else's.
   *
   *  ⚠ FOR **HER** SEAT IT GOES THROUGH `travelCostFor` AND NOWHERE ELSE. That function is THE
   *  definition the charge, the refund and the planner's quoted price all read; a second computation
   *  of the same discount is arbitrageable (enter at the covered price, withdraw at the full refund,
   *  repeat).
   *
   *  ⚠⚠ AND SINCE 17.08 THE SAME NUMBER COVERS **THE COACH'S** SEAT TOO, at the rungs that pay prize
   *  money - `coachTravelFareFor`, round-21 #2. It is deliberately the same field and not a sibling:
   *  the owner rejected a separate flat term as «лишняя логика», and measurement agreed with him -
   *  the separate term produced identical fares for every family without a scholarship. So ONE
   *  sponsor share is read for two seats and there is nothing to keep in step.
   *
   *  ⚠ THE SCHOLARSHIP IS THE ASYMMETRY, and it is the 15.08 ruling: `travelCostFor` also composes
   *  the academy's needs-based cover, and THAT one reaches her seat alone. A rescue does not fly the
   *  entourage; a contract may. `tests/support-never-pays-the-coach.test.ts` holds both halves. */
  travelShare: number
  /** HOW MANY SEASONS IT RUNS. One for the local shop, more for the rungs above it -
   *  `02-tennis-economics.md` puts junior equipment deals at "3-4 year terms", and a term longer
   *  than a season is what makes ONE BRAND AT A TIME cost something: a deal that is still running
   *  when the better letter is written is a deal that turns it away. */
  seasons: number
  /** ⚠ THE DOMESTIC STANDING SHE HAS TO KEEP, or absent when the deal does not ask for one.
   *
   *  This is the national rung's own term and it is why it exists: domestic points buy exactly two
   *  things once the ITF tour opens, and one of them is switched off, so National is four weeks a
   *  season at $120 entry plus $400+ travel that buy nothing for a player already at the top of the
   *  domestic table. A national-tier deal gated on her place AT HOME means the domestic ladder has a
   *  job for as long as the contract does: the standings are a rolling 52-week best-6, so a season
   *  spent entirely abroad decays her domestic points to nothing, she slides out of this band, and
   *  the brand does not stay. */
  keepDomesticRank?: number
  /** WHAT SHE OWES IN RETURN: tournaments she must enter over the season for the shop to write
   *  again. A sponsor pays to be SEEN (spec §4.1), and this is the obligation that makes the deal a
   *  decision rather than a free win – the bench says playing more loses. */
  minEventsPerSeason: number
  /** THE QUARTERLY CASH RETAINER, in cents per QUARTER, or absent at the rungs that pay only in kit
   *  (W3-ACT2 section 7). The first money any sponsor has ever handed this family - every rung below
   *  pays in gear, which is the junior tour's own truth, and a professional's contract is a salary.
   *
   *  QUARTERLY AND NOT ANNUAL, because that is what the spec asks for and because it is the shape
   *  that makes it feel like a wage: four arrivals a season, on weeks she can plan against, rather
   *  than one number at the boundary that reads like the old cheque this whole system replaced.
   *
   *  IT DOES NOT SCALE WITH THE WEALTH CORRIDOR - see SponsorTier. */
  retainerCents?: number
  /** WHAT AN EVENT PAYS HER TO TURN UP, in cents, or absent below `premium`. A NEW INCOME LINE and
   *  the first one in the game that is not earned by winning: at the top of the real sport a
   *  tournament pays a name to be on its poster, and it is real from the 250s up.
   *
   *  `appearanceFromTier` is the rung it starts at, stored on the deal rather than derived so a
   *  contract signed under one catalogue keeps its own terms if the ladder is ever retuned. */
  appearanceFeeCents?: number
  appearanceFromTier?: TierId
  /** THE RESULT BONUS, as a SHARE OF THE TOURNAMENT'S OWN CHEQUE, or absent at the rungs that pay
   *  none. A share rather than a schedule of numbers, and that is deliberate: the prize table is
   *  already a per-finish curve the research doc anchored, so a bonus expressed against it inherits
   *  its shape for free and can never invert it (a semi-final bonus larger than a title one). It
   *  also means the bonus grows with the rung she is winning at without a second table to maintain.
   *
   *  `bonusFromTier` is where the schedule starts - W75 for `tour`, and the bigger rungs reach
   *  further down - stored on the deal for the same reason `appearanceFromTier` is. */
  bonusShare?: number
  bonusFromTier?: TierId
  /** ⚠ SET ONLY ON THE END-OF-DEAL LETTER (see `KitEndReason`), never on an offer. Its presence is
   *  what makes a kit letter a NOTICE rather than a proposal: no Sign/Refuse, no deadline, just the
   *  brand saying what happened and why. The rest of the terms are copied from the deal that ended
   *  so the notice can quote its own numbers - what they asked for, what she played. */
  ended?: KitEndReason
  /** end-of-deal letter only: how many events she actually entered in the season under review. */
  endedEventsPlayed?: number
  /** ⚠ THIS LETTER IS THE BRAND SHE HAS BEEN WITH ASKING FOR ANOTHER YEAR (owner, 10.08), not a new
   *  brand introducing itself. Every other field is copied verbatim from the contract that is ending -
   *  a renewal is the same deal offered again, on the same paper - so this flag is the ONLY thing that
   *  tells the two apart, and the letter's opening line is what it changes. See `raiseKitRenewal` for
   *  why it arrives on the window's LAST week and why it rolls no dice.
   *
   *  ⚠ ADDITIVE AND OPTIONAL, SO NO SCHEMA BUMP - the same move `EntryLetterTerms.releasedBy` shipped
   *  as. An old save's letters simply lack it and render exactly as they did; there is nothing to
   *  back-fill, because before this wave no letter was ever a renewal. */
  renewal?: boolean
  /** ⭐⭐⭐ ROUND 39 #17, HIS RULING OF 08.09 – THIS LETTER IS A RENEWAL NOTICE FROM THE HOUSE THAT
   *  ALREADY DRESSES HER AND ALREADY PAYS HER FOR POSTERS («мы можем прислать не просто новое письмо
   *  Meridian Sport с целью "подпиши, если пропустишь, то без формы", а уведомление о продлении»).
   *  It is the apparel bond's guaranteed letter (`apparelBondLetter`), and the flag exists because
   *  the paper's VOICE is the whole of what he asked for: that house is CONTINUING, not competing.
   *
   *  ⚠ IT IS NOT `renewal`, AND THE TWO MAY NEVER BE COLLAPSED. `renewal` means the contract that is
   *  ending offered again on the same paper – `raiseKitRenewal` copies its terms verbatim, and the
   *  letter says «the same deal, another year». This one carries the terms of the rung she clears
   *  TODAY (his ruling 2), so that sentence would be a lie on it: the deal is not the same one, and
   *  the copy under this flag says which parts are and are not.
   *
   *  ⚠ STILL SIGNED BY HAND. His own emphasis – «а игрок уже сам будет решать с кем подписывать» –
   *  so this changes nothing about the letter's mechanics: it is an ordinary `open` kit offer with a
   *  deadline, refusable, expirable, and beaten by any rival letter he signs instead.
   *
   *  ⚠ ADDITIVE AND OPTIONAL, SO NO SCHEMA BUMP – the same move `renewal` itself shipped as. An old
   *  save's letters simply lack it and render exactly as they did. */
  apparelBond?: boolean
}

/** What a TOURNAMENT-DESK letter states (W2-LADDER §6, the informational half of the entry
 *  lifecycle). Every field is on the paper, per the kit letter's own hard rule - and the one
 *  consequence this wave has no number for is stated as a sentence instead: «after the deadline
 *  the tournament's rules apply». The fines and penalty points those rules mean are act-3 content
 *  (§6's regime); announcing them BEFORE they can bite is this letter's whole job. */
export interface EntryLetterTerms {
  /** the rung, and its label as the letter was written (labels may be retuned; letters may not) */
  tier: TierId
  label: string
  /** the week she is expected on court */
  eventWeek: number
  /** cancellation is free (fee refunded, the year's slot returned) until the END of this week -
   *  the event's own entry deadline, restated on paper so the player plans against a date the
   *  engine actually enforces */
  freeUntilWeek: number
  /** true on the short confirmation the desk sends back when an entry ENDS before the deadline */
  cancelled?: boolean
  /** ...and WHO ended it (fix/outgrown-entry, 05.08). Absent = the parent's own withdrawal, which
   *  is what every letter written before this field meant and what `withdrawEvent`/`cancelEntry`
   *  still mean. Present = the DESK took her name off, and the letter has to say so - see
   *  `EntryReleaseReason` and the released arm of OfferLetter.vue.
   *
   *  ⚠ ADDITIVE AND OPTIONAL, SO NO SCHEMA BUMP - the same move the whole `entry` letter family
   *  shipped as (commit 2763caa left SAVE_SCHEMA_VERSION at 36 while adding the kind, the terms
   *  shape and `cancelled` itself). An old save's letters simply lack it and render exactly as they
   *  did; there is nothing to back-fill, because the reason was never recorded to recover. */
  releasedBy?: EntryReleaseReason
}

/** WHY AN ENTRY ENDED, on the letter the desk sends when it does (owner, 05.08: «моя уже 22 летняя
 *  выиграла 2 w50 подряд и ее автоматом сняли с 3-го письмом без объяснения причины – я понимаю, что
 *  она переросла, но это ощущается очень странно»).
 *
 *  ⚠ THE MISSING REASON WAS THE SMALLER HALF OF THAT BUG. The letter he was shown said «Your
 *  withdrawal ... is confirmed – in time, free of charge, and nothing is recorded against her»: a
 *  RECEIPT FOR A DECISION HE NEVER TOOK, reassuring him about consequences of a choice he had not
 *  made. Agency first, cause second - that is the order this type exists to fix. `'parent'` is the
 *  only value that keeps the old copy, because it is the only one where the old copy is true. */
export type EntryReleaseReason =
  /** she withdrew, in time and by choice – `withdrawEvent` / `cancelEntry` before the deadline */
  | 'parent'
  /** an injury layoff swallows the event week, so the desk takes her name off the list */
  | 'injury'
  /** ⭐ round 24 – she answered the fork with «college», so the FREEZE releases every entry that was
   *  still outstanding when it started. The tour is not something she is pulling out of; she is
   *  leaving it for four years. ⚠ It is the one reason that refunds PAST the entry deadline too – see
   *  `REFUSED_PAST_DEADLINE` in `world/entries.ts` for the owner's ruling that decides it. */
  | 'college'

/** WHY A DEAL STOPPED, on the letter the brand sends when it does (owner, 04.08: «I've figured out
 *  there's no active sponsor. I believe we need to send an email with the termination message»).
 *
 *  ⚠ THE MECHANIC AND THE PAPER WERE ALREADY RIGHT - what was missing was the KNOCK. A deal that
 *  failed its terms updated the status line on the letter she signed a year ago and wrote one line
 *  into the season feed; nothing arrived, nothing lit the bell, and the first evidence the player
 *  got was gear bills he thought the brand was paying. A contract ending is news, so it comes as
 *  news. */
export type KitEndReason =
  /** she entered fewer events than the deal asked for */
  | 'events'
  /** the national rung's standing clause: she slid out of the band they signed her in */
  | 'standing'
  /** it simply ran to the end of its term, terms honoured on both sides */
  | 'term'
  /** ⭐⭐ ROUND 29 PART TWO #12 – SHE LEFT THEM FOR A BIGGER HOUSE. The owner: «открытое сейчас в
   *  вашем ящике продление Baseline закроет и следующую зимнюю почту… там без спонсора грустновато
   *  немного живется». A multi-season deal used to turn the WHOLE post away for as long as it ran
   *  (`seasonSpokenFor`), so a girl who climbed two rungs during her term heard from nobody until it
   *  expired – measured at 191 of 1,274 winters (15%), the commonest of them a `global` contract
   *  standing in front of `premium`'s letter, which is his own save exactly.
   *
   *  ⚠ IT IS THE FOURTH REASON AND NOT A RE-USE OF `term`, because `term` means «terms honoured on
   *  both sides» and this deal was not served out – saying otherwise on the paper would make the
   *  brand's own goodbye a lie. The letter is the only place a player learns a contract stopped, so
   *  it has to be able to say why. Additive to an optional persisted union: no save written before
   *  this wave can contain it, and every reader falls back to a default arm. */
  | 'stepped'

/** ⭐⭐ THE ACADEMY'S THREE NOTICES, AS PAPER (round 24 #1). The owner, 20.08: «сейчас как-то
 *  незаметно появляется один маленький попапчик сверху, который призывает изучить scholarship и
 *  кнопка dismiss. Я бы и рад изучить, да только далее не знаю где.»
 *
 *  ⚠ THE TOAST WAS THE FIX AND NOT THE SURFACE. Round 23 #16 found the verdict landing on `week % 52
 *  === 0` – the one week a `+4` advance can never reach – and gave it a stop. That stop still does
 *  its job, which is to say WHEN. What it never had was a destination: the toast said "check her
 *  scholarship" and there was nothing in the game to check. So the same three notices the review
 *  already writes into the feed now also arrive as letters, in the surface this game already has for
 *  «somebody wrote to this family», and they are KEPT there.
 *
 *  ⚠ AND KEPT IS THE POINT, WHICH IS WHY IT IS A LETTER RATHER THAN A LOUDER EVENT. `pruneEvents`
 *  caps the feed at 400 non-`keep` rows, and only the ARRIVAL is written with `keep: true`
 *  (`fireMilestone`) – the changed share and the ending are ordinary `info` rows and a long career
 *  has already lost them. `pruneEntryLetters` drops `entry` and `tour` letters at the season
 *  boundary and NEVER touches anything else, so an `academy` letter lives as long as the career
 *  does, exactly like the kit contract it sits beside.
 *
 *  ⚠ NUMBERS, NEVER ASSEMBLED PROSE – the rule `TourLetterTerms.requirements` states and for the
 *  identical reason: `world.offers` is persisted, so a sentence written here would survive a retune
 *  of `ECONOMY.academy` and go on stating a share that is no longer the rule. `sharePct` is what the
 *  academy actually covers the week the letter was written; the sentence is rebuilt from it by
 *  `OfferLetter.vue` on every read. */
export type AcademyNotice =
  /** nobody was backing her, and now somebody is */
  | 'arrived'
  /** they are still backing her and the share has MOVED – the review is silent when it has not */
  | 'reviewed'
  /** the run of support is over */
  | 'ended'

/** WHY THE SCHOLARSHIP STOPPED. The same three the feed line already distinguishes, because "she
 *  aged out" and "she stopped playing" are different stories and the second one is a lesson. */
export type AcademyEndReason =
  /** past `ECONOMY.academy.ageBand[1]` – their junior programme has an upper age and she is past it */
  | 'aged-out'
  /** short of `minEventsPerYear`: nobody funds a prospect who does not compete */
  | 'stopped-playing'
  /** she competed and she is in the band – the year simply did not make their case */
  | 'not-this-year'

/** WHAT AN ACADEMY LETTER STATES. Every number on it is one the review had in its hand the week it
 *  wrote; nothing here is re-derived at read time from a world that has moved on. */
export interface AcademyLetterTerms {
  /** which of the three this is */
  notice: AcademyNotice
  /** the share of every travel bill they pick up, as a WHOLE PERCENT – the same rounding the feed
   *  line and the toast quote, so the paper and the ledger can never disagree by a decimal. 0 on an
   *  ending letter. */
  sharePct: number
  /** `reviewed` only: what the share was before this review. The letter's whole content is the move,
   *  so it has to carry both ends of it. */
  wasPct?: number
  /** `ended` only. */
  reason?: AcademyEndReason
  /** the week the CURRENT unbroken run of support began (`AcademySupport.sinceWeek`) – so a renewal
   *  can say "with them since 2033" and an ending letter can say how long it ran. */
  sinceWeek: number
  /** the season index of the review that wrote it. It is also the letter's IDENTITY: one review per
   *  season means one letter per season, and `academyLetterId` keys on nothing else. */
  seasonIndex: number
  /** the kit grant that landed with this review, in cents. Absent when none did – she is outside a
   *  supported year, or a brand already covers all three lines. Money in cents, like everything. */
  grantCents?: number
}

/** WHAT AN ADVERTISING LETTER SAYS – the non-endemic deal, steps 1-2 of
 *  docs/plans/the-face-and-the-court.md §6: «one non-endemic offer, gated on results only, cash
 *  only» (step 1) plus «the recovery cost (§4a) – a shoot week recovers like a travel week»
 *  (step 2, the owner's own ruling: «съемки должны быть иногда и это надо как-то прописывать и
 *  отражать потом в свободных неделях, соответственно и восстановления на тех неделях должно быть
 *  чуть меньше»).
 *
 *  ⚠ DELIBERATELY FIVE FIELDS AND NOT EIGHT. The plan's later steps – fame (step 3), the refusal
 *  with a reason (step 4), her own account (step 5), obligations that outlive form (step 6) – are
 *  NOT represented here, on the same build-order rule the kit slice recorded at the top of this
 *  block: the smallest step that proves the whole shape. The paper carries who pays, what, for how
 *  long, and what the term asks of her – nothing a later step owns.
 *
 *  ⚠ THE MONEY IS THE FAMILY'S in step 1-2. Step 5 is where the plan routes an advertising fee to
 *  `kidFundsCents` («a brand buys her face, not the family's»); until that ships, the fee lands in
 *  `world.fundsCents` beside every other sponsor dollar, and `acceptOffer` writes the ledger row.
 *
 *  ⚠ TERMS ARE A SNAPSHOT, NOT A FORMULA – `kitTermsFor`'s standing rule. Every promise is frozen
 *  onto the offer at arrival from `ECONOMY.advertising` and never re-read, so a deal signed under
 *  one catalogue keeps its own numbers if the catalogue is retuned. `shootWeeks` is the ONE
 *  signature-time write, and it is not an exception to the rule: like `fromWeek`/`untilWeek` on the
 *  offer itself, it is a fact only the signature can create (the weeks are anchored on the signing
 *  week), recorded once and never re-read from anywhere.
 *
 *  ⚠ ADDITIVE, SO NO SCHEMA BUMP – the same move the whole `entry` letter family shipped as
 *  (commit 2763caa, `SAVE_SCHEMA_VERSION` stayed at 36): a new kind plus a new terms shape, nothing
 *  renamed, no existing shape gaining a required field. No save written before `'ad'` existed can
 *  contain an `'ad'` letter, so there is nothing to migrate and nothing to back-fill. ⚠ AND THAT
 *  COVERS STEP 2'S WIDENING TOO: `'ad'` has never shipped (step 1 and step 2 ride one unmerged
 *  branch), so no save can contain an ad letter without `shootCount` – widening the shape is free
 *  exactly once, and this is that once.
 *
 *  ⚠⚠ AND ROUND 29 PART TWO'S LADDER IS THE SAME MOVE A SECOND TIME, WITH ONE DIFFERENCE THAT HAS
 *  TO BE SAID OUT LOUD: `'ad'` HAS shipped by now (the owner is holding a Quiet Hour letter in his
 *  own save), so the sentence above no longer covers it. `tier` and `trade` are OPTIONAL and both
 *  read exactly on an old letter – the catalogue had one house, so every existing ad letter is a
 *  watchmaker's – which is why `SAVE_SCHEMA_VERSION` still does not move. A required field would
 *  have needed a migration and a fixture; an optional one whose absence has a single true meaning
 *  does not. */
export interface AdOfferTerms {
  /** ⭐⭐ ROUND 29 PART TWO #19/#20 – WHICH HOUSE THIS IS, once there is more than one of them.
   *
   *  ⚠ OPTIONAL BECAUSE IT IS A WIDENING OF A SHIPPED SHAPE, and the precedent is the one this
   *  file already records twice: commit 2763caa added the entire `entry` letter family while
   *  `SAVE_SCHEMA_VERSION` stayed at 36. Every ad letter written before this wave is a Quiet Hour
   *  letter by construction – the catalogue had exactly one house – so an absent `tier` reads
   *  `'watch'` EXACTLY rather than by guess, which is why nothing is back-filled. */
  tier?: AdTier
  /** ⭐⭐ ROUND 29 PART FOUR P6/P7 – WHICH CATEGORY OF THE PORTFOLIO THIS LETTER IS FOR, once the
   *  post is a shelf of categories rather than one ladder.
   *
   *  ⚠ OPTIONAL BECAUSE IT IS A WIDENING OF A SHIPPED SHAPE – the same move `tier` itself was, one
   *  wave earlier, and the same exactness: an absent category is the old ladder's letter, and every
   *  one of those maps onto exactly one category through its tier (`adCategoryOf`: watch→watches,
   *  campaign→airline, house→fragrance, absent tier→watch→watches). Nothing is back-filled and
   *  `SAVE_SCHEMA_VERSION` does not move (65). */
  category?: AdCategory
  /** ⭐ P6 – HOW MANY CONTRACT YEARS THE TERM RUNS (1–3 churned, the research's own law for
   *  non-endemic paper; 8 for the capstone, which is the one kit-shaped exception). `cashCents`
   *  below is the fee PER CONTRACT YEAR: year one is banked at signature and each remaining year on
   *  its anniversary while the term runs (`payAdAnniversaries`), so three 1-year deals pay exactly
   *  what one 3-year deal pays – the ledger's own stated equivalence.
   *
   *  ⚠ OPTIONAL, AND ABSENT MEANS EXACTLY 1: every letter written before this wave was a 52-week
   *  term whose whole fee was banked at signature, which is precisely what one contract year of the
   *  new arithmetic pays. `termWeeks` stays the operative span (= termYears × 52 on new letters), so
   *  nothing that reads the span changes meaning. */
  termYears?: number
  /** ⭐⭐ ROUND 39 #3 – THE PAPER THAT NEVER RUNS OUT («А некоторые и пожизненно»). `true` on the
   *  once-per-career lifetime letter and on nothing else; absent on every letter ever written
   *  before it, which is exactly what absent means. A signed lifetime deal has NO `untilWeek` –
   *  `signOffer` deliberately writes none – and the three window reads (`activeAdDeals`,
   *  `adSpokenFor`, and through them `payAdAnniversaries`) treat the flag as «live from `fromWeek`
   *  for ever»: the anniversary fee arrives every year for as long as the career runs, and the
   *  deal survives retirement into the epilogue (`EndingView.lifetimeDeal`).
   *
   *  ⚠ ON A LIFETIME PAPER `termYears` IS ABSENT AND `termWeeks` IS 0, and the 0 is a declared
   *  convention rather than a span: «no finite span exists», with THIS flag as the one predicate
   *  every reader branches on. `shootCount` is 0 by construction – shoot weeks are named at
   *  signature across a term, and a term with no end has no «across» (the catalogue's own note). */
  lifetime?: true
  /** who is writing – a FICTIONAL non-endemic house, never a tennis brand and never anything
   *  constructible into a real company. It is on the terms, not derived, for the same reason
   *  `KitOfferTerms.brand` is: the letter is persisted and must keep naming its own author. */
  brand: string
  /** ⭐ v96 (round 54, step 3 – declared now so step 7 needs no second schema bump; docs/specs/
   *  mother-echoes-2026-12.md §6) – «this letter comes AFTER A REFUSAL of the same house and a new
   *  result of hers»: the week she refused them and which result brought them back. Frozen at
   *  arrival like every other term. ⚠ NOBODY WRITES IT YET – step 7 is its writer. Absent means an
   *  ordinary letter, which is every letter written so far. */
  returnAfter?: { refusedWeek: number; result: 'title' | 'rank' }
  /** WHAT THE HOUSE MAKES, in its own words and in the plural ("watches", "aircraft seats") – the
   *  letter's opening clause, which was a hard-coded «We make watches» while the catalogue had one
   *  house and could not survive a second.
   *
   *  ⚠ THE SAME WIDENING AS `tier`, and the same exactness: an absent trade is Quiet Hour's, so
   *  `OfferLetter` reads `'watches'` and an old letter keeps saying precisely what it always said. */
  trade?: string
  /** the fee, in cents, PER CONTRACT YEAR (see `termYears` – absent years mean 1, so on every
   *  letter written before the portfolio this is the one-time fee it always was, to the cent).
   *  Banked the week the paper is signed and again on each anniversary the term is still running.
   *  Cash only – no kit, no travel share, no retainer schedule: that is the whole difference
   *  between this letter and the ladder above it. */
  cashCents: number
  /** how long her face is theirs, in weeks from signature. While the term runs no second
   *  advertising letter arrives – one deal at a time, over time and not merely one letter at a
   *  time. `signOffer` writes `fromWeek`/`untilWeek` from it. A term still running when she enrols
   *  at college simply keeps running and lapses on its own clock – nothing is clawed back, and a
   *  shoot week the freeze swallows lapses silently with it (see `shootWeeks`): «мы ни за что не
   *  наказываем» applies to contracts too (plan §4c). */
  termWeeks: number
  /** ⭐ STEP 2 (§4a): how many SHOOT WEEKS the term asks PER CONTRACT YEAR – the campaign's whole
   *  price in time, frozen at arrival like every other promise so the letter can state its own
   *  obligation and keep stating it after a catalogue retune (the `AcademyLetterTerms` rule:
   *  numbers, never assembled prose). Per year and not per term since P6's multi-year churn: a
   *  2-year deal asking 2 shoots a year names 4 weeks at signature. On every letter written before
   *  the portfolio the term was one year, so «per term» and «per year» were the same number and an
   *  old paper keeps meaning exactly what it said. */
  shootCount: number
  /** ⭐ STEP 2 (§4a): THE NAMED WEEKS – absolute career weeks, written ONCE by the signature
   *  (`acceptOffer`'s ad arm via `chooseShootWeeks`), absent exactly while the letter is unsigned.
   *  In-season and non-adjacent by construction, `shootCount` of them, all inside the term. NO
   *  second calendar and no blocking – the owner's own design: the week stays hers, and what
   *  changes is how much of it she gets back (`accrueCondition` gives a shoot week the travel
   *  week's recovery, not the rest week's). A week the college freeze swallows simply lapses –
   *  silently, no penalty, no makeup week. */
  shootWeeks?: number[]
}

/** ⭐⭐ ONE ROW OF THE PORTFOLIO SHELF (round 29 part four P6/§8), as the sponsors surface reads it
 *  – a category, filled or empty, with the live deal named. Derived at snapshot time; the SCREEN
 *  prices nothing and re-derives no gate, which is `KitDealView`'s own rule one type up. */
export interface AdPortfolioRow {
  category: AdCategory
  /** the shelf's word for the trade ("Watches"), or "The capstone" for the crowning row */
  label: string
  /** filled = a signed deal is running; open = her band writes here and the slot is empty;
   *  closed = the category has not opened for her yet (the gate rides in `opensAtRank` /
   *  `seasonsInTop10`) */
  state: 'filled' | 'open' | 'closed'
  /** filled rows: the deal's own frozen facts */
  brand?: string
  cashCents?: number
  termYears?: number
  untilWeek?: number
  /** open rows: the cheque her current band would be written at, per contract year */
  openCashCents?: number
  /** closed rows: the standing the category opens at (trade categories)... */
  opensAtRank?: number
  /** ...or the capstone's tenure – seasons ended inside the top 10, held and needed */
  seasonsInTop10?: { held: number; needed: number }
  /** ⭐ ROUND 39 #3 – the lifetime row only: `true` on the crown's own row in every state, so the
   *  screen can say «for life» instead of a years-and-runs-to clause that would be a lie */
  lifetime?: true
  /** ...and the closed lifetime row's OTHER gate half: Slam titles held and needed (the tenure
   *  half rides in `seasonsInTop10` exactly as the capstone's does) */
  slamTitles?: { held: number; needed: number }
}

/** ⭐⭐⭐ ROUND 27 #6 – WHAT THE NATIONAL SQUAD'S INVITATION STATES, WRITTEN BEFORE THE WEEK IT IS
 *  ABOUT. The owner: «мы уже обсудили, что мы знаем будет это происходить или нет, можно письмо об
 *  этом пользователю нормальное присылать с приглашением на турнир».
 *
 *  ⚠⚠ IT IS AN INVITATION AND NOT A REPORT, WHICH IS THE WHOLE ITEM. The shipped week arrived as a
 *  toast AFTER three rubbers had already been simulated inside the tick – «матчи только постфактум».
 *  Every field below is a fact that is TRUE ON THE WEEK THE LETTER IS WRITTEN: the fixture's own
 *  constants, the week she is expected on court, and the student result the selectors read. Nothing
 *  here is an outcome, because none has happened.
 *
 *  ⛔ AND `rubbersPlayed` IS DELIBERATELY NOT HERE, THOUGH THE ENGINE ALREADY KNOWS IT. The draw that
 *  decides how many rubbers the captain gives her is taken on the same sub-stream as the letter's own
 *  (`rollCallUp`), so this shape COULD state it – and it must not. Research §0.7: the captain alone
 *  picks who plays out of the nomination, and a letter that told the parent the team sheet a week
 *  early would be the postfactum defect wearing an envelope. The letter says she is named; the week
 *  says what she played.
 *
 *  ⚠ NUMBERS, NEVER ASSEMBLED PROSE – `AcademyLetterTerms`' own rule, and it is sharper here because
 *  these constants are the ones a later balance pass moves. `world.offers` is persisted, so a
 *  sentence frozen onto the paper would go on stating a fixture that no longer exists;
 *  `OfferLetter.vue` rebuilds the words from these every time it is read. */
export interface CallUpLetterTerms {
  /** the competition's name as the letter was written – the same rule `TourLetterTerms.label` keeps,
   *  because a persisted letter must keep naming its own author after a rename. */
  label: string
  /** THE WEEK SHE IS EXPECTED ON COURT, absolute. The whole point of the paper: it is in the future
   *  when this arrives. Same field, same job, as `TourLetterTerms.eventWeek`. */
  tieWeek: number
  /** how many players her federation nominates (`NATIONAL_TEAM.squadSize`) and how many ties the
   *  week holds (`tiesInTheWeek`) – frozen at arrival, so the letter states the squad it was written
   *  about rather than the one a later tune describes. Together they are why she may be named and
   *  never take the court, which is the one thing the parent should know before the week. */
  squadSize: number
  tiesInTheWeek: number
  /** how many nations are at her country's level (`nationsAtHerLevel`) – the size of the thing her
   *  nation's placing will be measured against, stated before it is drawn. */
  nationsAtHerLevel: number
  /** ⭐ WHY THEY WROTE: how far she went at the college championship the selectors read
   *  (`callChanceFor`'s own input, round 24's design). `null` on a career whose letter arrived with
   *  no championship on record – which today cannot happen, because `callChanceNoLeague` is 0, and
   *  the field says so honestly rather than printing a zero that reads like a first-round exit. */
  leagueRoundsWon: number | null
}

/** ⭐⭐ ROUND 43 #11 – WHAT A BUILD LETTER SAYS. The owner, 16.09: «давай на почту присылать письмо
 *  про те объекты, которые у нас строятся в магазине, в момент, когда они достроены», and «только те,
 *  которые имеют сроки построек».
 *
 *  ⚠⚠ IT IS RAISED BY THE DELIVERY AND NEVER BY THE RING. The tile's progress ring (round 41 #28) and
 *  the arrival are two different questions about the same row, and a letter a week early or late
 *  about a thing standing in the garden is worse than no letter at all. `deliverAssets` is the ONE
 *  remover of `OwnedAsset.readyWeek` and it is where this is written, so «the letter arrived» and
 *  «the family owns it» are the same statement by construction rather than by agreement.
 *
 *  ⚠ THE SET IS DECIDED BY THE CATALOGUE AND NOT BY A LIST HERE. `readyWeek` is only ever written in
 *  `buyAsset`'s `item.buildWeeks` branch, so «the rungs with build times» is not a rule this letter
 *  has to enforce – it is the only kind of row that can ever reach the raiser. That is exactly the
 *  set round 41 #28's ring is drawn for, so the two surfaces answer the same question about the same
 *  rungs and cannot disagree about which ones they are.
 *
 *  ⚠ NUMBERS AND IDS, NEVER ASSEMBLED PROSE – `AcademyLetterTerms`' rule, and it binds here for the
 *  same reason: `world.offers` is persisted, so a sentence frozen onto the paper would go on
 *  describing a rung a later tune has changed. `OfferLetter.vue` rebuilds the words from these three
 *  every time the letter is read. */
export interface BuildLetterTerms {
  /** the shop rung's id – `ShopItem.id`, which is also the art hook `src/art/shelf.ts` is keyed on */
  itemId: string
  /** its label AS THE LETTER WAS WRITTEN. ⚠ The same rule `TourLetterTerms.label` keeps: a persisted
   *  letter must go on naming its own subject after a catalogue rename, and this shelf renames rungs
   *  (round 35 #8 traded two boat labels over without moving a price). */
  label: string
  /** the week the order was placed and the money left – `OwnedAsset.boughtWeek`. With the letter's
   *  own `week` this is the whole wait, so the sheet can state it without the world holding a span. */
  orderedWeek: number
}

/** WHICH OF THE FOUR SALARIED SEATS WROTE. A closed union, and every member has a producer – the
 *  `PenaltyReason` rule above, quoted rather than re-argued: a seat reserved here for a wave that
 *  has not shipped is a value every reader has to consider and no career can ever contain. */
export type StaffSeat = 'coach' | 'masseur' | 'psychologist' | 'sparring'

/** WHAT A STAFF LETTER STATES – one seat's report on one season, written on the wrap week off the
 *  facts the world had banked that morning.
 *
 *  ⚠⚠ THE HARD PART OF THIS SHAPE IS WHAT IS **NOT** IN IT, and every absence below was measured
 *  against the tree rather than assumed. The four seats are wildly unequal in what they retain, and
 *  the design decision this whole item turned on was to let the poorer seats write SHORTER letters
 *  rather than to invent a figure or to add persisted state for one:
 *
 *    · the MASSEUR cannot say a word about KNOCKS. `KnockRecord` (protocol/health.ts) carries no
 *      masseur field of any kind and `retireKnock` writes none – his cadence lives entirely inside
 *      the `world.injury !== null` arm of `rollInjury`, and a knock rest week never meets it. «The
 *      knocks that passed through him» is not a fact this world holds, so no letter states it.
 *    · the PSYCHOLOGIST can name the year's FOCUS but can report what it GAVE for exactly one of
 *      the five. `composureBonus` is the only cumulative counter any focus has, and it belongs to
 *      `'coolhead'`; `'recovery'`, `'listen'`, `'herself'` and `'publicLife'` retain nothing at all.
 *      ⚠ And even that one is a DECAYING STOCK rather than a ledger, so the letter may say where she
 *      stands and may NOT say what this year added – see `composureBonus` below.
 *    · the HITTING PARTNER retains nothing whatever beyond his own employment. His one channel is
 *      `FormWeek.rustCut`, `FormWeek` is built, consumed and discarded inside a single week, and his
 *      contribution is not separable from `world.form` even in principle. His letter is therefore
 *      the shortest of the four BY CONSTRUCTION, which is honest rather than thin.
 *    · NO SEAT reports FORM. `world.form` does not cross the wire at all – no snapshot field, no
 *      number, no Mood word and no diary line (the owner's ruling O2, 16.09; see `WorldState.form`).
 *      A letter is a surface, and this surface obeys that ruling like every other.
 *    · NO SEAT reports what it was PAID that season. `financeWeeks.byCategory['staff']` is one
 *      undifferentiated bucket holding all four seats, so per-seat money for a past season is not
 *      recoverable – and the ledger prunes at 60 weeks besides.
 *
 *  ⚠ NUMBERS, NEVER ASSEMBLED PROSE – `AcademyLetterTerms`' own rule, and it binds here for the
 *  identical reason: `world.offers` is persisted, so a sentence frozen into a save would go on
 *  stating a reading that a later tune has moved. `OfferLetter.vue` rebuilds every sentence from
 *  these fields on each read. */
export interface StaffLetterTerms {
  /** who wrote – also half the letter's IDENTITY (`staffLetterId` keys on the seat and the season
   *  and on nothing else, so one seat writes once about one year). */
  seat: StaffSeat
  /** the season being reported – the one that has just finished, and the other half of the id. */
  seasonIndex: number
  /** HOW MANY WEEKS OF THAT SEASON THE SEAT WAS ACTUALLY ON THE PAYROLL, derived from the kept,
   *  tagged `*-since-` ledger rows every hire/release writes (`pruneEvents` never touches a kept
   *  row, so the whole employment history is in every save that ever had the seat).
   *
   *  ⚠ IT IS THE SUM OF THE HIRED SPANS INSIDE THE SEASON, never «weeks since the first hire» –
   *  `masseurWeeksServedAt`'s own rule, and for its reason: weeks he was not employed are weeks he
   *  did not work. It is also the gate: see `settleStaffLetters` for the half-a-season rule and the
   *  precedent it is taken from. */
  weeksServed: number
  /** COACH ONLY – her record that season, off the banked `SeasonHistoryEntry` rather than re-folded
   *  here, so the letter and the Stats table can never disagree. */
  wins?: number
  losses?: number
  /** COACH ONLY – best tournament finish index that season (0 = champion). ⚠ ABSENT MEANS «no
   *  finish that scored», never zero – `SeasonHistoryEntry.bestFinish`'s own contract. */
  bestFinish?: number
  /** COACH ONLY – titles won inside that season, counted off `trophiesByTier`, which stores absolute
   *  WEEKS and is never pruned. 0 is a real answer here and is stated. */
  titles?: number
  /** COACH ONLY – where she finished the year, and the table it is a rank ON. ⚠ Both are absent
   *  together on a row banked before v46, which carries no `byTrack` and whose figures cannot be
   *  invented: absent is «not recorded», which is the season mirror's own distinction. */
  endRank?: number
  rankTrack?: LadderTrack
  /** COACH ONLY – the pair's chemistry, and it is present **only when the gauge is already showing
   *  it**.
   *
   *  ⚠⚠ THIS IS THE ONE FIELD ON THE WHOLE SHAPE THAT COULD LEAK A HIDDEN READING, and the guard is
   *  not a threshold written here – it is `chemistryReading(pair, seed, coachId)` itself, the same
   *  function the coach card's ring calls. That function compares `Math.abs(pair.chem)` against a
   *  bar DRAWN PER PAIR off `seed:chemistry:readable:<coachId>`, so the bar differs by career and by
   *  coach; comparing against `ECONOMY.chemistry.readableFloor` instead is a named RED arm in
   *  `tests/round45-chemistry-readable.test.ts`. Absent here therefore means exactly what an empty
   *  ring means, and the letter says nothing at all about the pair when it is absent.
   *
   *  ⚠ AND `CoachPair.phase` IS NEVER CARRIED. The weather may not be shown – printing a draw turns
   *  a seeded relationship into a forecast (engine/chemistry.ts). */
  chem?: number
  /** MASSEUR ONLY – how many of that season's layoffs he demonstrably worked, and how many weeks of
   *  them he bought back. Counted off `injuryHistory` rows whose CLEAR week falls in the season and
   *  which carry `weeksSaved` – that key is written only when he actually shortened the layoff, so
   *  a row carrying it is proof of his work rather than an inference from «he was on the payroll».
   *
   *  ⚠ `injuryHistory` PRUNES TO THE LAST 20 ROWS, so a career with more than twenty layoffs behind
   *  it can under-count an old season. It cannot over-count, which is the direction that matters for
   *  a letter, and no counter exists anywhere to do better – see the shape's header. */
  layoffs?: number
  weeksSaved?: number
  /** PSYCHOLOGIST ONLY – what the seat worked on that year, and present ONLY when
   *  `psychologistFocusSeason` still stamps the season being reported. The field holds ONE pick and
   *  is overwritten by the next one, so a letter that named it unguarded would print next year's
   *  focus over last year's season the moment the parent re-picked. */
  focus?: PsyFocus
  /** PSYCHOLOGIST ONLY, and `'coolhead'` only – where her composure ceiling STANDS above her own
   *  nature, in the tenths `WorldState.composureBonus` is kept in.
   *
   *  ⚠⚠ IT IS A STANDING LEVEL AND NEVER A SEASON'S GAIN, and the copy must not blur the two: the
   *  counter moves up on every week the nerve focus is worked and DECAYS on every week it is not, so
   *  «this year bought you N» is a claim the number cannot support. «She stands N above» is what it
   *  says, and is all it says. */
  composureBonus?: number
  /** ⭐⭐ ROUND 45 #4 – PSYCHOLOGIST ONLY: THE YEAR'S DIRECTION WAS NEVER CHOSEN FOR THIS SEASON AND THE
   *  PICK BEFORE IT CARRIED. Holds the SEASON INDEX that pick was last bought for
   *  (`psychologistFocusSeason`), because that is the real datum the carry-over line prints («the one
   *  chosen for 2026») and the owner's own sketch of it was «мы не выбрали новое, поэтому работали по
   *  предыдущему».
   *
   *  ⚠ PRESENT ONLY TOGETHER WITH `focus`, and only when the stamp is OLDER than the season being
   *  reported – a stamp that names the season itself is an ordinary chosen year and carries nothing.
   *  A NUMBER AND NEVER A SENTENCE, `AcademyLetterTerms`' rule: `OfferLetter.vue` rebuilds the line. */
  focusCarriedFrom?: number
  /** ⭐⭐⭐ ROUND 45 #3 – THIS LETTER IS A RAISE REQUEST, NOT A REPORT. The seat asks, once a year of service,
   *  to be paid `toCents` where it is paid `fromCents` today – per SESSION for the masseur, which is the
   *  unit his rate is quoted in. The letter is `state: 'open'` with a real deadline, the sponsor
   *  letters' two doors (`acceptOffer` / `declineOffer`), and NOTHING is persisted for the answer
   *  beyond the paper's own state: the rate is DERIVED from the signed asks (`staffFeeCents`); the coach's stored fee is re-struck on signing.
   *  ⚠ Both figures are frozen on the paper at its arrival week and never recomputed at signature. */
  ask?: { fromCents: number; toCents: number }
}

/** ⭐⭐⭐ A BUYER'S LETTER (the secondary market, S3; spec §2b): what a buyer offers for a thing the family has listed.
 *
 *  ⚠⚠ THE PRICE IS PRINTED ON THE PAPER AT ITS ARRIVAL WEEK AND IS NEVER RECOMPUTED AT SIGNATURE – the offers-and-the-inbox law that
 *  terms are frozen when the letter is written (`KitOfferTerms` keeps it too). The market may crash, the family's row may be revalued, the
 *  brand may go quiet between the arrival and the pen: the sale settles at THIS number or not at all. That is what makes waiting a real
 *  gamble and what lets a screen quote the paper without re-deriving anything.
 *
 *  ⚠ `itemId` NAMES THE LOT: the row itself for a car, a house, a boat, a plane or the brand, and for the academy – which sells as ONE lot,
 *  every delivered stage – its NAMING STAGE, the first delivered one (any stage id names the lot; `saleLotOf`, world/resale.ts). The
 *  price is the LOT's, summed over the stages. Cents, like every price in the engine. */
export interface SaleOfferTerms {
  itemId: string
  priceCents: number
}

export type OfferTerms =
  | KitOfferTerms
  | EntryLetterTerms
  | TourLetterTerms
  | AcademyLetterTerms
  | AdOfferTerms
  | CallUpLetterTerms
  | BuildLetterTerms
  | StaffLetterTerms
  | SaleOfferTerms

/** ONE LETTER IN THE INBOX. The spec's shape (§2) plus the two bookkeeping fields a signed deal
 *  needs to be honoured for a season and then reviewed. */
export interface Offer {
  id: string
  kind: OfferKind
  /** the week it arrived, and the week it expires. Same contract as `SeasonEvent.deadlineWeek`:
   *  inside the window it can be signed or refused; past it, it is gone. */
  week: number
  deadlineWeek: number
  terms: OfferTerms
  state: OfferState
  /** the week the state left `open` – signed, refused, or the week it lapsed. Absent while open. */
  decidedWeek?: number
  /** SIGNED ONLY: the last week the deal covers. A kit deal runs from the week it is signed to the
   *  end of the LAST season it was offered for - `terms.seasons` of them, starting with the one she
   *  is about to play - and the brand reviews her in each of their off-seasons.
   *
   *  ⚠ IT IS THE SEASON AHEAD, NOT THE ONE JUST GONE (01.08). The letter now arrives in the
   *  off-season, so the deal she signs in the quiet weeks is the deal she opens the year under -
   *  which is what the owner asked for («мне кажется было бы логичным их как раз к старту сезона
   *  привязывать») and what really happens: equipment deals are negotiated in November and December
   *  and align to the calendar year. Signing early buys the last off-season weeks of fresh kit as a
   *  bonus; signing late buys the same season, minus the weeks spent thinking.
   *
   *  ⚠ AND IT ENDS ON WEEK 49 OF ITS LAST SEASON, NOT ON WEEK 51 (schema v41, feat/sponsor-window).
   *  The owner's own words: «заканчивать контракты вместе с сезоном на 49 неделе… т.е. чтобы с 50
   *  точно уже было пусто». The two weeks it gives up carry no tournament and no ranking; what they
   *  buy is a slot that is demonstrably empty while the brands' five-week window is still open, so a
   *  running contract can never turn away the letter meant to replace it. See `contractEndWeek`. */
  untilWeek?: number
  /** SIGNED ONLY: the FIRST week the deal covers (schema v41). Today, unless a contract she is still
   *  under runs past today - in which case the new one starts the week the old one stops, so the two
   *  meet exactly and leave neither an overlap nor a gap.
   *
   *  ⚠ IT EXISTS BECAUSE THE WINDOW OPENS BEFORE THE OLD CONTRACT CLOSES. Letters land from week 47
   *  and a term runs to week 49, so for three weeks a year a parent can sign the next deal while the
   *  present one is still supplying her. `decidedWeek` used to serve as the start of cover and cannot
   *  any more: it would put two deals in force in the same week, and there is at most one
   *  (`activeKitDeal`). Migrated careers take `decidedWeek`, which is exactly what they meant. */
  fromWeek?: number
  /** SIGNED ONLY: what the shop has actually spent on her kit under this deal, in cents. The one
   *  number that says what signing was worth – the same job `AcademySupport.coveredCents` does for
   *  the scholarship, and reported the same way at the season boundary. */
  coveredCents?: number
  /** SIGNED ONLY, written at the season boundary that reviewed it: how many tournaments she actually
   *  entered while the deal ran.
   *
   *  ⚠ IT IS HERE SO THE OUTCOME IS VISIBLE AFTER THE FACT (owner, 31.07: «надо при подписании
   *  прояснить, что будет, если девочка не выполнит условия, сейчас это непонятно совсем»). The
   *  letter tells him what failing the obligation costs BEFORE he signs; this is what lets the inbox
   *  tell him afterwards whether it happened, and against which number. An obligation that fails
   *  silently is the same invisibility one step later.
   *
   *  Absent while the deal is still running – it is the review's verdict, not a live counter. */
  eventsPlayed?: number
  /** ⚠ A VIEW-ONLY STAMP, NEVER PERSISTED (round 54 step 6, 19.12): the snapshot sets it on a kit or ad letter
   *  from the house that worked with the player's own mother, so the sheet prints one sentence of recognition.
   *  Absent otherwise; `world.offers` never holds it and the letter's terms are untouched. */
  knowsHer?: true
}

/** A scheduled event surfaced to the UI, with the kid's entry state + tier lookups. */
/** ONE ROW OF THE COACH MARKET (screen T, schema-free - derived at snapshot time).
 *
 *  The ENGINE decides fit, price, affordability and the gate; the screen only lays them out. That
 *  is the same division `UpcomingEvent` uses for a tournament, and it is why two surfaces can never
 *  disagree about what a coach costs. */
export interface CoachMarketRow {
  /** stable id, and also the portrait stem under public/images/coaches */
  id: string
  tier: CoachTier
  name: string
  /** the game HE plays */
  style: PlayStyle
  /** how that reads against hers - the great / good / off pill */
  fit: 'great' | 'good' | 'off'
  /** his weekly price in HER family's market, at HER plan and HER age */
  weeklyCents: number
  /** true for the coach she trains with today */
  current: boolean
  /** how much his weekly price exceeds the week's parent income, or 0 when it fits */
  overBudgetCents: number
  /** ranking points still needed before he would take her, or null when nothing is stopping her.
   *  ⚠ NON-NULL ON THE ELITE RUNG SINCE WAVE 5 T13 (13.09): `ECONOMY.coach.eliteGate.enabled` is now
   *  true, so every screen that reads this field has a locked state to draw. It stays null on every
   *  other rung and on Elite once she is at the bar. */
  lockedPoints: number | null
  /** [lo, hi] percent of her CURRENT level this rung could add over a season, above what the
   *  parent alone would manage. Computed from her own headroom - see coachSeasonUplift. */
  upliftPct: [number, number]
  /** [lo, hi] percentage points of match-win chance THIS RUNG's coaches carry, per match, for as
   *  long as one is paid (docs/specs/coach-match-edge.md §1). The tier's corridor and never this
   *  man's own number - see `coachMarket` for why a number on an unhired card would break the
   *  market. His own lands on `Snapshot.coachEdge` after a season with her. */
  edgePct: [number, number]
  /** ⭐ ROUND-21 #2 – THE SAME BAND DOUBLED, for a family whose coach is on the trip with her, and
   *  `null` for one that is not sending him (nobody hired, or the stance off).
   *
   *  The travel helping shipped in the engine and said nothing on the screen that sells it: `edgePct`
   *  above quoted the HOME corridor to a family paying a second fare to every W event. It is still a
   *  bracket and never a man - twice a price bracket is a price bracket, so §4's anti-shopping rule is
   *  untouched - and the card names the CONDITION rather than claiming a flat doubling, because a
   *  J-series week doubles nothing unless the junior stance is open too. See `coachEdgeCorridorPp`. */
  edgeTravelPct: [number, number] | null
  /** WHAT HE DOES ABOUT HER BODY, in one sentence (docs/specs/coach-as-load-manager.md).
   *
   *  Added because a ladder nobody can see is not a product. The load wave gave the rungs two new
   *  differences - how well their medical team protects her (`physioQuality`) and how much of the
   *  week-to-week deciding they take off the parent (`coachEscalates`) - and both were invisible on the
   *  one screen where the money is spent. The market card carried a development uplift and nothing else,
   *  so the whole slice would have read as "the numbers moved for no reason".
   *
   *  A SENTENCE, not two more numbers. The uplift range is already the card's quantitative claim, and
   *  the honest thing to say about load is qualitative: the measured spread between rungs is real but
   *  small (a few injury weeks over four years), and printing "-2.7 weeks" would promise a precision the
   *  120-seed run does not support. */
  loadNote: string
  /** ⭐⭐⭐ ROUND 44 – THE RELATIONSHIP, AS ONE SIGNED NUMBER (`docs/specs/the-chemistry-2026-09.md`
   *  §8/§8a/§8b). `-100 .. +100`, her and this coach, or `null` while there is nothing to read.
   *
   *  ⚠⚠ THE FIELD THAT WAS OWED AND WAS NEVER NAMED. Wave C1 shipped the mechanic – `coachPairs` is
   *  read in seven engine files and moves her development every week – and nothing carried it across
   *  the boundary, so no screen could render it however the markup was written. The owner played a
   *  whole round and reported «я не увидел её в игре нигде». This is the prerequisite; the gauge is
   *  the half that gets seen.
   *
   *  ⚠ IT IS THE LEVEL AND NOTHING ELSE. `CoachPair` persists three numbers and only this one may be
   *  shown: `phase` is the pair's weather and printing a draw is how a seeded relationship becomes a
   *  forecast, and `standing` has no reader yet. `chemistryReading` in `engine/chemistry.ts` is the
   *  one derivation and this field is its only customer, so the band the card paints and the number
   *  the engine grows her on cannot be two arithmetics.
   *
   *  ⚠ `null` IS THE QUESTION MARK ON THE CARD AND IT MEANS ONE THING: nobody knows yet. Either she
   *  has never worked with him, or they have and the reading has not cleared THIS PAIR'S OWN bar –
   *  `chemistryReadableAt`, drawn per pair inside `ECONOMY.chemistry.readableFloor .. readableCeiling`
   *  since 18.09 (spec §8d). ⚠ The threshold is therefore a fact about the CAREER and not a constant
   *  of the game, which is why nothing about it crosses this boundary: the wire carries the answer,
   *  never the bar it was measured against.
   *
   *  ⚠ NOT A SECOND ANTI-SHOPPING LEAK. A stranger's card is `null` by construction: a pair with no
   *  row has no level, so this column cannot be read by hire-look-fire any more than `edgePct` can.
   *
   *  ⚠ DERIVED AT SNAPSHOT TIME. `coachPairs` has been persisted since v79, so this owes no
   *  migration and moves no `SAVE_SCHEMA_VERSION`. */
  chemistry: number | null
  /** ⭐ ROUND 51 №11 (13.10) – WHICH OF THE TWO «?» THIS IS. `true` when `coachPairs` holds a row for
   *  this coach, i.e. she has trained with him at least one week; `false` when she never has.
   *
   *  ⚠⚠ THE QUESTION MARK ABOVE SAYS TWO THINGS AND THE WIRE COULD NOT TELL THEM APART. `chemistry`
   *  is `null` both for a stranger and for a pair that has worked together for months and not yet
   *  cleared its own bar (`chemistryReadableAt`: median first reading at week 21, p90 at week 78 –
   *  spec the-chemistry-2026-09.md B12). The owner played 44 weeks, saw the same «?» all along and
   *  concluded the number was stuck; it was moving every week, unread. The chemistry info popup needs
   *  to say which of the two it is, and only the engine knows.
   *
   *  ⚠ A FACT ABOUT THE PAIR'S EXISTENCE AND NOT ABOUT ITS LEVEL. It does not leak what `chemistry`
   *  hides: the row is written on the first week she trains with the man (the map is sparse, state.ts)
   *  and is something the player did, so it says nothing the player has not already caused. Never
   *  `true` for a coach she has not worked with, so hire-look-fire learns nothing from it either.
   *
   *  ⚠ OPTIONAL ON PURPOSE, AND ABSENT MEANS `false`: the engine always writes it, but a hand-built
   *  row (a fixture, an older worker's snapshot) must still type-check and read as «never worked».
   *  DERIVED AT SNAPSHOT TIME like `chemistry` – no save field, no schema move, zero draws. */
  chemistryKnown?: boolean
  /** ⭐ ROUND 53 №2 – A FAMOUS NAME'S TWO CARD LINES (docs/specs/coach-pay-ladder-2026-10.md §3.4): his past and what he
   *  gives back, both engine sentences read through `engineText`. ABSENT for every coach without a past – a plain card
   *  is the card that shipped. A fact of the seed, derived at snapshot time: no save key, no schema move. */
  pedigree?: { past: string; trade: string; labourPct: number }
  /** ⭐ r54 STEP 5 (19.12) – THE ONE COACH WHO WORKED WITH HER MOTHER: one engine sentence addressed to the parent (`workedWithHer`). ABSENT on every other row and on every career without a professional mother – a fact of the seed, no save key. */
  motherLine?: string
}

/** Her academy scholarship as the UI needs it (schema v21). The engine keeps the level; the screens
 *  only ever want the SHARE of a trip somebody else is paying, which is the level already scaled by
 *  `ECONOMY.academy.travelCover` – so the number here is the one the card prints and nothing has to
 *  re-derive it. */
export interface SnapshotAcademy {
  /** 0..1 – the share of every travel bill the academy covers right now. */
  coverShare: number
  /** the week the current unbroken run of support began. */
  sinceWeek: number
  /** travel the academy has paid for since the last review, in cents. */
  coveredCents: number
}

// =================================================================================================
// ⭐⭐ ROUND 29 #3 – THE SHOOT THAT LANDS ON A TOURNAMENT WEEK
// =================================================================================================

/** The four answers the owner named for a shoot week that is also a playing week – «cancel the
 *  tournament; cancel or move the shoot; or shoot and play with consequences». Four members and not
 *  three because his second arm is itself a pair, and a card that offered "cancel or move" behind
 *  one button would be asking him to make the choice twice.
 *
 *  ⚠ NOT PERSISTED. The ANSWER is not stored – three of the four remove the collision from the world
 *  itself (the entry goes, or the week leaves `shootWeeks`) and the fourth latches its week on
 *  `WorldState.shootClashAccepted`. So no save carries this union and no migration is owed. */
export type ShootClashChoice = 'withdraw' | 'move-shoot' | 'cancel-shoot' | 'play-both'

/** Everything the decision card shows, DERIVED at snapshot time (no schema cost) – `KnockPrompt`'s
 *  own shape and its own rule: NUMBERS, never assembled prose, so a copy edit cannot change what the
 *  player is told a thing costs, and every figure the card prints is the engine's own.
 *
 *  ⚠ `moveToWeek` IS NULL WHEN THE TERM HAS NO ROOM LEFT, and the card must then not offer the move
 *  at all – a control that cannot act is R10-16's bug. The week is carried as a NUMBER and as its
 *  LABEL because the shell formats no dates of its own (`weekLabel` is the engine's). */
export interface ShootClashPrompt {
  /** the week the collision is on – always the week ahead */
  week: number
  weekLabel: string
  /** whose campaign it is */
  brand: string
  /** the tournament's rung label, as the desk writes it */
  eventLabel: string
  /** what her entry cost, in cents – what a withdrawal forfeits when the list has closed */
  entryFeeCents: number
  /** is the list still open, so a withdrawal hands the fee back? */
  entryRefunded: boolean
  /** does the tour's commitment rule bind her to this one (a late withdrawal costs points)? */
  mandatoryPenalty: boolean
  /** where a moved shoot would land, or null when the term has no room left */
  moveToWeek: number | null
  moveToLabel: string | null
  /** what cancelling the shoot hands back to the brand, in cents – the shoot's own share of the fee */
  cancelShootCents: number
  /** what doing both costs her in condition – the owner's «+1 в день», priced per SHOOTING day (02.10:
   *  «по 1 за каждый съемочный день»; third batch: two days, three points each, six at every rung);
   *  the engine's own number, never rebuilt on the screen */
  conditionCost: number
}
