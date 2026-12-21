// PROTECTED ENTRIES, STEP B – CALENDAR: THE MARKER CARD'S LINE, AND THE CARD READS ITS EVENT LIVE (docs/specs/protected-entries-2026-12.md §3.3).
//
// The marker card used to hold a COPY of the `UpcomingEvent` from the moment it opened. A count that moves with every entry cannot be read from a copy, so the card now holds the event's ID and reads the event from the live snapshot
// (`marker` is a computed over `game.snapshot.upcoming`), closing itself when the event is gone. The fixture is a real career with the engine's label posed onto its cards; the screen must print whatever label it is handed.
//
// WHAT EACH ARM ASKS
//   · the open card prints the `uses` sentence, with the snapshot's own count;
//   · the snapshot is REPLACED while the card is open (`left` 4 → 3, then `uses` → `spent`): the OPEN card shows the new sentence;
//   · the event leaves the snapshot: the card closes; with `protectedEntries: null` the card prints nothing.
//
// MUTATION TABLE (each run on the source, watched red, put back – see the spec's «Шаг B построен»)
//   · the line removed from the marker card                                  → «the open card prints the uses sentence»
//   · `marker` put back to a `ref` holding the copy it was opened with         → «the OPEN card shows the new sentence» (both replacements) and «the card closes when the event is gone»
//   · `protectedEntryLine` mapping `uses` to the `spare` sentence               → «the open card prints the uses sentence»
//   · the null guard dropped from the line                                       → «with protectedEntries null the card prints nothing»
//   · the sentence dropped from the «lifted above the photograph» rule (21.12)   → «the sentence stands above the photograph»
import { describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import CalendarScreen from '../../src/components/screens/CalendarScreen.vue'
import { useGameStore } from '../../src/stores/game'
import type { Snapshot, UpcomingEvent } from '../../src/shared/protocol'
import { careerSnapshot } from '../helpers/career'
import { useCautionLifecycle } from '../helpers/coachCautionSurfaces'

useCautionLifecycle()

type Label = NonNullable<UpcomingEvent['protectedEntry']>
const snapWith = (base: Snapshot, label: Label | null, left: number | null): Snapshot => ({
  ...base,
  upcoming: base.upcoming.map((e) => {
    const { protectedEntry: _drop, ...rest } = e
    return label === null ? rest : { ...rest, protectedEntry: label }
  }),
  protectedEntries: left === null ? null : { left, validUntilWeek: base.week + 20 },
})

async function openFirstCard(snap: Snapshot): Promise<VueWrapper> {
  useGameStore().snapshot = snap
  const w = mount(CalendarScreen, { global: { stubs: { teleport: true } }, attachTo: document.body })
  const markers = w.findAll('.cal-marker')
  expect(markers.length, 'the look-ahead lists tournaments').toBeGreaterThan(0)
  await markers[0]!.trigger('click')
  expect(w.find('.cal-card-chips').exists(), 'the marker card is open').toBe(true)
  return w
}
const line = (w: VueWrapper): string | null => {
  const hit = w.find('[data-protected-entry]')
  return hit.exists() ? hit.text() : null
}

describe('Calendar – the marker card prints the engine\'s label', () => {
  const base = careerSnapshot(8, 'prot-b-calendar')

  it('the open card prints the uses sentence, with the snapshot\'s own count', async () => {
    const w = await openFirstCard(snapWith(base, 'uses', 4))
    expect(line(w)).toBe('Protected entries left: 4. This tournament uses one.')
    w.unmount()
  })

  // ⭐ ADDED 21.12 AFTER THE REAL SCREEN SHOWED IT (576 wide, a real build): the card's photograph is `position: absolute` and paints over every STATIC
  // sibling, so the sentence lost its second half – «uses one» – under the court. happy-dom has no paint, so this asks the one fact that decides the
  // paint order: the photograph is out of flow and the sentence is positioned, like the chips and the controls beside it.
  // MUTATION: the `.cal-card [data-protected-entry]` selector removed from the scoped rule → this case reads `static` and goes red.
  it('the sentence stands above the photograph (positioned, as the chips and the controls are)', async () => {
    const w = await openFirstCard(snapWith(base, 'uses', 4))
    expect(getComputedStyle(w.find('.cal-card-art').element).position, 'control: the art is out of flow').toBe('absolute')
    expect(getComputedStyle(w.find('.cal-card-chips').element).position, 'control: the chips are lifted').toBe('relative')
    expect(getComputedStyle(w.find('[data-protected-entry]').element).position).toBe('relative')
    w.unmount()
  })

  it('with `protectedEntries: null` the card prints nothing, and neither does an unlabelled event', async () => {
    const off = await openFirstCard(snapWith(base, 'uses', null))
    expect(line(off)).toBeNull()
    off.unmount()
    const bare = await openFirstCard(snapWith(base, null, 4))
    expect(line(bare)).toBeNull()
    bare.unmount()
  })

  it('⭐ the OPEN card shows the new sentence when the snapshot is replaced under it (the live read)', async () => {
    const w = await openFirstCard(snapWith(base, 'uses', 4))
    expect(line(w)).toBe('Protected entries left: 4. This tournament uses one.')
    useGameStore().snapshot = snapWith(base, 'uses', 3)
    await nextTick()
    expect(line(w), 'the count moved under the open card').toBe('Protected entries left: 3. This tournament uses one.')
    useGameStore().snapshot = snapWith(base, 'spent', 0)
    await nextTick()
    expect(line(w), 'the label moved under the open card').toBe('Her protected entries are used up.')
    w.unmount()
  })

  it('the card closes when its event is no longer in the snapshot', async () => {
    const w = await openFirstCard(snapWith(base, 'uses', 4))
    useGameStore().snapshot = { ...snapWith(base, 'uses', 4), upcoming: [] }
    await nextTick()
    expect(w.find('.cal-card-chips').exists(), 'nothing to show, so no card').toBe(false)
    w.unmount()
  })
})
