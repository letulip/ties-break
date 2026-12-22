// PROTECTED ENTRIES – THE RECORD, THE EXACT REFUND AND THE LABEL (docs/specs/protected-entries-2026-12.md, step A).
//
// WHAT THIS FILE PINS (v97):
//   A  the five rows of the spec's §2 table (the probe of 21.12 as tests, each asserting the «должно быть» column), a refund at
//      zero re-opening the card, and a forfeiting exit keeping the entry spent while leaving no stale id in `spentOn`.
//   B  `protectedEntryNote`: one case per value and the absences, and its wire (`upcomingEvents`, `toSnapshot`).
//   C  parity, walked: `uses` <=> `enterEvent` lowers `entriesLeft` by exactly one, `spare` <=> by none.
//   D  the v96 -> v97 migration.   E  zero draws (the wave-8 recorder, with its positive control).
//
// ⚠ THE FIXTURES (`wedded`, `expecting`, `injectEvent`, `returned`, `enterableWeeks`) ARE COPIED FROM
// `tests/wave8-protected-rank.test.ts` ON PURPOSE: that file owns a `vi.mock` of the rng module which a shared helper cannot
// carry, and a test about the record must not move when the wave-8 file is edited.
//
// MUTATION LEDGER – each arm a scripted exact-string edit run against THIS file, then restored (measured, 21.12):
//   ARM 1  the refund back to the old re-ask (`entryStatus(..).onProtectedRank`)      → 4 RED: A rows 2, 3, 4, 5 (row 1, the control, stays green)
//   ARM 2  `spentOn.push` deleted from `enterEvent`                                    → 7 RED: A rows 1, 2, 3, 5, A late cancel, B `used`, C
//   ARM 3  `forgetSpentEntries` deleted from `cancelEntry`                             → 1 RED: A late cancel (the stale id)
//   ARM 4  `uses`/`spare` without the `gate.level !== 'blocked'` clause                → 3 RED: B `spent`, `expired`, absent-on-availability-block
//   ARM 5  `missedCut: true` deleted from the cut's return in `entryVerdict`           → 2 RED: B `spent`, `expired`
//   ARM 6  `used` ignoring `spentOn`                                                   → 2 RED: B absent-on-live-rank, C
//   ARM 7  `spare` without the W-track clause                                          → 1 RED: B absent-off-the-W-ladder

const rngKeys = vi.hoisted(() => [] as string[])
vi.mock('../src/engine/rng', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/engine/rng')>()
  return {
    ...actual,
    rngFromSeed: (seed: string) => {
      rngKeys.push(seed)
      return actual.rngFromSeed(seed)
    },
  }
})

import { readFileSync } from 'node:fs'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  acceptanceRank,
  createWorld,
  decisionWeekOf,
  enterEvent,
  entryStatus,
  resolveReturnDecision,
  withdrawEvent,
  cancelEntry,
  type WorldState,
} from '../src/engine/world'
import { migrateSave } from '../src/engine/migrations'
import { ensureSeason } from '../src/engine/world/bookkeeping'
import { protectedEntryNote, protectedEntriesView } from '../src/engine/world/protectedEntry'
import { toSnapshot, upcomingEvents } from '../src/engine/world/snapshot'
import { ECONOMY } from '../src/engine/economy'
import type { PregnancyState } from '../src/engine/world/state'
import type { SeasonEvent, TierId } from '../src/engine/season/types'
import { married } from './helpers/scenarios/love'
import { weekAtAge } from './helpers/career'

const RUNG: TierId = 'w75'
const TWELVE = 12

beforeEach(() => {
  rngKeys.length = 0
})

/** A married career standing at `age`, funded, fit, with an EMPTY calendar and the fork long since
 *  answered (T5's `wedded`, and its note: `forkDue` is true of every week of a twenty-eight-year-old,
 *  so an unanswered fork would stop `resolveEndings` two steps above the one under test). */
function wedded(seed: string, age = 28): WorldState {
  const world = createWorld(seed)
  const week = weekAtAge(world, age)
  world.season = []
  world.week = week
  world.loveEpisodes = [married(week - 104, week - 52)]
  world.condition = 100
  world.fundsCents = 500_000_00
  world.spirit = ECONOMY.spirit.baseline
  world.bond = ECONOMY.bond.start
  world.fork = { askedWeek: 0, answer: 'continue', offer: null }
  return world
}

/** The record `rollPregnancy` writes, hand-built on the the brief's own arithmetic (T5's `expecting`). */
function expecting(world: WorldState, announcedWeek: number, support: PregnancyState['support'] = 'warm'): WorldState {
  const pausesWeek = announcedWeek + 8
  world.pregnancy = {
    episodeId: world.loveEpisodes[0].id,
    // ⚠ v87 – THE HAND-BUILT RECORD KEEPS THE PRE-WINDOW SHAPE, which is what the v86 -> v87
    // migration back-fills on a real save: conception AT the announcement. The window is T2's, and a
    // test about a birth, a return or a pause must not be quietly measuring a window as well.
    conceivedWeek: announcedWeek,
    announcedWeek,
    pausesWeek,
    dueWeek: pausesWeek + 31,
    support,
    rankAtPause: null,
  }
  return world
}

/** A controlled event on a world's calendar (T3's / T5's helper). */
function injectEvent(
  world: WorldState,
  partial: { week: number; tier?: TierId; id?: string; deadlineWeek?: number },
): SeasonEvent {
  const e: SeasonEvent = {
    id: partial.id ?? `t6-${partial.week}-${partial.tier ?? RUNG}`,
    week: partial.week,
    tier: partial.tier ?? RUNG,
    surface: 'hard',
    travelCostCents: 100_00,
    deadlineWeek: partial.deadlineWeek ?? partial.week - 2,
  }
  world.season.push(e)
  world.season.sort((a, b) => a.week - b.week)
  return e
}

/** ⭐⭐ A CAREER STANDING ON ITS RETURN WEEK WITH THE FREEZE ALREADY WRITTEN – posed through the
 *  ENGINE's own writer (`resolveReturnDecision`'s try arm is the only one there is), never by poking
 *  `world.comeback` into place, so every §C case is asked about the record the engine really makes.
 *
 *  ⚠ THE COIN IS NOT BENT. The arm is selected by searching seeds for one whose draw says «she
 *  tries», exactly as T5's `decided` does, because a chance overwritten to 1 would make every
 *  assertion below an assertion about a stub. */
function returned(prefix: string, rankAtPause: number | null, age = 28): WorldState {
  for (let i = 0; i < 500; i++) {
    const world = wedded(`${prefix}-${i}`, age)
    expecting(world, world.week)
    world.pregnancy!.rankAtPause = rankAtPause
    world.week = decisionWeekOf(world.pregnancy!)
    resolveReturnDecision(world)
    if (world.comeback !== null && world.ending === null) return world
  }
  throw new Error(`no seed under '${prefix}' whose coin says she tries`)
}

/** The first `n` weeks from `from` on which the gate would let her into `RUNG` – probed through the
 *  REAL `entryStatus`, so no case is ever posed on an off-season week, an exam week or a week the
 *  caps have closed. Re-probed after every entry, because entering moves the world. */
function enterableWeeks(world: WorldState, from: number, n: number): number[] {
  const out: number[] = []
  for (let w = from; out.length < n && w < from + 3 * 52; w++) {
    if (world.season.some((e) => e.week === w)) continue
    const probe = injectEvent(world, { week: w, id: `probe-${w}` })
    if (entryStatus(world, probe).level !== 'blocked') out.push(w)
    world.season = world.season.filter((e) => e.id !== probe.id)
  }
  if (out.length < n) throw new Error(`only ${out.length} enterable weeks from ${from}`)
  return out
}


/** Pose the live standing: inside the W75 cut (`'in'`) or none at all (`'none'`, the freeze is then the only door). */
function liveStanding(world: WorldState, how: 'in' | 'none'): void {
  if (how === 'in') {
    world.kidRankWta = Math.max(1, acceptanceRank(world, RUNG)! - 20)
    world.results = [{ week: world.week - 4, tier: RUNG, points: 30, prize: 0, round: 'F', playerId: 'kid' } as never]
  } else {
    delete world.kidRankWta
    world.results = []
  }
}

/** A returned career on the freeze alone (unranked live), `n` enterable W75 weeks injected with room before the deadline. */
function posed(prefix: string, n: number, left = TWELVE): { world: WorldState; events: SeasonEvent[] } {
  const world = returned(prefix, 41)
  liveStanding(world, 'none')
  const weeks = enterableWeeks(world, world.week + 3, n)
  const events = weeks.map((w) => injectEvent(world, { week: w, id: `pe-${w}`, deadlineWeek: w - 1 }))
  world.comeback!.protectedRank!.entriesLeft = left
  return { world, events }
}
const left = (w: WorldState): number => w.comeback!.protectedRank!.entriesLeft
const spentOn = (w: WorldState): string[] => w.comeback!.protectedRank!.spentOn

describe('protected entries A – the spec §2 table, asserted on the «должно быть» column', () => {
  it('row 1 – control: on the freeze, nothing changes, withdraw: 4 → 3 → 4', () => {
    const { world, events } = posed('pe-a1', 1, 4)
    enterEvent(world, events[0].id)
    expect(left(world)).toBe(3)
    expect(spentOn(world)).toEqual([events[0].id])
    withdrawEvent(world, events[0].id)
    expect(left(world)).toBe(4)
    expect(spentOn(world)).toEqual([])
  })

  it('row 2 – the LAST entry, withdrawn before the deadline: 1 → 0 → 1, and the card is open again', () => {
    const { world, events } = posed('pe-a2', 1, 1)
    enterEvent(world, events[0].id)
    expect(left(world)).toBe(0)
    withdrawEvent(world, events[0].id)
    expect(left(world), 'the old re-ask saw a dead freeze at zero and kept it').toBe(1)
    const again = entryStatus(world, events[0])
    expect(again.level).not.toBe('blocked')
    expect(again.onProtectedRank).toBe(true)
  })

  it('row 3 – two entries to zero, both withdrawn: 2 → 0 → 2', () => {
    const { world, events } = posed('pe-a3', 2, 2)
    enterEvent(world, events[0].id)
    enterEvent(world, events[1].id)
    expect(left(world)).toBe(0)
    withdrawEvent(world, events[0].id)
    withdrawEvent(world, events[1].id)
    expect(left(world)).toBe(2)
    expect(spentOn(world)).toEqual([])
  })

  it('row 4 – entered on her LIVE rank, the rank then falls, withdraw: stays 4 (the old re-ask said 5)', () => {
    const { world, events } = posed('pe-a4', 1, 4)
    liveStanding(world, 'in')
    enterEvent(world, events[0].id)
    expect(left(world), 'live rank was the door – nothing spent').toBe(4)
    expect(spentOn(world)).toEqual([])
    liveStanding(world, 'none')
    expect(entryStatus(world, events[0]).onProtectedRank, 'control: the re-ask would now misfire').toBe(true)
    withdrawEvent(world, events[0].id)
    expect(left(world)).toBe(4)
  })

  it('row 5 – entered on the freeze, the rank then rises, withdraw: 4 → 3 → 4 (the old re-ask kept 3)', () => {
    const { world, events } = posed('pe-a5', 1, 4)
    enterEvent(world, events[0].id)
    expect(left(world)).toBe(3)
    liveStanding(world, 'in')
    expect(entryStatus(world, events[0]).onProtectedRank, 'control: the re-ask would now say «not decisive»').toBeUndefined()
    withdrawEvent(world, events[0].id)
    expect(left(world)).toBe(4)
  })

  it('a LATE cancel keeps the entry spent and leaves no stale id', () => {
    const { world, events } = posed('pe-a6', 2, 5)
    enterEvent(world, events[0].id)
    enterEvent(world, events[1].id)
    expect(spentOn(world)).toEqual([events[0].id, events[1].id])
    events[0].deadlineWeek = events[0].week - 2
    world.week = events[0].week - 1 // past the deadline, before her week: the list has closed with her on it
    cancelEntry(world, events[0].id)
    expect(world.entries).not.toContain(events[0].id)
    expect(left(world), 'forfeited: still spent').toBe(3)
    expect(spentOn(world), 'the cancelled id is gone, the other stays').toEqual([events[1].id])
  })

  it('A.7 every id in `spentOn` is in `world.entries` – after the season sweep too', () => {
    const { world, events } = posed('pe-a7', 2, 5)
    enterEvent(world, events[0].id)
    enterEvent(world, events[1].id)
    world.week = events[0].week
    ensureSeason(world)
    expect(world.entries, 'control: the sweep really dropped the played entry').not.toContain(events[0].id)
    for (const id of spentOn(world)) expect(world.entries).toContain(id)
    expect(left(world), 'and both stay spent').toBe(3)
  })
})

describe('protected entries B – `protectedEntryNote`', () => {
  const noteOf = (w: WorldState, e: SeasonEvent): ReturnType<typeof protectedEntryNote> =>
    protectedEntryNote(w, e, entryStatus(w, e), w.entries.includes(e.id))

  it('`uses` – open, and the freeze is the door', () => {
    const { world, events } = posed('pe-b-uses', 1)
    expect(noteOf(world, events[0])).toBe('uses')
  })

  it('`spare` – open, the live rank is the door, the freeze would apply', () => {
    const { world, events } = posed('pe-b-spare', 1)
    liveStanding(world, 'in')
    expect(entryStatus(world, events[0]).onProtectedRank).toBeUndefined()
    expect(noteOf(world, events[0])).toBe('spare')
  })

  it('`used` – entered, and it spent one', () => {
    const { world, events } = posed('pe-b-used', 1)
    enterEvent(world, events[0].id)
    expect(noteOf(world, events[0])).toBe('used')
  })

  it('`spent` – the cut refuses her, the frozen rank would clear it, the count is zero', () => {
    const { world, events } = posed('pe-b-spent', 1, 0)
    const gate = entryStatus(world, events[0])
    expect(gate.level).toBe('blocked')
    expect(gate.missedCut).toBe(true)
    expect(noteOf(world, events[0])).toBe('spent')
  })

  it('`expired` – the cut refuses her, the frozen rank would clear it, the date has passed', () => {
    const { world, events } = posed('pe-b-expired', 1)
    world.comeback!.protectedRank!.validUntilWeek = events[0].week
    expect(entryStatus(world, events[0]).level).toBe('blocked')
    expect(noteOf(world, events[0])).toBe('expired')
  })

  it('absent – a career with no freeze record (and with a comeback but a null freeze)', () => {
    const { world, events } = posed('pe-b-none', 1)
    world.comeback!.protectedRank = null
    expect(noteOf(world, events[0])).toBeUndefined()
    world.comeback = null
    expect(noteOf(world, events[0])).toBeUndefined()
    expect(protectedEntriesView(world)).toBeNull()
  })

  it('absent – a rung off the W ladder, with a freeze live', () => {
    const { world } = posed('pe-b-local', 1)
    const week = enterableWeeks(world, world.week + 3, 1)[0]
    const local = injectEvent(world, { week, tier: 'local', id: 'pe-local' })
    expect(entryStatus(world, local).level).not.toBe('blocked')
    expect(noteOf(world, local)).toBeUndefined()
  })

  it('absent – entered on her LIVE rank (nothing was spent, so not `used`)', () => {
    const { world, events } = posed('pe-b-live', 1)
    liveStanding(world, 'in')
    enterEvent(world, events[0].id)
    expect(noteOf(world, events[0])).toBeUndefined()
  })

  it('absent – a refusal that is NOT the cut\'s (an availability block); a label never changes `level`', () => {
    const { world, events } = posed('pe-b-block', 1)
    expect(entryStatus(world, events[0]).level).not.toBe('blocked')
    world.suspendedUntilWeek = events[0].week + 1
    const gate = entryStatus(world, events[0])
    expect(gate.level, 'control: it is blocked').toBe('blocked')
    expect(gate.missedCut, 'and not by the cut').toBeUndefined()
    expect(noteOf(world, events[0])).toBeUndefined()
  })

  // ⭐ ADDED 21.12 AFTER THE REAL SCREEN SHOWED IT: a Season card reading «Entries closed» carried «This tournament uses one». The label is about a
  // booking, and `enterEvent` refuses these two cards before it asks the gate – so the gate's open verdict is not the whole answer.
  it('absent – the entry list has CLOSED (`enterEvent` refuses it; an entered one keeps `used`)', () => {
    for (const arm of ['uses', 'spare', 'spent'] as const) {
      const { world, events } = posed(`pe-b-closed-${arm}`, 1, arm === 'spent' ? 0 : TWELVE)
      if (arm === 'spare') liveStanding(world, 'in')
      expect(noteOf(world, events[0]), `control: ${arm} while the list is open`).toBe(arm)
      events[0].deadlineWeek = world.week - 1
      expect(() => enterEvent(world, events[0].id), 'control: the engine refuses the booking').toThrow()
      expect(noteOf(world, events[0]), `${arm}: no booking, no label`).toBeUndefined()
    }
    const { world, events } = posed('pe-b-closed-used', 1)
    enterEvent(world, events[0].id)
    events[0].deadlineWeek = world.week - 1
    expect(noteOf(world, events[0]), 'she is IN it – the entered card still says what it cost').toBe('used')
  })

  it('absent – the week already holds an entry (the sibling card cannot be booked; the entered one keeps `used`)', () => {
    const { world, events } = posed('pe-b-taken', 1)
    const sibling = injectEvent(world, { week: events[0].week, id: 'pe-sibling', deadlineWeek: events[0].deadlineWeek })
    expect(noteOf(world, sibling), 'control: open, and the freeze is the door').toBe('uses')
    enterEvent(world, events[0].id)
    expect(() => enterEvent(world, sibling.id), 'control: one event a week').toThrow()
    expect(noteOf(world, sibling)).toBeUndefined()
    expect(noteOf(world, events[0])).toBe('used')
    withdrawEvent(world, events[0].id)
    expect(noteOf(world, sibling), 'and the week is free again').toBe('uses')
  })

  it('the wire – `UpcomingEvent.protectedEntry` is present when the engine decides it and ABSENT otherwise; the counter rides the snapshot', () => {
    const { world, events } = posed('pe-b-wire', 2, 9)
    const rows = upcomingEvents(world)
    expect(rows.find((r) => r.id === events[0].id)!.protectedEntry).toBe('uses')
    const bare = rows.find((r) => !events.some((e) => e.id === r.id))
    if (bare) expect('protectedEntry' in bare, 'absent rather than undefined-valued').toBe(false)
    expect(toSnapshot(world).protectedEntries).toEqual({ left: 9, validUntilWeek: world.comeback!.protectedRank!.validUntilWeek })
    expect(toSnapshot(createWorld('pe-b-plain')).protectedEntries).toBeNull()
  })
})

describe('protected entries C – parity, walked: the label and the spend are one answer', () => {
  it('`uses` ⇔ entering lowers `entriesLeft` by exactly one, `spare` ⇔ by none (12 enterable W events)', () => {
    const world = returned('pe-c-walk', 41)
    const weeks = enterableWeeks(world, world.week + 3, 30)
    let uses = 0
    let spare = 0
    for (let i = 0; i < weeks.length && uses + spare < 12; i++) {
      liveStanding(world, i % 2 === 0 ? 'none' : 'in')
      const event = injectEvent(world, { week: weeks[i], id: `walk-${weeks[i]}`, deadlineWeek: weeks[i] - 1 })
      const gate = entryStatus(world, event)
      if (gate.level === 'blocked') continue
      const note = protectedEntryNote(world, event, gate, false)
      const before = left(world)
      enterEvent(world, event.id)
      const spentNow = before - left(world)
      if (note === 'uses') {
        expect(spentNow, `week ${weeks[i]}: uses`).toBe(1)
        uses++
      } else {
        expect(note, `week ${weeks[i]}`).toBe('spare')
        expect(spentNow, `week ${weeks[i]}: spare`).toBe(0)
        spare++
      }
      expect(protectedEntryNote(world, event, entryStatus(world, event), true), 'once entered the label follows the record').toBe(note === 'uses' ? 'used' : undefined)
      for (const id of spentOn(world)) expect(world.entries).toContain(id)
    }
    expect(uses, 'both arms walked').toBeGreaterThanOrEqual(4)
    expect(spare).toBeGreaterThanOrEqual(4)
  })
})

describe('protected entries D – the v96 -> v97 migration', () => {
  it('a v96 world with a live freeze loads with `spentOn: []` and its `entriesLeft` unmoved', () => {
    const save = JSON.parse(readFileSync('tests/fixtures/saves/v96.json', 'utf8'))
    save.comeback = { returnedWeek: 100, protectedRank: { rank: 41, entriesLeft: 7, validUntilWeek: 256 }, returnPlan: null }
    const world = migrateSave(save)
    expect(world.schemaVersion).toBe(97)
    expect(world.comeback!.protectedRank).toEqual({ rank: 41, entriesLeft: 7, validUntilWeek: 256, spentOn: [] })
  })
  it('a comeback with no freeze, and a career with no comeback, are left as they were', () => {
    const save = JSON.parse(readFileSync('tests/fixtures/saves/v96.json', 'utf8'))
    save.comeback = { returnedWeek: 100, protectedRank: null, returnPlan: null }
    expect(migrateSave(structuredClone(save)).comeback!.protectedRank).toBeNull()
    save.comeback = null
    expect(migrateSave(save).comeback).toBeNull()
  })
})

describe('protected entries E – zero draws', () => {
  it('the label, the spend and the exact refund take no draw of their own (control: the recorder is live)', () => {
    const { world, events } = posed('pe-e', 2, 5)
    expect(rngKeys.length, 'control: the recorder saw the career\'s own resolution').toBeGreaterThan(0)
    rngKeys.length = 0
    protectedEntryNote(world, events[0], entryStatus(world, events[0]), false)
    upcomingEvents(world)
    enterEvent(world, events[0].id)
    withdrawEvent(world, events[0].id)
    expect(rngKeys.filter((k) => k.includes(':life:') || k.includes('protected'))).toEqual([])
  })
})
