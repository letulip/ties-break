// ⭐⭐⭐ ROUND 46 #9 + #10 – THE EPILOGUE'S RECKONING, MOUNTED.
//
// The owner finished a career holding $10M+ liquid, a $20M+ fund, houses, an academy and a brand,
// and this page told him «$13M won against $83M spent» and a best rank of #27 over a career that
// touched #17. Both numbers are the LAST page of the game, so both get a mounted net rather than a
// source pin – the engine arms live in `tests/round46-career-money.test.ts` and
// `tests/round46-best-rank.test.ts`, and these are about what the screen actually renders.
//
// ⚠ THE WORDS ARE HIS AND NOTHING HERE ASKS THEM TO CHANGE (invariant 4). «Won», «Spent»,
// «Seasons», «Best rank» and «Titles» are asserted present and unmoved; the two new rows are DRAFTS
// (docs/plans/life-wave-7-strings-2026-09.md, R46-1 / R46-2) and are asserted to be ABSENT on a
// career that has nothing for them to say – which is what keeps every existing career's page the
// page it already was.
//
// ⭐⭐⭐ RE-AIMED 18.09 BY RULING 2 OF THAT DAY, AND BY HIM RATHER THAN BY THIS FILE. R46-3 put the
// first label to him as a draft – «Won» prints `prizeCents`, which is only the family's HALF of the
// prize cheques – and he answered «да, пойдет». So the first label is now «The family's share»; the
// FIGURE under it did not move and neither did the other four. The paragraph above is left as
// written because it is the record of what was true before he ruled.
// ⭐⭐⭐ RE-AIMED 06.10 BY ROUND 47 (items 2, 4, 5 and 6 – his words are quoted on docs/rounds/round-47.md): every
// money figure on the page prints through `formatCentsCompact` now («I asked for the millions shortened»), the
// shelf row «Still owned» left as redundant with the portfolio («one of them looks redundant»), the three
// counting rows became ONE row in the order he named them, and the figure grid no longer counts columns («the
// layout still moves and the numbers jump»). Each arm that moved says so beside it; the labels did not move.
// ⭐⭐⭐ RE-AIMED 07.10 BY HIS ROUND 48 #3 – HIS SECOND RULING OF THAT DAY (docs/decisions.md, 07.10 second batch), AND BY HIM
// RATHER THAN BY THIS FILE: the «Family's share» row LEFT the money list and «Spent» became «Tennis & trips», leaving three
// numbers. «The labels did not move» above was true of round 47 and is the record of it. Every arm below that asserted either
// label moved with the date beside it; the new claims (the three-label sequence, the absence, the caps) live in
// tests/component/r48-b1-ending-page.test.ts.
import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import EndingScreen from '../../src/components/EndingScreen.vue'
import { useGameStore } from '../../src/stores/game'
import { moneyOf } from '../helpers/careerMoney'
import { formatCentsCompact } from '../../src/shared/money'
import { dynastyOf } from '../helpers/dynastyHandover'
import type { AlbumPage, CareerEndingType, CareerMoney, EndingView, Snapshot } from '../../src/shared/protocol'
import '../../src/style.css'

const TOTALS = { earnedCents: 4_000_000_00, spentCents: 3_000_000_00, prizeCents: 1_500_000_00, weeksLostToInjury: 0, longestLayoff: null, everMasseur: false, everPsychologist: false }

function albumPage(slot: number): AlbumPage {
  return {
    slot,
    why: `why ${slot}`,
    caption: `caption ${slot}`,
    fact: `fact ${slot}`,
    week: 52 * slot,
    seasonIndex: slot,
    stage: 'teen',
    emotion: 'norm',
    empty: false,
  }
}

function endingView(over: Partial<EndingView> = {}, money: Partial<CareerMoney> = {}): EndingView {
  return {
    ending: {
      type: 'natural' as CareerEndingType,
      week: 900,
      ageYears: 31,
      detail: 'she stopped at thirty-one',
      resumesWeek: null,
    },
    closing: albumPage(7),
    scroll: [],
    handoff: { childBorn: false, freshCapitalFork: true, resumesWeek: null, resumesAgeYears: null },
    totals: TOTALS,
    money: moneyOf(TOTALS, money),
    seasonsPlayed: 15,
    bestRank: 17,
    bestRankTrack: 'wta',
    titles: 9,
    oneMoreYearCount: 0,
    academy: null,
    lifetimeDeal: null,
    college: null,
    // ⚠ WAVE 10 T1 – the ending view carries the inheritance block on EVERY ending (his 20.09
    // ruling: the door never closes), so the type requires it here too. `dynastyOf`'s default is the
    // humblest block the engine can produce, so this fixture means exactly what it meant before.
    dynasty: dynastyOf(),
    ...over,
  }
}

function patch(view: EndingView): void {
  useGameStore().$patch({
    snapshot: {
      ageYears: 31,
      week: 900,
      kidRank: 17,
      fundsCents: 1234_00,
      careerTotals: TOTALS,
      careerMoney: view.money,
      ending: view,
    } as unknown as Snapshot,
  })
}

describe('⭐⭐⭐ round 46 #9 – what the epilogue prints for «Spent» (now «Tennis & trips», 07.10)', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('⭐⭐⭐ prints the money that LEFT, never the total that counts the family\'s own holdings', async () => {
    // A family that put $2,000,000 of its $3,000,000 outgoings into things it still owns.
    patch(endingView({}, { heldCents: 2_000_000_00, outlayCents: 1_000_000_00, holdingsCents: 2_600_000_00 }))
    const w = mount(EndingScreen)
    const totals = w.find('.ending-totals')
    // ⭐ RE-AIMED 07.10 (round 48 #3): it asserted «Spent» – «the label is his and does not move» – and he moved it himself
    // in his second ruling of that day: the row reads «Tennis & trips» now, over the same figure.
    expect(totals.text(), 'the label is his: «Spent» until 07.10, «Tennis & trips» since his ruling').toContain('Tennis & trips')
    // ⚠⚠ THE ARM. Point the template back at `view.totals.spentCents` and this pair flips: measured
    // 18.09, 1 of the 5 tests in this file goes red (this one, on both of its assertions).
    expect(totals.text(), 'what left for good').toContain(formatCentsCompact(1_000_000_00))
    expect(totals.text(), 'and not the gross that includes the fund and the house').not.toContain(
      formatCentsCompact(3_000_000_00),
    )
    w.unmount()
  })

  it('⭐⭐ names her own account – and the shelf has no row of its own any more (round 47 #6)', async () => {
    patch(
      endingView({}, { heldCents: 2_000_000_00, outlayCents: 1_000_000_00, holdingsCents: 2_600_000_00, herAccountCents: 900_000_00 }),
    )
    const w = mount(EndingScreen)
    const totals = w.find('.ending-totals')
    expect(totals.text()).toContain('Her account')
    expect(totals.text()).toContain(formatCentsCompact(900_000_00))
    // ⭐⭐⭐ RE-AIMED 06.10 BY HIS ROUND 47 #6: «what is the difference between still owned and the family's
    // portfolio? it seems one is redundant». The shelf at value is NESTED inside the portfolio (wallet + shelf), so
    // the row that said less left, and this arm used to pin it present. ⚠⚠ THE ARM. Put the row back in the
    // template and this goes red: measured 06.10, RED [1 test, 2 assertions]. The engine still hands
    // `holdingsCents` (the season popup reads it) – the screen just does not print it.
    expect(totals.text(), 'the redundant row is gone').not.toContain('Still owned')
    expect(totals.text(), 'and the shelf figure is not printed on its own').not.toContain(formatCentsCompact(2_600_000_00))
    w.unmount()
  })

  it('⚠ ...and says NOTHING about either on a career that owned nothing and was never paid a cheque of her own', async () => {
    patch(endingView())
    const w = mount(EndingScreen)
    const totals = w.find('.ending-totals')
    expect(totals.text(), 'no row about an account she has not got').not.toContain('Her account')
    expect(totals.text(), 'and none about holdings that do not exist').not.toContain('Still owned')
    // ...and «Spent» (now «Tennis & trips», 07.10) is the accumulator, unchanged, which is what every career before the
    // shelf reads.
    expect(totals.text()).toContain(formatCentsCompact(TOTALS.spentCents))
    w.unmount()
  })

  it('⭐⭐⭐ RULING A, 18.09 – the family\'s portfolio gets its own row, and it renders on EVERY career', async () => {
    // «А отдельной строчкой напишем целиковый срез портфеля семьи по деньгам в кошельке и всем
    // магазине на круг» – the wallet plus the shelf at value, folded engine-side by `careerMoney`.
    patch(endingView({}, { holdingsCents: 2_600_000_00, portfolioCents: 2_812_340_00 }))
    const w = mount(EndingScreen)
    const totals = w.find('.ending-totals')
    // ⚠⚠ THE ARM. Delete the row from the template and this goes red on its first assertion –
    // measured 18.09, RED [1 test].
    expect(totals.text(), 'the drafted label – R46-7').toContain("Family's portfolio")
    expect(totals.text(), 'and the engine\'s own figure, not a sum done in the template').toContain(
      formatCentsCompact(2_812_340_00),
    )
    // ...and it sits after «Spent» and before the three counting rows (RE-AIMED 06.10, round 47 #6: it used to
    // follow «Still owned», the row that left), so the pins below on his own labels are untouched by it.
    // ⭐⭐⭐ RE-AIMED 07.10 BY HIS ROUND 48 #3: the first label is «Tennis & trips» now. ⚠⚠ THIS ONE HAD TO MOVE FOR A REASON
    // BEYOND THE WORDING: left on 'Spent', `indexOf` returns -1 and «greater than -1» passes for ANY position of the row –
    // the arm would have gone VACUOUS and stayed green, which is the failure a renamed label hides in a pin like this.
    const labels = w.findAll('.ending-totals dt').map((d) => d.text())
    expect(labels.indexOf('Tennis & trips'), 'the label this arm measures from is on the page at all').toBe(0)
    expect(labels.indexOf("Family's portfolio")).toBeGreaterThan(labels.indexOf('Tennis & trips'))
    expect(labels.indexOf("Family's portfolio")).toBeLessThan(labels.indexOf('Seasons'))
    w.unmount()

    // ⚠ AND IT IS NOT CONDITIONAL, unlike the two draft rows above it. A family that owns nothing
    // still HAS a portfolio – it is the wallet – and a row that vanished on a poor career would
    // answer his question for rich careers only.
    setActivePinia(createPinia())
    patch(endingView({}, { portfolioCents: 1234_00 }))
    const w2 = mount(EndingScreen)
    expect(w2.find('.ending-totals').text(), 'the poor career gets the row too').toContain("Family's portfolio")
    w2.unmount()
  })

  it('⚠ a full page of figures cannot push it sideways – the label|figure grid never depends on the width', async () => {
    // ⭐⭐⭐ RE-AIMED 06.10 BY HIS ROUND 47 #4 («the layout still moves and the numbers jump»). THE ARM THIS
    // REPLACES pinned `auto-fit` – a column COUNT that changed with the width, which is the dance he reported.
    // What it protected (nothing pushes the page sideways; a long label gives ground vertically) is now carried
    // by a grid whose columns do not depend on the width at all: `minmax(0, 1fr) auto`, row wrappers
    // `display: contents`, the label allowed to wrap. Seven cells now: the shelf row left (#6).
    // ⭐ RE-AIMED 07.10 BY HIS ROUND 48 #3: SIX cells now – the «Family's share» row left too (his second ruling of that day),
    // so the page is three money rows and the three facts.
    // ⚠⚠ THE ARM. Put `auto-fit` back, or `white-space: nowrap` on the label, and this goes red: measured
    // 06.10, RED [1 test, 1 assertion each].
    patch(endingView({}, { herAccountCents: 900_000_00, holdingsCents: 2_600_000_00, portfolioCents: 2_812_340_00 }))
    const w = mount(EndingScreen, { attachTo: document.body })
    const dl = document.querySelector('.ending-totals')!
    expect(dl.querySelectorAll('dt')).toHaveLength(6)
    const money = document.querySelector('.ending-money')!
    expect(getComputedStyle(money).gridTemplateColumns, 'two stable columns, never a count').toContain('minmax(0, 1fr)')
    expect(getComputedStyle(money).gridTemplateColumns).not.toContain('auto-fit')
    const label = [...dl.querySelectorAll('dt')].find((d) => d.textContent === "Family's portfolio")!
    expect(getComputedStyle(label).whiteSpace, 'the longest label may give ground vertically').not.toBe('nowrap')
    w.unmount()
    document.body.innerHTML = ''
  })

  // ⭐⭐⭐ RE-AIMED 07.10 BY HIS ROUND 48 #3 – this test was «the five labels are all still on the page, in his order, and the
  // first is the one HE renamed», and neither half is true of the page any more: «Family's share» left and «Spent» became
  // «Tennis & trips». The assertions below are the record of what he ruled, in the order he ruled it.
  it('⚠ the money labels are on the page in his order – Tennis & trips first, the share row gone – and the three facts follow', async () => {
    patch(endingView({}, { herAccountCents: 900_000_00, holdingsCents: 2_600_000_00 }))
    const w = mount(EndingScreen)
    const labels = w.findAll('.ending-totals dt').map((d) => d.text())
    // ⭐⭐⭐ RULING 2, 18.09 («да, пойдет» on draft R46-3) – and this is the assertion that moved with
    // it. ⚠ THE PIN ASSERTS WHAT THE STRING IS, so a pin moving is exactly what a ruled rename looks
    // like and is the ONE diff no test can catch on its own: it is the dated note beside it that
    // makes the move accountable, not the green run. ⚠⚠ THE ARM, for what the pin CAN do – put
    // `Won` back in the template and this goes red: measured 18.09, RED [1 test].
    //
    // ⭐ RE-AIMED LATER THE SAME DAY BY RULING B, AND AGAIN BY HIM RATHER THAN BY THIS FILE:
    // «давай Family's share напишем?» – the article goes. The paragraph above is left as written
    // because it is the record of the first spelling; this is the second, and the figure under the
    // label has still never moved. ⚠⚠ THE ARM. Put the article back and this goes red: measured
    // 18.09, RED [1 test, 1 assertion].
    //
    // ⭐⭐⭐ RE-AIMED 07.10 BY HIS ROUND 48 #3 – HIS SECOND RULING OF THAT DAY (docs/decisions.md, 07.10 second batch), AND AGAIN BY
    // HIM: the share row «can simply go», «Spent» is renamed TENNIS & TRIPS, and three numbers are left. The two paragraphs above
    // are left as written – they are the record of 18.09, spelling included, for the row that has now left. It read
    // `labels[0]` toBe("Family's share") and `labels[1]` toBe('Spent'). The label he spelled on 18.09 is asserted ABSENT now, and
    // the first label is the one he typed (the page shows it in capitals – the caps are asserted in r48-b1-ending-page.test.ts).
    expect(labels, 'the row he spelled on 18.09 has left the page').not.toContain("Family's share")
    expect(labels, 'and nothing else acquired the old word').not.toContain('Won')
    expect(labels, '«Spent» is renamed, not duplicated').not.toContain('Spent')
    expect(labels[0]).toBe('Tennis & trips')
    // ⭐ RE-AIMED 06.10 BY HIS ROUND 47 #5 («best rank, titles and seasons are better in one row»): the three
    // counting rows are ONE row now, in the order he named them. ⚠⚠ THE ARM. Swap two of them back in the
    // template and this goes red: measured 06.10, RED [1 test, 1 assertion].
    expect(labels.slice(-3)).toEqual(['Best rank', 'Titles', 'Seasons'])
    w.unmount()
  })
})

describe('⭐⭐ round 46 #10 – the best rank the epilogue prints', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('⭐⭐ prints the rank the engine hands it, and a dash when she never held one', async () => {
    patch(endingView({ bestRank: 17, bestRankTrack: 'wta' }))
    const w = mount(EndingScreen)
    expect(w.find('.ending-totals').text()).toContain('#17')
    w.unmount()

    setActivePinia(createPinia())
    patch(endingView({ bestRank: null, bestRankTrack: null }))
    const w2 = mount(EndingScreen)
    const row = w2.findAll('.ending-totals div').find((d) => d.text().includes('Best rank'))
    expect(row?.text(), 'a rank she never had is a dash, never a number').toContain('–')
    w2.unmount()
  })
})
