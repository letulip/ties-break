// ONE UPCOMING TOURNAMENT, PRESENTED – the parts the Season feed and the Calendar's marker card
// both draw, owned once.
//
// ⚠ WHAT THIS IS NOT. It is not a mega-card component and it is not a view-model framework. The two
// screens draw genuinely different cards: Season's is a row in a scrolling feed with the entry and
// withdrawal controls on it, the Calendar's is a takeover opened from a marker, and their markup,
// classes and copy stay their own. What was duplicated is not the CARD, it is the small facts the
// card is made of – the photograph, the court's verdict, the scholarship's share, and the way an
// odds ring is named – and those are what live here.
//
// ⚠ THE RING'S COLOUR LEFT FOR `composables/readingColor.ts` AND WAS NOT REPLACED BY A WRAPPER.
// `chanceColor` was here, and it was one of FOUR copies of the same red-to-green ramp – the other
// three sat inline in HomeScreen, KidScreen and TournamentFlow, which draw a CONDITION ring and have
// nothing to do with an event card. A ramp that five surfaces share cannot be owned by the module
// that owns two of them, so it moved out whole; the two screens here now call `readingColor` for
// themselves, exactly as the other three do.
//
// ⚠ THE RING'S ACCESSIBLE NAME IS THE ONE THAT ACTUALLY MATTERED. It was written out twice, as a
// template literal inside each screen's `:label`, which means the two surfaces could have described
// the same ring in two different sentences without anything failing – and the phrasing is the only
// thing a screen reader ever gets, because the ring itself is a graphic and the visible `42%` says
// nothing about what it is 42% OF.
import { computed, type ComputedRef } from 'vue'
import { useGameStore } from '../stores/game'
import { venueArtUrl } from '../art/venues'
import { surfaceStyleAffinity } from '../engine/match/style'
import { eventText, t } from '../i18n'
import { weekLabel } from '../i18n/dates'
import type { CopyRef } from '../shared/i18n'
import type { Surface } from '../engine/match/types'
import type { TierId } from '../engine/season/types'

/** Just enough of an event to paint it. Structural rather than `UpcomingEvent` for the same reason
 *  `NameableEvent` is (see `eventName.ts`): any shape carrying these three can ask. */
export interface PaintableEvent {
  id: string
  tier: TierId
  surface: Surface
}

/** ⭐ U-12 – just enough of an event to price it against the account. Structural for the same reason
 *  `PaintableEvent` is: the Calendar's marker and the Season feed's row hand over different shapes
 *  and only this one field is being asked about. */
export interface PricedEvent {
  entryFeeCents: number
}

/** Just enough of a preview to name the odds ring. */
export interface FirstMatchOdds {
  firstMatchChance: number | null
  opponentName: string
}

/** ...and just enough of one to name the PRE-DRAW ring (round 34 #5). Separate from the interface
 *  above rather than folded into it, because the whole point of the item is that these are two
 *  different quantities and the surface must not be able to hand one to the other's namer. */
export interface FieldOdds {
  fieldChance: number | null
}

/** ⭐⭐ ROUND 31 #4 – WHAT A CARD SAYS WHILE ITS DRAW DOES NOT EXIST, and it is said in ONE place for
 *  the same reason `firstMatchLabel` is: three surfaces draw this card (the season feed, the
 *  calendar marker and the next-tournament panel) and three literals is how one fact comes to be
 *  worded three ways. The owner asked for exactly this sentence and no more: «можно писать, что
 *  жеребьевки еще не было». */
export const DRAW_NOT_MADE_NOTE = 'The draw has not been made yet.'

/** The odds ring's ACCESSIBLE NAME. A ring is a graphic and its visible `42%` is a bare number, so
 *  this sentence is the whole of what a screen reader is told about it – hence "percent" spelled out
 *  and the opponent named, and hence one owner rather than a literal per screen.
 *
 *  ⚠ NULL IS A REAL ANSWER since round 31 #4 – no draw, no opponent, no percentage. No screen should
 *  be drawing a ring at all in that state, and this arm is here so that if one ever does it says the
 *  true thing rather than reading "0 percent, against ". */
export function firstMatchLabel(p: FirstMatchOdds): string {
  if (p.firstMatchChance === null) return t('The draw has not been made yet.')
  return t('Her chance to win the first match: {pct} percent, against {opponent}', { pct: Math.round(p.firstMatchChance * 100), opponent: p.opponentName })
}

/** ...and its hover title, which is the short form of the same fact and travelled with it. */
export function firstMatchTitle(p: FirstMatchOdds): string {
  if (p.firstMatchChance === null) return t('The draw has not been made yet.')
  return t('First round vs {opponent}', { opponent: p.opponentName })
}

/** ⭐⭐ ROUND 34 #5 – THE PRE-DRAW RING'S ACCESSIBLE NAME, and it is a DIFFERENT SENTENCE on purpose.
 *
 *  The owner's ask is «может общую цифру шанса на проход первого тура делать, но чтобы она всё-таки
 *  реальность отражала и не скакала от недели к неделе» – a general first-round figure he can plan
 *  on two weeks out, when withdrawal is still free. `EventPreview.fieldChance` is that figure (see
 *  its own note, and `fieldChance` in engine/season/preview.ts for why it holds still).
 *
 *  ⚠⚠ THE WHOLE REASON THIS FUNCTION EXISTS RATHER THAN A SECOND ARM OF `firstMatchLabel`: two
 *  different numbers may not be shown under one name. Before the draw the ring answers «a typical
 *  opponent at this level»; from week − 1 it answers «THIS girl», and it jumps when it changes over
 *  – because the draw is news. A card that called both of them «her chance to win the first match»
 *  would make that jump look like the instability round 31 #4 was reported for.
 *
 *  ⚠ IT ENDS ON THE OWNER'S OWN SENTENCE rather than a second wording of the same fact:
 *  `DRAW_NOT_MADE_NOTE` is already on the plaque beside the ring, which is what makes the state
 *  VISIBLE (this label and the title below are a screen reader's and a mouse's only route to it). */
export function fieldChanceLabel(p: FieldOdds): string {
  if (p.fieldChance === null) return t('The draw has not been made yet.')
  return t('Her chance to win a first match at this level: {pct} percent. The draw has not been made yet.', { pct: Math.round(p.fieldChance * 100) })
}

/** ...and its hover title, the short form, exactly as `firstMatchTitle` is of `firstMatchLabel`. */
export function fieldChanceTitle(p: FieldOdds): string {
  if (p.fieldChance === null) return t('The draw has not been made yet.')
  return t('A typical first round at this level')
}

/** ⭐⭐⭐ ROUND 34 #5b – WHAT THE PRE-DRAW FIGURE PROMISES, SAID OUT LOUD ON THE CARD.
 *
 *  The measurement is what earned this line. The field figure holds still before the draw (0.48
 *  points of movement on average against the opponent figure's 18.43 – round 34 #5), and then at the
 *  draw the ring changes question and the NUMBER JUMPS: **9.1 points on average, 36 at worst**. The
 *  owner read that and ruled: «хорошо, можно на карточке ДО жеребьевки писать, что-то на эту тему.»
 *
 *  ⚠ NEW COPY, AND HE ASKED FOR IT – which is the one thing invariant 4 requires be named. It is
 *  ONE line and it says exactly the two things the ruling asks for and nothing else: the figure is a
 *  typical one for the LEVEL (which is why it holds still), and it SHARPENS at the draw (which is
 *  why the step is news rather than instability).
 *
 *  ⚠⚠ IT IS VISIBLE, NOT AN ACCESSIBLE NAME. `fieldChanceLabel` and `fieldChanceTitle` above are a
 *  screen reader's and a mouse's only route to the ring, and round 34 #5 shipped the state into
 *  those plus the plaque's own «The draw has not been made yet.» The JUMP he is being warned about
 *  is visible, so the warning has to be too – a caption a sighted planner never sees would be the
 *  same silence the item was reported for.
 *
 *  ⚠ IT DOES NOT RESTATE THE STATE. The plaque already ends on `DRAW_NOT_MADE_NOTE`, which is the
 *  owner's own sentence and says WHERE the card is; this says what will happen to the number. Two
 *  facts, one each, neither spelled twice. */
export const FIELD_FIGURE_NOTE = 'A typical figure for this level – it sharpens when the draw is made.'

/** Just enough of a preview to say WHICH ring a card is drawing. Structural, like the two interfaces
 *  above and for the same reason. */
export interface RingState {
  drawMade: boolean
  firstMatchChance: number | null
  fieldChance: number | null
}

/** ⭐⭐⭐ ROUND 34 #5b – IS THIS CARD DRAWING THE **FIELD** RING? The condition the pre-draw line
 *  under the plaque rides on, and it is the ring chain's `v-else-if` branch stated in full: the
 *  opponent ring is not the one being drawn, AND there is a field figure to draw.
 *
 *  ⚠⚠ THE NEGATION IS THE WHOLE POINT AND IT IS EASY TO LOSE. The obvious spelling for the caption
 *  is the branch's own text, `ev.preview.fieldChance !== null` – and that is TRUE on a DRAWN card
 *  too, because the field figure does not stop existing when the draw is made; it simply stops being
 *  the number on the ring. A caption written that way survives one state longer than the ring it
 *  captions, and would tell a player whose draw is out that his figure is about to sharpen. That
 *  exact mutation is one of the three `tests/component/round31-draw-reveal.test.ts` is verified
 *  against, and it reddens.
 *
 *  ⚠ THE TWO RINGS KEEP THEIR OWN INLINE CONDITIONS rather than calling these, deliberately: a
 *  `v-if` written as a null comparison is what NARROWS `preview.firstMatchChance` / `preview.
 *  fieldChance` to `number` for the three bindings inside each ring, and routing it through a
 *  predicate would trade that compiler-checked narrowing for a `!` on every one of them – tried,
 *  and `vue-tsc` answered with four errors. The chain is the authority on which ring is drawn; this
 *  pair is that chain read back, in one place, for the surface outside it that needs the answer.
 *
 *  ⚙ ROUND 36 PHASE 5 MOVED THE PAIR HERE FROM `SeasonScreen.vue`, unchanged, because the line it
 *  gates moved with it: the caption is on `NextTournamentPanel` now and the season card no longer
 *  asks the question. Two surfaces drawing the same ring chain is exactly what this module owns. */
export function opponentRingShown(p: RingState): boolean {
  return p.drawMade && p.firstMatchChance !== null
}
export function fieldRingShown(p: RingState): boolean {
  return !opponentRingShown(p) && p.fieldChance !== null
}

/** The store-backed half: the four facts that need the live snapshot to answer. */
/** ⚠ L2-4 (RU-04 §2): THE SURFACE WORDS AND THE HINT, CONSUMING `surface` AND `affinity` INSTEAD OF SLICING AN ENGLISH «– ».
 *  The engine's `surfaceStyleHint` returns finished English (`Clay – suits her game`) and three screens cut it at the dash to get the
 *  fragment back; that only works in the language the dash was written in. `surfaceStyleAffinity` is the engine's own pure verdict, so the
 *  UI composes the same two sentences from it and from the three words, byte-identical in English. Season, the next-tournament preview and
 *  the tournament flow ask for the court sentence here and never slice. */
export function surfaceWord(surface: Surface): string {
  switch (surface) {
    case 'hard':
      return t('Hard')
    case 'clay':
      return t('Clay')
    default:
      return t('Grass')
  }
}

/** The surface as a lowercase word inside a sentence («(W3, clay)») or a raw cell the stylesheet capitalises. */
export function surfaceName(surface: Surface): string {
  return surfaceWord(surface).toLowerCase()
}

type PlayStyleOf = Parameters<typeof surfaceStyleAffinity>[0]

/** `Clay – suits her game` / `Clay – not her surface`; null on a neutral surface (the neutral affinity stays silent). */
export function surfaceHint(style: PlayStyleOf, surface: Surface): string | null {
  const affinity = surfaceStyleAffinity(style, surface)
  if (affinity === 'neutral') return null
  return affinity === 'suits' ? t('{0} – suits her game', [surfaceWord(surface)]) : t('{0} – not her surface', [surfaceWord(surface)])
}

/** The coach's court sentence, rendered from the affinity: «The court suits her game.» / «The court
 *  is not her surface.»; null on neutral. ⚠ 10.10 (owner №7, «лучше грамотно написать»): the mismatch
 *  arm used to read «The court not her surface.» – the sentence was glued from the CHIP's dash-form
 *  tail («{0} – not her surface»), which has no verb by chip grammar, and the glue never added one. */
export function courtSentence(style: PlayStyleOf, surface: Surface): string | null {
  const affinity = surfaceStyleAffinity(style, surface)
  if (affinity === 'neutral') return null
  return affinity === 'suits' ? t('The court suits her game.') : t('The court is not her surface.')
}

/** `#12` / `Unranked` – `rankLabel`'s two shapes (shared/format.ts, engine-importable, so it cannot call `t()`) read through the catalog, as the
 *  Home chip does since L2-3. `null` is «no rank»; `rankLabel(n, true)` and `#{rank}` are the same characters. */
export function rankText(rank: number | null): string {
  return rank === null ? t('Unranked') : t('#{rank}', { rank })
}

/** ⭐ r51 №7 (13.10) – THE HIRED COACH'S SENTENCE ON A TOURNAMENT CARD, IN THE PLAYER'S WORDS: the entry confirm, Season's card, the next-tournament panel and the Calendar's marker card all print it, and until now
 *  all four printed the engine's English string as it came («Your coach would save her for…» under the Russian build). The engine ships the sentence twice, `coachCaution` (its English) and `coachCautionC` (the ref that
 *  English was rendered from); this renders the ref, and falls back to the string where there is none. Under English the two are the same bytes (the formatter's identity path), so wiring a screen through here moves
 *  nothing a player can see today. '' where he said nothing – the callers' `v-if` asks the string, which is present exactly when the ref is. A tournament's NAME inside it is passed through raw, like everywhere
 *  else in the app; only the sentence around it is translated. */
export function coachCautionText(e: { coachCaution?: string; coachCautionC?: CopyRef }): string {
  return e.coachCaution ? eventText({ text: e.coachCaution, c: e.coachCautionC }) : ''
}

/** ⭐ PROTECTED ENTRIES (docs/specs/protected-entries-2026-12.md §3.3) – THE ONE SENTENCE BOTH SCREENS PRINT ABOUT THE FREEZE. The label is the ENGINE's (`UpcomingEvent.protectedEntry`, decided in
 *  `engine/world/protectedEntry.ts`) and this only turns it into words: no track, count or week is compared here, which is what keeps a card from disagreeing with the turnstile (the parity class).
 *  `null` where the engine put no label, or the career has no freeze record. The number in lines 1–2 is the snapshot's own `left`; the date in line 5 goes through `weekLabel`, like every date on these cards. */
export function protectedEntryLine(
  event: { protectedEntry?: 'uses' | 'spare' | 'used' | 'spent' | 'expired' },
  protectedEntries: { left: number; validUntilWeek: number } | null | undefined,
  startYear: number,
): string | null {
  if (!event.protectedEntry || !protectedEntries) return null
  const left = protectedEntries.left
  switch (event.protectedEntry) {
    case 'uses':
      return t('Protected entries left: {0}. This tournament uses one.', [left])
    case 'spare':
      return t('Protected entries left: {0}. This tournament uses none.', [left])
    case 'used':
      return t('Entered on her protected ranking.')
    case 'spent':
      return t('Her protected entries are used up.')
    case 'expired':
      return t('Her protected ranking ran until {0}.', [weekLabel(protectedEntries.validUntilWeek, startYear)])
  }
}

export function useEventCard(): {
  venueUrl: (e: PaintableEvent) => string
  surfaceVerdict: (surface: Surface) => string | null
  courtRead: (surface: Surface) => string | null
  fundsShort: (e: PricedEvent) => boolean
  academyCoverPct: ComputedRef<number>
} {
  const game = useGameStore()
  return {
    /** The painted court for an event. Same picker Home uses, so one tournament wears one
     *  photograph wherever it appears – and the seed is read here rather than at each call site,
     *  which is what "one tournament, one photograph" actually rests on. */
    venueUrl: (e: PaintableEvent) =>
      venueArtUrl(e.tier, e.surface, e.id, game.snapshot?.seed ?? ''),
    /** The engine's own verdict on this court for her build, whole sentence, surface named.
     *  Consumed, not re-worded: SURFACE_STYLE_DELTAS is what actually moves her attributes, and a
     *  card that words the verdict itself is a card that can contradict the table. */
    surfaceVerdict: (surface: Surface) => (game.snapshot ? surfaceHint(game.snapshot.profile.playStyle, surface) : null),
    courtRead: (surface: Surface) => (game.snapshot ? courtSentence(game.snapshot.profile.playStyle, surface) : null),
    /** ⭐ U-12 – CAN THE FAMILY PAY THE ENTRY FEE? It disables the Enter control on both cards and
     *  raises the same «Not enough funds» hint beside it, and it was the same two lines in both
     *  screens (`SeasonScreen.vue:856-858` == `CalendarScreen.vue:265-267`, byte-identical, listed
     *  as still-open by two reviews running).
     *
     *  ⚠ IT IS A GUESS AT THE ENGINE'S ANSWER AND ALWAYS WAS – the entry is re-validated worker-side
     *  and refused there (`engine/world/entries.ts`), which is what actually protects the career.
     *  What this decides is whether the card offers a control that would be refused. That is exactly
     *  the kind of rule that must not exist twice: two copies can disagree about which cards are
     *  offered while both stay green. */
    fundsShort: (e: PricedEvent) => (game.snapshot?.fundsCents ?? 0) < e.entryFeeCents,
    academyCoverPct: useAcademyCoverPct(),
  }
}

/** The share of every trip the academy pays, as a percentage. One number for the whole calendar –
 *  the scholarship is a rate, not a per-event deal – and the travel figures beside it are already
 *  NET of it, so a smaller number with no explanation is worse than no discount (v21).
 *
 *  Exported on its own because the Money screen wants only this one: it reports the scholarship as a
 *  season total, not as a card. */
export function useAcademyCoverPct(): ComputedRef<number> {
  const game = useGameStore()
  return computed(() => Math.round((game.snapshot?.academy?.coverShare ?? 0) * 100))
}
