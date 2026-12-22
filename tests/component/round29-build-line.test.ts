// ROUND 29 #19 - THE FOOT OF SETTINGS SAYS WHICH BUILD HE IS PLAYING.
//
// The owner: «вроде бы я всё мержил и обновление прилетало на телефон, где информация об этом? может
// быть стоит какую-то версию добавить в настройках внизу строчкой?» The PWA updates itself on his
// phone, so every defect he reports has carried an unknown - and it already cost a wrong diagnosis:
// his save was asserted to predate a merged wave and was in fact schema 65, with the wave in it.
//
// ⚠⚠ THIS FILE MOUNTS THE REAL SCREEN AND READS THE REAL BAKED VALUES. He reports from a RUNNING
// build; a source grep would prove that a template mentions a variable and nothing more. The SHA
// asserted below is recomputed here with `git rev-parse`, independently of the code under test, so a
// define that silently stopped being substituted turns this red instead of quietly rendering
// `unknown` - which is exactly the failure a version line must never have.
//
// The fallback half - what renders when the constant is ABSENT, the case a clean checkout or a CI
// container with no history will produce one day - is `round29-build-line-fallback.test.ts`. It
// needs `vi.mock` on the injection point, which is file-scoped, so it cannot share a file with the
// real-values arm without mocking the very thing this file exists to check.
import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { execFileSync } from 'node:child_process'
import MoreScreen from '../../src/components/screens/MoreScreen.vue'
import { useGameStore } from '../../src/stores/game'
import { SAVE_SCHEMA_VERSION } from '../../src/engine/world'
import { RAW_BUILD_SHA, RAW_BUILD_DATE } from '../../src/buildStamp'
import { buildLine, shortSha, buildDay, BUILD_UNKNOWN } from '../../src/composables/buildInfo'
import { buildSha, UNKNOWN } from '../../scripts/build-stamp.mjs'

/** The commit, asked of git directly - NOT of the module under test. If git cannot answer here
 *  (a tarball, a container with no history) the expectation becomes `unknown`, which is the same
 *  answer the build makes in that situation, so the assertion stays honest either way.
 *  ⚠ `process.cwd()` and not `import.meta.url`: this project transforms its files, so `import.meta`
 *  carries no file URL here. Vitest runs a project from the repo root, which is what git needs. */
function expectedSha(): string {
  try {
    return execFileSync('git', ['rev-parse', '--short=7', 'HEAD'], {
      cwd: process.cwd(),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .trim()
      .toLowerCase()
  } catch {
    return BUILD_UNKNOWN
  }
}

/** MoreScreen asks the worker for the career list on mount and there is no worker in this runner;
 *  the same replacement every other mounted MoreScreen test makes. */
function mountMore() {
  const store = useGameStore()
  store.refreshCareers = async () => {}
  // ⚠ 26.09 – AND `refreshSlots` JOINED IT (D-01): More is `game.slots`' one reader, so it
  // became its one refresh too. Same stub, same reason – there is no worker in this runner.
  store.refreshSlots = async () => {}
  return mount(MoreScreen, { global: { stubs: { teleport: true } } })
}

beforeEach(() => setActivePinia(createPinia()))

describe('the build line renders at the foot of Settings, with the values the build baked in', () => {
  it('prints the commit this build was made from - the real one, not a placeholder', () => {
    const wrapper = mountMore()
    const line = wrapper.get('.build-line').text()

    const sha = expectedSha()
    // ⚠ TWO CLAIMS, AND THE SECOND IS THE LOAD-BEARING ONE. That the text contains SOMETHING is
    // cheap; that it contains the commit git names, asked separately, is what a bug report needs.
    expect(line).toContain('Build ')
    expect(line, `the foot of Settings must name ${sha}`).toContain(sha)
    // And the value came through the define, not through a runtime lookup: the module that holds
    // the substituted constant agrees with git.
    expect(shortSha(RAW_BUILD_SHA)).toBe(sha)
  })

  it('prints the build date and this build\'s save schema, so a report carries both numbers', () => {
    const line = mountMore().get('.build-line').text()
    expect(line).toContain(buildDay(RAW_BUILD_DATE))
    expect(buildDay(RAW_BUILD_DATE)).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    // ⚠ THE BUILD'S SCHEMA, NOT THE LOADED SAVE'S - and this mount has no career at all, which is
    // precisely the case the About table's `snapshot.schemaVersion` row cannot answer.
    expect(line).toContain(`save schema v${SAVE_SCHEMA_VERSION}`)
    // ⚠ House law for ITS OWN wave: item 19 is a version string and must not move the schema.
    // ⚠ RE-AIMED AT v66 (29.08, round 29 part four P7 – the 'business' category's own three-part
    // move), NOT WEAKENED: the claim was always «the BUILD-LINE wave moved no schema», and 66 was
    // moved by P7's ledger category with its full move (migration, golden fixture, e2e fixtures
    // regenerated), never by this line's item. The pin follows the ladder's head so the sentence
    // above it stays checkable.
    // ⚠ RE-AIMED AGAIN AT v67 (30.08, round 30 item 25 – the units and name back-fills moved off
    // the shipped v66 step), NOT WEAKENED, and for the same reason verbatim: 67 was moved by that
    // repair with its full three-part move, never by this line's item. The claim above is untouched.
    // ⚠ AND AGAIN AT v68 (31.08, round 31 #10/#13 – the per-career age curve), NOT WEAKENED, for the
    // third time and for the reason verbatim: 68 was moved by that wave with its full four-part move
    // (migration, golden fixture, e2e fixtures regenerated, spec), never by this line's item.
    // ⚠ AND AGAIN AT v69 (01.09, round 32 #4 – the brand's slow stock pinned at the week it arrived),
    // NOT WEAKENED, for the fourth time and for the reason verbatim: 69 was moved by that wave with
    // its full four-part move, never by this line's item.
    // ⚠ AND AGAIN AT v70 (03.09, round 35 #14 – the published draw becomes a fact), NOT WEAKENED,
    // for the fifth time and for the reason verbatim: 70 was moved by that wave with its full
    // four-part move (bump, append-only migration, golden fixture, e2e fixtures regenerated), never
    // by this line's item. The claim above – «the BUILD-LINE wave moved no schema» – is untouched.
    // ⚠ AND AGAIN AT v71 (08.09, round 39 #5 – a repeat brand founding is priced at the market, so
    // the world must remember one was founded), NOT WEAKENED, for the sixth time and for the reason
    // verbatim: 71 was moved by that wave with its full four-part move (bump, append-only migration
    // that back-fills `brandFounded` from an owned brand, golden fixture v71, e2e fixtures
    // regenerated), never by this line's item. The claim above is untouched.
    // ⚠ AND AGAIN AT v72 (09.09, the private life's wave 1 – `spirit`, `bond` and `temperament` are
    // born with her), NOT WEAKENED, for the seventh time and for the reason verbatim: 72 was moved
    // by that wave with its full four-part move (bump, append-only migration back-filling 70/70 and
    // DERIVING temperament from the career's own seed, golden fixture v72, e2e fixtures
    // regenerated), never by this line's item. The claim above is untouched.
    // ⚠ AND AGAIN AT v73 (09.09, the private life's wave 2 – `lifeLog`, the record that is also the
    // queue of beats waiting to be answered), NOT WEAKENED, for the eighth time and for the reason
    // verbatim: 73 was moved by that wave with its full four-part move (bump, append-only migration
    // back-filling an empty `lifeLog`, golden fixture v73, e2e fixtures regenerated), never by this
    // line's item. The claim above is untouched.
    // ⚠ AND AGAIN AT v74 (11.09, the private life's wave 3 – `loveEpisodes`, someone exists and the
    // ACTIVE attachment is derived from the list rather than stored beside it), NOT WEAKENED, for the
    // NINTH time and for the reason verbatim: 74 was moved by that wave with its full four-part move
    // (bump, append-only migration back-filling an empty `loveEpisodes`, golden fixture v74, e2e
    // fixtures regenerated), never by this line's item. The claim above – «the BUILD-LINE wave moved
    // no schema» – is untouched, and the pin still follows the ladder's head so the sentence over it
    // stays checkable.
    // ⚠ AND AGAIN AT v75 (12.09, the private life's wave 4 – `spiritShock`, the mark an ending leaves
    // on her until she is back within two points of her own line), NOT WEAKENED, for the TENTH time
    // and for the reason verbatim: 75 was moved by that wave with its full four-part move (bump,
    // append-only migration back-filling `null`, golden fixture v75, e2e fixtures regenerated), never
    // by this line's item. The claim above – «the BUILD-LINE wave moved no schema» – is untouched, and
    // the pin still follows the ladder's head so the sentence over it stays checkable.
    // ⚠ AND AGAIN AT v76 (13.09, the psychologist's year – the seat's four keys and the two walls
    // keys of who-she-is §2a), NOT WEAKENED, for the ELEVENTH time and for the reason verbatim: 76 was
    // moved by that wave with its full four-part move (bump, append-only migration back-filling six
    // literals, golden fixture v76, e2e fixtures regenerated), never by this line's item. The claim
    // above – «the BUILD-LINE wave moved no schema» – is untouched, and the pin still follows the
    // ladder's head so the sentence over it stays checkable.
    // ⚠ AND AGAIN AT v77 (14.09, the spotlight – `spotlightHabituation` on the world and the four
    // publicity fields on the `LoveEpisode` row), NOT WEAKENED, for the TWELFTH time and for the
    // reason verbatim: 77 was moved by that wave with its full four-part move (bump, append-only
    // migration, golden fixture v77, e2e fixtures regenerated), never by this line's item. The claim
    // above – «the BUILD-LINE wave moved no schema» – is untouched, and the pin still follows the
    // ladder's head so the sentence over it stays checkable.
    // ⚠ AND AGAIN AT v78 (16.09, round 42's three-customer bump – `composureBonus`, the sparring
    // seat's two keys, and `entries` on every `OwnedAsset` row), NOT WEAKENED, for the THIRTEENTH
    // time and for the reason verbatim: 78 was moved by that bundle with its full four-part move
    // (bump, append-only migration, golden fixture v78, e2e fixtures regenerated, plus a spec),
    // never by this line's item. The claim above – «the BUILD-LINE wave moved no schema» – is
    // untouched, and the pin still follows the ladder's head so the sentence over it stays checkable.
    // ⚠ AND AGAIN AT v79 (16.09, the chemistry wave C1 – `coachPairs`, plus round 42 #48's
    // `sparringTravels` riding with it), NOT WEAKENED, for the FOURTEENTH time and for the reason
    // verbatim: 79 was moved by that wave with its full move (bump, append-only migration, golden
    // fixture v79, e2e fixtures regenerated, the frozen-career peel rung, plus the spec's own
    // measured section), never by this line's item. The claim above – «the BUILD-LINE wave moved no
    // schema» – is untouched, and the pin still follows the ladder's head so the sentence over it
    // stays checkable.
    // ⚠ AND AGAIN AT v80 (16.09, wave F1 – `world.form`, with wave F2's seat riding the same wave
    // on keys v78/v79 had already reserved), NOT WEAKENED, for the FIFTEENTH time and for the reason
    // verbatim: 80 was moved by that wave with its full move (bump, append-only migration, golden
    // fixture v80, e2e fixtures regenerated, the doc-facts sentence, the frozen-career peel rung and
    // the spec's own measured section), never by this line's item. The claim above – «the BUILD-LINE
    // wave moved no schema» – is untouched, and the pin still follows the ladder's head so the
    // sentence over it stays checkable.
    // ⚠ AND AGAIN AT v82 (17.09, round 42 #51 – `coachDeal`, the coach's fee fixed at hire and his
    // annual ask), NOT WEAKENED, for the SIXTEENTH time and for the reason verbatim: 82 was moved by
    // that item with its full move (bump, append-only migration, golden fixture v82 and its README
    // row, e2e fixtures regenerated, the doc-facts sentence, the frozen-career peel rung and the
    // spec's own measured section), never by this line's item. The claim above – «the BUILD-LINE
    // wave moved no schema» – is untouched, and the pin still follows the ladder's head so the
    // sentence over it stays checkable.
    // ⚠ AND AGAIN AT v83 (18.09, wave 7 T1 – `latchedWeek` and `partnerName` on every LoveEpisode
    // row), NOT WEAKENED, for the SEVENTEENTH time and for the reason verbatim: 83 was moved by
    // that wave with its full seven-part move (bump, append-only migration, golden fixture v83 and
    // its README row, e2e fixtures regenerated, the doc-facts sentence, the frozen-career peel
    // rung and the spec to come with T8's bench), never by this line's item. ⚠ Re-stamped by T5's
    // builder, not by T1: the component project is where this cell lives and T1's rung ran the unit
    // set – found red on the wave's first full `test:component` pass and moved to the ladder's
    // head, which is this pin's own standing instruction.
    // ⚠ AND AGAIN AT v84 (19.09, the album – `world.prologueTrace`, the compact slice of the finished
    // prologue run so the album's first chapter has something to be written out of), NOT WEAKENED,
    // for the EIGHTEENTH time and for the reason verbatim: 84 was moved by that wave with its full
    // move (bump, append-only migration step, golden fixture v84 and its README row, e2e fixtures
    // regenerated at `schemaVersion: 84`, the frozen-career peel rung and the spec's own §3), never
    // by this line's item. The claim above – «the BUILD-LINE wave moved no schema» – is untouched,
    // and the pin still follows the ladder's head so the sentence over it stays checkable. ⚠ Stamped
    // by the SEAM builder rather than by the schema's own: the album's three builders ran in
    // parallel and the component project is not where a v84 engine commit is gated, so this sat red
    // from `3d611cc3` until the wave's first full `test:component` pass – the same one-project blind
    // spot v83 was caught by, one wave later.
    // ⚠ AND AGAIN AT v85 (20.09, wave 8 T1 – `world.pregnancy`, `world.children` and
    // `world.comeback`, the seats the pregnancy and the return need), NOT WEAKENED, for the
    // NINETEENTH time and for the reason verbatim: 85 was moved by that wave with its full move
    // (bump, append-only migration step, golden fixture v85 and its README row, e2e fixtures, the
    // doc-facts sentence and the frozen-career peel rung), never by this line's item. The claim
    // above – «the BUILD-LINE wave moved no schema» – is untouched, and the pin still follows the
    // ladder's head so the sentence over it stays checkable.
    // ⚠⚠ AND THE ONE-PROJECT BLIND SPOT HAS NOW CAUGHT THE SAME THING THREE WAVES RUNNING, which is
    // worth stating as a pattern rather than as a third accident: T1's rung is gated on the UNIT
    // project (its own commit says so), this cell lives in the COMPONENT project, and the wave's
    // first full `test:component` run is therefore where the stale number surfaces – here that was
    // T3's gate, so it was red from `97bf1850` to this line. Re-stamped by the T3 builder, not by
    // the schema's own, exactly as v83 and v84 were.
    // ⚠ AND AGAIN AT v86 (22.09, wave 10 T1/T2 – `world.dynasty`, the record of whose daughter she
    // is), NOT WEAKENED, for the TWENTIETH time and for the reason verbatim: 86 was moved by that
    // wave with its full move (bump, append-only migration step, golden fixture v86 and its README
    // row, e2e fixtures, the doc-facts sentence and the frozen-career peel rung), never by this
    // line's item. The claim above – «the BUILD-LINE wave moved no schema» – is untouched, and the
    // pin still follows the ladder's head so the sentence over it stays checkable.
    // ⭐ AND THE ONE-PROJECT BLIND SPOT DID NOT FIRE THIS TIME, which is the point of the paragraph
    // above it having been written: this cell was re-stamped IN THE SCHEMA'S OWN COMMIT, by the
    // builder who moved the constant, because the note three waves running told them where to look.
    // ⚠ AND AGAIN AT v87 (22.09, wave 11 T1 – the weight: `weightEnabled`, `pregnancyLossWeeks`,
    // `bereavementWeeks` and `pregnancy.conceivedWeek`), NOT WEAKENED, for the reason verbatim: 87
    // was moved by that wave with its full seven-part move, never by this line's item. ⭐ AND IT IS
    // RE-STAMPED IN THE SCHEMA'S **OWN** COMMIT AGAIN, which is what the three-waves-running note
    // below this block asked for.
    // ⚠ AND AGAIN AT v88 (23.09, wave 12 T1 – the parting), NOT WEAKENED, and this is the first
    // re-stamp of this cell for a version that appends NO KEY: v88 is three union widenings and an
    // empty migration step. 88 was moved by that wave with its full move, never by this line's item,
    // and the cell was re-stamped in the schema's own gate as the note asks.
    // ⚠ AND AGAIN AT v89 (24.09, the college scene T4 – `dynasty.motherCareer.collegeTitles`), NOT
    // WEAKENED: one field, nested two deep inside a nullable record, with its own full move. 89 was
    // moved by that wave, never by this line's item, and the cell is re-stamped in the schema's own
    // commit as the note below asks.
    // ⚠ AND AGAIN AT v90 (30.09, the secondary market S2 – `OwnedAsset.listedWeek` / `lastListing`), NOT WEAKENED: two optional keys
    // with their own full move. 90 was moved by that wave, never by this line's item, and the cell is re-stamped in the schema's
    // own commit as the note below asks.
    // ⚠ AND AGAIN AT v91 (02.10, round 45 #5 – the first-touch latch `firstNo1`), NOT WEAKENED: one optional world key with its own full
    // move. 91 was moved by that item, never by this line's, and the cell is re-stamped in the schema's own commit as the note below asks.
    // ⚠ AND AGAIN AT v93 (09.10, the localization rig L3-0 – the sentence as data, `WorldEvent.c`): 92 was moved by SUCCESSION S1, never by this line's, and the cell is re-stamped in the schema's own commit as the note below asks.
    // ⚠ AND AGAIN AT v94 (12.10, round 49 №8 – the wedding-milestone net): 93 was moved by the localization rig, 94 by №8's backfill – never by this line's item, and the cell is re-stamped in the schema's own commit as the note below asks.
    // ⚠ AND AGAIN AT v95 (22.10, r53 M9 – `nameKnownWeek` on the love-episode rows): 94 was moved by №8's backfill, 95 by M9 – never by this line's item, and the cell is re-stamped in the schema's own commit as the note above asks.
    // ⚠ AND AGAIN AT v96 (19.12, r54 step 3 – the mother's echoes' facts: three `careerTotals` keys, six `motherCareer` ones): the head moved; nothing this pin is about did.
    // ⚠ AND AGAIN AT v97 (21.12, protected entries – `comeback.protectedRank` `+spentOn`): the head moved; nothing this pin is about did.
    expect(SAVE_SCHEMA_VERSION).toBe(97)
  })

  it('is one line at the FOOT of the screen, and it is there whichever tab is open', async () => {
    const wrapper = mountMore()
    // One, not one per tab.
    expect(wrapper.findAll('.build-line')).toHaveLength(1)

    // The last thing in the rendered flow. `ConfirmDialog` is absent unless something is pending,
    // so the build line is the final element the screen lays out.
    const children = [...wrapper.element.children]
    expect(children.at(-1)?.className).toContain('build-line')

    // ...and it survives the tab switch, because he should not have to know which tab it is on.
    for (const tab of ['Saves', 'About']) {
      const pill = wrapper.findAll('.more-tabs .tab-pill').find((p) => p.text() === tab)
      expect(pill, `the ${tab} tab exists`).toBeTruthy()
      await pill!.trigger('click')
      expect(wrapper.get('.build-line').text(), `still present on ${tab}`).toContain('Build ')
    }
  })

  it('obeys the house copy rules - no Cyrillic, short dash only', () => {
    const line = mountMore().get('.build-line').text()
    expect(line).not.toMatch(/[А-Яа-яЁё]/)
    expect(line).not.toContain('—')
  })
})

// =================================================================================================
// THE FALLBACK, AT THE BUILD SIDE.
//
// ⚠ THE CASE THAT WILL ACTUALLY HAPPEN, and it will happen in CI: git is not installed, or the
// directory has no history. The build must not break and must not invent a SHA. Exercised against
// the real script with a cwd that is not a repository, which is the same refusal git gives a
// container with a bare copy of the tree.
// =================================================================================================
describe('the build stamp refuses to guess when git cannot answer', () => {
  it('falls back to an explicit "unknown", not to an empty or plausible string', () => {
    // ⚠ THE ENV MUST BE EMPTIED TOO. The first rung of the ladder is the CI's own `GITHUB_SHA`, and
    // this suite runs under GitHub Actions - left in place it would answer and the git-less path
    // would never be reached, which is a green test measuring the wrong rung.
    const sha = buildSha({}, '/')
    expect(sha).toBe(UNKNOWN)
    expect(sha).toBe(BUILD_UNKNOWN)
    expect(sha).not.toBe('')
  })

  it('takes the CI\'s own commit when it is set, so a container with no git still says something true', () => {
    const full = 'a'.repeat(7) + 'b'.repeat(33)
    expect(buildSha({ GITHUB_SHA: full }, '/')).toBe('aaaaaaa')
    expect(buildSha({ CI_COMMIT_SHA: full }, '/')).toBe('aaaaaaa')
    // ...but only when it is a real SHA. A branch name in that variable is not a commit.
    expect(buildSha({ GITHUB_SHA: 'refs/heads/main' }, '/')).toBe(UNKNOWN)
  })

  it('rejects a plausible-looking value rather than sending a reader to a commit that does not exist', () => {
    // ⭐ The whole reason the formatter validates instead of printing whatever it was handed.
    expect(shortSha('HEAD')).toBe(BUILD_UNKNOWN)
    expect(shortSha('__BUILD_SHA__')).toBe(BUILD_UNKNOWN)
    expect(shortSha('zzzzzzz')).toBe(BUILD_UNKNOWN)
    expect(shortSha(undefined)).toBe(BUILD_UNKNOWN)
    expect(buildDay('2026-8-1')).toBe(BUILD_UNKNOWN)
    expect(buildDay('')).toBe(BUILD_UNKNOWN)
    // A full 40-character SHA is real, and is cut rather than refused.
    expect(shortSha('9201e53446cac55260550e96890a585c64d7485a')).toBe('9201e53')
  })

  it('renders a whole line even when every field is missing', () => {
    // No empty field, no dangling separator, no "Build  ·  ·".
    expect(buildLine('', '', 65)).toBe('Build unknown · unknown · save schema v65')
  })
})
