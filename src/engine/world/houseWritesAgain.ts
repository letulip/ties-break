// ROUND 54 STEP 7 (19.12, docs/specs/mother-echoes-2026-12.md §4.6) – A HOUSE THAT WAS REFUSED WRITES AGAIN, AND THE
// LETTER SAYS SO. The return itself is near-certain (measured: 77 % of refusals, §6.1), so this is not a memory – it is
// the marker that makes the letter point at HER new result. PURE: it reads `offers`, `trophiesByTier` and the season
// history, rolls nothing and stores nothing; its only product is the optional `AdOfferTerms.returnAfter` the raise
// site writes. ⚠ It adds NOTHING to the offer – no «refuse to get more» lever.
//
// «A NEW BEST RANK SINCE WEEK W» has no per-week history to read (18.09's «no persisted rank history» stands), so it
// is answered from what IS persisted: her best WTA season CLOSE up to the refusal week against her best WTA rank now
// (`bestRankOn`, which adds the live rank). A career with no closed season by W and any rank today counts as improved
// (spec §6.1's method). Known blind spot: a live rank held at W that closes unchanged later reads as «new».
import type { AdOfferTerms } from '../../shared/protocol'
import type { WorldState } from './state'
import { bestRankOn, bestSeasonClose } from './ladder'

/** «Within the last two seasons» – the owner's window, in weeks. */
export const RETURN_WINDOW_WEEKS = 104

export function returnAfterFor(world: WorldState, brand: string): AdOfferTerms['returnAfter'] {
  let refusedWeek: number | null = null
  for (const o of world.offers) {
    if (o.kind !== 'ad' || o.state !== 'refused' || o.decidedWeek === undefined) continue
    if ((o.terms as AdOfferTerms).brand !== brand) continue
    if (world.week - o.decidedWeek > RETURN_WINDOW_WEEKS) continue
    if (refusedWeek === null || o.decidedWeek > refusedWeek) refusedWeek = o.decidedWeek
  }
  if (refusedWeek === null) return undefined
  const since = refusedWeek
  const titled = Object.values(world.trophiesByTier ?? {}).some((t) => t.titles.some((w) => w > since))
  if (titled) return { refusedWeek, result: 'title' }
  const now = bestRankOn(world, 'wta')
  const before = bestSeasonClose(world, 'wta', since)?.rank ?? null
  if (now !== null && (before === null || now < before)) return { refusedWeek, result: 'rank' }
  return undefined
}
