// ROUND 54 STEP 5 (19.12, docs/specs/mother-echoes-2026-12.md §1 and §4.3) – A SPECIALIST WHO WORKED WITH HER SAYS SO – TO HER.
//
// ⚠ THE LAW OF THE STEP (owner, 19.12: «он же игроку говорит, а игрок – это мама и есть»): the player is the parent, and in
// generation 2 that parent IS the successful mother. The staff does NOT carry over (twenty years passed) – the person is NEW
// to the daughter's career – but he «присоединяется и вспоминает»: the line is addressed to the PARENT and speaks of the
// daughter in the third person. For a coach the mark also starts the pair's chemistry one band warmer (the famous name's own
// lever, `COACH_PEDIGREE.chemistryStartPhase`, not a second constant); the weekly gain is NOT accelerated.
//
// THE ONE COACH is a fact of the SEED, like `coachPedigree`: one draw on `${seed}:coach:mother:pick` over the roster's slot ids
// (`ECONOMY.coach.roster[].portrait` – the ids `buildCoachRoster` gives every coach, constant for the whole career and
// untouched by hires, age or any choice). Re-derived at every call site, persists nothing, zero MAIN draws. A LEAF: types and
// two leaves only (tests/import-cycles.test.ts). The masseur and the psychologist are SEATS, not individuals, so no draw: the
// flags on `dynasty.motherCareer` decide, for the whole career.
import { ECONOMY } from '../economy'
import { rngFromSeed } from '../rng'
import type { WorldState } from './state'

/** DRAFT copy (invariant 4), EN and RU together (the seats' two lines live in SupportStaffTab.vue through `t`); addressed to the parent, no pronoun for the coach (R15-7). */
export const MOTHER_COACH_LINE = 'We worked together for years – I would be glad to work with your daughter.'

type Dyn = Pick<WorldState, 'dynasty' | 'seed'>

/** a professional career – the pro shelves or a WTA rank – and not a junior or college cabinet alone */
function hadProCareer(world: Pick<WorldState, 'dynasty'>): boolean {
  const d = world.dynasty
  if (d === null || d === undefined) return false
  return d.motherCareer.proTitles > 0 || d.motherCareer.bestRank !== null
}

/** the ONE roster slot of this market her mother worked with, or null (no dynasty / no professional career) */
export function workedWithHerCoachId(world: Dyn): string | null {
  if (!hadProCareer(world)) return null
  const ids = ECONOMY.coach.roster.map((s) => s.portrait)
  const rng = rngFromSeed(`${world.seed}:coach:mother:pick`)
  return ids[Math.min(ids.length - 1, Math.floor(rng() * ids.length))]
}

export function workedWithHer(world: Dyn, coachId: string): boolean {
  return workedWithHerCoachId(world) === coachId
}

/** the seats' flags, or null when neither fires – the snapshot key is ABSENT then (D-07's census) */
export function motherSeats(world: Pick<WorldState, 'dynasty'>): { masseur: boolean; psychologist: boolean } | null {
  const d = world.dynasty
  if (d === null || d === undefined) return null
  const { hadMasseur, hadPsychologist } = d.motherCareer
  return hadMasseur || hadPsychologist ? { masseur: hadMasseur, psychologist: hadPsychologist } : null
}
