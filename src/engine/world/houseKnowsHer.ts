// ROUND 54 STEP 6 (19.12, docs/specs/mother-echoes-2026-12.md §1 and §4.4) – A HOUSE THAT WORKED WITH
// HER RECOGNISES HER WHEN IT WRITES ABOUT HER DAUGHTER.
//
// ⚠ THE LAW OF THE STEP (owner, 19.12): the player is the parent and the manager, and in generation 2
// that parent IS the successful mother – the houses wrote to her before and write to her now. So the
// letter speaks to HER, about the daughter in the third person. The brand itself does NOT carry
// («бренд не переносится»): money and terms are exactly those of any letter of that house, and this
// predicate decides one thing only – whether one extra sentence of recognition is printed.
//
// A LEAF, on purpose: `snapshot.ts` imports it and it imports nothing but types, so no cycle can form
// (tests/import-cycles.test.ts). PURE: no draw, nothing persisted. The reader of `kitHouse` / `adHouses`
// is the screen's `knowsHer` stamp on the offer VIEW, never a field on the stored offer.
import type { Offer } from '../../shared/protocol'
import type { AdOfferTerms, KitOfferTerms } from '../../shared/protocol'
import type { WorldState } from './state'

export function houseKnowsHer(world: Pick<WorldState, 'dynasty'>, offer: Pick<Offer, 'kind' | 'terms'>): boolean {
  const d = world.dynasty
  if (d === null || d === undefined) return false
  if (offer.kind === 'kit') return d.motherCareer.kitHouse !== null && (offer.terms as KitOfferTerms).brand === d.motherCareer.kitHouse
  if (offer.kind === 'ad') return d.motherCareer.adHouses.includes((offer.terms as AdOfferTerms).brand)
  return false
}
