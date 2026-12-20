// ROUND 54 STEP 5 (19.12) – MOUNTED: the one coach who worked with her mother says so on his Coach Market row, and the masseur's
// and psychologist's seats carry their line only when the mother had them. The snapshot is the engine's own (a real dynasty world
// through `toSnapshot`), never doctored. ⚠ `setViewport` BEFORE the mount (happy-dom caches a media query on the first read).
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { readFileSync } from 'node:fs'
import '../../src/style.css'
import CoachMarketScreen from '../../src/components/screens/CoachMarketScreen.vue'
import { useGameStore } from '../../src/stores/game'
import { createWorld, toSnapshot } from '../../src/engine/world'
import { MOTHER_COACH_LINE } from '../../src/engine/world/workedWithHer'
import { DEFAULT_PROFILE } from '../../src/shared/protocol'
import { installCatalog, resetI18nForTests, setLocale } from '../../src/i18n'
import { dynastyOf } from '../helpers/dynastyHandover'
import { installMemoryStorage } from './setup'
import { SHELL } from './xxCarpet'
import { NARROW_PHONE, PHONE, availableWidth, demandedWidth, setViewport, type Viewport } from './fits'

Element.prototype.scrollIntoView = function () {}
const RU = JSON.parse(readFileSync('src/i18n/ru.json', 'utf8')) as Record<string, string>
const MASSEUR = 'I kept you on your feet through your seasons – your daughter will be in the same hands.'
const PSY = 'We talked through your hardest matches – I would be glad to do the same for your daughter.'
const NOTE = 'Raises her composure'

const career = (over = {}) => ({ ...dynastyOf().motherCareer, proTitles: 3, titles: 3, bestRank: 12, ...over })
const heirSnap = (over = {}) => toSnapshot(createWorld('r54-5-card', DEFAULT_PROFILE, 'c-a', undefined, dynastyOf({ motherCareer: career(over) })))

async function mountTab(snap: ReturnType<typeof toSnapshot>, vp: Viewport, tab: 'Coaches' | 'Support staff'): Promise<VueWrapper> {
  setViewport(vp)
  useGameStore().snapshot = snap
  const w = mount(CoachMarketScreen, SHELL) as VueWrapper
  await flushPromises()
  const names = tab === 'Coaches' ? ['Coaches', 'Тренеры'] : ['Support staff', 'Специалисты']
  const pill = w.findAll('.tb-seg .tab-pill').find((b) => names.includes(b.text()))
  if (pill) {
    await pill.trigger('click')
    await flushPromises()
  }
  return w
}

async function lang(l: 'en' | 'ru'): Promise<void> {
  resetI18nForTests(null)
  if (l === 'ru') installCatalog('ru', RU)
  await setLocale(l)
}

beforeEach(() => {
  installMemoryStorage()
  setActivePinia(createPinia())
  document.body.innerHTML = ''
  resetI18nForTests(null)
})
afterEach(() => {
  document.body.innerHTML = ''
  resetI18nForTests(null)
  document.documentElement.lang = 'en'
})

describe('r54 step 5 – the coach row', () => {
  for (const l of ['en', 'ru'] as const) {
    it(`prints the line on the ONE marked row and on no other (${l})`, async () => {
      await lang(l)
      const snap = heirSnap()
      const markedRows = snap.coachMarket.filter((r) => r.motherLine !== undefined)
      expect(markedRows).toHaveLength(1)
      const w = await mountTab(snap, PHONE, 'Coaches')
      const lines = w.findAll('[data-testid="cm-mother-line"]')
      expect(lines).toHaveLength(1)
      const want = l === 'en' ? MOTHER_COACH_LINE : RU[MOTHER_COACH_LINE]
      expect(RU[MOTHER_COACH_LINE], 'RU row exists').toBeTruthy()
      expect(lines[0].text()).toBe(want)
      const card = w.findAll('.cm-row').find((c) => c.find('[data-testid="cm-mother-line"]').exists())!
      expect(card.attributes('aria-label') ?? card.text()).toContain(markedRows[0].name)
      w.unmount()
    })
  }

  it('a first-generation career and a mother with no professional career print none', async () => {
    await lang('en')
    for (const snap of [toSnapshot(createWorld('r54-5-first', DEFAULT_PROFILE)), heirSnap({ proTitles: 0, bestRank: null })]) {
      const w = await mountTab(snap, PHONE, 'Coaches')
      expect(w.findAll('[data-testid="cm-mother-line"]')).toHaveLength(0)
      w.unmount()
    }
  })

  for (const vp of [PHONE, NARROW_PHONE]) {
    it(`the line wraps inside the row at ${vp.width}x${vp.height} and does not widen the page`, async () => {
      await lang('ru')
      const w = await mountTab(heirSnap(), vp, 'Coaches')
      const el = w.get('[data-testid="cm-mother-line"]').element
      const room = availableWidth(el, vp)
      expect(room).toBeGreaterThan(0)
      expect(room).toBeLessThanOrEqual(vp.width)
      expect(getComputedStyle(el).whiteSpace).not.toBe('nowrap')
      expect(demandedWidth(el, room)).toBeLessThanOrEqual(room)
      w.unmount()
    })
  }
})

describe('r54 step 5 – the seats', () => {
  it('the masseur\'s card shows his line only with hadMasseur, the psychologist\'s only with hadPsychologist', async () => {
    await lang('en')
    for (const [m, p] of [[true, false], [false, true], [false, false]] as const) {
      const w = await mountTab(heirSnap({ hadMasseur: m, hadPsychologist: p }), PHONE, 'Support staff')
      const mass = w.find('[data-staff="masseur"]').find('[data-testid="staff-mother-note"]')
      const psy = w.find('[data-staff="psychologist"]').find('[data-testid="staff-mother-note"]')
      expect(mass.exists()).toBe(m)
      expect(psy.exists()).toBe(p)
      if (m) expect(mass.text()).toBe(MASSEUR)
      if (p) expect(psy.text()).toBe(PSY)
      w.unmount()
    }
  })

  it('the psychologist\'s card of a junior shows BOTH notes, this one first', async () => {
    await lang('en')
    const w = await mountTab(heirSnap({ hadPsychologist: true }), PHONE, 'Support staff')
    const body = w.find('[data-staff="psychologist"]').find('.staff-body')
    const notes = body.findAll('.staff-note')
    expect(notes.map((n) => n.text())).toEqual([PSY, NOTE])
    expect(notes[0].attributes('data-testid')).toBe('staff-mother-note')
    w.unmount()
  })

  it('a career without a dynasty has neither seat line, and the RU rows exist', async () => {
    await lang('ru')
    expect(RU[MASSEUR]).toBeTruthy()
    expect(RU[PSY]).toBeTruthy()
    const w = await mountTab(toSnapshot(createWorld('r54-5-seat-first', DEFAULT_PROFILE)), PHONE, 'Support staff')
    expect(w.findAll('[data-testid="staff-mother-note"]')).toHaveLength(0)
    w.unmount()
    const w2 = await mountTab(heirSnap({ hadMasseur: true, hadPsychologist: true }), PHONE, 'Support staff')
    const texts = w2.findAll('[data-testid="staff-mother-note"]').map((n) => n.text())
    expect(texts).toEqual([RU[MASSEUR], RU[PSY]])
    w2.unmount()
  })
})
