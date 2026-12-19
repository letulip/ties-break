// ⭐ ROUND 54, STEP 8 – HER MOTHER'S COURTS (docs/specs/mother-echoes-2026-12.md §4.5, variant В, §14).
//
// The family academy does NOT cross to the daughter as an asset – his 05.10 «не продана, а не основана»
// still holds for the asset and its income, and the $288k inheritance ceiling is untouched. What
// crosses is that they are «её корты»: while the daughter is a junior, the COURT half of the weekly
// training bill is smaller by a measured share. The coach's labour and travel are never touched.
//
// ⚠ LAND IS NOT A COURT. `academy-land` alone gives nothing: a plot with no courts on it is nowhere to
// train, so the share starts at `academy-courts`. `ECONOMY.dynasty.herCourtsShare` has no land key.
//
// ⚠ ZERO DRAWS, NOTHING PERSISTED. A pure read of the dynasty block and the ladder; the schema stays v96.
import { ECONOMY } from '../economy'
import { activeLadderOf } from './ladder'
import type { WorldState } from './state'

/** THE SEAM for step 9's «её слово» (his 19.12: «я не хочу в твоей академии учиться, я хочу пройти путь
 *  сама»). Today the family always uses her mother's courts; step 9 makes this her answer. Do not add a
 *  persisted field here – the schema is closed at v96. */
export function usesHerCourts(_world: WorldState): boolean {
  return true
}

/** The share (0..1) taken off the COURT half of this week's training bill – 0 for a first-generation
 *  career, a mother with no academy or only its land, a daughter past the door to the professional
 *  table (`activeLadderOf === 'wta'`, a one-way door), or a family that does not use the courts. */
export function herCourtsDiscount(world: WorldState): number {
  const stage = world.dynasty?.motherCareer.academyStage ?? null
  if (stage === null) return 0
  const shares: Readonly<Record<string, number>> = ECONOMY.dynasty.herCourtsShare
  const share = shares[stage] ?? 0
  if (share <= 0) return 0
  if (activeLadderOf(world) === 'wta') return 0
  if (!usesHerCourts(world)) return 0
  return share
}
