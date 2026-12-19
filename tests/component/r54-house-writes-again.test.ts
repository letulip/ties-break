// ROUND 54 STEP 7 (19.12) – the sentence a refused house prints when it writes again, mounted. The engine decides
// (`terms.returnAfter`); the sheet prints one sentence per result, in EN and RU, changes no term, and sits beside the
// step-6 `knowsHer` sentence without either swallowing the other.
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import OfferLetter from '../../src/components/OfferLetter.vue'
import { installCatalog, resetI18nForTests, setLocale } from '../../src/i18n'
import ruCatalog from '../../src/i18n/ru.json'
import type { Offer } from '../../src/shared/protocol'

const TITLE_EN = 'We wrote to you before, and you said no. Since then she has won a title – we would like to ask again.'
const RANK_EN = 'We wrote to you before, and you said no. She has climbed since – we would like to ask again.'
const TITLE_RU = 'Мы вам уже писали, и вы ответили отказом. С тех пор она выиграла титул – мы хотели бы спросить ещё раз.'
const RANK_RU = 'Мы вам уже писали, и вы ответили отказом. С тех пор она поднялась в рейтинге – мы хотели бы спросить ещё раз.'
const KNOWS_EN = 'We have worked together before – we would be glad to do it again, with your daughter this time.'

const letter = (returnAfter?: { refusedWeek: number; result: 'title' | 'rank' }, over: Partial<Offer> = {}): Offer =>
  ({ id: 'ad-300', kind: 'ad', week: 300, deadlineWeek: 304, state: 'open', terms: { brand: 'Aurelia', category: 'watches', cashCents: 20_000_000, termWeeks: 52, shootCount: 2, ...(returnAfter ? { returnAfter } : {}) }, ...over }) as unknown as Offer
const mountIt = (o: Offer) => mount(OfferLetter, { props: { offer: o, week: o.week, offers: [o] } as never })
const termLines = (w: ReturnType<typeof mount>) => w.findAll('.offer-terms li').map((l) => l.text())
const count = (hay: string, needle: string) => hay.split(needle).length - 1

describe('a house that writes again', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    resetI18nForTests(null)
  })
  afterEach(() => resetI18nForTests(null))

  it('each result prints its own sentence in EN and RU, a plain letter prints neither, and the terms do not move', async () => {
    const plain = mountIt(letter())
    const title = mountIt(letter({ refusedWeek: 250, result: 'title' }))
    const rank = mountIt(letter({ refusedWeek: 250, result: 'rank' }))
    expect(plain.text()).not.toContain(TITLE_EN)
    expect(plain.text()).not.toContain(RANK_EN)
    expect(title.text()).toContain(TITLE_EN)
    expect(title.text()).not.toContain(RANK_EN)
    expect(rank.text()).toContain(RANK_EN)
    expect(rank.text()).not.toContain(TITLE_EN)
    expect(termLines(title)).toEqual(termLines(plain))
    expect(termLines(rank)).toEqual(termLines(plain))
    expect(termLines(plain).length).toBeGreaterThan(0)
    installCatalog('ru', ruCatalog as Record<string, string>)
    await setLocale('ru')
    const plainRu = mountIt(letter())
    const titleRu = mountIt(letter({ refusedWeek: 250, result: 'title' }))
    const rankRu = mountIt(letter({ refusedWeek: 250, result: 'rank' }))
    expect(titleRu.text()).toContain(TITLE_RU)
    expect(rankRu.text()).toContain(RANK_RU)
    expect(plainRu.text()).not.toContain(TITLE_RU)
    expect(plainRu.text()).not.toContain(RANK_RU)
    expect(termLines(titleRu)).toEqual(termLines(plainRu))
  })

  it('a letter carrying BOTH the step-6 stamp and the marker shows both sentences, once each', () => {
    const both = mountIt(letter({ refusedWeek: 250, result: 'title' }, { knowsHer: true }))
    const text = both.text()
    expect(count(text, KNOWS_EN)).toBe(1)
    expect(count(text, TITLE_EN)).toBe(1)
  })
})
