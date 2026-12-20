// ROUND 54 STEP 7 (19.12, docs/specs/mother-echoes-2026-12.md §4.6) – A REFUSED HOUSE WRITES AGAIN AND SAYS SO.
// The engine decides (`terms.returnAfter`, written at the raise site only); what is pinned: when it appears, that it
// adds nothing to the offer, and that it rolls nothing (input-independence – refusing never re-rolls the world's dice).
//
// MUTATIONS watched fail before this was believed: dropping the 104-week bound reddens (e); counting `expired` as
// refused reddens (d); the marker written with a different cheque reddens (g).
import { describe, it, expect } from 'vitest'
import { createWorld, recomputeKidRank, tickWeek, KID_ID, type WorldState } from '../src/engine/world'
import { resumeMain } from '../src/engine/rng'
import { adWritesAt } from '../src/engine/offers'
import { ECONOMY } from '../src/engine/economy'
import { reviewAdOffer, declineOffer } from '../src/engine/world/sponsors'
import { returnAfterFor, RETURN_WINDOW_WEEKS } from '../src/engine/world/houseWritesAgain'
import { DEFAULT_PROFILE, type AdOfferTerms, type Offer, type SeasonHistoryEntry } from '../src/shared/protocol'
import { kidAgeYears } from '../src/engine/world'

const AD = ECONOMY.advertising
const SEED = 'r54-7'
const ads = (w: WorldState): Offer[] => w.offers.filter((o) => o.kind === 'ad')

function probeWorld(week: number): WorldState {
  const world = createWorld(SEED, { ...DEFAULT_PROFILE, coachTier: 'self' })
  world.week = week
  world.results.push({ playerId: KID_ID, week, points: 100, tier: 'w100' })
  world.kidRankWta = 150
  return world
}
function firstRoll(from: number): number {
  for (let w = from; w < from + 400; w++) if (adWritesAt(SEED, w, AD.offerChance, 'watches')) return w
  throw new Error('no watches roll')
}
function season(index: number, endRank: number): SeasonHistoryEntry {
  return {
    seasonIndex: index, endRank: 40, points: 0, wins: 0, losses: 0,
    byTrack: { domestic: { points: 0, wins: 0, losses: 0 }, itf: { points: 0, wins: 0, losses: 0 }, wta: { endRank, points: 0, wins: 0, losses: 0 } },
    fundsDeltaCents: 0, endFundsCents: 0,
  }
}

const NOW = firstRoll(400)
/** The house that will write at NOW – read off a dry run, so the refusal planted below is the SAME house's. */
const BRAND = (() => {
  const w = probeWorld(NOW)
  reviewAdOffer(w)
  const l = ads(w).find((o) => (o.terms as AdOfferTerms).category === 'watches')
  if (!l) throw new Error('dry run wrote nothing')
  return (l.terms as AdOfferTerms).brand
})()

type Arm = { state?: 'refused' | 'expired'; decided?: number; brand?: string; title?: number; closed?: Array<[number, number]> }
/** One world at NOW with a planted old letter, then the raise; returns the new watches letter. */
function raise(arm: Arm): { world: WorldState; letter: Offer } {
  const world = probeWorld(NOW)
  if (arm.state) {
    world.offers.push({
      id: 'ad-old', kind: 'ad', week: (arm.decided ?? 0) - 4, deadlineWeek: arm.decided ?? 0, state: arm.state, decidedWeek: arm.decided,
      terms: { brand: arm.brand ?? BRAND, category: 'watches', cashCents: 1, termWeeks: 52 },
    } as unknown as Offer)
  }
  if (arm.title !== undefined) world.trophiesByTier.local.titles.push(arm.title)
  for (const [i, r] of arm.closed ?? []) world.seasonHistory.push(season(i, r))
  reviewAdOffer(world)
  const letter = ads(world).find((o) => o.id !== 'ad-old' && (o.terms as AdOfferTerms).category === 'watches')
  if (!letter) throw new Error('nothing raised')
  return { world, letter }
}
const marker = (a: Arm) => (raise(a).letter.terms as AdOfferTerms).returnAfter
const REFUSED = NOW - 20

describe('a refused house writes again with a marker', () => {
  it('(a) refused + a title since -> title, carrying the refusal week', () => {
    expect(marker({ state: 'refused', decided: REFUSED, title: REFUSED + 5 })).toEqual({ refusedWeek: REFUSED, result: 'title' })
  })
  it('(a2) a title won BEFORE the refusal is not new', () => {
    expect(marker({ state: 'refused', decided: REFUSED, title: REFUSED - 1, closed: [[1, 100]] })).toBeUndefined()
  })
  it('(b) refused + only a better rank -> rank', () => {
    expect(marker({ state: 'refused', decided: REFUSED, closed: [[3, 200]] })).toEqual({ refusedWeek: REFUSED, result: 'rank' })
  })
  it('(b2) title wins over rank when both are true', () => {
    expect(marker({ state: 'refused', decided: REFUSED, title: REFUSED + 1, closed: [[3, 200]] })?.result).toBe('title')
  })
  it('(c) refused + no new result -> absent', () => {
    expect(marker({ state: 'refused', decided: REFUSED, closed: [[3, 100]] })).toBeUndefined()
  })
  it('(d) EXPIRED is not a refusal, title or not -> absent', () => {
    expect(marker({ state: 'expired', decided: REFUSED, title: REFUSED + 5 })).toBeUndefined()
  })
  it('(e) a refusal older than 104 weeks -> absent; exactly 104 still counts', () => {
    expect(marker({ state: 'refused', decided: NOW - RETURN_WINDOW_WEEKS - 1, title: NOW - 5 })).toBeUndefined()
    expect(marker({ state: 'refused', decided: NOW - RETURN_WINDOW_WEEKS, title: NOW - 5 })?.result).toBe('title')
  })
  it('(f) another house\'s refusal does not count', () => {
    expect(marker({ state: 'refused', decided: REFUSED, title: REFUSED + 5, brand: 'Some Other House' })).toBeUndefined()
  })
  it('the most recent refusal names the week', () => {
    const { world } = raise({ state: 'refused', decided: REFUSED - 30 })
    world.offers.push({ id: 'ad-newer', kind: 'ad', week: 1, deadlineWeek: 2, state: 'refused', decidedWeek: REFUSED, terms: { brand: BRAND, category: 'drinks' } } as unknown as Offer)
    world.trophiesByTier.local.titles.push(REFUSED + 2)
    expect(returnAfterFor(world, BRAND)).toEqual({ refusedWeek: REFUSED, result: 'title' })
  })
})

describe('the marker adds nothing to the letter', () => {
  it('(g) cheque, term, shoot weeks and deadline are byte-identical to the same letter with the marker suppressed', () => {
    const withMarker = raise({ state: 'refused', decided: REFUSED, title: REFUSED + 5 }).letter
    const without = raise({ state: 'expired', decided: REFUSED, title: REFUSED + 5 }).letter
    const a = raise({ state: 'refused', decided: REFUSED, title: REFUSED + 5 })
    const b = raise({ state: 'expired', decided: REFUSED, title: REFUSED + 5 })
    expect(a.world.rngMain, 'the marker rolls nothing on MAIN').toEqual(b.world.rngMain)
    expect((withMarker.terms as AdOfferTerms).returnAfter).toBeDefined()
    expect((without.terms as AdOfferTerms).returnAfter).toBeUndefined()
    const strip = (o: Offer) => JSON.stringify({ ...o, terms: { ...o.terms, returnAfter: undefined } })
    expect(strip(withMarker)).toBe(strip(without))
    const t = withMarker.terms as AdOfferTerms
    expect([t.cashCents, t.termWeeks, withMarker.deadlineWeek]).toEqual([(without.terms as AdOfferTerms).cashCents, (without.terms as AdOfferTerms).termWeeks, without.deadlineWeek])
  })
})

describe('the permanent law: refusing never re-rolls the world', () => {
  it('(h) a career refusing every ad letter and one letting them expire tap the same MAIN and see the same arrivals', () => {
    const build = () => {
      const world = createWorld(SEED, { ...DEFAULT_PROFILE, coachTier: 'self' })
      const rng = resumeMain(world.rngMain)
      while (kidAgeYears(world.week, world.profile.birthMonth, world.profile.birthDay) < AD.junior.untilAgeYears) tickWeek(world, rng)
      world.results.push({ playerId: KID_ID, week: world.week, points: 400, tier: 'w100' })
      world.onRampCleared = { itf: true, wta: true }
      recomputeKidRank(world)
      return { world, rng }
    }
    const refuser = build()
    const sleeper = build()
    for (let i = 0; i < 5 * 52; i++) {
      tickWeek(refuser.world, refuser.rng)
      tickWeek(sleeper.world, sleeper.rng)
      for (const o of refuser.world.offers.filter((x) => x.kind === 'ad' && x.state === 'open')) declineOffer(refuser.world, o.id)
    }
    const arrivals = (w: WorldState) => ads(w).map((o) => [o.id, o.week, (o.terms as AdOfferTerms).brand, (o.terms as AdOfferTerms).category, (o.terms as AdOfferTerms).cashCents])
    expect(arrivals(refuser.world).length, 'letters really arrived').toBeGreaterThan(3)
    expect(ads(refuser.world).some((o) => o.state === 'refused'), 'the refuser really refused').toBe(true)
    expect(refuser.world.rngMain).toEqual(sleeper.world.rngMain)
    expect(arrivals(refuser.world)).toEqual(arrivals(sleeper.world))
    // The bare career raises too few repeats for the marker to fire naturally; the marker's own purity is (g)'s, below.
  })
})
