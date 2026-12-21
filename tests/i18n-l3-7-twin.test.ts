// L3-7 (10.10) – THE TWIN AGAINST THE PRE-WAVE TREE. docs/specs/i18n-2026-10.md §8 row L3-7.
//
// Capture mode (`L37_CAPTURE=<path>`) writes the digests of everything a player reads, on WHATEVER tree it runs on – the stored fixture was captured on the pre-wave tree (4adc0d58), before a line of the
// wave existed. Compare mode (default) reads that fixture and requires this tree to reproduce it.
// ⚠ 10.10 (the strong-repeat trim): the owner's own ruling moved four door receipts, so «the
// pre-wave tree's English» now means «plus his ruled wording changes» – the fixture refreshes at
// each such ruling (re-captured, the diff reviewed to be ONLY the ruled strings) with a dated note.
// ⚠ REFRESHED 12.10 (r49 №8, schema v94): both fixtures re-captured; the field diff is EXACTLY the
// 28 `schemaVersion` leaves (93→94) and the two aggregates that contain them – zero row, text or
// next-draw digests moved, which is this twin saying the round changed no English and no draws.
// ⚠ REFRESHED AGAIN 12.10 (r50 №5): the diff is EXACTLY TWO leaves – career 8/0's snapshot aggregate
// and its `ending` field, the one bench career that owns the merch brand reading its new epilogue
// line. The r50 №3 cup field moved nothing here – the digest never carried it.
// ⚠ REFRESHED 13.10 (r51 №11, `chemistryKnown` on every coach-market row): the DARWIN fixture only, and
// the field diff is EXACTLY 14 leaves – the `coachMarket` digest and the `snapshot` aggregate that
// contains it, for each of the 7 careers (5 bench + 2 college) – with zero row, text or next-draw
// digests moved: this twin saying the round added one boolean to one wire row and changed no English
// and no draws. ⚠ THE LINUX FIXTURE IS NOT REFRESHED BY THAT COMMIT (no podman capture was run) and
// will read red on the ubuntu runner until it is; its diff is the same 14 leaves.
// ⚠ REFRESHED 14.10 (r51 close, BOTH platforms, one capture each on the final tree):
//   darwin diff = EXACTLY 14 leaves – the `world` aggregate + `worldFields.lifeLog` pair of all 7
//   careers: B11's staycation licences and B12's 51→55 small-talk pool moved the walked lifeLog on
//   the purpose-scoped sub-streams (the base was already B8-fresh, so no snapshot leaves here).
//   linux diff = EXACTLY 28 leaves – the SAME 14 plus the `snapshot` + `snapshotFields.coachMarket`
//   pair of the same 7 careers, because the linux base predated B8's `chemistryKnown` (the stale
//   warning above). Zero row, text or next-draw digests moved on either platform; B9's bank-model
//   display moved nothing here (no bench career holds a part-sold asset). Captures: L37_CAPTURE on
//   this Mac; podman --platform linux/amd64 node:22, npm ci in the container, LINUX_CAP_EXIT=0.
// ⚠ REFRESHED AGAIN 14.10 (r51 continuation, both platforms on the final tree): the diff is EXACTLY
//   14 leaves on BOTH – the `world` + `worldFields.lifeLog` pair of all 7 careers: the ten new
//   school-years small-talk rows (R57–R66, pool 55→65) moved the walked picks on the purpose-scoped
//   sub-stream. No snapshot leaf moved: no bench career holds a pending `coach-real` prompt or an
//   answered `view` row in its current stint, so builder D's hunch and opened reading are
//   invisible here. Zero row, text or next-draw digests on either platform.
// ⚠ REFRESHED 14.10 (round 52 close, both platforms, identical diffs): 6 NEW leaves + 14 changed –
//   attributed by a CONTROL capture at builder F2's tip, not by exclusion: F1 adds the optional
//   `snapshotFields.coachFeel` leaf on the 6 coached careers (0/1 is self-coached) and moves their 6
//   `snapshot` aggregates; F3's coach-feel week notes move `snapshotFields.diary` on 4 careers;
//   F4's gated coach-feel rows move `world` + `worldFields.lifeLog` on 5/0 and 5/1. Zero row, text
//   or next-draw digests; captures: L37_CAPTURE here, podman linux/amd64 node:22, npm ci inside.
// ⚠ REFRESHED AGAIN 14.10 (round 52 continuation close, both platforms, identical diffs): exactly 12
//   leaves – the `world` + `worldFields.lifeLog` pair of the 6 coached careers – attributed by a
//   CONTROL capture at builder H1's tip (the tile font: 0 leaves): H2's stint rows and H3's
//   checkpoints raise a due coach talk at weeks together 12/32/56. Zero row, text or draw digests.
// ⚠ REFRESHED 15.10 (round 52, his review-sheet answers, both platforms, identical diffs): exactly 12
//   leaves – the `world` + `worldFields.lifeLog` pair of the 6 coached careers – attributed by a CONTROL
//   capture at J6's parent a4db32f6 (equal to the stored fixture, 0 leaves): J6 moves the half-year
//   checkpoint 32 → 28 and bounds the windows to [24,32) / [48,64), so the coach talks land on other
//   weeks. Zero row, text or draw digests; captures: L37_CAPTURE here, podman linux/amd64 node:22.
// ⚠ REFRESHED 22.10 (round 53 close, both platforms): 544 changed leaves + 8 new – NOT a sub-stream shift this time
//   but the round's whole shape: M7 re-priced the coach and gated the hitting partner, M8 gave a quarter of elite coaches a
//   pedigree, M9 named the partner at the row's birth (`nameKnownWeek` on every love row, v95), M10/M11 made the weather
//   a fact of the event and of the match – so results, ranks, money and rows differ on every career. Attributed by a
//   CONTROL capture at `main` (equal to the stored fixture: 0 leaves). Row, text and draw digests moved too (results).
// ⚠ REFRESHED 22.10 (r53 N8, W1's tails, both platforms): 478 changed leaves, 0 new, 0 gone – attributed by a CONTROL capture at
//   59decdcd (compare GREEN there, and its capture byte-equal to the stored darwin fixture: 0 leaves), then one capture per tip:
//   023e2cad (the press road at top-100) 0 leaves; 3263fd32 (W2, the famous card's star and rate line) 8 – the `snapshot` +
//   `snapshotFields.coachMarket` pair of the 4 careers whose market lists a pedigree coach (`labourPct` on the wire row); 3164c1ef
//   (W3, the booth's weather remarks) 0 – the remarks are spoken, never stored, as designed; cee42f0c (W1, heat V1) 476 – she tires
//   earlier on a hot day, so results, ranks, money and rows move on all 7 careers (6 of them overlap W2's 8); f82433cc 0. Linux:
//   the stored linux fixture to the new linux capture is the same 478-leaf family set; darwin vs linux on the new tree is 23
//   leaves, the coach-price transcendentals class documented below (coachMarket / coachDeal / upcoming). Captures: L37_CAPTURE
//   on this Mac; podman --platform linux/amd64 node:22, npm ci inside.
// ⚠ REFRESHED 23.10 (r53 N9, the banked coach residual quantised to a millionth – world/coachMarket.ts `bankCoachResidual`,
//   both platforms): 8 changed leaves, 0 new, 0 gone – the `world` + `worldFields.coachDeal` pair of the 4 coached careers
//   (5/0, 8/0, 6/1, 5/1); rows, text, snapshot and draw digests unmoved. Attributed by a CONTROL capture at 7005f355 (HEAD
//   without the fix) on each platform, byte-equal to its stored fixture (0 leaves), then the fix alone: the same 8 leaves on
//   darwin and on linux. ⭐ THE PLATFORM GAP SHRANK: darwin vs linux was 23 leaves at the control and is 17 now – the six
//   WORLD-side leaves (`world` + `worldFields.coachDeal` of 5/0, 6/1, 5/1) are gone, so the persisted world is now the same on
//   both families; what remains is snapshot-side only (`snapshotFields.coachMarket` / `upcoming` – the quotes, never saved).
//   Captures: L37_CAPTURE on this Mac; podman --platform linux/amd64 node:22, npm ci inside, --testTimeout=900000.
// ⚠ REFRESHED 19.12 (r54 N10, the round's close, both platforms): 44 changed leaves, 0 new, 21 gone – IDENTICAL sets on darwin and on
//   linux. Attributed by a CONTROL capture at `main` 2074c203 on each platform (byte-equal to its stored fixture: 0 leaves), then one
//   darwin capture per tip: adece116 (step 2, the seats open from day one) 16 – `snapshotFields.masseurUnlocked/sparringUnlocked/
//   psychologistUnlocked` + the `snapshot` aggregate of the 4 careers whose gate was still shut (5/0, 8/0 and the two college careers);
//   0f5ab87b (step 3, v96) 44 – `world`, `snapshot`, `worldFields`/`snapshotFields` `schemaVersion` and `careerTotals` on all 7 careers,
//   plus `snapshotFields.ending` on the two ended careers 5/0 and 8/0 (the record carries the totals and the mother's facts); steps 6, 4,
//   7, 5 and 8 (to 261c5e3e) 0 leaves – the echoes are rows, letters and prices this bench never reaches; N10's A (the three dead keys
//   leave the wire) 7 changed + 21 gone – the three booleans on all 7 careers and the 7 `snapshot` aggregates. Zero row, text or
//   next-draw digests moved. ⭐ THE PLATFORM GAP HOLDS AT 17 LEAVES (darwin vs linux, at main and at this tree alike – the coach-price
//   quotes, snapshot-side only). Captures: L37_CAPTURE on this Mac; podman --platform linux/amd64 node:22, the tree copied in by tar
//   without node_modules/dist, npm ci inside, --testTimeout=900000.
// ⚠ REFRESHED 21.12 (protected entries, step C, schema v97, both platforms): 28 changed leaves, 7 new, 0 gone – IDENTICAL sets on darwin and on linux.
//   The changed: `world`, `snapshot` and the two `schemaVersion` leaves (`worldFields`, `snapshotFields`) of all 7 careers; the new: `snapshotFields.protectedEntries`
//   (`null`) on all 7 – the wire key the step adds, null for a career that never paused for motherhood. Zero row, text or next-draw digests moved: this twin saying the
//   wave changed no English and no draws for these careers. NO control capture was taken (the leaf set is exactly the version stamp plus the one new null wire key, which the step's own diff predicts); captures: darwin `L37_CAPTURE` here, linux podman --platform linux/amd64 node:22, npm ci inside.
//   ⭐ THE PLATFORM GAP HOLDS AT 17 LEAVES (darwin vs linux on the new tree).
//
// ⚠⚠ TWO PLATFORM FAMILIES, BOTH TRUE (10.10, the day-long hunt). The PR runner (ubuntu/x64,
// node 22) produces snapshot digests no darwin/arm64 machine can – measured to the last cell: a
// podman `--platform linux/amd64 node:22` capture reproduced ALL SEVEN of the CI run's digests
// exactly, while solo and bulk runs on two arm64 Macs reproduce the darwin fixture. The carriers
// (coachMarket / coachDeal / upcoming) are where the coach-price curves' transcendentals live, and
// a last-ulp difference between V8 builds is a cent, which is a different quote. The PRODUCT law
// is per-device determinism (a save resumes, never replays – v35); cross-platform byte-equality of
// float curves was never its claim, so the NET now compares each platform family to ITS OWN frozen
// capture, full strength on both:
//   darwin/arm64:  tests/fixtures/l3-7/old-arm.json            (L37_CAPTURE on this Mac)
//   linux/x64:     tests/fixtures/l3-7/old-arm.linux-x64.json  (podman run --rm --platform
//     linux/amd64 -v "$PWD":/src:ro -v <out>:/out node:22 … L37_CAPTURE=/out/… – node 22 is the
//     CI pin; refresh BOTH on every ruled wording change, diff-reviewed the same way.)
// An unlisted family refuses by name rather than comparing apples to a frozen orange.
import { describe, expect, it } from 'vitest'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import {
  commentaryDigests, previewDigests, knockDigest, famousDigest, playBench, playCollege, watchedDigest, rowsDigest, worldMinusRefs, snapshotMinusRefs, worldFieldDigests, snapshotFieldDigests, sha,
} from './helpers/l3-7-play'
import { coachMarket } from '../src/engine/world/coachMarket'
import { toSnapshot } from '../src/engine/world'

// ⚠ L37_DUMP (10.10) – the FIELD dump, the diagnostic twin of L37_CAPTURE: writes the three fields
// the owner's reproducible red names (coachMarket, upcoming, coachDeal) as OBJECTS, per career, so
// two machines' runs can be diffed cell by cell instead of hash against hash. Works in both modes;
// a red compare still writes it. One environment produces digests no other can reproduce – this is
// the instrument that names the cell.
/** The first pass's raw serialisations, retained so a mismatch writes the DIVERGED bytes – a re-play after the fact could land on the other family. */
const rawArm: Record<string, { world: string; snapshot: string }> = {}

const DUMP = process.env.L37_DUMP
const dumped: Record<string, unknown> = {}
function dumpFields(label: string, world: Parameters<typeof toSnapshot>[0]): void {
  if (!DUMP) return
  const w = world as unknown as Record<string, unknown>
  const snap = toSnapshot(world) as unknown as Record<string, unknown>
  dumped[label] = { coachDeal: w.coachDeal ?? null, coachMarket: coachMarket(world), upcoming: snap.upcoming }
}

const FAMILY = `${process.platform}-${process.arch}`
const FIXTURE_BY_FAMILY: Record<string, string> = {
  'darwin-arm64': 'fixtures/l3-7/old-arm.json',
  'linux-x64': 'fixtures/l3-7/old-arm.linux-x64.json',
}
const FIXTURE_REL = FIXTURE_BY_FAMILY[FAMILY]
if (FIXTURE_REL === undefined) throw new Error(`the twin has no frozen capture for the platform family «${FAMILY}» – capture one (commands in this file's header) and list it in FIXTURE_BY_FAMILY`)
const FIXTURE = resolve(__dirname, FIXTURE_REL)
const CAREERS: Array<[number, number]> = [[5, 0], [8, 0], [0, 1], [6, 1], [5, 1]]

// `worldFields`/`snapshotFields` (10.10): the same serialisation digested per top-level key, so a
// mismatch names the field that moved instead of handing over one opaque hash. The fixture was
// re-captured at the SAME pre-wave commit (4adc0d58) with the extended shape; every aggregate
// digest was byte-compared against the previous fixture before the swap, so the net's claim did
// not move – only its failure mode did.
interface Capture {
  viz: { commentary: ReturnType<typeof commentaryDigests>; preview: ReturnType<typeof previewDigests>; knock: ReturnType<typeof knockDigest>; famous: ReturnType<typeof famousDigest> }
  careers: Record<string, { rows: number; rowsDigest: string; rows150: number; rowsDigest150: string; watched: ReturnType<typeof watchedDigest>; next3: number[]; world: string; snapshot: string; worldFields: Record<string, string>; snapshotFields: Record<string, string> }>
  college: Record<string, { rows: number; rowsDigest: string; watched: ReturnType<typeof watchedDigest>; next3: number[]; world: string; snapshot: string; weeks: number; worldFields: Record<string, string>; snapshotFields: Record<string, string> }>
}

function capture(): Capture {
  const careers: Capture['careers'] = {}
  for (const [preset, policy] of CAREERS) {
    let rows150 = 0
    let digest150 = ''
    const p = playBench(preset, policy, 300, (w, world) => {
      if (w === 149) {
        // the retained rows at week 150 are read from the stream below, so only the count is taken here
        rows150 = -1
        void world
      }
    })
    const first150 = p.rows.filter((r) => r.week <= 150)
    rows150 = first150.length
    digest150 = rowsDigest(first150)
    careers[p.label] = {
      rows: p.rows.length, rowsDigest: rowsDigest(p.rows), rows150, rowsDigest150: digest150, watched: watchedDigest(p), next3: p.next3,
      world: sha(worldMinusRefs(p.world)), snapshot: sha(snapshotMinusRefs(p.world)),
      worldFields: worldFieldDigests(p.world), snapshotFields: snapshotFieldDigests(p.world),
    }
    dumpFields(p.label, p.world)
    rawArm[p.label] = { world: worldMinusRefs(p.world), snapshot: snapshotMinusRefs(p.world) }
  }
  const college: Capture['college'] = {}
  for (const [seed, early] of [['l37-college-a', false], ['l37-college-b', true]] as const) {
    const p = playCollege(seed, early)
    college[p.label] = {
      rows: p.rows.length, rowsDigest: rowsDigest(p.rows), watched: watchedDigest(p), next3: p.next3, weeks: p.weeks,
      world: sha(worldMinusRefs(p.world)), snapshot: sha(snapshotMinusRefs(p.world)),
      worldFields: worldFieldDigests(p.world), snapshotFields: snapshotFieldDigests(p.world),
    }
    dumpFields(p.label, p.world)
    rawArm[p.label] = { world: worldMinusRefs(p.world), snapshot: snapshotMinusRefs(p.world) }
  }
  if (DUMP) {
    mkdirSync(dirname(DUMP), { recursive: true })
    writeFileSync(DUMP, JSON.stringify({ node: process.version, env: { TZ: process.env.TZ ?? null, LANG: process.env.LANG ?? null, NODE_OPTIONS: process.env.NODE_OPTIONS ?? null }, fields: dumped }, null, 1) + '\n')
  }
  return { viz: { commentary: commentaryDigests(), preview: previewDigests(), knock: knockDigest(), famous: famousDigest() }, careers, college }
}

// ⚠ L37_TWICE (10.10) – the in-registry statefulness probe: the owner's bulk reds carry digests no
// solo run on EITHER machine reproduces, and the one mechanism left is a second collection in a
// warm module registry (vitest re-collects a file when a stalled worker's report is lost). This
// knob runs capture() twice in ONE registry and names every digest the second pass moved – green
// means the engine is registry-pure and the bulk red is the runner's, red names the stateful module.
if (process.env.L37_TWICE) {
  describe('L3-7 twice – a second capture in the same registry changes nothing', () => {
    it('every digest of pass two equals pass one', () => {
      const first = capture()
      const second = capture()
      expect(second).toEqual(first)
    }, 60_000)  /* birpc ceiling – the probe runs only under its env knob, never in bulk, but the budget ratchet sweeps statically */
  })
}

const target = process.env.L37_CAPTURE
if (target) {
  describe('L3-7 capture', () => {
    it('writes the digests of this tree', () => {
      const out = capture()
      mkdirSync(dirname(target), { recursive: true })
      writeFileSync(target, JSON.stringify(out, null, 1) + '\n')
      expect(existsSync(target)).toBe(true)
    }, 60_000)
  })
} else {
  describe('L3-7 the twin – this tree reproduces the pre-wave tree\'s English', () => {
    const old = JSON.parse(readFileSync(FIXTURE, 'utf8')) as Capture
    const now = capture()
    // ⚠ 10.10 – EVIDENCE SELF-CAPTURES ON RED. The owner's bulk reds (three now, always beside
    // birpc stalls, always the same alternate digests) never coincided with an armed dump knob, so
    // the cell stayed unnamed. On ANY digest mismatch the net now writes the diverging careers'
    // full minus-refs serialisations to a timestamped file in the system tmpdir and names it in
    // the failure output – no knob, no overwrite, the red carries its own forensics.
    const divergent = [...Object.keys(now.careers), ...Object.keys(now.college)].filter((k) => {
      const a = (now.careers[k] ?? now.college[k])!
      const b = (old.careers[k] ?? old.college[k])
      return b === undefined || a.snapshot !== b.snapshot || a.world !== b.world || a.rowsDigest !== b.rowsDigest
    })
    if (divergent.length > 0) {
      const evid = `${tmpdir()}/twin-red-${Date.now()}.json`
      const bodies: Record<string, unknown> = {}
      for (const label of divergent) {
        const raw = rawArm[label]
        if (raw) bodies[label] = { world: JSON.parse(raw.world), snapshot: JSON.parse(raw.snapshot) }
      }
      writeFileSync(evid, JSON.stringify({ node: process.version, divergent, bodies }, null, 1))
      // eslint-disable-next-line no-console
      console.error(`[twin] digests diverged for ${divergent.join(', ')} – full bodies written to ${evid}`)
    }
    it('commentary: every digest of the grid is the pre-wave tree\'s', () => {
      expect(now.viz.commentary.builds, 'a non-empty denominator on both arms').toBe(old.viz.commentary.builds)
      expect(now.viz.commentary.beats).toBe(old.viz.commentary.beats)
      expect(now.viz.commentary.digests).toEqual(old.viz.commentary.digests)
    })
    it('preview: every digest of the grid is the pre-wave tree\'s', () => {
      expect(now.viz.preview.builds).toBe(old.viz.preview.builds)
      expect(now.viz.preview.digests).toEqual(old.viz.preview.digests)
    })
    it('the famous career: the booth\'s six packets as the ENGINE issues them, and the commentary of ten matches under each, are the pre-wave tree\'s', () => {
      expect(now.viz.famous.packets.filter((p) => p.packet).length, 'a non-empty denominator: all six packets were issued').toBe(6)
      expect(now.viz.famous.booth, 'the booth really spoke').toBeGreaterThan(0)
      expect(now.viz.famous).toEqual(old.viz.famous)
    })
    it('the knock prompt grid is the pre-wave tree\'s', () => {
      expect(now.viz.knock).toEqual(old.viz.knock)
    })
    it('five bench careers x 300 weeks: every row read as it was written, the matches watched, the world and the snapshot minus refs, the next draws', () => {
      expect(now.careers).toEqual(old.careers)
    })
    it('a college career driven through the years and back, and one that came back early', () => {
      expect(now.college).toEqual(old.college)
    })
  })
}
