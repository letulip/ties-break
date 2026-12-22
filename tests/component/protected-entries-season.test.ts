// PROTECTED ENTRIES, STEP B – SEASON: THE SENTENCE ABOUT THE FREEZE ON THE CARD AND IN THE CONFIRM, MOUNTED (docs/specs/protected-entries-2026-12.md §3.3, §6/§7).
//
// The ENGINE decides the label (`UpcomingEvent.protectedEntry`, engine/world/protectedEntry.ts); the screen only turns it into one of five sentences through `protectedEntryLine` (composables/eventCard.ts). So the fixture is a real career
// (`careerSnapshot`) with the label POSED onto copies of one real card – the screen must print whatever label it is handed, and must hold no predicate of its own about tracks, counts or weeks.
//
// WHAT EACH ARM ASKS
//   · FIVE CARDS, ONE SNAPSHOT: each label's card prints exactly its own sentence (and not another's); the card with no label prints none; with `protectedEntries: null` nothing prints anywhere.
//   · THE CONFIRM, BOTH SHAPES: for `uses` and `spare` the same sentence is appended to the plain confirm and to the fatigued one; for the other three labels the confirm says nothing about the freeze.
//   · RUSSIAN: the confirm's longest variant (fatigued + the coach's sentence + line 2) is read from ru.json by key – no Cyrillic typed here.
//   · THE POPUP RULE: that longest variant, on a 375x667 phone (`setViewport(PHONE)` BEFORE the mount), keeps its confirm and cancel controls inside the screen; and the same helper reddens on the grown / un-capped version.
//
// MUTATION TABLE (each run on the source, watched red, put back – see the spec's «Шаг B построен»)
//   · the card's line removed from SeasonScreen.vue (the `data-protected-entry` paragraphs)      → «each card prints exactly its sentence»
//   · `withProtected(...)` taken off the confirm message                                          → «the confirm carries the sentence», plain AND fatigued, and the phone arm's «the line is in the dialog»
//   · `protectedEntryLine` mapping `spare` to the `uses` sentence                                  → «each card prints exactly its sentence»
//   · the confirm's label gate dropped (every label appended)                                      → «the confirm says nothing about the freeze for used/spent/expired»
//   · the sentence tripled / the card's cap stripped                                               → the phone arm (in-test, as round21-coach-travel does)
import { describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import '../../src/style.css'
import SeasonScreen from '../../src/components/screens/SeasonScreen.vue'
import { useGameStore } from '../../src/stores/game'
import type { Snapshot, UpcomingEvent } from '../../src/shared/protocol'
import { careerSnapshot } from '../helpers/career'
import { aheadCard, cardOf, expectedRu, inRussian, RU, useCautionLifecycle } from '../helpers/coachCautionSurfaces'
import { assertDismissReachable, PHONE, setViewport } from './fits'

useCautionLifecycle()

type Label = NonNullable<UpcomingEvent['protectedEntry']>
const LEFT = 4
const SENTENCE: Record<Label, RegExp> = {
  uses: /^Protected entries left: 4\. This tournament uses one\.$/,
  spare: /^Protected entries left: 4\. This tournament uses none\.$/,
  used: /^Entered on her protected ranking\.$/,
  spent: /^Her protected entries are used up\.$/,
  expired: /^Her protected ranking ran until .+\.$/,
}
const LABELS = Object.keys(SENTENCE) as Label[]

function baseCard(): { snap: Snapshot; base: UpcomingEvent } {
  const snap = careerSnapshot(8, 'prot-b-season')
  const base = snap.upcoming.find((e) => e.eligible && !e.entered && !e.cautionReason && !e.coachCaution)
  expect(base, 'precondition: a plain open card to pose onto').toBeTruthy()
  return { snap, base: base! }
}
const withFreeze = (snap: Snapshot, upcoming: UpcomingEvent[], on: boolean): Snapshot => ({
  ...snap,
  upcoming,
  protectedEntries: on ? { left: LEFT, validUntilWeek: snap.week + 20 } : null,
})
/** One copy of the real card per label, each with its own name so the feed can be read card by card; `used` is on another week (an entered week disables its neighbours' Enter, round 35 #10); `spent` / `expired` are refusals. */
function posedCard(base: UpcomingEvent, label: Label | null): UpcomingEvent {
  const name = label ?? 'none'
  // ONE CARD PER WEEK: the feed shows one card for a week that stacks several (tierState's pick), so each copy gets a week of its own.
  const card: UpcomingEvent = { ...base, id: `pb-${name}`, label: `PB ${name}`, week: base.week + LABELS.indexOf(label as Label) + 1 }
  if (label === null) return card
  card.protectedEntry = label
  if (label === 'used') card.entered = true
  if (label === 'spent' || label === 'expired') card.eligible = false
  return card
}
function mountAttached(snap: Snapshot): VueWrapper {
  useGameStore().snapshot = snap
  return mount(SeasonScreen, { global: { stubs: { teleport: true } }, attachTo: document.body })
}
const lineOf = (w: VueWrapper, label: string): string | null => {
  const hit = cardOf(w, label).find('[data-protected-entry]')
  return hit.exists() ? hit.text() : null
}
async function openConfirm(w: VueWrapper, label: string): Promise<string> {
  const enter = cardOf(w, label).findAll('button').find((b) => b.classes().includes('primary'))
  expect(enter, `${label} has its Enter control`).toBeTruthy()
  await enter!.trigger('click')
  const dialog = w.find('.dialog-card')
  expect(dialog.exists(), 'the confirm opened').toBe(true)
  return dialog.find('.dialog-message').text()
}

describe('Season – the card prints the engine\'s label as one sentence', () => {
  it('five cards over ONE snapshot: each prints exactly its own sentence, the unlabelled one prints none', () => {
    const { snap, base } = baseCard()
    const cards = [...LABELS.map((l) => posedCard(base, l)), posedCard(base, null)]
    const w = mountAttached(withFreeze(snap, cards, true))
    for (const l of LABELS) {
      const got = lineOf(w, `PB ${l}`)
      expect(got, `the ${l} card prints a line`).not.toBeNull()
      expect(got, `the ${l} card prints ITS sentence`).toMatch(SENTENCE[l])
      for (const other of LABELS.filter((x) => x !== l)) expect(got, `${l} is not ${other}`).not.toMatch(SENTENCE[other])
    }
    expect(lineOf(w, 'PB none'), 'a card with no label prints no line').toBeNull()
    w.unmount()
  })

  it('with `protectedEntries: null` nothing prints on any card', () => {
    const { snap, base } = baseCard()
    const w = mountAttached(withFreeze(snap, LABELS.map((l) => posedCard(base, l)), false))
    expect(w.findAll('[data-protected-entry]')).toHaveLength(0)
    expect(w.text()).not.toMatch(/protected/i)
    w.unmount()
  })
})

describe('Season – the confirm carries the sentence for the two labels about THIS booking', () => {
  it.each([
    ['uses', 'plain'],
    ['spare', 'plain'],
    ['uses', 'fatigued'],
    ['spare', 'fatigued'],
  ] as Array<[Label, string]>)('%s, %s shape: the sentence is inside the dialog', async (label, shape) => {
    const { snap, base } = baseCard()
    const card = posedCard(base, label)
    if (shape === 'fatigued') Object.assign(card, { cautionReason: 'fatigued' })
    const w = mountAttached(withFreeze(snap, [card], true))
    const message = await openConfirm(w, card.label)
    expect(message, 'the confirm still asks its own question').toContain(card.label)
    expect((/Protected entries left:.*$/.exec(message)?.[0] ?? ''), 'the sentence closes the message').toMatch(SENTENCE[label])
    if (shape === 'fatigued') expect(message).toContain('anyway?')
    w.unmount()
  })

  it.each(['used', 'spent', 'expired'] as Label[])('%s: the confirm (where one can open) says nothing about the freeze', async (label) => {
    const { snap, base } = baseCard()
    // `used` / `spent` / `expired` cards cannot be entered, so the confirm is asked of an ordinary card that carries the label – the screen must not append it.
    const card: UpcomingEvent = { ...posedCard(base, label), entered: false, eligible: true }
    const w = mountAttached(withFreeze(snap, [card], true))
    const message = await openConfirm(w, card.label)
    expect(message).not.toMatch(/protected/i)
    w.unmount()
  })

  it('with `protectedEntries: null` the confirm carries nothing', async () => {
    const { snap, base } = baseCard()
    const card = posedCard(base, 'uses')
    const w = mountAttached(withFreeze(snap, [card], false))
    expect(await openConfirm(w, card.label)).not.toMatch(/protected/i)
    w.unmount()
  })
})

describe('Season – the longest confirm, in Russian, on a 375x667 phone', () => {
  it('fatigued caution + the coach\'s sentence + line 2 keeps confirm and cancel on the screen, and the helper reddens when it does not', async () => {
    await inRussian()
    setViewport(PHONE) // ⚠ BEFORE the mount: happy-dom caches a media query on the first computed-style read
    const { snap, card } = aheadCard()
    const long: UpcomingEvent = { ...card, protectedEntry: 'spare', cautionReason: 'fatigued' }
    const w = mountAttached(withFreeze(snap, snap.upcoming.map((e) => (e.id === card.id ? long : e)), true))
    const message = await openConfirm(w, long.label)
    await nextTick()
    const line = (RU['Protected entries left: {0}. This tournament uses none.'] as string).replace('{0}', String(LEFT))
    expect(message, 'the Russian sentence is in the dialog').toContain(line)
    expect(message, 'the coach\'s sentence is in it – this IS the longest variant').toContain(expectedRu(card.coachCautionC!))
    const dialog = document.querySelector('.dialog-overlay .dialog-card')!
    const actions = document.querySelector('.dialog-overlay .dialog-actions')!
    expect(actions.querySelectorAll('button'), 'cancel and confirm').toHaveLength(2)
    const fit = assertDismissReachable(dialog, actions, PHONE, 'Season confirm (fatigued + coach + protected line, RU)')
    expect(fit.dismissBottom, 'the controls end inside 667').toBeLessThanOrEqual(PHONE.height)
    expect(fit.dismissTop).toBeGreaterThanOrEqual(0)
    if (process.env.PB_MEASURE) console.log('PB_BOX', JSON.stringify({ cardTop: fit.cardTop, cardBottom: fit.cardBottom, dismissTop: fit.dismissTop, dismissBottom: fit.dismissBottom, cap: fit.cap, floor: fit.contentFloor, scrollable: fit.scrollable }))

    // MUTATION PROOF, the round21 shape: grow the sentence and strip the card's cap – the same helper has to report it.
    const msg = document.querySelector('.dialog-message') as HTMLElement
    msg.textContent = `${msg.textContent} `.repeat(3)
    ;(dialog as HTMLElement).style.maxHeight = 'none'
    ;(dialog as HTMLElement).style.overflowY = 'visible'
    expect(() => assertDismissReachable(dialog, actions, PHONE, 'Season confirm (tripled, cap removed)')).toThrow(/taller than the screen|outside the viewport|declares no height bound/)
    w.unmount()
  })
})
