// ROUND 54 STEP 6 (19.12) – A HOUSE THAT WORKED WITH HER RECOGNISES HER. The predicate is the engine's;
// the sheet only prints. What is pinned: who it is true for, that the VIEW carries the stamp and the
// stored offer does not, and that the letter's terms are byte-identical either way.
import { describe, it, expect } from 'vitest'
import { createWorld } from '../src/engine/world'
import { assembleInbox } from '../src/engine/world/snapshot'
import { houseKnowsHer } from '../src/engine/world/houseKnowsHer'
import { DEFAULT_PROFILE, type Offer } from '../src/shared/protocol'
import { dynastyOf } from './helpers/dynastyHandover'

const career = { ...dynastyOf().motherCareer }
const kit = (brand: string) => ({ id: `k-${brand}`, kind: 'kit', week: 10, deadlineWeek: 14, state: 'open', terms: { brand, seasons: 1 } }) as unknown as Offer
const ad = (brand: string) => ({ id: `a-${brand}`, kind: 'ad', week: 10, deadlineWeek: 14, state: 'open', terms: { brand, cashCents: 100 } }) as unknown as Offer
const heir = (over: Partial<typeof career>) =>
  createWorld('r54-6', DEFAULT_PROFILE, 'c-a', undefined, dynastyOf({ motherCareer: { ...career, ...over } }))

describe('houseKnowsHer', () => {
  const w = heir({ kitHouse: 'Meridian Sport', adHouses: ['Aurelia', 'Netrally Distribution'] })
  it('is true for the mother\'s own kit house and her own ad houses', () => {
    expect(houseKnowsHer(w, kit('Meridian Sport'))).toBe(true)
    expect(houseKnowsHer(w, ad('Aurelia'))).toBe(true)
    expect(houseKnowsHer(w, ad('Netrally Distribution'))).toBe(true)
  })
  it('is false for another house, and a kit house is not an ad house', () => {
    expect(houseKnowsHer(w, kit('Baseline Athletic'))).toBe(false)
    expect(houseKnowsHer(w, ad('Play Beyond'))).toBe(false)
    expect(houseKnowsHer(w, ad('Meridian Sport'))).toBe(false)
  })
  it('is false with no dynasty and for a generation-2 career begun before v96 (all-default motherCareer)', () => {
    const first = createWorld('r54-6-first')
    expect(first.dynasty).toBeNull()
    expect(houseKnowsHer(first, kit('Meridian Sport'))).toBe(false)
    const old = heir({})
    expect(houseKnowsHer(old, kit('Meridian Sport'))).toBe(false)
    expect(houseKnowsHer(old, ad('Aurelia'))).toBe(false)
  })
})

describe('the stamp lives on the view only', () => {
  it('assembleInbox stamps knowsHer; the stored offers and every term are untouched', () => {
    const w = heir({ kitHouse: 'Meridian Sport', adHouses: ['Aurelia'] })
    w.offers = [kit('Meridian Sport'), kit('Baseline Athletic'), ad('Aurelia')]
    const before = JSON.stringify(w.offers)
    const view = assembleInbox(w)
    expect(view.map((o) => o.knowsHer === true)).toEqual([true, false, true])
    expect('knowsHer' in view[1]!).toBe(false)
    expect(JSON.stringify(w.offers)).toBe(before)
    expect(JSON.stringify(view.map((o) => o.terms))).toBe(JSON.stringify(w.offers.map((o) => o.terms)))
    expect(JSON.stringify(view.map(({ knowsHer: _k, ...rest }) => rest))).toBe(before)
  })
  it('a first-generation career\'s wire is byte-identical to the stored list', () => {
    const w = createWorld('r54-6-first2')
    w.offers = [kit('Meridian Sport')]
    expect(JSON.stringify(assembleInbox(w))).toBe(JSON.stringify(w.offers))
  })
})
