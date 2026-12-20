// ⭐ ROUND 54 · STEP 4 – THE BOOTH AND THE PAPERS COMPARE HER WITH HER MOTHER (docs/specs/mother-echoes-2026-12.md §4.2, §10).
//
// MUTATIONS RUN (19.12, each reddened what it names, then restored):
//   · `ECONOMY.dynasty.longLayoffWeeks` 12 → 99: the onset case and both return cases go red (3).
//   · `pressIsWatching`'s `lineageLicensed` clause dropped: the unknown-mother case goes red.
//   · `pressIsWatching`'s `newsStandingOf !== 'quiet'` clause dropped: the quiet case goes red.
//   · `herBestRankPassedMother`'s `<` → `<=`: the «equal is not past» case goes red.
//   · `too` forced true in `markMotherEchoReturn`: the plain-return case goes red.
//   · the `boothLineageLines` first line (`passedMother`) removed: the replacement case goes red.
//   · one of the four hook calls removed from its host file: the wiring pin goes red.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { createWorld } from '../src/engine/world'
import type { WorldState } from '../src/engine/world'
import { ECONOMY } from '../src/engine/economy'
import { DEFAULT_PROFILE, type DynastyHandover } from '../src/shared/protocol'
import { boothLineageAt, herBestRankPassedMother } from '../src/engine/world/spotlight'
import { markMotherEchoOnset, markMotherEchoRank, markMotherEchoReturn, markMotherEchoTitle } from '../src/engine/world/motherEcho'
import { boothLineageLines } from '../src/viz/commentary'

type Career = DynastyHandover['motherCareer']
function block(over: Partial<Career> = {}): DynastyHandover {
  return {
    generation: 1,
    childSeed: 'r54-s4:dynasty:1',
    background: 'middle',
    raisedOnTour: false,
    motherName: { first: 'Alice', last: 'Martin' },
    motherCountry: 'US',
    childBirthdays: [],
    motherTemperament: 'sunny',
    motherCareer: { titles: 6, proTitles: 6, collegeTitles: 0, bestRank: 20, slams: 2, endedWeek: 900, endingKind: 'family', longestLayoff: { weeks: 15, kind: 'knee strain' }, hadMasseur: false, hadPsychologist: false, kitHouse: null, adHouses: [], academyStage: null, ...over },
  }
}
const mk = (over: Partial<Career> = {}): WorldState => createWorld('r54-s4', DEFAULT_PROFILE, 'c-r54-s4', undefined, block(over))
/** her own best WTA close – the one honest way to hand her a best rank without playing a career */
function withBestRank(world: WorldState, rank: number): WorldState {
  world.seasonHistory.push({ seasonIndex: 0, endRank: 400, byTrack: { wta: { endRank: rank } } } as never)
  return world
}
/** her OWN standing: a WTA-table result and a rank inside the noticed band, so `newsStandingOf` is not `quiet` whatever her mother was */
function noticed(w: WorldState): WorldState {
  w.results.push({ playerId: 'kid', week: w.week, points: 100, tier: 'w50' } as never)
  w.kidRankWta = ECONOMY.spotlight.newsRankNoticed - 1
  return w
}
const rows = (w: WorldState, prefix: string) => w.events.filter((e) => e.milestoneKey?.startsWith(prefix))
const hurt = (w: WorldState, totalWeeks: number): void => {
  w.injury = { kind: 'knee strain', severity: 'major', weeksRemaining: totalWeeks, totalWeeks, sinceWeek: w.week }
}

describe('r54 step 4 – occasion 1: she passes her mother\'s best rank', () => {
  it('fires once, on the strictly better rank, and never twice', () => {
    const w = withBestRank(mk({ bestRank: 20 }), 19)
    expect(herBestRankPassedMother(w)).toBe(true)
    markMotherEchoRank(w)
    markMotherEchoRank(w)
    expect(rows(w, 'r54-echo-passed-rank')).toHaveLength(1)
  })
  it('equal is not past, and worse is not past', () => {
    expect(herBestRankPassedMother(withBestRank(mk({ bestRank: 20 }), 20))).toBe(false)
    const w = withBestRank(mk({ bestRank: 20 }), 21)
    markMotherEchoRank(w)
    expect(rows(w, 'r54-echo-')).toHaveLength(0)
  })
  it('a mother with no WTA rank is nothing to pass', () => {
    const w = withBestRank(mk({ bestRank: null, proTitles: 3 }), 5)
    markMotherEchoRank(w)
    expect(rows(w, 'r54-echo-')).toHaveLength(0)
  })
  it('the booth packet carries `passedMother` only after she has passed, and the line REPLACES the cabinet\'s pool', () => {
    const before = boothLineageAt(withBestRank(mk({ bestRank: 20 }), 30), 'slam')
    expect(before).not.toBeNull()
    expect(before).not.toHaveProperty('passedMother')
    const after = boothLineageAt(withBestRank(mk({ bestRank: 20 }), 10), 'slam')
    expect(after?.passedMother).toBe(true)
    const titled = boothLineageLines({ side: 0, proTitles: 6, collegeTitles: 0, slams: 2 })
    const passed = boothLineageLines({ side: 0, proTitles: 6, collegeTitles: 0, slams: 2, passedMother: true })
    expect(passed).not.toBe(titled)
    expect(passed.length).toBe(3)
    // ONE remark per match: the replacement is a choice of pool at the single call site, never a second push.
    const src = readFileSync('src/viz/commentary.ts', 'utf8')
    expect(src.match(/boothLineageLines\(lineage\)/g)).toHaveLength(1)
  })
  it('the small-stage licence is untouched: no packet, passed or not', () => {
    expect(boothLineageAt(withBestRank(mk({ bestRank: 20 }), 10), 'local')).toBeNull()
  })
})

describe('r54 step 4 – occasion 2: her first professional title and her first Slam', () => {
  it('a first professional title fires when the mother had pro titles – and only the first', () => {
    const w = mk({ proTitles: 3 })
    markMotherEchoTitle(w, 'w50', 0)
    expect(rows(w, 'r54-echo-first-pro-title')).toHaveLength(1)
    w.milestones.push({ type: 'title', week: w.week, tier: 'w50' })
    markMotherEchoTitle(w, 'w75', 0)
    expect(rows(w, 'r54-echo-first-pro-title'), 'a second pro title is not a first').toHaveLength(1)
  })
  it('no row when she did not win, when the tier is not professional, or when the mother had none', () => {
    const w = mk({ proTitles: 3 })
    markMotherEchoTitle(w, 'w50', 1)
    markMotherEchoTitle(w, 'j30', 0)
    expect(rows(w, 'r54-echo-')).toHaveLength(0)
    const none = mk({ proTitles: 0, bestRank: 20 })
    markMotherEchoTitle(none, 'w50', 0)
    expect(rows(none, 'r54-echo-')).toHaveLength(0)
  })
  it('a first Slam title fires only when the mother had Slams', () => {
    const w = mk({ slams: 2 })
    markMotherEchoTitle(w, 'slam', 0)
    expect(rows(w, 'r54-echo-first-slam')).toHaveLength(1)
    const none = mk({ slams: 0 })
    markMotherEchoTitle(none, 'slam', 0)
    expect(rows(none, 'r54-echo-first-slam')).toHaveLength(0)
  })
})

describe('r54 step 4 – occasions 3 and 4: the long layoff', () => {
  it('the threshold is the economy key', () => {
    expect(ECONOMY.dynasty.longLayoffWeeks).toBe(12)
  })
  it('onset: fires at the threshold when the mother had one, once per season', () => {
    const w = mk()
    hurt(w, ECONOMY.dynasty.longLayoffWeeks - 1)
    markMotherEchoOnset(w)
    expect(rows(w, 'r54-echo-layoff')).toHaveLength(0)
    hurt(w, ECONOMY.dynasty.longLayoffWeeks)
    markMotherEchoOnset(w)
    markMotherEchoOnset(w)
    expect(rows(w, 'r54-echo-layoff')).toHaveLength(1)
  })
  it('onset: silent when the mother\'s own layoff was shorter than the threshold, or she had none', () => {
    for (const longestLayoff of [null, { weeks: 11, kind: 'x' }]) {
      const w = mk({ longestLayoff })
      hurt(w, 20)
      markMotherEchoOnset(w)
      expect(rows(w, 'r54-echo-')).toHaveLength(0)
    }
  })
  it('return: fires at the threshold, and says «too» only with BOTH layoffs', () => {
    const both = mk()
    markMotherEchoReturn(both, ECONOMY.dynasty.longLayoffWeeks)
    const plain = mk({ longestLayoff: null })
    markMotherEchoReturn(plain, ECONOMY.dynasty.longLayoffWeeks)
    const short = mk()
    markMotherEchoReturn(short, ECONOMY.dynasty.longLayoffWeeks - 1)
    expect(rows(both, 'r54-echo-return')).toHaveLength(1)
    expect(rows(plain, 'r54-echo-return')).toHaveLength(1)
    expect(rows(short, 'r54-echo-return')).toHaveLength(0)
    const text = (w: WorldState) => rows(w, 'r54-echo-return')[0].text
    expect(text(both)).toMatch(/mother/)
    expect(text(plain)).not.toMatch(/mother/)
  })
  it('the words say months and never a year', () => {
    const w = mk()
    hurt(w, 20)
    markMotherEchoOnset(w)
    markMotherEchoReturn(w, 20)
    for (const e of rows(w, 'r54-echo-')) expect(e.text).not.toMatch(/\byear\b/i)
  })
})

describe('r54 step 4 – the gates for every news row', () => {
  const fire = (w: WorldState): number => {
    withBestRank(w, 5)
    hurt(w, 20)
    markMotherEchoRank(w)
    markMotherEchoTitle(w, 'slam', 0)
    markMotherEchoTitle(w, 'w50', 0)
    markMotherEchoOnset(w)
    markMotherEchoReturn(w, 20)
    return rows(w, 'r54-echo-').length
  }
  it('with a known mother and a standing, all of them speak', () => {
    expect(fire(mk())).toBe(5)
  })
  it('no dynasty, nothing', () => {
    expect(fire(createWorld('r54-s4-plain', DEFAULT_PROFILE))).toBe(0)
  })
  it('a mother the press did not know licenses nothing', () => {
    expect(fire(mk({ proTitles: 0, titles: 0, bestRank: ECONOMY.spotlight.newsRankKnown + 50 }))).toBe(0)
  })
  it('...even when SHE is noticed in her own right: the licence is the mother\'s, and it is asked separately', () => {
    expect(fire(noticed(mk({ proTitles: 0, titles: 0, bestRank: ECONOMY.spotlight.newsRankKnown + 50 })))).toBe(0)
  })
  it('while she is quiet nobody writes (a mother with a pro cabinet but no known rank, and no points of her own)', () => {
    expect(fire(mk({ bestRank: ECONOMY.spotlight.newsRankKnown + 50, proTitles: 4 }))).toBe(0)
  })
})

describe('r54 step 4 – RNG discipline', () => {
  it('the MAIN stream does not move, whether the echoes fire or not', () => {
    const firing = mk()
    const silent = createWorld('r54-s4', DEFAULT_PROFILE, 'c-r54-s4')
    const start = JSON.stringify(firing.rngMain)
    for (const w of [firing, silent]) {
      withBestRank(w, 5)
      hurt(w, 20)
      markMotherEchoRank(w)
      markMotherEchoTitle(w, 'slam', 0)
      markMotherEchoOnset(w)
      markMotherEchoReturn(w, 20)
    }
    expect(rows(firing, 'r54-echo-').length).toBeGreaterThan(0)
    expect(rows(silent, 'r54-echo-')).toHaveLength(0)
    expect(JSON.stringify(firing.rngMain)).toBe(start)
    expect(JSON.stringify(silent.rngMain)).toBe(JSON.stringify(createWorld('r54-s4', DEFAULT_PROFILE, 'c-r54-s4').rngMain))
  })
  it('the same week picks the same variant twice', () => {
    const a = mk(); const b = mk()
    markMotherEchoTitle(a, 'slam', 0); markMotherEchoTitle(b, 'slam', 0)
    expect(rows(a, 'r54-echo-')[0].text).toBe(rows(b, 'r54-echo-')[0].text)
  })
})

describe('r54 step 4 – the four hooks are wired where the facts happen', () => {
  const src = (p: string): string => readFileSync(p, 'utf8')
  it('each host file calls its echo', () => {
    expect(src('src/engine/world/bookkeeping.ts')).toMatch(/markMotherEchoRank\(world\)/)
    expect(src('src/engine/world/tournamentClose.ts')).toMatch(/markMotherEchoTitle\(world, event\.tier, kidFinish\)/)
    expect(src('src/engine/world/injury.ts')).toMatch(/markMotherEchoOnset\(world\)/)
    expect(src('src/engine/world/injury.ts')).toMatch(/markMotherEchoReturn\(world, actualWeeks\)/)
  })
})
