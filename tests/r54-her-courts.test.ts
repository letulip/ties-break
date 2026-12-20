// ROUND 54, STEP 8 – HER MOTHER'S COURTS (docs/specs/mother-echoes-2026-12.md §4.5, §4.5.1, §14).
//
// The reader (`herCourtsDiscount`, world/herCourts.ts) and the one place it is applied (`weeklyBillSplit`'s
// `courtShareOff`, charged by `phaseFinance` and quoted by `coachBilling`). The claims: zero without a
// dynasty, without an academy, with land alone and after the professional door; the measured share with
// courts or the building while she is a junior; the court row moves by exactly the share and the coach's
// labour does not move at all; a first-generation week is byte-identical; MAIN is untouched.
//
// Mutations run 19.12 (each reddened the named test, then reverted):
//   · `herCourtsShare` gains `'academy-land': 0.5`            → «land alone gives nothing»
//   · the `activeLadderOf(world) === 'wta'` line removed       → «after the professional door it is zero»
//   · `weeklyBillSplit` discounts `coachCents` too             → «the coach's labour row is byte-identical»
import { describe, expect, it } from 'vitest'
import { createWorld, type WorldState } from '../src/engine/world'
import { herCourtsDiscount, usesHerCourts } from '../src/engine/world/herCourts'
import { tickWeek } from '../src/engine/world/tick'
import { resumeMain } from '../src/engine/rng'
import { ECONOMY } from '../src/engine/economy'
import { TIERS } from '../src/engine/season/calendar'
import type { TierId } from '../src/engine/season/types'
import { weeklyBillSplit } from '../src/engine/coach'
import { coachBilling } from '../src/engine/world/coachMarket'
import { DEFAULT_PROFILE } from '../src/shared/protocol'
import { dynastyOf } from './helpers/dynastyHandover'

const SHARE = ECONOMY.dynasty.herCourtsShare
const SEED = 'r54-8'
const PROFILE = { ...DEFAULT_PROFILE, coachTier: 'middle' as const }

function daughter(stage: string | null): WorldState {
  return createWorld(SEED, PROFILE, 'c-r54-8', undefined, dynastyOf({ motherCareer: { ...dynastyOf().motherCareer, academyStage: stage } }))
}

/** Open the one-way door: a counting finish on a WTA-track tier, the evidence `activeLadderOf` reads. */
function throughTheDoor(world: WorldState): WorldState {
  const tier = (Object.keys(TIERS) as TierId[]).find((t) => TIERS[t].track === 'wta')!
  const finish = TIERS[tier].points.findIndex((p) => p > 0)
  world.bestFinishByTier[tier] = finish
  return world
}

/** Four weeks from creation (the first may bill nothing – a holiday, the off-season), every row they booked. */
function weekOf(world: WorldState) {
  const from = world.week
  const rng = resumeMain(world.rngMain)
  for (let i = 0; i < 4; i++) tickWeek(world, rng)
  const rows = world.events.filter((e) => e.week >= from)
  return {
    facility: rows.filter((e) => e.category === 'facility').map((e) => e.amountCents ?? 0),
    coaching: JSON.stringify(rows.filter((e) => e.category === 'coaching')),
  }
}

describe('r54 step 8 – the reader', () => {
  it('is zero with no dynasty, with no academy and with land alone', () => {
    expect(herCourtsDiscount(createWorld(SEED, PROFILE))).toBe(0)
    expect(herCourtsDiscount(daughter(null))).toBe(0)
    expect(herCourtsDiscount(daughter('academy-land')), 'land alone gives nothing – a plot is not a court').toBe(0)
  })

  it('is the measured share with courts or the building while she is a junior', () => {
    expect(usesHerCourts(daughter('academy-courts')), 'step 9 will make this her word; today it is yes').toBe(true)
    expect(herCourtsDiscount(daughter('academy-courts'))).toBe(SHARE['academy-courts'])
    expect(herCourtsDiscount(daughter('academy-building'))).toBe(SHARE['academy-building'])
    expect(SHARE['academy-courts']).toBeGreaterThan(0)
    expect(SHARE['academy-building']).toBeGreaterThanOrEqual(SHARE['academy-courts'])
    expect(SHARE['academy-building']).toBeLessThan(1)
  })

  it('after the professional door it is zero', () => {
    expect(herCourtsDiscount(throughTheDoor(daughter('academy-courts')))).toBe(0)
    expect(herCourtsDiscount(throughTheDoor(daughter('academy-building')))).toBe(0)
  })
})

describe('r54 step 8 – the week', () => {
  it('the facility row is the undiscounted row × (1 − share) to the cent; the coach\'s labour row is byte-identical', () => {
    const control = weekOf(daughter(null))
    for (const stage of ['academy-courts', 'academy-building'] as const) {
      const arm = weekOf(daughter(stage))
      expect(control.facility.filter((c) => c < 0).length, 'the control weeks bill a court').toBeGreaterThan(0)
      expect(arm.facility).toEqual(control.facility.map((c) => -Math.round(-c * (1 - SHARE[stage]))))
      expect(arm.facility[0], 'and it is visibly smaller').toBeGreaterThan(control.facility[0])
      expect(control.coaching.length, 'the control week bills a coach').toBeGreaterThan(2)
      expect(arm.coaching).toBe(control.coaching)
    }
    const land = weekOf(daughter('academy-land'))
    expect(land.facility).toEqual(control.facility)
  })

  it('MAIN is untouched: the discounted week taps the same draws as the control', () => {
    const a = daughter(null)
    const b = daughter('academy-building')
    for (let i = 0; i < 6; i++) {
      tickWeek(a, resumeMain(a.rngMain))
      tickWeek(b, resumeMain(b.rngMain))
    }
    expect(b.rngMain).toEqual(a.rngMain)
    expect(b.fundsCents, 'the arm is live – six weeks of courts saved').toBeGreaterThan(a.fundsCents)
  })

  it('a first-generation week is byte-identical, even with the share turned absurd', () => {
    const a = createWorld(SEED, PROFILE)
    const b = createWorld(SEED, PROFILE)
    tickWeek(a, resumeMain(a.rngMain))
    const shares = SHARE as unknown as Record<string, number>
    const saved = { ...shares }
    try {
      shares['academy-courts'] = 0.99
      shares['academy-building'] = 0.99
      shares['academy-land'] = 0.99
      tickWeek(b, resumeMain(b.rngMain))
    } finally {
      delete shares['academy-land']
      Object.assign(shares, saved)
    }
    expect(JSON.stringify(b)).toBe(JSON.stringify(a))
  })

  it('the split at zero is the shipped split, and the quote carries the share only when it is non-zero', () => {
    const input = { rateCents: 50_00, ageYears: 14, tier: 'middle' as const, plan: createWorld(SEED).plan, background: 'middle' as const }
    expect(weeklyBillSplit({ ...input, courtShareOff: 0 })).toEqual(weeklyBillSplit(input))
    const off = weeklyBillSplit({ ...input, courtShareOff: 0.5 })
    expect(off.coachCents).toBe(weeklyBillSplit(input).coachCents)
    expect(off.coachCents + off.facilityCents).toBe(off.totalCents)
    expect('herCourtsPct' in coachBilling(daughter(null)), 'absent when zero – the wire is byte-identical').toBe(false)
    expect('herCourtsPct' in coachBilling(createWorld(SEED, PROFILE))).toBe(false)
    const quoted = coachBilling(daughter('academy-courts'))
    expect(quoted.herCourtsPct).toBe(Math.round(SHARE['academy-courts'] * 100))
    expect(quoted.split.totalCents).toBe(quoted.split.coachCents + quoted.split.facilityCents)
    expect(quoted.split.facilityCents).toBeLessThan(coachBilling(daughter(null)).split.facilityCents)
    expect(quoted.split.coachCents).toBe(coachBilling(daughter(null)).split.coachCents)
  })
})
