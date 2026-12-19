// T7.3 of the principles fix – THE IDENTITY PROOF OF THE ECONOMY SPLIT, and a standing change gate.
//
// `src/engine/economy.ts` held the whole `ECONOMY` literal, most of it comments. T7.3 split it into one module
// per block under `src/engine/economy/`, re-assembled in `economy.ts` in the key order the literal always had,
// with every essay moved verbatim to `docs/notes/economy/<block>.md`. The importers read
// `ECONOMY.<block>.<knob>` as before, so the only honest proof that nothing moved is a comparison of the
// object itself: these two pins were taken from the LIVE `ECONOMY` at c26e6146 (2026-09-29), the commit BEFORE
// the split, and they hold on the commit after it.
//
// MUTATION-VERIFIED when it was written (2026-09-29), each arm restored byte-identical afterwards: swapping two
// adjacent keys inside one split module (`economy/availability.ts`) turns the key-path pin AND the sha pin red;
// changing one numeric constant by 1 (`economy/academy.ts`) turns the sha pin red and leaves the key-path pin green.
//
//   • the sha256 of `JSON.stringify(ECONOMY)` – every value AND, because `JSON.stringify` walks keys in insertion
//     order, every key's position. Swap two adjacent keys inside a block, or change one constant by 1, and it
//     goes red. That second half is deliberate: this is a change gate on the numbers, not only a split proof, so
//     a tuning wave moves the pin – re-pin it in the same commit that carries the bench and the spec (CLAUDE.md
//     invariant 5), naming the commit the new value was taken at.
//   • the sha256 of the deep key-path list, in order – it moves ONLY when a key is added, removed or reordered,
//     so a red run of this one and a green run of the sha above means "somebody re-ordered", not "somebody tuned".
//
// ⚠ `JSON.stringify` DROPS `undefined` AND FUNCTIONS AND FLATTENS `NaN`, `Infinity` AND `-0`, so the pin above is
// only faithful while ECONOMY holds none of them. At c26e6146 it held none; the third test keeps it that way. If a
// block ever needs one of those, pin a stable stringify that sorts nothing – key order must stay observable.
//
// To re-pin after a legitimate change, log `sha(JSON.stringify(ECONOMY))` and `sha(paths.join('\n'))` from the
// `walk` below (a throwaway `console.log` in this file is the cheapest way) and edit the constants.
import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { ECONOMY } from '../src/engine/economy'

// Taken at c26e6146 (2026-09-29), before economy.ts was split.
// RE-PINNED 29–30.09, the secondary market adds shop.secondary (docs/specs/secondary-market-2026-09.md §2c–§2d, step S1
// of the wave): ONE appended key at the end of the shop block, nothing reordered and nothing else tuned. Four of the five
// pins moved – the bytes (28,643 → 29,629 chars, sha 1b5c4b0b… → df4a7d51…) and the key-path list (1,853 → 1,916 paths,
// sha d0f80d19… → 3cc2c7ae…: 63 new paths, the block's 7 shared knobs, `byFamily`, six rows and their 48 columns) – and
// the 44 top-level blocks did not, `shop` being one of them. Taken on ab6c8468 plus the S1 commit of feat/secondary-market.
// RE-PINNED AGAIN 30.09, S1b of the same wave – and this time ONE VALUE moves and no key does: 30.09 S1b moves `thinQuoteAt` 0.5 → 0.65
// in `shop.secondary` (the owner's «элитный авто за 300к» sits at a dampener of 0.62 and is the very lot the popup's "may not sell at all"
// line exists for, spec §2i). Only the byte pins moved – 29,629 → 29,630 chars (one more digit), sha df4a7d51… → 261541d5… – and the
// key-path pins did NOT (1,916 paths, sha 3cc2c7ae…, 44 top-level blocks): the tell that a value changed and nothing was added, removed or
// reordered. Taken on 883dca64 plus the S1b commit of feat/secondary-market.
// RE-PINNED A THIRD TIME 30.09, S2 of the same wave (the listing, docs/specs/secondary-market-2026-09.md §2i): 30.09 S2 adds
// shop.secondary.memoryWeeks – ONE key appended after `hangoverX`, the last of the shared knobs and just before `byFamily`, value 12
// («the market remembers a withdrawn ad for ~12 weeks»), nothing reordered and nothing else tuned. This time the bytes AND the key
// paths move, which is the tell of an ADDED key: 29,630 → 29,647 chars (+17, `"memoryWeeks":12,`), sha 261541d5… → 9145d9de…;
// 1,916 → 1,917 paths (+1), sha 3cc2c7ae… → ac3ad65f…; the 44 top-level blocks did not move. Taken on 80c8f34c plus the S2 commit of
// feat/secondary-market.
// RE-PINNED A FOURTH TIME 02.10, ROUND 45 #1 – THE OWNER'S TARIFF RULING (docs/specs/the-season-equation-2026-09.md §11, docs/decisions.md «THE TARIFF IS HIS LEVER»):
// «может быть сделать J тоже 1-2-3, а W … 1 для 15-75, 2 для 100-250, а 3 для 500+? … А остальное пока оставить как есть». THIRTEEN VALUES move and no key does:
// condition.tierMatchFatigue j30 3 → 1, j60 4 → 2, j300 5 → 3, w15 / w35 / w50 2 → 1, w75 3 → 1, w100 / wta125 3 → 2, wta250 4 → 2, wta500 4 → 3, wta1000 / slam 5 → 3 (local, regional
// and national stay 1 / 2 / 3). Only the byte-sha pin moved – 9145d9de… → 72a1461f…; every moved value is one digit for one digit, so the CHARS pin (29,647) did NOT
// move, nor did the key paths (1,917, sha ac3ad65f…) nor the 44 top-level blocks – the tell, as on 30.09 S1b, that a value changed and nothing was added, removed or reordered.
// Taken on 49b06e83 plus the round-45 #1 tariff commit.
// RE-PINNED A FIFTH TIME 02.10, ROUND 45 #1b REFINED – THE OWNER'S THIRD-BATCH RULING (docs/decisions.md «THIRD BATCH: THE CLASH IS TWO HEAVY DAYS»):
// «… съемочных дней всего 2… можно за каждый съемочный день по 2 или даже по 3 кондишна снимать». ONE VALUE moves and no key does:
// advertising.clashConditionPerDay 1 → 3 (two shooting days × 3 = 6 per clash; the day count is `CLASH_SHOOT_DAYS` in world/medical.ts and is NOT an ECONOMY key).
// Only the byte-sha pin moved – 72a1461f… → 406b41b1…; one digit for one digit, so the CHARS pin (29,647) did NOT move, nor did the key paths
// (1,917, sha ac3ad65f…) nor the 44 top-level blocks – the same tell as the 02.10 tariff re-pin just above. Taken on 5a987a8d plus the B14 commit.
// RE-PINNED A SIXTH TIME 05.10, ROUND 46 #7 – THE OWNER'S TARIFF-LADDER RULING (docs/specs/the-season-equation-2026-09.md §11, the 05.10 supersession):
// «по 7 надо сделать разумно, например: 250-12, 500-15, 1000-18, шлем-21 … в 1000 на 1 матч больше, чем в 500, а в шлеме на 2.» ONE VALUE moves and no key does:
// condition.runFatigueLadderDeep [-2, -1, 0] → [0, 0, 0, 1, 1, 1, 1]. Its own share is +6 chars (`-2,-1,0` is 7, `0,0,0,1,1,1,1` is 13) and +4 paths (three array
// elements become seven): 29,701 → 29,707 chars and 1,919 → 1,923 paths. ⚠ THE PIN HAD ALREADY DRIFTED BEFORE THIS COMMIT: with the old ladder patched back in
// the object at fb7087d5 reads 29,701 chars / 1,919 paths against the 29,647 / 1,917 pinned just above – +54 chars and +2 paths from the two commits that touched
// src/engine/economy* after the 02.10 pin (c397187e, ca9adca5) and did not re-pin, so this test was RED at HEAD before B13 changed a digit. The numbers below are
// the WHOLE object, so they carry both; the 44 top-level blocks did not move. Taken on fb7087d5 plus the round-46 B13 commit.
// RE-PINNED A SEVENTH TIME 06.10, ROUND 46 #3 – THE OWNER'S HOUSE-PRICE RULING (05.10; ledger item 3 in docs/rounds/round-46.md): «Дом на 3% в год - смотри, чтобы он всё ещё при этом остался инвест активом,
// пусть и небольшим, т.е. его рост должен обгонять инфляцию.» A KEY IS ADDED ON EACH OF THE FOUR HOUSE RUNGS AND NO VALUE MOVES: shop.catalogue[6..9].entryIndexBps = 200 (the +2 %/yr entry-price index, beside each
// rung's `annualRateBps: 300`), read by `assetEntryPriceCents`. The tell of an ADDED key, as on 30.09 S2: bytes AND key paths move – 29,707 → 29,787 chars (+80, four × `,"entryIndexBps":200`), sha e2acf0a0… → 714bcb87…;
// 1,923 → 1,927 paths (+4), sha d32bf1f8… → 301bbd43…; the 44 top-level blocks did not. Taken on 96dda9fa plus the round-46 B14 commit.
const PIN_JSON_SHA256 = '176225254c890800cb85c4ccdb76014a1a158c93fa029e9883e6ecc44fdd59ce'
const PIN_JSON_CHARS = 29_985
const PIN_PATHS_SHA256 = 'a0a4f84da525d8a509ed383537097ad6d00246aaa4fb6e8231ae62ee432bf4b4'
const PIN_PATH_COUNT = 1_936
const PIN_TOP_LEVEL_KEYS = 44
// RE-PINNED AN EIGHTH TIME 21.10, ROUND 53 L5 – THE OWNER'S FRAGILITY-BY-DURATION RULING (docs/specs/injury-honest-week-2026-10.md §6): FOUR KEYS ARE ADDED to
// availability.recurrence and no value moves – durationFloorWeeks 2, durationCeilWeeks 12, durationFactorLo 0.6, durationFactorHi 1.4. 29,787 → 29,879 chars, 1,927 → 1,931 paths;
// the 44 top-level blocks did not. Taken on 7df20c6b plus the round-53 L5 commit.
// RE-PINNED A NINTH TIME 21.10, ROUND 53 L5b – THE SAME FOUR KEYS RE-CENTRED, no key moves (paths pin untouched): durationFactorLo 0.6 → 1.0, durationFactorHi 1.4 → 2.0
// (the measured mix is 72% <= 2 weeks, so 0.6 anchored total fragility a third low). 29,879 → 29,875 chars. Taken on 0adfd532 plus the round-53 L5b commit.
// RE-PINNED A TENTH TIME 21.10, ROUND 53 M7 – THE COACH PAY LADDER (docs/specs/coach-pay-ladder-2026-10.md §3.1–§3.3): the elite hourly row
// 120–300 → 300–650, `retainerBandByRank` ×4.5@10 / ×2@100 → ×2.5@10 / ×1.5@50, and ONE ADDED key `sparring.topRungCoachShare: 0.6` – so bytes
// AND paths move: 29,875 → 29,900 chars, 1,931 → 1,932 paths (sha 71ce2123… → 194a351e…), the 44 top-level blocks did not. Taken on 2c9848fe plus the M7 commit.
// ⚠ 19.12 r54 N10 – RE-PINNED AN ELEVENTH TIME, ROUND 54: TWO KEYS ADDED to `dynasty` and no value moves – step 4 (ffeec4f7) `longLayoffWeeks: 12`
// (+21 chars, +1 path) and step 8 (f4fbc08a) `herCourtsShare: { 'academy-courts': 0.5, 'academy-building': 0.75 }` (+64 chars, +3 paths): 29,900 → 29,985
// chars (sha e023198f… → 17622525…), 1,932 → 1,936 paths (sha 194a351e… → a0a4f84d…), the 44 top-level blocks did not. NOTHING ELSE MOVED – MEASURED: the
// object with those two keys deleted reproduces the previous four pins character for character (29,900 / e023198f… / 1,932 / 194a351e…). Taken on 261c5e3e.

const sha = (s: string): string => createHash('sha256').update(s).digest('hex')

/** Every path of the object in depth-first insertion order, and everything `JSON.stringify` would not carry faithfully. */
function walk(v: unknown, path: string, paths: string[], lossy: string[]): void {
  if (v === undefined) lossy.push(`undefined at ${path}`)
  else if (typeof v === 'function') lossy.push(`function at ${path}`)
  else if (typeof v === 'number' && !Number.isFinite(v)) lossy.push(`non-finite number at ${path}`)
  else if (typeof v === 'number' && Object.is(v, -0)) lossy.push(`negative zero at ${path}`)
  else if (typeof v === 'bigint' || typeof v === 'symbol') lossy.push(`${typeof v} at ${path}`)
  if (v === null || typeof v !== 'object') return
  if (Array.isArray(v)) {
    for (let i = 0; i < v.length; i++) {
      if (!(i in v)) lossy.push(`hole at ${path}[${i}]`)
      paths.push(`${path}[${i}]`)
      walk(v[i], `${path}[${i}]`, paths, lossy)
    }
    return
  }
  const proto = Object.getPrototypeOf(v)
  if (proto !== Object.prototype && proto !== null) lossy.push(`non-plain object at ${path}`)
  for (const k of Object.keys(v)) {
    paths.push(`${path}.${k}`)
    walk((v as Record<string, unknown>)[k], `${path}.${k}`, paths, lossy)
  }
}

describe('ECONOMY is the object it was before economy.ts was split (T7.3)', () => {
  const paths: string[] = []
  const lossy: string[] = []
  walk(ECONOMY, 'ECONOMY', paths, lossy)

  it('serialises to the same bytes: every value, in the same key order', () => {
    const json = JSON.stringify(ECONOMY)
    expect(json.length).toBe(PIN_JSON_CHARS)
    expect(sha(json)).toBe(PIN_JSON_SHA256)
  })

  it('has every key at the same place at every depth', () => {
    expect(Object.keys(ECONOMY)).toHaveLength(PIN_TOP_LEVEL_KEYS)
    expect(paths).toHaveLength(PIN_PATH_COUNT)
    expect(sha(paths.join('\n'))).toBe(PIN_PATHS_SHA256)
  })

  it('holds nothing JSON.stringify would drop or flatten, so the pin above is faithful', () => {
    expect(lossy).toEqual([])
  })
})
