// THE MASSEUR CARD ON SCREEN T (v59, travelling team step 1 – docs/specs/the-masseur-2026-08.md).
//
// ⚠⚠ RE-AIMED 27.08 AT THE `Support staff` TAB, AND NOT ONE ASSERTION BELOW CHANGED ITS CLAIM. The
// owner could not find the feature he had commissioned: «он сейчас находится реально "на дне"
// страницы коучей, его там никто и никогда не найдет (я вот не нашел, кстати)». The card was the
// last block of CoachMarketScreen's 1223-line template, under the whole roster, and it moved whole
// into `SupportStaffTab.vue` – a third chapter of the same screen, at the level he named
// («на уровне Her week/Coaches -> Her week/Coaches/Support Stuff»).
//
// Exactly two things moved in this file, and neither is an assertion:
//   * `mountCard` presses the `Support staff` pill instead of `Coaches` – the ADDRESS of the card;
//   * the selectors read `.staff-*` where they read `.masseur-*`, because the block is now a v-for
//     over a LIST of staff members (the psychologist is one entry) and a rule named after one man
//     is exactly the "screen shaped around one person" the new tab exists not to be.
// ⚠ It still mounts the SCREEN and presses the tab rather than mounting the tab component, on
// purpose: "can he get to it" IS the defect, so a test that mounted `SupportStaffTab` directly would
// be green on the shape that shipped the bug.
//
// ⚠ ONE ASSERTION WAS ADDED (§7), and it is the house dialog rule rather than a new claim about the
// masseur: CLAUDE.md's «any dialog you add or lengthen gets a mounted assertion that its dismiss
// control's box is inside a 375x667 viewport». Both confirms changed file in the move, and the coach
// market's own confirms already carry this measurement (round21-coach-travel.test.ts:562), so its
// absence here was a gap the move is the right moment to close.
//
// What the card has to get right, and each is a test below:
//   1. LOCKED before the professional career, and the line is the ENGINE's own refusal sentence
//      (MASSEUR_LOCKED_DETAIL) – the R10-16 doctrine: the disabled state and the refused click tell
//      one story. No Hire control is offered while locked.
//   2. UNLOCKED + UNHIRED: the pitch, the SNAPSHOT's flat salary (never a number typed into the
//      template), and a Hire control that asks before the family starts paying somebody.
//   3. HIRED: ⭐ THE SENTENCE – the card prints `snapshot.masseurNote` verbatim, digit-free, and
//      offers the release direction, which also asks (the screen's own neutrality doctrine).
//   4. every fact on the card is the snapshot's: the salary read off a doctored snapshot moves the
//      card, which is what proves nothing is hard-coded.
//
// ⚠ MUTATION-VERIFIED (each arm run against this file, then reverted):
//   * template printing a literal note instead of `masseurLine` -> §3's verbatim test;
//   * `masseurLine` returning the pitch while hired -> §3;
//   * the lock state rendering the Hire button anyway (`v-else-if` -> `v-if`) -> §1's control test;
//   * the salary hard-coded as text -> §4's doctored-snapshot test;
//   * ConfirmDialog wired to fire immediately (no ask) -> §2's dialog test.
import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import '../../src/style.css'
import CoachMarketScreen from '../../src/components/screens/CoachMarketScreen.vue'
import { useGameStore } from '../../src/stores/game'
import { createWorld, hireMasseur, toSnapshot } from '../../src/engine/world'
import { ECONOMY } from '../../src/engine/economy'
import { DEFAULT_PROFILE, type Snapshot } from '../../src/shared/protocol'
import { formatCents } from '../../src/shared/money'
import { assertDismissReachable, setViewport, PHONE } from './fits'

/** A junior career (locked), a professional one (unlocked), and the same one with the hire made –
 *  all through the real protocol: the pro door is her first counting W finish on the never-pruned
 *  mark, which is exactly what `masseurUnlocked` reads. */
function snapshots() {
  const junior = createWorld('masseur-card-junior', DEFAULT_PROFILE)
  const pro = createWorld('masseur-card-pro', DEFAULT_PROFILE)
  pro.bestFinishByTier.w15 = 0
  const hired = createWorld('masseur-card-hired', DEFAULT_PROFILE)
  hired.bestFinishByTier.w15 = 0
  hireMasseur(hired, true)
  return { junior: toSnapshot(junior), pro: toSnapshot(pro), hired: toSnapshot(hired) }
}

async function mountCard(snapshot: Snapshot, attach = false) {
  const store = useGameStore()
  store.snapshot = snapshot
  // ⚠ `attachTo: document.body` FOR THE MEASURED CASE ONLY (§7), and `fits.ts` says why: a detached
  // tree gets none of the real cascade, so a fit measured off it would be vacuous rather than wrong.
  const wrapper = mount(CoachMarketScreen, {
    global: { stubs: { teleport: true } },
    ...(attach ? { attachTo: document.body } : {}),
  })
  const pill = wrapper.findAll('.tb-seg .tab-pill').find((b) => b.text() === 'Support staff')
  expect(pill, 'the Support staff tab is on the screen at all – the whole point of the 27.08 move').toBeTruthy()
  await pill!.trigger('click')
  await nextTick()
  return wrapper
}

describe('the masseur card on screen T', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('§1 – ⚖ 19.12 (r54 step 2) OPEN FROM DAY ONE: a junior sees the Hire control and nothing locked', async () => {
    // The claim here was «locked before the professional career, no Hire control» – replaced by its positive.
    const { junior } = snapshots()
    // ⚠ 19.12 r54 N10: the key left the wire (step 2 removed its only reader in SupportStaffTab.vue; E-07 refuses a member nobody reads) – the claim is now that it is GONE, and the gate itself is asserted on the engine function; the card's open state is asserted below by what it renders.
    expect('masseurUnlocked' in junior, 'the gate key is off the wire').toBe(false)
    const wrapper = await mountCard(junior)
    const card = wrapper.find('.staff-card')
    expect(card.exists(), 'the card renders on the Support staff tab').toBe(true)
    expect(card.classes()).not.toContain('locked')
    expect(card.text()).not.toContain('Locked')
    expect(card.findAll('button').map((b) => b.text())).toEqual(['Hire'])
    wrapper.unmount()
  })

  it('§2 – unlocked and unhired: the snapshot`s salary, and hiring asks first', async () => {
    const { pro } = snapshots()
    // ⚠ 19.12 r54 N10: the key left the wire (step 2 removed its only reader in SupportStaffTab.vue; E-07 refuses a member nobody reads) – the claim is now that it is GONE, and the gate itself is asserted on the engine function; the card's open state is asserted below by what it renders.
    expect('masseurUnlocked' in pro, 'the gate key is off the wire').toBe(false)
    const wrapper = await mountCard(pro)
    const block = wrapper.find('.staff-block')
    // The price is the snapshot's rung-priced flat bill, asserted through the app's own formatter
    // and the snapshot together – a retune moves the expectation with it, and the claim stays "the
    // engine's number reaches the card", never a format.
    expect(block.text()).toContain(formatCents(pro.masseurSalaryCents))
    expect(pro.masseurSalaryCents, 'the default rung`s price, engine-derived').toBe(
      ECONOMY.masseur.defaultSessions * ECONOMY.masseur.perSessionCents,
    )
    const hire = block.findAll('button').find((b) => b.text() === 'Hire')
    expect(hire, 'the Hire control is offered').toBeTruthy()
    // ⚠ THE MARKER MOVED WITH HIS 17.09 SHEET, the hitting partner's own rewrite asked of this seat:
    // a confirmation's voice is COMPLETELY LITERAL, so «Put a masseur on the payroll» became «Hire a
    // masseur for …» and «Cancellable any week» became «You can end the arrangement any week».
    expect(wrapper.text()).not.toContain('Hire a masseur for')
    await hire!.trigger('click')
    await nextTick()
    // Both directions ask (the screen's own doctrine) – the tap opens a confirm, it does not spend.
    expect(wrapper.text()).toContain('Hire a masseur for')
    expect(wrapper.text(), 'and it says the arrangement can be ended').toContain(
      'You can end the arrangement any week',
    )
    wrapper.unmount()
  })

  it('§3 – ⭐ hired: the card prints THE SENTENCE verbatim off the snapshot, digit-free, and release asks', async () => {
    const { hired } = snapshots()
    expect(hired.masseurHired).toBe(true)
    expect(hired.masseurNote.length).toBeGreaterThan(0)
    const wrapper = await mountCard(hired)
    const card = wrapper.find('.staff-card')
    expect(card.text()).toContain(hired.masseurNote)
    expect(hired.masseurNote, 'the note quotes no figure').not.toMatch(/\d/)
    const release = card.findAll('button').find((b) => b.text() === 'Let go')
    expect(release, 'the release direction is offered').toBeTruthy()
    await release!.trigger('click')
    await nextTick()
    expect(wrapper.text()).toContain('Let the masseur go?')
    wrapper.unmount()
  })

  it('§4 – the salary on the card is the snapshot`s, not the template`s', async () => {
    const { pro } = snapshots()
    const doctored = { ...pro, masseurSalaryCents: 987_53 }
    const wrapper = await mountCard(doctored)
    expect(wrapper.find('.staff-block').text()).toContain(formatCents(987_53))
    wrapper.unmount()
  })

  it('§5 – ⭐ the dial: three rungs from the market, the ACTIVE one is the snapshot`s, a junior sees it too (19.12)', async () => {
    const { junior, pro } = snapshots()
    const juniorWrapper = await mountCard(junior)
    expect(juniorWrapper.find('[data-staff="masseur"] .staff-dial').exists(), 'the dial is offered from day one').toBe(true)
    juniorWrapper.unmount()
    const doctored = { ...pro, masseurSessionsPerWeek: 7 }
    const wrapper = await mountCard(doctored)
    // ⚠ SCOPED TO HIS OWN BLOCK SINCE v76 – STRICTER, NOT WEAKER. The psychologist is the tab's
    // second `members` entry and carries a three-rung dial of his own (a ROSTER, not a session
    // count), so an unscoped sweep would collect six buttons and this file's subject is one man.
    // `[data-staff="masseur"]` is the hook the tab renders for exactly this.
    const rungs = wrapper.findAll('[data-staff="masseur"] .staff-rung')
    expect(rungs.length).toBe(ECONOMY.masseur.rungs.length)
    for (const [i, rung] of ECONOMY.masseur.rungs.entries()) {
      expect(rungs[i].text()).toContain(rung.label)
      expect(rungs[i].text()).toContain(formatCents(rung.sessions * ECONOMY.masseur.perSessionCents))
      expect(rungs[i].attributes('aria-checked'), `active follows the snapshot (${rung.label})`).toBe(
        rung.sessions === 7 ? 'true' : 'false',
      )
    }
    wrapper.unmount()
  })

  // ⭐⭐ ROUND 43 #3 – THE PRICE IS NOT THE SMALLEST TEXT ON THE PILL ANY MORE. His ask, 16.09:
  // «сами цены внутри опций этих специалистов надо сделать покрупнее и можно пожирнее даже». It was 10px at
  // 0.75 opacity under an 11px label, which inverts what the row is for.
  //
  // ⚠⚠ THIS READS THE CASCADE, NOT THE LAYOUT, and that is the only honest thing it can do here:
  // happy-dom has no layout (`getBoundingClientRect` is zeros – tests/component/round18-coach.test.ts's
  // header records it), so `getComputedStyle` on an ATTACHED element is the instrument, exactly as
  // tests/component/coach-edge-card.test.ts uses it. What it CANNOT check is that the row still fits
  // a phone – and it does not have to: `.staff-dial` is `flex: 1` three across and does not wrap, so
  // the risk is flex OVERFLOW rather than a broken wrap, and the guard for that is `min-width: 0` on
  // the rung, asserted below beside the size.
  //
  // ⚠ MUTATION-CHECKED: dropping the font-size back to 10px fails the first assertion, and removing
  // `min-width: 0` fails the third. Neither is a tautology over the stylesheet.
  it('§5b – ⭐ the rung price reads bigger and bolder than its own label, and cannot widen the row', async () => {
    const { pro } = snapshots()
    const wrapper = await mountCard({ ...pro, masseurSessionsPerWeek: 7 }, true)
    const rung = wrapper.find('[data-staff="masseur"] .staff-rung').element as HTMLElement
    const price = wrapper.find('[data-staff="masseur"] .staff-rung .rung-price').element as HTMLElement

    const priceStyle = getComputedStyle(price)
    const rungStyle = getComputedStyle(rung)

    expect(parseFloat(priceStyle.fontSize), 'the price is at least 12px').toBeGreaterThanOrEqual(12)
    expect(parseInt(priceStyle.fontWeight, 10), 'and bolder than body weight').toBeGreaterThanOrEqual(600)
    // ⚠ THE OVERFLOW GUARD. A flex item defaults to `min-width: auto`, so without this a wider price
    // widens the whole row instead of fitting inside its third of it.
    // ⚠⚠ THE EXPLICIT VALUE, NOT A PARSED ONE. The first draft of this line read
    // `parseFloat(rungStyle.minWidth) || 0` and PASSED on the broken version: with `min-width` unset
    // the cascade answers `auto`, `parseFloat` gives NaN, and `NaN || 0` is 0. Caught by running the
    // mutation instead of trusting the sentence – CLAUDE.md's «mutate the thing you think you are
    // covering and watch it fail before you believe a green run», earned the hard way.
    expect(
      ['0', '0px'],
      'the rung may not be pushed wider by its own price (min-width must be explicit)',
    ).toContain(rungStyle.minWidth)
    // ⭐ And the price is no longer SMALLER than the label it sits under, which was the actual defect.
    expect(
      parseFloat(priceStyle.fontSize),
      'the price is not the smallest text on its own pill',
    ).toBeGreaterThanOrEqual(parseFloat(rungStyle.fontSize))
    wrapper.unmount()
  })

  it('§6 – ⭐ the travel switch: hired only, aria state off the snapshot, the as-if fare quoted on the sub-line', async () => {
    const { pro, hired } = snapshots()
    const unhiredWrapper = await mountCard(pro)
    expect(unhiredWrapper.find('.staff-travel').exists(), 'no switch while nobody is on the payroll').toBe(false)
    unhiredWrapper.unmount()
    const doctored = { ...hired, masseurTravels: true, masseurTravelTrips: 2, masseurTravelFareCents: 1234_00 }
    const wrapper = await mountCard(doctored)
    const row = wrapper.find('.staff-travel')
    expect(row.exists()).toBe(true)
    expect(row.find('.cm-switch').attributes('aria-checked')).toBe('true')
    expect(row.text(), 'the booked trips are priced off the snapshot').toContain(formatCents(1234_00))
    expect(row.text()).toContain('2 trips')
    wrapper.unmount()
  })

  // ===============================================================================================
  // §7 – ⭐⭐ THE HOUSE DIALOG RULE, on the two confirms that changed file in the move
  // ===============================================================================================
  //
  // CLAUDE.md's gotcha: «any dialog you add or lengthen gets a mounted assertion that its dismiss
  // control's box is inside a 375x667 viewport», earned by `TourBriefingDialog` shipping 1078px of
  // card into 635px of room on a BLOCKING overlay. Neither masseur confirm grew a word here – but
  // both moved into a new component, and every other confirm on this screen family already carries
  // this measurement (round21-coach-travel.test.ts:562, shop-tab.test.ts:184). This closes the gap.
  //
  // ⚠ MUTATION-VERIFIED THE WAY `fits.ts` ASKS: the cap arm below is what makes a green verdict
  // trustworthy (the content model deliberately UNDER-counts), so the `max-height` is stripped off
  // the real card and the same call must go red. A test that cannot fail on the unbounded version is
  // not this test.
  it('§7 – ⭐⭐ the hire confirm`s dismiss control is inside a 375x667 phone', async () => {
    setViewport(PHONE)
    const { pro } = snapshots()
    const wrapper = await mountCard(pro, true)
    await wrapper
      .find('.staff-block')
      .findAll('button')
      .find((b) => b.text() === 'Hire')!
      .trigger('click')
    await nextTick()
    const card = document.querySelector('.dialog-overlay .dialog-card')!
    const dismiss = document.querySelector('.dialog-overlay .dialog-actions')!
    expect(card, 'the confirm is up – nothing here is vacuous without it').toBeTruthy()
    assertDismissReachable(card, dismiss, PHONE, 'ConfirmDialog (masseur hire)')

    const el = card as HTMLElement
    el.style.maxHeight = 'none'
    expect(() => assertDismissReachable(card, dismiss, PHONE, 'ConfirmDialog (cap removed)')).toThrow(
      /declares no height bound/,
    )
    wrapper.unmount()
  })
})
