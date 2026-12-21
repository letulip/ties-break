// ⭐⭐ ROUND 54, STEP 3 – SCHEMA v96: THE MOTHER'S ECHOES' FACTS (docs/specs/mother-echoes-2026-12.md §9).
//
// One schema step carrying every persisted fact the wave's later steps read. Nothing here is behaviour
// and nothing is a string: the facts exist, are written at their one choke point each, are migrated,
// and cross to the daughter. Every writer is DRIVEN through its real path, never hand-written.
//
// Mutation table (19.12, each run against this file, each restored):
//   · injury.ts – `actualWeeks > record.weeks` replaced by `true` (every layoff overwrites): (a) and (e) red.
//   · masseur.ts – the `everMasseur = true` line removed: (b) and (d) red.
//   · migrations.ts – `totals.longestLayoff ??= longest` replaced by `??= null`: (c) red.
//   · endings.ts – `adHouses: [...ads].sort()` replaced by `[...ads]`: (d) red (the inbox order is not sorted).
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { DEFAULT_PROFILE } from '../src/shared/protocol'
import type { Offer, OwnedAsset } from '../src/shared/protocol'
import { createWorld } from '../src/engine/world/create'
import type { WorldState } from '../src/engine/world/state'
import { rollInjury } from '../src/engine/world/injury'
import { hireMasseur } from '../src/engine/world/masseur'
import { hirePsychologist } from '../src/engine/world/psychologist'
import { dynastyHandoverOf } from '../src/engine/world/endings'
import { migrateSave } from '../src/engine/migrations'

/** Opens a layoff of `weeks` and walks `rollInjury` through it to the recovery branch. */
function sitOut(world: WorldState, weeks: number, kind: string): void {
  world.injury = { kind, severity: 'minor', weeksRemaining: weeks, totalWeeks: weeks, sinceWeek: world.week }
  for (let i = 0; i < weeks; i++) {
    world.week += 1
    rollInjury(world)
  }
  expect(world.injury, 'the layoff really ended').toBeNull()
}

function unlocked(seed: string): WorldState {
  const world = createWorld(seed, DEFAULT_PROFILE)
  world.bestFinishByTier.w15 = 0
  return world
}

function v95(): Record<string, unknown> {
  const path = fileURLToPath(new URL('./fixtures/saves/v95.json', import.meta.url))
  return JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>
}

describe('r54 step 3 – schema v96', () => {
  it('(a) the longest layoff is kept, a tie keeps the earlier, and it survives the twenty-row prune', () => {
    const world = createWorld('r54-s3-layoff', DEFAULT_PROFILE)
    expect(world.careerTotals.longestLayoff).toBeNull()
    sitOut(world, 3, 'calf strain')
    sitOut(world, 9, 'stress fracture')
    const recovered = world.week
    sitOut(world, 9, 'wrist sprain') // a tie – the earlier record stays
    sitOut(world, 4, 'back spasm')
    expect(world.careerTotals.longestLayoff).toEqual({ weeks: 9, kind: 'stress fracture', week: recovered })
    for (let i = 0; i < 21; i++) sitOut(world, 1, 'niggle')
    expect(world.injuryHistory.length).toBe(20)
    expect(world.injuryHistory.some((r) => r.weeksOut === 9), 'the history has forgotten it').toBe(false)
    expect(world.careerTotals.longestLayoff).toEqual({ weeks: 9, kind: 'stress fracture', week: recovered })
  })

  it('(b) hiring then releasing the masseur and the psychologist leaves the «ever» facts true', () => {
    const world = unlocked('r54-s3-staff')
    expect(world.careerTotals.everMasseur).toBe(false)
    expect(world.careerTotals.everPsychologist).toBe(false)
    hireMasseur(world, true)
    hireMasseur(world, false)
    hirePsychologist(world, true)
    hirePsychologist(world, false)
    expect(world.masseurHired).toBe(false)
    expect(world.psychologistHired).toBe(false)
    expect(world.careerTotals.everMasseur).toBe(true)
    expect(world.careerTotals.everPsychologist).toBe(true)
  })

  it('(c) the v95 -> v96 step fills the totals from what survived, and a daughter gets the empty answer', () => {
    const raw = v95()
    raw.injuryHistory = [
      { kind: 'calf strain', severity: 'minor', week: 40, weeksOut: 3 },
      { kind: 'stress fracture', severity: 'major', week: 90, weeksOut: 11 },
      { kind: 'wrist sprain', severity: 'moderate', week: 140, weeksOut: 11 },
    ]
    raw.masseurHired = true
    raw.psychologistHired = false
    const world = migrateSave(raw)
    // ⚠ AND AGAIN AT v97 (21.12, protected entries – `comeback.protectedRank` `+spentOn`): the head moved; nothing this pin is about did.
    expect(world.schemaVersion).toBe(97)
    expect(world.careerTotals.longestLayoff).toEqual({ weeks: 11, kind: 'stress fracture', week: 90 })
    expect(world.careerTotals.everMasseur).toBe(true)
    expect(world.careerTotals.everPsychologist).toBe(false)

    const empty = v95()
    empty.injuryHistory = []
    expect(migrateSave(empty).careerTotals.longestLayoff).toBeNull()

    const daughter = v95()
    daughter.dynasty = {
      generation: 1,
      ancestorSeed: 'mother-seed',
      raisedOnTour: true,
      motherName: { first: 'Vera', last: 'Martin' },
      motherTemperament: 'sunny',
      motherCareer: { titles: 2, proTitles: 1, collegeTitles: 0, bestRank: 40, slams: 0, endedWeek: 700, endingKind: 'natural' },
    }
    const mc = migrateSave(daughter).dynasty!.motherCareer
    expect(mc).toMatchObject({ titles: 2, proTitles: 1, bestRank: 40 })
    expect({
      longestLayoff: mc.longestLayoff,
      hadMasseur: mc.hadMasseur,
      hadPsychologist: mc.hadPsychologist,
      kitHouse: mc.kitHouse,
      adHouses: mc.adHouses,
      academyStage: mc.academyStage,
    }).toEqual({ longestLayoff: null, hadMasseur: false, hadPsychologist: false, kitHouse: null, adHouses: [], academyStage: null })
  })

  it('(d) the handover carries all six facts off a finished world', () => {
    const world = unlocked('r54-s3-handover')
    sitOut(world, 7, 'shoulder strain')
    hireMasseur(world, true)
    hireMasseur(world, false)
    const letter = (id: string, kind: Offer['kind'], brand: string, state: Offer['state'], decidedWeek: number): Offer =>
      ({ id, kind, week: decidedWeek - 1, deadlineWeek: decidedWeek + 4, terms: { brand }, state, decidedWeek }) as unknown as Offer
    world.offers.push(
      letter('k1', 'kit', 'Old Kit House', 'signed', 50),
      letter('a1', 'ad', 'Zephyr Glass', 'signed', 60),
      letter('k2', 'kit', 'New Kit House', 'signed', 120),
      letter('a2', 'ad', 'Amber Clocks', 'signed', 130),
      letter('a3', 'ad', 'Zephyr Glass', 'signed', 200),
      letter('a4', 'ad', 'Refused House', 'refused', 210),
      letter('k3', 'kit', 'Refused Kit', 'refused', 220),
    )
    world.assets = [
      ...(world.assets ?? []),
      { id: 'academy-land', boughtWeek: 100, paidCents: 0, valueCents: 0 } as unknown as OwnedAsset,
      { id: 'academy-courts', boughtWeek: 150, paidCents: 0, valueCents: 0 } as unknown as OwnedAsset,
      { id: 'academy-building', boughtWeek: 200, paidCents: 0, valueCents: 0, readyWeek: 999 } as unknown as OwnedAsset,
    ]
    const mc = dynastyHandoverOf(world).motherCareer
    expect(mc.longestLayoff).toEqual({ weeks: 7, kind: 'shoulder strain' })
    expect(mc.hadMasseur).toBe(true)
    expect(mc.hadPsychologist).toBe(false)
    expect(mc.kitHouse).toBe('New Kit House')
    expect(mc.adHouses).toEqual(['Amber Clocks', 'Zephyr Glass'])
    expect(mc.academyStage, 'the building is still under construction – a contract is not a house').toBe('academy-courts')
  })

  it('(e) zero draws: the MAIN stream stands where it stood, written or not', () => {
    const a = unlocked('r54-s3-draws')
    const b = unlocked('r54-s3-draws')
    b.careerTotals.longestLayoff = { weeks: 99, kind: 'held', week: 0 } // b's record is never beaten
    const before = JSON.stringify(a.rngMain)
    for (const w of [a, b]) {
      hireMasseur(w, true)
      hireMasseur(w, false)
      hirePsychologist(w, true)
      sitOut(w, 5, 'calf strain')
    }
    expect(a.careerTotals.longestLayoff?.weeks).toBe(5)
    expect(b.careerTotals.longestLayoff?.weeks).toBe(99)
    expect(JSON.stringify(a.rngMain)).toBe(before)
    expect(JSON.stringify(b.rngMain)).toBe(before)
  })
})
