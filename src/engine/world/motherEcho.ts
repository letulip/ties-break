// ⭐ ROUND 54 · STEP 4 – THE PAPERS COMPARE HER WITH HER MOTHER (docs/specs/mother-echoes-2026-12.md §4.2).
//
// FOUR OCCASIONS, EACH A READ OF FACTS THE WORLD ALREADY HOLDS: she passes her mother's best rank; her first professional title / first Slam when the mother had them; a long layoff of her own at
// its onset while the mother had one; her return from a long layoff. Each writes ONE kept news row through `fireMilestone` – the feed her own milestones already use, so there is no second one.
//
// ⚠ THE VOICE: the papers speak to the PUBLIC, so «her mother» in the third person is right HERE (spec §1). Every string is a DRAFT, EN + RU together, for his reading; none names the mother.
// ⚠ GATES (all of them, for every row): a dynasty record, a mother the press knew (`lineageLicensed`), and her own standing not `quiet` – nobody writes about an unknown family.
// ⚠ THE WORDS SAY «MONTHS», NEVER «A YEAR»: the longest layoff in 180 measured careers is 22 weeks (spec §6).
// ⚠ NO BONUS FOR ANYTHING: words only. A layoff's length is never changed here.
// ⚠ RNG: the VARIANT is a purpose-scoped sub-stream derived at the call site (`${seed}:echo:<occasion>:${week}`), never MAIN, nothing persisted – a player's choice cannot re-roll the world's dice,
// and the frozen MAIN capture cannot see this file. Idempotence is the milestone key (`fireMilestone` returns when the feed already holds it; `keep: true` rows survive the 400-row prune).
import { cp, type CopyRef } from '../../shared/i18n'
import { weekYear } from '../../shared/dates'
import { ECONOMY } from '../economy'
import { pickInt, rngFromSeed } from '../rng'
import { TIERS } from '../season/calendar'
import type { TierId } from '../season/types'
import { fireMilestone } from './milestones'
import { herBestRankPassedMother, lineageLicensed, newsStandingOf } from './spotlight'
import type { WorldState } from './state'

/** the three gates every echo row passes */
function pressIsWatching(world: WorldState): boolean {
  return world.dynasty !== null && lineageLicensed(world) && newsStandingOf(world) !== 'quiet'
}

const PASSED_RANK: readonly CopyRef[] = [
  cp`Past her mother's best – the rankings now have her ahead of where her mother ever stood.`,
  cp`She has gone past her mother's best ranking. The papers do the arithmetic and print it.`,
  cp`Her mother's best ranking is behind her now. The family name has not stood this high before.`,
]
const FIRST_PRO_TITLE: readonly CopyRef[] = [
  cp`Her first professional title – her mother won some of those, and the papers remember it.`,
  cp`A first professional trophy for her, and the papers go looking for her mother's in the archive.`,
  cp`First professional title: the family cabinet gets a second shelf.`,
]
const FIRST_SLAM: readonly CopyRef[] = [
  cp`Her first Grand Slam title – her mother held some of those, and the papers put the two side by side.`,
  cp`A Slam trophy of her own now. Her mother has some in the cabinet, and the papers say so.`,
  cp`A first Grand Slam title for her. Her mother knows the feeling, the papers note.`,
]
const LAYOFF_ONSET_TOO: readonly CopyRef[] = [
  cp`A long layoff ahead – months, by the look of it. Her mother came back from one of those, too.`,
  cp`The doctors talk of months. The papers recall that her mother went through a layoff like it, and came back.`,
  cp`Months out, then. Her mother had a long layoff of her own, and the papers say so.`,
]
const RETURN_PLAIN: readonly CopyRef[] = [
  cp`Back after months out – the papers are glad to have her on court again.`,
  cp`Her layoff is over. After months away she is back, and the draw sheets have her name again.`,
  cp`Months of rehab behind her, and she is back in the entry lists.`,
]
const RETURN_TOO: readonly CopyRef[] = [
  cp`Back after months out, as her mother once was. The papers say the family knows the way back.`,
  cp`She is back from a long layoff. Her mother made the same trip once, and the papers say so.`,
  cp`Months out, and now back – her mother came back from one like it, the papers recall.`,
]

/** THE ONE WRITER: pick a variant on its own sub-stream and write one kept news row. */
function write(world: WorldState, occasion: string, key: string, pool: readonly CopyRef[]): void {
  const rng = rngFromSeed(`${world.seed}:echo:${occasion}:${world.week}`)
  const ref = pool[pickInt(rng, 0, pool.length - 1)]
  fireMilestone(world, key, ref.k, ref)
}

/** Occasion 1 – the week her own best WTA rank becomes strictly better than her mother's. Called from `recomputeRankAndMilestones`. */
export function markMotherEchoRank(world: WorldState): void {
  if (world.dynasty === null || world.dynasty.motherCareer.bestRank === null) return
  if (world.events.some((e) => e.milestoneKey === 'r54-echo-passed-rank')) return
  if (!herBestRankPassedMother(world) || !pressIsWatching(world)) return
  write(world, 'rank', 'r54-echo-passed-rank', PASSED_RANK)
}

/** Occasion 2 – her first professional title when the mother had professional titles; her first Slam title when the mother had Slams. Called from `finalizeTournament` BEFORE the title is captured,
 *  so «first» is read off the ledger as it stood: no earlier title milestone on a professional rung (any), none on the Slam rung. */
export function markMotherEchoTitle(world: WorldState, tier: TierId, kidFinish: number): void {
  if (kidFinish !== 0 || world.dynasty === null || TIERS[tier].track !== 'wta') return
  const mother = world.dynasty.motherCareer
  const earlier = (t: TierId): boolean => world.milestones.some((m) => m.type === 'title' && m.tier === t)
  if (tier === 'slam') {
    if (mother.slams > 0 && !earlier('slam') && pressIsWatching(world)) write(world, 'slam', 'r54-echo-first-slam', FIRST_SLAM)
    return
  }
  const anyPro = world.milestones.some((m) => m.type === 'title' && m.tier !== undefined && TIERS[m.tier].track === 'wta')
  if (mother.proTitles > 0 && !anyPro && pressIsWatching(world)) write(world, 'pro', 'r54-echo-first-pro-title', FIRST_PRO_TITLE)
}

/** Occasion 3 – an injury's onset when its expected length reaches the layoff threshold AND her mother had one that long. Once per injury by construction, at most once per season by the key. */
export function markMotherEchoOnset(world: WorldState): void {
  const injury = world.injury
  if (injury === null || world.dynasty === null) return
  const threshold = ECONOMY.dynasty.longLayoffWeeks
  const mothers = world.dynasty.motherCareer.longestLayoff
  if (injury.totalWeeks < threshold || mothers === null || mothers.weeks < threshold) return
  if (!pressIsWatching(world)) return
  write(world, 'onset', `r54-echo-layoff-${weekYear(world.week, world.startYear)}`, LAYOFF_ONSET_TOO)
}

/** Occasion 4 – she returns from a long layoff of her own (`actualWeeks`, what she was really out). The variant that says so when the mother had one too. */
export function markMotherEchoReturn(world: WorldState, actualWeeks: number): void {
  if (world.dynasty === null || actualWeeks < ECONOMY.dynasty.longLayoffWeeks || !pressIsWatching(world)) return
  const mothers = world.dynasty.motherCareer.longestLayoff
  const too = mothers !== null && mothers.weeks >= ECONOMY.dynasty.longLayoffWeeks
  write(world, 'return', `r54-echo-return-${world.week}`, too ? RETURN_TOO : RETURN_PLAIN)
}
