import { defineStore } from 'pinia'
import { request, WorkerRestartError, type WorkerRequest } from '../worker/client'
import { recordError } from '../errorBuffer'
import {
  DEFAULT_PROFILE,
  type AlbumBook,
  type CareerMeta,
  type CareersReply,
  type CollegeTier,
  type ErrorReply,
  type ForkAnswer,
  type KitGrade,
  type KitLine,
  type KnockChoice,
  type Offer,
  type OkReply,
  type PlayerProfile,
  type DynastyHandover,
  type PrologueHandover,
  type SavePeek,
  type ShootClashChoice,
  type Snapshot,
  type SlotMeta,
  type SlotsReply,
  type SnapshotReply,
  type WeekPlan,
  type WorkerErrorCode,
} from '../shared/protocol'
// ⭐ L3-7 close-out (10.10): the sentence of a refused save file travels as a `CopyRef` – type-only, from the framework-free core.
import type { CopyRef } from '../shared/i18n'
// ⭐ v76 T3: the year-focus union. TYPE-ONLY and from the engine leaf that declares it, because the
// protocol barrel does not re-export it – `Temperament`'s own arrangement, where the wire carries the
// type and consumers import it from where it lives.
import type { PsyFocus } from '../engine/world/state'
// ⭐⭐⭐ SUCCESSION S2c – the dynasty door's inheritance, type-only and from the module that declares it, for the same reason.
import type { LegacyInput } from '../engine/world/succession'

// W1-INTEGRITY-A: the store is the worker pipeline's UI-side ledger. It tracks the committed
// `revision` off every response and hands it back as `baseRevision` on every mutation, so a
// command can only ever apply to the exact state the player was looking at when they chose it —
// the worker refuses anything else with a typed STALE_REVISION (see `run`'s catch for how both
// typed failures recover).

/** A worker refusal, with the machine-readable half of the wire error preserved. The plain
 *  `new Error(res.error)` this replaces flattened STALE_REVISION / SAVE_CONFLICT into prose,
 *  which left `run()` no honest way to dispatch recovery. Exported for the Settings/import
 *  surfaces (W1-INTEGRITY-B's seam) to reuse. */
export class CommandRejected extends Error {
  constructor(
    message: string,
    readonly code?: WorkerErrorCode,
    readonly revision?: number,
    /** ⭐ L3-7 close-out: the sentence of a refused save file as copy, beside the kind in `code` (see `ErrorReply.c`) */
    readonly c?: CopyRef,
  ) {
    super(message)
    this.name = 'CommandRejected'
  }
}

// ⭐ T7.0 (29.09) – THE ONE CONTROL THE CROSS-TAB REFUSAL EARNS. `StoreError` draws a button carrying
// this word whenever `errorKind === 'save-conflict'` and it does `window.location.reload()`. The owner
// playtests the INSTALLED build – standalone, no browser chrome – so a blocking card whose sentence
// says «reload» with nothing to press was a dead end on his own device (the ruling is §2a of
// docs/plans/principles-fix-answers-2026-09.md). The sentence itself is `run`'s SAVE_CONFLICT branch.
// ⚠ THE WORD LIVES HERE AND NOT IN THE COMPONENT ON PURPOSE: `StoreError.vue` may hold no wording (its
// own header, CLAUDE.md invariant 4), so the store that owns the sentence owns the label on the control
// that does what the sentence asks. Row PF6 of docs/plans/principles-fix-strings-2026-09.md.
// DRAFT – the owner's wording pass at the PR (invariant 4); the word the sentence itself uses.
export const SAVE_CONFLICT_RELOAD_LABEL = 'Reload'

/**
 * R2-05 — the assertion the central appliers below are built on.
 *
 * ⚠ IT IS NOT A DUPLICATE OF `replyMismatch` IN worker/client.ts, and the difference is which
 * mistake each one can see. The client holds the COMMAND and checks the reply against the command
 * that asked for it; that is the wire contract and it needs `REPLY_BY_COMMAND`. This one holds only
 * the reply and checks it against the arm the consumer is about to read fields off – so it is the
 * one that fires if a reply reaches an applier by any route that did not come through `request`.
 *
 * ⚠ AND IT MUST THROW RATHER THAN RETURN. `this.snapshot = res.snapshot` on a wrong arm assigns
 * `undefined` and blanks the game; the `if (res.type === 'snapshot')` this replaced merely did
 * nothing. Neither is acceptable, and only a refusal says what happened – it lands in `run`'s catch,
 * leaves the previous snapshot standing, and the player sees a message instead of an empty screen.
 */
function expectArm<K extends OkReply['type']>(res: OkReply, arm: K): Extract<OkReply, { type: K }> {
  if (res.type !== arm) {
    throw new CommandRejected(`The simulation answered '${res.type}' where a '${arm}' reply was expected`)
  }
  // The parameter type already guarantees this at every call site in this file; the cast is what
  // lets the guard exist at all, for the one caller the compiler cannot see coming.
  return res as Extract<OkReply, { type: K }>
}

// Omit must distribute over the message union, else only the shared fields survive – the same
// helper `worker/client.ts` declares for `WorkerRequest`, written out here for the same reason.
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

/**
 * ⭐⭐ D-05 – A MUTATION, IDENTIFIED BY THE FIELD THAT MAKES IT ONE.
 *
 * Every command the wire declares with a `baseRevision` is a mutation: the worker re-validates it
 * against its own committed revision and refuses a stale one (W1-INTEGRITY-A), and a query carries
 * none. `REPLY_BY_COMMAND` pairs every single one of them with the `snapshot` arm, which is why ONE
 * body can serve all of them – `commit` applies the snapshot and nothing narrows per command.
 *
 * ⚠ THE SET IS NEVER SPELLED OUT HERE, and that is the point rather than economy: a forty-second
 * mutation joins it by declaring the field on the wire, so this store cannot be the place that
 * forgets one. `baseRevision` is omitted because `commit` supplies it – a caller that passed its own
 * would be stating a revision it does not own.
 */
type MutationMessage = DistributiveOmit<Extract<WorkerRequest, { baseRevision: number }>, 'baseRevision'>

/** Which save-management operation a status row is about – the UI maps these to labels/retries. */
export type SaveOpKind = 'save' | 'load' | 'delete' | 'delete-career' | 'export' | 'import'
export interface SaveOpStatus {
  op: SaveOpKind
  status: 'pending' | 'ok' | 'error'
  message?: string
  /** ⭐ L3-7: the stable code of `message`, when it has one – the row prints `errorText(code, message, c)` */
  code?: StoreErrorCode
  /** ⭐ L3-7 close-out: the sentence of `message` as copy, when it is a refused save file's – the row renders it through the catalog */
  c?: CopyRef
}

/** ⭐ L3-7 (10.10): THE CODES A STORE ERROR CAN CARRY – the worker's (`WorkerErrorCode`: the two concurrency kinds, the payload refusal, the seven save-file kinds and the coded refusals) and the store's own
 *  three (`store-restarted`, `store-restarted-from-save`, `store-crashed`). `composables/errorText.ts` is the one place they meet their sentences. */
export type StoreErrorCode = WorkerErrorCode | 'store-restarted' | 'store-restarted-from-save' | 'store-crashed'

/** ⚠⚠ A PLAIN COPY OF THE INHERITANCE BLOCK, AND IT IS A BUG FIX RATHER THAN HYGIENE (v86, wave 10
 *  T4). The block starts life on `Snapshot.ending.dynasty`, which Pinia has made REACTIVE, and a Vue
 *  proxy is not structured-cloneable: `postMessage` refuses it outright with «Failed to execute
 *  'postMessage' on 'Worker': #<Object> could not be cloned.»
 *
 *  ⚠ MEASURED, AND ONLY THE BROWSER COULD SEE IT. The store swallows the rejection into `error`, the
 *  career is simply never created, and the player is left on the ninth card of a childhood they have
 *  just walked with nothing said. Every unit and mounted test passed: they call `createWorld`
 *  directly or stub the store, so none of them crosses a real worker boundary. `e2e/dynasty.spec.ts`
 *  is what found it, on the first run that reached the handover.
 *
 *  ⚠ FIELD BY FIELD RATHER THAN `structuredClone`, for the reason `settleIdentity` builds its object
 *  the same way: this is provably plain whatever the caller hands in – a ref, a reactive, a raw
 *  object – and it cannot be defeated by a later `ref()` re-wrapping the value somewhere up the
 *  chain. It is also the same shape `createWorld` copies on the way IN, so neither side aliases the
 *  other's state.
 *
 *  ⚠ `profile` AND `prologue` DO NOT NEED THIS TODAY and are deliberately left alone: both are built
 *  fresh at their call sites (`settleIdentity`'s spread, the prologue's own literal), so nothing
 *  reactive reaches the wire through them. A caller that starts handing one a reactive object will
 *  meet the same error, and this note is where the next reader finds out why. */
function plainDynasty(block: DynastyHandover | undefined): DynastyHandover | undefined {
  if (!block) return undefined
  return {
    generation: block.generation,
    childSeed: block.childSeed,
    background: block.background,
    raisedOnTour: block.raisedOnTour,
    motherName: { first: block.motherName.first, last: block.motherName.last },
    motherCountry: block.motherCountry,
    childBirthdays: block.childBirthdays.map((b) => ({ month: b.month, day: b.day })),
    motherTemperament: block.motherTemperament,
    motherCareer: {
      titles: block.motherCareer.titles,
      proTitles: block.motherCareer.proTitles,
      // ⭐ v89 (the college scene, T4) – the student cabinet crosses the wire with its siblings. The
      // field-by-field law above is why this line exists at all: a field added to the type and not
      // added here would reach the worker as `undefined` on a REAL handover and on nothing else, and
      // no unit or mounted test crosses that boundary (the note above dates the last time).
      collegeTitles: block.motherCareer.collegeTitles,
      bestRank: block.motherCareer.bestRank,
      slams: block.motherCareer.slams,
      endedWeek: block.motherCareer.endedWeek,
      endingKind: block.motherCareer.endingKind,
      // ⭐ v96 (round 54, step 3) – the echoes' facts cross field by field too, for the reason above;
      // the array and the layoff record are rebuilt so no proxy rides along.
      longestLayoff: block.motherCareer.longestLayoff
        ? { weeks: block.motherCareer.longestLayoff.weeks, kind: block.motherCareer.longestLayoff.kind }
        : null,
      hadMasseur: block.motherCareer.hadMasseur,
      hadPsychologist: block.motherCareer.hadPsychologist,
      kitHouse: block.motherCareer.kitHouse,
      adHouses: [...block.motherCareer.adHouses],
      academyStage: block.motherCareer.academyStage,
    },
  }
}

export const useGameStore = defineStore('game', {
  state: () => ({
    snapshot: null as Snapshot | null,
    slots: [] as SlotMeta[],
    careers: [] as CareerMeta[],
    /** set when the active autosave was damaged and the previous generation was restored */
    recovered: false,
    // ⚠ `firstEverCareer` WAS HERE AND IS GONE (16.08). Round 5 item 10 used it as a one-shot signal
    // that this `newCareer` was the very first ever on the device, and App.vue consumed it on the
    // first snapshot transition to decide whether to launch the coach-mark tour. It is not
    // persisted, so a player whose first session ended before they answered the tour lost the
    // onboarding for good: the flag was spent and the localStorage mark it guarded is written only
    // when the tour is actually dismissed. The gate is a function of that durable mark now (App.vue,
    // `tourWanted`) and needs no signal from the store at all – so the field is removed rather than
    // left as an unread one-shot for the next wave to reintroduce the race with.
    persisted: null as boolean | null,
    /** the worker's committed revision as of the last response seen – the `baseRevision`
     *  every mutation carries (W1-INTEGRITY-A) */
    revision: 0,
    busy: false,
    error: '',
    // ⚠ WHICH SENTENCE `error` HOLDS, for the one that earns a control (T7.0): `'save-conflict'` makes
    // `StoreError` draw the Reload. EVERY write to `error` below is paired with a write here – a stale
    // kind would show Reload under an UNRELATED refusal, and that is the bug this pairing exists to prevent.
    errorKind: '' as '' | 'save-conflict',
    // ⭐ L3-7 (10.10) – THE STABLE CODE OF THE SENTENCE `error` HOLDS, when it has one: the worker's code on a refusal (`CommandRejected.code`), or one of the store's own four. `StoreError` and the
    // rows that print the sentence ask `errorText(errorCode, error)` – a known code is the `t()` of that sentence, an unknown or absent one is the raw `error` (which is why a fixture that writes
    // `error` by assignment keeps working). EVERY write to `error` below is paired with a write here, like `errorKind`.
    errorCode: '' as StoreErrorCode | '',
    // ⭐ L3-7 close-out (10.10) – AND THE SENTENCE ITSELF, when `error` is a refused save file's: the kind says WHICH of the seven, `errorC` says which of the several sentences of that kind and what its holes hold
    // (`ErrorReply.c`). `errorText(errorCode, error, errorC)` renders it through the catalog and ignores it when it is not this `error`'s own (a stale one can never stand over another sentence). EVERY write to
    // `errorCode` below is paired with one here – on the line AFTER it, because tests/component/principles-w7-reload.test.ts (g) wants `errorKind` straight after every `error`.
    errorC: null as CopyRef | null,
    ready: false,
    /** INIT IS A TOTAL TRANSITION (W1-INTEGRITY-B, TB-06): `loading -> ready | recovery`, no third
     *  exit. `ready` (above) stays as the legacy boolean every screen already reads; this field is
     *  the full state, and `recovery` is the one `ready` could never express – the database said
     *  no, and the app must SAY so and offer a way forward instead of spinning on the splash. */
    phase: 'loading' as 'loading' | 'ready' | 'recovery',
    /** what went wrong when `phase === 'recovery'` – rendered verbatim on the recovery screen */
    initError: '',
    // ⭐ L3-7 close-out: `initError`'s code and sentence, for the one boot refusal that is a save file's (a career whose newest autosave is from a newer build, a record that will not open) – the recovery
    // screen renders `errorText(initErrorCode, initError, initErrorC)`. Every write to `initError` is paired with both.
    initErrorCode: '' as StoreErrorCode | '',
    initErrorC: null as CopyRef | null,
    /** The last save-management operation's visible outcome (TB-19: every persistence result gets
     *  pending/success/failure feedback). One row, newest wins – More renders it. */
    saveOp: null as SaveOpStatus | null,
  }),
  actions: {
    /** Unwrap a worker reply: absorb the committed revision, throw typed on refusal.
     *
     *  ⚠ R2-05 — IT NOW RETURNS THE COMMAND'S OWN REPLY, not the ok-narrowed union of all of them.
     *  `T` is whatever `request` inferred for the command that produced `res`, so an `advance`
     *  arrives here as a `SnapshotReply` and leaves as one. That is what retires the 36 copies of
     *  `if (res.type === 'snapshot')` this store used to carry: there is nothing left to narrow. */
    takeOk<T extends OkReply>(res: T | ErrorReply): T {
      if (!res.ok) throw new CommandRejected(res.error, res.code, res.revision, res.c)
      this.revision = res.revision
      return res
    },
    // ---------------------------------------------------------------------------------------
    // R2-05 — THE CENTRAL APPLIERS. One place per reply shape where a worker answer becomes UI
    // state, replacing a per-command `if` at every call site.
    //
    // ⚠ WHY THE `if` HAD TO GO RATHER THAN BE TIDIED. `if (res.type === 'snapshot')` reads like a
    // check and behaves like a SILENCE: on a mispaired reply it is simply false, the snapshot is
    // never published, no error is raised, and the screen keeps showing the previous week. These
    // take the exact arm instead, so the same mistake is a compile error – and if the worker itself
    // ever answers off-contract, `worker/client.ts` has already rejected the request before the
    // reply can reach one of these (`replyMismatch`, the runtime half of the same table).
    // ---------------------------------------------------------------------------------------
    /** THE ONE PLACE A `Snapshot` REACHES THE UI. */
    applySnapshot(res: SnapshotReply): void {
      this.snapshot = expectArm(res, 'snapshot').snapshot
    },
    applySlots(res: SlotsReply): void {
      this.slots = expectArm(res, 'slots').slots
    },
    applyCareers(res: CareersReply): void {
      this.careers = expectArm(res, 'careers').careers
    },
    async init() {
      this.phase = 'loading'
      this.initError = ''
      this.initErrorCode = ''
      this.initErrorC = null
      try {
        if (navigator.storage?.persist) {
          this.persisted = (await navigator.storage.persisted()) || (await navigator.storage.persist())
        }
        // The probe is a DIRECT request, not refreshCareers(): that helper swallows a failed reply
        // on purpose (fine mid-game, where stale lists beat noise), and swallowing it HERE is how
        // the old init turned "IndexedDB denied" into "fresh install" – it booted a player with
        // years of careers straight into the onboarding wizard, and the first hint anything was
        // wrong came when their new career failed to autosave. A failed probe now lands in
        // `recovery` with the actual error, and every path out of it is explicit.
        const res = await request({ type: 'listCareers' })
        if (!res.ok) {
          // F2: a refused probe is a boot failure – the player sees the recovery screen, the ring keeps the
          // cause for a report sent from More afterwards.
          recordError('error', res.error)
          this.initError = res.error
          this.initErrorCode = res.code ?? ''
          this.initErrorC = res.c ?? null
          this.phase = 'recovery'
          return
        }
        this.applyCareers(res)
        if (!this.snapshot && this.careers.length) {
          const mostRecent = [...this.careers].sort((a, b) => b.lastPlayedAt - a.lastPlayedAt)[0]
          await this.loadCareer(mostRecent.careerId)
          // ⚠⚠ U-01 – THE SECOND EXIT THE PROBE ABOVE DOES NOT COVER, AND IT REOPENED THE VERY BUG
          // THE COMMENT ABOVE DECLARES FIXED. `loadCareer` goes through `runOp` -> `run`, and `run`
          // CATCHES every refusal: it writes `this.error` and returns `undefined`. So a save newer
          // than this build (`engine/migrations.ts`: "Save schema N is newer than supported M"), a
          // corrupted autosave or a failed guard used to fall straight through to `ready` with
          // `snapshot === null` – which is exactly `App.vue`'s `showOnboarding`, so the childhood
          // prologue opened over a career that was still on disk and still in `this.careers`, with
          // the one sentence explaining it stranded in `error`/`saveOp` where only More renders it.
          //
          // A refused boot load is a recovery exit, on the same terms as the failed probe: the
          // player is told what happened and keeps Retry / Import / "Start a new career" – which is
          // the choice this used to make FOR them. `init` stays a total transition
          // (loading -> ready | recovery, W1-INTEGRITY-B/TB-06): `ready` is not set on this path.
          //
          // ⚠ NO NEW SENTENCE IS WRITTEN HERE, and that is deliberate (CLAUDE.md invariant 4). The
          // review proposed a fallback string for the case where nothing refused in words; this
          // takes `error` verbatim and passes an empty one straight through, because the recovery
          // screen's own `v-if="game.initError"` already draws nothing for it and the heading, the
          // hint and the three ways forward are the owner's copy either way. Every refusal `run`
          // can catch writes `error` before returning, so the empty case is the unreachable one.
          if (!this.snapshot) {
            this.initError = this.error
            this.initErrorCode = this.errorCode
            this.initErrorC = this.errorC
            this.phase = 'recovery'
            return
          }
        }
        this.ready = true
        this.phase = 'ready'
      } catch (err) {
        // A crashed worker rejects every pending request (client.ts) – without this catch that
        // rejection would fly out of onMounted unhandled and the splash would spin forever.
        // F2: the same for a worker that crashed or threw during boot – the recovery screen shows the
        // message, the ring keeps it (and the stack) for the report.
        recordError('error', err)
        this.initError = err instanceof Error ? err.message : String(err)
        this.initErrorCode = ''
        this.initErrorC = null
        this.phase = 'recovery'
      }
    },
    /** The recovery screen's Retry. Works WITHOUT a reload because db/saves.ts no longer caches a
     *  rejected open – a fresh init really does knock on IndexedDB again. */
    async retryInit() {
      await this.init()
    },
    /** The recovery screen's "start a new career": an explicit player decision to walk past the
     *  storage failure into onboarding. Nothing is deleted – if the database comes back, every
     *  career is still there – but a new career's saves may fail until it does, and those
     *  failures now surface (the wizard renders `error`, More renders `saveOp`). */
    startFreshFromRecovery() {
      this.ready = true
      this.phase = 'ready'
    },
    /**
     * ⚠⚠ `keepError` – A READ A SURFACE FIRES IS NOT AN ACTION THE PLAYER TOOK (28.09, T6.2's follow-up).
     * The clear below is right for a command: a new action supersedes the previous complaint, which is
     * what forty callers want and none of them passes this option. It is WRONG for a query a component
     * asks on its own – `InboxSheet` asks for its post on opening and again on every committed mutation,
     * and clearing there wipes a refusal the player has not read yet, on the very surface whose
     * `StoreError` exists to show it. ⚠ THE OPTION RATHER THAN A RESTORE AT THE CALL SITE: the clear is
     * synchronous and lands before the first render, so putting the sentence back after the await is
     * after the paint that needed it – measured red in `tests/component/round36-error-surfaces.test.ts`.
     * Default false, so every existing caller is byte-identical in behaviour.
     */
    async run<T>(fn: () => Promise<T>, options?: { keepError?: boolean }): Promise<T | undefined> {
      this.busy = true
      if (!options?.keepError) {
        this.error = ''
        this.errorKind = ''
        this.errorCode = ''
        this.errorC = null
      }
      try {
        return await fn()
      } catch (err) {
        // F2 (feedback channel): the ONE line that feeds the error ring (src/errorBuffer.ts) for EVERY
        // branch below – the restart, the stale screen, the save conflict and the plain refusal all end in a
        // sentence for the player, and the report should say what that sentence was standing in for. The
        // thrown value, not the sentence: it carries the cause and a stack, and the ring never throws.
        recordError('error', err)
        // TB-05: the worker died (crash / undeliverable message / timeout) and was torn down.
        // TB-03 makes the recovery unambiguous — every ok response was durable, so the last
        // committed autosave IS the last state the player was truthfully shown as saved. Reload
        // it through the fresh worker the next request spawns; never retry the failed command
        // itself, because whether it committed is exactly what a dead worker cannot answer.
        if (err instanceof WorkerRestartError) {
          await this.reloadAfterRestart()
          return undefined
        }
        if (err instanceof CommandRejected && err.code === 'STALE_REVISION') {
          // TB-02: the command was based on a state the worker has since moved past (two surfaces
          // racing; the busy-flag usually prevents it, the worker's refusal is the guarantee).
          // Adopt the current revision, re-fetch the committed snapshot so the player decides
          // against what IS, and say why nothing happened.
          await this.refreshAfterStale(err)
          return undefined
        }
        if (err instanceof CommandRejected && err.code === 'SAVE_CONFLICT') {
          // TB-04 (CAS half): the disk holds newer progress than this tab's world — another tab
          // committed since we loaded. The write was refused with nothing clobbered. Full tab
          // ownership (Web Locks lease, read-only secondary tabs) is deferred by the launch plan;
          // until then the honest move is to say it plainly and let the player reload by hand.
          this.error = 'Another tab has newer progress for this career – reload before continuing here.'
          // T7.0: the kind rides with the sentence above – it is what earns `StoreError` its Reload control
          // (`SAVE_CONFLICT_RELOAD_LABEL`, top of file). Every other write to `error` sets it back to ''.
          this.errorKind = 'save-conflict'
          this.errorCode = 'SAVE_CONFLICT'
          this.errorC = null
          return undefined
        }
        this.error = err instanceof Error ? err.message : String(err)
        this.errorKind = ''
        this.errorCode = err instanceof CommandRejected && err.code ? err.code : ''
        this.errorC = err instanceof CommandRejected && err.c ? err.c : null
      } finally {
        this.busy = false
      }
    },
    /** The TB-05 recovery tail: a fresh worker boots empty, so reload the last committed
     *  autosave of the career the player was in and tell them where time resumed. Raw
     *  `request` on purpose — this runs inside `run`'s catch, not as a nested action. */
    async reloadAfterRestart() {
      const careerId = this.snapshot?.careerId
      if (!careerId) {
        this.error = 'The simulation restarted. Try again.'
        this.errorKind = ''
        this.errorCode = 'store-restarted'
        this.errorC = null
        return
      }
      try {
        const res = this.takeOk(await request({ type: 'loadCareer', careerId }))
        this.applySnapshot(res)
        await this.refreshSlots()
        // The required copy (TB-05): the player is told whether unsaved work may have been lost —
        // under TB-03 nothing past the last ok response ever existed, and that is the saved week.
        this.error = 'Simulation restarted from the last saved week.'
        this.errorKind = ''
        this.errorCode = 'store-restarted-from-save'
        this.errorC = null
      } catch {
        // Even the reload failed (storage denied, second crash): stay honest, stay recoverable —
        // the next tap retries through another fresh worker.
        this.error = 'The simulation crashed. Try again, or reopen the app to continue.'
        this.errorKind = ''
        this.errorCode = 'store-crashed'
        this.errorC = null
      }
    },
    async refreshAfterStale(err: CommandRejected) {
      if (typeof err.revision === 'number') this.revision = err.revision
      try {
        const res = this.takeOk(await request({ type: 'getSnapshot' }))
        this.applySnapshot(res)
        await this.refreshSlots()
      } catch {
        /* no active career or a fresh failure – the copy below still explains the refusal */
      }
      // ⭐⭐ W2 (26.09) – AND THE SLOT LIST IS THE OTHER THING THE NEXT PRESS DECIDES AGAINST. The
      // owner's ruling on the save doors is about EXITS («лишь бы пользователь не застрял в этом
      // флоу», decisions.md 26.09): every refusal must leave a control that leads somewhere other
      // than the same refusal. This handler refreshed the SNAPSHOT so "the player decides against
      // what IS" – true of the week on screen, and not of `slots`, which D-01 established IS the UI's
      // belief about the generations (`restoreSlot` reads the revision it sends off this list). So a
      // restore refused with STALE_REVISION left More's «Retry» re-sending the SAME stale belief, to
      // the SAME refusal, for ever: measured as a dead control in
      // tests/component/principles-w2-more-door-exit.test.ts before this line existed.
      //
      // ⚠ WHY HERE AND NOT IN `restoreSlot`. The staleness is not that command's property – this is
      // the one place the store answers a stale refusal, and D-01's own lesson is that a belief with
      // one reader wants one refresh rather than a call at every site that can invalidate it.
      // ⚠ AND INSIDE THE SAME `try`, WHICH IS NOT TIDINESS. This whole handler runs inside `run`'s
      // CATCH block, so anything that throws here escapes the command itself rather than being
      // absorbed – `refreshSlots` swallows a failed REPLY by its own rule but not a dead transport,
      // and a worker that died between the refusal and the refresh would have thrown out of
      // `advance()` unhandled. Both refreshes are best-effort; the sentence below is the part that is
      // not optional.
      // ⚠ NO SENTENCE MOVES: the line below is TB-02's and is untouched. The insurance is the net,
      // not the message.
      this.error = 'That action was based on an outdated screen – it was refreshed. Try again.'
      this.errorKind = ''
      this.errorCode = 'STALE_REVISION'
      this.errorC = null
    },
    /** `run`, plus a visible outcome (TB-19). Save-management actions route through this so the
     *  result – pending, then ok or a typed error – is STATE the More screen renders, instead of
     *  a string that only four unrelated screens happened to show. `run` still owns busy/error. */
    async runOp<T>(op: SaveOpKind, fn: () => Promise<T>): Promise<T | undefined> {
      this.saveOp = { op, status: 'pending' }
      const out = await this.run(fn)
      this.saveOp = this.error
        ? { op, status: 'error', message: this.error, ...(this.errorCode ? { code: this.errorCode } : {}), ...(this.errorC ? { c: this.errorC } : {}) }
        : { op, status: 'ok' }
      return out
    },
    /**
     * ⭐⭐⭐ D-05 (principles review, 26.09) – THE ONE MUTATION BODY, AND EVERY NAMED ACTION IS NOW
     * ONE LINE OF IT.
     *
     * What stood here instead was 41 hand-copied bodies of the same four statements, and the copies
     * had DRIFTED: 26 of them ended in `await this.refreshSlots()` and 15 did not, with no rule
     * behind the split. `buyAsset`'s own comment said «refreshSlots because money moved» – `SlotMeta`
     * carries no money (shared/protocol/messages.ts) and every mutation writes an autosave, so the
     * sentence was not describing anything. That drift IS D-01: the 15 that did not refresh left
     * More's «Restore previous» pointing at the slot holding the CURRENT state, and the restore then
     * overwrote the one generation that still held the pre-command career.
     *
     * ⚠ THE COPIES WERE THE DEFECT, not the duplication. One spelling of «send, absorb, apply» is
     * one place for the next rule to live, and the reason the drift could exist is that there were 41
     * places to remember it in.
     *
     * ⚠⚠ AND THE LIST REFRESHES ARE GONE RATHER THAN MOVED IN HERE. `slots` and `careers` have ONE
     * reader in the whole app – MoreScreen – and it refreshes them itself on mount and on every
     * change of `revision` (D-01's shape, and the careers half landed with this change). So the
     * refresh happens where the list is READ, once, instead of at 31 call sites that could each
     * forget; an advance is one round trip instead of three, and a settings command one instead of
     * two. ⚠ The two refreshes in `reloadAfterRestart` and `refreshAfterStale` are NOT of that
     * family and stay: they are recovery paths re-syncing this store's own belief after a crash or a
     * refusal, and their own notes say why (the second is pinned as a dead-control net by
     * tests/component/principles-w2-more-door-exit.test.ts).
     *
     * ⚠ IT IS NOT `runOp`'s SIBLING. A mutation is not a save-management operation: no `saveOp` row
     * is written, because the player did not ask for a save and a failed tick is not a failed save.
     */
    async commit(msg: MutationMessage): Promise<void> {
      await this.run(async () => {
        const res = this.takeOk(await request({ ...msg, baseRevision: this.revision }))
        this.applySnapshot(res)
      })
    },
    /** ⭐ `prologue` IS THE SECOND PATH AND IT IS OPTIONAL (build spec §6). The wizard calls this with
     *  two arguments exactly as it always has; the nine cards call it with three. Everything the
     *  prologue earned is applied engine-side by `createWorld` – this store does no arithmetic and
     *  holds no prologue state. */
    async newCareer(
      seed: string,
      profile: PlayerProfile = DEFAULT_PROFILE,
      prologue?: PrologueHandover,
      /** ⭐ v86 – the inheritance block, when this career continues a line (the dynasty spec §6).
       *  Optional through the whole wire, exactly as `prologue` is, and this store does no arithmetic
       *  on it either: `createWorld` owns every consequence. */
      dynasty?: DynastyHandover,
      /** ⭐ v87 – the creation ask's answer (the weight spec §1). Optional through the whole wire,
       *  exactly as `prologue` and `dynasty` are, and ⚠ ABSENT MEANS **OFF**: this store does no
       *  arithmetic on it either – `createWorld` reads `?? false`, which is the ruled meaning of a
       *  caller that did not ask. */
      weightEnabled?: boolean,
      /** ⭐⭐⭐ SUCCESSION S2c – the dynasty door's inheritance, as `loadLegacyInput` answered it (the succession spec §8). Optional through the
       *  whole wire like the three above, and this store does no arithmetic on it either: the worker's `createLegacyWorld` owns every consequence.
       *  ⚠ IT IS PASSED AS IT WAS HANDED, with no `plain…` copy, and that is safe only because the shell holds it in a `shallowRef` – a reactive
       *  proxy here would be a `DataCloneError` at the `postMessage` (the note on `plainDynasty` has the history). */
      legacy?: LegacyInput,
    ) {
      // Empty seed -> generate a readable one store-side (UI randomness is fine outside the engine).
      const finalSeed =
        seed.trim() || `${profile.kidName.toLowerCase()}-${(Math.random().toString(36).slice(2) + '0000').slice(0, 4)}`
      await this.run(async () => {
        const res = this.takeOk(
          await request({
            type: 'new',
            seed: finalSeed,
            profile,
            prologue,
            dynasty: plainDynasty(dynasty),
            weightEnabled,
            legacy,
          }),
        )
        this.applySnapshot(res)
        this.recovered = false
      })
    },
    /** ⭐⭐⭐ SUCCESSION S2c – THE LEGACY, ON DEMAND at the dynasty door: `loadAlbum`'s own shape, one query over. A read-only query against the
     *  COMMITTED world answering with `legacyInputOf`'s object, computed worker-side so the blob crosses the wire once as plain data; or null on
     *  a refusal (no active career, a restarted worker). The store HOLDS nothing: the shell keeps the answer for the length of the walk, exactly
     *  as it keeps the line.
     *
     *  ⚠ NULL IS «THERE IS NO INHERITANCE TO CARRY», AND THE DOOR STILL WORKS: the caller continues the line without a legacy, which is the career
     *  wave 10 has always created. A press that dead-ended on a refused query would strand the player on a screen with no way forward. */
    async loadLegacyInput(): Promise<LegacyInput | null> {
      return (
        (await this.run(async () => {
          const res = this.takeOk(await request({ type: 'legacyInput' }))
          return expectArm(res, 'legacyInput').legacy
        })) ?? null
      )
    },
    /** ⭐⭐⭐ SUCCESSION S2d – THE MOTHER'S ALBUM, ON DEMAND from the album screen: `loadAlbum`'s own shape, one query over. A read-only query against the
     *  COMMITTED world answering with the heirloom a generation-2 career carries, computed worker-side so the book crosses the wire once as plain data; or
     *  null when the career has none OR the query was refused (no active career, a restarted worker) – and the screen then simply keeps the book it has.
     *  The store HOLDS nothing: the album screen caches the answer for the length of its own mount, as App.vue holds the career's own book. */
    async loadHeirloomAlbum(): Promise<AlbumBook | null> {
      return (
        (await this.run(async () => {
          const res = this.takeOk(await request({ type: 'heirloomAlbum' }))
          return expectArm(res, 'heirloomAlbum').book
        })) ?? null
      )
    },
    /** ⭐ THE ALBUM, ON DEMAND (docs/specs/the-album-2026-09.md §8b: «Сборка альбома – по
     *  требованию, не в недельном снимке»). A read-only query against the committed world –
     *  `getSnapshot`'s own shape – returning the assembled book, or null on a refusal (no active
     *  career, a restarted worker), which the album screen already draws as its empty chrome. The
     *  store HOLDS no book: the section owns its copy for exactly as long as it is open, so a
     *  career switch cannot leave a stale album cached behind a live one. */
    async loadAlbum(): Promise<AlbumBook | null> {
      return (
        (await this.run(async () => {
          const res = this.takeOk(await request({ type: 'album' }))
          return expectArm(res, 'album').album
        })) ?? null
      )
    },
    /** ⭐⭐ THE INBOX, ON DEMAND (T6.2 · D-07, 28.09) – `loadAlbum`'s own shape, one surface over, and
     *  the three properties above hold here for the same three reasons.
     *
     *  A read-only query against the committed world returning the career's WHOLE post, or null on a
     *  refusal (no active career, a restarted worker), which `InboxSheet` already draws as its empty
     *  chrome. The store HOLDS no post: the sheet owns its copy for exactly as long as it is open, so
     *  a career switch cannot leave the previous girl's letters cached behind a live one.
     *
     *  ⚠ NULL IS «I CANNOT SAY», NOT «THE INBOX IS EMPTY», and the difference is load-bearing for the
     *  one caller: `inboxMail.persist` prunes the read/binned annotations against the list it is given,
     *  so a null must leave them alone rather than prune against nothing. An empty post is `[]`.
     *
     *  ⚠⚠ AND IT KEEPS THE PLAYER'S LAST SENTENCE, WHICH IS A DEFECT T6.2 SHIPPED AND THE REFRESH
     *  EXPOSED (28.09). `run()` opens by clearing `error`, which is right for a command the PLAYER took;
     *  this query is one the SHEET fires, on opening and again on every committed mutation, so clearing
     *  there wipes a refusal the player never read – on the very surface whose `StoreError` exists to
     *  show it. Before T6.2 the sheet made no store call on open at all. Measured:
     *  `tests/component/round36-error-surfaces.test.ts` («InboxSheet renders the store's sentence») had
     *  been passing on a render-timing accident and went red the moment the fetch moved into setup.
     *  `keepError` is the distinction, stated where the clear lives – see `run`. */
    async loadInbox(): Promise<Offer[] | null> {
      return (
        (await this.run(
          async () => {
            const res = this.takeOk(await request({ type: 'inbox' }))
            return expectArm(res, 'inbox').inbox
          },
          { keepError: true },
        )) ?? null
      )
    },
    async tick(weeks: number) {
      await this.commit({ type: 'tick', weeks })
    },
    // ⭐ ROUND 46 #22 – THE DEV LIFE-EVENT BOOST, the `tick(52)` button's sibling. A transient worker flag, so
    // it is NOT a mutation: no `baseRevision`, nothing committed or saved. The reply is the snapshot, whose
    // `devLifeBoost` is the state the More screen's switch shows.
    async setLifeBoost(on: boolean) {
      await this.run(async () => {
        this.applySnapshot(this.takeOk(await request({ type: 'devLifeBoost', on })))
      })
    },
    // ⚠ ROUND 29 #6: `1 | 4` widened to a plain count – the span the pill offers is now the length
    // of the actual quiet slot (`spanWeeksFor`), not the engine's historical step.
    // ⭐⭐⭐ ROUND 42 #17(a) – THE IN-FLIGHT LATCH, at the narrowest honest point. The owner:
    // «иногда получается двойная перемотка недели вместо одинарной». Measured mechanism: nothing on
    // the press path ever asked `busy` – `playWeek` does not, `run()` has no re-entry check – and
    // the worker's `baseRevision` refuses only CONCURRENT duplicates, so the second press of a
    // double-tap landed as a fresh, valid command and spent a second week. This is the one place
    // every advance press converges (Home's bar, the calendar sweep's hand-back, the span pill,
    // SeasonScreen's «Play it and watch»), so the latch lives here and nowhere re-derives it: while
    // ANY command is in flight a new advance is refused outright – no request, no error toast, the
    // press simply does not exist. ⚠ Deliberately NOT inside `run()`: `run` serves every command,
    // and refusing a save or an answer because a tick is in flight would be a different (and wrong)
    // rule. Pinned in tests/round42-one-press.test.ts, mutation-proven.
    async advance(weeks: number) {
      if (this.busy) return
      await this.commit({ type: 'advance', weeks })
    },
    async enterEvent(eventId: string) {
      await this.commit({ type: 'enterEvent', eventId })
    },
    // W2-ENDINGS. Three answers to three questions the engine asked. `startFreshCareer` is not one
    // of them: the hand-off's «raise another» is a UI transition into onboarding, not a command, and
    // that is the whole point of §5.6 - nothing mechanical carries over, so there is nothing for the
    // worker to carry.
    // ⭐ `tier` IS THE PLACE THE PLAYER PICKED (17.08). Optional on the wire because only one of the
    // three answers has one – see the command's own note in `protocol.ts`.
    async answerFork(answer: ForkAnswer, tier?: CollegeTier) {
      await this.commit({ type: 'answerFork', answer, tier })
    },
    async answerRetirement(retire: boolean) {
      await this.commit({ type: 'answerRetirement', retire })
    },
    /** «Another year» – the one command that CLEARS an ending. It ticks a college year inside a
     *  single worker call, so it is one of the slowest commands in the game; the store's own `busy`
     *  flag is what keeps the button from being pressed twice.
     *
     *  ⭐ P5: it used to tick 208 weeks and hand back a twenty-two-year-old. One year at a time is
     *  what makes the early return possible at all – see `endCollegeEarly`. */
    async resumeFromCollege() {
      await this.commit({ type: 'resumeFromCollege' })
    },
    /** ⭐ P5 – «back on tour now». The other answer at a college year boundary: it takes the latch
     *  off for good instead of putting it back on. Engine-side it refuses on a career that is not at
     *  a boundary, so this is a request and not a guarantee. */
    async endCollegeEarly() {
      await this.commit({ type: 'endCollegeEarly' })
    },
    async withdrawEvent(eventId: string) {
      await this.commit({ type: 'withdrawEvent', eventId })
    },
    /** R10-13: cancel an entry before its week starts. Past the deadline the entry fee is NOT
     *  refunded and the week becomes plannable again (practice/vacation); before the deadline it is
     *  an ordinary withdrawal with a full refund. */
    async cancelEntry(eventId: string) {
      await this.commit({ type: 'cancelEntry', eventId })
    },
    /** R9-9: skip an entered tournament at its event week (fee forfeited, travel refunded). */
    async skipEvent(eventId: string) {
      await this.commit({ type: 'skipEvent', eventId })
    },
    async tournamentReveal() {
      await this.commit({ type: 'tournamentReveal' })
    },
    async tournamentSkip() {
      await this.commit({ type: 'tournamentSkip' })
    },
    async tournamentClose() {
      await this.commit({ type: 'tournamentClose' })
    },
    // --- season planner (v13) -------------------------------------------------------------
    /** Book a family vacation on an empty future week (price = the sub-stream quote). */
    async bookVacation(week: number, packageId: string) {
      await this.commit({ type: 'bookVacation', week, packageId })
    },
    /** Cancel a booked vacation before its week starts – full refund. */
    async cancelVacation(week: number) {
      await this.commit({ type: 'cancelVacation', week })
    },
    /** ⭐ v63, the shop slice 1: buy a rung of the shelf. `stakeCents` is the amount on an 'open'
     *  rung (an investment names a minimum) and is ignored on a 'fixed' one.
     *
     *  ⚠ «`refreshSlots` because money moved – the same reason the two bookings above refresh and
     *  `chooseGift` does not» STOOD HERE AND IS GONE WITH ITS CALL (D-05, 28.09). It was not a stale
     *  call with a sound reason behind it: `SlotMeta` carries no money at all
     *  (shared/protocol/messages.ts), and every mutation writes an autosave, so neither half of the
     *  sentence described anything. A comment left standing to justify a call that no longer exists
     *  is worse than the call was. */
    async buyAsset(itemId: string, stakeCents?: number, name?: string) {
      await this.commit({ type: 'buyAsset', itemId, stakeCents, name })
    },
    /** ...and sell one, at the value the engine stored – never at a price this side computed. */
    async sellAsset(itemId: string, amountCents?: number) {
      await this.commit({ type: 'sellAsset', itemId, amountCents })
    },
    /** ⭐ THE SECONDARY MARKET, S5 – put a thing on the market, and take it off. Both are the engine's commands (`listAsset` / `unlistAsset`, which
     *  re-validate ownership, that it is a thing and not parked cash, delivery and «already listed» / «actually listed»); this side sends the id and
     *  nothing else, so no price or week can be smuggled in from the screen. */
    async listAsset(itemId: string) {
      await this.commit({ type: 'listAsset', itemId })
    },
    async unlistAsset(itemId: string) {
      await this.commit({ type: 'unlistAsset', itemId })
    },
    /** Book a practice match (watchable friendly) on an empty future week. */
    async bookPractice(week: number, withCoach: boolean) {
      await this.commit({ type: 'bookPractice', week, withCoach })
    },
    /** Hire a coach off the market, or pass `null` to put the parent back on the court. */
    async hireCoach(coachId: string | null) {
      await this.commit({ type: 'hireCoach', coachId })
    },
    /** v59, the travelling team step 1: the masseur on or off the payroll. The engine re-validates
     *  the pro-career gate and the college freeze; this is a thin RPC like every other command. */
    async hireMasseur(hire: boolean) {
      await this.commit({ type: 'hireMasseur', hire })
    },
    /** v59 step 2: the sessions dial – the engine refuses a rung the market does not sell. */
    async setMasseurSessions(sessions: number) {
      await this.commit({ type: 'setMasseurSessions', sessions })
    },
    /** v59 step 2: the travel stance – one more fare on every trip to a paying rung. */
    async setMasseurTravels(on: boolean) {
      await this.commit({ type: 'setMasseurTravels', on })
    },
    /** ⭐⭐⭐ v80, WAVE F2: the hitting partner on or off the payroll. The engine re-validates the
     *  pro-career gate and the college freeze; this is a thin RPC like every other command. */
    async hireSparring(hire: boolean) {
      await this.commit({ type: 'hireSparring', hire })
    },
    /** v80 wave F2: the roster dial – the engine refuses an index the market does not sell. */
    async setSparringRung(rung: number) {
      await this.commit({ type: 'setSparringRung', rung })
    },
    /** v80 wave F2: the travel stance – one more fare on every trip to a paying rung, and the seat
     *  stops standing down on the weeks she is away. */
    async setSparringTravels(on: boolean) {
      await this.commit({ type: 'setSparringTravels', on })
    },
    /** v76, the psychologist's year (wave 5 T2): the second salaried seat on or off the payroll. The
     *  engine re-validates the pro-career gate and the college freeze; this is a thin RPC like every
     *  other command. */
    async hirePsychologist(hire: boolean) {
      await this.commit({ type: 'hirePsychologist', hire })
    },
    /** v76: the roster dial – which of the three takes the weekly call. The engine refuses an index
     *  the roster does not hold. */
    async setPsychologistRung(rung: number) {
      await this.commit({ type: 'setPsychologistRung', rung })
    },
    /** v76 T3: the YEAR-FOCUS – what the seat works on for a season. Every refusal is the engine's
     *  (the id, the hire, her consent, the once-a-season off-season window) and every one of them
     *  arrives as a thrown sentence on the error channel – the same sentence the card is already
     *  printing under the row, because both come from `psychologistFocusRefusal`. */
    async setPsychologistFocus(focus: PsyFocus) {
      await this.commit({ type: 'setPsychologistFocus', focus })
    },
    /** Buy the coach for competition weeks too, or send him home for them. */
    async setCoachOnEventWeeks(on: boolean) {
      await this.commit({ type: 'setCoachOnEventWeeks', on })
    },
    /** ⭐⭐⭐ v87 – THE WEIGHT, ON OR OFF, MID-CAREER (the weight spec §1; his ruling of 22.09).
     *  `setCoachOnEventWeeks`'s shape one action up. ⚠ The screen renders `snapshot.weightEnabled`
     *  and never a local `ref`, so «effective immediately» is the snapshot this call returns rather
     *  than an optimistic flip the engine might refuse. */
    async setWeightEnabled(on: boolean) {
      await this.commit({ type: 'setWeightEnabled', on })
    },
    /** ⭐ v49: ...and send him to the junior and domestic trips too, or stop. The screen warns what
     *  that costs before it calls this; the engine records the decision and refuses nothing. */
    async setCoachOnJuniorEvents(on: boolean) {
      await this.commit({ type: 'setCoachOnJuniorEvents', on })
    },
    /** Cancel a booked practice match before its week starts – full refund. */
    async cancelPractice(week: number) {
      await this.commit({ type: 'cancelPractice', week })
    },
    async setPlan(plan: WeekPlan) {
      await this.commit({ type: 'setPlan', plan })
    },
    // W4: answer the knock. Nothing else can clear it and the sim will not tick until it is answered,
    // so this is the one action on the store that unblocks time.
    async decideKnock(choice: KnockChoice) {
      await this.commit({ type: 'decideKnock', choice })
    },
    /** ⭐⭐ ROUND 29 #3: answer the shoot that landed on a tournament week. Like `decideKnock` above,
     *  nothing else can clear it and the sim will not tick until it is answered – and unlike the
     *  knock two of its four answers stop being POSSIBLE once the week starts, which is why the
     *  engine refuses to move time in front of it rather than merely halting on it. */
    async answerShootClash(choice: ShootClashChoice) {
      await this.commit({ type: 'answerShootClash', choice })
    },
    /** ⭐ v48: answer the birthday. Like `decideKnock` above, nothing else can clear it and the sim
     *  will not tick until it is answered – and unlike the knock there is no "skip" branch to reach
     *  for, because all four options are presents in their own way. */
    async chooseGift(giftId: string) {
      await this.commit({ type: 'chooseGift', giftId })
    },
    /** ⭐⭐ v73: answer a life beat. Like `decideKnock` above, nothing else can clear it and the sim
     *  will not tick until it is answered – and here that is stronger than the knock's contract
     *  rather than merely like it: the beat is HER SPEAKING, so there is no dismiss branch to reach
     *  for and every option is something the parent SAYS. The engine re-validates `optionId` against
     *  the list it offered (invariant 1), so a stale dialog cannot record an answer this beat never
     *  had, and it carries no `amountCents` – an answer is never a purchase. */
    async answerLifeBeat(optionId: string) {
      await this.commit({ type: 'answerLifeBeat', optionId })
    },
    /** THE INBOX (v32): sign a letter. Irreversible – the UI puts a ConfirmDialog in front of this
     *  and there is no unsign command to reach for afterwards. */
    async signOffer(offerId: string) {
      await this.commit({ type: 'signOffer', offerId })
    },
    /** ...and refuse one. Terminal in the same way, so the deadline means something on both sides. */
    async refuseOffer(offerId: string) {
      await this.commit({ type: 'refuseOffer', offerId })
    },
    async setPhysio(active: boolean) {
      await this.commit({ type: 'setPhysio', active })
    },
    /** W3-KIT: put one line of her kit on another rung. Moving up buys the item and is billed at
     *  once; moving down is free and lands at the next scheduled purchase. */
    async setKitGrade(line: KitLine, grade: KitGrade) {
      await this.commit({ type: 'setKitGrade', line, grade })
    },
    async saveManual() {
      await this.runOp('save', async () => {
        const res = this.takeOk(await request({ type: 'save', slot: 'manual' }))
        this.applySlots(res)
      })
    },
    /** TB-01: restore a slot AS THE ACTIVE STATE. The worker commits it as the newest autosave
     *  before replying ok, so a restore that answered is a restore that survives a relaunch —
     *  this replaced `load`, whose restored world evaporated on the next boot. */
    async restoreSlot(slot: string) {
      await this.runOp('load', async () => {
        // ⭐⭐ D-01 – WHAT THIS SCREEN BELIEVED THE SLOT HELD RIDES ALONG. `slots` IS the UI's belief
        // (More is its only reader), so the revision is read off it here rather than passed in by
        // every call site: a caller that never saw the list sends nothing and the worker checks
        // nothing, while a caller working from a stale list is refused with STALE_REVISION instead
        // of committing the present over the past. Undefined for a pre-revision record, which is
        // the same "cannot say" the wire's optional field means.
        const believed = this.slots.find((s) => s.slot === slot)?.revision
        const res = this.takeOk(await request({ type: 'restoreSlot', slot, revision: believed }))
        this.applySnapshot(res)
        this.recovered = res.recovered ?? false
      })
    },
    async saveNamed(name: string) {
      await this.runOp('save', async () => {
        const res = this.takeOk(await request({ type: 'saveNamed', name }))
        this.applySlots(res)
      })
    },
    async loadCareer(careerId: string) {
      await this.runOp('load', async () => {
        const res = this.takeOk(await request({ type: 'loadCareer', careerId }))
        this.applySnapshot(res)
        this.recovered = res.recovered ?? false
      })
    },
    async deleteSlot(slot: string) {
      await this.runOp('delete', async () => {
        const res = this.takeOk(await request({ type: 'deleteSlot', slot }))
        this.applySlots(res)
      })
    },
    async deleteCareer(careerId: string) {
      await this.runOp('delete-career', async () => {
        const res = this.takeOk(await request({ type: 'deleteCareer', careerId }))
        this.applyCareers(res)
        if (this.snapshot?.careerId === careerId) {
          this.snapshot = null
          this.slots = []
        }
      })
    },
    // ⚠ THE TWO REFRESH HELPERS SWALLOW A FAILED REPLY ON PURPOSE and still do: mid-game a stale
    // list beats noise, and `init` deliberately does NOT come through here for exactly that reason
    // (its own note says why). R2-05 removed only the `&& res.type === 'slots'` half of the
    // condition – the reply's arm is now decided by the command – and left the `res.ok` half alone.
    // ⭐⭐ D-05 (28.09) – AND THEIR CALLERS ARE NOW THE READERS RATHER THAN THE WRITERS. 31 mutation
    // and lifecycle bodies called these as a tail; MoreScreen, the only reader of either list, calls
    // them on mount and on every change of `revision` (its own `watch`es say why). What is left here
    // is the two RECOVERY paths above – `reloadAfterRestart` and `refreshAfterStale` – which re-sync
    // this store's own belief after a crash or a refusal and are a different job from keeping a
    // screen current. ⚠ Writing `revision` back is what stops a watch from chasing its own tail: a
    // query commits nothing, so the value the reply carries is the one that asked for it.
    async refreshSlots() {
      const res = await request({ type: 'listSlots' })
      if (res.ok) {
        this.revision = res.revision
        this.applySlots(res)
      }
    },
    async refreshCareers() {
      const res = await request({ type: 'listCareers' })
      if (res.ok) {
        this.revision = res.revision
        this.applyCareers(res)
      }
    },
    async exportSave() {
      await this.runOp('export', async () => {
        // ⚠ `if (res.type !== 'exported') return` STOOD HERE AND IS GONE (R2-05). It was the export
        // path's copy of the silence: a mispaired reply left the player with no file and no error.
        // `exportSave` answers `exported` by the protocol's own table, so `res.bytes` is simply here.
        const res = this.takeOk(await request({ type: 'exportSave' }))
        const blob = new Blob([res.bytes], { type: 'application/octet-stream' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = res.filename
        a.click()
        URL.revokeObjectURL(url)
      })
    },
    /** ⭐ ROUND-21 #1 – WHAT IS IN THIS FILE, before anything is done with it.
     *
     *  ⚠ ADVISORY, AND `null` MEANS "CANNOT SAY" RATHER THAN "SAFE". A peek that fails – a hostile
     *  file, a rotted one, a dead database, a wedged worker – must not be reported as a verdict, so
     *  the caller shows the cautious wording and lets the REAL import produce the real typed error
     *  through `saveOp`. Nothing here decides whether the import is allowed; the worker is still the
     *  only gate (CLAUDE.md invariant 1) and this asks it a read-only question.
     *
     *  ⚠ IT DOES NOT GO THROUGH `runOp`, which would be the obvious shape and is the wrong one: this
     *  is not an operation the player asked for and its failure is not a failure to report. Writing
     *  a red "Import – failed" row here would announce an error for a file they have not yet agreed
     *  to import, and then announce it a second time when they do. */
    async peekSave(file: File): Promise<SavePeek | null> {
      try {
        // Its own copy of the bytes: `request` TRANSFERS the buffer, so a peek that shared one with
        // the import would hand the worker a detached ArrayBuffer. A File can be read twice.
        const bytes = await file.arrayBuffer()
        const res = await request({ type: 'peekSave', bytes }, [bytes])
        // ⚠ `!res.ok` STAYS AND IS THE WHOLE POINT OF THIS ACTION – a failed peek is "cannot say",
        // never "safe". Only the `res.type !== 'peek'` half went with R2-05, and a worker that
        // answered off-contract would now reject in the client and land in the catch below, which
        // returns the same cautious `null`.
        if (!res.ok) return null
        this.revision = res.revision
        return res.peek
      } catch {
        return null
      }
    },
    async importSave(file: File) {
      await this.runOp('import', async () => {
        const bytes = await file.arrayBuffer()
        const res = this.takeOk(await request({ type: 'importSave', bytes }, [bytes]))
        this.applySnapshot(res)
        // A successful import IS a way out of storage recovery – the write went through, so the
        // database is back (or was never the problem). Flip to ready so the shell mounts the game.
        if (this.phase === 'recovery') {
          this.ready = true
          this.phase = 'ready'
        }
      })
    },
  },
})
