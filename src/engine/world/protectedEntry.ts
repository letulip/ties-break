// ⭐ v97 (21.12) – THE PROTECTED ENTRY'S LABEL AND ITS BOOKKEEPING (docs/specs/protected-entries-2026-12.md §3).
//
// A LEAF: it reads `EntryStatus` (a type) and the ladder's own acceptance read, and the snapshot, `entries.ts` and the
// other exits import IT – nothing here calls back into `world.ts`. Pure state, ZERO RNG draws, no UI.
import { TIERS } from '../season/calendar'
import type { Snapshot } from '../../shared/protocol'
import type { UpcomingEvent } from '../../shared/protocol'
import type { WorldState } from './state'
import type { EntryStatus } from './medical'
import { acceptanceRank } from './ladder'

export type ProtectedEntryNote = NonNullable<UpcomingEvent['protectedEntry']>
export type ProtectedEntriesView = NonNullable<Snapshot['protectedEntries']>

/** The ONE label a card may print about the freeze, decided here and only here – a screen translates it, never
 *  re-derives it (the parity class, `docs/specs/engine-ui-parity-2026-09.md`). It NEVER changes `level`: a label, not a
 *  refusal. `undefined` for every career with no freeze record, for rungs off the W ladder, for an entry made on her
 *  live rank, for every refusal that is not the acceptance cut's, and for a card that cannot be booked at all – the
 *  list has closed, or the week already holds an entry. */
export function protectedEntryNote(
  world: WorldState,
  event: { id: string; tier: keyof typeof TIERS; week: number; deadlineWeek: number },
  gate: EntryStatus,
  isEntered: boolean,
): ProtectedEntryNote | undefined {
  const freeze = world.comeback?.protectedRank ?? null
  if (freeze === null) return undefined
  if (isEntered) return freeze.spentOn.includes(event.id) ? 'used' : undefined
  // ⚠ SILENT WHERE NO BOOKING CAN BE MADE (21.12 – found on the real Season screen, which no hand-built snapshot had shown:
  // a card reading «Entries closed» still said «This tournament uses one»). `enterEvent` refuses past the deadline and on a
  // week that already holds an entry BEFORE it ever asks the gate, so the gate's verdict alone is not «she can book this».
  // Both reads are `enterEvent`'s own two lines, in its order; every label below is about a booking and says nothing here.
  if (world.week > event.deadlineWeek) return undefined
  if (world.season.some((e) => e.week === event.week && world.entries.includes(e.id))) return undefined
  if (gate.level !== 'blocked') {
    if (gate.onProtectedRank) return 'uses'
    if (TIERS[event.tier].track === 'wta' && freeze.entriesLeft > 0 && event.week < freeze.validUntilWeek) return 'spare'
    return undefined
  }
  // The refusal is the acceptance cut's, and the freeze alone would have opened it.
  if (gate.missedCut !== true || TIERS[event.tier].track !== 'wta') return undefined
  const accepts = acceptanceRank(world, event.tier)
  if (accepts === undefined || freeze.rank > accepts) return undefined
  if (freeze.entriesLeft <= 0) return 'spent'
  return event.week >= freeze.validUntilWeek ? 'expired' : undefined
}

/** The snapshot's counter: `null` for a career with no freeze record. */
export function protectedEntriesView(world: WorldState): ProtectedEntriesView | null {
  const freeze = world.comeback?.protectedRank ?? null
  return freeze === null ? null : { left: freeze.entriesLeft, validUntilWeek: freeze.validUntilWeek }
}

/** ⚠ ONE PLACE FOR «`spentOn` NEVER HOLDS AN ID THAT IS NOT IN `world.entries`». Every exit that takes an entry off the
 *  list WITHOUT refunding it (a late cancel, a skip on the week, the medical forfeit, the season's sweep of past events)
 *  calls this right after its own `world.entries` filter: the entry stays SPENT, the record of it goes. The refunding
 *  exit (`releaseEntry`) removes its own id inline, because it is also the one that gives the entry back. */
export function forgetSpentEntries(world: WorldState): void {
  const freeze = world.comeback?.protectedRank
  if (!freeze) return
  freeze.spentOn = freeze.spentOn.filter((id) => world.entries.includes(id))
}
