// ROUND 54 STEP 5 (19.12) – A SPECIALIST WHO WORKED WITH HER SAYS SO – TO HER (docs/specs/mother-echoes-2026-12.md §4.3).
// Pinned: the ONE coach of the market carries the mark, stable for the whole career and independent of any choice; nobody
// without a professional mother does; the warm start applies once and never stacks with the famous name's own; the dice
// are not touched; the seats' flags follow the mother's facts exactly.
import { describe, it, expect } from 'vitest'
import { createWorld, toSnapshot, type WorldState } from '../src/engine/world'
import { coachMarket } from '../src/engine/world/coachMarket'
import { tickWeek } from '../src/engine/world/tick'
import { MOTHER_COACH_LINE, motherSeats, workedWithHer, workedWithHerCoachId } from '../src/engine/world/workedWithHer'
import { coachPedigree } from '../src/engine/coachPedigree'
import { ECONOMY } from '../src/engine/economy'
import { rngFromSeed } from '../src/engine/rng'
import { DEFAULT_PROFILE } from '../src/shared/protocol'
import { dynastyOf } from './helpers/dynastyHandover'

type Career = ReturnType<typeof dynastyOf>['motherCareer']
const PRO: Career = { ...dynastyOf().motherCareer, proTitles: 3, titles: 3, bestRank: 12 }
const heir = (seed: string, over: Partial<Career> = {}, tier: 'self' | 'budget' | 'middle' | 'elite' = 'self'): WorldState =>
  createWorld(seed, { ...DEFAULT_PROFILE, coachTier: tier }, 'c-a', undefined, dynastyOf({ motherCareer: { ...PRO, ...over } }))
const marked = (w: WorldState): string[] => coachMarket(w).filter((r) => r.motherLine !== undefined).map((r) => r.id)

describe('the one coach who worked with her mother', () => {
  it('exactly one coach of the market carries the mark and the line, on a mother with a professional career', () => {
    for (const seed of ['r54-5-a', 'r54-5-b', 'r54-5-c', 'r54-5-d']) {
      const w = heir(seed)
      const ids = marked(w)
      expect(ids, seed).toHaveLength(1)
      expect(ids[0]).toBe(workedWithHerCoachId(w))
      expect(coachMarket(w).find((r) => r.id === ids[0])!.motherLine).toBe(MOTHER_COACH_LINE)
    }
  })

  it('it is the SAME coach at week 1, at week 200 and after a hire – a fact of the seed, not of a choice', () => {
    const w = heir('r54-5-stable')
    const first = marked(w)
    w.week = 200
    expect(marked(w)).toEqual(first)
    w.coachId = first[0]
    expect(marked(w)).toEqual(first)
    w.coachId = coachMarket(w).find((r) => r.id !== first[0])!.id
    expect(marked(w)).toEqual(first)
    // and across seeds the pick moves, so it is a draw and not a constant
    const picks = new Set(Array.from({ length: 24 }, (_, i) => workedWithHerCoachId(heir(`r54-5-spread-${i}`))))
    expect(picks.size).toBeGreaterThan(3)
    expect([...picks].every((id) => ECONOMY.coach.roster.some((s) => s.portrait === id))).toBe(true)
  })

  it('nobody carries it without a dynasty, with a mother who had no professional career, or for a pre-v96 daughter', () => {
    expect(marked(createWorld('r54-5-first'))).toEqual([])
    expect(marked(heir('r54-5-none', { proTitles: 0, bestRank: null }))).toEqual([])
    // a pre-v96 daughter carries the migration's empty answers (the default block): nothing fires
    expect(marked(createWorld('r54-5-old', DEFAULT_PROFILE, 'c-a', undefined, dynastyOf()))).toEqual([])
    // either leg of the condition is enough on its own
    expect(marked(heir('r54-5-rank', { proTitles: 0, bestRank: 40 }))).toHaveLength(1)
    expect(marked(heir('r54-5-titles', { proTitles: 1, bestRank: null }))).toHaveLength(1)
  })

  it('workedWithHer is false for any id but the picked one', () => {
    const w = heir('r54-5-pred')
    const ids = ECONOMY.coach.roster.map((s) => s.portrait)
    expect(ids.filter((id) => workedWithHer(w, id))).toEqual([workedWithHerCoachId(w)])
  })
})

describe('the warm start', () => {
  const firstWeek = (w: WorldState, id: string): { phase: number; chem: number } => {
    w.coachId = id
    tickWeek(w, rngFromSeed('r54-5-tick'))
    return w.coachPairs[id]
  }
  it('a pair with no row starts one band warmer with the mark than without it – the same dice either way', () => {
    const on = heir('r54-5-warm')
    const id = workedWithHerCoachId(on)!
    const off = heir('r54-5-warm', { proTitles: 0, bestRank: null })
    const a = firstWeek(on, id)
    const b = firstWeek(off, id)
    expect(a.phase).toBeGreaterThan(b.phase)
  })

  it('applies ONCE: a second hire after a release keeps the row it had', () => {
    const w = heir('r54-5-once')
    const id = workedWithHerCoachId(w)!
    firstWeek(w, id)
    w.coachPairs[id] = { ...w.coachPairs[id], phase: -0.6, chem: -2 }
    w.coachId = null
    tickWeek(w, rngFromSeed('r54-5-gap'))
    firstWeek(w, id)
    expect(w.coachPairs[id].phase, 'the old row carried on, not a fresh warm one').toBeLessThan(0)
  })

  it('a famous name with the chemistry trade AND the mark starts at ONE band, not two', () => {
    let found: { seed: string; id: string } | null = null
    for (let i = 0; i < 6000 && !found; i++) {
      const seed = `r54-5-fame-${i}`
      const id = workedWithHerCoachId(heir(seed))!
      if (coachPedigree(seed, id, ECONOMY.coach.roster.find((s) => s.portrait === id)!.tier)?.trade === 'chemistry') found = { seed, id }
    }
    expect(found, 'a seed whose marked coach is also a chemistry name').not.toBeNull()
    const on = heir(found!.seed, {}, 'elite')
    const off = heir(found!.seed, { proTitles: 0, bestRank: null }, 'elite')
    expect(firstWeek(on, found!.id)).toEqual(firstWeek(off, found!.id))
  })
})

describe('the dice are not touched', () => {
  it('the MAIN stream sits at the same position with the mark on and off, ten weeks in', () => {
    const next = (over: Partial<Career>): number => {
      const w = heir('r54-5-main', over)
      w.coachId = workedWithHerCoachId(heir('r54-5-main'))
      const main = rngFromSeed('r54-5-main-stream')
      for (let i = 0; i < 10; i++) tickWeek(w, main)
      return main()
    }
    expect(next({})).toBe(next({ proTitles: 0, bestRank: null }))
  })
})

describe('the seats', () => {
  it('follow hadMasseur / hadPsychologist exactly, and the snapshot key is absent when neither fires', () => {
    for (const [hadMasseur, hadPsychologist] of [[true, false], [false, true], [true, true], [false, false]] as const) {
      const w = heir('r54-5-seats', { hadMasseur, hadPsychologist })
      expect(motherSeats(w)).toEqual(hadMasseur || hadPsychologist ? { masseur: hadMasseur, psychologist: hadPsychologist } : null)
      const snap = toSnapshot(w)
      if (hadMasseur || hadPsychologist) expect(snap.motherSeats).toEqual({ masseur: hadMasseur, psychologist: hadPsychologist })
      else expect('motherSeats' in snap).toBe(false)
    }
    expect('motherSeats' in toSnapshot(createWorld('r54-5-seat-first'))).toBe(false)
  })
})
