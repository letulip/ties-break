// W2-ENDINGS – the epilogue and the two blocking questions, MOUNTED.
//
// Mounted rather than source-pinned on purpose (CLAUDE.md's own gotcha: "prefer a mounted test to a
// source pin"). What these assert is behaviour the album cannot be refactored out of: seven pages
// turned one at a time, the selection rule visible on every one of them, the caption on the
// polaroid's own lip, and an empty slot 3 that says the money never came without softening it.
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import EndingScreen from '../../src/components/EndingScreen.vue'
import ForkDialog from '../../src/components/ForkDialog.vue'
import RetirementDialog from '../../src/components/RetirementDialog.vue'
import { useGameStore } from '../../src/stores/game'
import { moneyOf } from '../helpers/careerMoney'
import { dynastyOf } from '../helpers/dynastyHandover'
// ⭐ THE LONG GOODBYE STEP 4 – her last word is the ENGINE's sentence, and the card renders it. The
// pin goes through the symbol so a re-wording moves the assertion with the copy.
import { ENDING_TITLE, lastWordLine } from '../../src/engine/ending'
import type { AlbumPage, CareerEndingType, EndingView, Snapshot } from '../../src/shared/protocol'

function albumPage(slot: number, over: Partial<AlbumPage> = {}): AlbumPage {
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
    ...over,
  }
}

function endingView(type: CareerEndingType = 'stopped', over: Partial<EndingView> = {}): EndingView {
  return {
    ending: { type, week: 265, ageYears: 19, detail: 'she stopped at nineteen', resumesWeek: null },
    closing: albumPage(7),
    scroll: [
      { seasonIndex: 0, year: 2031, ageYears: 14, rows: [{ week: 12, label: 'Title', detail: 'Local Open' }] },
    ],
    handoff: { childBorn: false, freshCapitalFork: true, resumesWeek: null, resumesAgeYears: null },
    totals: { earnedCents: 100_00, spentCents: 50_000_00, prizeCents: 0, weeksLostToInjury: 0, longestLayoff: null, everMasseur: false, everPsychologist: false },
    // ⭐ ROUND 46 #9 – derived from the totals above, never stated twice (see `moneyOf`).
    money: moneyOf({ earnedCents: 100_00, spentCents: 50_000_00, prizeCents: 0, weeksLostToInjury: 0, longestLayoff: null, everMasseur: false, everPsychologist: false }),
    seasonsPlayed: 5,
    bestRank: 88,
    bestRankTrack: 'wta',
    titles: 2,
    oneMoreYearCount: 0,
    // ⭐ round 29 part two #10: null unless the fixture built academy stages – the default career
    // never did, so the line's ABSENCE is part of every existing arm for free.
    academy: null,
    // ⭐ round 39 #3: null unless the fixture signed the lifetime letter – same shape, same free
    // absence arm on every existing fixture.
    lifetimeDeal: null,
    // ⭐ P5: null unless the fixture is a career sitting between two college years. The screen's
    // "another year?" question is drawn from this and from nothing else.
    college: null,
    // ⚠ WAVE 10 T1 – the ending view carries the inheritance block on EVERY ending (his 20.09
    // ruling: the door never closes), so the type requires it here too. `dynastyOf`'s default is the
    // humblest block the engine can produce, so this fixture means exactly what it meant before.
    dynasty: dynastyOf(),
    ...over,
  }
}

function patchSnapshot(fields: Record<string, unknown>): void {
  const game = useGameStore()
  game.$patch({ snapshot: { ageYears: 19, week: 265, kidRank: 88, fundsCents: 1234_00, careerTotals: { earnedCents: 0, spentCents: 0, prizeCents: 0 }, careerMoney: moneyOf({ earnedCents: 0, spentCents: 0, prizeCents: 0, weeksLostToInjury: 0, longestLayoff: null, everMasseur: false, everPsychologist: false }), ...fields } as unknown as Snapshot })
}

describe('the album', () => {
  beforeEach(() => setActivePinia(createPinia()))

  // ROUND 46 #18 – THE REEL LEFT, THE LAST PAGE STAYED. This case was «shows ONE page at a time, and turns»;
  // the six pages before the last and the pager that turned them are gone, so it now says what is drawn.
  it('shows the LAST page only, with no pager and no «n / 7»', async () => {
    patchSnapshot({ ending: endingView() })
    const w = mount(EndingScreen)
    expect(w.findAll('.album-page')).toHaveLength(1)
    expect(w.text()).toContain('why 7')
    expect(w.text()).not.toContain('why 1')
    expect(w.text()).not.toMatch(/\d \/ 7/)
    expect(w.findAll('.album-arrow'), 'no Back / Next').toHaveLength(0)
    w.unmount()
  })

  it('⚠ the caption is ON THE POLAROID, in the handwriting face – the owner asked for it there', () => {
    patchSnapshot({ ending: endingView() })
    const w = mount(EndingScreen)
    const caption = w.find('.tb-polaroid .tb-polaroid-caption')
    expect(caption.exists()).toBe(true)
    expect(caption.text()).toBe('caption 7')
    w.unmount()
  })

  it('⚠ the selection rule is on the last page, empty or not', async () => {
    for (const empty of [false, true]) {
      patchSnapshot({
        ending: endingView('stopped', {
          closing: empty ? albumPage(7, { empty: true, fact: null, week: null }) : albumPage(7),
        }),
      })
      const w = mount(EndingScreen)
      expect(w.find('.album-why').text().length).toBeGreaterThan(0)
      w.unmount()
    }
  })

  it('⚠ an EMPTY last slot says so with no fact and no consolation', async () => {
    patchSnapshot({
      ending: endingView('stopped', {
        closing: albumPage(7, { empty: true, fact: null, week: null }),
      }),
    })
    const w = mount(EndingScreen)
    expect(w.text()).toContain('why 7')
    expect(w.find('.album-fact').exists()).toBe(false)
    expect(w.find('.album-when').exists()).toBe(false)
    w.unmount()
  })

  it('the hand-off is an OFFER on the last page, and the record is reachable from it', async () => {
    patchSnapshot({ ending: endingView() })
    const w = mount(EndingScreen)
    expect(w.find('.ending-foot').exists()).toBe(true)
    expect(w.text()).toContain('Raise another')
    await w.find('.ending-link').trigger('click')
    expect(w.text()).toContain('The whole record')
    expect(w.text()).toContain('Local Open')
    w.unmount()
  })

  // ⭐ ROUND 29 PART TWO #10 – THE ACADEMY LINE ON THE FOOT, the-shop §10.4 settled (his ruling is
  // quoted on `AcademyEpilogue` in the protocol; no Cyrillic here – this file mounts templates).
  // The engine hands facts and the template writes the fixed sentence, so the mounted claims are:
  // the earning shape names income, the not-earning shape does not, and no academy means NO line –
  // three arms, one of which every other fixture in this file already carries (academy: null).
  it('⭐ #10 – the last page names the academy: what stands, and what it earns', async () => {
    patchSnapshot({
      ending: endingView('natural', {
        // The four stages' bases at the reputation cap – the real ceiling a career can hold
        // (world/business.ts: (95_000 + 250_000 + 380_000) × 4 cents).
        academy: { stagesBuilt: 4, totalStages: 4, weeklyIncomeCents: 29_000_00 },
      }),
    })
    const w = mount(EndingScreen)
    const text = w.text()
    expect(text).toContain('Her academy stands – 4 of 4 stages built – and it earns $29,000 a week.')
    w.unmount()
  })

  it('⚠ #10 – stages that do not earn are named without an income, and no academy is NO line', async () => {
    patchSnapshot({
      ending: endingView('natural', {
        academy: { stagesBuilt: 1, totalStages: 4, weeklyIncomeCents: 0 },
      }),
    })
    const w = mount(EndingScreen)
    expect(w.text()).toContain('Her academy is begun – 1 of 4 stages built.')
    expect(w.text()).not.toContain('a week.')
    w.unmount()

    // ...and the family that never built one reads nothing about academies at all.
    patchSnapshot({ ending: endingView('natural') })
    const bare = mount(EndingScreen)
    expect(bare.text()).not.toContain('academy')
    bare.unmount()
  })

  // ⭐⭐⭐ RE-AIMED BY ROUND 47 #12, AND THE OLD CLAIM WAS THE DEFECT WRITTEN DOWN AS A GUARD. It
  // read «the hand-off asks EXACTLY ONE question, and it is the capital fork»: it pressed the offer,
  // counted the three capital cards, picked one and asserted `game.newCareer` had been called with
  // that background. Every one of those assertions passed while the owner watched the press drop him
  // into the game at thirteen – because creating the career here IS what took him there.
  //
  // The hand-off asks nothing now: it hands the player to the childhood, which asks the same
  // question on its first card along with her name, her birthday and her country. So what is left to
  // claim HERE is the epilogue's own half – one control, one event, and no career created by this
  // screen. Where the press LANDS is a route and is pinned where routes can be seen, on the mounted
  // shell in tests/component/r47-raise-another-route.test.ts.
  it('⚠ the hand-off asks NOTHING – one control, one event, and no career made here', async () => {
    patchSnapshot({ ending: endingView() })
    const game = useGameStore()
    const spy = vi.spyOn(game, 'newCareer').mockResolvedValue(undefined)
    const w = mount(EndingScreen)
    // ROUND 46 #18: the footer LEADS with «View the album» now, so «the first pill» is no longer the
    // hand-off – the hand-off's control is found by what it says, which is what this case is about.
    await w.findAll('.tb-pill').find((b) => b.text() === 'Raise another')!.trigger('click')
    expect(w.findAll('.ending-fork-option'), 'the capital fork is back').toHaveLength(0)
    expect(w.emitted('newCareer')?.length, 'one press, one event').toBe(1)
    expect(spy, 'the epilogue created a career of its own').not.toHaveBeenCalled()
    w.unmount()
  })

  it('⚠ COLLEGE offers a way back instead of a new career – the only ending that resumes', async () => {
    // ⭐ GUARD RE-AIMED TWICE, NEVER WEAKENED. The claim is unchanged and it is the load-bearing one:
    // on a college ending this screen offers a WAY BACK and never the hand-off.
    //   P5 (16.08) moved the offer from one pill reading «Four years later –» to the year just lived
    //   plus two answers, because the sport's own case is an early return (Diana Shnaider left NC
    //   State after about a season).
    //   ⭐⭐⭐ ROUND 24 (#2b) moved the year block OFF THIS SCREEN ENTIRELY – college weeks run on the
    //   Home shell now, because showing the player the album mid-career read as «карьера
    //   закончилась». So what reaches the epilogue on a college ending is the ONE state App.vue's
    //   `showCollege` does not route away: type 'college' with NO progress view, which no live path
    //   produces and which must still not dead-end. That is the branch asserted here, and it is why
    //   `college` is null in the fixture. The live surface is
    //   tests/component/college-second-act.test.ts (Home) and the routing itself is
    //   tests/component/round24-college-shell.test.ts.
    patchSnapshot({
      ending: endingView('college', {
        ending: { type: 'college', week: 265, ageYears: 19, detail: 'x', resumesWeek: 317 },
        handoff: { childBorn: false, freshCapitalFork: true, resumesWeek: 317, resumesAgeYears: 20 },
        college: null,
      }),
    })
    const w = mount(EndingScreen)
    expect(w.text()).toContain('Another year')
    expect(w.text()).not.toContain('Raise another')
    w.unmount()
  })

  // ⭐ THE LONG GOODBYE STEP 4 – THE EPILOGUE STILL OPENS ON EVERY ENDING, COLLEGE INCLUDED. Step 4
  // rewrote the `natural` ending's detail line into her own voice, and `CareerEndingType` is a
  // closed set of six that this screen has to survive whichever one it is handed. College is in the
  // sweep on purpose: it is the one ending that can be RESUMED, so its epilogue is read by a player
  // whose career is still alive, and it is the one the album has already been re-aimed for twice.
  it('⚠ opens on every ending type, college included – the whole album, to the last page', async () => {
    // ⭐ ROUND 45 – DERIVED, NOT LISTED. `ENDING_TITLE` is TOTAL over `CareerEndingType`, so its
    // keys are every ending there is and a new one joins this sweep by existing. The hand-written
    // array this replaces would have let `peak` and `fall` ship without the screen ever mounting
    // them, which is exactly the hole the round's own compiler argument is about.
    const types = Object.keys(ENDING_TITLE) as CareerEndingType[]
    expect(types.length, 'the sweep emptied itself').toBeGreaterThanOrEqual(8)
    for (const type of types) {
      setActivePinia(createPinia())
      patchSnapshot({
        ending: endingView(type, {
          ending: {
            type,
            week: 1453,
            ageYears: 41,
            // The natural ending's real fragment, as `endingForRetirement` now writes it.
            detail: type === 'natural' ? '41, and nobody had to ask her' : `detail for ${type}`,
            resumesWeek: type === 'college' ? 317 : null,
          },
          oneMoreYearCount: 4,
        }),
      })
      const w = mount(EndingScreen)
      expect(w.findAll('.album-page'), `${type}: no page rendered`).toHaveLength(1)
      // The hand-off foot is the last page's own block, and it is the half a mount alone would miss.
      expect(w.text(), `${type}: the record never opened`).toContain('The whole record')
      // ⭐ RE-AIMED 07.10 BY HIS ROUND 48 #4: it read «She said one more year 4 times» and the failure message said the count
      // «is not hers» – and it was not her who said it, it was the parent who proposed it (the owner's ruling, the draft
      // R47-S4 of round 47's ledger). The page line is the parent's now; the count is the same count.
      // ⚠ RE-AIMED AGAIN 12.10 (round 49 №9, «убрать всю строку»): the line itself left the page by the owner's word,
      // so the sweep asserts its absence on every ending type. The count stays on the wire for the natural blurb's v-if.
      expect(w.text(), `${type}: the one-more-year note survived №9`).not.toContain('You said one more year')
      w.unmount()
    }
  })

  it('renders for the nineteen-year-old who never turned pro – nothing earned, and the last page is drawn', () => {
    patchSnapshot({
      ending: endingView('stopped', {
        closing: albumPage(7),
        totals: { earnedCents: 0, spentCents: 41_000_00, prizeCents: 0, weeksLostToInjury: 0, longestLayoff: null, everMasseur: false, everPsychologist: false },
      }),
    })
    const w = mount(EndingScreen)
    expect(w.findAll('.album-page'), 'the last page, alone').toHaveLength(1)
    expect(w.findAll('.album-dots'), 'no dots – the reel left in round 46 #18').toHaveLength(0)
    expect(w.find('.ending-foot').exists(), 'and the figures and the doors are there').toBe(true)
    w.unmount()
  })
})

describe('the fork at nineteen', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('offers three answers and has no way out that is not one of them', () => {
    // ⚠ `collegeOpen` WAS PART OF THIS PAYLOAD UNTIL 16.08 and it is off the wire now: the owner
    // removed the rule that could shut the college answer, so three answers is the ONLY case.
    patchSnapshot({ fork: { askedWeek: 265, ageYears: 19 } })
    const w = mount(ForkDialog)
    const answers = w.findAll('.fork-answer')
    expect(answers).toHaveLength(3)
    expect(w.text()).toContain('Turn professional')
    // ⚠ RE-AIMED 12.08 (round-17 B), NOT WEAKENED. The button read "Take the scholarship" and now
    // reads "Take the college place": the academy's travel grant is also called a scholarship, in
    // the feed and on two screens, and the owner read the two as one thing and asked whether a W75+
    // result before nineteen would cost her the academy. It cannot – they are separate mechanisms –
    // so the word had to stop being shared. The assertion follows the button; the claim is
    // unchanged, and it is stricter for naming college explicitly.
    expect(w.text()).toContain('Reserve the college place')
    expect(w.text()).toContain('Stop here')
    // ⚠ NO PRIMARY. «Stop» must be able to be the right answer, so the card may not style one of
    // them as the correct one - all three carry the same class and none is a PrimaryPill.
    expect(w.findAll('.tb-pill')).toHaveLength(0)
    w.unmount()
  })

  it('an answer is a command, and it is the only exit', async () => {
    // ⚠ `collegeOpen` WAS PART OF THIS PAYLOAD UNTIL 16.08 and it is off the wire now: the owner
    // removed the rule that could shut the college answer, so three answers is the ONLY case.
    patchSnapshot({ fork: { askedWeek: 265, ageYears: 19 } })
    const game = useGameStore()
    const spy = vi.spyOn(game, 'answerFork').mockResolvedValue(undefined)
    const w = mount(ForkDialog)
    await w.findAll('.fork-answer')[2].trigger('click')
    // ⚠ RE-AIMED 17.08, NOT LOOSENED: `answerFork` gained a second argument (the college place the
    // player picked) and «stop» carries none, which this now states explicitly rather than by
    // omission. A tier riding on the stop answer would be a shape the engine has to re-validate for
    // no reason – see the command's own note in `protocol.ts`.
    expect(spy).toHaveBeenCalledWith('stop', undefined)
    w.unmount()
  })

  // ⭐⭐ ROUND-17 #6's CASE IS RETIRED BY AN OWNER RULING OF 16.08, AND THE RECORD MATTERS BECAUSE
  // THE CASE ITSELF WAS RIGHT TWICE OVER. It read *"drops the college place once she is earning on
  // the tour, and keeps the other two equal"*, and it had already been re-aimed on 12.08 when the
  // button stopped saying "Take the scholarship" – the note it carried is worth keeping: *"that is
  // the whole hazard of a text pin, and it is why the positive assertion below is kept beside it:
  // 'the college answer is gone' and 'the other two are still here' are two claims."*
  //
  // ⚠ WHAT REMOVED IT IS THE RULE, NOT THE TEST: «Колледж – это независимая ветка карьеры … 
  // альтернативная.» There is no state in which the card draws two answers, so the case has no
  // subject. Its surviving half – that removing nothing becomes a recommendation either – is the
  // no-primary assertion, which is already in the three-answer case above and in
  // tests/component/round21-dialogs.test.ts. Nothing about the fork's copy is now unpinned.
  it('⚠ ...and there is no fork state that draws fewer than three, whatever the wire carries', () => {
    // The mutation-proof shape of the retirement: hand the card the OLD flag, in both positions, and
    // watch it change nothing. A `v-if` restored on `fork.collegeOpen` goes red here.
    for (const stale of [{ collegeOpen: false }, { collegeOpen: true }]) {
      patchSnapshot({ fork: { askedWeek: 265, ageYears: 19, ...stale } as never })
      const w = mount(ForkDialog)
      expect(w.findAll('.fork-answer'), `stale ${JSON.stringify(stale)}`).toHaveLength(3)
      expect(w.text()).toContain('Reserve the college place')
      expect(w.findAll('.tb-pill'), 'and still no primary').toHaveLength(0)
      w.unmount()
    }
  })

  // ⭐ ROUND-17 #6/#16 – THE RANK ON THIS CARD NAMES ITS TABLE
  it('⭐ names the table the rank comes from, and it is the one that is hers', () => {
    // It printed `#${snap.kidRank}` under a bare "Her rank" – the INTERNATIONAL (junior) alias, on
    // the one card whose own headline is "The junior ladder is behind her."
    patchSnapshot({
      fork: { askedWeek: 265, ageYears: 19 },
      kidRank: 88,
      activeLadder: 'wta',
      ladders: {
        domestic: { rank: 5, points: 300 },
        itf: { rank: 88, points: 400 },
        wta: { rank: 210, points: 120 },
      },
    })
    const w = mount(ForkDialog)
    const text = w.text()
    expect(text, 'the table is named').toContain('Her professional rank')
    expect(text, 'and the number is that table\'s').toContain('#210')
    expect(text, 'not the junior alias it used to print').not.toContain('#88')
    w.unmount()
  })

  it('⭐ ...and unranked is a reachable answer again, not the tie floor dressed as a standing', () => {
    // `kidRank` is never null (it falls back to `tableSize`), so the old ternary's `unranked` branch
    // was dead. `LadderView.rank` is nullable and means it.
    patchSnapshot({
      fork: { askedWeek: 265, ageYears: 19 },
      kidRank: 512,
      activeLadder: 'wta',
      ladders: {
        domestic: { rank: null, points: 0 },
        itf: { rank: null, points: 0 },
        wta: { rank: null, points: 0 },
      },
    })
    const w = mount(ForkDialog)
    expect(w.text()).toContain('unranked')
    expect(w.text()).not.toContain('#512')
    w.unmount()
  })
})

describe('the natural end', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('from 29 she may always refuse', () => {
    patchSnapshot({ ageYears: 30, retirementOffer: { askedWeek: 900, seasonIndex: 16, reason: 'age', final: false } })
    const w = mount(RetirementDialog)
    expect(w.findAll('.retire-answer')).toHaveLength(2)
    expect(w.text()).toContain('One more year')
    w.unmount()
  })

  // ⚠ RE-AIMED TWICE, NEVER WEAKENED. (1) The long goodbye §3a: it read «at 38 the LAST offer», and
  // 38 was a real number then – `ENDINGS.stopAskingAgeYears`, now deleted – so the fixture moved to
  // the age the shipped 55% threshold actually produces (41). (2) STEP 4: it then read «the copy
  // says the question ran out», which is the game explaining that IT stopped asking. There is no
  // question on this card at all now, so the assertion asks the thing that replaced it – the line
  // is HERS, and it is pinned through the engine's own symbol rather than through a spelling.
  it('⚠ on the LAST offer there is nothing to answer – one control, and the line on it is hers', () => {
    patchSnapshot({
      ageYears: 41,
      oneMoreYearCount: 4,
      retirementOffer: { askedWeek: 1453, seasonIndex: 27, reason: 'age', final: true },
    })
    const w = mount(RetirementDialog)
    const controls = w.findAll('.retire-answer')
    expect(controls).toHaveLength(1)
    expect(w.text(), 'the card printed something other than the engine\'s line').toContain(lastWordLine(4))
    // ⭐ ...and it really is reading the state rather than printing a fixed sentence.
    // ⭐ RE-AIMED 07.10 BY HIS ROUND 48 #4: «She has said one more year 4 times» became «You have said one more year 4 times» –
    // the count sentence after her opening is the parent's (his ruling); the opening itself, «Nobody asked her this time.
    // She said it herself», is truly hers and is asserted untouched in tests/r48-b1-voice-flip.test.ts.
    expect(w.text()).toContain('You have said one more year 4 times')
    // ⚠ THE CONTROL ACKNOWLEDGES, IT DOES NOT ANSWER, and there is no refusal to press.
    expect(controls[0].find('strong').text()).toBe('All right')
    // It must NOT read as a rule that retires her, and it must not grade her either.
    expect(w.text().toLowerCase()).not.toContain('you must')
    w.unmount()
  })

  // ⭐ ROUND-19 #1 – ...AND THE CARD NAMES THE TABLE IT IS TALKING ABOUT.
  // It read «Three seasons and the table has not moved» over a girl who had climbed to #106 in the
  // world, because the rule was reading the junior alias. The rule now asks its question of the
  // ladder she is on, so the sentence has to say which one - the same lesson round-17 #16 shipped
  // when «Season 2035 closed at #79» named no table at all.
  it('the plateau is the same offer asked early, and the card names the table that has not moved', () => {
    patchSnapshot({
      ageYears: 26,
      retirementOffer: { askedWeek: 700, seasonIndex: 12, reason: 'plateau', final: false },
      activeLadder: 'wta',
      ladders: {
        domestic: { rank: 5, points: 300 },
        itf: { rank: 84, points: 0 },
        wta: { rank: 106, points: 420 },
      },
    })
    const w = mount(RetirementDialog)
    expect(w.text(), 'the table is named').toContain('on the professional table and it has not moved')
    expect(w.findAll('.retire-answer')).toHaveLength(2)
    w.unmount()
  })

  it('⭐ ...and it names HER table, not one the game happens to prefer', () => {
    // A national-table girl gets the same sentence about the national table. `activeLadderOfSnapshot`
    // is the one answer, so the card cannot drift from the rule that raised it.
    patchSnapshot({
      ageYears: 26,
      retirementOffer: { askedWeek: 700, seasonIndex: 12, reason: 'plateau', final: false },
      activeLadder: 'domestic',
      ladders: {
        domestic: { rank: 42, points: 300 },
        itf: { rank: null, points: 0 },
        wta: { rank: null, points: 0 },
      },
    })
    const w = mount(RetirementDialog)
    expect(w.text()).toContain('on the national table and it has not moved')
    expect(w.text()).not.toContain('professional table')
    w.unmount()
  })
})
