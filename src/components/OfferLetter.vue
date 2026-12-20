<script setup lang="ts">
// THE LETTER - docs/specs/offers-and-the-inbox.md §3. One offer, on paper, with the two controls
// under it and how long is left to use them.
//
// ⚠ THE PAPER IS NOT A MODIFICATION, AND CHECKING THAT BEFORE WRITING ANY CSS IS THE POINT. The
// owner asked for «чистая и аккуратная бумага без скотча, это всё-таки письмо, а не записка» - and
// `PaperNote`'s `tape`, `torn` and `marginRule` are all opt-in props that default to false. A plain
// <PaperNote> is ALREADY a clean, untaped, un-torn sheet in the warm stock with the Caveat hand. So
// this caller asks for none of them. The only thing it does ask for is `size="letter"`, because a
// letter is a page rather than a corner scrap and wants a margin instead of the 12/14px scrap
// padding.
//
// ⚠⚠ AND THE TILT IS ZERO ON PURPOSE - DO NOT "FIX" IT BACK TO THE HOUSE ANGLE. Every other piece of
// paper in this game is laid down «всегда с небольшим наклоном и тенью», and that is right for an
// ARTEFACT: a memory, a receipt, a note dropped on a surface. A letter you are deciding on is a
// letter you are HOLDING, square to the reader. The tilt is exactly what makes paper read as FOUND,
// and this is the first paper object in the game that is ADDRESSED TO YOU. It is the one call site
// where the house angle would be wrong, which is why it is written out here rather than left to be
// inferred from a missing prop.
//
// ⚠ AND THE TERMS ARE ON THE PAPER, WHICH IS A RULE RATHER THAN A STYLE (spec §3). "We would love to
// support your daughter" is the voice; what the button commits to is the deal, and both belong on
// the sheet. A letter whose consequence is not on its face is a trap rather than a decision - so the
// terms block below is generated from `terms` itself and cannot drift away from what signing
// actually does.
//
// ⚠⚠ INCLUDING WHAT HAPPENS IF SHE FALLS SHORT, and that is the half that decides whether signing is
// a decision or a guess. The owner, 31.07: «надо при подписании прояснить, что будет, если девочка не
// выполнит условия, сейчас это непонятно совсем». Stating only the upside ("$2,000 of kit, and she
// plays eight events") leaves a player committing to an obligation whose failure mode is invisible,
// which is not choosing. The consequence is spec §4.1's, and it is mild: the contract lapses at the
// season boundary and is not renewed, nothing is clawed back, a junior kit deal is not a loan.
//
// It is written in the SHOP's voice rather than as a warning label under the paper, because that is
// what it is - an ordinary commercial term a shop would state plainly and without menace. And it is
// NOT in the confirm dialog: `ConfirmDialog` confirms the act, it does not counsel against it. Spec
// §4c is explicit that the game never editorialises; the rule being followed here is only that the
// paper never leaves a consequence unstated.
//
// The other end of that promise is `settled` below: once the season boundary has judged the deal, the
// letter reports what actually happened and against which number. An obligation that fails silently
// is the same invisibility one step later.
import { computed } from 'vue'
import type {
  AcademyLetterTerms,
  AdOfferTerms,
  BuildLetterTerms,
  CallUpLetterTerms,
  EntryLetterTerms,
  KitOfferTerms,
  Offer,
  SaleOfferTerms,
  StaffLetterTerms,
  TourLetterTerms,
} from '../shared/protocol'
import { ladderName } from '../composables/kidIdentity'
import { finishLabel } from '../engine/world/labels'
import { formatCents } from '../shared/money'
import { t } from '../i18n'
import { WEEKS_IN_SEASON, seasonYear } from '../shared/dates'
import { weekLabel } from '../i18n/dates'
import { weekRange } from '../i18n/dates'
// ⭐⭐ T4.2 · E-07 – `isOfferLive` rides this same import: the engine's own «is this letter still a
// decision», which the foot's two controls are gated on. See the `live` computed for what it replaced.
import { adCampaignCutShort, apparelBondCost, coachBandAskOf, dealUntilWeek, isOfferLive, sponsorTierOfBrand, staffAskPer } from '../engine/offers'
// ⭐⭐ L3-2 – the two stored English phrases a letter carries (`trade`, `requirements`) and the raise request's unit word, localized at the reader.
import { requirementLine, staffAskPerPhrase, tradeClause } from '../composables/letterCopy'
// ⭐⭐⭐ THE BUYER'S LETTER (the secondary market, S5): the memory window the stale notice quotes is the ENGINE's constant, imported rather than
// retyped (a retune of `memoryWeeks` moves the sentence with it), and the two senders' words are the ones the inbox LIST prints too.
import { ECONOMY } from '../engine/economy'
import { SALE_SENDER } from '../composables/saleLetter'
import PaperNote from './ui/PaperNote.vue'
import { useStartYear } from '../composables/startYear'
// SUCCESSION S2e (06.10): the career's own year, for every date this file prints.
const startYear = useStartYear()

// ⭐⭐ ROUND 39 #17 – `offers` IS THE WHOLE INBOX AND IT IS OPTIONAL. One clause on a rival house's
// kit letter needs a fact that is not on its own paper – whether a clothing campaign is running, and
// whose – and the engine answers it (`apparelBondCost`) rather than this sheet deriving anything.
// Optional because every existing caller hands one letter and a week; a caller that does not pass
// the inbox simply gets the letter it always got, which is what keeps the fixtures and the older
// mounted tests reading unchanged.
// ⭐⭐⭐ THE BUYER'S LETTER (S5) – `saleLabel` IS OPTIONAL FOR THE SAME REASON: a buyer's paper carries an id and a price and no label (a letter is
// numbers and ids), so the one caller that mounts it (`InboxSheet`) looks the lot's name up on the shelf and hands it in. Every other kind ignores
// it, which is what keeps every existing fixture and mounted test reading unchanged.
const props = withDefaults(defineProps<{ offer: Offer; week: number; offers?: Offer[]; saleLabel?: string }>(), {
  offers: () => [],
  saleLabel: undefined,
})
const emit = defineEmits<{ sign: [string]; refuse: [string] }>()

/** Vite's base path, so the letterhead resolves under a sub-path deploy the same way the art does. */
const base = import.meta.env.BASE_URL

// THE TOURNAMENT DESK'S LETTERS (W2-LADDER §6) share the paper and nothing else: no letterhead
// image (the desk has no brand), no actions (nothing to sign or refuse - the letter is a record),
// and the one consequence this wave has no number for is stated as the sentence the owner asked
// for. The kit computeds below stay kit-only; Vue's lazy computeds mean they never evaluate for a
// desk letter, and the v-if in the template keeps the two papers apart.
const isEntry = computed(() => props.offer.kind === 'entry')
const entryTerms = computed(() => props.offer.terms as EntryLetterTerms)

// ⚠ THREE ARMS, NOT TWO – ENTERED / WITHDREW / RELEASED (fix/outgrown-entry, 05.08), and the third
// one exists because of the letter the owner was actually shown. An engine-side pull-out reached
// the SECOND arm and came back to him as «Your withdrawal from the World Tour 50 ... is confirmed –
// in time, free of charge, and nothing is recorded against her»: a receipt for a decision he never
// took, reassuring him about the consequences of a choice he had not made. Three things were wrong
// in that one paragraph and only the smallest of them was the missing reason.
//
// So the arm is chosen by WHO ACTED, not by re-wording the one that was there. `releasedBy` absent
// means the parent - which is what it means on every letter written before the field existed, and
// on every voluntary withdrawal since - so this reads `true` only when the desk itself acted.
const entryReleased = computed(
  () => entryTerms.value.cancelled === true && (entryTerms.value.releasedBy ?? 'parent') !== 'parent',
)
const entryWithdrew = computed(() => entryTerms.value.cancelled === true && !entryReleased.value)

// THE TOUR'S OWN LETTERS (W3-ACT2, act2-pro-tour.md section 6). Three notices, one sheet, no
// buttons: a rule is not a decision.
//
// THE VOICE IS THE RULING. «Мы ни за что не наказываем» - the tour has obligations and states them,
// the GAME never leans on the player and never scolds. So the due notice reads as a fixture list
// with a price on it, the penalty notice reads as an invoice with a running balance, and the
// suspension notice states a date. Nothing here says "you should have gone".
//
// ⭐ ROUND-23 #2 – AND THE SUSPENSION'S LAST LINE WAS THE ONE PLACE THAT VOICE SLIPPED. The owner,
// 19.08: «Письмо Entries Suspended вызывает во мне странные чувства, особенно последняя строчка
// этого письма. Как будто её откуда-то сняли. Может быть можем как-то переформулировать?»
//
// The line was «Nothing is owed and nothing is taken back.» Two DENIALS of things nobody had
// proposed, and the second one is what did the damage: a sentence promising that nothing is being
// revoked can only be parsed by first supposing that something COULD be, so the paper planted a
// striking-off in the act of denying it. That is the «как будто её откуда-то сняли» he felt, and it
// is also why the line read as lifted off some other form – a denial with no antecedent is the
// grammar of boilerplate.
//
// ⚠ THE MECHANIC IS UNTOUCHED. He asked about the wording and nothing else, so both facts the old
// line carried are still on the paper, said as a PRESENCE instead of as an absence: her standing
// survives the sentence («her ranking, her points and her place on every entry list are exactly
// where she left them») and the sentence carries no bill («there is no fine on top»). Naming what
// the price IS – «the weeks are the whole price» – is the opposite of softening it.
//
// The rendered line is asserted in tests/component/round23-tour-suspension.test.ts, which builds a
// real suspension through `chargeMandatoryPenalty` and reads the paper rather than the source.
const isTour = computed(() => props.offer.kind === 'tour')
const tourTerms = computed(() => props.offer.terms as TourLetterTerms)
/** The penalty notice's lead (L3-2): the count's singular and plural are two sentences, and the "which event" clause is a message of its own –
 *  a semantic variant, not an optional English substring (the editorial note's `{eventClause}`). */
const tourPenaltyLine = computed(() => {
  const tm = tourTerms.value
  const where = tm.label ? t('for the {0}', [tm.label]) : t("against this season's required 500-level events")
  return tm.points === 1
    ? t('{0} penalty point has been recorded {1}.', [tm.points, where])
    : t('{0} penalty points have been recorded {1}.', [tm.points, where])
})

// ⭐⭐ THE ACADEMY (round 24 #1). The owner, 20.08: «сейчас как-то незаметно появляется один
// маленький попапчик сверху, который призывает изучить scholarship и кнопка dismiss. Я бы и рад
// изучить, да только далее не знаю где.» The toast is the round-23 stop and it stays; this is the
// «где». Three notices, one sheet, no buttons – a scholarship is not a decision the parent takes.
//
// ⚠ NO LETTERHEAD, AND THAT IS A FACT ABOUT THE ENGINE RATHER THAN A MISSING PICTURE. The two desks
// print no mark because they have no brand; the academy prints none because `engine/academy.ts`
// models it as a level and a need factor and never names an institution. There is no art to reach
// for and none may be made for it, so the sheet signs itself the way the desks' do.
//
// ⚠ AND THE VOICE IS THE FAMILY'S ONE PIECE OF GOOD NEWS. Two of the three notices are somebody
// deciding to pay for her, so the paper reads as a letter from people who want to back her. The
// ending is the same voice at the other end: it states what happened and what it costs from here,
// and – the round-23 #2 lesson – it says both as a PRESENCE («her kit is hers», «her travel is the
// family's again») rather than as a denial of things nobody proposed.
const isAcademy = computed(() => props.offer.kind === 'academy')
const academyTerms = computed(() => props.offer.terms as AcademyLetterTerms)
/** Rose or fell – the whole content of a review letter is the MOVE, so the sheet names its direction
 *  in the same word the feed line uses. */
const academyRose = computed(() => academyTerms.value.sharePct > (academyTerms.value.wasPct ?? 0))
/** WHY IT STOPPED, in the academy's own voice. Each reason is a different story and the letter tells
 *  the true one; none of them tells the player off, which is the same ruling the tour's letters keep
 *  («мы ни за что не наказываем» – the game states prices, it does not scold). */
const academyEndBody = computed(() => {
  const tm = academyTerms.value
  if (tm.reason === 'aged-out') {
    return t('Our programme is a junior one and she has grown out of the age we can fund, so this is where our part of it finishes. She was ours for a good stretch of it.')
  }
  if (tm.reason === 'stopped-playing') {
    return t('What we fund is a player who is out competing, and this year there were too few tournaments behind her for us to carry it on.')
  }
  return t('We have read her year and we are not able to go on backing her through the next one. It is a decision about our list rather than about her.')
})
/** The review letter's lead, one whole sentence per direction (L3-2): the verb is the sentence's, so a translation owns it. */
const academyReviewLine = computed(() =>
  academyRose.value
    ? t('We have read her season. From this year our share of her travel goes up to {0}%, from {1}%.', [academyTerms.value.sharePct, academyTerms.value.wasPct])
    : t('We have read her season. From this year our share of her travel comes down to {0}%, from {1}%.', [academyTerms.value.sharePct, academyTerms.value.wasPct]),
)

// ⭐⭐⭐ THE STAFF'S YEAR-END POST (round 44 #7). The owner, 18.09: «письмо от тренера по итогу года
// мне так и не пришло, да и ни от одного специалиста не пришло.» Four seats, one sheet each, no
// buttons – a report on the year is not a decision the parent takes.
//
// ⚠⚠ ALL COPY BELOW IS `⚠ DRAFT – awaiting his pass` (invariant 4) and is tabled in
// docs/plans/life-wave-7-strings-2026-09.md §7 with each sentence's seat and firing condition. NOT
// ONE EXISTING STRING IS TOUCHED by this feature.
//
// ⚠ NO LETTERHEAD – the academy's own rule applied. The sponsor marks are keyed by KIT RUNG and a
// masseur is on no rung of that ladder; there is no art for these seats and none may be invented, so
// each sheet signs itself with what the seat IS, the way the two desks and the academy do.
//
// ⚠⚠ THE VOICE IS FIRST PERSON, AND THAT IS A CONSTRAINT RATHER THAN A FLOURISH. `buildCoachRoster`
// draws from `COACH_FIRST_M` **or** `COACH_FIRST_F`, so a woman sits on every roster – «he» is
// unsayable about the coach, and tests/coach-voice.test.ts enforces it on every engine literal a
// player can read. A letter written as «I» needs no pronoun for its author at all, which makes the
// rule free to obey here instead of expensive.
//
// ⚠ AND NO PRAISE OR BLAME VOCABULARY in the coach's sheet – `good`, `better`, `value`, `bargain`
// are the words world/coachMarket.ts bans, on the same ruling the tour's letters keep («мы ни за что
// не наказываем»). These letters state what happened; they do not grade it.
const isStaff = computed(() => props.offer.kind === 'staff')
const staffTerms = computed(() => props.offer.terms as StaffLetterTerms)
/** What the seat signs itself. `StaffSeat` is a closed union, so a fifth seat cannot inherit a
 *  signature in silence – the `never` narrowing `InboxSheet`'s tour arm uses, for its reason. */
const staffSignOff = computed(() => {
  const seat = staffTerms.value.seat
  if (seat === 'coach') return t('– Her coach')
  if (seat === 'masseur') return t('– Her masseur')
  if (seat === 'psychologist') return t('– Her psychologist')
  if (seat === 'sparring') return t('– Her hitting partner')
  const unhandled: never = seat
  return unhandled
})
/** Matches played that season – the two figures the banked row carries, added. Absent together when
 *  the row was not there to read, which is what `v-if="staffTerms.wins !== undefined"` guards. */
const staffMatches = computed(() => (staffTerms.value.wins ?? 0) + (staffTerms.value.losses ?? 0))
/** WHERE SHE FINISHED, NAMED WITH ITS TABLE. `LADDER_LABEL` so the letter and every rank surface use
 *  one word for one table – «Professional», never «her WTA ranking». */
const staffRankLine = computed(() => {
  const tm = staffTerms.value
  if (tm.endRank === undefined || !tm.rankTrack) return ''
  // ⭐ RU-22 (11.10): the table's name in the player's words and the shared `#{rank}` message – under English the same string this template literal built.
  return `${ladderName(tm.rankTrack)} ${t('#{rank}', { rank: tm.endRank })}`
})
/** The coach's deepest run (L3-2): the sentence, with the titles clause as part of the same message so a translation owns its order. */
const staffRunLine = computed(() => {
  const tm = staffTerms.value
  if (tm.bestFinish === undefined) return ''
  const finish = finishLabel(tm.bestFinish)
  if (!tm.titles) return t('Her deepest run of the year finished at {0}.', [finish])
  return tm.titles === 1
    ? t('Her deepest run of the year finished at {0}, and she took {1} title home.', [finish, tm.titles])
    : t('Her deepest run of the year finished at {0}, and she took {1} titles home.', [finish, tm.titles])
})
/** The masseur's layoffs (L3-2): time/times x week/weeks are four whole sentences, the counted-phrase rule. */
const staffLayoffLine = computed(() => {
  const tm = staffTerms.value
  if (!tm.layoffs) return ''
  const saved = tm.weeksSaved ?? ''
  if (tm.layoffs === 1) {
    return tm.weeksSaved === 1
      ? t('She came to me hurt {0} time this year, and between us we took {1} week off the time she was going to be out.', [tm.layoffs, saved])
      : t('She came to me hurt {0} time this year, and between us we took {1} weeks off the time she was going to be out.', [tm.layoffs, saved])
  }
  return tm.weeksSaved === 1
    ? t('She came to me hurt {0} times this year, and between us we took {1} week off the time she was going to be out.', [tm.layoffs, saved])
    : t('She came to me hurt {0} times this year, and between us we took {1} weeks off the time she was going to be out.', [tm.layoffs, saved])
})
/** ⚠⚠ THE PAIR, AND THE SHEET PRINTS NO NUMBER FOR IT. The sign is the whole of what is said: the
 *  letter is reached only when `chemistryReading` has already decided the gauge may show this pair
 *  at all (engine/world/staffLetters.ts), so it can never reveal a reading the ring is hiding – and
 *  by rendering the SIGN alone it cannot disagree with the ring's figure either, which is the trap
 *  «a band NAME beside the level would be a second spelling of one fact» warns about. */
const staffChemLine = computed(() => {
  const chem = staffTerms.value.chem
  if (chem === undefined) return ''
  return chem >= 0
    ? t('Working with her has got easier as the year went on, and I say that as somebody who has been wrong about it before.')
    : t('I will say the other part too: she and I have not found an easy way of working yet, and a year is long enough that I notice it.')
})
/** WHAT THE YEAR WAS FOR, in the seat's own words – one sentence per focus, and the `Record` is
 *  type-forced over `PsyFocus` so a sixth focus cannot ship without its sentence. */
const PSY_FOCUS_LINE: Record<NonNullable<StaffLetterTerms['focus']>, () => string> = {
  coolhead: () => t('What we worked on this year was her head in the tight games – the point after a break back, the second serve at 4-5.'),
  recovery: () => t('What we worked on this year was the walk back from the weeks that knocked her over, so that they stayed weeks and did not become a season.'),
  listen: () => t('What we worked on this year was as much yours as hers – how to hear what she is telling you before she has the words for it.'),
  // ⚠ «TEMPERAMENT» IS UNSAYABLE ON A SURFACE and TWO draft lines reached for it – this one and
  // the composure sentence below.
  // `WorldState.temperament` is drawn once and NEVER shown as a label; tests/spirit.test.ts keeps a
  // source fence over every component («`temperament` reaches the facts and no surface at all») and
  // that fence caught this word in prose rather than in a label. The sentence loses nothing by
  // saying «what she was born with», and the fence is worth more than the noun.
  herself: () => t('What we worked on this year was the part of her that is hers rather than her nature’s – the deliberate work underneath what she was born with.'),
  publicLife: () => t('What we worked on this year was being looked at – the weight of the cameras and the strangers, and how to put it down between matches.'),
}
const staffFocusLine = computed(() => {
  const focus = staffTerms.value.focus
  return focus ? PSY_FOCUS_LINE[focus]() : ''
})
/** ⭐⭐ ROUND 45 #4 – THE CARRY-OVER LINE, DRAFT. Printed only when the engine says the direction was
 *  never chosen for this season (`focusCarriedFrom`, the season the carried pick was last bought
 *  for) – the owner's own sketch is «мы не выбрали новое, поэтому работали по предыдущему». The
 *  year is the real datum, built off the terms on every read like every other sentence here. */
const staffCarriedLine = computed(() => {
  const from = staffTerms.value.focusCarriedFrom
  if (from === undefined || !staffTerms.value.focus) return ''
  return t('We did not choose a new direction this year, so we kept working on the previous one – the one chosen for {0}.', [seasonYear(from, startYear.value)])
})
/** ⭐⭐⭐ ROUND 45 #3 – A RAISE REQUEST, DRAFT copy. The figures are the two the engine froze on the
 *  paper (`terms.ask`); nothing here is computed from the world. */
const staffAsk = computed(() => (isStaff.value ? (staffTerms.value.ask ?? null) : null))
/** The unit the seat is paid in, WITH its article – «a session» for the masseur, «a week» for the two
 *  retainers, «an hour» for the coach (`staffAskPer`). DRAFT copy: the masseur's sentences are unchanged, the
 *  other two are R45-S10..S13 and the coach's are R45-S23..S27. */
const staffAskPerWord = computed(() => staffAskPerPhrase(staffAskPer(staffTerms.value.seat)))
const staffAskLead = computed(() => {
  const ask = staffAsk.value
  if (!ask) return ''
  // ⭐ ROUND 53 №1 – THE BAND LETTER (`coachBandAskOf`): the same paper, written because she entered a band rather
  // than because a year passed. DRAFT copy, EN and RU together (docs/localization/ru-letters-2026-10.md).
  const band = coachBandAskOf(props.offer)
  if (band) {
    const args = [formatCents(ask.fromCents), formatCents(ask.toCents), staffAskPerWord.value]
    return band.band >= 2.5
      ? t('She is in the top ten now, and coaching a top-ten player is priced higher: my rate would go from {0} to {1} {2}. If we cannot agree, I will see the season out and then step aside.', args)
      : t('She is in the top fifty now, and coaching a top-fifty player is priced higher: my rate would go from {0} to {1} {2}. If we cannot agree, I will see the season out and then step aside.', args)
  }
  return t('I have now worked a full year with her, so I am asking for a raise: my rate would go from {0} to {1} {2}.', [formatCents(ask.fromCents), formatCents(ask.toCents), staffAskPerWord.value])
})
/** What the foot says once the window is shut – one sentence per way a request can end. */
const staffAskSettled = computed(() => {
  const ask = staffAsk.value
  if (!ask) return ''
  if (props.offer.state === 'signed') return t('Accepted – the rate is {0} {1}.', [formatCents(ask.toCents), staffAskPerWord.value])
  // ⭐ ROUND 53 №1 – a band letter that is not signed ends the arrangement at the season's end. DRAFT copy.
  if (coachBandAskOf(props.offer)) {
    if (props.offer.state === 'refused') return t('Declined – the rate stays at {0} {1} until the season ends, and then the coach leaves.', [formatCents(ask.fromCents), staffAskPerWord.value])
    return t('Lapsed – the rate stays at {0} {1} until the season ends, and then the coach leaves.', [formatCents(ask.fromCents), staffAskPerWord.value])
  }
  if (props.offer.state === 'refused') return t('Declined – the rate stays at {0} {1}.', [formatCents(ask.fromCents), staffAskPerWord.value])
  return t('Lapsed – the rate stays at {0} {1}.', [formatCents(ask.fromCents), staffAskPerWord.value])
})

// ⭐⭐ THE ADVERTISING LETTER (round 24 item 2, the-face-and-the-court.md §6 steps 1-2). The other
// kind of sponsor entirely: a non-endemic house – a watchmaker – paying cash for her FACE, not kit
// for her tennis. A proposal like the kit letters (Sign / Refuse / a real deadline), NOT a notice,
// so it shares their foot; what it does not share is their paper's contents, because the deal is
// four facts: the fee, the term, the shoot weeks that are its price in time (step 2, §4a – the
// owner's ruling), and the bound on everything else.
//
// ⚠ NO LETTERHEAD, AND THAT IS THE ACADEMY'S OWN RULE APPLIED, NOT A MISSING PICTURE. The sponsor
// marks are keyed by KIT RUNG (`public/images/sponsors/<tier>.webp`) and an advertising house is on
// no rung of that ladder; there is no art for it and none may be made for it, so the sheet signs
// itself the way the desks' and the academy's do.
//
// ⚠ THE SHOOT WEEKS ARE ON THE PAPER for the same reason the kit letter states its failure mode: a
// letter must leave no consequence unstated. Step 2 (§4a, the owner's ruling) priced the cheque in
// TIME – `shootCount` working weeks a term, named by the signature – so the open letter states the
// count and the rule, and the signed letter names the weeks themselves (the engine's own
// `shootWeeks`, never a number this sheet worked out). The cost is stated in the house's words, not
// the engine's: a shoot week rests her the way a trip does, and no figure is quoted.
// ⭐⭐⭐ THE NATIONAL SQUAD'S INVITATION (round 27 #6). The owner: «мы знаем будет это происходить или
// нет, можно письмо об этом пользователю нормальное присылать с приглашением на турнир и проводить
// этот турнир по обычному флоу турнира. А этот попап не нужен для этого флоу вообще.»
//
// ⚠⚠ A NOTICE AND NOT A PROPOSAL, AND HERE THAT IS THE FICTION AS WELL AS THE PLUMBING. There are no
// buttons because there is nothing to answer: research §0.7 – the National Association nominates and
// the captain alone picks who plays – and §0.8 – availability is a Good Standing criterion her own
// federation judges unappealably. «She does not enter it, she is not asked, and she may not decline»
// is `resolveCallUp`'s own sentence, and a Sign/Refuse foot under it would be offering a choice the
// engine will not honour.
//
// ⚠ NO LETTERHEAD, THE ACADEMY'S RULE APPLIED. The marks are keyed by KIT RUNG and a federation is on
// no rung; there is no art for it and none may be made for it, so the sheet signs itself the way the
// two desks' and the academy's do – with what it IS. It cannot sign with her country's name either:
// `profile.country` is an ISO-2 code and the fixture's own file forbids naming nations («NAMES ARE
// FICTIONAL», engine/nationalTeam.ts).
//
// ⚠ AND THE SHEET STATES NO OUTCOME, WHICH IS THE HALF THE OLD TOAST GOT WRONG. The engine knows the
// team sheet a week early – `rollCallUp` draws it – and `CallUpLetterTerms` deliberately does not
// carry it. What the paper says is what a nomination says: she is in the squad, this is the week, and
// the captain names the side there.
const isCallUp = computed(() => props.offer.kind === 'call-up')
const callUpTerms = computed(() => props.offer.terms as CallUpLetterTerms)
/** How far she went at the championship they read, in the federation's own words – the causality
 *  round 24 built («вызов в сборную можно будет опереть на результаты студенческого»), said out loud
 *  on the paper rather than left as a number nobody can see. `null` is unreachable while
 *  `callChanceNoLeague` is 0 – no championship, no letter – and the sheet simply omits the clause
 *  rather than inventing a result for it. */
const callUpBecause = computed(() => {
  const n = callUpTerms.value.leagueRoundsWon
  if (n === null) return ''
  if (n <= 0) return t('We watched her at the college championship, and the selectors have read it.')
  if (n === 1) return t('She reached the last four of the college championship, and the selectors have read it.')
  if (n === 2) return t('She played the final of the college championship, and the selectors have read it.')
  return t('She won the college championship, and the selectors have read it.')
})
/** The invitation's opening paragraph (L3-2): the optional "because" sentence, then the naming sentence, joined with the one space
 *  the template's two text nodes used to leave between them. */
const callUpBody = computed(() => {
  const named = t('She is named in the squad for {0} – she is expected on court for {1}.', [callUpTerms.value.label, weekRange(callUpTerms.value.tieWeek, startYear.value)])
  return callUpBecause.value ? `${callUpBecause.value} ${named}` : named
})
// ⭐⭐ ROUND 43 #11 – THE BUILD THAT FINISHED. The owner: «давай на почту присылать письмо про те
// объекты, которые у нас строятся в магазине, в момент, когда они достроены», and «только те, которые
// имеют сроки построек».
//
// A NOTICE, the call-up's shape: no letterhead, no buttons, a foot that only says when it was filed.
// No mark for the same reason the two desks and the academy print none - there is no rung and no
// brand, and the ten build-time rungs are three different trades besides.
//
// ⚠ THE SHEET STATES THE WAIT AND NOT THE PRICE. The money left on the ORDER (shop's §3f, «the money
// leaves on order, the thing arrives N weeks later»), so a figure here would read as a bill for
// something already paid. What the paper is for is the only thing the family has been holding: the
// span between the two weeks.
const isBuild = computed(() => props.offer.kind === 'build')
const buildTerms = computed(() => props.offer.terms as BuildLetterTerms)
/** HOW LONG THEY WAITED, in the words a letter uses rather than in a count of weeks.
 *
 *  ⚠ COMPUTED FROM THE TWO WEEKS ON THE PAPER, never from `ShopItem.buildWeeks`. The catalogue's
 *  figure is what the wait WAS MEANT to be the week it was quoted and this shelf is retuned; the
 *  order week and the arrival week are what actually happened, and a letter states what happened.
 *
 *  ⚠ WHICH RUNGS OF THIS LADDER A CAREER CAN REACH, written down because the repo keeps finding dead
 *  guards and this function could easily grow one. The shelf's build times are 3, 6, 12, 52, 52, 78,
 *  104, 156, 156 and 208 weeks, and `deliverAssets` fires at `week >= readyWeek`, so a real letter's
 *  span is at least 3 and has no ceiling (a multi-week skip can overshoot). Every branch below is
 *  therefore live – ⚠ EXCEPT `weeks <= 1`, which is not, and is kept ON PURPOSE for one reason: this
 *  reads the PAPER and the paper is persisted, so a span this component never has to be right about
 *  should still not render «0 weeks». It is a floor on the output, not a guard on a predicate.
 *
 *  ⭐⭐ REWRITTEN 17.09 TO HIS REVIEW, AND THE CONSTRAINT HE GAVE IS WHAT PICKS THE RUNGS RATHER THAN
 *  THE LIST HE SKETCHED. He asked for `N.5 years` to go – «it reads like a spreadsheet value rather
 *  than correspondence» – and offered `a week / 6 weeks / 18 months / a year / 2 years / 2½ years`,
 *  under a rule that outranks the list: «only convert weeks to months or years when the conversion
 *  is genuinely how the game calendar presents time. An exact 78 weeks is better than a friendly but
 *  inaccurate 18 months.»
 *
 *  ⚠ SO THIS GAME'S CALENDAR WAS CHECKED BEFORE ANYTHING WAS CONVERTED, and it answers cleanly in
 *  both directions. A SEASON IS EXACTLY 52 CAREER WEEKS (`WEEKS_IN_SEASON`, «the only 52 in the
 *  engine»), so a year is an exact conversion and one the player already reads everywhere – the week
 *  label itself is `W14 '31`. A MONTH IS NOT A UNIT THIS GAME HAS: no duration anywhere in the app is
 *  stated in months (`monthLabel` exists for one chart AXIS and names a calendar month, never a
 *  span), and `weeks / 4.33` is a fabricated rate. The old ladder printed «3 months» for 12 weeks and
 *  would have printed «18 months» for 78.
 *
 *  ⚠ THEREFORE: weeks below a season, and years only on an EXACT multiple of 52. 78 weeks says «78
 *  weeks», which is his own worked example, and the half-year that produced `1.5 years` is gone
 *  because there is no honest word for it here. ⭐ This DEPARTS from the list he sketched (no «18
 *  months», no «2½ years») and it is reported in the hand-back for his ruling – the constraint was
 *  the load-bearing half and it points the other way from the example rungs. */
const buildWaitWord = computed(() => {
  const weeks = Math.max(0, props.offer.week - buildTerms.value.orderedWeek)
  if (weeks <= 1) return t('a week')
  if (weeks < WEEKS_IN_SEASON) return t('{0} weeks', [weeks])
  const years = weeks / WEEKS_IN_SEASON
  if (!Number.isInteger(years)) return t('{0} weeks', [weeks])
  return years === 1 ? t('a year') : t('{0} years', [years])
})
const isAd = computed(() => props.offer.kind === 'ad')
const adTerms = computed(() => props.offer.terms as AdOfferTerms)
/** ⭐ ROUND 39 #3 – is this the paper that never runs out? Every term clause below branches on it
 *  first, because a lifetime letter has no years to count and no week to run to. */
const adLifetime = computed(() => adTerms.value.lifetime === true)
/** How many contract years the paper runs – 1 on every letter written before the portfolio
 *  (`termYears` absent), the band's own 1–5 ladder on a category letter (round 39 #3), 8 on the
 *  capstone. Meaningless on a lifetime letter – every reader checks `adLifetime` first. */
const adYears = computed(() => Math.max(1, adTerms.value.termYears ?? (adTerms.value.termWeeks === 52 ? 1 : Math.round(adTerms.value.termWeeks / 52))))
/** "Twelve months" / "Two years" / "Eight years", because a house writing to a family says it the
 *  way the kit letters say "three seasons" – words, not a numeral – falling back to the numeral
 *  past the terms the game issues. */
const AD_YEARS_WORD: Record<number, () => string> = {
  2: () => t('Two years'),
  3: () => t('Three years'),
  4: () => t('Four years'),
  5: () => t('Five years'),
  6: () => t('Six years'),
  7: () => t('Seven years'),
  8: () => t('Eight years'),
}
const adTermWord = computed(() => {
  if (adYears.value === 1) return adTerms.value.termWeeks === 52 ? t('Twelve months') : t('{0} weeks', [adTerms.value.termWeeks])
  return AD_YEARS_WORD[adYears.value]?.() ?? t('{0} years', [adYears.value])
})
/** ⭐ P6 – the money sentence differs by shape: a one-year letter states its one fee, a multi-year
 *  letter states the year-fee and when the rest of it arrives. Numbers off the paper, never prose
 *  frozen onto it (`AcademyLetterTerms`' rule). */
const adFeeLine = computed(() => {
  const fee = formatCents(adTerms.value.cashCents)
  // ⭐ ROUND 39 #3 – the lifetime letter's money sentence: the same anniversary arithmetic as any
  // multi-year paper, with no last year. DRAFT copy, like the whole letter.
  if (adLifetime.value) return t('{0} every year, for as long as she lives – the first paid the day this is signed, the rest on its anniversary, with no last one. Money for her name, nothing else.', [fee])
  if (adYears.value === 1) return t('A one-time fee of {0}, paid the day this is signed. Money, not kit – we are not a tennis house.', [fee])
  return t('{0} for each contract year – the first paid the day this is signed, the rest on its anniversary. Money for her face, nothing else.', [fee])
})
/** ⭐ P6/§7 – THE EXCLUSIVITY IS THE CATEGORY'S, not the whole post's: the portfolio holds one deal
 *  per trade, so the clause the letter states is «in no other campaign OF OUR TRADE». A letter from
 *  before the portfolio keeps its original whole-post sentence – that is what its paper promised. */
const adExclusivityLine = computed(() => {
  const c = adTerms.value.category
  // ⭐ ROUND 39 #3 – the lifetime clause carries its own whole sentence: there is no term word to
  // open with, because there is no term. DRAFT copy.
  // ⭐ 10.09 – the delegated tone pass («посмотри на наш общий тон-оф-войс сам»): one word added,
  // matching the capstone arm's own «only ever one» idiom. Still DRAFT; his in-game read stands.
  if (adLifetime.value) return t('From signing, her name is with us for life – only one of these is ever written, and it does not run out.')
  if (!c) return t('{0} from signing, her face is with us – and in no other campaign while that runs.', [adTermWord.value])
  if (c === 'capstone') return t('{0} from signing, her face is with us – the house deal of her career, and there is only ever one of these.', [adTermWord.value])
  // ⭐ L3-2 – the trade word is a message of its own (the editorial note's `{categoryGenitive}` is a dedicated word resource): a tag marks it
  // because "clothing" and "drinks" are also shelf and category words elsewhere, with other Russian.
  const trade: Record<string, () => string> = {
    watches: () => t('campaign|watch'),
    cars: () => t('campaign|car'),
    drinks: () => t('campaign|drinks'),
    clothing: () => t('campaign|clothing'),
    airline: () => t('campaign|airline'),
    fragrance: () => t('campaign|fragrance'),
  }
  return t('{0} from signing, her face is with us – and in no other {1} campaign while that runs.', [adTermWord.value, trade[c]?.() ?? c])
})
/** ⭐ WHAT THE HOUSE MAKES, in its own words – the letter's opening clause, and since round 29 part
 *  two #19 it comes off the PAPER rather than out of the template. It was «We make watches» in the
 *  markup while the catalogue had one house; the ladder has three (a watchmaker, an airline, a
 *  perfumer) and a letter that introduced all of them as watchmakers would be the same class of
 *  defect as a renewal that says «A kit deal for your daughter».
 *
 *  ⚠ THE FALLBACK IS EXACT, NOT A GUESS. An ad letter written before the ladder carries no `trade`,
 *  and every one of those is a Quiet Hour letter by construction – so an old letter in an old inbox
 *  still reads word for word what it read the day it arrived. */
const adTrade = computed(() => tradeClause(adTerms.value.trade ?? 'We make watches'))
/** The promise count, in a house's words ("Two") – same rule as the term above – falling back to
 *  the numeral past the counts the game issues. The catalogue asks 2 / 4 / 6, which is the plan's
 *  own recorded ladder and its own annual cap, so the words run to six. */
const adShootCountWord = computed(() => {
  const n = adTerms.value.shootCount
  return ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][n] || `${n}`
})
/** The named weeks once the signature has chosen them, in the game's own calendar words
 *  ("W14 '31 and W38 '31") – `weekLabel` is the unit every surface speaks. Empty until signed. */
const adShootWeekLine = computed(() => {
  const weeks = adTerms.value.shootWeeks ?? []
  const labels = weeks.map((w) => weekLabel(w, startYear.value))
  if (labels.length <= 1) return labels[0] ?? ''
  return t('{0} and {1}', [labels.slice(0, -1).join(', '), labels[labels.length - 1]])
})
/** The shoot bullet (L3-2): one whole sentence for a single week, one for several – the English count word ("Two") is a param, as the age word is
 *  on the prologue's card, until the shared spelled-number formatter of the editorial doc's section 15 lands. */
const adShootLine = computed(() =>
  adTerms.value.shootCount === 1
    ? t('{0} week of her year is a shoot week – ours, each year of the term. We book the winter first – the off-season is the shoot season – and what the winter cannot hold lands in season, spread apart, named the day this is signed so the family can plan around it. A shoot is a working week: she will rest less in it, as she would on any trip.', [adShootCountWord.value])
    : t('{0} weeks of her year are shoot weeks – ours, each year of the term. We book the winter first – the off-season is the shoot season – and what the winter cannot hold lands in season, spread apart, named the day this is signed so the family can plan around it. A shoot is a working week: she will rest less in it, as she would on any trip.', [adShootCountWord.value]),
)
/** What the paper reports once it is a record. The signed arm quotes the engine's own `untilWeek`
 *  and `shootWeeks` – the facts `signOffer`/`acceptOffer` froze onto the deal – never a number this
 *  sheet worked out. */
const adSettled = computed(() => {
  const o = props.offer
  switch (o.state) {
    case 'signed': {
      // ⭐ ROUND 39 #3 – a signed lifetime paper has no untilWeek and never runs its course.
      if (adLifetime.value) return t('Signed – the fee is banked, and it comes again every year, for life.')
      const running = props.week <= (o.untilWeek ?? -1)
      const shoots = adShootWeekLine.value
      if (running) {
        const runsTo = weekLabel(o.untilWeek ?? o.week, startYear.value)
        return shoots
          ? t('Signed – the fee is banked, the campaign runs to {0}, and her shoot weeks are {1}.', [runsTo, shoots])
          : t('Signed – the fee is banked, the campaign runs to {0}.', [runsTo])
      }
      // ⭐⭐ ROUND 39 #17 – A CAMPAIGN THAT WAS ENDED DID NOT RUN ITS COURSE, and the record may not
      // say it did. `adCampaignCutShort` reads the shortened span off the paper's own frozen term –
      // no new field – so a clothing campaign closed by a signature with another house reports what
      // actually happened, exactly as the kit goodbye's `stepped` arm does one paper over. DRAFT.
      if (adCampaignCutShort(o)) {
        return t('Signed. The fees paid are hers to keep, and the campaign ended when she signed with another house.')
      }
      return t('Signed. The fee was banked, and the campaign has run its course.')
    }
    case 'refused':
      return t('Turned down.')
    case 'expired':
      return t('Expired – they needed an answer.')
    default:
      return props.week > props.offer.deadlineWeek ? t('Expired – they needed an answer.') : ''
  }
})

const terms = computed(() => props.offer.terms as KitOfferTerms)

/** THE GOODBYE, in the brand's own voice, differing on WHY (see KitEndReason). Each reads as a
 *  person writing, not as a rule firing – the deal ended, and the letter says the true reason
 *  without scolding: the tour is what has terms, the game does not tell anybody off. */
const endBody = computed(() => {
  const tm = terms.value
  const played = tm.endedEventsPlayed ?? 0
  if (tm.ended === 'events') {
    return t('We kitted her out all season and enjoyed doing it. We asked for {0} tournaments a year and she played {1}, so this is where we shake hands – our end of it is done.', [tm.minEventsPerSeason, played])
  }
  if (tm.ended === 'standing') {
    return t('We kitted her out all season and enjoyed doing it. We back a girl who is somebody at home, and she has slid out of that band while she has been away, so this is where we shake hands.')
  }
  // ⭐⭐ ROUND 29 PART TWO #12 – SHE HAS SIGNED WITH A BIGGER HOUSE, and the brand she is leaving is
  // the one who tells her so. It is its own sentence and not the `term` one because the term was
  // NOT served: this deal had a year or more still to run. No scolding and nothing owed – the same
  // register as the other three, and the same law («мы ни за что не наказываем»).
  if (tm.ended === 'stepped') {
    return t('We hear she is going somewhere bigger, and honestly we are not surprised. Our contract stops with this season – no notice to give and nothing to settle. It was a pleasure putting her in our kit.')
  }
  return t('That is our term served, and she held up every part of it – {0} tournaments in our kit this season. We are stopping here for now, with thanks.', [played])
})
/** THE LETTERHEAD, BY TIER. `public/images/sponsors/<tier>.webp` - never a filename written out at a
 *  call site, which is why the national and global rungs needed no change when the ladder grew.
 *
 *  ⚠ THE TIER *IS* THE KEY AGAIN (05.08). Between W3-ACT2 and today this went through
 *  `sponsorArtKey`, which redirected the three professional rungs onto `global.webp` because only
 *  three marks existed; the owner has now drawn Baseline Athletic, Meridian Sport and Aurelia, they
 *  ship as `tour` / `premium` / `icon`, and the redirect is retired rather than left as an identity
 *  function - `sponsorArtKey`'s own note said that is what shipping the art would mean. All six
 *  rungs print their own mark, and `tests/art-placeholders.test.ts` asserts every rung on the ladder
 *  has a file, so a seventh rung added without art fails there instead of silently borrowing here.
 *
 *  ⚠⚠ AND SINCE ROUND 39 #17 IT IS THE BRAND'S RUNG WHEN THE TWO COME APART. Every letter the
 *  ladder writes carries its own rung's name, so `sponsorTierOfBrand(brand) === tier` for all of
 *  them and the file resolved is BYTE-IDENTICAL – nothing about a shipped letter moves. The one
 *  paper where they differ is the guaranteed letter the apparel bond raises: the house shooting her
 *  campaign writes at the terms of the rung she clears TODAY, so the name is X's and the tier is the
 *  ladder's, and a sheet that printed the rung's mark over X's signature would contradict itself.
 *  The fallback is the tier, so a brand on no rung still prints something. */
const markUrl = computed(
  () => `${base}images/sponsors/${sponsorTierOfBrand(terms.value.brand) ?? terms.value.tier}.webp`,
)

/** ⭐⭐⭐ ROUND 39 #17 – WHAT SIGNING THIS LETTER WOULD COST HER SOMEWHERE ELSE, and it is the
 *  mechanism rather than a footnote: a clothing campaign is written by the house that dresses her,
 *  so signing a DIFFERENT house ends it. The owner's own words: «если в межсезонье она решит
 *  подписать другого спонсора, то контракт обнулится».
 *
 *  ⚠⚠ WAVE G3 – AND THE MONEY IS NO LONGER ON THIS PAPER. What stood here argued the opposite («THE
 *  NUMBER IS THE POINT. Without the money it names, this clause is a trap»), and the owner overturned
 *  that argument on 08.09: «ты правда думаешь, что в реальности при переподписании кто-то пишет
 *  точные суммы предыдущих контрактов конкурентов? я сомневаюсь в этом. Но дать понять это надо
 *  абсолютно точно». He is right, and both halves of him are: a rival apparel house does not KNOW a
 *  competitor's remaining contract value and would never PUBLISH it, so an exclusivity clause on its
 *  own letterhead is realistic and a competitor's balance sheet is fiction – while the consequence
 *  itself still has to land without any doubt at all.
 *
 *  ⚠ SO THE NUMBER DID NOT DISAPPEAR, IT MOVED to the one surface whose own doctrine already claims
 *  it: the sign confirm in `InboxSheet.vue`, whose round-24 rule is that it restates the deal «and
 *  the one thing the letter cannot say». A competitor's figures are exactly that. The two surfaces
 *  read THIS function – the engine's own, the very one `signOffer` reads to end the campaign – so
 *  the paper, the confirm and the till can never disagree about which campaign a signature ends.
 *
 *  Null on every letter that costs nothing: no campaign running, a campaign from THIS house (signing
 *  the house already shooting her ends nothing), a non-clothing campaign, and the lifetime paper,
 *  which is exempt by ruling and by category alike. */
const bondCost = computed(() =>
  props.offer.kind === 'kit' && !terms.value.ended
    ? apparelBondCost(props.offers, props.week, terms.value.brand)
    : null,
)
/** Who the campaign that would end is with – off its own paper, like every other name on this sheet. */
const bondBrand = computed(() => (bondCost.value?.campaign.terms as AdOfferTerms | undefined)?.brand ?? '')

/** ⚠ WHAT THEY COVER, IN THE BRAND'S OWN WORDS - the sentence the whole ladder exists to make
 *  readable. The rung is COVERAGE, not prestige (see `SponsorTier`), so the line that names the
 *  covered kit IS the difference between the three letters, and it is generated from `covers` rather
 *  than written three times: a rung whose coverage changed and whose letter did not would be the
 *  exact trap spec §3 forbids. */
const LINE_WORDS: Record<string, string> = {
  get strings() {
    return t('strings')
  },
  get frame() {
    return t('racquets')
  },
  get shoes() {
    return t('shoes')
  },
}
const coveredWords = computed(() => terms.value.covers.map((l) => LINE_WORDS[l] ?? l))
const coveredList = computed(() => {
  const words = coveredWords.value
  if (words.length === 0) return t('nothing')
  if (words.length === 1) return words[0]
  return t('{0} and {1}', [words.slice(0, -1).join(', '), words[words.length - 1]])
})
/** ...AND WHAT THEY DO NOT, which is the half a player can act on. A letter that lists what is
 *  covered and stays quiet about the rest reads as "everything" to anyone who is not counting, and
 *  the whole decision is what is still hers to buy. */
const uncoveredList = computed(() => {
  const missing = (['strings', 'frame', 'shoes'] as const)
    .filter((l) => !terms.value.covers.includes(l))
    .map((l) => LINE_WORDS[l])
  if (missing.length === 0) return ''
  if (missing.length === 1) return missing[0]
  return t('{0} and {1}', [missing.slice(0, -1).join(', '), missing[missing.length - 1]])
})
/** The coverage bullet (L3-2): the sentence, and the "stays hers" clause as its own message glued after it with the one space the template left. */
const kitCoverLine = computed(() => {
  const main = t('Her {0} – up to {1} of kit over the season, on us.', [coveredList.value, formatCents(terms.value.kitAllowanceCents)])
  return uncoveredList.value ? `${main} ${t('Her {0} stay hers.', [uncoveredList.value])}` : main
})
/** The freshness bullet (L3-2): "them" for one line, "it all" for several – two whole sentences. */
const kitFreshLine = computed(() =>
  coveredWords.value.length === 1
    ? t('We keep them fresh. She will not play a match on dead {0}.', [coveredWords.value[0] ?? ''])
    : t('We keep it all fresh. She will not play a match on dead {0}.', [coveredWords.value[0] ?? '']),
)
/** ⭐⭐ ROUND-21 #2, 17.08 – AND THIS ONE NUMBER NOW BUYS TWO SEATS. The same share comes off the
 *  COACH's fare at the tournaments that pay prize money (`coachTravelFareFor`), so the letter says it
 *  as ONE promise in one sentence rather than printing the same percentage twice. Every field of
 *  `KitOfferTerms` is printed on this letter by the standing rule at the top of engine/offers.ts: the
 *  letter's words and the letter's terms may not disagree, and a second line quoting an identical
 *  figure is the kind of thing a reader checks twice and then distrusts.
 *
 *  ⚠ NO PRONOUN NAMES THE COACH (R15-7, owner 09.08) – `buildCoachRoster` puts a woman on every
 *  roster by construction, so "his seat" would print under Sabine Kobayashi. */
const travelPct = computed(() => Math.round((terms.value.travelShare ?? 0) * 100))
/** A brand writing to a family says "three seasons", not "3 seasons" - the letter is handwritten and
 *  a numeral in the middle of a sentence reads as a form. Falls back to the numeral past the terms
 *  this game can actually issue rather than carrying a dictionary. */
const SEASON_WORDS: (() => string)[] = [() => '', () => t('One season'), () => t('Two seasons'), () => t('Three seasons'), () => t('Four seasons')]
const seasonWord = computed(() => {
  const n = terms.value.seasons ?? 1
  return SEASON_WORDS[n]?.() ?? t('{0} seasons', [n])
})
/** The term bullet (L3-2): the length and the week it runs to, then the optional domestic-standing sentence, then the closing – three messages
 *  joined with the single space between sentences. */
const kitRunLine = computed(() => {
  const parts = [t('{0}, starting with the one ahead – she is in our kit to {1}.', [seasonWord.value, weekLabel(runsToWeek.value, startYear.value)])]
  if (terms.value.keepDomesticRank) {
    parts.push(t('We back a girl who is somebody at home, so she stays inside the national top {0} while we are with her.', [terms.value.keepDomesticRank]))
  }
  parts.push(t('Hold up your end and we will write again after; fall short and we shake hands at the end of that season and part friends. Either way the kit is hers and there is nothing to pay back.'))
  return parts.join(' ')
})

/** ⚠ HOW LONG IT ACTUALLY RUNS, IN WEEKS AND NOT ONLY IN SEASONS (09.08, the owner: «Непонятно на
 *  какое количество лет спонсор контракт заключает, нигде не видно этой информации»).
 *
 *  `terms.seasons`, `Offer.fromWeek` and `Offer.untilWeek` are all persisted - a global deal in his
 *  own save reads `from w102 until w257` - and until this line NOTHING printed any of them. The
 *  paper said "Three seasons" and stopped, so the one question a parent asks about a contract («до
 *  какой недели?») had no answer on any surface in the game.
 *
 *  ⚠ AND THE UNSIGNED LETTER READS THE ENGINE'S OWN FUNCTION rather than adding 52 to something.
 *  `dealUntilWeek` is exactly what `signOffer` will write onto the offer, so the week quoted on the
 *  paper is the week the contract gets - a screen that computed the term itself is a screen that can
 *  promise a season the till does not honour, which is the same class of error the kit price had.
 *  The START is deliberately NOT quoted here: `dealStartsAt` needs the whole inbox (a deal already
 *  running pushes the new one behind it), and this component is handed one letter. A signed offer
 *  knows both, because the engine froze them onto it. */
const runsToWeek = computed(() => props.offer.untilWeek ?? dealUntilWeek(props.offer))
/** The signed contract as an interval, for the letter that is now a record rather than a decision. */
const signedRun = computed(() => {
  const o = props.offer
  if (o.state !== 'signed' || o.fromWeek === undefined || o.untilWeek === undefined) return ''
  return t('In their kit {0} – {1} · {2}', [weekLabel(o.fromWeek, startYear.value), weekLabel(o.untilWeek, startYear.value), seasonWord.value.toLowerCase()])
})

/** IS THIS PAPER STILL A DECISION – the ENGINE's own question, asked (T4.2 · E-07, 27.09).
 *
 *  ⚠⚠ IT WAS `props.offer.state === 'open' && props.week <= props.offer.deadlineWeek`, a second body
 *  of `isOfferLive` in a file that already imported from `engine/offers`. This computed gates the
 *  Sign / Refuse pair on BOTH letter feet, so the copy was the one that could draw a live control
 *  over a refusal `offerAnswerError` would then throw on – the «текущее кривое» shape round 35 #10
 *  closed one screen over: a press spent, a confirm answered, and the answer an error message. One
 *  call, and the buttons and the turnstile shut on the same week. */
const live = computed(() => isOfferLive(props.offer, props.week))
/** How long is left, in whole weeks, counting the current one. The quiet half of the owner's ask:
 *  «давать человеку какое-то время на подумать». */
const weeksLeft = computed(() => Math.max(0, props.offer.deadlineWeek - props.week + 1))

/** What the paper says has already happened, for a letter that is no longer a decision. Kept in the
 *  inbox rather than deleted, because "what did I do about that?" is a real question and the answer
 *  is the record.
 *
 *  ⚠ A SIGNED DEAL REPORTS ITS OUTCOME, not merely that it was signed. The letter promises what
 *  falling short costs; this is the other end of that promise - the player can come back and see
 *  whether it happened, and against which number. `eventsPlayed` is written by the season-boundary
 *  review, so an unreviewed deal (still running) simply says it is running. */
const settled = computed(() => {
  const o = props.offer
  switch (o.state) {
    case 'signed': {
      const tm = o.terms as KitOfferTerms
      // ⚠ A MULTI-SEASON DEAL IS REVIEWED EVERY YEAR AND ENDS ONCE, so "has it been reviewed" and
      // "is it over" stopped being the same question when the ladder shipped. `untilWeek` is the
      // only one of the two that says whether she is still in their kit this week.
      const running = props.week <= (o.untilWeek ?? -1)
      if (o.eventsPlayed === undefined) return running ? t('Signed – they are kitting her out.') : t('Signed.')
      const asked = tm.minEventsPerSeason
      if (running) return t('Signed – they are kitting her out. {0} of {1} events last season.', [o.eventsPlayed, asked])
      return o.eventsPlayed >= asked
        ? t('Signed. She played {0} of the {1} events they asked for, and the deal ran its course.', [o.eventsPlayed, asked])
        : t('Signed. She played {0} of the {1} events they asked for, so it ended. Nothing was paid back.', [o.eventsPlayed, asked])
    }
    case 'refused':
      return t('Turned down.')
    case 'expired':
      return t('Expired – they needed an answer.')
    default:
      return props.week > props.offer.deadlineWeek ? t('Expired – they needed an answer.') : ''
  }
})

// ⭐⭐⭐ THE BUYER'S LETTER (the secondary market, S5; spec §2b, §2i) – A PROPOSAL from a buyer, or the market's NOTICE that an ad has gone quiet.
// docs/specs/offers-and-the-inbox.md's law holds: the price is PRINTED ON THE PAPER at its arrival week and this sheet only quotes it – it derives no
// number (`priceCents` is the engine's, `deadlineWeek` is the letter's own, the memory window is `ECONOMY`'s). The proposal keeps the foot every proposal
// has – the weeks left and the two controls, gated on the engine's own `isOfferLive` – and the notice keeps the record's foot (`Filed …`, no controls),
// exactly as the academy's and the build's notices do: it is `state: 'info'`, so nothing on it can be signed or refused.
// ⚠ EVERY SENTENCE BELOW IS A DRAFT: tabled as SM20–SM23 in docs/plans/secondary-market-strings-2026-09.md and pinned there letter for letter by
// tests/secondary-market-strings-roundtrip.test.ts.
const isSale = computed(() => props.offer.kind === 'sale')
const saleTerms = computed(() => props.offer.terms as SaleOfferTerms)
/** The quiet-ad notice is the `info` state; a buyer's proposal is every other state. */
const saleIsNotice = computed(() => props.offer.state === 'info')
/** What the lot is called: the label the inbox looked up, and the rung's own id when nothing was handed in (a mount that has no shelf to ask). */
const saleName = computed(() => props.saleLabel ?? saleTerms.value.itemId)
const saleSender = computed(() => (saleIsNotice.value ? SALE_SENDER.market : SALE_SENDER.buyer))
const saleOffer = computed(() => {
  const label = saleName.value
  const price = formatCents(saleTerms.value.priceCents)
    return t('A buyer offers {0} for {1}.', [price, label])
})
const saleStands = computed(() => {
  const week = weekLabel(props.offer.deadlineWeek, startYear.value)
    return t('The offer stands until {0}. Refusing it leaves the listing up.', [week])
})
const saleQuiet = computed(() => {
  const label = saleName.value
  const weeks = ECONOMY.shop.secondary.memoryWeeks
    return t('Interest in {0} has gone quiet. You can wait it out, or withdraw it and try again later – but buyers remember an ad for about {1} weeks, so a quick re-list starts where this one left off.', [label, weeks])
})
/** ⚠ ONLY THE SIGNED RECORD IS ITS OWN: `settled` above reads kit terms for a signature, and a buyer's paper has none of them. A refusal and a lapse
 *  are the same words for every proposal (`settled`'s own arms), so they are reused rather than reworded. */
const saleSettled = computed(() => (props.offer.state === 'signed' ? t('Sold at that price.') : settled.value))
</script>

<template>
  <!-- THE TOURNAMENT DESK (W2-LADDER, §6's informational half): same paper, held square like every
       letter addressed to you, no letterhead and no buttons - a registration is a record, not a
       decision. The two exits are the same sheet, shorter.

       ⚠ THE THIRD ARM IS THE DESK ACTING, and it must never borrow the second arm's words. "Your
       withdrawal is confirmed" and "nothing is recorded against her" are written to settle a parent
       who CHOSE to pull out and is worried about the cost of it; addressed to one who chose nothing
       they read as a receipt for something he did not do. So the released arm names the actor in its
       first three words, gives the reason in the next sentence, and drops the reassurances that only
       answer a question a voluntary exit asks. -->
  <article v-if="isEntry" class="offer-letter">
    <PaperNote class="offer-paper" size="letter" :tilt="0">
      <template v-if="!entryTerms.cancelled">
        <p class="offer-body">
          {{ t('Your entry for the {0} is confirmed – she is in the draw for {1}.', [entryTerms.label, weekRange(entryTerms.eventWeek, startYear)]) }}
        </p>
        <ul class="offer-terms">
          <li>{{ t('She is expected on court that week.') }}</li>
          <li>
            {{ t("Withdrawal is free until the end of {0} – the entry fee comes back and the year's entry is returned.", [weekLabel(entryTerms.freeUntilWeek, startYear)]) }}
          </li>
          <li>{{ t("After that the tournament's rules apply – the tour records late withdrawals and absences.") }}</li>
        </ul>
      </template>
      <template v-else-if="entryWithdrew">
        <p class="offer-body">
          {{ t('Your withdrawal from the {0} ({1}) is confirmed – in time, free of charge, and nothing is recorded against her. The entry fee is on its way back.', [entryTerms.label, weekRange(entryTerms.eventWeek, startYear)]) }}
        </p>
      </template>
      <template v-else-if="entryTerms.releasedBy === 'injury'">
        <p class="offer-body">
          {{ t('We have taken her name off the entry list for the {0} ({1}). She is not fit to play that week, and our list closes before she is due back on court – so rather than leave her in a draw she cannot make, we have withdrawn her ourselves.', [entryTerms.label, weekRange(entryTerms.eventWeek, startYear)]) }}
        </p>
        <ul class="offer-terms">
          <li>{{ t("The entry fee is refunded in full, and the year's entry is returned.") }}</li>
          <li>{{ t('This is our decision, not hers – nothing is recorded against her.') }}</li>
          <li>{{ t('Her place goes to the next name on the list. We hope to see her back soon.') }}</li>
        </ul>
      </template>
      <!-- ⭐ ROUND 24: the college freeze releases every entry that was still outstanding when it
           started, so the desk writes its own arm rather than falling through. It is written like the
           injury one – WE acted, the money is back – but with the two sentences that are only true
           here: nothing is recorded against her because there was nothing to record, and the place
           is held open rather than mourned. No price and no apology; see `REFUSED_PAST_DEADLINE`
           in engine/world/entries.ts for the ruling that this letter is the receipt for. -->
      <template v-else-if="entryTerms.releasedBy === 'college'">
        <p class="offer-body">
          {{ t('We have taken her name off the entry list for the {0} ({1}). She has accepted a college place, so she is off the tour for the next few years – rather than hold a spot she cannot travel to, we have released her ourselves.', [entryTerms.label, weekRange(entryTerms.eventWeek, startYear)]) }}
        </p>
        <ul class="offer-terms">
          <li>{{ t("The entry fee is refunded in full, and the year's entry is returned.") }}</li>
          <li>{{ t('Nothing is recorded against her – this is not a withdrawal, and there is no charge.') }}</li>
          <li>{{ t('Her name comes back on the list the day she wants it there. Good luck at school.') }}</li>
        </ul>
      </template>
      <!-- ⚠ THE FALLBACK IS DELIBERATELY GENERIC RATHER THAN THE NEAREST NICE PARAGRAPH, and that
           is the whole lesson of this fix. A future `EntryReleaseReason` that fell through to the
           voluntary arm would tell the player he withdrew her - which is the bug, arriving again by
           inheritance. So an unknown desk-side release says only what is true of EVERY desk-side
           release: we acted, the money is back. The engine's own copy switch (world/entries.ts) is
           exhaustive and will not compile against a new reason, so this is a second line rather
           than a licence to skip writing one. -->
      <template v-else>
        <p class="offer-body">
          {{ t('We have taken her name off the entry list for the {0} ({1}). This is our decision, not hers, and the entry fee is refunded in full.', [entryTerms.label, weekRange(entryTerms.eventWeek, startYear)]) }}
        </p>
      </template>
      <p class="offer-sign-off">{{ t('– Tournament desk') }}</p>
    </PaperNote>
    <div class="offer-foot">
      <p class="offer-window settled">{{ t('Filed {0}.', [weekLabel(offer.week, startYear)]) }}</p>
    </div>
  </article>

  <!-- THE TOUR (W3-ACT2). Warning, charge, sentence - in that order in a career, and the first of
       them always arrives before any of the others can. -->
  <article v-else-if="isTour" class="offer-letter">
    <PaperNote class="offer-paper" size="letter" :tilt="0">
      <template v-if="tourTerms.notice === 'due'">
        <p class="offer-body">
          {{ t('The {0} ({1}) is a required event at her current ranking, and entries close at the end of {2}.', [tourTerms.label, weekRange(tourTerms.eventWeek ?? 0, startYear), weekLabel(tourTerms.freeUntilWeek ?? 0, startYear)]) }}
        </p>
        <ul class="offer-terms">
          <li>{{ t('She is on the required list for this one – the top 50 play the majors, the 1000s and six 500s.') }}</li>
          <li>{{ t('Not entering costs {0} penalty points and a zero in one counted slot.', [tourTerms.points]) }}</li>
          <li>{{ t('Entering and then withdrawing after the list closes costs more; not appearing costs most.') }}</li>
        </ul>
      </template>
      <template v-else-if="tourTerms.notice === 'penalty'">
        <p class="offer-body">
          {{ tourPenaltyLine }}
        </p>
        <ul class="offer-terms">
          <li>{{ t('Her total is {0} of {1} over the last 52 weeks.', [tourTerms.runningPoints, tourTerms.suspensionAt]) }}</li>
          <li>{{ t('Points fall out of that window on their own as the year moves.') }}</li>
          <li>{{ t('At {0} the tour suspends entries for four weeks.', [tourTerms.suspensionAt]) }}</li>
        </ul>
      </template>
      <!-- THE SEASON NOTICE (round-18 #8) – the quiet reminder, one a season while her ranking
           binds her. Every figure comes off the terms the desk wrote it with, so the sheet cannot
           drift from ECONOMY.mandatory; the requirement list is the same one the briefing prints. -->
      <template v-else-if="tourTerms.notice === 'season'">
        <p class="offer-body">
          {{ t('Her ranking is inside the top {0}, so the season ahead is a required one. These are the events the tour asks her for.', [tourTerms.maxRank]) }}
        </p>
        <ul class="offer-terms">
          <li v-for="requirement in tourTerms.requirements ?? []" :key="requirement">{{ requirementLine(requirement) }}</li>
          <li>
            {{ t('Not entering one costs {0} penalty points and a zero in one of her {1} counting results.', [tourTerms.points, tourTerms.countingSlots]) }}
          </li>
          <li>
            {{ t('{0} points inside {1} weeks suspends entries for {2} weeks. Nothing is owed for a week she could not play.', [tourTerms.suspensionAt, tourTerms.windowWeeks, tourTerms.suspensionWeeks]) }}
          </li>
        </ul>
      </template>
      <template v-else>
        <p class="offer-body">
          {{ t('Entries are suspended through {0} – {1} penalty points inside 52 weeks.', [weekLabel(tourTerms.untilWeek ?? 0, startYear), tourTerms.runningPoints]) }}
        </p>
        <ul class="offer-terms">
          <li>{{ t('She may train and travel; she may not enter a tournament until that week has passed.') }}</li>
          <!-- ⭐ ROUND-23 #2 – THE CLOSING LINE, REWRITTEN. It read "Nothing is owed and nothing is
               taken back." and the owner said it made him feel she had been struck off something.
               The owner's words and the argument are on the script side, at `isTour`. -->
          <li>
            {{ t('Her ranking, her points and her place on every entry list are exactly where she left them – the weeks are the whole price, and there is no fine on top.') }}
          </li>
        </ul>
      </template>
      <p class="offer-sign-off">{{ t('– Tour office') }}</p>
    </PaperNote>
    <div class="offer-foot">
      <p class="offer-window settled">{{ t('Filed {0}.', [weekLabel(offer.week, startYear)]) }}</p>
    </div>
  </article>

  <!-- ⭐⭐ THE ACADEMY (round 24 #1) – the destination the round-23 toast never had. Arrival, a share
       that moved, and the end of the run: three notices on one sheet, no mark, no buttons. Every
       number on it comes off `terms`, which is what the review had in its hand the week it wrote –
       see AcademyLetterTerms for why a persisted letter may not carry an assembled sentence. -->
  <article v-else-if="isAcademy" class="offer-letter">
    <PaperNote class="offer-paper" size="letter" :tilt="0">
      <template v-if="academyTerms.notice === 'arrived'">
        <p class="offer-body">
          {{ t('We have been watching her play, and we would like to take her on. From here we pay {0}% of what it costs to get her to tournaments – the fares and the nights away, on every trip she makes.', [academyTerms.sharePct]) }}
        </p>
        <ul class="offer-terms">
          <li>{{ t('{0}% comes off each travel bill as it is charged, so there is nothing to claim back.', [academyTerms.sharePct]) }}</li>
          <li v-if="academyTerms.grantCents">
            {{ t('A kit grant of {0} comes with this – rackets, strings and shoes for the season.', [formatCents(academyTerms.grantCents)]) }}
          </li>
          <li>{{ t('We look at it again at the end of each season, and the share moves with her year.') }}</li>
        </ul>
      </template>

      <template v-else-if="academyTerms.notice === 'reviewed'">
        <p class="offer-body">
          {{ academyReviewLine }}
        </p>
        <ul class="offer-terms">
          <li>{{ t('We have backed her since {0}, and this carries that on.', [weekLabel(academyTerms.sinceWeek, startYear)]) }}</li>
          <li v-if="academyTerms.grantCents">
            {{ t("This year's kit grant is {0}.", [formatCents(academyTerms.grantCents)]) }}
          </li>
          <li>{{ t('The next look is at the end of the coming season.') }}</li>
        </ul>
      </template>

      <template v-else>
        <p class="offer-body">{{ academyEndBody }}</p>
        <ul class="offer-terms">
          <li>{{ t('We backed her from {0} to {1}.', [weekLabel(academyTerms.sinceWeek, startYear), weekLabel(offer.week, startYear)]) }}</li>
          <li>{{ t("The kit she has is hers, and from here her travel is the family's again.") }}</li>
          <li>{{ t('If her tennis brings her back to us, our list is open every off-season.') }}</li>
        </ul>
      </template>
      <p class="offer-sign-off">{{ t('– The academy') }}</p>
    </PaperNote>
    <div class="offer-foot">
      <p class="offer-window settled">{{ t('Filed {0}.', [weekLabel(offer.week, startYear)]) }}</p>
    </div>
  </article>

  <!-- ⭐⭐⭐ THE STAFF'S YEAR-END POST (round 44 #7) – the four salaried seats on the season just
       finished. A NOTICE: no mark, no buttons, a foot that only says when it was filed. Every figure
       comes off `terms`, frozen the week it was written – see StaffLetterTerms for what each seat may
       state and, the longer half, for what the world does not retain and so no seat may claim.
       ⚠ ALL COPY HERE IS DRAFT, awaiting the owner's pass (invariant 4). -->
  <article v-else-if="isStaff" class="offer-letter">
    <PaperNote class="offer-paper" size="letter" :tilt="0">
      <!-- ⭐⭐⭐ ROUND 45 #3 – A RAISE REQUEST. Not a report: one open letter with the sponsor letters'
           two doors (see the foot). ⚠ ALL COPY HERE IS DRAFT (invariant 4). -->
      <template v-if="staffAsk">
        <p class="offer-body">{{ staffAskLead }}</p>
      </template>

      <!-- THE COACH. The year's record first, because it is the thing he was hired to move, then the
           runs, then the table she ends on – and the pair LAST, because it is the only line that is
           about the two of them rather than about her. -->
      <template v-else-if="staffTerms.seat === 'coach'">
        <p class="offer-body">
          {{ t('That is the season done. I have been with her {0} of its weeks, and this is what I have to say about them before we start the next one.', [staffTerms.weeksServed]) }}
        </p>
        <ul class="offer-terms">
          <li v-if="staffTerms.wins !== undefined">
            {{ t('{0} matches, {1} of them won and {2} lost.', [staffMatches, staffTerms.wins, staffTerms.losses]) }}
          </li>
          <li v-if="staffTerms.bestFinish !== undefined">
            {{ staffRunLine }}
          </li>
          <li v-else-if="staffTerms.wins !== undefined">
            {{ t('No run this year finished deep enough to score, which is a sentence about the draws as much as about her.') }}
          </li>
          <li v-if="staffRankLine">{{ t('She ends the year at {0}.', [staffRankLine]) }}</li>
          <li v-if="staffChemLine">{{ staffChemLine }}</li>
        </ul>
      </template>

      <!-- THE MASSEUR. His letter is about layoffs and nothing else, because weeks bought back off a
           layoff is the only work of his this world keeps a record of. The no-layoff arm is not an
           apology: a year his hands were on her and nothing tore is the year he would pick. -->
      <template v-else-if="staffTerms.seat === 'masseur'">
        <p class="offer-body">
          {{ t('A note on the year from the table. I have had her {0} weeks of this season.', [staffTerms.weeksServed]) }}
        </p>
        <ul class="offer-terms">
          <li v-if="staffTerms.layoffs">
            {{ staffLayoffLine }}
          </li>
          <li v-else>
            {{ t('She did not lose a week to anything I had to work back this year. That is the year I would pick, and it is not the same thing as a year with nothing in it.') }}
          </li>
          <li>{{ t('Rest is the half of this nobody sends a bill for. She still needs it in the weeks she feels fine.') }}</li>
        </ul>
      </template>

      <!-- THE PSYCHOLOGIST. The year's subject, and then – for the one focus the world actually keeps
           a counter for – where she STANDS. ⚠ Never what the year added: `composureBonus` decays on
           every week the nerve focus is not worked, so a gain is a figure it cannot support. -->
      <template v-else-if="staffTerms.seat === 'psychologist'">
        <p class="offer-body">
          {{ t('The year is over, so here is what I think we did with it. We have had {0} weeks of this season together.', [staffTerms.weeksServed]) }}
        </p>
        <ul class="offer-terms">
          <li v-if="staffCarriedLine">{{ staffCarriedLine }}</li>
          <li v-if="staffFocusLine">{{ staffFocusLine }}</li>
          <li v-else>
            {{ t('We have worked the season through without settling on one thing to carry, which happens and is worth naming rather than tidying away.') }}
          </li>
          <li v-if="staffTerms.composureBonus">
            {{ t('She now stands a little above where her own nature would have left her under pressure. It is slow to build and it goes back down when we stop, which is the honest shape of it.') }}
          </li>
          <li>{{ t('Whatever we take on next year, it wants to be one thing. It is a year, not a list.') }}</li>
        </ul>
      </template>

      <!-- THE HITTING PARTNER. ⚠⚠ THE SHORTEST OF THE FOUR AND DELIBERATELY SO. This seat retains
           NOTHING beyond its own employment – no count of the matchless weeks it covered, no record
           of what was drilled, and a contribution that is not separable from `world.form` even in
           principle (which may not be surfaced anyway – the owner's ruling O2). So the letter says
           what the job IS and reports no outcome, rather than borrowing a figure from a neighbour. -->
      <template v-else>
        <p class="offer-body">
          {{ t("End of the year, so I will say my piece – it is shorter than the others'. I have hit with her {0} weeks of this season.", [staffTerms.weeksServed]) }}
        </p>
        <ul class="offer-terms">
          <!-- ⚠ «SOMEBODY ACROSS THE NET» IS UNSAYABLE HERE, and that is his own ruling rather than
               taste: the 17.09 copy review singled that image out as used often enough that it
               «begins to feel generated», and struck it from this very seat's feed rows. The job is
               described in his terminology instead – MATCH-STYLE PRACTICE, the words world/sparring.ts
               already puts in the ledger. -->
          <li>
            {{ t('The job is the weeks with no tournament in them: match-style practice, so that the quiet stretches do not arrive in her hands the next time she plays for something.') }}
          </li>
          <li>{{ t('Nobody keeps a score of that, and I am not going to invent one for a letter. She knows. I know.') }}</li>
        </ul>
      </template>
      <p class="offer-sign-off">{{ staffSignOff }}</p>
    </PaperNote>
    <div class="offer-foot">
      <!-- A REQUEST keeps the buyer's letter's foot (the window, the two doors, the settled line); a
           report only says when it was filed. -->
      <template v-if="staffAsk">
        <p v-if="live" class="offer-window">
          {{ weeksLeft === 1 ? t('1 week to decide. The terms will not change.') : t('{0} weeks to decide. The terms will not change.', [weeksLeft]) }}
        </p>
        <p v-else class="offer-window settled">{{ staffAskSettled }}</p>
        <div v-if="live" class="offer-actions">
          <button class="offer-refuse" @click="emit('refuse', offer.id)">{{ t('Decline') }}</button>
          <button class="offer-sign primary" @click="emit('sign', offer.id)">{{ t('Accept') }}</button>
        </div>
      </template>
      <p v-else class="offer-window settled">{{ t('Filed {0}.', [weekLabel(offer.week, startYear)]) }}</p>
    </div>
  </article>

  <!-- ⭐⭐⭐ THE NATIONAL SQUAD'S INVITATION (round 27 #6) – the letter that replaced a toast about a
       week the player had already missed. A NOTICE: no mark, no buttons, and a foot that only says
       when it was filed. Every number comes off `terms`, frozen the week it was written – see
       CallUpLetterTerms for why a persisted letter carries figures and never an assembled sentence,
       and for why the team sheet the engine already holds is deliberately not among them. -->
  <article v-else-if="isCallUp" class="offer-letter">
    <PaperNote class="offer-paper" size="letter" :tilt="0">
      <p class="offer-body">
        {{ callUpBody }}
      </p>
      <ul class="offer-terms">
        <!-- THE WEEK IS STATED AS A RANGE, exactly as the tournament desk's own entry letter states
             a week she is expected on court. A letter about a week that has not happened yet is only
             useful if it says WHEN, and «W15 '33» is the game's shorthand rather than a date. -->
        <li>
          {{ t('{0} players are named and the week holds {1} ties, so the captain picks the side for each of them – she may be named and never take the court.', [callUpTerms.squadSize, callUpTerms.tiesInTheWeek]) }}
        </li>
        <li>
          {{ t("{0} nations play at this level, and where the country finishes is the country's result rather than hers.", [callUpTerms.nationsAtHerLevel]) }}
        </li>
        <li>
          {{ t('There are no ranking points and no prize money here – the competition awards neither to anybody in it. Playing when we call is what representing asks of her.') }}
        </li>
      </ul>
      <p class="offer-sign-off">{{ t('– Her national federation') }}</p>
    </PaperNote>
    <div class="offer-foot">
      <p class="offer-window settled">{{ t('Filed {0}.', [weekLabel(offer.week, startYear)]) }}</p>
    </div>
  </article>

  <!-- ⭐⭐ THE BUILD THAT FINISHED (round 43 #11) – the letter that ends a wait the family has been
       carrying for up to four years. A NOTICE: no mark, no buttons, and a foot that only says when
       it was filed, exactly as the squad's invitation above.
       ⚠ NOTHING HERE IS ASSEMBLED PROSE ON THE PAPER ITSELF: the label, the order week and this
       letter's own week are what the wire carries (`BuildLetterTerms`), and every sentence is rebuilt
       from them each time the sheet is read - so a catalogue retune cannot leave an old letter
       stating a rung that no longer exists.
       ⚠ NO MONEY ON IT. The family paid on the order (the shop's §3f), so a figure here would read
       as a bill for something already bought. What it names instead is the WAIT, which is the only
       thing that has been running since.
       ⭐⭐ THE THREE SENTENCES ARE HIS, WORD FOR WORD, FROM THE 17.09 COPY REVIEW, and the voice of
       this surface is PLAIN PROFESSIONAL CORRESPONDENCE rather than the house's lyrical register -
       his own diagnosis of why several of this round's lines read as written rather than said. His
       faults on what stood here: «it is the family's» is unnatural; «paid for on the order» should
       be «when the order was placed»; «so is what it costs to keep» is needlessly indirect.
       ⚠ THE BULLETS WENT WITH THEM. Two clauses of one thought were split across two list items, and
       a desk writing to a family writes a sentence. Every fact they carried is still here and is
       still one the engine enforces: `buyAsset` takes the money on the order, and
       `weeklyAssetUpkeepCents` charges DELIVERED rungs only, so the arrival week really is the first
       week it costs anything to keep. -->
  <article v-else-if="isBuild" class="offer-letter">
    <PaperNote class="offer-paper" size="letter" :tilt="0">
      <p class="offer-body">
        {{ t('{0} is ready.', [buildTerms.label]) }}
      </p>
      <p class="offer-body">
        {{ t('The order was placed in {0}. After {1}, it now belongs to the family.', [weekLabel(buildTerms.orderedWeek, startYear), buildWaitWord]) }}
      </p>
      <p class="offer-body">
        {{ t('Nothing is due on delivery; the full price was paid when the order was placed. Upkeep starts this week and will appear in the family accounts.') }}
      </p>
      <!-- ⚠ THE SIGNATURE STAYS, AND HE MADE THAT CONDITIONAL ON THE SURFACE: «only if the interface
           requires one; otherwise omit it, because the sender is already visible». On THIS surface it
           is not. `InboxSheet` shows `senderOf` in the LIST; the moment a letter is opened the list is
           replaced by the paper alone, so the signature is the only thing that says who wrote. All
           seven letter arms in this file sign, and the build would be the only one that did not. -->
      <p class="offer-sign-off">{{ t('– Order desk') }}</p>
    </PaperNote>
    <div class="offer-foot">
      <p class="offer-window settled">{{ t('Filed {0}.', [weekLabel(offer.week, startYear)]) }}</p>
    </div>
  </article>

  <!-- ⭐⭐⭐ THE BUYER'S LETTER (the secondary market, S5) – a PROPOSAL for what the family has listed, or the market's NOTICE that the ad has
       gone quiet. No letterhead (a buyer has no brand, the desks' rule). The proposal quotes the price PRINTED on the paper and the week it
       stands to, and keeps the foot every proposal keeps: the weeks left and Sign / Refuse, gated on `live`. The notice has no window and no
       controls – its foot only says when it was filed, the build's shape. The signature stays, for the build letter's reason: on this surface
       the paper alone is on screen, so the signature is the only thing that says who wrote. -->
  <article v-else-if="isSale" class="offer-letter">
    <PaperNote class="offer-paper" size="letter" :tilt="0">
      <template v-if="saleIsNotice">
        <p class="offer-body">{{ saleQuiet }}</p>
      </template>
      <template v-else>
        <p class="offer-body">{{ saleOffer }}</p>
        <p class="offer-body">{{ saleStands }}</p>
      </template>
      <p class="offer-sign-off">– {{ saleSender }}</p>
    </PaperNote>
    <div class="offer-foot">
      <p v-if="saleIsNotice" class="offer-window settled">{{ t('Filed {0}.', [weekLabel(offer.week, startYear)]) }}</p>
      <template v-else>
        <p v-if="live" class="offer-window">
          {{ weeksLeft === 1 ? t('1 week to decide. The terms will not change.') : t('{0} weeks to decide. The terms will not change.', [weeksLeft]) }}
        </p>
        <p v-else class="offer-window settled">{{ saleSettled }}</p>
        <div v-if="live" class="offer-actions">
          <button class="offer-refuse" @click="emit('refuse', offer.id)">{{ t('Refuse') }}</button>
          <button class="offer-sign primary" @click="emit('sign', offer.id)">{{ t('Sign') }}</button>
        </div>
      </template>
    </div>
  </article>

  <!-- ⭐⭐ THE ADVERTISING LETTER (round 24 item 2, steps 1-2) – the non-endemic house. A PROPOSAL, so
       it keeps the kit letters' foot (the window, Sign/Refuse, the settled line) and none of their
       paper: no letterhead (no rung, no mark – see the script), no kit. The terms are the whole
       deal, the shoot weeks are its whole price, and the last line bounds what is owed. -->
  <article v-else-if="isAd" class="offer-letter">
    <PaperNote class="offer-paper" size="letter" :tilt="0">
      <!-- ⚠⚠ «THE FEE BELOW IS HERS», AND IT USED TO SAY «for the family» – round 29 part three P3.
           The owner's ruling of 29.08 is that the contract is addressed to the daughter at its full
           value and the parent takes a manager's fee off it AFTER signing. His words are in the
           script block of tests/round29p3-manager-commission.test.ts, because Cyrillic inside a
           <template> is forbidden (tests/template-copy-rules.test.ts). ⚠ The house is the one
           speaking here, and a house buying HER face writes to her: the old clause named the payee
           the old split produced, which is the sentence the ruling exists to end. ⚠ NO FIGURE MOVED
           and none is split on this paper – the fee below is the whole cheque. -->
      <p class="offer-body">
        {{ t('{0}, and we have been following her results. We would like her face in our campaign – her photograph beside our name, and the fee below is hers.', [adTrade]) }}
      </p>
      <!-- ROUND 54 STEP 6 (DRAFT): a house that worked with HER – the engine's `knowsHer` stamp, never a rule re-spelled here.
           One sentence to the mother-as-parent, the daughter in the third person; the terms below are the house's ordinary ones. -->
      <p v-if="offer.knowsHer" class="offer-body">
        {{ t('We have worked together before – we would be glad to do it again, with your daughter this time.') }}
      </p>
      <!-- ROUND 54 STEP 7 (DRAFT): a house she refused that writes again after a new result of hers – the engine's `returnAfter`
           marker on the frozen terms, never a rule re-spelled here. One sentence; it points at HER result and adds nothing to the terms. -->
      <p v-if="adTerms.returnAfter?.result === 'title'" class="offer-body">
        {{ t('We wrote to you before, and you said no. Since then she has won a title – we would like to ask again.') }}
      </p>
      <p v-else-if="adTerms.returnAfter?.result === 'rank'" class="offer-body">
        {{ t('We wrote to you before, and you said no. She has climbed since – we would like to ask again.') }}
      </p>
      <ul class="offer-terms">
        <li>
          {{ adFeeLine }}
        </li>
        <li>
          {{ adExclusivityLine }}
        </li>

        <li v-if="adTerms.shootCount > 0">
          <!-- ⭐ P9 – the shoots prefer the WINTER now (the six empty weeks are the shoot season);
               the in-season sentence survives for the overflow, which still clashes and still
               costs exactly as round-29 #3 priced it. Per year since the multi-year terms.
               ⚠ ROUND 39 #3 gated this bullet on the count, byte-identical on every letter that
               asks a week: only the lifetime letter asks none, and «Zero weeks of her year are
               shoot weeks» is not a clause a house would write. -->
          {{ adShootLine }}
        </li>
        <li v-if="adTerms.shootCount > 0">
          {{ t('Beyond those weeks nothing is owed: no tournaments, no results, nothing to pay back – whatever the season brings.') }}
        </li>
        <li v-else>
          <!-- ⭐ ROUND 39 #3 – the lifetime letter's own closing bound: it asks no weeks at all,
               and the sentence has to say so where the shoot clause would have stood. DRAFT. -->
          {{ t('Nothing is owed, ever: no shoots, no tournaments, no results – the name she made is the whole of it.') }}
        </li>
      </ul>
      <p class="offer-sign-off">– {{ adTerms.brand }}</p>
    </PaperNote>
    <div class="offer-foot">
      <p v-if="live" class="offer-window">
        {{ weeksLeft === 1 ? t('1 week to decide. The terms will not change.') : t('{0} weeks to decide. The terms will not change.', [weeksLeft]) }}
      </p>
      <p v-else class="offer-window settled">{{ adSettled }}</p>
      <div v-if="live" class="offer-actions">
        <button class="offer-refuse" @click="emit('refuse', offer.id)">{{ t('Refuse') }}</button>
        <button class="offer-sign primary" @click="emit('sign', offer.id)">{{ t('Sign') }}</button>
      </div>
    </div>
  </article>

  <!-- THE BRAND'S GOODBYE (owner, 04.08). A notice, not a proposal: no Sign, no Refuse, no window –
       the whole point is that it ARRIVES, because the status line on last year's letter was already
       right and already unread. Same letterhead, so the player recognises who is writing. -->
  <article v-else-if="terms.ended" class="offer-letter">
    <PaperNote class="offer-paper" size="letter" :tilt="0">
      <img class="offer-mark" :src="markUrl" :alt="terms.brand" />
      <p class="offer-body">{{ endBody }}</p>
      <p class="offer-body">
        {{ t("Her kit is hers – there is nothing to send back and nothing to pay. From next season her {0} are the family's again.", [coveredList]) }}
      </p>
      <p class="offer-sign-off">– {{ terms.brand }}</p>
    </PaperNote>
    <div class="offer-foot">
      <p class="offer-window settled">{{ t('Filed {0}.', [weekLabel(offer.week, startYear)]) }}</p>
    </div>
  </article>

  <article v-else class="offer-letter">
    <!-- tilt is 0 and STAYS 0 – see the block comment at the top of this file. -->
    <PaperNote class="offer-paper" size="letter" :tilt="0">
      <img class="offer-mark" :src="markUrl" :alt="terms.brand" />
      <!-- ⭐⭐⭐ ROUND 39 #17, WAVE G2 – AND THE HOUSE THAT ALREADY SHOOTS HER CAMPAIGN IS RENEWING,
           NOT PITCHING. His ruling of 08.09 is a RENEWAL NOTICE rather than a fresh pitch – his own
           words are quoted in engine/offers.ts (`apparelBondLetter`), because no Cyrillic passes this
           line (tests/offers.test.ts). So the paper opens in the voice of a relationship being
           carried on, and it says the ONE thing that makes it different from the incumbent's own
           renewal one arm down: the terms are the rung her ranking earns TODAY (his ruling 2), not
           the paper that ran out. A letter that claimed «the same deal, another year» would be lying
           about the only number a parent could check.
           ⚠ IT IS ITS OWN ARM AND NOT `renewal`, because those two sentences are not both true of
           one letter. ⚠ AND IT IS STILL SIGNED BY HAND – nothing below this line changes; the Sign
           and Refuse controls, the deadline and the exclusivity clause are the ordinary letter's.
           DRAFT copy. -->
      <p v-if="terms.apparelBond" class="offer-body">
        {{ t('Her face is already on our posters, and we would rather she wore our kit while it is there. Our kit paper with her has run out, so this is us renewing it – on the terms her ranking earns today.') }}
      </p>
      <!-- ⚠ ONE LINE IS THE WHOLE DIFFERENCE, AND IT HAS TO BE THERE. A renewal (10.08) carries the
           SAME terms as the contract that is ending – `raiseKitRenewal` copies them verbatim, because
           that is what renewing is – so without this arm the incumbent's letter would introduce
           itself to a family it has kitted out all season, in the voice of a stranger. Everything
           below is unchanged and stays true of a second year: the coverage, the freshness, the
           events she owes, the exclusivity and the term. -->
      <p v-else-if="terms.renewal" class="offer-body">
        {{ t('She has been in our kit all season and we have enjoyed every week of it. We would like to keep her in it – the same deal, another year.') }}
      </p>
      <p v-else class="offer-body">
        {{ t('We have been watching your daughter play all season, and we would like to put her in our kit.') }}
      </p>
      <!-- ROUND 54 STEP 6 (DRAFT): see the advertising paper above – the same stamp, the same one sentence. -->
      <p v-if="offer.knowsHer" class="offer-body">
        {{ t('We dressed you for a good part of your career – it would be a pleasure to dress your daughter.') }}
      </p>
      <!-- THE DEAL, IN THE WORDS THE BUTTON COMMITS TO. Generated from the terms themselves; the
           last line is the FAILURE MODE, and the script header above says why it has to be here. -->
      <ul class="offer-terms">
        <li>
          {{ kitCoverLine }}
        </li>
        <li>
          {{ kitFreshLine }}
        </li>
        <!-- ⭐ ONE PROMISE, TWO SEATS (17.08). The same share comes off the coach's fare at the rungs
             that pay prize money, so it is a clause on this line rather than a second line repeating
             the figure. The coach is named without a pronoun - the roster carries women. -->
        <li v-if="travelPct > 0">
          {{ t("And we will take {0}% of what a trip costs her – and the same off the coach's fare, at the tournaments that pay prize money.", [travelPct]) }}
        </li>
        <li>{{ t('In return she enters at least {0} tournaments a season – we are paying to be seen.', [terms.minEventsPerSeason]) }}</li>
        <!-- ⚠ EXCLUSIVITY IS A TERM AND BELONGS ON THE PAPER. It is the counterweight to the
             coverage – one brand at a time is what stops a career collecting all three rungs – and
             a player who cannot read it here would be committing to it blind. In the brand's own
             voice, plainly, the way a commercial term is really written. -->
        <li>{{ t("And while she is in our kit she is in nobody else's.") }}</li>
        <!-- ⭐⭐⭐ ROUND 39 #17, WAVE G3 – AND WHAT THAT CLAUSE COSTS HER, WITHOUT A NUMBER THIS
             HOUSE COULD NOT KNOW. Wave G printed the competitor's remaining fees on this paper and
             the owner overturned it on 08.09 (his sentence is quoted in the script above – no
             Cyrillic passes this line, tests/offers.test.ts): nobody re-signing writes out a rival's
             exact contract sums, and yet the consequence must be understood exactly. So the letter
             keeps the CLAUSE and loses the figures, and the money is stated on the sign confirm –
             the surface whose whole job is «the one thing the letter cannot say».
             It sits directly under the exclusivity clause because it is that clause's consequence,
             in the same commercial voice and with no scolding. ⚠ ONE ARM, NOT TWO: with no money on
             it there is nothing left for the fees-remaining and term-served cases to differ about,
             and a split that renders one sentence twice would be a lie about the paper. DRAFT
             copy. -->
        <li v-if="bondCost">
          {{ t('While you wear us, she appears in no other apparel campaign – hers with {0} would end on signature.', [bondBrand]) }}
        </li>
        <li>
          <!-- HOW LONG IT RUNS, in seasons AND in weeks. "Three seasons" left the parent counting
               off a calendar he cannot see, and the end week was persisted on the offer all along -
               see `runsToWeek` in the script for why the letter may not compute it itself. -->
          {{ kitRunLine }}
        </li>
      </ul>
      <p class="offer-sign-off">– {{ terms.brand }}</p>
    </PaperNote>

    <div class="offer-foot">
      <p v-if="live" class="offer-window">
        {{ weeksLeft === 1 ? t('1 week to decide. The terms will not change.') : t('{0} weeks to decide. The terms will not change.', [weeksLeft]) }}
      </p>
      <p v-else class="offer-window settled">{{ settled }}</p>
      <!-- THE CONTRACT AS AN INTERVAL, once it is a record rather than a decision. Both weeks are
           the engine's own (`fromWeek` / `untilWeek`), so the letter says exactly which weeks the
           brand is committed to and the parent stops having to count seasons. -->
      <p v-if="signedRun" class="offer-window settled">{{ signedRun }}</p>
      <div v-if="live" class="offer-actions">
        <button class="offer-refuse" @click="emit('refuse', offer.id)">{{ t('Refuse') }}</button>
        <button class="offer-sign primary" @click="emit('sign', offer.id)">{{ t('Sign') }}</button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.offer-letter {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* ⚠ THE PAPER'S OWN BOX IS REACHED THROUGH `:deep`, because PaperNote's root is a positioned WRAPPER
   (the tape hangs off it) and the sheet is the box inside. A rule that assumes the root IS the paper
   does not fail loudly - it paints outside the background. tests/paper-note.test.ts pins the split
   for every caller. Nothing here sets a padding: `size="letter"` owns it. */
.offer-paper :deep(.tb-paper) {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* The letterhead. Sized off the sheet rather than the file: the mark reads as printed stationery, so
   it sits at the top left of the page at a stationery's scale and never fills the column. */
.offer-mark {
  display: block;
  width: 150px;
  max-width: 60%;
  height: auto;
  margin-bottom: 2px;
}

.offer-body {
  margin: 0;
}

/* The terms. Same hand as the letter around them – a sponsor does not switch to a sans-serif to
   quote his own offer – but tightened, because this is the part the reader is deciding on. */
.offer-terms {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.offer-terms li {
  line-height: 1.25;
}

.offer-sign-off {
  margin: 6px 0 0;
  align-self: flex-end;
  font-size: 19px;
}

.offer-foot {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* The window, and it is deliberately quiet: the spec asks for the weeks left "quietly", under the
   letter rather than shouted on it. */
.offer-window {
  margin: 0;
  font-size: 12.5px;
  color: var(--muted);
  text-align: center;
}

.offer-window.settled {
  font-style: italic;
}

.offer-actions {
  display: flex;
  gap: 8px;
}

.offer-actions button {
  flex: 1;
}
</style>
