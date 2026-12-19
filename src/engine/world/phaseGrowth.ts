// ⭐ R2-10 STEP 2, PHASE 4 – BOTH SIDES OF THE LADDER MOVE, AND SHE HAS A LIFE.
//
// THE FOURTH NAMED PHASE OF THE WEEKLY TICK: the cohort's weekly drift and her own development on
// adjacent lines – deliberately, because the whole point is that the ladder moves under her as fast
// as she climbs it – then the thing that ARRIVES this week (a knock off the training court, or,
// inside the college freeze, the student championship and the call-up that reads it), then the
// three dates on the family's calendar: her birthday, the September she does not go back to school,
// and the one time the game says the coach can travel too.
//
// ⚠ A MOVE AND NOT A REWRITE: `tickWeek`'s steps 3 to 3f in their original order, comment for
// comment, step numbers unrenumbered. No private helper came with them – every callee below was
// already a leaf, which is what made this the cleanest of the five cuts.
//
// ⚠ THE MAIN STREAM: `driftCohort` SPENDS EXACTLY 4 DRAWS PER COHORT PLAYER, and it is the SECOND
// and last MAIN consumer of a tick (the first is `resolveBaseCosts`, in world/phaseFinance.ts).
// Its position – after her competition, before the canonical AI brackets – is unchanged, and it is
// the only line in this phase that touches MAIN at all: `growWeek` reads `seed:growth:<week>`,
// `rollKnock` reads `seed:knock:<week>`, the championship reads `seed:collegeleague:<week>` plus
// one `seed:collegematch:<week>:<r>` a round, the call-up reads `seed:callup:<week>`, and the three
// dates draw nothing at all. That is why the phase's signature takes `rng` and hands it to one
// line: the frozen capture (41550 / e6b0c709) sees `driftCohort` and nothing else in here.
import type { Rng } from '../rng'
import type { WorldState } from './state'
import { driftCohort } from '../season/cohort'
import {
  ageCurveOf,
  coolheadCrossedAPoint,
  coolheadGain,
  composureBonusAfterWeek,
  motherhoodPoiseOf,
  composureCeilingOf,
  composureEaseThisWeek,
  growWeek,
  physicalMean,
  COOLHEAD_RECEIPT,
  SKILL_KEYS,
  type DeclineCare,
  type KidSkills,
} from '../development'
import { COACH_PEDIGREE, coachPedigree } from '../coachPedigree'
import { addEvent } from './ledger'
// ⭐⭐ v76 T5 – THE SEAT, ASKED DIRECTLY, WHICH IS THE HALF OF RULING J THAT APPLIES HERE. The
// architect's ruling J as corrected by T4b: a focus pass sitting UNDER `world/college.ts` in the
// value-import graph must be HANDED the fact (that is `spirit.ts`, and it is why `accrueSpirit` takes
// a boolean); one that does not may import the predicate, the masseur's own way. Measured here before
// it was relied on, over the tree's own value-import graph with `import type` excluded and re-run with
// `export … from` counted as edges – same answer both ways:
//   · `world/psychologist.ts` reaches THIS file by **ZERO** paths, so the import below closes nothing;
//   · it reaches `engine/development.ts` by SEVEN, the shortest `psychologist → college →
//     development`, closing on a VALUE (`world/college.ts` importing `SKILL_KEYS`) – which is why the
//     rung travels the last step as a `growWeek` ARGUMENT and not as an import over there.
// So the fact is computed at the caller that already holds every piece, and `growWeek` gains one
// optional field: no arity change, no pin re-aim, no new arrow into a module that cannot take one.
import { psychologistWorkingRung } from './psychologist'
// ⭐⭐⭐ ROUND 44 – THE TWO SEATS THE DECLINE READS (the spec's §4). The SAME half of ruling J the
// psychologist's import above runs under, and MEASURED the same way rather than asserted – over the
// tree's own value-import graph with `import type` excluded and `export … from` counted as an edge:
//   · `world/masseur.ts` reaches THIS file by **ZERO** paths;
//   · `world/sparring.ts` reaches THIS file by **ZERO** paths.
// So both arrows below close nothing. Both seats are leaves over `economy`, `condition`, `ledger`,
// `constants`, `ladder`, `college` and `bookings`, and this file already imports `./college` itself.
// They are asked here for the same reason the psychologist's rung is: the fact travels the last step
// into `engine/development.ts` as a `growWeek` ARGUMENT, because that module cannot import a seat.
import { masseurRungOf, masseurWorksThisWeek } from './masseur'
import { sparringRungOf, sparringWorksThisWeek } from './sparring'
// ⚠ THE ONE ANSWER TO "HOW MANY WEEKS HAS THIS BODY LOST", and not a second one taken off
// `careerTotals` directly: `weeksLostSoFar` is the max of the monotone v40 total and what the pruned
// `injuryHistory` still holds, which is the reading the career-ending injury already judges her by.
import { weeksLostSoFar } from '../ending'
import { coachById, type Coach } from '../coach'
// ⭐⭐ THE CHEMISTRY WAVE C1. `engine/chemistry.ts` is a LEAF – `ECONOMY`, two rng helpers and two
// types – so both arrows below close nothing, and `spiritBandOf` is the world's ONE reading of her
// spirit number, asked here rather than re-spelled (its own docblock refuses a second reader).
import { workedWithHer } from './workedWithHer'
import { accrueChemistry, accrueWarmChemistry, freshCoachPair, type ChemistryWeek } from '../chemistry'
// ⭐ ROUND 52 F1: the affinity's four arguments are spelled ONCE, in the leaf her feel for the coach also reads (`world/coachFeel.ts`)
import { coachPairAffinity } from './coachFeel'
import { spiritBandOf } from '../spirit'
import { KID_ID } from './constants'
import { KNOCK_REST_GROWTH, knockRestWeek } from '../knock'
import { coachWorksThisWeek } from './phaseFinance'
import { ageAtWeek, kidAgeExact, markBirthday } from './age'
import { markCoachTravelOpen, markSchoolEnd } from './milestones'
import {
  collegeCoachFactor,
  collegeMatchesThisWeek,
  inCollege,
  resolveCallUp,
  resolveCollegeLeague,
  settleCallUpLetter,
} from './college'
import { rollKnock } from './knock'
// ⚠ C-06 (26.09) – the ONE predicate for «the departure resolves at this week's close», read here and
// by `resolveCollegeDeparture` itself. A VALUE import, and it closes no cycle: nothing under
// `src/engine/world/` imports this module (`world.ts` alone does, and `endings.ts` reaches `world.ts`
// type-only). `tests/import-cycles.test.ts` is the guard that keeps that true.
import { collegeDepartsThisWeek } from './endings'
import { summerLoadFactor } from './summer'

/** ⭐ PHASE 4 OF THE WEEKLY TICK – the ladder moves, she develops, and her life happens.
 *
 *  Called from `tickWeek` after her competition has resolved and before the canonical AI brackets
 *  run. `rng` is the MAIN stream and reaches exactly one line, `driftCohort`; see the header.
 *
 *  ⭐⭐⭐ `away` IS ROUND 44'S ONE NEW ARGUMENT and it is `playHerWeek`'s own shape, threaded rather
 *  than re-asked. It is phase 3a's `playedThisWeek` – «is she at an event this week» – which is the
 *  single fact a not-travelling hitting partner stands down on (`sparringWorksThisWeek`), and it is
 *  the identical local the BILL was taken against at step 5. A second `isCompetitionWeek` here would
 *  answer differently on exactly the weeks it matters: the medical arm of phase 3a removes her entry,
 *  which is the reason `tickWeek` threads this value in the first place (see its step 3 comment).
 *
 *  ⚠ IT DEFAULTS TO `false` – SHE IS AT HOME – WHICH IS WHAT A PHASE-4-ONLY WALK MEANS. Eight test
 *  files and no production code call this function outside `tickWeek`, every one of them stepping the
 *  growth phase over a world with no tournament in it, so the default is those callers' own answer
 *  rather than a convenience. ZERO DRAW IMPLICATIONS: a boolean, read twice. */
export function growAndLive(world: WorldState, rng: Rng, away = false): void {
  // 3. cohort drift (main stream, fixed 4-draws-per-player)
  //
  // ⚠ THE SEED JOINED THE SIGNATURE IN ROUND 31 #13 AND IT SPENDS NOTHING ON THIS STREAM. The cohort
  // gets the same per-player decline spread the kid gets («полностью согласен, если это реализуемо»),
  // and a spread stored on the row would be persisted state on 199 players; derived per read off
  // `seed:decline:<id>` it costs one sub-stream and moves no draw here. Still exactly four.
  driftCohort(world.cohort, rng, world.seed)

  // 3b. SHE DEVELOPS (Phase 4). Deliberately here, beside the cohort's own drift: the whole point
  //     is that both sides of the ladder move, and putting them on adjacent lines is the cheapest
  //     way to keep it that way. ZERO main-stream draws – `growWeek` reads `seed:growth:<week>`,
  //     its own stream – so the frozen capture cannot move.
  //
  //     The matches that feed it are the ones she has actually played, so a tournament week teaches
  //     her and a training week does not pretend to.
  //
  // ⚠ LAST WEEK'S, NOT THIS WEEK'S, AND THE OFF-BY-ONE WAS A BUG THAT MADE THIS TERM DEAD CODE.
  //   This line used to read `e.week === world.week`, described as "counted off the ledger she just
  //   wrote". She had not written it. `tickWeek` increments `world.week` at its first statement and
  //   reaches here at step 3b; the draw for this week is only COMPUTED here (step 2 sets
  //   `pendingTournament`) and its match rows are written later, by `revealNextRound` /
  //   `skipTournament`, which are COMMANDS the caller issues after the tick returns. So the filter
  //   asked for rows that could not exist yet, and `matchesThisWeek` was 0 on every week of every
  //   career: `matchBonus` (up to +54% on a week's rate, `1 + min(m, 3) x 0.18`) had never once
  //   fired. Measured before the fix, tools/skill-ceiling.ts: 0 firing weeks over 31,000 weeks of
  //   career against 20,659 matches actually played.
  //
  //   `world.week - 1` is the honest read and needs no new state: `advanceWeeks` refuses to move
  //   while a reveal is open, so by the time the next tick runs, the previous week's rows are
  //   complete and final. The sentence the model tells is now "the competition she played last week
  //   is in her legs this week", which is also the truer one - a girl does not learn from a match
  //   on the morning she plays it.
  //
  //   ZERO RNG IMPLICATIONS: `growWeek` spends exactly one draw off `seed:growth:<week>` whatever
  //   this number is, and this file's own MAIN budget (base costs + 4 x cohort) is untouched, so the
  //   frozen capture (41550 / e6b0c709) cannot move. What DOES move is her skills, and through them
  //   the results she goes on to produce - see docs/specs/skill-model-audit-2026-08.md for the
  //   measured size (peak skill +0.3 on a managed career, +1.0 on a grinder).
  const matchesThisWeek = world.events.filter(
    (e) => e.week === world.week - 1 && e.type === 'match' && !e.friendly,
  ).length
  // ⭐⭐⭐ v76 T5 – AND IS THIS THE PSYCHOLOGIST'S YEAR FOR HER HEAD, AT WHICH RUNG. `undefined` on
  //     every week the seat is empty, hired for another focus, or stood down – see
  //     `psychologistWorkingRung`, which asks the predicate the BILL asks.
  //     ⚠ THE TWO LOCALS BELOW ARE THE RECEIPT'S WHOLE APPARATUS and they store nothing: the term is
  //     a pure function of her composure at the head of the week, her ceiling and the rung, so the
  //     caller can compute exactly what `growWeek` will add and compare the two deltas afterwards
  //     (`coolheadCrossedAPoint`, at 3b-ter). ⚠ ONE HOME FOR THE ARITHMETIC: this is the SAME
  //     `coolheadGain` the loop inside `growWeek` spends, called with the same three numbers, never a
  //     re-spelling of it. ⚠ ZERO DRAWS – three reads and a multiply.
  const coolheadRung = psychologistWorkingRung(world, 'coolhead')
  const composureBefore = world.skills.composure
  // ⭐⭐⭐ v78 T35 – AND THE BONUS MOVES BEFORE THE WEEK IS GROWN. Up by 1/52 of a point of HEADROOM
  //     while the seat works this focus, down by 0.2/52 while it does not, bounded at 0 and at +5:
  //     `composureBonusAfterWeek` holds the whole rule and `ECONOMY.psychologist` holds the owner's
  //     three numbers. See engine/development.ts's «PAST THE CEILING» block for the mechanism.
  //
  // ⚠⚠ BEFORE, NOT AFTER, AND THE ORDER IS A DECISION. The ceiling this week is the ceiling the
  //     bonus SAYS this week – so the point a season of work buys is available to be climbed into on
  //     the week it is bought, rather than a week late for ever. The alternative reads one week
  //     stale at every step and compounds the lag over five seasons.
  //
  // ⚠⚠ THIS IS THE ONE WRITE OUTSIDE `growWeek`, AND IT IS NOT A WRITE TO `world.skills`. §3b-bis
  //     below depends by name on `growWeek` being the only thing in the engine that moves her build,
  //     and that stays literally true: the bonus is HEADROOM and lives on its own key, and the one
  //     term that can lower composure (`composureEase`) is handed to `growWeek` to spend.
  //
  // ⚠ ZERO DRAWS ON ANY STREAM – a constant, a clamp, a compare. A career that never hires the seat
  //     reaches `max(0, 0 - step)` = 0 every week for ever, so `composureBonus` stays 0, the
  //     effective ceiling stays `potential.composure`, the ease stays 0, and the growth below is
  //     byte-identical to every week this engine has grown since v25. The frozen capture
  //     (41550 / e6b0c709) cannot see any of it.
  const bonusBefore = world.composureBonus
  world.composureBonus = composureBonusAfterWeek(bonusBefore, coolheadRung !== undefined)
  // ⭐ W5/T5 – AND WHAT MOTHERHOOD ADDED TO THE ROOM, composed with the seat's bonus rather than
  //     beside it: one ceiling, one number, and the ease below still reads only the seat's own
  //     movement (`bonusBefore - world.composureBonus`), so her room cannot decay.
  const composureCeiling = composureCeilingOf(
    world.potential.composure,
    world.composureBonus + motherhoodPoiseOf(world.children.length),
  )
  const composureEase = composureEaseThisWeek(
    composureBefore,
    composureCeiling,
    Math.max(0, bonusBefore - world.composureBonus),
  )
  // ⚠ v78 RE-AIMED THE RECEIPT'S OWN CLAMP TOO, and it had to: this local is the counterfactual the
  //     feed line is decided against (3b-ter), so a ceiling here that differed from the one the loop
  //     inside `growWeek` uses would make the receipt claim a point his term did not carry. One home,
  //     one number, both calls.
  const coolhead = coolheadGain(composureBefore, composureCeiling, coolheadRung)
  // ⭐⭐⭐ v79, THE CHEMISTRY WAVE C1 – THE RELATIONSHIP HAS A WEEK TOO
  //     (`docs/specs/the-chemistry-2026-09.md` §3). The owner, 16.09: «эта самая химия может как-то
  //     нарабатываться с разной динамикой – это может стать показателем, насколько ей комфортно с
  //     тренером».
  //
  // ⚠ THE COACH IS HOISTED RATHER THAN COMPUTED TWICE. `growWeek`'s `coach:` line below used to
  //     build him inline; the pair needs the same man, and two calls to `coachById` would be two
  //     agreeing derivations rather than one – the argument `deriveWeekField` makes about the week.
  //     The predicate is unchanged: he only coaches the weeks he is PAID for.
  const coach = coachWorksThisWeek(world) ? coachById(world.seed, ageAtWeek(world.week), world.coachId) : null
  const chemistry = coach ? accrueCoachPair(world, coach) : 0
  // ⭐⭐⭐ ROUND 44 – WHO IS ON THE PAYROLL, AS THE DECLINE READS THEM
  //     (`docs/specs/the-decline-and-the-seats-2026-09.md` §4). Null for a seat that is not WORKING
  //     this week, which is the predicate the BILL reads and never the bare hire – so a college
  //     freeze, a booked family week, and an away week for a partner without a fare all absorb
  //     exactly nothing, because exactly nothing was charged for them.
  //
  // ⚠ `coachRate` IS A PLACEHOLDER HERE AND `growWeek` OVERWRITES IT with the term its own rate
  //     spends. It is in the type rather than optional so the decline can never be handed a coach
  //     the growth did not have; see the field's note in engine/development.ts.
  //
  // ⚠ ZERO DRAWS ON ANY STREAM – four predicates and two lookups, and every one of them is pure
  //     state. The frozen MAIN capture (41550 / e6b0c709) cannot see this block, and a frozen
  //     career never reaches the decline branch at all: 156 weeks from fourteen is age seventeen.
  const care: DeclineCare = {
    masseurConditionBonus: masseurWorksThisWeek(world) ? masseurRungOf(world).conditionBonusPerWeek : null,
    sparringDriftCut: sparringWorksThisWeek(world, away) ? sparringRungOf(world).driftCut : null,
    coachRate: 1,
  }
  world.skills = growWeek({
    skills: world.skills,
    // ⭐ ROUND 53 №2 (spec §3.4) – THE CEILING TRADE: while a famous name with it is in the chair her ceiling reads
    // `ceilingPoints` higher here (the potential `growWeek` clamps against, read live every week). `world.potential`
    // itself is untouched, so a release hands the old ceiling back the same week. Zero draws.
    potential: coach && coachPedigree(world.seed, coach.id, coach.tier)?.trade === 'ceiling' ? raisedCeiling(world.potential) : world.potential,
    // ⚠ HER REAL AGE, not the band's - and this REPLACED a hybrid that said the same thing worse. It used
    // to be `ageAtWeek(week) + relativeAgeYears(birthMonth)`: the band's age plus an offset standing in
    // for a birthday. `kidAgeExact` is the birthday itself, off the game's own calendar, so the number is
    // now a fact rather than a correction - and a December girl develops at 13 because she IS 13, which is
    // the owner's point. Same magnitude, one concept instead of two. No new draw: `growWeek` keeps
    // `seed:growth:<week>`.
    ageYears: kidAgeExact(world.week, world.profile.birthMonth, world.profile.birthDay, world.startYear),
    plan: world.plan,
    // ⚠ HE ONLY COACHES THE WEEKS HE IS PAID FOR, and since 08.08 that is every week except college
    //     and a booked family holiday. The pairing is the invariant, not the list: a week the family
    //     is billed for is a week he is there, and a week it is not billed for develops at the
    //     self-coached rate. Same predicate the bill used at step 1, so the two can never disagree
    //     about whether he came - which is what made the R4 reversal a one-line change here.
    coach,
    playStyle: world.profile.playStyle,
    // ⭐⭐ AND AT COLLEGE THE MATCHES ARE THE SQUAD'S (17.08, docs/specs/the-college-choice-2026-08.md).
    //
    // `world.events` has no match rows inside the freeze – she enters nothing – so this term was 0 for
    // 208 weeks and a college programme was, developmentally, a girl practising alone. It is the one
    // thing a dearer place buys her tennis: a stronger squad plays a longer, harder dual-match season.
    //
    // ⚠ THE ADDITION IS SAFE BECAUSE EXACTLY ONE OF THE TWO IS EVER NON-ZERO. `collegeMatchesThisWeek`
    // returns 0 outside the freeze, and inside it the filter above finds nothing. ⚠ AND IT SPENDS THE
    // ENGINE'S OWN TUNED TERM RATHER THAN A NEW ONE – `matchBonus` / `matchBonusCap` are unchanged, so
    // this phase cannot inflate its own dimension by raising the ceiling on what a match is worth.
    // ⚠ ZERO DRAWS: a count, not a roll.
    matchesThisWeek: matchesThisWeek + collegeMatchesThisWeek(world),
    // ⭐⭐⭐ AND AT COLLEGE THE PROGRAMME COACHES HER (round 21, the owner's ruling of 17.08:
    // «она училась и работала»). `undefined` on every other week of every career, so this line is
    // provably inert outside the freeze – see `collegeCoachFactor`, which returns undefined the
    // moment `inCollege` is false or the career was never quoted a place.
    //
    // ⚠ THE `coach:` LINE ABOVE STAYS AS IT IS AND IS STILL `null` HERE, because `coachWorksThisWeek`
    // is what the BILL reads: the family is not paying for the programme's coaching and must not be.
    // The override replaces the rate; it does not hire anybody.
    coachFactorOverride: collegeCoachFactor(world),
    // ⭐⭐⭐ HER OWN CURVE (round 31 #10/#13). `ageCurveOf` answers the shipped 23/29 pair until the
    // fork at nineteen is answered and for every career the v68 pin covers, so this line is inert on
    // the whole junior era and on every save that already existed. See `WorldState.ageCurve`.
    bounds: ageCurveOf(world.ageCurve, weeksLostSoFar(world)),
    seed: world.seed,
    week: world.week,
    // ⚠ W4 – THE PRICE OF RESTING A KNOCK, and the whole reason `growWeek` gained this knob. She is
    // doing rehab and light hitting, not training, so the week earns KNOCK_REST_GROWTH of what it
    // would have. Expressed HERE as a multiplier on the week rather than as a lower `plan.train`
    // because `trainFactor` clamps below 60 – a career already on Light would otherwise have rested
    // for free, which is the farming hole this shape closes (knock.ts, note (a)).
    //
    // ⚠ W3-SUMMER – AND THE OTHER DIRECTION, ON THE SAME KNOB. The holidays have no school in them, so
    // she is on court twice a day, and the owner's ruling is that this is VOLUME rather than a better
    // multiplier: «если мы летом сделаем реальную нагрузку с 2 тренировками в день... это как раз
    // частично компенсирует недостаток тренерских недель в другие периоды». `loadFactor` is exactly
    // the right channel - its own note calls it "HOW MUCH OF THE WEEK SHE ACTUALLY TRAINED" - and the
    // coach, the plan slider and the luck draw are all untouched, which is what keeps summer from
    // being a second, hidden coach.
    //
    // The two never multiply into nonsense: `summerBlockWeek` refuses on a rested knock (she is off
    // the training court, so she cannot also be on it twice a day), so exactly one of these is ever
    // different from 1. ZERO draw implications - `growWeek` keeps `seed:growth:<week>`, one pull.
    loadFactor: (knockRestWeek(world.knock, world.week) ? KNOCK_REST_GROWTH : 1) * summerLoadFactor(world),
    // ⭐⭐⭐ v76 T5 – «COOL HEAD». The one field the psychologist's year hands this pass, and it is
    // `undefined` on every week of every career that is not paying for exactly this work this week,
    // so growth is byte-identical to what it has always been. See `coolheadGain` in
    // engine/development.ts for the arithmetic, the own-ceiling clamp and the zero at the ceiling.
    // ⚠ ZERO DRAW IMPLICATIONS – `growWeek` keeps `seed:growth:<week>`, one pull, in its own position
    // before the per-skill loop; the term is a summand written after it.
    coolheadRung,
    // ⭐⭐⭐ v78 T35 – THE TWO FIELDS ROUND 42 #35 HANDS THIS PASS, and both are computed above rather
    // than here so the RECEIPT at 3b-ter can be decided against exactly the numbers the loop spends.
    // On every career with `composureBonus === 0` the ceiling IS `potential.composure` and the ease
    // is 0, which is every career written before v78 and every career that never hires the seat.
    composureCeiling,
    composureEase,
    // ⭐⭐⭐ v79, THE CHEMISTRY WAVE C1 – HOW THESE TWO GET ON, this week, `-100 .. +100`. Computed
    // above by `accrueCoachPair`, which is the ONE writer of `world.coachPairs`. ZERO on every week
    // she has no coach, and 0 is `coachFactor`'s identity to the bit – so a self-coached career, a
    // college freeze and a booked family week grow exactly as they always have.
    chemistry,
    // ⭐⭐⭐ ROUND 44 – AND THE PAYROLL'S SHARE OF THE DECLINE, built above. Inert on every week
    // before `declineStart` (the whole loss term is zero there, so the shield multiplies nothing)
    // and on every career with no seat working and no coach above the parent's own rate.
    care,
  })

  // 3b-bis. ⭐⭐⭐ ...AND THE BEST HER BODY HAS EVER BEEN IS REMEMBERED (v62, the long goodbye step 1 –
  //     docs/specs/the-long-goodbye-2026-08.md §3b). Nothing reads it yet; step 2 is what puts the
  //     last retirement offer on a share of THIS number instead of on her 38th birthday.
  //
  // ⚠ IMMEDIATELY AFTER `growWeek` AND FOR A MECHANICAL REASON, not for tidiness: `growWeek` is the
  //   ONLY thing in the engine that moves `world.skills` (world/knock.ts says so at `radarViewOf`,
  //   and `git grep 'world.skills ='` finds this one assignment). So a maximum taken on the line
  //   after it has seen every value her build has ever held – no other phase, command or migration
  //   can slip a build past it, which is what makes a running maximum honest rather than a sample.
  //
  // ⚠ A MAXIMUM, SO THE INTERRUPTIONS COST HER PROPERLY. A knock rest week develops at
  //   `KNOCK_REST_GROWTH` of the rate and a layoff at the college freeze's, so a career full of them
  //   arrives at 29 with a LOWER peak and therefore starts its last chapter from a lower number –
  //   which is §3's whole point, that the ending reads her body rather than her birthday. What it
  //   cannot do is fall: a bad week lowers `skills`, and `Math.max` simply keeps the number the good
  //   week already earned.
  //
  // ⚠ ZERO DRAWS ON ANY STREAM – a comparison over state `growWeek` has already computed. The frozen
  //   MAIN capture (41550 / e6b0c709) cannot see this line.
  world.peakPhysical = Math.max(world.peakPhysical, physicalMean(world.skills))

  // 3b-ter. ⭐⭐⭐ ...AND THE ONE WEEK IN A SEASON OR THREE WHEN THE YEAR ON HER HEAD SHOWS (v76 T5).
  //     The travelling-team §4 legibility law: «you paid, and you cannot tell» is the failure, and
  //     this focus is the one with NO other channel – the radar carries a fogged estimate into a
  //     polygon and never a number, so a composure point that arrives silently arrives invisibly.
  //
  // ⚠⚠ IT FIRES ONLY WHEN **HIS** TERM CARRIED HER OVER A WHOLE POINT – training raises composure
  //   too, and a line that fired on training's work would be claiming his credit. The test is the
  //   counterfactual, not the total: `floor(before + training) < floor(before + training + his)`, one
  //   expression in `coolheadCrossedAPoint`. At 1.5–3.5 points a season it lands one to three times a
  //   year, which is a sign rather than a subscription.
  //
  // ⚠ NO STORED STATE AT ALL, deliberately – T4's receipt needed a counter on the shock (ruling C);
  //   this one asks a question about a single week's arithmetic inside that week and remembers
  //   nothing. No schema field, no migration, no fixture.
  //
  // ⚠ AFTER 3b-bis AND NOT BETWEEN IT AND `growWeek`: that line's own ⚠ says why it must sit
  //   IMMEDIATELY after the assignment. Nothing here touches `skills`, so the order is free either
  //   way and the peak's note stays literally true.
  //
  // ⚠ A LIFE LINE IS NEVER A PURCHASE (the wave-3 brief §0.5): `addEvent` with NO `amountCents`, no
  //   category, no figure in the string – so it writes no money row and folds into no ledger.
  //   ZERO DRAWS: a floor comparison over numbers this phase already holds.
  if (coolheadCrossedAPoint(world.skills.composure, coolhead)) {
    addEvent(world, { week: world.week, type: 'info', text: COOLHEAD_RECEIPT, c: { k: COOLHEAD_RECEIPT } })
  }

  // 3c. W4 – AND SHE CAME OFF COURT SORE. Deliberately LAST of the things that happen to her body,
  //     and after `growWeek`: the week's work is done and banked, and the knock is what she is left
  //     with on the Friday. Anything earlier would read as a knock she then trained through anyway.
  //
  //     ZERO main-stream draws – `drawKnock` reads `seed:knock:<week>`, its own per-week sub-stream,
  //     exactly as `rollInjury` reads `seed:injury:<week>` – so the frozen capture (41550 /
  //     e6b0c709) cannot move. `ordinaryTrainingWeek` also rules out every week with a pending
  //     tournament, so a knock can never arrive on a week the reveal flow still owns.
  // ⚠ AND NOT AT COLLEGE, for a mechanical reason as well as a fictional one: a knock BLOCKS the
  //   advance until the parent answers it, and there is no parent in the loop for those four years -
  //   an unanswered knock raised inside the freeze would strand the jump. `seed:knock:<week>` is a
  //   sub-stream, so the skipped draw is invisible to the MAIN capture.
  // ⭐ P5 – AND AT COLLEGE THE THING THAT HAPPENS TO HER IS A LETTER INSTEAD. Deliberately the same
  //   slot as the knock, because it is the same KIND of step: something arriving from outside that
  //   she did not ask for and cannot refuse. `resolveCallUp` fires at most once a year, only inside
  //   the freeze, and draws on `seed:callup:<week>` – its own sub-stream, exactly as `rollKnock`
  //   reads `seed:knock:<week>` – so the frozen MAIN capture cannot see it either.
  //   It pays NO money and NO ranking points, because the sport awards neither: it never touches
  //   `world.results` and no rank is recomputed for it. See engine/nationalTeam.ts for the sources.
  // ⭐⭐⭐ ROUND 24 – AND ONE WEEK OF THE YEAR IS HERS: THE STUDENT CHAMPIONSHIP. The owner, 21.08:
  //   «как минимум 1 турнир в год колледжа… тогда вызов в сборную можно будет опереть на результаты
  //   студенческого». Measured before it: 48 college years held 0.71 watchable matches between them,
  //   because the two squad trips write no rows and the letter was a 40% roll.
  //   ⚠ THE LEAGUE IS RESOLVED FIRST AND THAT IS CAUSAL ORDER RATHER THAN NEED. The two fire on
  //   different weeks (season 12 and 14), so neither can see the other's tick; the order here says
  //   which one the reader should understand first, and `resolveCallUp` reads the championship
  //   through `lastLeagueRun` rather than through anything this line arranges.
  //   ⚠ ITS OWN SUB-STREAM, `seed:collegeleague:<week>`, plus one `seed:collegematch:<week>:<r>` per
  //   round – so `seed:callup:<week>` is byte-identical to what it was and the frozen MAIN capture
  //   (41550 / e6b0c709) cannot see either of them.
  // ⭐⭐⭐ ROUND 27 #6 – AND THE LETTER GOES OUT ON THE CHAMPIONSHIP WEEK, TWO AHEAD OF THE TIE. The
  //   owner: «мы знаем будет это происходить или нет, можно письмо об этом пользователю нормальное
  //   присылать с приглашением на турнир». It is called immediately AFTER `resolveCollegeLeague`
  //   because that is the causality as well as the calendar: the selectors read the championship this
  //   very line has just played, and `lastLeagueRun` is what they read. ⚠ AND THE ORDER IS
  //   LOAD-BEARING – called before it, the paper would quote LAST year's form.
  //   ⚠ IT WRITES TO `world.offers` AND NOTHING ELSE, and it re-derives `seed:callup:<tieWeek>` – the
  //   SAME sub-stream `resolveCallUp` will derive two weeks later, never a new one – so the frozen
  //   MAIN capture (41550 / e6b0c709) still cannot see any of this block.
  // ⚠⚠ AND NOT ON THE WEEK SHE LEAVES – C-06 (the 26.09 principles review, P0), the owner's ruling
  //   1(a). `resolveCollegeDeparture` latches the college ending at THIS week's close, in step 7c′,
  //   and `inCollege` is still false up here, so a knock raised now was latched over: `decideKnock`
  //   throws COLLEGE_FREEZE_REFUSAL behind that ending and `KnockDialog` has no exit that is not an
  //   answer, so the dialog came up at the first freeze pause and the year could not be pressed
  //   again. Measured on 3 of 60 fixture careers and 2 of 30 that chose college at the real fork.
  //   ⚠ THE RULING IS PREVENTION AND NOTHING IS RETIRED SILENTLY: the roll does not happen on that
  //   one week. Retiring an arriving knock at the departure would have been the other candidate fix
  //   and it is the one the owner refused – her last week at home does not end with a question the
  //   game then eats on her behalf.
  //   ⚠ ONE SPELLING, ASKED OF THE DEPARTURE ITSELF. `collegeDepartsThisWeek` is the very predicate
  //   `resolveCollegeDeparture` guards on (world/endings.ts), so the roll and the latch cannot drift
  //   apart the next time the departure clock moves – it has moved twice already.
  //   ⚠ RNG: this skips ONE `seed:knock:<week>` sub-stream derivation, on one week of a career that
  //   chose college, and no MAIN draw at all (`rollKnock`: «ZERO main-stream draws»), so the frozen
  //   MAIN capture (41550 / e6b0c709) cannot see this either.
  //   ⚠ THE `else` IS UNCHANGED AND THE NESTING IS WHY. Widening the `if` would have sent the
  //   departure week into the college branch, whose three calls read `world.college!` – and on that
  //   week `world.college` is still null up here.
  if (!inCollege(world)) {
    if (!collegeDepartsThisWeek(world)) rollKnock(world)
  } else {
    resolveCollegeLeague(world)
    settleCallUpLetter(world)
    resolveCallUp(world)
  }

  // 3d. AND SHE HAS A BIRTHDAY. The owner, 30.07: the birth month should show up in the notes.
  //
  //     ONE WEEK A YEAR, and it is the first thing in the game that says her birth month out loud. The
  //     player picks it in onboarding and until now it fed one cosmetic line on screen C - so the number
  //     deciding her whole relative-age story was invisible. Now the week it names stops and says so.
  //     ZERO DRAWS: a calendar comparison. Placed after `rollKnock` so a birthday week that also carries
  //     a knock reads in the order it happened - she came off court sore, and it was her birthday.
  //     ⭐⭐⭐ ROUND 24: ...AND THE COLLEGE YEARS GET THE DIALOG NOW, SO THE SPECIAL LINE IS GONE
  //     (owner, 22.08: «да, день рождения делай», superseding 19.08's feed-line substitute). The
  //     prompt is raised inside the freeze too - `resumeFromCollege` pauses the year on this very
  //     week - so the line is one sentence for every birthday of her life; see `markBirthday`.
  markBirthday(world)

  // 3e. ...AND ONE SEPTEMBER SHE DOES NOT GO BACK (W4-SCHOOL). The owner: «Школа должна когда-то
  //     закончиться, ей уже 21» and «Конец школы – в конце учебного года». Beside the birthday for
  //     the same reason the birthday is here: it is a date on the family's calendar rather than a
  //     result, it fires at most once, and it costs one integer comparison and no draws. AFTER the
  //     birthday, because the year she leaves she is already eighteen and the two lines read in that
  //     order.
  markSchoolEnd(world)

  // 3f. ⭐ ROUND-21 #2 – ...AND THE ONE TIME THE GAME TELLS HER THE COACH CAN COME TOO. The owner
  //     asked for this notice on 08.08 and `docs/decisions.md` recorded that it could not be built
  //     while travel could never happen. It can now. Beside the two dates above for the same reasons
  //     they are beside each other: at most once per career, a comparison and a scan, zero draws.
  markCoachTravelOpen(world)
}

/** ⭐⭐⭐ v79, THE CHEMISTRY WAVE C1 – ONE WEEK OF THE RELATIONSHIP, and the ONE writer of
 *  `world.coachPairs` (`docs/specs/the-chemistry-2026-09.md` §3). Returns the level this week's
 *  development should be grown at.
 *
 *  ⚠ ONE WRITER, HERE, AND IT IS A PROPERTY THE NEXT WAVE DEPENDS ON. A search for `coachPairs[`
 *  finds this function and nothing else, which is what lets wave C2 add `standing` to the same row
 *  without two passes having to agree about who exists – the spec's §10 warning about three parallel
 *  maps, applied to the code rather than to the schema.
 *
 *  ⚠ THE ROW IS WRITTEN ON THE FIRST WEEK SHE TRAINS WITH HIM AND NEVER BEFORE. Shopping the market
 *  writes nothing and `coachById` resolving him writes nothing; only a week he is actually PAID for
 *  does, because `coachWorksThisWeek` is what gated the call. So the map's size is the number of
 *  coaches she has really worked with, and «she has worked with nobody» stays exactly `{}`.
 *
 *  ⚠ AND LEAVING PAUSES RATHER THAN RESETS (spec §7, his own «"вернуться к её первому тренеру"»): a
 *  fired coach's row is simply not visited, so it is still there, at the number it stopped at, when
 *  she comes back. That is a consequence of the shape and needs no rule of its own.
 *
 *  ⚠ HER BIRTH TEMPERAMENT AND NEVER THE EXPRESSED ONE. `expressedTemperamentOf` moves with v76's
 *  walls, and the affinity must be a pure function of `(seed, coachId)` or §10's «every variation
 *  reproducible» stops being true – a disposition that drifted with her walls could not be re-derived
 *  at a call site. `world.temperament` is BIRTH, FOREVER, which is that field's own ⚠⚠ note.
 *
 *  ⚠ ZERO MAIN DRAWS. `affinityFor` and `nextChemistryPhase` each build their own `rngFromSeed`
 *  generator from a string and throw it away; neither can reach the weekly stream, so the frozen
 *  capture (41550 / e6b0c709) cannot see this pass. */
function accrueCoachPair(world: WorldState, coach: Coach): number {
  // ⭐ ROUND 53 №2 (spec §3.4) – A FAMOUS NAME WITH THE CHEMISTRY TRADE (`accrueWarmChemistry`: a warmer start and the
  // gaining weeks at 1.25×). `coach` is the man who works this week, so the trade is his while he is in the chair and a
  // release ends it; nothing persisted.
  const affinity = coachPairAffinity(world, coach)
  const events = herWeekForChemistry(world)
  const known = world.coachPairs[coach.id]
  // ⭐ r54 STEP 5 – A COACH WHO WORKED WITH HER MOTHER starts a pair with no row one band warmer, by the SAME constant and
  // WITHOUT the gain factor; with the chemistry trade as well, the pedigree branch already starts at that one band, so the
  // two never stack.
  const fresh = workedWithHer(world, coach.id) ? { ...freshCoachPair(), phase: COACH_PEDIGREE.chemistryStartPhase } : freshCoachPair()
  const after =
    coachPedigree(world.seed, coach.id, coach.tier)?.trade === 'chemistry'
      ? accrueWarmChemistry(known, affinity, world.seed, coach.id, world.week, events)
      : accrueChemistry(known ?? fresh, affinity, world.seed, coach.id, world.week, events)
  world.coachPairs[coach.id] = after
  return after.chem
}

/** WHAT THE WEEK DID TO THEM, as the three channels of spec §3.4 read off the world.
 *
 *  ⚠ `world.week - 1`, WHICH IS `matchesThisWeek`'s OWN READ in the phase above and not a second
 *  convention: `advanceWeeks` refuses to move while a reveal is open, so by the time this pass runs
 *  the previous week's rows are complete and final. The sentence it tells is the true one – the
 *  competition she played last week is what the two of them talked about this week.
 *
 *  ⚠ RANKED MATCHES ONLY. A practice friendly awards no points and is not a week the two of them went
 *  through together; `friendly` is the flag the rest of the engine already reads for exactly that.
 *
 *  ⚠ THE TITLE IS COUNTED ON TOP OF THE WINS THAT PRODUCED IT, not instead of them, which is why
 *  `phasePerTitle` is sized as a bonus rather than as a week's whole value. `finishIdx === 0` is the
 *  champion, which is that field's own doc line. ⚠ AND THERE IS NO FIRST-ROUND-EXIT TERM: the bench
 *  measured one as a flat tax on every career in the game, and `wins - losses` already encodes the
 *  depth of a run (`ECONOMY.chemistry.phasePerWin` carries the numbers). ZERO DRAWS: three filters
 *  and a band read. */
function herWeekForChemistry(world: WorldState): ChemistryWeek {
  const last = world.events.filter((e) => e.week === world.week - 1)
  const matches = last.filter((e) => e.type === 'match' && !e.friendly && e.match)
  return {
    wins: matches.filter((e) => e.match?.winnerId === KID_ID).length,
    losses: matches.filter((e) => e.match?.winnerId !== KID_ID).length,
    titles: last.filter((e) => e.type === 'tournament' && e.finishIdx === 0).length,
    band: spiritBandOf(world.spirit),
  }
}

/** ⭐ ROUND 53 №2 – HER CEILING WITH A FAMOUS NAME IN THE CHAIR: every attribute's potential `ceilingPoints` higher,
 *  capped at 100. A new object – `world.potential` is never written. Zero draws. */
export function raisedCeiling(potential: KidSkills): KidSkills {
  const out = { ...potential }
  for (const k of SKILL_KEYS) out[k] = Math.min(100, potential[k] + COACH_PEDIGREE.ceilingPoints)
  return out
}
