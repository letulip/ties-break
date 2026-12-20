// ROUND 54, STEP 8 – HER MOTHER'S COURTS ON THE MONEY SCREEN (docs/specs/mother-echoes-2026-12.md §4.5, §14).
//
// The court figure in the training-bill note is the smaller one because the ENGINE hands it over that
// way (`coachBilling.split`), and one ledger note under it names why while the share is non-zero
// (`coachBilling.herCourtsPct`). Absent for a first-generation career and after the professional door.
// ⚠ NO CYRILLIC LITERAL: the Russian is read from ru.json by key.
//
// Mutation run 19.12: `herCourtsNote` returning null always reddened «the note and the smaller court
// figure appear» in both locales; the note given `min-width: 400px` reddened «does not widen at 320» (`white-space:
// nowrap` did NOT – the note is short enough to fit 320 on one line, which is the point).
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { readFileSync } from 'node:fs'
import '../../src/style.css'
import MoneyScreen from '../../src/components/screens/MoneyScreen.vue'
import { useGameStore } from '../../src/stores/game'
import { createWorld, toSnapshot, type WorldState } from '../../src/engine/world'
import { TIERS } from '../../src/engine/season/calendar'
import type { TierId } from '../../src/engine/season/types'
import { ECONOMY } from '../../src/engine/economy'
import { tickWeek } from '../../src/engine/world/tick'
import { resumeMain } from '../../src/engine/rng'
import { DEFAULT_PROFILE, type Snapshot } from '../../src/shared/protocol'
import { installCatalog, resetI18nForTests, setLocale } from '../../src/i18n'
import { dynastyOf } from '../helpers/dynastyHandover'
import { installMemoryStorage } from './setup'
import { NARROW_PHONE, PHONE, availableWidth, demandedWidth, setViewport } from './fits'

const RU = JSON.parse(readFileSync('src/i18n/ru.json', 'utf8')) as Record<string, string>
const KEY = "Her mother's courts – {0}% off the court bill"
const PROFILE = { ...DEFAULT_PROFILE, coachTier: 'middle' as const }
const PCT = Math.round(ECONOMY.dynasty.herCourtsShare['academy-courts'] * 100)

/** a few weeks in, so the Spending chapter has a ledger to draw its bill note beside */
function aged(world: WorldState): WorldState {
  const rng = resumeMain(world.rngMain)
  for (let i = 0; i < 6; i++) tickWeek(world, rng)
  return world
}
function daughter(stage: string | null): WorldState {
  return aged(createWorld('r54-8-ui', PROFILE, 'c-r54-8-ui', undefined, dynastyOf({ motherCareer: { ...dynastyOf().motherCareer, academyStage: stage } })))
}
function throughTheDoor(world: WorldState): WorldState {
  const tier = (Object.keys(TIERS) as TierId[]).find((t) => TIERS[t].track === 'wta')!
  const finish = TIERS[tier].points.findIndex((p) => p > 0)
  world.bestFinishByTier[tier] = finish
  return world
}
const flat = (s: string): string => s.replace(/\s+/g, ' ').trim()

function mountMoney(snapshot: Snapshot, vp = PHONE): VueWrapper {
  setViewport(vp) // ⚠ BEFORE the mount – happy-dom caches the media query on the first computed-style read
  useGameStore().snapshot = snapshot
  return mount(MoneyScreen, { global: { stubs: { teleport: true } }, attachTo: document.body })
}
/** the courts figure of the bill note – the third dollar amount of the coached sentence */
function courtsFigure(w: VueWrapper): string {
  const amounts = flat(w.get('.money-bill-note').text()).match(/\$[\d,.]+/g) ?? []
  return amounts[2]
}
const cents = (s: string): number => Math.round(Number(s.replace(/[$,]/g, '')) * 100)

beforeEach(() => {
  installMemoryStorage()
  resetI18nForTests(null)
  setActivePinia(createPinia())
  document.body.innerHTML = ''
})
afterEach(() => {
  document.body.innerHTML = ''
  document.documentElement.lang = 'en'
})

describe('r54 step 8 – her mother\'s courts on the Money screen', () => {
  it('the note and the smaller court figure appear for such a junior (EN)', () => {
    const control = mountMoney(toSnapshot(daughter(null)))
    const full = cents(courtsFigure(control))
    expect(control.find('.money-her-courts-note').exists()).toBe(false)
    control.unmount()
    const w = mountMoney(toSnapshot(daughter('academy-courts')))
    expect(flat(w.get('.money-her-courts-note').text())).toBe(`Her mother's courts – ${PCT}% off the court bill`)
    expect(cents(courtsFigure(w)), 'the court figure is the engine\'s smaller one').toBeLessThan(full)
    w.unmount()
  })

  it('…and in Russian, read from the catalog', async () => {
    expect(RU[KEY], 'the RU row was imported').toBeTruthy()
    installCatalog('ru', RU)
    await setLocale('ru')
    const w = mountMoney(toSnapshot(daughter('academy-building')))
    const pct = String(Math.round(ECONOMY.dynasty.herCourtsShare['academy-building'] * 100))
    expect(flat(w.get('.money-her-courts-note').text())).toBe(flat(RU[KEY].replace('{0}', pct)))
    w.unmount()
  })

  it('is absent for a first-generation career and for the daughter after the door', () => {
    const first = mountMoney(toSnapshot(aged(createWorld('r54-8-ui', PROFILE))))
    expect(first.find('.money-her-courts-note').exists()).toBe(false)
    first.unmount()
    const pro = mountMoney(toSnapshot(throughTheDoor(daughter('academy-building'))))
    expect(pro.find('.money-her-courts-note').exists()).toBe(false)
    pro.unmount()
  })

  it('the row with the note does not widen the page at 320', () => {
    const w = mountMoney(toSnapshot(daughter('academy-courts')), NARROW_PHONE)
    const note = w.get('.money-her-courts-note').element
    expect(demandedWidth(note, availableWidth(note, NARROW_PHONE))).toBeLessThanOrEqual(availableWidth(note, NARROW_PHONE))
    w.unmount()
  })
})
