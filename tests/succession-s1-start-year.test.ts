// SUCCESSION S1 (06.10) – THE CALENDAR'S START YEAR. docs/specs/succession-2026-10.md §2 «The calendar» and §5 «Saves and determinism»; schema v92.
//
// FOUR ARMS, and each can fail – the migration default and the argument threading were each broken on purpose before this file was trusted (the S1 line
// of the spec's §8 ledger records the mutations):
//   A · THE REGRESSION ARM – a default career is byte-identical to its v91 self MINUS the one new key. The digests below were taken from the PRISTINE tree
//       (7df39c35, before any S1 edit): nine careers – three seeds x {no birth month given, 31 December, 6 January} – walked 110 weeks with no player action.
//       ⚠ A MEASUREMENT AND NOT A CHANGE-GATE, like the frozen MAIN capture (tests/condition.test.ts): a later wave that legitimately changes the default
//       world re-pins this table; what it may never do is change it by accident. Normalisation: `startYear` removed, `schemaVersion` set back to 91.
//   B · THE 2048 ARM – a career born in 2048 prints, dates and ages itself off 2048, and the things that never carried a calendar year (the cohort, the
//       pre-history table) are the same world around a later date.
//   C · THE SCHEMA ARM – the migration's default, the fixtures, the creation guard and the declared `legacy` shape.
//   D · THE RATCHET – `startYear` is an OPTIONAL last argument on every year-dependent date/age call, which makes an OMISSION silent: this walks src/engine and
//       refuses a call that forgets it. (Migrations are frozen history and default to 2031.)
//   E · THE UI RATCHET (S2e, 06.10) – the same walk over src/components and src/composables, `.vue` templates included: 135 bare calls before, none after. The proof that
//       the thread is LIVE – a 2048 career printing '48 on three mounted screens, the default printing '31 – is tests/component/succession-s2e-start-year.test.ts.

import { describe, it, expect } from 'vitest'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createWorld, SAVE_SCHEMA_VERSION, kidAgeAt, kidAgeYears, kidBirthYear } from '../src/engine/world'
import { tickWeek } from '../src/engine/world/tick'
import { bookPractice } from '../src/engine/world/planner'
import { toSnapshot } from '../src/engine/world/snapshot'
import { resumeMain } from '../src/engine/rng'
import { migrateSave } from '../src/engine/migrations'
import { schoolEndWeek } from '../src/engine/kidLife'
import { MEMORY_LINES, selectMemory } from '../src/engine/diary'
import { DEFAULT_START_YEAR, seasonYear, weekLabel, weekOfDate, weekRange, weekYear } from '../src/shared/dates'
import type { WorldState } from '../src/engine/world/state'
import type { Milestone } from '../src/shared/protocol'
import { load } from './goldenSavesCorpus'

// ---------------------------------------------------------------------------------------------------------------------------------------------------------
// A · the regression arm
// ---------------------------------------------------------------------------------------------------------------------------------------------------------

const WEEKS = 110
const BIRTHS: Record<string, [number, number] | null> = { default: null, dec31: [12, 31], jan6: [1, 6] }

/** Digests of the PRISTINE tree (7df39c35): `rng0`/`h0` at creation, `rngN`/`hN` after WEEKS no-action ticks. sha1, first 16 hex.
 *  ⚠ RE-STAMPED 14.10 (r51, architect): the six alpha/beta `hN` moved with B12's small-talk corpus
 *  (99d1e8ba, 51→55 situations) – a longer pool reads a different position on the purpose-scoped
 *  `seed:life:smalltalk:*` sub-streams, so the walked lifeLog holds different small-talk rows.
 *  NOT a draw change: every `rngN` (the MAIN position) is byte-identical and stayed pinned green.
 *  Attribution proven by a clean-worktree control run at B12's parent 0fe15aca: there this file
 *  fails ONLY on the S2e sweep (B5's three MoreScreen sites, exempted below), all 9 digests green.
 *  gamma did not move – its bond band never rolls a small talk inside 110 weeks.
 *  ⚠ RE-STAMPED AGAIN 14.10 (r51 continuation, architect): ALL NINE `hN` moved with the school-years
 *  tranche E1-E3 (pool 55→65), gamma included. ⚠ The «never rolls a small talk» sentence above was an
 *  UNVERIFIED guess of mine and is withdrawn: the likelier reading is that gamma's talks fell in
 *  subjects B12 never grew (he appended STORY rows only, so a non-story pick index did not move),
 *  while E1-E3 grew every other school subject. Same purpose-scoped sub-stream class either way;
 *  every `rngN` (the MAIN position) stayed pinned green.
 *  ⚠ RE-STAMPED 14.10 (round 52 close, architect): the three gamma `hN` moved with F4's gated
 *  coach-feel rows (R67-R69) – gamma's walked world reaches a true feel fact and a small-talk draw;
 *  alpha and beta did not. Same sub-stream class; every `rngN` green.
 *  ⚠ RE-STAMPED 14.10 (round 52 continuation close, architect): all nine `hN` moved with H2's stint
 *  rows and H3's checkpoints (dac4e94e) – every walked career employs a coach, so each now raises a
 *  due coach talk at weeks together 12/32/56 inside the 110-week walk. Every `rngN` green.
 *  ⚠ RE-STAMPED 15.10 (round 52, his review-sheet answers, architect): all nine `hN` moved with J6 (4cc2349c) – the
 *  half-year checkpoint 32 → 28 and the windows [24,32) / [48,64) («Точку на 28-ю нед.», «Окно 48–63 нед.»), so the
 *  walked careers raise their coach talks on other weeks. Every `rngN` green – each of the nine failed only at `hN`.
 *  ⚠ RE-STAMPED 22.10 (round 53 close, architect): all nine `hN` moved – the round re-priced the coach (M7), gave
 *  elite coaches a pedigree (M8), named the partner at the row's birth with a `nameKnownWeek` key on every love row
 *  (M9, v95) and made the weather a fact of the event and the match (M10/M11: results move). Every `rngN` green –
 *  each of the nine failed only at `hN`.
 *  ⚠ RE-STAMPED 22.10 (r53 W1, heat variant V1 – she tires EARLIER in heat, fatigue onset 120 / heat): all nine `hN` moved – a hot match past point 75 plays differently, so the
 *  walked careers' results move. Every `rngN` green – each of the nine failed only at `hN`.
 *  ⚠ 19.12 r54 N10 – NOT RE-STAMPED: v96 (step 3) put three new keys on `careerTotals` and all eighteen digests (h0 and hN) went red;
 *  `digest()` now peels them, and with that peel every one of the eighteen stored values reproduces unchanged – so the round moved these
 *  walks by the key append alone, no behaviour inside 110 weeks. Every `rngN` green throughout (no MAIN draw added). */
const BASELINE: Record<string, { rng0: string; h0: string; rngN: string; hN: string }> = {
  's1-alpha|default': { rng0: '-1306492581:0', h0: '1662620015bc23c9', rngN: '-1625113431:87894', hN: 'a105acd5fba35084' },
  's1-alpha|dec31': { rng0: '-1306492581:0', h0: 'e3c0dbdc02dfe2c4', rngN: '-1625113431:87894', hN: 'fc5b365677599757' },
  's1-alpha|jan6': { rng0: '-1306492581:0', h0: 'baccabf4e3897d71', rngN: '-1625113431:87894', hN: 'fdb747a85ac9d0fc' },
  's1-beta|default': { rng0: '2140152401:0', h0: '2376db693585cb49', rngN: '-73975459:87900', hN: '0eaf0e62babe78fe' },
  's1-beta|dec31': { rng0: '2140152401:0', h0: 'a2dd35eb5fdb72f9', rngN: '-73975459:87900', hN: 'd8f73e6e429d2e50' },
  's1-beta|jan6': { rng0: '2140152401:0', h0: '954e24dc6bc505f9', rngN: '-73975459:87900', hN: '673c7a8f8ce31881' },
  's1-gamma|default': { rng0: '-2119545102:0', h0: '5f847e633dd4e992', rngN: '1792860147:87901', hN: 'c4a3551f3ecce170' },
  's1-gamma|dec31': { rng0: '-2119545102:0', h0: 'ab3e8951a687d2e4', rngN: '1792860147:87901', hN: '91eb93dc501a5fdb' },
  's1-gamma|jan6': { rng0: '-2119545102:0', h0: 'ae71ca27f9886772', rngN: '1792860147:87901', hN: 'd07b840961abf7cb' },
}

function digest(world: unknown): string {
  const c = JSON.parse(JSON.stringify(world)) as Record<string, unknown>
  delete c.startYear
  c.schemaVersion = 91
  // ⭐ v93 / L3-1 (10.10): the digests below were taken from the PRISTINE tree, before `WorldEvent.c` existed; the ledger writers set it now, so the walked world is the
  // v91 world minus TWO keys – `startYear` and the ref on every row (`tests/coachTravelEdgeFixtures.ts` `careerHashAtSchema` peels the same key, and the per-key run over
  // `FROZEN` shows `events` the only key that moved).
  for (const e of (c.events ?? []) as Array<Record<string, unknown>>) delete e.c
  // ⚠ 19.12 r54 N10 (v96, step 3 0f5ab87b): `careerTotals` gained `longestLayoff`, `everMasseur` and `everPsychologist` on EVERY world, at
  // creation included – peeled here as `c` is above (and as `careerHashAtSchema` peels them below 96), so the claim stays «the v91 world
  // minus the named keys» rather than a re-stamp of the creation digests for a key append.
  const totals = c.careerTotals as Record<string, unknown> | undefined
  if (totals) for (const k of ['longestLayoff', 'everMasseur', 'everPsychologist']) delete totals[k]
  return createHash('sha1').update(JSON.stringify(c)).digest('hex').slice(0, 16)
}

describe('S1 · A – a default career is byte-identical to its v91 self minus the one new key', () => {
  for (const [key, want] of Object.entries(BASELINE)) {
    it(`${key}: rngMain and the serialised bytes match the digests taken before the change, at creation and after ${WEEKS} weeks`, () => {
      const [seed, tag] = key.split('|')
      const base = createWorld(seed)
      const born = BIRTHS[tag]
      const world = born === null ? base : createWorld(seed, { ...base.profile, birthMonth: born[0], birthDay: born[1] })
      expect(world.startYear, 'the default is the year every career has always opened in').toBe(2031)
      expect(world.schemaVersion).toBe(SAVE_SCHEMA_VERSION)
      expect(`${world.rngMain.s}:${world.rngMain.n}`, 'creation draws nothing').toBe(want.rng0)
      expect(digest(world), 'the new world minus startYear and the version number is the v91 world').toBe(want.h0)
      const rng = resumeMain(world.rngMain)
      for (let i = 0; i < WEEKS; i++) tickWeek(world, rng)
      expect(`${world.rngMain.s}:${world.rngMain.n}`, 'the MAIN position after the walk – input-independence, measured').toBe(want.rngN)
      expect(digest(world), 'and every byte of the walked world').toBe(want.hN)
    })
  }
})

// ---------------------------------------------------------------------------------------------------------------------------------------------------------
// B · the 2048 arm
// ---------------------------------------------------------------------------------------------------------------------------------------------------------

const START = 2048
const make = (seed: string, startYear: number = START): WorldState => createWorld(seed, undefined, undefined, undefined, undefined, undefined, startYear)

/** AN INDEPENDENT ORACLE: the first Monday of a year found by walking forward from 1 January, sharing no arithmetic with shared/dates.ts. */
function firstMondayOf(year: number): Date {
  const d = new Date(Date.UTC(year, 0, 1))
  while (d.getUTCDay() !== 1) d.setUTCDate(d.getUTCDate() + 1)
  return d
}
function mondayOfWeek(week: number, startYear: number): Date {
  const season = Math.floor(week / 52)
  const d = firstMondayOf(startYear + season)
  d.setUTCDate(d.getUTCDate() + 7 * (week - season * 52))
  return d
}
/** Whole years old on the Monday that opens `week`, for a girl of the band (born `startYear - 14`) with this birth date. */
function oracleAge(week: number, month: number, day: number, startYear: number): number {
  const monday = mondayOfWeek(week, startYear)
  const m = monday.getUTCMonth() + 1
  const turned = m > month || (m === month && monday.getUTCDate() >= day)
  return monday.getUTCFullYear() - (startYear - 14) - (turned ? 0 : 1)
}

describe('S1 · B – a career born in 2048', () => {
  it('the dates module answers off the year it is given, and off 2031 when it is not', () => {
    expect(weekYear(0, START)).toBe(2048)
    expect(weekYear(52, START), 'season 1 opens in the next year').toBe(2049)
    expect(seasonYear(3, START)).toBe(2051)
    expect(weekLabel(0, START)).toBe("W1 '48")
    expect(weekLabel(52, START)).toBe("W1 '49")
    expect(weekRange(0, START), '1 Jan 2048 is a Wednesday, so week 0 is Monday 6 January').toBe('Jan 6–12, 2048')
    expect(weekRange(8, START), '2048 is a LEAP year: the 29th of February is absorbed, so week 8 opens a date EARLIER than 2031’s').toBe('Mar 2–8, 2048')
    expect(weekRange(52, START), '1 Jan 2049 is a Friday – the next season re-anchors on the first Monday').toBe('Jan 4–10, 2049')
    expect(weekOfDate(3, 2, 2048, START)).toBe(8)
    expect(weekOfDate(3, 3, 2031), 'and the default still answers as it always did').toBe(8)
    expect(weekRange(8), 'the same week in the default calendar').toBe('Mar 3–9, 2031')
    expect(weekLabel(0)).toBe("W1 '31")
    expect(DEFAULT_START_YEAR).toBe(2031)
  })

  it('her age clock agrees with an independent calendar for every week of five seasons, for birth dates on both sides of the leap-day shift', () => {
    expect(kidBirthYear(START), 'the band of a 2048 career was born in 2034').toBe(2034)
    expect(kidBirthYear(), 'and of a default one in 2017').toBe(2017)
    for (const [month, day] of [[3, 3], [6, 15], [12, 31], [1, 7], [2, 28]] as const) {
      for (let week = 0; week < 260; week++) {
        expect(kidAgeYears(week, month, day, START), `born ${day}/${month}, week ${week}`).toBe(oracleAge(week, month, day, START))
      }
    }
    // The argument really moves the answer – born 3 March, week 8: the Monday is the 3rd in 2031 (turned) and the 2nd in 2048 (not yet).
    expect(kidAgeYears(8, 3, 3)).toBe(14)
    expect(kidAgeYears(8, 3, 3, START)).toBe(13)
  })

  it('creation: the year is stored, nothing is drawn for it, and the cohort and the pre-history are the same world around a later date', () => {
    const w48 = make('s1-b-cohort')
    const w31 = make('s1-b-cohort', 2031)
    expect(w48.startYear).toBe(2048)
    expect(w31.startYear).toBe(2031)
    expect(w48.rngMain, 'the MAIN position at creation').toEqual(w31.rngMain)
    expect(w48.cohort, 'rivals carry an age and never a calendar year – nothing about 2031 is special to them').toEqual(w31.cohort)
    expect(w48.results, 'the pre-history table is built from the seed and negative WEEKS – no year anywhere in it').toEqual(w31.results)
  })

  it('a season runs: the engine writes 2048’s labels, her age follows the 2048 calendar, and the snapshot hands the year over', () => {
    const world = make('s1-b-season')
    const twin = make('s1-b-season', 2031)
    for (const w of [world, twin]) bookPractice(w, 2, false)
    const rng = resumeMain(world.rngMain)
    for (let i = 0; i < 60; i++) tickWeek(world, rng)
    const rngTwin = resumeMain(twin.rngMain)
    for (let i = 0; i < 60; i++) tickWeek(twin, rngTwin)

    expect(world.week).toBe(60)
    expect(world.startYear, 'the year survives a season of ticks').toBe(2048)
    expect(world.events.some((e) => e.text === "Practice match booked – W3 '48"), 'planner text off world.startYear').toBe(true)
    expect(twin.events.some((e) => e.text === "Practice match booked – W3 '31"), 'and the same booking in the default calendar').toBe(true)
    const labels = [...JSON.stringify(world).matchAll(/\bW\d{1,2} '(\d\d)/g)].map((m) => m[1])
    expect(labels.length, 'the scan is not vacuous').toBeGreaterThan(0)
    expect(labels.filter((y) => y !== '48' && y !== '49'), 'no persisted week label names another year').toEqual([])

    const { birthMonth, birthDay } = world.profile
    for (let week = 0; week <= 60; week++) {
      expect(kidAgeYears(week, birthMonth, birthDay, world.startYear), `week ${week}`).toBe(oracleAge(week, birthMonth, birthDay, START))
      expect(kidAgeAt(world, week), `the engine's own entry, week ${week}`).toBe(oracleAge(week, birthMonth, birthDay, START))
    }
    expect(toSnapshot(world).startYear).toBe(2048)
    expect(toSnapshot(twin).startYear).toBe(2031)
  })

  it('the diary’s memory lines name the career’s year, and the debut card is dated off it', () => {
    const milestone = { type: 'season-rank', week: 40, seasonIndex: 0, rank: 12 } as unknown as Milestone
    const lines = MEMORY_LINES.filter((l) => l.type === 'season-rank')
    expect(lines.length).toBeGreaterThan(0)
    for (const line of lines) {
      expect(line.text(milestone, START)).toContain('2048')
      expect(line.text(milestone), 'omitted, the default').toContain('2031')
    }
    expect(selectMemory([], 60, 'seed', () => 14, START)?.whenLabel).toBe("W1 '48")
    expect(selectMemory([], 60, 'seed', () => 14)?.whenLabel).toBe("W1 '31")
  })

  it('the engine marks her birthday in the week the career’s own calendar puts it: a 3 March girl turns a week LATER in 2048 than in 2031', () => {
    const markWeek = (startYear: number): number => {
      const base = make('s1-b-birthday', startYear)
      const world = createWorld('s1-b-birthday', { ...base.profile, birthMonth: 3, birthDay: 3 }, undefined, undefined, undefined, undefined, startYear)
      const rng = resumeMain(world.rngMain)
      for (let i = 0; i < 14; i++) tickWeek(world, rng)
      const marks = world.events.filter((e) => e.text === 'She is fourteen this week.').map((e) => e.week)
      expect(marks, `startYear ${startYear}: one birthday mark in the first fourteen weeks`).toHaveLength(1)
      return marks[0]
    }
    expect(markWeek(2048) - markWeek(2031), 'week 8 opens on the 3rd of March in 2031 and on the 2nd in 2048 (the leap day), so the Monday that reaches her date is a week later').toBe(1)
  })

  it('school’s end is the same week in every epoch – the cohort year and the epoch cancel – which is why the rivals’ band clock may stay on the default', () => {
    for (let month = 1; month <= 12; month++) expect(schoolEndWeek(month, START), `birth month ${month}`).toBe(schoolEndWeek(month))
  })
})

// ---------------------------------------------------------------------------------------------------------------------------------------------------------
// C · the schema arm
// ---------------------------------------------------------------------------------------------------------------------------------------------------------

describe('S1 · C – the schema move', () => {
  it('v92 introduced the year, and its migration states 2031 for every older career – the epoch was a constant until now', () => {
    // ⚠ RE-AIMED 09.10 BY v93 (the localization rig L3-0): the head moved, this claim is about what v92's step wrote – `toBe(92)` became "at least".
    expect(SAVE_SCHEMA_VERSION).toBeGreaterThanOrEqual(92)
    for (const file of ['v0.json', 'v25.json', 'v60.json', 'v90.json', 'v91.json']) {
      const migrated = migrateSave(load(file))
      expect(migrated.startYear, file).toBe(2031)
      expect('legacy' in migrated, `${file}: a generation-1 career carries no legacy block`).toBe(false)
    }
  })

  it('the v92 golden fixture is the v92 shape: the year, no legacy block, and v93\'s step the only thing left for the migration to do', () => {
    const fixture = load('v92.json') as unknown as WorldState
    expect(fixture.schemaVersion).toBe(92)
    expect(fixture.startYear).toBe(2031)
    expect('legacy' in fixture).toBe(false)
    // ⚠ RE-AIMED 09.10 BY v93 (the localization rig L3-0): "nothing for the migration to do" was true of the head; the head moved, and the one step left
    // only attaches a ref BESIDE each recognised row's text – so the fixture equals the migrated save minus the version and those refs.
    // ⚠ RE-AIMED 22.10 (r53 M9, v95): the head's steps now also stamp `nameKnownWeek` on every love row (the partner is named at the row's birth), so the
    // fixture equals the migrated save minus the version, those refs AND that field – stripped from `loveEpisodes` the way `c` is from `events`.
    // ⚠ 19.12 r54 N10 (v96, step 3 0f5ab87b): and v96's step writes `longestLayoff`, `everMasseur` and `everPsychologist` into `careerTotals`
    // – stripped there too, so the fixture equals the migrated save minus the version, the refs, the love field and those three totals.
    const migrated = migrateSave(load('v92.json')) as unknown as {
      schemaVersion: number
      events: Record<string, unknown>[]
      loveEpisodes?: Record<string, unknown>[]
      careerTotals: Record<string, unknown>
    }
    const { longestLayoff: _l, everMasseur: _m, everPsychologist: _p, ...totals92 } = migrated.careerTotals
    expect(migrated.schemaVersion).toBe(SAVE_SCHEMA_VERSION)
    expect({
      ...migrated,
      schemaVersion: 92,
      careerTotals: totals92,
      events: migrated.events.map(({ c: _c, ...row }) => row),
      ...(migrated.loveEpisodes ? { loveEpisodes: migrated.loveEpisodes.map(({ nameKnownWeek: _n, ...row }) => row) } : {}),
    }).toEqual(fixture)
  })

  it('creation refuses a year that is not a whole calendar year', () => {
    expect(() => make('s1-c-guard', 2048.5)).toThrow(RangeError)
    expect(() => make('s1-c-guard', 1700)).toThrow(RangeError)
    expect(() => make('s1-c-guard', Number.NaN)).toThrow(RangeError)
    expect(make('s1-c-guard', 2100).startYear).toBe(2100)
  })

  it('the legacy block is declared with the spec’s shape, and S1 only declares it', () => {
    const legacy: NonNullable<WorldState['legacy']> = {
      motherName: 'Mother',
      motherPeakRank: null,
      motherSlamTitles: 0,
      surname: 'Name',
      endingKind: 'retired',
      savingsSliceCents: 0,
      heirloomAlbum: null,
    }
    expect(Object.keys(legacy).sort()).toEqual(['endingKind', 'heirloomAlbum', 'motherName', 'motherPeakRank', 'motherSlamTitles', 'savingsSliceCents', 'surname'])
    expect('legacy' in make('s1-c-legacy'), 'nothing in the engine writes it yet').toBe(false)
  })
})

// ---------------------------------------------------------------------------------------------------------------------------------------------------------
// D · the ratchet
// ---------------------------------------------------------------------------------------------------------------------------------------------------------

const YEAR_DEPENDENT = [
  'weekYear', 'seasonYear', 'weekMonth', 'weekStartDay', 'weekOfDate', 'weekLabel', 'monthLabel', 'weekSpan', 'weekDayNumbers', 'weekYearLabel',
  'weekDateLine', 'weekRange', 'kidAgeExact', 'kidAgeYears', 'kidBirthYear', 'birthdayTurning', 'birthdayWeek', 'schoolEndWeek', 'schoolIsOver',
  'forkDue', 'isSummerWeek', 'unitPriceHistory',
] as const

/** Every call of a year-dependent function in `text`, and whether its ARGUMENT LIST mentions `startYear`. Comments and the definitions themselves are skipped.
 *  ⭐ S2e (06.10): `names` is a parameter and the walk reads a Vue template exactly as it reads a script – `{{ weekLabel(w, startYear) }}` and
 *  `weekLabel(w, startYear.value)` both carry the word, and `src/components` is mostly templates. */
function scanCalls(text: string, names: readonly string[] = YEAR_DEPENDENT): { line: number; code: string; threaded: boolean }[] {
  const call = new RegExp(`(?<![A-Za-z0-9_.])(${names.join('|')})\\(`, 'g')
  const lines = text.split('\n')
  const out: { line: number; code: string; threaded: boolean }[] = []
  let m: RegExpExecArray | null
  while ((m = call.exec(text)) !== null) {
    const line = text.slice(0, m.index).split('\n').length
    const code = lines[line - 1]
    if (/^\s*(\/\/|\*|\/\*)/.test(code)) continue
    if (new RegExp(`function\\s+${m[1]}\\s*\\(`).test(code)) continue
    let depth = 1
    let i = m.index + m[0].length
    const argsFrom = i
    while (i < text.length && depth > 0) {
      if (text[i] === '(') depth++
      else if (text[i] === ')') depth--
      i++
    }
    out.push({ line, code: code.trim().slice(0, 140), threaded: text.slice(argsFrom, i - 1).includes('startYear') })
  }
  return out
}

/** Every call whose argument list does not mention `startYear` – S1's original arm-D walk, now a filter over `scanCalls`. */
function bareCalls(text: string, names: readonly string[] = YEAR_DEPENDENT): { line: number; code: string }[] {
  return scanCalls(text, names)
    .filter((c) => !c.threaded)
    .map(({ line, code }) => ({ line, code }))
}

function sourceFiles(dir: string, exts: readonly string[] = ['.ts']): string[] {
  const found: string[] = []
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) found.push(...sourceFiles(path, exts))
    else if (exts.some((e) => name.endsWith(e))) found.push(path)
  }
  return found
}

describe('S1 · D – no engine call forgets the career’s start year', () => {
  it('the scanner can fail: a bare call, a multi-line call and a threaded call are told apart, and comments and definitions are skipped', () => {
    expect(bareCalls('const a = weekLabel(3)\n')).toHaveLength(1)
    expect(bareCalls('const a = kidAgeYears(world.week, a, b)\n')).toHaveLength(1)
    expect(bareCalls('const a = weekLabel(3, world.startYear)\n')).toHaveLength(0)
    expect(bareCalls('const a = kidAgeYears(\n  world.week,\n  a,\n  b,\n  world.startYear,\n)\n')).toHaveLength(0)
    expect(bareCalls('// weekLabel(3) in a comment\n * weekYear(2) in a doc\nexport function weekLabel(week: number): string {\n')).toHaveLength(0)
  })

  it('src/engine: every year-dependent date or age call passes the career’s start year (migrations are frozen history and default to 2031)', () => {
    const root = resolve(__dirname, '../src/engine')
    const bare: string[] = []
    for (const file of sourceFiles(root)) {
      if (file.endsWith('/migrations.ts')) continue
      for (const hit of bareCalls(readFileSync(file, 'utf8'))) bare.push(`${file.slice(root.length + 1)}:${hit.line}  ${hit.code}`)
    }
    expect(bare, 'an engine call that omits startYear prints 2031 for a 2048 career without a sound').toEqual([])
  })
})

// ---------------------------------------------------------------------------------------------------------------------------------------------------------
// E · the UI ratchet (S2e, 06.10)
// ---------------------------------------------------------------------------------------------------------------------------------------------------------
// S1 measured 135 date-formatting calls in src/components + src/composables still on the default (the walk above, pointed at the UI and at `.vue` files).
// S2e threaded them all from `Snapshot.startYear` (composables/startYear.ts for a screen, the snapshot or the input object for a pure helper); this is the
// one-way ratchet behind it: a NEW bare call is red the day it is written. The proof that the thread is live, and not merely present, is mounted –
// tests/component/succession-s2e-start-year.test.ts.

/** S1's list plus the one UI-side wrapper whose own output is a date: `enterActionName` prints `weekRange`, so a call that omits its year argument is as silent as any. */
const UI_YEAR_DEPENDENT = [...YEAR_DEPENDENT, 'enterActionName'] as const

/** EXEMPTIONS – `<path under src/>:<the call's source line, trimmed to 140>` -> the DATED reason this call is genuinely independent of the career's calendar
 *  (a duration, say, and never a year). ⚠ NOT FOR A CALL THAT IS MERELY HARD TO THREAD: S2e threaded every one it found, including a pure helper three
 *  callers deep and a list row that prints another career's week (see the S2e line of the spec's §8 ledger for the one honest limit that leaves).
 *  Empty on 06.10 – and `staleExemptions` makes an entry that outlives its call a failure, so the table cannot rot into a list of things nobody remembers. */
const UI_EXEMPT: Record<string, string> = {
  // ⚠ 14.10 (r51 B5, 173ebb8e) – these three ARE threaded, with the ROW's OWN epoch, which the
  // scanner's pattern does not recognise as startYear. The careers LIST prints rows of OTHER
  // careers: the active snapshot's year would be the very defect r51 №3 reported ('85 for a 2031
  // mother under a 2066 daughter). rowStartYear(c) = the row's stored epoch, else the snapshot's
  // for the active career's own bare row, else DEFAULT_START_YEAR (exact for every gen-1 career);
  // the import confirm reads the decoded file's own epoch. Mutation-proven in
  // tests/component/round51-careers-epoch.test.ts (M1/M3/M4).
  'components/screens/MoreScreen.vue:return c.birthMonth === undefined ? ageAtWeek(c.week) : kidAgeYears(c.week, c.birthMonth, c.birthDay ?? 1, rowStartYear(c))':
    '14.10 r51 B5 – threaded with the ROW’s epoch (another career’s list row), not the snapshot’s',
  'components/screens/MoreScreen.vue:[existing.kidName, weekLabel(existing.week, rowStartYear(existing)), weekLabel(peek.week, peek.startYear ?? DEFAULT_START_YEAR)],':
    '14.10 r51 B5 – import confirm: each side dated in ITS OWN epoch (row’s / decoded file’s)',
  'components/screens/MoreScreen.vue:{{ t(\'{0} · age {1} · last played {2}\', [weekLabel(c.week, rowStartYear(c)), careerAge(c), fmtDate(c.lastPlayedAt)]) }}':
    '14.10 r51 B5 – the list row prints its own career’s year via rowStartYear(c)',
}

type Hit = { file: string; line: number; code: string }
const keyOf = (h: Hit): string => `${h.file}:${h.code}`
function unexempted(hits: Hit[], table: Record<string, string>): Hit[] {
  return hits.filter((h) => !(keyOf(h) in table))
}
function staleExemptions(hits: Hit[], table: Record<string, string>): string[] {
  const live = new Set(hits.map(keyOf))
  return Object.keys(table).filter((k) => !live.has(k))
}

describe('S2e · E – no UI call forgets the career’s start year', () => {
  it('the scanner can fail: a bare template call, a bare script call and a bare wrapper call are caught, a threaded one is not, and an exemption silences exactly its own line', () => {
    const ui = UI_YEAR_DEPENDENT
    expect(bareCalls('<p>{{ weekLabel(row.week) }}</p>\n', ui), 'a template call').toHaveLength(1)
    expect(bareCalls('<p>{{ weekLabel(row.week, startYear) }}</p>\n', ui), 'its threaded twin').toHaveLength(0)
    expect(bareCalls('const l = computed(() => weekLabel(w.value))\n', ui), 'a script call').toHaveLength(1)
    expect(bareCalls('const l = computed(() => weekLabel(w.value, startYear.value))\n', ui), 'its threaded twin').toHaveLength(0)
    expect(bareCalls('<b :aria-label="enterActionName(ev)">x</b>\n', ui), 'the wrapper is on the list').toHaveLength(1)
    expect(bareCalls('<b :aria-label="enterActionName(ev, startYear)">x</b>\n', ui)).toHaveLength(0)
    expect(bareCalls('<p>{{ weekLabel(\n  row.week,\n  startYear,\n) }}</p>\n', ui), 'a multi-line call').toHaveLength(0)
    expect(bareCalls('<p>{{ weekLabel(a, startYear) }} {{ weekRange(b) }}</p>\n', ui), 'the second call on a line is judged on its own arguments').toHaveLength(1)
    expect(bareCalls('<p>{{ weekLabel(a) }}</p>\n'), 'S1’s own list, untouched, still sees a template call').toHaveLength(1)
    const hit: Hit = { file: 'components/X.vue', line: 3, code: '{{ weekLabel(c.week) }}' }
    const table = { [keyOf(hit)]: '06.10 – a duration, not a calendar year' }
    expect(unexempted([hit], {})).toEqual([hit])
    expect(unexempted([hit], table), 'an exemption removes exactly its own hit').toEqual([])
    expect(unexempted([{ ...hit, code: '{{ weekLabel(d.week) }}' }], table), 'and not its neighbour').toHaveLength(1)
    expect(staleExemptions([], table), 'an exemption whose call is gone is stale').toEqual([keyOf(hit)])
    expect(staleExemptions([hit], table)).toEqual([])
  })

  it('src/components + src/composables, .ts and .vue: every year-dependent call passes the career’s start year, bar the dated exemptions', () => {
    const root = resolve(__dirname, '../src')
    const hits: Hit[] = []
    let seen = 0
    for (const dir of ['components', 'composables']) {
      for (const file of sourceFiles(join(root, dir), ['.ts', '.vue'])) {
        for (const c of scanCalls(readFileSync(file, 'utf8'), UI_YEAR_DEPENDENT)) {
          seen++
          if (!c.threaded) hits.push({ file: file.slice(root.length + 1), line: c.line, code: c.code })
        }
      }
    }
    expect(seen, 'the sweep is not vacuous – S2e threaded 137 calls (120 in .vue files, 17 in composables)').toBeGreaterThanOrEqual(130)
    expect(
      unexempted(hits, UI_EXEMPT).map((h) => `${h.file}:${h.line}  ${h.code}`),
      'a UI call that omits startYear prints 2031 for a 2048 career without a sound',
    ).toEqual([])
    expect(staleExemptions(hits, UI_EXEMPT), 'an exemption whose call is gone, or now threaded, is a lie in the table').toEqual([])
    for (const [key, reason] of Object.entries(UI_EXEMPT)) expect(reason, `${key}: an exemption carries a dated reason`).toMatch(/^\d\d\.\d\d\b/)
  })
})
