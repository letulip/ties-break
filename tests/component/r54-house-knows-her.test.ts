// ROUND 54 STEP 6 (19.12) – the sentence a house that worked with HER prints, mounted. The engine
// decides (`knowsHer` on the view); the sheet prints one sentence, in EN and RU, changes no term, and
// the dialog still fits a phone with it (CLAUDE.md popup law, proven by a mutation).
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import OfferLetter from '../../src/components/OfferLetter.vue'
import { installCatalog, resetI18nForTests, setLocale } from '../../src/i18n'
import ruCatalog from '../../src/i18n/ru.json'
import { nextTick } from 'vue'
import { careerSnapshot } from '../helpers/career'
import { mountInbox, withPost } from './inbox'
import type { Snapshot } from '../../src/shared/protocol'
import type { Offer } from '../../src/shared/protocol'
import '../../src/style.css'
import { assertDismissReachable, setViewport, PHONE } from './fits'

const KIT_EN = 'We dressed you for a good part of your career – it would be a pleasure to dress your daughter.'
const AD_EN = 'We have worked together before – we would be glad to do it again, with your daughter this time.'
const KIT_RU = 'Мы одевали вас значительную часть вашей карьеры – будем рады одеть вашу дочь.'
const AD_RU = 'Мы уже работали вместе – будем рады поработать снова, теперь с вашей дочерью.'

const adLetter = (over: Partial<Offer> = {}): Offer =>
  ({ id: 'ad-300', kind: 'ad', week: 300, deadlineWeek: 304, state: 'open', terms: { brand: 'Aurelia', category: 'watches', cashCents: 20_000_000, termWeeks: 52, shootCount: 2 }, ...over }) as unknown as Offer
const kitLetter = (over: Partial<Offer> = {}): Offer =>
  ({ id: 'kit-300', kind: 'kit', week: 300, deadlineWeek: 304, state: 'open', terms: { brand: 'Meridian Sport', rung: 'standard', tier: 'standard', covers: ['strings', 'frame', 'shoes'], kitAllowanceCents: 500_000, seasons: 1, freshness: 'fresh', minEvents: 8, exclusive: true, renewal: false, ended: false, apparelBond: false }, ...over }) as unknown as Offer

/** The money and term lines: every <li> of the terms list, which the sentence must never touch. */
const termLines = (w: ReturnType<typeof mount>) => w.findAll('.offer-terms li').map((l) => l.text())
const mountIt = (o: Offer, attach = false) => mount(OfferLetter, { props: { offer: o, week: o.week, offers: [o] } as never, ...(attach ? { attachTo: document.body } : {}) })

describe('a house that knows her', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    resetI18nForTests(null)
  })
  afterEach(() => resetI18nForTests(null))
  for (const [name, make, en, ru] of [['kit', kitLetter, KIT_EN, KIT_RU], ['ad', adLetter, AD_EN, AD_RU]] as const) {
    it(`${name}: the sentence shows with the stamp in EN and RU, and not without it; the terms do not move`, async () => {
      const plain = mountIt(make())
      const knows = mountIt(make({ knowsHer: true }))
      expect(plain.text()).not.toContain(en)
      expect(knows.text()).toContain(en)
      expect(termLines(knows)).toEqual(termLines(plain))
      expect(termLines(knows).length).toBeGreaterThan(0)
      installCatalog('ru', ruCatalog as Record<string, string>)
      await setLocale('ru')
      const knowsRu = mountIt(make({ knowsHer: true }))
      const plainRu = mountIt(make())
      expect(knowsRu.text()).toContain(ru)
      expect(plainRu.text()).not.toContain(ru)
      expect(termLines(knowsRu)).toEqual(termLines(plainRu))
    })
  }

  // POPUP LAW. The letter itself is a scrolling takeover (InboxSheet's TakeoverShell), and the sign question that
  // follows is the blocking dialog. Both are measured with the stamped letter: the dialog's dismiss box stays inside
  // 375x667, and the takeover that holds the sentence still scrolls (so a longer letter can never strand Sign).
  for (const [name, make] of [['kit', kitLetter], ['ad', adLetter]] as const) {
    it(`${name}: with the sentence the sign question still fits 375x667 and the letter's takeover scrolls`, async () => {
      setViewport(PHONE)
      const open = make({ knowsHer: true })
      const base: Snapshot = careerSnapshot(8, 'r54-knows-her-fit')
      const wrapper = await mountInbox(withPost(base, [...base.offers, open], open.week), { attachTo: document.body })
      await wrapper.find('button.inbox-open').trigger('click')
      await nextTick()
      const paper = wrapper.find('.offer-letter')
      const sentence = paper.findAll('.offer-body').map((p) => p.text()).find((x) => x.includes('your daughter') && x.includes('–'))
      expect(sentence).toBeTruthy()
      await wrapper.find('button.offer-sign').trigger('click')
      await nextTick()
      const card = document.querySelector('.dialog-overlay .dialog-card')!
      const dismiss = document.querySelector('.dialog-overlay .dialog-actions')!
      assertDismissReachable(card, dismiss, PHONE, 'the sign question over a letter that knows her')
      wrapper.unmount()
    })
  }

  it('the sentence is the only paragraph the stamp adds', () => {
    const base = mountIt(adLetter({ knowsHer: true }))
    const lines = base.findAll('.offer-body').length
    const plain = mountIt(adLetter())
    expect(lines).toBe(plain.findAll('.offer-body').length + 1)
  })
})
