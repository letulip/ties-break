// THE RUNNING COMMENTARY (owner's ruling, docs/specs/ui-inventory.md §4 Q2: screen I is
// "our live match ... plus a canonical running text commentary of the key moments, which we do
// not have at all today"; §3 states the gap flatly - "the match engine produces the points;
// nothing turns them into readable beats").
//
// This module IS that missing piece, and nothing else: a pure function from an AnnotatedMatch to
// an ordered list of BEATS - the handful of moments a person would actually tell you about after
// the match. It decides nothing about the match and draws nothing from any RNG stream (see THE
// DETERMINISM RULE below). MatchViewer renders it; the engine never sees it.
//
// ---------------------------------------------------------------------------------------------
// WHAT COUNTS AS A KEY MOMENT - the whole design, and the reason it is SHORT
// ---------------------------------------------------------------------------------------------
// A three-set match is ~200 points. A line every third point is a wall of text nobody reads, so
// the question is not "what can we detect" but "what would someone SAY". Eight kinds, and every
// one of them is something a parent in the stands would repeat in the car:
//
//   open      one line, the anchor at the bottom of the log: who serves first.
//   break     A BREAK OF SERVE. The event of a tennis match - the only thing that moves a set.
//   hold      a hold that MEANT something: two or more break points saved, or serving to stay in
//             the set/match. One break point saved is a Tuesday; two is a story.
//   tiebreak  six games all. The set stops being a set and becomes a coin toss you can watch.
//   streak    six or more points in a row. The owner's own example, and it is the one beat that
//             is invisible in a scoreline - "she won six straight" never shows up as 6-4.
//   rally     one exchange so long it is its own memory. Twelve shots plus, ending in a winner.
//   deuce     A GAME THAT WOULD NOT END - four or more deuces (round 23 item 4). The score column
//             prints 4-3 whether that game took four points or twenty-four, and no other beat here
//             could say which: a hold says the break points were saved, a streak is points won in a
//             row, and a deuce war is by definition neither. Professional rungs only.
//   games     a run of GAMES, not points - four or more in a row. Round 16 item 11: the research
//             names it as the thing a 6-1 set is entirely made of and that nothing here ever said
//             (commentary-generation.md §5.2, "visible in 6-1 but never said"). A streak of points
//             lives inside one or two games; this is the set running away, and the two are
//             different facts. One per set, the longest, like the streak beat beside it.
//   set       a set decided (except the last - the match beat says it better).
//   match     the final point, with the scoreline and how it ended.
//
// AND WHAT IS DELIBERATELY NOT HERE. Aces, double faults, winners and errors are NOT beats. They
// are far too common to be moments (a match has 4-12 aces and dozens of misses) - so instead they
// arrive as the MANNER of a beat that already earned its row: "Bianca breaks. Dana sends it long."
// One row, two facts, and the ace only gets told when it decided something. That single decision
// is most of why this reads as commentary rather than as a stat feed.
//
// VOLUME CAPS, because "detectable" is not "worth telling":
//   * ONE beat per point (see PRIORITY): a set won on a break is ONE row that says both.
//   * at most ONE streak, ONE long game and ONE rally per set - the longest, so a set's best moment
//     is the one that gets told and the second-best stays quiet. ⚠ THE RALLY CAP LIFTS TO TWO AT A
//     MAJOR AND NOWHERE ELSE (round 23 item 4, see BARS): it is the one rung where the sport's own
//     coverage really does publish the second one, and it is a deliberate exception to this rule
//     rather than a softening of it.
//   * silence is allowed. A dull set with no break, no streak and no long rally says nothing but
//     its set beat, and that is correct: the quiet sets are what make the loud ones land.
// Measured over 200 real simulated matches this lands at ~4-6 beats per set on the junior rungs (see
// tests/viz/commentary.test.ts, which FAILS if the density drifts back toward a point log) and
// climbs to ~8 at a major, which is the round-23 ladder doing its job - `tests/commentary-tier-
// detail.test.ts` holds the top of that band down.
//
// ---------------------------------------------------------------------------------------------
// THE KEY CUT - what 'key' shows that 'full' does not (owner, 06.08)
// ---------------------------------------------------------------------------------------------
// «Сам матч идёт быстрее и показывает ключевые моменты, но в тексте трансляции вообще ничего не
// меняется, надо это синхронизировать ... может быть мы можем как-то всё-таки full/key моменты
// сделать больше отличий.»
//
// ⚠ THE SWITCH USED TO REACH THE TIMELINE AND NOTHING ELSE. `buildTimeline(match, mode)` drops the
// points 'key' does not show; the log was built once per MATCH and revealed off `displayedPointIndex`,
// so both modes always printed the same rows in the same order - the only difference being that 'key'
// revealed them in bursts, several points behind the ball. Every beat now decides for itself whether
// it is in the key cut, and the viewer picks a list. `full` is unchanged.
//
// WHAT DECIDES IT, and it is NOT a second opinion about tennis. Two tests, in this order:
//
//   1. STRUCTURE. `open`, `set`, `tiebreak` and `match` are always in. They are the anchor, the two
//      ways a set changes hands, and the ending - a highlights package without them is a list of
//      incidents with no shape. Four rows, at most, in a whole match.
//
//   2. THE MATCH MOVED. Everything else (break, hold, streak, rally) is in only when the ENGINE's
//      own live win probability - `AnnotatedPoint.winProbA`, from match/liveProb.ts, the same number
//      the momentum curve is drawn from - moved by at least KEY_SWING across the span the beat
//      describes: the whole GAME for a break or a hold, the whole RUN for a streak, the point itself
//      for a rally. That is the difference between "she broke at 2-0" and "she broke back serving to
//      stay in the set", and the probability model already knows which is which. Nothing here counts
//      games or reads the score to guess at drama.
//
// ⚠ THE SPAN IS THE POINT OF (2). A per-POINT swing would have thrown every streak away: six points
// in a row move the match a long way, and no single one of them moves it much. Measured on the corpus
// below, a per-point test kept 0 of 41 streak beats; the run's own span keeps the ones that turned a
// set and drops the ones that only tidied up a game already won.
//
// KEY_SWING IS MEASURED, NOT CHOSEN. See the constant.
//
// ---------------------------------------------------------------------------------------------
// ROUND 16 ITEM 11 - "full shows almost nothing" (owner, 11.08)
// ---------------------------------------------------------------------------------------------
// What he was actually looking at was not a row COUNT. `full` sits at ~15 beats a match by
// measurement, which is the density this design was written to. It was the SAMENESS: every repeated
// beat reached into a pool of five authored strings behind `variant()`, a hash of the point index
// with no memory, so a break-heavy set really could print the same sentence three times, and the
// manner clause after it only ever had one shape. Three fixes, all named by the research
// (docs/research/commentary-generation.md §5, live-text-adult-tour.md §2.1), all RNG-free:
//
//   1. A USED-RECENTLY ROTOR (`rotor`). MIKE's recency decay, in its minimal form - the research's
//      own suggestion, `variant(pointIndex, n)` walked forward until it lands on something the
//      family has not just said. A pure accumulator over the beat sequence, so it is still a
//      function of the match alone. This is the single highest-leverage change in the file.
//
//   2. THE INDUSTRY TEMPLATE (`outcomeLine`). Every deterministic point-by-point feed in adult
//      tennis - IBM's at two Slams, Infosys's at the other two - emits ONE sentence shape:
//      `{Player} {wins|loses} the {point|game|set|match} with {a descriptor}`, where the subject is
//      whoever hit the last ball and the verb flips on whether that ball was a winner or a miss.
//      Its whole input is `(pointWinner, endingShot)`, which this file already reads. It rotates
//      against the existing hero-relative `mannerLine`, so one event now has two sentence moulds.
//      ⚠ THE DESCRIPTOR IS NARROWER THAN THE REAL FEEDS' AND MUST STAY THAT WAY. Theirs is
//      `[wing] [shotType] [outcome]`; we model no wing and no volley, so ours is
//      `[serve|return|groundstroke] [outcome]` and never says forehand or backhand. Inventing a
//      wing would be the exact thing the honesty rule below forbids.
//
//   3. MORRIS (1977) POINT IMPORTANCE (`importanceAt`). The published measure of how much a point
//      matters: the gap between winning and losing it, in match-win probability. Exact here, not
//      estimated - `matchWinProbability` is the engine's own solver and takes an arbitrary score,
//      so both branches of a point are two calls on a cloned `MatchScore`. It is never printed;
//      it decides REGISTER (`registerAt`), which is the lexicon's escalation ladder: at the top of
//      a match the sentence gets SHORTER and drops its colour clause rather than gaining adjectives
//      (docs/research/commentary-lexicon.md §5.3 - "tier 5 is not tier 1 with more adjectives").
//
// ⚠ AND THE SCORE IS STILL NEVER INSIDE A SENTENCE. Universal across IBM, Infosys, Flashscore and
// Sofascore (live-text-adult-tour.md §2.2): the score is a separate rendered element. `Beat.score`
// is that element and no template below interpolates it.
//
// ---------------------------------------------------------------------------------------------
// ROUND 21 ITEM 3 - THE LOG NOW KNOWS WHICH RUNG SHE IS PLAYING ON (owner, 14.08, SECOND ASK)
// ---------------------------------------------------------------------------------------------
// «И ещё раз: проверь пожалуйста что с комментариями текстовой трансляции на 1000 и шлемах, кажется
// ничего не изменилось» - and he was exactly right, because nothing had been. Task #109 was filed
// for this and never built. MEASURED before a line was written (tools/commentary-rung-probe.ts,
// 200 seeded matches, every arm on the same corpus):
//
//   arm                     beats/match   distinct phrasings   rows differing from a J30 first round
//   J30 first round            16.07             483                          -
//   WTA 1000 final             16.07             483                        0.0%
//   Slam final                 16.07             483                        0.0%
//
// Not "similar": IDENTICAL, byte for byte, and by construction - `buildCommentary(match, a, b)` took
// three arguments and none of them was the tournament. A Grand Slam final and a J30 first round read
// the same because they WERE the same call.
//
// WHAT THE OCCASION NOW CHANGES, and it is the research's own ladder rather than a new opinion. Two
// findings govern it, and both say the same thing: docs/research/live-text-adult-tour.md §2.7 - "the
// human layer's escalation is expressed as ENTRY FREQUENCY and ENTRY LENGTH, not as louder
// adjectives" - and docs/research/commentary-lexicon.md §5.3, whose whole point is that "the lever is
// not adjectives, it is WHAT GETS MENTIONED AT ALL". So:
//
//   1. THE PHRASE POOLS GROW. Every repeated beat (break, break-back, hold-under-pressure, streak,
//      game run) draws from a pool that gains entries at storey 3 and again at storey 4, and the new
//      entries are the OTHER SENTENCE MOULDS Ferguson's register description gives
//      (commentary-lexicon.md §5: full clause / NP-drop / copula-drop / result expression) rather
//      than the same mould with adjectives bolted on. Measured effect below.
//   2. THE STAKES ARE NAMED, from storey 2 up. The match beat says what the win was FOR, in the draw
//      sheet's own vocabulary - the title, a place in the final, a place in the round of 64.
//   3. THE ROOM APPEARS, from storey 3 up. See the honesty note below: this is the one new class of
//      claim, and the rung is what licenses it.
//
// ⚠ THE STOREYS ARE `viz/preview.ts`'s, NOT A SECOND LADDER. `storeyOf(tier)` already answers "how
// big is this occasion" for the pre-match intro, it is the owner's own four-storey ruling
// (docs/specs/round16-triage.md §3), and a commentary module that invented its own answer would be
// the second authority on one question. Import it, do not restate it.
//
// ---------------------------------------------------------------------------------------------
// ⭐ ROUND 23 ITEM 4 - THE SAME ASK A THIRD TIME, AND WHY THE SECOND FIX MISSED (owner, 19.08)
// ---------------------------------------------------------------------------------------------
// «Проверь ещё раз текстовые трансляции на 500+ сериях пожалуйста, добавилось ли там детализации.»
// Measured over 120 seeded matches (tests/commentary-tier-detail.test.ts), the answer was no, twice
// over, and the two reasons are different mistakes:
//
//   1. THE TOP OF THE LADDER WAS ONE FLAT FLOOR FOUR RUNGS WIDE. `storeyOf` puts 250/500/1000/slam
//      on storey 4 and `wta250.drawSize === wta500.drawSize`, so a WTA 500 and a WTA 250 narrated
//      BYTE-IDENTICALLY - as did a WTA 500 final and a Grand Slam final. Climbing bought nothing.
//      Fixed by `rungOf` (viz/preview.ts): the SAME ladder at the resolution this file needs, with
//      `storeyOf` derived from it so there is still one authority.
//   2. THE ROUND-21 FIX ANSWERED THE WRONG WORD. He asked for ДЕТАЛИЗАЦИЯ and what shipped was
//      VARIETY: storey 4 reworded 56.7% of rows against a W75 for +1.1% characters, the SAME 16.20
//      beats and 1.8% FEWER sentences. Its success metric was distinct phrasings (396 -> 611) and
//      phrasings are blind to substitution - the per-row budget means an arriving stake clause
//      DISPLACES a colour clause instead of joining it.
//
// ⭐ SO THE LEVER IS BEATS, NOT WORDS, and this is the line that has to stop a fourth attempt: a
// rung is richer than the rung below it when the log says MORE THINGS. `tools/commentary-rung-probe
// .ts` grades on beats/match and sentences/match with an arm on every rung and a diff against the
// rung BELOW; phrasings is printed last and labelled as variety. Two mechanisms carry it, and both
// are the research's own ("the human layer's escalation is ENTRY FREQUENCY and ENTRY LENGTH, not
// louder adjectives", live-text-adult-tour.md §2.7):
//
//   1. THE BAR COMES DOWN AS THE RUNG GOES UP (`BARS`). Every optional beat family has a numeric
//      bar - a rally's shots, a run's points, a hold's saved break points - and a bigger event
//      publishes the same tennis told closer up. One table, one bar per family per rung, and every
//      step of the professional ladder moves a different family so the climb is legible.
//   2. ONE GENUINELY NEW FACT: THE LONG GAME (`deuce`). See THE LONG GAME below. Beats are the unit
//      of detail, and a NEW beat is the only kind of detail that cannot displace an old one - it is
//      its own row and it does not compete for another row's 120 characters.
//
// ⚠ THE ROW BUDGET IS DELIBERATELY UNCHANGED, AND THAT WAS THE OTHER OPTION ON THE TABLE. It was
// A/B'd rather than argued about (`BEAT_MAX_CHARS` set to 400, one probe run, reverted): lifting the
// cap entirely buys **+0.72 sentences a match** at the professional rungs and +30 characters a match,
// and it buys ZERO extra beats because the cap has never decided whether a row exists. The bars and
// the long game buy **+4.5 beats and +6.3 sentences a match** at a major over the same corpus - nearly
// nine times as much - and they cost the phone nothing, while a bigger cap spends exactly the
// protection the cap was added for (a 123-character row wrapping to four lines on a 390px frame). So
// the answer to "the stake clause displaced the colour clause" is not a longer row, it is another row.
//
// ⚠ NO EVENT MEANS STOREY 1, WHICH MEANS TODAY'S OUTPUT EXACTLY. The friendly, the sandbox hit-out
// and every existing caller that passes nothing get a byte-identical log - the ladder only ever ADDS,
// and its bottom step is where the file already was. `tests/viz/commentary.test.ts` still runs
// unchanged against the three-argument call for that reason.
//
// ⚠ AND NOTHING NAMES A TOURNAMENT. The occasion's NAME is the preview block's job one row below
// (`${roundLabel} at the ${TIERS[tier].label}`), and a generator that says it twice is repeating its
// own slot back at the reader - the rule viz/preview.ts's SURFACE_NOTE is written under. What the
// beats read off the event is its SIZE and its ROUND, never its label, so this file imports no tier
// catalogue and cannot print a tournament name even by accident.
//
// ---------------------------------------------------------------------------------------------
// THE DETERMINISM RULE
// ---------------------------------------------------------------------------------------------
// The same match must narrate identically, every replay, forever. This module therefore draws
// ZERO random numbers - not from the MAIN stream, and not from a purpose-scoped sub-stream
// either. Phrase variety (which the repeated beats, break and hold, genuinely need) comes from
// `variant()`: an integer hash of the point index, which is a pure function of the match data. So
// there is no stream to keep off, no seed to thread, and nothing that can move the frozen MAIN
// capture (41550 draws / hash e6b0c709) even in principle.
//
// VOICE - matched to the coach's read on Home (HomeScreen COACH_QUOTES) and the family diary
// (engine/diary.ts): short, plain, present tense, concrete. And the diary's honesty pin applies
// here too - a beat may assert NOTHING the point log AND THE OCCASION do not carry. There are no
// nerves and no momentum-as-feeling; there is who won, who served, how the ball ended, what the
// score became, and - since round 21 item 3 - what rung and what round it was.
//
// ⚠ THE CROWD IS THE ONE ADDITION, AND THE RUNG IS WHAT LICENSES IT. This comment used to read "there
// is no crowd in the data", and that was true while the tournament was not an input. It is one now,
// and a room is a fact about a RUNG rather than about a point: a WTA 1000 quarter-final is played in
// front of people by construction of the rung, exactly as "a long match on tired legs" is true of
// every retirement by construction of `retireHazard`. That is the standard this file already holds
// itself to. So the crowd may be mentioned from storey 3 (the professional venues) and NEVER below
// it - a J30 first round is a side court with two families on a bank, and saying otherwise would be
// the invention the rule exists to forbid. No line asserts what the crowd is FEELING.
// Player copy: English, short dash only (project rule) - and this file needs no dash at all.

import type { AnnotatedMatch, AnnotatedPoint } from './types'
import { COURT } from './types'
import type { MatchScore, SetGames, Side } from '../engine/match/types'
import { awardPoint } from '../engine/match/scoring'
import { matchWinProbability } from '../engine/match/liveProb'
// ⚠ THE OCCASION LADDER, IMPORTED RATHER THAN RESTATED - see ROUND 21 ITEM 3 above. Both are viz
// modules and `preview.ts` imports nothing from here, so there is no cycle to create.
import { rungOf, storeyOf, remainingIn, type PreviewEvent, type Rung, type Storey } from './preview'
// ⭐ L3-7 (10.10) – EVERY SENTENCE THIS FILE COMPOSES IS NOW A `Line`: the English it always returned AND the `CopyRef` that translates it, made from ONE `cp` template (see `./lines`).
// The file still calls no `t()` and imports nothing from the UI layer – the viewer renders the refs, and the choice of WHICH line, WHICH clause is kept and WHERE the row is cut
// are the same code on the same English as before (the pick keys – `variant`, `rotor` – and the budgets are untouched; `tests/i18n-l3-7-twin.test.ts` holds the pre-wave digests).
import { cp, type CopyRef } from '../shared/i18n'
import { line, joinLines, type Line } from './lines'
import type { HeadToHead } from '../shared/protocol/competition'
import { rivalryInLines } from './rivalry'
import { weatherLinePicks } from '../engine/season/preview'

export type BeatKind =
  | 'open'
  | 'break'
  | 'hold'
  | 'tiebreak'
  | 'streak'
  | 'rally'
  | 'games'
  /** ⭐ ROUND-23 #4: a game that would not end. The one fact in this file that no other beat and no
   *  column can carry – see THE LONG GAME below. */
  | 'deuce'
  | 'set'
  | 'match'
  /** ⭐ ROUND-21 #2: the coach in her corner at a set break – emitted only on a match his family
   *  actually paid to bring him to. See THE COACH IS IN THE CORNER below. */
  | 'coach'
  /** ⭐⭐⭐ v77 (the spotlight, wave 6 – T7): the booth filling a changeover with the one thing about
   *  her life the WORLD already knows – emitted only on a match the engine decided it airs at. See
   *  THE BOOTH TOUCHES HER PRIVATE LIFE below. ⚠ It is the second `BeatKind` that is not about the
   *  tennis, and like `'coach'` it can never take a row from a beat that is. */
  | 'booth'

export interface Beat {
  /** index into match.points - the point this beat is anchored to (drives progressive reveal) */
  pointIndex: number
  kind: BeatKind
  /** the short scannable tag, rendered accent/800 at the head of the row ("Break!"); null on `open` */
  lead: string | null
  /** the sentence(s) after the lead */
  text: string
  /** ⭐ L3-7: the ref of `lead`, beside the English – the viewer draws it under the locale and the English above stays what the budget, the key cut and the tests read. */
  leadC?: CopyRef
  /** ⭐ L3-7: the ref of `text` (clauses join as `{0} {1}`, each carried as a nested ref). It renders to `text` under the source locale – proven for every row of the grid. */
  textC?: CopyRef
  /** right column: games in this beat's set (A-B), or the full scoreline on the match beat */
  score: string
  /** 1-based set the beat belongs to - the log's left rail label */
  set: number
  /** ⚠ IS THIS BEAT IN THE 'key' CUT? See THE KEY CUT below. Pure function of the match like every
   *  other field here - a beat's own answer, decided once, so the viewer switches lists rather than
   *  re-deciding editorial policy on every mode click. */
  keyMoment: boolean
}

/** ⚠ THE ROW'S BUDGET, AND THE BUILDER NOW KEEPS IT RATHER THAN HAPPENING TO.
 *
 *  `tests/viz/commentary.test.ts` has always asserted "nothing may run away with the row: two or
 *  three short sentences, never a paragraph" at 120 characters. Nothing in here enforced it - the
 *  beats concatenated their clauses and the assertion held because no scoreline in the corpus had yet
 *  produced the worst case. One did, the moment the v25 rally term changed which points the corpus's
 *  matches turn on: "Bianca breaks from love-forty down. She serves for the set next. Eight shots, and
 *  it ends with a winner through the middle." - 123 characters, three true sentences, and a row that
 *  wraps to four lines on a 390px frame.
 *
 *  That was a latent hole rather than a consequence of the new attribute: ANY change to a match
 *  outcome anywhere could have found it, and the next one would have. So the rule now lives beside
 *  the copy instead of only in the test that checks it. */
const BEAT_MAX_CHARS = 120

/** Join a beat's clauses in order, keeping each only while the row can still hold it.
 *
 *  THE FIRST CLAUSE IS NEVER DROPPED - it is the beat's actual claim ("she breaks from love-forty
 *  down"), and a beat that cannot say what happened has no reason to exist. What gets dropped is the
 *  tail, and the beats are all written with the same ordering discipline for exactly that reason:
 *  the CLAIM first, then what the score means next, and the rally's COLOUR last. Colour is what a
 *  human editor would cut too. */
function clausesUpTo(max: number, ...parts: (Line | null | undefined)[]): Line {
  const kept: Line[] = []
  for (const part of parts) {
    const p = part?.text.trim()
    if (!part || !p) continue
    const next = kept.length === 0 ? p : `${kept.map((k) => k.text).join(' ')} ${p}`
    if (kept.length > 0 && next.length > max) continue
    // ⭐ L3-7: the budget is counted on the ENGLISH, exactly as before – a clause is kept or dropped on its English length, and the ref follows the decision (`joinLines`).
    kept.push({ text: p, c: part.c })
  }
  return joinLines(kept)
}

function clauses(...parts: (Line | null | undefined)[]): Line {
  return clausesUpTo(BEAT_MAX_CHARS, ...parts)
}

/** ⚠ THE PEAK'S BUDGET, AND IT IS SMALLER ON PURPOSE (round 16 item 11).
 *
 *  The escalation ladder in docs/research/commentary-lexicon.md §5.3 is explicit that the top of a
 *  match is not the bottom of it with more adjectives: tier 5 has FEWER modifiers and more concrete
 *  detail, and its strongest device is a beat of nothing. A generator has no silence to spend inside
 *  a row it has already decided to print, so what it can spend instead is LENGTH - the colour clause
 *  is the first thing `clausesUpTo` drops, and at a match point the colour is what a person cuts. */
const PEAK_MAX_CHARS = 88

/** Six in a row is where a run stops being noise and becomes the thing you remember. */
const STREAK_MIN = 6
/** Twelve shots: the top rally bucket is 13-18 shots at 5% of points, and grass takes one off. */
const RALLY_MIN = 12
/** Two break points saved is a story; one is a Tuesday. */
const SAVES_MIN = 2

/**
 * ⭐ ROUND 23 #4 - HOW MUCH OF THE MATCH EACH RUNG TELLS, and the whole of "more detail higher up".
 *
 * The four constants above are the bar a beat family has to clear at the BOTTOM of the ladder, and
 * they stay exactly what they were: rungs 1-3 read this table's first three columns and are
 * byte-identical to the log this file produced before round 23. What the professional rungs buy is
 * the same tennis TOLD CLOSER UP - the bar comes down, so more of what happened clears it.
 *
 * ⚠ WHY A BAR AND NOT A LOUDER SENTENCE. This is the research's own escalation
 * (live-text-adult-tour.md §2.7, commentary-lexicon.md §5.3): the human layer at a big event does
 * not use bigger adjectives, it files MORE ENTRIES. Round 21 reached for vocabulary instead and the
 * owner could not see it, because rewording a row that was going to be printed anyway changes
 * nothing about how much the log says.
 *
 * ⚠ EVERY STEP MOVES A DIFFERENT FAMILY, ON PURPOSE. A ladder whose every rung lowers every bar is
 * one lever with four names; this way the climb is legible in the log itself - the 500 starts
 * telling you about the single break point she saved, the 1000 starts telling you about five in a
 * row, the Slam starts telling you about the second-best rally of the set.
 *
 * MEASURED HEADROOM (200 seeded matches, tools/commentary-rung-probe.ts and its scratch companion),
 * which is what picked every number below rather than taste:
 *   deuces per game   >=3: 3.23 games/match   >=4: 1.41   >=5: 0.69   (>=2 is 6.78 - a drum)
 *   holds saving      exactly 1 bp: 1.40/match      >=2 bp: 1.46/match
 *   rallies to a winner  >=12 shots: 3.96/match  >=10: 6.63  >=9: 8.80
 *   point runs        >=6: 2.54/match   >=5: 5.16   >=4: 10.66 (a run of four is a long game, not a
 *                     story - it is the score column's own arithmetic)
 * The per-set caps below turn those into rows: a family capped at one per set can never contribute
 * more than ~2.46 rows a match however low its bar goes, which is why the bars move a step at a time
 * and why the Slam's rally cap is the one cap that lifts.
 */
interface Bars {
  /** shots a rally needs before it earns a row */
  rally: number
  /** rally rows a set may spend - the "one per set, the longest" cap, lifted only at the top */
  ralliesPerSet: number
  /** consecutive points a run needs */
  streak: number
  /** break points a hold must have saved */
  saves: number
  /** deuces a game needs before THE LONG GAME speaks; 0 turns the beat off entirely */
  deuce: number
}

const BARS: Record<Rung, Bars> = {
  // 1-3: the bottom of the ladder, unchanged since before round 23 existed.
  1: { rally: RALLY_MIN, ralliesPerSet: 1, streak: STREAK_MIN, saves: SAVES_MIN, deuce: 0 },
  2: { rally: RALLY_MIN, ralliesPerSet: 1, streak: STREAK_MIN, saves: SAVES_MIN, deuce: 0 },
  3: { rally: RALLY_MIN, ralliesPerSet: 1, streak: STREAK_MIN, saves: SAVES_MIN, deuce: 0 },
  // 4 - WTA 250: the long game arrives, at four deuces (1.41 games a match clear it).
  4: { rally: RALLY_MIN, ralliesPerSet: 1, streak: STREAK_MIN, saves: SAVES_MIN, deuce: 4 },
  // 5 - WTA 500: a single saved break point becomes a story. ⚠ THIS OVERRIDES A RULING, KNOWINGLY -
  // `SAVES_MIN`'s own comment says "one break point saved is a Tuesday", and it is, on a Tuesday at a
  // W15. The ruling was made when there was one bar for the whole ladder; at the top of the tour every
  // live feed in the sport files that game, which is the entry-frequency escalation exactly.
  5: { rally: RALLY_MIN, ralliesPerSet: 1, streak: STREAK_MIN, saves: 1, deuce: 4 },
  // 6 - WTA 1000: five points in a row is a run, and the long game speaks a deuce earlier.
  6: { rally: RALLY_MIN, ralliesPerSet: 1, streak: 5, saves: 1, deuce: 3 },
  // 7 - a major: the rally cap lifts to the two longest of the set, at ten shots. ⚠ THE ONE PLACE
  // THE PER-SET CAP MOVES. "At most one rally per set" is a volume rule this file argues for at
  // length, and it holds everywhere else; a Grand Slam is the single rung where the sport's own
  // coverage really does publish the second one too.
  7: { rally: 10, ralliesPerSet: 2, streak: 5, saves: 1, deuce: 3 },
}
/** Four GAMES in a row. Round 16 item 11.
 *
 *  MEASURED, not chosen (tools/commentary-register-probe.ts, 200 matches / 506 sets): the longest
 *  run per set fires 0.87 times a set at three, 0.43 at four and 0.24 at five. Three is most of a
 *  6-3 and every 6-2, so it would be saying out loud what the score column already prints; five is
 *  rare enough that a straight-sets match would usually never see one. At four it is the set that
 *  got away - the fact this beat exists to state - and it costs the log ~1.1 rows a match, well
 *  inside the density band the volume test pins. */
const GAMES_MIN = 4

/**
 * ⚠ HOW FAR THE MATCH HAS TO MOVE FOR A NON-STRUCTURAL BEAT TO MAKE THE KEY CUT - in units of side
 * A's match-win probability, the engine's own `winProbA`.
 *
 * MEASURED (tools sweep, 209 matches: 200 seeded builds across the three surfaces plus the nine real
 * matches stored in the owner's W255 save, three of them WTA 250s). `full` is 15.5 beats a match
 * throughout - the cut only ever decides what `key` keeps:
 *
 *   KEY_SWING   key/match   key as % of full   matches left with < 4 rows
 *     0.05        12.8            83%                    0%
 *     0.08        10.6            69%                    2%
 *     0.10         8.9            58%                    4%
 *     0.12         7.6            49%                   10%
 *     0.15         6.3            41%                   17%
 *     0.20         4.9            32%                   32%
 *
 * 0.10 is the pick, and it is the last two columns read together. The cut has to be big enough that
 * the two modes are visibly different rather than subtly different (58% - the log roughly halves),
 * and small enough that a match is not reduced to its own scaffolding. Four rows is that floor: the
 * three structural beats of a straight-sets match (open, one set, match) plus one thing that
 * happened. At 0.12 one match in ten falls through it and at 0.20 one in three does, which is not a
 * highlights package, it is a scoreline with a caption.
 *
 * WHAT IT KEEPS AT 0.10, by kind: 50% of breaks, 84% of streaks, 26% of holds, 2% of rallies. That
 * ordering is the finding rather than a target. A break moves the match by construction; a run of
 * six points nearly always does; a hold restores the position it started from, so only the ones that
 * came back from somewhere survive; and a long rally is one point - it is colour, and colour already
 * rides on the beats it belongs to as their manner clause.
 */
const KEY_SWING = 0.1

// One beat per point. When two candidates land on the same point the bigger one wins and SAYS the
// smaller one - a set won on a break is a set beat that mentions the break, not two rows.
const PRIORITY: Record<BeatKind, number> = {
  // `open` outranks everything, and only ever competes for point 0: it is the anchor at the
  // bottom of the log, and a 16-shot rally on the very first point was silently eating it in
  // ~2% of matches (measured) before this line existed. `match` can never collide with it -
  // no match is one point long.
  open: -1,
  match: 0,
  set: 1,
  tiebreak: 2,
  break: 3,
  hold: 3,
  // A GAME run outranks a point streak and a rally: it is the biggest of the three (a whole set
  // getting away), and when it lands on the same point as one of them the reader should be told the
  // larger fact.
  //
  // ⚠ IT SITS BELOW break/hold, AND THAT DECIDES WHEN IT IS HEARD FROM AT ALL. Its anchor is the
  // last point of the run's last game, which is exactly where a break or hold beat would also sit,
  // and the game's own story is the more specific claim. MEASURED: a run of four exists 0.43 times
  // a set, and 49 of ~130 in a 120-match corpus survive the collision - the ones whose closing game
  // was a routine hold with nothing else to say.
  //
  // That is the right outcome rather than a loss. This file's rule is that the bigger beat SAYS the
  // smaller one, and here the SCORE COLUMN does it: "Break! Bianca breaks." next to `5-0` already
  // tells a reader the set is gone. The run beat exists for the case that column cannot carry alone
  // - a quiet game in the middle of a rout - and it fires in about a third of matches, which is
  // what a beat about a set running away should do.
  games: 4,
  // ⭐ ROUND-23 #4 – above a streak and a rally, below a game run. It is a claim about a whole GAME,
  // so it outranks the two beats that are claims about points inside one; and a run of games is the
  // larger fact again. ⚠ IT CANNOT COLLIDE WITH break/hold/set/tiebreak AT ALL: those sit on a
  // game's LAST point and this sits on its last DEUCE, which is at least two points earlier by
  // construction (deuce, then an advantage, then the game).
  deuce: 5,
  streak: 6,
  rally: 7,
  // ⭐ ROUND-21 #2 – LAST, AND DELIBERATELY LAST. The coach's beat is anchored to the first point of a
  // new set, which is where a `rally` or a `streak` beat can also land; when they collide the TENNIS
  // wins, every time. Presence is a thing the log mentions, never a thing it interrupts a match for.
  coach: 8,
  // ⭐⭐⭐ v77 T7 – LAST OF ALL, BELOW THE COACH TOO, AND IT CAN NEVER ACTUALLY COLLIDE WITH ANYTHING.
  // The booth's beat takes a changeover INSIDE a set that no other candidate has claimed (see THE
  // BOOTH TOUCHES HER PRIVATE LIFE), so this number is a belt on a braced strap: the tennis outranks
  // it by construction, and if some later wave anchors it somewhere contested the tennis – and the
  // coach – still win. ⚠ The reason it declines the fight rather than losing it is the once-ness: the
  // engine has already STAMPED the fact as aired and charged her for it, so a beat that lost a
  // priority contest would spend a fact that can never be voiced again and print nothing.
  booth: 9,
}

/** ⭐ L3-7: THE TWELVE LEADS, the short tag at the head of a row. Each is a ref of its own – a seat, the English IS the key – so the viewer's bold head follows the locale
 *  with the rest of the row. (`'Retired.'` and `'Match.'` are the two faces of the match beat's.) */
const LEAD = {
  retired: line(cp`Retired.`),
  match: line(cp`Match.`),
  set: line(cp`Set.`),
  tiebreak: line(cp`Tiebreak.`),
  break: line(cp`Break!`),
  held: line(cp`Held.`),
  run: line(cp`Run.`),
  deuce: line(cp`Deuce.`),
  streak: line(cp`Streak.`),
  rally: line(cp`Rally.`),
  corner: line(cp`Corner.`),
  booth: line(cp`Off court.`),
} as const

const ORDINAL = ['first', 'second', 'third', 'fourth', 'fifth'] as const
// Up to twenty because that is the ceiling of everything this file counts out loud: the longest
// rally the generator can produce is 18 shots + clay + the parity fix-up, and a streak past twenty
// is a scoreline, not a sentence. Beyond it, digits.
const NUMBER_WORD = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen',
  'nineteen', 'twenty',
] as const

function ordinal(n: number): string {
  return ORDINAL[n - 1] ?? `${n}th`
}

function numberWord(n: number): string {
  return NUMBER_WORD[n] ?? String(n)
}

/** The same word, opening a sentence. */
function Num(n: number): string {
  const w = numberWord(n)
  return w.charAt(0).toUpperCase() + w.slice(1)
}

// ⭐ L3-7 (10.10) – A COUNTED THING IS A WHOLE SENTENCE PER FORM (the house rule; `nPoints` and `Cap` are gone). "a set point" / "two set points" used to be assembled in English
// and handed to a sentence as one phrase – which a Russian sentence cannot inflect. Each form is now its own sentence with the spelled number as a param (the English count word is
// an engine-born param until the shared spelled-number formatter, RU-08 §15), and the byte-for-byte English is what `nPoints`/`Cap` made: «saves a match point.» / «saves two match
// points.», «A break point saved» / «Two break points saved» (the mould that opens on the count keeps the capital the old `Cap` gave it – `Num` is that word, opened).
function savesMatchPoint(who: string, n: number): Line {
  return n === 1 ? line(cp`${who} saves a match point.`) : line(cp`${who} saves ${numberWord(n)} match points.`)
}
function savesSetPoint(who: string, n: number): Line {
  return n === 1 ? line(cp`${who} saves a set point and holds.`) : line(cp`${who} saves ${numberWord(n)} set points and holds.`)
}

/** The three ways of saying a break that had no story of its own in the score. Three, because a
 *  match has 4-8 breaks and two framings put the same sentence back to back too often. */
const BREAK_LINES: readonly ((who: string) => Line)[] = [
  (who) => line(cp`${who} breaks.`),
  (who) => line(cp`The break goes to ${who}.`),
  (who) => line(cp`${who} breaks serve.`),
]

/** A break that pulls the set back level. In a break-heavy set this fires four or five times, so
 *  it gets its own pair rather than saying the identical sentence down the whole log. */
const LEVEL_LINES: readonly ((who: string) => Line)[] = [
  (who) => line(cp`${who} breaks back. Level again.`),
  (who) => line(cp`${who} breaks back, and the set is level.`),
]

// --- the occasion: which rung, which round (round 21 item 3) -------------------------------------

/** THE TOURNAMENT BEHIND THIS MATCH, or null for a friendly. Deliberately the SAME shape the
 *  pre-match intro already takes (`viz/preview.ts`), because it is the same fact: MatchViewer holds
 *  one `previewEvent` and hands it to both builders, so the intro and the log can never disagree
 *  about what is being played. */
export type CommentaryEvent = PreviewEvent

/** Which storey this match stands on - `viz/preview.ts`'s ladder, not a second one. A friendly has
 *  no occasion at all and reads as the bottom step, which is where this file already was. */
function storeyFor(event: CommentaryEvent | null): Storey {
  return event ? storeyOf(event.tier) : 1
}

/** ⭐ ROUND-23 #4: the same ladder at the finer resolution `BARS` is indexed by. Still one authority -
 *  `storeyOf` is derived from `rungOf` in viz/preview.ts - and a friendly is still the bottom step. */
function rungFor(event: CommentaryEvent | null): Rung {
  return event ? rungOf(event.tier) : 1
}

/**
 * ⚠ A PHRASE POOL THAT GROWS WITH THE OCCASION - the mechanism behind "a bigger stage gets more
 * varied language", and it is ADDITIVE by construction: storey 3 is storey 2 plus entries, storey 4
 * is storey 3 plus entries. So a rung can never lose a phrasing its junior has, the same
 * monotonicity `viz/preview.ts` enforces on the intro, and for the same reason - a ladder a player is
 * climbing must not thin out above her.
 *
 * ⚠ AND THE EXTRA ENTRIES ARE OTHER SENTENCE MOULDS, NOT LOUDER ONES. commentary-lexicon.md §5 lists
 * four structurally different shapes for one event (full clause, NP-drop, copula-drop/verbless,
 * result expression) and §5.3 is explicit that the top of the ladder has FEWER modifiers rather than
 * more. The base pools below are full clauses; what the upper storeys add is the other three moulds.
 */
function pool<T>(storey: Storey, base: readonly T[], from3: readonly T[], from4: readonly T[]): readonly T[] {
  if (storey >= 4) return [...base, ...from3, ...from4]
  if (storey >= 3) return [...base, ...from3]
  return base
}

/** Break framings the professional rungs add: a copula-drop and a result expression. */
const BREAK_LINES_FROM_3: readonly ((who: string) => Line)[] = [
  (who) => line(cp`The break, and it belongs to ${who}.`),
  (who) => line(cp`That game is gone, and ${who} has it.`),
]
/** ...and two more at the top of the tour, still plain and still concrete. */
const BREAK_LINES_FROM_4: readonly ((who: string) => Line)[] = [
  (who) => line(cp`${who} finds a way through the serve.`),
  // ⚠ NOT "and it was coming", WHICH IS WHAT THIS SLOT SAID FOR ONE DRAFT. Read back off real output:
  // it asserts that pressure had been building, and the point log carries no such fact. Every line in
  // this file has to be true of the game it just described and of nothing else.
  (who) => line(cp`Serve broken, and ${who} has it.`),
]

const LEVEL_LINES_FROM_3: readonly ((who: string) => Line)[] = [(who) => line(cp`${who} answers. Level again.`)]
const LEVEL_LINES_FROM_4: readonly ((who: string) => Line)[] = [(who) => line(cp`Straight back from ${who}, and it is level.`)]

/** The "saved N break points and held" claim, in three moulds. The count is the fact; the shape is
 *  what the occasion picks. `n` arrives already worded (`nPoints`), so the number is spelled the way
 *  a person says it at every storey. */
const HOLD_SAVE_LINES: readonly ((who: string, n: number) => Line)[] = [
  (who, n) => (n === 1 ? line(cp`${who} saves a break point and holds.`) : line(cp`${who} saves ${numberWord(n)} break points and holds.`)),
]
const HOLD_SAVE_FROM_3: readonly ((who: string, n: number) => Line)[] = [
  // ⚠ THE COUNT IS IN THE SUBJECT SLOT HERE, SO IT OPENS THE SENTENCE WITH A CAPITAL. Found by the copy-rule test rather than
  // by reading: the phrase «two break points» is for use mid-sentence, and this mould opens on
  // it, so without the capital the row started lower case. (L3-7: `Num` is the capitalised word, the old `Cap(nPoints(..))` exactly.)
  (who, n) => (n === 1 ? line(cp`A break point saved, and ${who} holds on.`) : line(cp`${Num(n)} break points saved, and ${who} holds on.`)),
]
const HOLD_SAVE_FROM_4: readonly ((who: string, n: number) => Line)[] = [
  (who, n) => (n === 1 ? line(cp`${who} holds, a break point down.`) : line(cp`${who} holds, ${numberWord(n)} break points down.`)),
]

/** ⚠ EVERY RUN LINE OPENS ON ITS NUMBER, AT EVERY STOREY. The honesty tests read the first word of a
 *  `streak` and a `games` beat back as the count they claim, and that check is worth more than a
 *  sentence that starts somewhere else. */
const STREAK_LINES: readonly ((n: string, who: string) => Line)[] = [(n, who) => line(cp`${n} points in a row for ${who}.`)]
const STREAK_FROM_3: readonly ((n: string, who: string) => Line)[] = [(n, who) => line(cp`${n} points without reply for ${who}.`)]
const STREAK_FROM_4: readonly ((n: string, who: string) => Line)[] = [(n, who) => line(cp`${n} points in a row, all of them ${who}'s.`)]

/**
 * ⭐ ROUND 23 #4 - THE LONG GAME, and it is the only genuinely NEW fact this file has gained since it
 * was written.
 *
 * A game that goes to deuce five or six times is the thing a person in the stands actually retells,
 * and NOTHING in this log could say it. The score column prints `4-3` whether that game took four
 * points or twenty-four; a `hold` beat says the break points were saved and not that the game would
 * not end; a `streak` beat is about points won in a row, which a deuce war is by definition not.
 * It is the clearest case in the file of the design rule at the top - "what would someone SAY" - and
 * it went unsaid for three rounds.
 *
 * ⚠ IT IS A ROW OF ITS OWN, WHICH IS THE WHOLE POINT. Round 21's detail arrived as extra CLAUSES on
 * rows that already existed and `clausesUpTo` pushed a colour clause out to make room, so the log
 * changed words without gaining anything. A new beat cannot do that: it has its own 120 characters.
 *
 * ⚠ ANCHORED AT THE GAME'S LAST DEUCE, NOT AT ITS LAST POINT. Two reasons, and the second is the
 * important one. It cannot collide with the break/hold/set beat that sits on the game's final point
 * (a deuce is at least two points before it), so one long game now prints the fact that it was long
 * AND the fact of who won it, as two rows - which is exactly how a person tells it. And every claim
 * below is true at the moment it is anchored: the game really is still being played there.
 *
 * ⚠ AND EVERY LINE OPENS ON ITS NUMBER, like the streak and game-run lines beside it, so the honesty
 * test can read the first word back as the count the beat claims.
 *
 * ⚠ TWO SENTENCES, NOT ONE, AND IT IS NOT A STYLE CHOICE. The measurement that reopened this item
 * grades on sentences as well as beats, and the storey-4 phrase pools that round 21 added are mostly
 * single-sentence moulds - so the step onto the professional tour was costing the log 0.55 sentences
 * a match even before the row budget cut anything. The count and the server are two facts and read
 * naturally as two short sentences, which is this file's own register anyway; written as one they
 * would have made the 250 step invisible on the number it is graded by.
 */
const DEUCE_LINES: readonly ((n: string, server: string) => Line)[] = [
  (n, who) => line(cp`${n} deuces in this game. ${who} is still serving.`),
  (n, who) => line(cp`${n} times to deuce, and it is not over. ${who} goes again.`),
  (n, who) => line(cp`${n} deuces. ${who} has still not held it.`),
]

const GAMES_LINES: readonly ((n: string, who: string) => Line)[] = [(n, who) => line(cp`${n} games in a row for ${who}.`)]
const GAMES_FROM_3: readonly ((n: string, who: string) => Line)[] = [(n, who) => line(cp`${n} games without reply for ${who}.`)]
const GAMES_FROM_4: readonly ((n: string, who: string) => Line)[] = [(n, who) => line(cp`${n} games on the trot for ${who}.`)]

/**
 * WHAT THE WIN WAS FOR, in the draw sheet's own words - the "stakes named" half of the ladder
 * (commentary-lexicon.md §5.3: "the stakes noun changes at each tier and is the cheapest signal").
 *
 * ⚠ IT PARSES `stageLabel`'s OUTPUT THROUGH `remainingIn`, WHICH IS THE ONLY REASON THE 14.08 DRAW
 * CHANGE CANNOT REACH IT. Nothing here counts rounds or assumes a size: a 128 draw's opener is
 * "Round of 128" and this returns "a place in the round of 64" off the label alone, exactly as a 32
 * draw's opener returns "a place in the round of 16". A five-round constant anywhere in this chain
 * would have been a live bug the morning the Slam went to 128.
 *
 * Null when the label is not one this game produces (a friendly, the sandbox hit-out).
 */
function stakeWon(roundLabel: string): Line | null {
  const remaining = remainingIn(roundLabel)
  if (remaining === null || remaining < 2) return null
  if (remaining === 2) return line(cp`and the title with it`)
  if (remaining === 4) return line(cp`and a place in the final`)
  if (remaining === 8) return line(cp`and a place in the semifinals`)
  if (remaining === 16) return line(cp`and a place in the quarterfinals`)
  return line(cp`and a place in the round of ${remaining / 2}`)
}

/**
 * THE ROOM, AND IT ONLY EXISTS FROM STOREY 3 UP.
 *
 * commentary-lexicon.md §5.3: "crowd and silence only appear at tier 3 and above". Our storeys carry
 * the same split for a better reason than symmetry - storey 1 is a local draw and storey 2 is the
 * junior tour, where the honest picture is a side court and two families on a bank, and storey 3 is
 * the first rung with a ticketed venue behind it. So this returns '' below 3, always.
 *
 * ⚠ NOTHING HERE SAYS WHAT ANYONE FEELS, which is the honesty line the head of this file draws. A
 * crowd is present or it is not; whether it is "electric" is not a fact the game holds. And every
 * one of these is the LAST clause of its row, so `clausesUpTo` drops it before it drops the claim -
 * at the peak of a match the room is exactly what a human editor cuts.
 */
const ROOM_MATCH_FROM_3: readonly Line[] = [line(cp`The crowd is on its feet.`), line(cp`A hand for both of them at the net.`)]
const ROOM_MATCH_FROM_4: readonly Line[] = [line(cp`The stadium is up, and it takes a while to settle.`)]
const ROOM_SET_FROM_3: readonly Line[] = [line(cp`Applause all round the court.`), line(cp`The applause goes on a while.`)]
const ROOM_SET_FROM_4: readonly Line[] = [line(cp`A roar off the far side of the stadium.`)]
const ROOM_TIEBREAK_FROM_3: readonly Line[] = [line(cp`The court goes quiet for it.`), line(cp`Nobody is leaving their seat now.`)]
const ROOM_TIEBREAK_FROM_4: readonly Line[] = [line(cp`The whole stadium is standing for it.`)]

// =================================================================================================
// ⭐ ROUND-21 #2 – THE COACH IS IN THE CORNER, AND THE LOG SAYS SO
// =================================================================================================
//
// The owner, third ask, on being asked what «тренер едет» should actually BUILD:
// «Присутствие в потоке и трансляции точно надо (если едет).» This is the трансляция half.
//
// ⚠ IT IS PRESENCE AND NOTHING ELSE - NO NUMBER MOVES. Three versions of a coach-travel STAT were
// built and measured on 30.07 and all three failed (commit 77e08aa); this file could not carry one
// anyway, because `buildCommentary` is a pure function of an ALREADY-PLAYED match. The beat reports
// somebody who was there; it cannot and does not change what happened.
//
// ⚠ WHY A SET BREAK AND NOWHERE ELSE. On-court coaching has been permitted on the women's tour since
// 2022 and it is permitted only when he is THERE - which is the whole argument for the fare
// (docs/specs/training-dials.md §8: "this is not something technology has caught up with, it is
// something the sport allows only in person"). The moment the rules give him is the changeover, so
// the beat is anchored to the first point of a new set: at most twice in a match, never inside a
// game, and never at the peak - `PRIORITY` puts it below every tennis beat, so a rally or a streak
// on that same point takes the row instead.
//
// ⚠ WHAT IT MAY CLAIM. That he is there (his family paid a second fare for it), that it is a set
// break (read off the point log), and WHICH WAY the set went (read off the same scan every other
// beat reads). Nothing about what was said, nothing about how anyone feels, nothing about what it
// changed - the honesty rule at the head of this file, applied to the one new speaker.
//
// ⚠ AND NO PRONOUN NAMES HIM (R15-7, owner 09.08): `buildCoachRoster` puts a woman on every roster by
// construction, so "his corner" would print under Sabine Kobayashi. "Her coach" throughout.

/** WHOSE COACH IT IS. `buildCommentary` names two players and knows nothing about which one the
 *  family is watching, so the side is passed in with the fact - and passing them together is what
 *  makes it impossible to put the family's coach in the opponent's chair. Null (the default) is a
 *  match nobody travelled to, which is byte-identical to every log this file produced before. */
export interface CommentaryCoach {
  side: Side
}

/** The word in the corner after a set she LOST – the changeover the rules exist for. */
const COACH_AFTER_LOSS: readonly ((who: string) => Line)[] = [
  (who) => line(cp`${who} takes the chair, and her coach is down there with her.`),
  (who) => line(cp`Her coach is in beside ${who} before the next one starts.`),
]
/** ...and after a set she WON. Same fact, and the sentence does not pretend it is the same moment. */
const COACH_AFTER_WIN: readonly ((who: string) => Line)[] = [
  (who) => line(cp`${who} sits with her coach, a set to the good.`),
  (who) => line(cp`Her coach has a word with ${who} at the change of ends.`),
]

// =================================================================================================
// ⭐⭐⭐ v77 T7 – THE BOOTH TOUCHES HER PRIVATE LIFE, AND ONLY AS FAR AS THE WORLD ALREADY KNOWS IT
// =================================================================================================
//
// The owner ruled the hard privacy wall away on 10.09 (`docs/plans/the-way-she-sounds-2026-09.md`
// C4): «личная жизнь спортсменов часто на виду, т.е. что-то вполне может быть и про частную жизнь,
// как в Wimbledon фильме в конце было» – so the booth may touch her private life exactly as far as
// it is publicly known IN-WORLD, and never a fact only the family holds. ⭐⭐ And the loop closes by
// his design: a booth mention IS an exposure event for the spotlight (who-she-is §3c), so the line
// below has already cost her spirit by the time anybody reads it.
//
// ⚠⚠ THIS FILE DECIDES NOTHING. Whether the booth speaks is an ENGINE fact – the licence, the news
// window and the once-ness stamps all live in `engine/world/lifeBeat.ts` §10, decided in the weekly
// tick and written onto the episode. What arrives here is two bits (`CommentaryPrivateLife`), and
// this file's whole job is HOW it is said. That split is the wave's §0 delta 2 in one sentence, and
// it is why there is no fame, no week and no episode anywhere in this block.
//
// ⚠⚠ AND THE WRONG STORY AIRS WRONG. `wrong` means the world has the story WRONG (who-she-is
// §3c-bis's own gem: an open girl's life leaks early and roughly true, a private girl's late and
// misattributed), and the booth repeats the world's version, mistake and all – it has no way of
// knowing better and no line here pretends it does. That sting is the mechanic working; the
// CORRECTION is explicitly a later wave's beat, so nothing below hedges, doubts or apologises.
//
// ⚠ WHAT IT MAY CLAIM: that there is somebody, or that it is over – the two facts the world was
// told – plus what a booth can see from its own seat (a face in the box, a seat that is empty, the
// front pages in front of it). NOTHING about how she feels, nothing about what it has done to her
// tennis, and no name: the schema persists neither a name nor a gender for a partner
// (`LoveEpisode`), so a line that reached for one would be inventing the consequential fact this
// file's honesty rule forbids. ⚠ The one exception is «a mystery man», and the FABRICATION is what
// licenses it – the architect's ruling T: on a wrong story the invented person is the tabloid's, not
// the schema's, and the wrongness is doing the work.
//
// ⚠ WHY A CHANGEOVER. It is the ninety seconds a booth has to fill with something that is not the
// point just played – the same argument the coach's beat makes for a set break, one rung quieter.
// The anchor is deliberately NOT a set break: that one is the coach's, and two off-court beats
// competing for one point would have cost one of them a row.
//
// ⚠⚠ ZERO RNG, LIKE EVERY OTHER LINE IN THIS FILE. The variety comes from `variant()` – the integer
// hash below – which is what lets the booth have more than one wording while `src/viz` keeps no
// draw in it at all (the wave's §8, and its gravest possible finding). The mention is DETERMINISTIC
// by design: the engine's licence fires it, no dice, and the PERSONAS that would vary who says it
// are C4's own wave and not this one.
//
// ⚠ THESE FOUR POOLS ARE DRAFTS, doubly bound: invariant 4 (the owner's words, not an agent's) and
// booth-legal under C4. What is TRUE here is machine-checked – only a `publicWeek` fact, only inside
// her news window; how it is SAID is his, through T8's вычитка and his playtest.

/** ⭐ WHAT THE BOOTH IS AIRING, and whose match it is. `buildCommentary` names two players and knows
 *  nothing about which one the family is watching, so the side is passed in WITH the fact – exactly
 *  as `CommentaryCoach` does, and for the same reason: it makes it impossible to air her private
 *  life over the other girl's name. ⚠ The two FACTS come off the wire (`PendingView.boothPrivateLife`,
 *  the engine's decision); the SIDE is the view's own answer (`kidSide`), which is also what makes a
 *  rival replay silent by construction – nobody's private life is the family's there. Null (the
 *  default) is a match the booth said nothing at, which is byte-identical to every log this file
 *  produced before it could. */
export interface CommentaryPrivateLife {
  side: Side
  /** which public fact: `'met'` = there is somebody, `'ended'` = it is over, `'divorced'` = the
   *  marriage is over. ⭐ v88 (the parting, wave 12 – T5): the third is DERIVED engine-side off the
   *  episode's own latch, so this packet still carries two bits and no new state – see
   *  `BoothPrivateLife`'s own note. */
  kind: 'met' | 'ended' | 'divorced'
  /** the world's version is WRONG, and the booth repeats it that way. */
  wrong: boolean
}

/** «There is somebody», as the world has it RIGHT – the box read, C4's own register for this fact. */
const BOOTH_MET_TRUE: readonly ((who: string) => Line)[] = [
  (who) => line(cp`${who} has somebody in the box this week, and the papers had it before the draw did.`),
  (who) => line(cp`A new face in ${who}'s box, and it has been on the front pages all week.`),
]
/** ...and as the world has it WRONG. The booth repeats the story it was given; «a mystery man» is
 *  the tabloid's invention and the only place in the game a partner may be described at all. */
const BOOTH_MET_WRONG: readonly ((who: string) => Line)[] = [
  (who) => line(cp`The papers have ${who} with a mystery man this week, all of them running the same photograph.`),
  (who) => line(cp`A mystery man on every front page beside ${who}, and no two of them tell it the same way.`),
]
/** «It is over», true – the end-titles read. */
const BOOTH_ENDED_TRUE: readonly ((who: string) => Line)[] = [
  (who) => line(cp`The papers say that is over now, and ${who} walks out for this one on her own.`),
  (who) => line(cp`${who}'s box is a seat lighter this week, and the front pages have already explained it.`),
]
/** ...and «it is over» as the world got it wrong. */
const BOOTH_ENDED_WRONG: readonly ((who: string) => Line)[] = [
  (who) => line(cp`The papers have ended it for ${who} this week, and no two of them tell it the same way.`),
  (who) => line(cp`A break-up on every front page beside ${who}, and not one of them has the same story.`),
]
/** ⭐⭐⭐ v88 (the parting, wave 12 – T5) – «THE MARRIAGE IS OVER», true. ⚠ ⚠ DRAFT, and it is the
 *  booth's register rather than the family's: what a commentator can see from their own seat and
 *  what the front pages in front of them are running, which is this block's standing law. ⚠ IT MAY
 *  NOT SAY whose fault it was, what it cost, or one word about how she feels – and it may not name
 *  him, because the schema's name is the owner's to release to a surface. ⚠ AND IT IS SEPARATE FROM
 *  `BOOTH_ENDED_TRUE` rather than a wording of it: «a seat lighter» is a box with somebody missing
 *  from it and reads as a break-up; a marriage ending is a thing the papers have a word for. */
const BOOTH_DIVORCED_TRUE: readonly ((who: string) => Line)[] = [
  // ⚠ HIS REVIEW APPLIED 23.09: «came out for this one on her own» read as a claim about her box,
  // which the booth does not know, and «serving at two in the afternoon» invented a match time.
  // Both lines now state only what the packet holds: the papers have it, and she is playing.
  (who) => line(cp`The papers say the marriage is over. ${who} is here to play.`),
  (who) => line(cp`Every front page has the divorce. ${who} still has a match to play.`),
]
/** ...and as the world got it WRONG. ⚠ A VARIANT EXISTS BECAUSE `'ended'` HAS ONE, which is the
 *  spec's own condition (§6: «with the wrong-story variant iff the `'ended'` sentence has one») and
 *  not a choice made here. The booth repeats the story it was given, mistake and all – that sting is
 *  the mechanic working, and nothing here hedges or apologises for it. */
const BOOTH_DIVORCED_WRONG: readonly ((who: string) => Line)[] = [
  // ⚠ HIS REVIEW APPLIED 23.09 – the same fact, tighter.
  (who) => line(cp`The papers have ${who} getting divorced. No two versions quite agree.`),
  // ⚠ The second variant deliberately names nobody – the story, not the player, is the subject –
  // so it takes no parameter at all: a `(who) =>` with an unused name is what vue-tsc refused.
  () => line(cp`Every front page has the divorce. The story changes from one to the next.`),
]

/** The pool for one packet – the two facts crossed, and nothing else decides it. */
/** ⭐⭐⭐ v86 – THE LINE, IN THE BOOTH (docs/specs/the-dynasty-2026-09.md §5). Whether it may be said
 *  is an ENGINE fact – `boothLineageAt` in `engine/world/spotlight.ts` asks the same three gates the
 *  private-life mention passes, and licenses NOTHING off a mother nobody watched. What arrives here
 *  is two counts, and this file's whole job is HOW it is said: `CommentaryPrivateLife`'s own split,
 *  one fact over.
 *
 *  ⚠ `titles` AND `slams` ARE HERE BECAUSE THE COPY FORKS ON THEM. A mother with a cabinet and a
 *  mother the press merely knew are two different TRUE things, and one pool for both would put a
 *  title in the booth's mouth that nobody won – which is this file's honesty rule, not a nicety. */
export interface CommentaryLineage {
  side: Side
  /** her mother's PROFESSIONAL titles alone (`TIERS[tier].track === 'wta'`), never the junior or
   *  domestic shelves – 0 for a mother licensed by her RANKING alone. ⚠ Renamed from `titles` at
   *  the architect's review (22.09): the full cabinet in this packet let the TITLED pool say «her
   *  mother won here» over a junior shelf, and the name now says what the booth may claim. */
  proTitles: number
  /** ⭐⭐ v89 (the college scene, T4.3) – her mother's STUDENT championships, out of `world.college
   *  .years`. It buys a THIRD pool inside the shipped licence and never a fourth way into it: the
   *  engine still refuses a mother nobody watched (`lineageLicensed`, untouched), so this is only ever
   *  non-zero on a packet that already existed. ⚠ It is not a pro count and nothing said off it may
   *  claim a professional stage – a student title is not a WTA title (`proTitles`' own lesson). */
  collegeTitles: number
  /** the slam shelf alone, out of the cabinet */
  slams: number
  /** ⭐ r54 step 4 – her own best WTA rank is strictly better than her mother's. Present only when true; the booth then speaks `BOOTH_LINEAGE_PASSED` INSTEAD of the pool the cabinet picks. */
  passedMother?: true
}

/** «Дочь той самой», when the cabinet is real. DRAFTS for his pass – new strings, written once.
 *
 *  ⚠ NOT ONE OF THEM NAMES THE MOTHER. The booth is looking at the girl on the court and the family
 *  name is already on the board in front of it; reaching for a first name would be inventing a fact
 *  the packet does not carry. */
const BOOTH_LINEAGE_TITLED: readonly ((who: string) => Line)[] = [
  (who) => line(cp`The name on the board has been on it before. ${who} is her mother's daughter, and her mother won here.`),
  (who) => line(cp`${who} grew up in these corridors. The trophies with that name on them are her mother's.`),
]

/** ...and when there is no cabinet, only a mother the tour knew. Same fact, one claim smaller. */
const BOOTH_LINEAGE_KNOWN: readonly ((who: string) => Line)[] = [
  (who) => line(cp`That surname used to be on the entry lists. ${who} is the second of them to play this stage.`),
  (who) => line(cp`${who} is not the first in her family to walk out here. Her mother did it first.`),
]

/** ...and when the cabinet she has is a STUDENT one. DRAFTS for his pass – new strings, written once.
 *
 *  ⭐⭐⭐ v89 (the college scene, T4.3) – THE THIRD POOL, AND IT LIVES IN THE **KNOWN REGISTER** RATHER
 *  THAN BESIDE THE TITLED ONE. The spec's §4.3 asks for a line «licensed off `collegeTitles > 0`»;
 *  read literally that would widen `lineageLicensed`, whose ⚠⚠ is a shipped ruling of the dynasty
 *  spec's §2 («A COLLEGE-FORK MOTHER LICENSES NOTHING»). The spec's own next clause settles it without
 *  a widening – «the KNOWN-claim register, never the pro-cabinet one» – so this pool is a fork INSIDE
 *  the licence and is reached only where the booth was already allowed to speak. That means her mother
 *  really did hold a WTA ranking inside the bar, so «not the first in her family to walk out here»
 *  stays true here exactly as it is in the KNOWN pool.
 *
 *  ⚠⚠ AND NOT ONE LINE CLAIMS A PROFESSIONAL STAGE. The win each of them names is the STUDENT one, in
 *  as many words – a student title is not a WTA title, and the whole reason the count crossed as its
 *  own field was so that the booth could not blur them. ⚠ Nor does either name the mother: the TITLED
 *  pool's own rule, for the same reason (the packet carries no first name and none is invented). */
const BOOTH_LINEAGE_COLLEGE: readonly ((who: string) => Line)[] = [
  (who) => line(cp`That surname won a student championship before it ever reached this stage. ${who} is the second of them out here.`),
  (who) => line(cp`${who} is not the first in her family to walk out here. Her mother came through the college game, and won it on the way.`),
]

/** ⭐ r54 step 4 (round 54, docs/specs/mother-echoes-2026-12.md §4.2) – «SHE HAS GONE PAST HER MOTHER», DRAFTS for his pass. The booth speaks to the PUBLIC, so here – and only here with the papers – the
 *  mother is «her mother» in the third person. It REPLACES the cabinet's pool once her best WTA rank is strictly better than her mother's (`passedMother`), never adds a second remark, and says only
 *  what the two numbers license: not one line names the mother or claims a title. */
const BOOTH_LINEAGE_PASSED: readonly ((who: string) => Line)[] = [
  (who) => line(cp`${who} has gone past her mother's best ranking now. The name on the board has not stood this high before.`),
  (who) => line(cp`Her mother's best ranking is behind ${who} now. The family name keeps moving up.`),
  (who) => line(cp`${who} has been ranked higher than her mother ever was.`),
]

/** Which of the THREE the facts license – the fork the packet exists for.
 *
 *  ⚠⚠ THE ORDER IS THE CLAIM AND NOT A STYLE: `proTitles` FIRST, so a mother who has both cabinets is
 *  spoken of by the bigger one. A student title beside a tour title is texture the booth does not owe
 *  and would be the smaller claim winning – which is the same honesty rule that split TITLED from
 *  KNOWN in the first place, applied to a third case rather than re-argued. ⚠ AND THE LAST ARM IS
 *  UNCHANGED: `collegeTitles === 0` with no pro cabinet is KNOWN, exactly as it shipped. */
/** ⭐ ROUND 53 · STEP 6 – THE BOOTH MAY REMARK ON WHAT THESE TWO HAVE ALREADY PLAYED, and which side of the
 *  net is hers. `record` is the engine's count (`PendingView.headToHead`); what each remark may claim is
 *  `viz/rivalry.ts`'s predicates. ⚠ OPTIONAL AND DEFAULTED TO null ON `lineage`'s OWN PRECEDENT: every
 *  caller that passes nothing gets exactly the log this function returned before it existed. */
export interface CommentaryRivalry {
  side: Side
  record: HeadToHead
}

export function boothLineageLines(ctx: CommentaryLineage): readonly ((who: string) => Line)[] {
  if (ctx.passedMother) return BOOTH_LINEAGE_PASSED
  if (ctx.proTitles > 0) return BOOTH_LINEAGE_TITLED
  if (ctx.collegeTitles > 0) return BOOTH_LINEAGE_COLLEGE
  return BOOTH_LINEAGE_KNOWN
}

function boothLines(ctx: CommentaryPrivateLife): readonly ((who: string) => Line)[] {
  if (ctx.kind === 'met') return ctx.wrong ? BOOTH_MET_WRONG : BOOTH_MET_TRUE
  // ⭐ v88 (wave 12 – T5): the third fact, and the chain stays a chain because the `wrong` axis
  // crosses every kind – a record keyed by kind alone would have to hold pairs.
  if (ctx.kind === 'divorced') return ctx.wrong ? BOOTH_DIVORCED_WRONG : BOOTH_DIVORCED_TRUE
  return ctx.wrong ? BOOTH_ENDED_WRONG : BOOTH_ENDED_TRUE
}

/** Deterministic phrase variety with no RNG: an integer hash of the point index, folded to `n`.
 *  Knuth's multiplicative constant, so consecutive indices do not land on consecutive variants
 *  (a plain `index % n` correlates with the alternating serve and reads as a pattern). */
function variant(pointIndex: number, n: number): number {
  return (Math.imul(pointIndex + 1, 2654435761) >>> 0) % n
}

/** How many of a family's recent picks are remembered. Two is enough to make a three-string pool
 *  cycle rather than repeat, and it is the most a pool of three can carry: remembering all three
 *  would leave nothing to say. */
const ROTOR_MEMORY = 2

/**
 * ⚠ THE USED-RECENTLY ROTOR - THE ANTI-REPETITION FIX, AND THE HIGHEST-LEVERAGE LINE IN THE FILE
 * (round 16 item 11).
 *
 * `variant()` above is MEMORYLESS. It is a hash of the point index, so it is deterministic and it
 * spreads - but it has no way to know it just said the same thing, and a match with five breaks
 * really did print "Bianca breaks." three times, twice in a row. That is the failure mode the
 * automated-journalism literature names first ("one construction dominates the whole match",
 * live-text-adult-tour.md §2.3) and the one a bigger phrase pool does not fix.
 *
 * This is MIKE's recency decay in the minimal form the research itself proposes: keep the hash as
 * the STARTING position - so a match still varies with its own data rather than always opening on
 * variant 0 - then walk forward until it lands on something this family has not just used.
 *
 * ⚠ STILL ZERO RNG, AND STILL A PURE FUNCTION OF THE MATCH. It is an accumulator over the beat
 * sequence, which is itself a function of the point log; the rotor is created inside
 * `buildCommentary` and dies with the call, so two builds of the same match walk it identically.
 * See THE DETERMINISM RULE.
 *
 * ⚠ IT IS FED IN CHRONOLOGICAL ORDER OR IT IS FEEDING ON THE WRONG NEIGHBOUR. The per-game loop
 * below walks `s.games`, which is in play order, so "what was just said" means what the reader will
 * just have read. Candidates pushed outside that loop (streaks, rallies) do not use the rotor.
 */
function rotor(): (family: string, pointIndex: number, n: number) => number {
  const recent = new Map<string, number[]>()
  return (family, pointIndex, n) => {
    const seen = recent.get(family) ?? []
    let k = variant(pointIndex, n)
    for (let step = 0; step < n && seen.includes(k); step++) k = (k + 1) % n
    seen.push(k)
    while (seen.length > Math.min(ROTOR_MEMORY, n - 1)) seen.shift()
    recent.set(family, seen)
    return k
  }
}

// --- names --------------------------------------------------------------------------------------
// Commentary uses FIRST names ("Bianca breaks") the way the design's own log copy does, because a
// running commentary is spoken about people, not about table rows. Two things send a name back to
// its full form, and both were found by reading real output:
//
//   * IT IS NOT A PERSON'S NAME. The Season screen's exhibition opponent is literally called
//     "Top seed", and taking its first word produced "Top sends it long." A name is treated as
//     "First Last" only when every word in it is capitalised, which every generated junior and
//     every kid name is, and "Top seed" is not.
//   * BOTH GIRLS SHARE A FIRST NAME. Then neither may use it - it is better for the whole match to
//     read formally than for two rows to be ambiguous about who did what.
function speakingNames(a: string, b: string): [string, string] {
  const personal = (n: string): string | null => {
    const words = n.trim().split(/\s+/).filter(Boolean)
    if (words.length < 2) return null
    if (!words.every((w) => w[0] === w[0].toUpperCase() && w[0] !== w[0].toLowerCase())) return null
    return words[0]
  }
  const fa = personal(a)
  const fb = personal(b)
  // The collision rule is symmetric (both go formal); the not-a-person rule is not - a real girl
  // opposite "Top seed" keeps her first name.
  if (fa && fb && fa.toLowerCase() === fb.toLowerCase()) return [a.trim(), b.trim()]
  return [fa ?? a.trim(), fb ?? b.trim()]
}

// --- the scan -----------------------------------------------------------------------------------

interface GameSpan {
  /** 0-based set index */
  set: number
  /** index of the point that ended the game */
  last: number
  server: Side
  winner: Side
  tiebreak: boolean
  /** break points the SERVER faced in this game (a tiebreak never carries any) */
  bpFaced: number
  /** per side: points in this game where LOSING the point would have lost them the set */
  spFaced: [number, number]
  /** per side: points in this game where losing the point would have lost them the MATCH */
  mpFaced: [number, number]
  /** per side: this side stood at love-forty in this game (0 points to the other's 3) */
  loveForty: [boolean, boolean]
  /** ⭐ ROUND-23 #4: the index of every point that put this game AT deuce - three-all and every
   *  return to it. Its length is the deuce count and its last entry is where the long-game beat is
   *  anchored (see THE LONG GAME). A tiebreak contributes none: 3-3 in a breaker is not deuce. */
  deuceAt: number[]
  gamesBefore: [number, number]
  gamesAfter: [number, number]
  setsBefore: [number, number]
  setEnd: boolean
}

interface Scan {
  games: GameSpan[]
  /** per point: games standing in its set AFTER the point, as "A-B" */
  gamesAt: string[]
  /** per point: 0-based set index */
  setOf: number[]
  /** ⚠ per point: the full engine `MatchScore` as it stood BEFORE the point was played (round 16
   *  item 11). The one thing Morris importance needs and the only thing the point log does not
   *  already hand over in a usable shape - `PointLogEntry.scoreAfter` is a formatted string, and a
   *  DP solver cannot read a string. Everything in it was already being tracked here to answer other
   *  questions; this just stops throwing it away. */
  before: MatchScore[]
}

function scan(points: readonly AnnotatedPoint[]): Scan {
  const out: Scan = { games: [], gamesAt: [], setOf: [], before: [] }
  const games: [number, number] = [0, 0]
  const sets: [number, number] = [0, 0]
  /** completed sets in play order - the head of a `MatchScore.sets`, whose last element is the
   *  in-progress one. `sets` above counts them; this one remembers what they said. */
  const done: SetGames[] = []
  let setIdx = 0
  let bpFaced = 0
  const spFaced: [number, number] = [0, 0]
  const mpFaced: [number, number] = [0, 0]
  const loveForty: [boolean, boolean] = [false, false]
  const gamePts: [number, number] = [0, 0]
  let deuceAt: number[] = []
  let tiebreak = false

  for (let i = 0; i < points.length; i++) {
    const p = points[i]
    out.setOf.push(setIdx)
    // ⚠ CAPTURED AT THE TOP OF THE LOOP, WHICH IS WHAT MAKES IT THE *PRE*-POINT SCORE. Every counter
    // below is advanced by this point further down; read here they still say what the scoreboard
    // said as she walked to the line. `inTiebreak` comes off the entry rather than the local
    // `tiebreak` flag because the entry's copy is the engine's own PointContext, decided before the
    // point, and the local one is a per-game latch that has not been set yet on the first point of a
    // breaker.
    out.before.push({
      sets: [...done.map((st) => ({ a: st.a, b: st.b })), { a: games[0], b: games[1] }],
      game: { a: gamePts[0], b: gamePts[1] },
      inTiebreak: p.entry.tiebreak,
      server: p.entry.server,
      winner: null,
    })
    if (p.entry.breakPoint) bpFaced++
    // setPointFor/matchPointFor name who WINS by taking the point, so the other side is the one
    // one point from losing the set/match - which is the side whose survival is the story.
    if (p.entry.setPointFor !== null) spFaced[p.entry.setPointFor === 0 ? 1 : 0]++
    if (p.entry.matchPointFor !== null) mpFaced[p.entry.matchPointFor === 0 ? 1 : 0]++
    if (p.entry.tiebreak) tiebreak = true
    // Love-forty, tracked on the raw counters (a tiebreak's 0-3 is not love-forty, so it is
    // excluded). The side sitting on zero is the one with a story if it wins the game from here.
    gamePts[p.entry.winner]++
    if (!p.entry.tiebreak) {
      if (gamePts[0] === 0 && gamePts[1] === 3) loveForty[0] = true
      if (gamePts[1] === 0 && gamePts[0] === 3) loveForty[1] = true
      // ⭐ DEUCE, on the raw counters: level from three points each up. Three-all is the first, and
      // every return to level after it is another - which is the count a person gives out loud.
      if (gamePts[0] >= 3 && gamePts[0] === gamePts[1]) deuceAt.push(i)
    }
    if (p.gameEnd) {
      const w = p.entry.winner
      const gamesBefore: [number, number] = [games[0], games[1]]
      games[w]++
      out.games.push({
        set: setIdx,
        last: i,
        server: p.entry.server,
        winner: w,
        tiebreak,
        bpFaced,
        spFaced: [spFaced[0], spFaced[1]],
        mpFaced: [mpFaced[0], mpFaced[1]],
        loveForty: [loveForty[0], loveForty[1]],
        deuceAt,
        gamesBefore,
        gamesAfter: [games[0], games[1]],
        setsBefore: [sets[0], sets[1]],
        setEnd: p.setEnd,
      })
      out.gamesAt.push(`${games[0]}-${games[1]}`)
      bpFaced = 0
      spFaced[0] = 0
      spFaced[1] = 0
      mpFaced[0] = 0
      mpFaced[1] = 0
      loveForty[0] = false
      loveForty[1] = false
      // ⚠ A FRESH ARRAY, NOT `length = 0`: the GameSpan just pushed holds this reference.
      deuceAt = []
      gamePts[0] = 0
      gamePts[1] = 0
      tiebreak = false
      if (p.setEnd) {
        sets[w]++
        done.push({ a: games[0], b: games[1] })
        games[0] = 0
        games[1] = 0
        setIdx++
      }
    } else {
      out.gamesAt.push(`${games[0]}-${games[1]}`)
    }
  }
  return out
}

// --- manner: HOW a point ended --------------------------------------------------------------
// Read straight off the rally the viz layer already generates (engine/match/rally.ts), which is
// itself deterministic from the match seed. Never a beat of its own - always an adjective on one.

type Manner =
  | { kind: 'ace'; by: Side; direction: string; second: boolean }
  | { kind: 'df'; by: Side }
  | { kind: 'winner'; by: Side; shots: number; direction: string }
  | { kind: 'error'; by: Side; how: 'net' | 'long' | 'wide'; shots: number; onReturn: boolean }

function mannerOf(p: AnnotatedPoint): Manner | null {
  const shots = p.rally.shots
  const last = shots[shots.length - 1]
  if (!last) return null
  if (p.rally.ace) {
    // ⚠ A SECOND-SERVE ACE IS A REAL FACT AND IT IS FREE: `Shot.kind` already distinguishes the two
    // deliveries, and the lexicon lists the flat second serve as "a story in itself" (§1.1). It is
    // read here rather than asserted anywhere else - nothing infers spin, which we do not model.
    return {
      kind: 'ace',
      by: p.entry.server,
      direction: String(last.direction),
      second: last.kind === 'serve2',
    }
  }
  if (p.rally.doubleFault) return { kind: 'df', by: p.entry.server }
  if (last.result === 'winner') {
    return { kind: 'winner', by: last.by, shots: shots.length, direction: String(last.direction) }
  }
  const how: 'net' | 'long' | 'wide' =
    last.result === 'net' ? 'net' : Math.abs(last.bounce.y) > COURT.halfLength ? 'long' : 'wide'
  // ⚠ "ON THE RETURN" IS DERIVED, NOT GUESSED, and the derivation is the reason it is not simply
  // `shots.length === 2`: a first-serve fault REPEATS the server, so the returner's first ball can
  // sit at index 1 or index 2. The first `rally`-kind shot in the list is the return by
  // construction (rally.ts alternates hitters from the server once the serve is in), so being that
  // shot is exactly what makes a miss a return error. Everything past it is a groundstroke - which
  // is all we may say, because this engine models no volley and no wing.
  const firstRally = shots.findIndex((s) => s.kind === 'rally')
  return {
    kind: 'error',
    by: last.by,
    how,
    shots: shots.length,
    onReturn: firstRally >= 0 && firstRally === shots.length - 1,
  }
}

/** Serve placement, in words. The design's own log copy is "Ace! Clean serve down the T." */
function servePhrase(direction: string): CopyRef {
  if (direction === 'T') return cp`down the T`
  if (direction === 'wide') return cp`out wide`
  return cp`into the body`
}

/** Rally-shot placement, in words. */
function rallyPhrase(direction: string): CopyRef {
  if (direction === 'line') return cp`down the line`
  if (direction === 'middle') return cp`through the middle`
  return cp`cross-court`
}

function missPhrase(how: 'net' | 'long' | 'wide'): CopyRef {
  if (how === 'net') return cp`nets it`
  if (how === 'long') return cp`sends it long`
  return cp`sends it wide`
}

/** One short sentence saying how the deciding point ended, or '' when it adds nothing.
 *
 *  `hero` is the beat's protagonist (who broke / held / won the set). When the deciding shot is
 *  THEIRS the sentence drops the name: "Bianca breaks. Fourteen shots, and it ends with a winner
 *  down the line." - a second "Bianca" in a two-sentence row reads like a robot. When the shot is
 *  the other player's the name is essential, because that is the whole point of the clause. */
function mannerLine(m: Manner | null, names: [string, string], hero: Side | null, closing: boolean): Line | null {
  if (!m) return null
  const who = names[m.by]
  switch (m.kind) {
    case 'ace':
      return closing ? line(cp`An ace ${servePhrase(m.direction)} to finish.`) : line(cp`An ace ${servePhrase(m.direction)} to seal it.`)
    case 'df':
      return line(cp`It ends on a double fault.`)
    case 'winner': {
      const dir = rallyPhrase(m.direction)
      if (m.by === hero) {
        return m.shots >= 8
          ? line(cp`${Num(m.shots)} shots, and it ends with a winner ${dir}.`)
          : line(cp`A winner ${dir} to end it.`)
      }
      return m.shots >= 8
        ? line(cp`${Num(m.shots)} shots, and ${who} ends it ${dir}.`)
        : line(cp`${who} ends it with a winner ${dir}.`)
    }
    case 'error':
      return m.shots >= 8
        ? line(cp`A long exchange, and ${who} ${missPhrase(m.how)}.`)
        : line(cp`${who} ${missPhrase(m.how)}.`)
  }
}

// --- the industry template (round 16 item 11) -------------------------------------------------
// `{Player} {wins|loses} the {point|game|set|match} with {a descriptor}` - the ONE sentence shape
// every deterministic point-by-point feed in adult tennis emits, at two Slams from IBM and at the
// other two from Infosys, with no other shape between them (live-text-adult-tour.md §2.1). Its
// elegance is a single rule: the SUBJECT is whoever hit the last ball, and the VERB flips on whether
// that ball was a winner or a miss. That is `(pointWinner, endingShot)` and nothing else, which is
// precisely what a Markov engine has.
//
// It is a second MOULD for a fact the file could already state, not a second fact - `mannerLine`
// above says the same thing hero-relatively ("Dana sends it long") and this says it feed-style
// ("Dana loses the game with a long groundstroke"). The rotor alternates them, so one event has two
// shapes and a break-heavy set stops reading like one sentence with the names swapped.

/** The `[shot] [outcome]` half. ⚠ NARROWER THAN THE REAL FEEDS' `[wing] [shotType] [outcome]`, on
 *  purpose: we model no forehand/backhand and no volley, and the honesty rule at the head of this
 *  file forbids asserting either. What is left is true of every ball this engine hits. */
// ⭐ L3-7 (10.10): `descriptorOf` is gone – it was the English fragment «a second-serve ace down the T» / «a netted return», and a Russian sentence cannot be built by slotting a fragment
// (RU-08 §16.3: «one semantic renderer … not translated fragments»). `outcomeLine` below spells each sentence whole, with only the placement (a seat of its own) and the unit as params.

/** What the point that ended decided, in the feeds' own vocabulary. */
type Unit = 'game' | 'set'

/**
 * ⚠ TWO SHAPES, AND THE SECOND ONE IS REFERRING-EXPRESSION GENERATION rather than a template
 * variant. Read straight off real output, which is the only way this was ever going to be caught:
 * the plain template printed "Bianca breaks. Bianca wins the game with a winner cross-court." - the
 * name twice in two short sentences, which is the exact thing this file already refuses one line
 * further down ("naming her twice in two short sentences reads like a machine"), and a UNIT the
 * claim had just announced.
 *
 * So when the ball was the HERO's own, the sentence pronominalises and drops down a unit: she did
 * not win "the game" a second time, she won the POINT that won it. The pronoun is safe here for the
 * reason the `tail` clause below gives - the sentence it follows names her and names nobody else.
 * When the ball was the OTHER player's, the name is the whole information and the unit is the real
 * one, which is the feeds' own grammar verbatim.
 *
 * (There is no third case. If the non-hero had struck a winner they would have won the point, and
 * then the hero could not have won the game on it - so a ball hit by the loser of a game is always
 * a miss, and the verb is always `loses`.)
 */
function outcomeLine(m: Manner | null, names: [string, string], unit: Unit, hero: Side | null): Line | null {
  if (!m) return null
  // The verb is the whole rule: a winner or an ace WINS it for the player who struck it, an error or
  // a double fault LOSES it for them. No third case exists in the observed inventory.
  // ⭐ L3-7: each of the ten ways a point ends is a whole sentence, once for «She … the point» (the hero's own ball) and once for «{who} … the {unit}» (the other player's).
  if (m.by === hero) {
    switch (m.kind) {
      case 'ace':
        return m.second ? line(cp`She wins the point with a second-serve ace ${servePhrase(m.direction)}.`) : line(cp`She wins the point with an ace ${servePhrase(m.direction)}.`)
      case 'df':
        return line(cp`She loses the point with a double fault.`)
      case 'winner':
        return line(cp`She wins the point with a winner ${rallyPhrase(m.direction)}.`)
      case 'error':
        if (m.how === 'net') return m.onReturn ? line(cp`She loses the point with a netted return.`) : line(cp`She loses the point with a netted groundstroke.`)
        if (m.how === 'long') return m.onReturn ? line(cp`She loses the point with a long return.`) : line(cp`She loses the point with a long groundstroke.`)
        return m.onReturn ? line(cp`She loses the point with a wide return.`) : line(cp`She loses the point with a wide groundstroke.`)
    }
  }
  const who = names[m.by]
  const u = unit === 'game' ? cp`game` : cp`set`
  switch (m.kind) {
    case 'ace':
      return m.second ? line(cp`${who} wins the ${u} with a second-serve ace ${servePhrase(m.direction)}.`) : line(cp`${who} wins the ${u} with an ace ${servePhrase(m.direction)}.`)
    case 'df':
      return line(cp`${who} loses the ${u} with a double fault.`)
    case 'winner':
      return line(cp`${who} wins the ${u} with a winner ${rallyPhrase(m.direction)}.`)
    case 'error':
      if (m.how === 'net') return m.onReturn ? line(cp`${who} loses the ${u} with a netted return.`) : line(cp`${who} loses the ${u} with a netted groundstroke.`)
      if (m.how === 'long') return m.onReturn ? line(cp`${who} loses the ${u} with a long return.`) : line(cp`${who} loses the ${u} with a long groundstroke.`)
      return m.onReturn ? line(cp`${who} loses the ${u} with a wide return.`) : line(cp`${who} loses the ${u} with a wide groundstroke.`)
  }
}

// --- streak scan ----------------------------------------------------------------------------

interface Run {
  side: Side
  len: number
  /** index of the run's last point */
  end: number
}

/** Every maximal run of consecutive points won by the same side. */
function runs(points: readonly AnnotatedPoint[]): Run[] {
  const out: Run[] = []
  let side: Side = points[0].entry.winner
  let len = 0
  for (let i = 0; i < points.length; i++) {
    const w = points[i].entry.winner
    if (w === side) len++
    else {
      out.push({ side, len, end: i - 1 })
      side = w
      len = 1
    }
  }
  out.push({ side, len, end: points.length - 1 })
  return out
}

// --- Morris (1977) point importance, and the register it decides ------------------------------
//
// «I(state) = P(A wins | A wins this point) - P(A wins | A loses this point)» - the published
// definition of how much a point matters, and the one this engine already half-believes: point.ts
// applies the Klaassen-Magnus big-point penalty and names them in its own comment. What it never did
// was NARRATE from it.
//
// ⚠ EXACT, NOT ESTIMATED, AND THE TWO INPUTS ARE BOTH ALREADY IN THE LOG.
//   * the pre-point score - `Scan.before`, reconstructed above from the point log;
//   * pA / pB, each side's base point-win-on-serve - recovered below, exactly.
// Then it is two calls on the engine's own solver over a cloned score. Pure arithmetic, zero draws.
//
// ⚠ IT IS NEVER PRINTED, AND THAT IS WHY IT MAY BE A JUDGEMENT AT ALL. The honesty rule says a beat
// may assert nothing the point log does not carry; importance asserts nothing, it only decides how
// much of what the log DOES carry gets said. Compare `swing()` below, which is the retrospective
// (WPA-family) measure and keeps its own job: deciding the `key` cut.

/**
 * THE TWO BASE SERVE PROBABILITIES, RECOVERED FROM THE LOG.
 *
 * `PointLogEntry.pServe` is the MODIFIED probability - `modifiedPServe` has already added momentum,
 * subtracted the big-point penalty and subtracted fatigue. But all three modifiers are gated, and a
 * point where none of them fires carries the base value untouched:
 *
 *   * momentum needs a running streak of >= 3 points (point.ts, MOMENTUM_MIN_STREAK);
 *   * the big-point penalty needs `ctx.breakPoint`;
 *   * fatigue needs `ctx.pointNumber > FATIGUE_START / heat` (120; 75 on a 38° day since r53 W1).
 *
 * The final clamp cannot bite either: it is [0.3, 0.9] and the base is already clamped to
 * [0.42, 0.82]. So the FIRST point of the match is always clean by construction (no prior points, no
 * break point at love-all, point one), and the other side's first clean service point is found the
 * same way. Both are present in every real match; the fallback is the tour average, and it is there
 * so a hand-built fixture cannot throw.
 */
function baseServeProbabilities(points: readonly AnnotatedPoint[]): [number, number] {
  const found: [number | null, number | null] = [null, null]
  let streakSide: Side = points[0].entry.winner
  let streakLen = 0
  for (const p of points) {
    const e = p.entry
    const clean = streakLen < 3 && !e.breakPoint && e.pointNumber <= 120
    if (clean && found[e.server] === null) found[e.server] = e.pServe
    if (streakLen > 0 && streakSide === e.winner) streakLen++
    else {
      streakSide = e.winner
      streakLen = 1
    }
    if (found[0] !== null && found[1] !== null) break
  }
  // 0.57 is TOUR_AVG_P.wta - the women's tour average this whole model is calibrated around.
  return [found[0] ?? 0.57, found[1] ?? 0.57]
}

/**
 * ⚠ WHERE THE TOP OF THE LADDER STARTS, in units of Morris importance. MEASURED, NOT CHOSEN
 * (`tools/commentary-register-probe.ts`, 200 seeded matches over the three surfaces, 32,641 points,
 * importance evaluated at every one):
 *
 *   all points     mean 0.064   median 0.051   p90 0.121   p99 0.241   max 0.511
 *   break points   mean 0.097   median 0.086
 *   set points     mean 0.090   median 0.059
 *   match points   mean 0.112   median 0.077
 *   at BEATS       mean 0.077   median 0.061   p90 0.154   p99 0.303   max 0.511
 *
 * and the sweep that picked it, read over BEATS - the population that matters, because a beat has
 * already survived one salience gate:
 *
 *   peak    share of beats   per match   ...and on a real set/match point
 *   0.10         23%            3.6                  27%
 *   0.12         16%            2.5                  33%
 *   0.15         11%            1.7                  41%
 *   0.18          6%            0.9                  40%
 *   0.20          4%            0.6                  48%
 *   0.25          2%            0.3                  61%
 *
 * 0.15 is the pick and the last two columns are why. The top of the ladder has to be somewhere a
 * match actually GOES - at 0.20 and above most matches never reach it once - and it has to be about
 * the stakes without being only about them: 41% of what it keeps sits on a game containing a real
 * set or match point, and the rest is the other thing that genuinely is one, a break at 5-5 in a
 * decider. Once or twice a match is the frequency the escalation ladder describes for its top tier.
 *
 * ⚠ TWO STEPS, NOT THE THREE THE RESEARCH PROPOSES, and the measurement is the reason.
 * `commentary-generation.md` §5.3.3 recommends flat / raised / peak. Built and measured, the middle
 * bucket changed nothing a reader could see: the register's levers here are the sentence mould and
 * the row's budget, and at any threshold that left a real top step the middle band's rows came out
 * byte-identical to the flat ones (a claim plus a manner clause is 90-100 characters, so a budget
 * between 104 and 120 never cuts). A third name that renders the same string is a comment pretending
 * to be a feature. Recorded here rather than quietly dropped - invariant 4 cuts both ways.
 */
export const PEAK_IMPORTANCE = 0.15

type Register = 'flat' | 'peak'

/**
 * A reader for Morris importance over one match: `at(i)` is how much point `i` mattered.
 *
 * ⚠ LAZY AND MEMOISED, WHICH IS A COST DECISION AND NOT A STYLE ONE. The DP is the only thing in
 * this file that is not O(1), and a build asks about ~15 anchors out of ~180 points. Computed
 * eagerly across the whole log, the commentary suite's own corpora (about 1,500 matches over its
 * describe blocks) went from 15 seconds to well over a minute for numbers nobody read.
 */
function importanceReader(before: readonly MatchScore[], pA: number, pB: number): (i: number) => number {
  const memo = new Map<number, number>()
  return (i) => {
    const cached = memo.get(i)
    if (cached !== undefined) return cached
    const state = before[i]
    let value = 0
    if (state) {
      // Clone and award, once each way. `awardPoint` mutates, so each branch gets its own copy; the
      // sets array is the only nested part.
      const branch = (to: Side): number => {
        const copy: MatchScore = {
          sets: state.sets.map((st) => ({ a: st.a, b: st.b })),
          game: { a: state.game.a, b: state.game.b },
          inTiebreak: state.inTiebreak,
          server: state.server,
          winner: null,
        }
        awardPoint(copy, to)
        return matchWinProbability(copy, pA, pB)
      }
      value = Math.abs(branch(0) - branch(1))
    }
    memo.set(i, value)
    return value
  }
}

/**
 * Morris importance at every point of a match, in play order.
 *
 * ⚠ EXPORTED AS A TESTING AND MEASUREMENT SEAM, not because anything else renders it. The register
 * ladder is a rule about a number, and a test that cannot see the number can only pin the source
 * text - which CLAUDE.md is explicit about preferring not to do. With this, `tests/viz/commentary
 * .test.ts` asserts the actual rules ("a peak beat never carries a forward look", "a peak beat fits
 * the shorter budget") against the same arithmetic the builder used.
 *
 * Pure, and the same zero-RNG guarantee as everything else here.
 */
export function pointImportance(match: AnnotatedMatch): number[] {
  const points = match.points
  if (points.length === 0) return []
  const [pA, pB] = baseServeProbabilities(points)
  const at = importanceReader(scan(points).before, pA, pB)
  return points.map((_, i) => at(i))
}

// --- the build ----------------------------------------------------------------------------------

interface Candidate extends Beat {
  priority: number
}

/**
 * @param event the tournament and round behind this match, or null for a friendly. ⚠ OPTIONAL AND
 *   DEFAULTED TO null ON PURPOSE (round 21 item 3): every caller that passes nothing gets the storey-1
 *   log, which is byte-identical to what this function returned before the occasion existed. The
 *   ladder only ever adds.
 */
/** ⭐ r53 step 11 – the rain's two remarks, in the order a held match has them. DRAFT. */
const RAIN_IN_PLAY: readonly [Line, Line] = [
  line(cp`The rain is back – the players have gone under cover and the court is being covered.`),
  line(cp`The court is drying out, and they are back out – the rest will not have hurt either of them.`),
]

/** ⭐ r53 W3 (owner, 22.10: «жара и ветер реплик не имеют… дождь может ожидаться, быть сильным, слабым,
 *  долгим, коротким, может просто быть облачно») – the booth's other weather remarks. Each pool is
 *  indexed by a pick split off the day's fourth draw (`weatherLinePicks`), so a variant is chosen by
 *  the day, never by a new draw. DRAFT. */
const HEAT_IN_PLAY: readonly [Line, Line, Line] = [
  line(cp`Long rallies are costing more than they should in this heat – the towels at the changeover are not for show.`),
  line(cp`The ice at the changeover is going fast, and there is no shade left on this court at all.`),
  line(cp`The heat is in the legs now: every long exchange takes something that does not come back by the next game.`),
]
const WIND_FRESH_IN_PLAY: readonly [Line, Line, Line] = [
  line(cp`A fresh breeze across the court – a couple of ball tosses have gone astray already.`),
  line(cp`They change ends, and the breeze changes sides with them – the ball drifts a little on every shot.`),
  line(cp`The breeze has picked up, and that last lob hung in the air longer than it should have.`),
]
const WIND_STRONG_IN_PLAY: readonly [Line, Line, Line] = [
  line(cp`A strong wind on this court – every serve begins with a toss that is a gamble, and more than one has gone up twice.`),
  line(cp`Changing ends does not help – the wind is just as strong from the other side, and every serve starts with a fight over the toss.`),
  line(cp`That lob went up and the wind would not let it come down where it was meant to – a hard day for touch.`),
]
const RAIN_POSSIBLE_IN_PLAY: readonly [Line, Line] = [
  line(cp`The clouds are gathering over the court, and the covers are waiting at the side – nobody is sure how long it will stay dry.`),
  line(cp`It has gone dark at one end of the sky, and the groundstaff are standing by the covers at the side of the court.`),
]
const RAIN_HELD_OFF_IN_PLAY: Line = line(cp`So far the rain has held off – the covers are still folded at the side of the court.`)
/** The heavy first remark of a falling day; the light one is `RAIN_IN_PLAY[0]`, which stays as approved. */
const RAIN_HEAVY_IN_PLAY: Line = line(cp`The rain has come down hard – a proper stop: the players are off and the court is being covered in a hurry.`)

/** ⭐ r53 W3 – the weather the booth is given; `linePick` is the event's fourth draw, absent = every pick is 0. */
export interface CommentaryWeather {
  temperatureC: number
  wind: 'none' | 'fresh' | 'strong'
  rain: 'none' | 'possible' | 'falling'
  linePick?: number
}

export function buildCommentary(
  match: AnnotatedMatch,
  playerA: string,
  playerB: string,
  event: CommentaryEvent | null = null,
  /** ⭐ ROUND-21 #2: her coach was at this tournament, and which side of the net he sits behind. ⚠
   *  OPTIONAL AND DEFAULTED TO null FOR THE SAME REASON `event` IS: every caller that passes nothing
   *  gets exactly the log this function returned before he existed. See THE COACH IS IN THE CORNER. */
  coach: CommentaryCoach | null = null,
  /** ⭐⭐⭐ v77 T7: the booth is airing the one thing about her private life the world already knows,
   *  and which side of the net is hers. ⚠ OPTIONAL AND DEFAULTED TO null ON `coach`'s OWN PRECEDENT,
   *  which is the architect's RULING J stated in full: every caller that passes nothing gets exactly
   *  the log this function returned before it existed, and the ladder only ever adds. ⚠ RULING A's
   *  «required, never defaulted» is about the engine's weekly spirit pass, whose parameters a pin
   *  COUNTS – the rule is «a default must not walk past a pin that counts», and NO `.length` pin
   *  guards this function. What IS pinned is the byte-identity of the old log
   *  (`tests/round21-coach-travel.test.ts`), which this default is exactly what preserves. ⚠ The
   *  engine's function is deliberately not NAMED here: `tests/spirit.test.ts`'s fog rule refuses that
   *  identifier anywhere outside `engine/`, prose included. See THE BOOTH TOUCHES HER PRIVATE LIFE. */
  privateLife: CommentaryPrivateLife | null = null,
  /** ⭐⭐⭐ v86: the booth may name the LINE she comes from, and which side of the net is hers.
   *  ⚠ OPTIONAL AND DEFAULTED TO null ON `privateLife`'s OWN PRECEDENT, verbatim: every caller that
   *  passes nothing gets exactly the log this function returned before it existed, and the ladder only
   *  ever adds. See THE LINE, IN THE BOOTH. */
  lineage: CommentaryLineage | null = null,
  /** ⭐ ROUND 53 · STEP 6 – the head-to-head, for at most ONE remark at a changeover. ⚠ OPTIONAL AND
   *  DEFAULTED TO null on `lineage`'s precedent, verbatim. See THE RECORD, IN THE BOOTH. */
  rivalry: CommentaryRivalry | null = null,
  /** ⭐ r53 step 11 (weather stage 2) – the weather of this match's day: rain falling plays the pause,
   *  and (W3) heat, wind and rain-to-come each get a remark. ⚠ OPTIONAL AND DEFAULTED TO null on
   *  `rivalry`'s precedent, verbatim – it replaced a `rainFalling = false` flag in the same position,
   *  so null is the old `false` and `{ rain: 'falling' }` the old `true`. See THE RAIN, IN THE BOOTH. */
  weather: CommentaryWeather | null = null,
): Beat[] {
  const points = match.points
  if (points.length === 0) return []
  const names = speakingNames(playerA, playerB)
  const s = scan(points)
  const lastIndex = points.length - 1
  const cands: Candidate[] = []
  // WHICH RUNG SHE IS PLAYING ON - see ROUND 21 ITEM 3 at the head of this file. One number, read
  // once, and every phrase pool and occasion clause below is filtered by it.
  const storey = storeyFor(event)
  // ...and the same answer at the finer resolution the BARS are indexed by (round 23 item 4). The
  // storey decides WHICH WORDS; the rung decides HOW MUCH OF THE MATCH gets a row at all.
  const bars = BARS[rungFor(event)]

  /** The room's line for a beat, or null (nothing to add) below storey 3 where there is no room to speak of.
   *
   *  ⚠ IT USES THE BARE HASH, NOT THE ROTOR. `rotor` is only correct when it is fed in the order the
   *  reader will read (see its own note), and two of the three callers here sit outside the
   *  chronological per-game loop. The pools are two or three deep and a match has at most a handful
   *  of these rows, so the hash alone spreads them. */
  const room = (kind: 'match' | 'set' | 'tiebreak', at: number): Line | null => {
    if (storey < 3) return null
    const lines =
      kind === 'match'
        ? pool(storey, [], ROOM_MATCH_FROM_3, ROOM_MATCH_FROM_4)
        : kind === 'set'
          ? pool(storey, [], ROOM_SET_FROM_3, ROOM_SET_FROM_4)
          : pool(storey, [], ROOM_TIEBREAK_FROM_3, ROOM_TIEBREAK_FROM_4)
    return lines.length === 0 ? null : lines[variant(at, lines.length)]
  }

  /** What winning this match was worth, glued to the claim it qualifies. Storey 2 and up: below that
   *  there is no table anybody is looking at, which is `viz/preview.ts`'s own cut for the same fact. */
  const stake = storey >= 2 && event ? stakeWon(event.roundLabel) : null

  /**
   * How far the match TRAVELLED across (from, to], read off the engine's own live win probability:
   * the furthest any point in the span got from where the span started. `from` is the last point
   * BEFORE the thing being measured, so what comes back is what the thing itself did.
   *
   * ⚠ TRAVELLED, NOT MOVED, AND THE DIFFERENCE IS THE HOLDS. Net displacement (`|end - start|`) is
   * the obvious reading and it is blind to exactly the game a person retells: serving at love-forty
   * and holding ENDS where it started, so its net swing is ~0 and the measure threw every one of
   * them away (measured: 29 of 294 hold beats survived at 0.10, against 76 once the span is read as
   * an excursion). A break is unaffected - its furthest point is its last one.
   *
   * The very first game of a match has no point before it, so it is measured from point 0 and reads
   * a shade low. That is the one span in the file that understates itself, and the first game of a
   * match is the last place a highlights package needs the benefit of the doubt.
   */
  const swing = (from: number, to: number): number => {
    const start = Math.max(0, from)
    const base = points[start]?.winProbA ?? 0
    let most = 0
    for (let i = start + 1; i <= to; i++) most = Math.max(most, Math.abs((points[i]?.winProbA ?? base) - base))
    return most
  }

  // MORRIS IMPORTANCE at one point - see the block above the build for what it is and why it is
  // exact. Memoised because a beat asks for its own anchor twice (register, then the budget) and
  // because the solver is the only thing in this file that is not O(1).
  const [pA, pB] = baseServeProbabilities(points)
  const importanceAt = importanceReader(s.before, pA, pB)
  const registerAt = (i: number): Register => (importanceAt(i) >= PEAK_IMPORTANCE ? 'peak' : 'flat')

  // The used-recently rotor (see `rotor`). One per build, walked in play order by the per-game loop.
  const pick = rotor()

  /** The manner clause for a beat, in whichever of the two moulds has not just been used, and cut to
   *  whatever the register allows. `hero` is the beat's protagonist; `unit` is what the point
   *  decided, which is the industry mould's object slot. */
  const mannerFor = (
    m: Manner | null,
    hero: Side | null,
    unit: Unit,
    closing: boolean,
    at: number,
  ): Line | null => {
    if (!m) return null
    // ⚠ AT THE PEAK THERE IS NO CHOICE TO MAKE. The escalation ladder wants the top of a match said
    // plainly and short, and the feed mould IS the plain one - subject, verb, what the ball did, no
    // shot count and no "a long exchange, and". The rotor is not consulted, so a match point never
    // reads as a stylistic decision.
    if (registerAt(at) === 'peak') return outcomeLine(m, names, unit, hero)
    return pick('manner', at, 2) === 0
      ? mannerLine(m, names, hero, closing)
      : outcomeLine(m, names, unit, hero)
  }

  // `keyMoment` defaults to TRUE because the four structural beats (open/set/tiebreak/match) are the
  // ones that omit it - see THE KEY CUT. Everything else passes its own measured answer.
  const push = (
    pointIndex: number,
    kind: BeatKind,
    lead: Line | null,
    body: Line,
    score?: string,
    keyMoment = true,
  ): void => {
    cands.push({
      pointIndex,
      kind,
      lead: lead ? lead.text : null,
      ...(lead ? { leadC: lead.c } : {}),
      text: body.text,
      textC: body.c,
      score: score ?? s.gamesAt[pointIndex] ?? '0-0',
      set: (s.setOf[pointIndex] ?? 0) + 1,
      keyMoment,
      priority: PRIORITY[kind],
    })
  }

  // --- open ---------------------------------------------------------------------------------
  push(0, 'open', null, line(cp`${names[points[0].entry.server]} serves first.`), '0-0')

  // --- match --------------------------------------------------------------------------------
  const winner = match.result.winner
  const scoreline = match.result.sets.map((set) => `${set.a}-${set.b}`).join('  ')
  // ⚠ A RETIREMENT ENDS A MATCH WITHOUT ENDING A SET, and every line below assumed those were the
  // same thing. "Takes it in straight sets" is false of a match that stopped at 4-6 6-4 4-2, and so
  // is the MANNER line, which is passed `setEnd: true` and would describe the last point as though
  // it had won something. Both are replaced rather than patched: the beat's job is to say how the
  // match ended, and how this one ended is that somebody could not go on.
  //
  // The beat still sits on `lastIndex` and still carries the real scoreline, so the honesty
  // properties every other beat is held to are unchanged – it is the SET-END property alone that a
  // retirement does not have, and it never claimed to be one.
  // ⚠ ROUND 16 ITEM 18 - "максимально неявно" (owner, 11.08). The beat above EXISTED and still said
  // almost nothing: "cannot continue. Bianca goes through." is scoreboard language, and next to the
  // score column it read as the fragment he reported - «4-5 cannot continue» - an event with no
  // explanation attached. Three things are wrong with that line and all three are fixed here.
  //
  //   1. IT DID NOT SAY WHAT HAPPENED. A reader is told a match stopped and not that a BODY stopped.
  //      "She retires hurt" is the world's own wording for this already (the tournament summary
  //      prints "Semifinalist (+30 pts) – she retired hurt", match-retirement.md §9), so the log now
  //      agrees with the rest of the game instead of inventing a quieter phrase for the same fact.
  //   2. IT DID NOT SAY WHY, and the model has an answer. `retireHazard` (point.ts) is
  //      `RETIRE_K * spentness(pointNumber, stamina) x retireDurability(condition)` and `spentness`
  //      is EXACTLY ZERO up to FATIGUE_START, so every retirement this engine can produce happened
  //      past 120 points to a girl who is not fresh. ⚠ THE 27.08 FRESHNESS TERM DOES NOT WEAKEN THAT
  //      – it is strictly positive and multiplies a quantity that is exactly zero for 120 points, so
  //      the property this line stands on is unchanged and the sentence stays true. "A long match on tired legs" is that file's own summary of its own
  //      mechanism and it is true of every match that reaches this branch by construction - which is
  //      the standard the honesty rule sets. `tests/viz/commentary.test.ts` asserts the >120
  //      property directly, so the sentence cannot outlive the mechanism that licenses it.
  //   3. "GOES THROUGH" IS THE WRONG VERB, and the rulebooks are explicit about which one is right:
  //      the opponent ADVANCES, and did not beat her (docs/research/commentary-lexicon.md §4.6). The
  //      distinction is the whole reason a retirement is not a loss like any other in the TEXT even
  //      though the bracket treats it as one.
  //
  // ⚠ AND THERE IS NO EARLIER BEAT, deliberately. The obvious ask is a line when she starts to
  // struggle - and the engine gives no such signal: the hazard is a per-point coin the log does not
  // record, so a "she is labouring" row would be the narrator inventing a fact. The retirement is
  // knowable at exactly one point, and this is it.
  //
  // ⚠ ROUND 21 ITEM 3 - THIS ROW IS WHERE THE STAKES GET NAMED, and it is the highest-value place to
  // name them: the log is read newest-first, so the match beat is the first thing on the screen when
  // it ends. "Takes it in three" is the same sentence at every rung; "takes it in three, and the
  // title with it" is what a Grand Slam final actually was. See `stakeWon` - the clause is glued to
  // the claim rather than passed as its own, because it is part of what happened rather than colour,
  // and `clauses` may never drop it.
  //
  // ⚠ AND THE ROOM DOES NOT SPEAK OVER A RETIREMENT. A crowd getting to its feet is the wrong
  // picture for a match that stopped because somebody's body did, so the retirement branch takes the
  // stake (she really does advance into that round) and no occasion clause at all.
  const retired = match.result.retired
  // ⭐ L3-7: the stake is a clause that exists only sometimes, so the sentence has two forms – with the clause as a param of its own (it is a seat: «and the title with it») and without.
  push(
    lastIndex,
    'match',
    retired ? LEAD.retired : LEAD.match,
    retired
      ? clauses(
          stake
            ? line(cp`${names[retired.side]} cannot go on. ${names[winner]} advances, ${stake.c}.`)
            : line(cp`${names[retired.side]} cannot go on. ${names[winner]} advances.`),
          line(cp`A long match on tired legs.`),
          // ⚠ THE CLAUSES ARE SPLIT RATHER THAN JOINED, and it is `clauses()`'s degradation order
          // doing real work: two players who share a first name both fall back to full names (see
          // `speakingNames`), which costs this row eleven characters. Written as one long colour
          // sentence the whole explanation fell off that case; written as two, the CAUSE survives
          // and only the flourish goes.
          line(cp`It ends with a handshake, not a winner.`),
        )
      : clauses(
          match.result.sets.length === 3
            ? stake
              ? line(cp`${names[winner]} takes it in three, ${stake.c}.`)
              : line(cp`${names[winner]} takes it in three.`)
            : stake
              ? line(cp`${names[winner]} takes it in straight sets, ${stake.c}.`)
              : line(cp`${names[winner]} takes it in straight sets.`),
          mannerLine(mannerOf(points[lastIndex]), names, winner, true),
          room('match', lastIndex),
        ),
    scoreline,
  )

  // --- per game: break / hold / tiebreak / set ----------------------------------------------
  // The three pools the per-game loop rotates, resolved once against this match's storey (round 21
  // item 3). Below storey 3 each of them IS the base array, which is why a junior log is unchanged.
  const pooledBreak = pool(storey, BREAK_LINES, BREAK_LINES_FROM_3, BREAK_LINES_FROM_4)
  const pooledLevel = pool(storey, LEVEL_LINES, LEVEL_LINES_FROM_3, LEVEL_LINES_FROM_4)
  const pooledHoldSave = pool(storey, HOLD_SAVE_LINES, HOLD_SAVE_FROM_3, HOLD_SAVE_FROM_4)
  // `prevGameLast` is the last point of the PREVIOUS game, i.e. the point immediately before this
  // game began - the `from` end of a game's swing (see `swing`). 0 for the first game of the match.
  let prevGameLast = 0
  for (const g of s.games) {
    const p = points[g.last]
    const w = g.winner
    const loser: Side = w === 0 ? 1 : 0
    // ⚠ TWO MOULDS NOW, PICKED BY THE ROTOR AND OVERRIDDEN AT THE PEAK - see `mannerFor`. The unit
    // is what the point actually decided, which is the industry mould's object slot.
    //
    // ⚠ AND IT IS LAZY, WHICH IS NOT A MICRO-OPTIMISATION - IT IS THE ROTOR'S CORRECTNESS. This loop
    // walks EVERY game, and most of them print nothing (a routine hold falls out at `if (!base)
    // continue` below). Computed eagerly, the rotor was advanced by rows nobody would ever read, so
    // two visible beats with silent games between them could still land on the same mould. Found by
    // reading real output rather than by reasoning: the first build printed "Bianca breaks. Bianca
    // wins the game with a winner cross-court." twice in one set, two rows apart, with the rotor
    // having "alternated" across a game that printed nothing in between. "What was just said" has to
    // mean what was just PRINTED, so nothing may touch the rotor until a row is going in.
    const manner = (): Line | null => mannerFor(mannerOf(p), w, g.setEnd ? 'set' : 'game', g.setEnd, g.last)
    // The row's budget shrinks at the top of a match, so the colour clause is cut where a human
    // editor would cut it. Read once per game, beside the manner it governs.
    const budget = registerAt(g.last) === 'peak' ? PEAK_MAX_CHARS : BEAT_MAX_CHARS
    // Read before the `continue`s below, so every branch of this loop leaves it correct.
    const gameMoved = swing(prevGameLast, g.last) >= KEY_SWING
    prevGameLast = g.last

    if (g.setEnd) {
      // The LAST set is told by the match beat, which says it better (and outranks this anyway).
      const how = g.tiebreak
        ? line(cp`${names[w]} takes the ${ordinal(g.set + 1)} set in a tiebreak.`)
        : w !== g.server
          ? line(cp`${names[w]} breaks to take the ${ordinal(g.set + 1)} set.`)
          : line(cp`${names[w]} serves out the ${ordinal(g.set + 1)} set.`)
      // A non-final second set can only ever have been won by whoever lost the first, so it is
      // always the leveller. The first set needs no standing - it IS the standing.
      const standing = g.set === 0 ? null : line(cp`One set each.`)
      push(
        g.last,
        'set',
        LEAD.set,
        clausesUpTo(budget, joinLines(standing ? [how, standing] : [how]), manner(), room('set', g.last)),
        `${g.gamesAfter[0]}-${g.gamesAfter[1]}`,
      )
      continue
    }

    // A tiebreak always ends its set, so anything still here is a normal game.
    if (g.tiebreak) continue

    if (g.gamesAfter[0] === 6 && g.gamesAfter[1] === 6) {
      const got =
        w !== g.server
          ? line(cp`${names[w]} breaks back for six games all.`)
          : line(cp`${names[w]} holds for six games all.`)
      push(
        g.last,
        'tiebreak',
        LEAD.tiebreak,
        clausesUpTo(budget, joinLines([got, line(cp`A breaker decides the set.`)]), room('tiebreak', g.last)),
        '6-6',
      )
      continue
    }

    if (w !== g.server) {
      // BREAK OF SERVE. Three framings, and the first two are earned by the score rather than
      // chosen: breaking a player who was serving for the set (so the breaker had been facing
      // set/match points) is a different event from breaking at 2-1, and it says so.
      const level = g.gamesBefore[w] < g.gamesBefore[loser] && g.gamesAfter[w] === g.gamesAfter[loser]
      const base: Line = g.mpFaced[w]
        ? line(cp`${names[w]} breaks back from match point down.`)
        : g.spFaced[w]
          ? line(cp`${names[w]} breaks back from set point down.`)
          : g.loveForty[w]
            ? line(cp`${names[w]} breaks from love-forty down.`)
            : level
              ? // ⚠ THE ROTOR, NOT THE BARE HASH (round 16 item 11). Same pools, same starting
                // position - what changed is that the pool now knows what it just said, so a
                // break-heavy set cycles instead of repeating. See `rotor`.
                //
                // ⚠ AND THE POOL ITSELF IS NOW A FUNCTION OF THE OCCASION (round 21 item 3). The
                // rotor is unchanged: it still walks whatever pool it is handed, and a longer pool
                // simply means it takes longer to come back round to a phrasing. That is the whole
                // mechanism behind "a Slam does not read like a J30" - see `pool`.
                pooledLevel[pick('level', g.last, pooledLevel.length)](names[w])
              : pooledBreak[pick('break', g.last, pooledBreak.length)](names[w])
      // "She" is safe here and only here: the sentence it follows names her and names nobody
      // else, and the tour is women's (JUNIOR_TOUR = 'wta'; the cohort's given-name pool is
      // female). Naming her twice in two short sentences reads like a machine.
      //
      // ⚠ AND IT IS DROPPED AT THE PEAK, which is the second half of the escalation ladder's rule.
      // This clause is a FORWARD LOOK - what the next game is now - and the top of a match is where
      // real commentary stops looking ahead and stays with the ball that just landed
      // (commentary-lexicon.md §5.3: tier 4 "slows down. Shorter sentences."). It is glued to the
      // claim rather than passed as its own clause, so the budget alone could never cut it.
      const forward = g.gamesAfter[w] === 5 && g.gamesAfter[loser] <= 4
      const tail = forward && budget !== PEAK_MAX_CHARS ? line(cp`She serves for the set next.`) : null
      push(g.last, 'break', LEAD.break, clausesUpTo(budget, tail ? joinLines([base, tail]) : base, manner()), undefined, gameMoved)
      continue
    }

    // A HOLD, told only when it meant something. Three licences, biggest first - and note that
    // "serving to stay in the set" is NOT one of them: it fires 2-3 times in any set that reaches
    // 5-4, which turned the log into a drum. Facing an actual set or match point and surviving it
    // is the same drama, one third as often, and it is the thing a person actually retells.
    const base: Line | null = g.mpFaced[w]
      ? savesMatchPoint(names[w], g.mpFaced[w])
      : g.spFaced[w]
        ? savesSetPoint(names[w], g.spFaced[w])
        : // Love-forty down and held = exactly three break points and five straight points; a
          // longer deuce war saved MORE than three, and then the count is the better line.
          g.loveForty[w] && g.bpFaced === 3
          ? line(cp`${names[w]} holds from love-forty down.`)
          : g.bpFaced >= bars.saves
            ? // The one repeated hold framing, so it is the one that gets the occasion's extra
              // moulds. The other three are earned by a specific score and say the specific thing.
              // ⭐ ROUND-23 #4: `bars.saves` is 2 up to the WTA 250 - `SAVES_MIN`, exactly as before -
              // and 1 from the 500 up, which is the single largest source of new rows at the top of
              // the tour (measured: 1.40 more holds a match).
              pooledHoldSave[pick('hold', g.last, pooledHoldSave.length)](names[w], g.bpFaced)
            : null
    if (!base) continue
    push(g.last, 'hold', LEAD.held, clausesUpTo(budget, base, manner()), undefined, gameMoved)
  }

  // --- game runs: the longest run of >= GAMES_MIN consecutive games in each set ---------------
  // Round 16 item 11, and the research's own example of a fact the log could not state: a 6-1 set is
  // made entirely of a run of games, and nothing here ever said so. A POINT streak lives inside one
  // or two games; this is the set itself running away, which is a different thing and reads as one.
  //
  // Anchored to the last point of the run's last game, and the key cut is asked the same question
  // every non-structural beat is asked: did the match MOVE across the run's own span.
  {
    const best = new Map<number, { side: Side; len: number; from: number; last: number }>()
    let side: Side | null = null
    let len = 0
    let firstPoint = 0
    for (const g of s.games) {
      if (g.winner === side) len++
      else {
        side = g.winner
        len = 1
        firstPoint = g.last
      }
      // A run is claimed for the set its LAST game sits in, so a run that straddles a set break is
      // told once, where it finished. `firstPoint` is the last point of the run's FIRST game, which
      // is the point just before the run began doing anything - exactly `swing`'s `from`.
      if (len < GAMES_MIN) continue
      const cur = best.get(g.set)
      if (!cur || len > cur.len) best.set(g.set, { side, len, from: firstPoint, last: g.last })
    }
    // ⚠ THE BARE HASH, NOT THE ROTOR, for the same reason the rotor's own note gives: these are
    // pushed outside the chronological per-game loop, so "what was just said" would be the wrong
    // neighbour. The pool still grows with the occasion.
    const pooledGames = pool(storey, GAMES_LINES, GAMES_FROM_3, GAMES_FROM_4)
    for (const r of best.values()) {
      push(
        r.last,
        'games',
        LEAD.run,
        pooledGames[variant(r.last, pooledGames.length)](Num(r.len), names[r.side]),
        undefined,
        swing(r.from, r.last) >= KEY_SWING,
      )
    }
  }

  // --- the long game: the deuce war, one per set (round 23 item 4) ---------------------------
  // See THE LONG GAME above for what this may claim and why it is anchored where it is. One per
  // set, the LONGEST - the same discipline the streak and rally beats keep, so a set's best moment
  // is the one that gets told and the second-best stays quiet. Silent below the professional rungs
  // (`bars.deuce === 0`), which is what keeps every existing caller's log byte-identical.
  //
  // ⚠ THE KEY CUT ASKS THE SAME QUESTION IT ASKS OF EVERY NON-STRUCTURAL BEAT: did the match move
  // across the span this beat describes - here the game, from the point before it began to the last
  // deuce. A deuce war on serve at 1-0 is a long game and nothing more; one at 5-5 in a decider is
  // the set, and `swing` is what tells them apart.
  if (bars.deuce > 0) {
    const best = new Map<number, { deuces: number; from: number; at: number; server: Side }>()
    let prevLast = 0
    for (const g of s.games) {
      const from = prevLast
      prevLast = g.last
      if (g.deuceAt.length < bars.deuce) continue
      const cur = best.get(g.set)
      if (cur && cur.deuces >= g.deuceAt.length) continue
      best.set(g.set, {
        deuces: g.deuceAt.length,
        from,
        at: g.deuceAt[g.deuceAt.length - 1],
        server: g.server,
      })
    }
    for (const d of best.values()) {
      push(
        d.at,
        'deuce',
        LEAD.deuce,
        // The bare hash rather than the rotor, for the reason `room` gives: these are pushed outside
        // the chronological per-game loop, so "what was just said" would be the wrong neighbour.
        DEUCE_LINES[variant(d.at, DEUCE_LINES.length)](Num(d.deuces), names[d.server]),
        undefined,
        swing(d.from, d.at) >= KEY_SWING,
      )
    }
  }

  // --- streaks: the longest run of >= STREAK_MIN points in each set, at the point it ended ----
  {
    const best = new Map<number, Run>()
    for (const r of runs(points)) {
      // ⭐ ROUND-23 #4: `bars.streak` is STREAK_MIN up to the WTA 500 and 5 from the 1000 up.
      if (r.len < bars.streak) continue
      const setIdx = s.setOf[r.end] ?? 0
      const cur = best.get(setIdx)
      if (!cur || r.len > cur.len) best.set(setIdx, r)
    }
    const pooledStreak = pool(storey, STREAK_LINES, STREAK_FROM_3, STREAK_FROM_4)
    for (const r of best.values()) {
      // THE RUN's own span, not the point it ended on - see THE KEY CUT for the measurement that
      // sent this back: six points in a row move the match a long way and no one of them much.
      push(
        r.end,
        'streak',
        LEAD.streak,
        pooledStreak[variant(r.end, pooledStreak.length)](Num(r.len), names[r.side]),
        undefined,
        swing(r.end - r.len, r.end) >= KEY_SWING,
      )
    }
  }

  // --- rallies: the longest >= RALLY_MIN shot rally ending in a winner, one per set ----------
  // ⭐ ROUND-23 #4: `bars.rally` is RALLY_MIN everywhere but a major, and `bars.ralliesPerSet` is 1
  // everywhere but a major - the one rung where the per-set cap lifts, to the two longest. See BARS.
  {
    const best = new Map<number, { shots: number; index: number }[]>()
    for (let i = 0; i < points.length; i++) {
      const shots = points[i].rally.shots
      const last = shots[shots.length - 1]
      if (shots.length < bars.rally || last?.result !== 'winner') continue
      const setIdx = s.setOf[i] ?? 0
      // Longest first, then cut to the cap - so a set's second row is genuinely its second-best
      // rally rather than whichever one happened to come along after the first.
      const kept = best.get(setIdx) ?? []
      kept.push({ shots: shots.length, index: i })
      kept.sort((x, y) => y.shots - x.shots || x.index - y.index)
      best.set(setIdx, kept.slice(0, bars.ralliesPerSet))
    }
    for (const r of [...best.values()].flat()) {
      const shots = points[r.index].rally.shots
      const last = shots[shots.length - 1]
      push(
        r.index,
        'rally',
        LEAD.rally,
        line(cp`${Num(r.shots)} shots, and ${names[last.by]} puts it away ${rallyPhrase(String(last.direction))}.`),
        undefined,
        swing(r.index - 1, r.index) >= KEY_SWING,
      )
    }
  }

  // --- the coach, if his family paid to bring him -------------------------------------------
  // See THE COACH IS IN THE CORNER above for what this may claim and why it lives at a set break.
  // At most one beat per completed set after the first, so at most two in the longest match this
  // engine plays - and `keyMoment: false`, because the 'key' cut is the tennis and he is not it.
  if (coach) {
    for (const g of s.games) {
      if (!g.setEnd) continue
      // The first point of the set that FOLLOWS this one. A set that ended the match has no next
      // point, and the match beat is already sitting on it - so this walks off the end and stops.
      const next = g.last + 1
      if (next > lastIndex) continue
      const heroTookIt = g.winner === coach.side
      const lines = heroTookIt ? COACH_AFTER_WIN : COACH_AFTER_LOSS
      push(
        next,
        'coach',
        LEAD.corner,
        // The bare hash rather than the rotor, for the reason `room` gives: these are pushed outside
        // the chronological per-game loop, so "what was just said" would be the wrong neighbour.
        lines[variant(next, lines.length)](names[coach.side]),
        undefined,
        false,
      )
    }
  }

  // --- the booth, if the engine decided it airs ----------------------------------------------
  // See THE BOOTH TOUCHES HER PRIVATE LIFE above for what this may claim and why it is a changeover.
  // ONE beat per match, `keyMoment: false` (the 'key' cut is the tennis and this is not it), and the
  // wording comes off `variant` – no draw, here or anywhere in this file.
  if (privateLife) {
    // THE CHANGEOVERS INSIDE A SET: ends change after the first, third, fifth game, so the anchor is
    // the first point of the game that follows an ODD game total. ⚠ SET BREAKS ARE EXCLUDED, and
    // that is the coach's beat keeping its own anchor: two off-court beats competing for one point
    // would cost one of them a row, and this one cannot afford to lose it (the engine has already
    // spent the fact – see PRIORITY's note).
    const taken = new Set(cands.map((c) => c.pointIndex))
    for (const g of s.games) {
      if (g.setEnd) continue
      if ((g.gamesAfter[0] + g.gamesAfter[1]) % 2 !== 1) continue
      const next = g.last + 1
      if (next > lastIndex) continue
      // ⚠⚠ THE FIRST FREE ONE, AND THE «FREE» IS THE POINT. `PRIORITY` resolves a collision by
      // dropping the smaller beat, and a dropped booth beat is a fact that was stamped as aired,
      // charged to her spirit, and then never said out loud – the one failure this channel cannot
      // have. So it declines the contest instead of losing it: it takes a changeover the tennis left
      // alone. A match whose every changeover is spoken for stays silent, which is the honest
      // outcome of a log that had something better to say at every one of them.
      if (taken.has(next)) continue
      const lines = boothLines(privateLife)
      push(
        next,
        'booth',
        LEAD.booth,
        // The bare hash rather than the rotor, for the reason `room` and the coach's beat both give:
        // this is pushed outside the chronological per-game loop, so "what was just said" would be
        // the wrong neighbour.
        lines[variant(next, lines.length)](names[privateLife.side]),
        undefined,
        false,
      )
      break
    }
  }

  // --- ⭐⭐⭐ v86 – THE LINE, IF THE ENGINE LICENSED IT -------------------------------------------
  //
  // The same changeover anchor and the same declining-rather-than-losing rule as the private-life
  // beat directly above, and for the same reason. ⚠ TWO DIFFERENCES, both deliberate:
  //
  //   · IT YIELDS TO THE PRIVATE-LIFE BEAT. `taken` is re-read after that block has pushed, so a
  //     week where the booth is already spending a changeover on «there is somebody» does not spend a
  //     second one on her mother. Two off-court beats in one match is the noise the channel's own
  //     «one row per week, not per event» law exists to refuse.
  //   · NOTHING IS STAMPED. The private-life fact is spent once and for ever; a lineage is TRUE FOR
  //     EVER, so this beat has no once-ness and no cooldown of its own – the big-stage licence is the
  //     rarity, exactly as it is for the mention above.
  if (lineage) {
    const taken = new Set(cands.map((c) => c.pointIndex))
    for (const g of s.games) {
      if (g.setEnd) continue
      if ((g.gamesAfter[0] + g.gamesAfter[1]) % 2 !== 1) continue
      const next = g.last + 1
      if (next > lastIndex) continue
      if (taken.has(next)) continue
      const lines = boothLineageLines(lineage)
      push(next, 'booth', LEAD.booth, lines[variant(next, lines.length)](names[lineage.side]), undefined, false)
      break
    }
  }

  // --- ⭐ ROUND 53 · STEP 6 – THE RECORD, IN THE BOOTH ---------------------------------------------
  //
  // At most ONE remark per match, at a changeover the tennis left alone, on the declining-rather-than-
  // losing rule of the two booth beats above, and read AFTER them so it yields to both (`taken` is
  // re-read): three off-court beats in one match is the noise the channel's «one row per week» law
  // refuses. The remark is chosen among the lines whose PREDICATE holds of the record (`viz/rivalry.ts`),
  // by the same bare `variant` hash everything else here uses – no draw, here or anywhere in this file.
  // A record no line fits (a single win, a first meeting that went the long way round) says nothing,
  // which is the honest outcome. The pre-match line is the preview's (`buildPreview`), not this log's.
  if (rivalry) {
    const fits = rivalryInLines(rivalry.record)
    if (fits.length > 0) {
      const taken = new Set(cands.map((c) => c.pointIndex))
      for (const g of s.games) {
        if (g.setEnd) continue
        if ((g.gamesAfter[0] + g.gamesAfter[1]) % 2 !== 1) continue
        const next = g.last + 1
        if (next > lastIndex) continue
        if (taken.has(next)) continue
        const said = fits[variant(next, fits.length)].say(names[rivalry.side], names[rivalry.side === 0 ? 1 : 0], rivalry.record)
        push(next, 'booth', LEAD.booth, said, undefined, false)
        break
      }
    }
  }

  // --- ⭐ r53 step 11 – THE RAIN, IN THE BOOTH ----------------------------------------------------
  //
  // The owner (21.10): «"дождь: пауза" – просто в форме комментария, мы же не будем игру
  // останавливать… Можно обыграть комментатором, как было в фильмах». The match is NOT paused – the
  // point loop never hears of this – so the pause lives in two remarks at changeovers the tennis and
  // the three beats above left alone (`taken` re-read, the declining-rather-than-losing rule): the
  // first free one in the first half of the match, and the first free one after it in the second
  // half. A match too short or too full for a second says one, which is honest. No draw. DRAFT.
  const picks = weatherLinePicks(weather?.linePick ?? 0)
  const halves: [number, number][] = [
    [0, Math.floor(lastIndex / 2)],
    [Math.floor(lastIndex / 2) + 1, lastIndex],
  ]
  /** The first odd-game changeover in [lo, hi] that no beat holds yet (`taken` re-read on every call,
   *  so a later remark never lands on an earlier one), or -1. */
  const firstFreeChangeover = (lo: number, hi: number): number => {
    const taken = new Set(cands.map((c) => c.pointIndex))
    for (const g of s.games) {
      if (g.setEnd) continue
      if ((g.gamesAfter[0] + g.gamesAfter[1]) % 2 !== 1) continue
      const next = g.last + 1
      if (next < lo || next > hi || next > lastIndex) continue
      if (taken.has(next)) continue
      return next
    }
    return -1
  }
  const say = (at: number, said: Line): void => {
    if (at >= 0) push(at, 'booth', LEAD.booth, said, undefined, false)
  }
  if (weather?.rain === 'falling') {
    // the first remark is light (`RAIN_IN_PLAY[0]`) or heavy by the day's pick; the second is the
    // court drying out, which only a match long enough to have a second half says
    halves.forEach(([lo, hi], i) => {
      say(firstFreeChangeover(lo, hi), i === 0 && picks.rainRemark === 1 ? RAIN_HEAVY_IN_PLAY : RAIN_IN_PLAY[i])
    })
  }

  // --- ⭐ r53 W3 – THE REST OF THE WEATHER, IN THE BOOTH ------------------------------------------
  //
  // The owner (22.10): heat and wind had no remarks and the rain had two. ONE remark each, at a free
  // changeover (the rain, placed first, wins a contested one; then the wind; then the heat – the
  // order of the calls below, each reading `taken` afresh). The rain still to come speaks in the
  // first half and, if the match runs on and stays dry, once more in the second; the wind in the
  // first; the heat late. The variant is the day's pick (`weatherLinePicks`), the same number the
  // preview's notes use, so the booth never has a draw of its own. DRAFT.
  if (weather?.rain === 'possible') {
    say(firstFreeChangeover(halves[0][0], halves[0][1]), RAIN_POSSIBLE_IN_PLAY[picks.rainRemark])
    say(firstFreeChangeover(halves[1][0], halves[1][1]), RAIN_HELD_OFF_IN_PLAY)
  }
  if (weather && weather.wind !== 'none') {
    const pool = weather.wind === 'strong' ? WIND_STRONG_IN_PLAY : WIND_FRESH_IN_PLAY
    say(firstFreeChangeover(halves[0][0], halves[0][1]), pool[picks.windRemark])
  }
  if (weather && weather.temperatureC >= 30) {
    say(firstFreeChangeover(halves[1][0], halves[1][1]), HEAT_IN_PLAY[picks.heatRemark])
  }

  // --- resolve: one beat per point, biggest wins; then chronological -------------------------
  const byPoint = new Map<number, Candidate>()
  for (const c of cands) {
    const cur = byPoint.get(c.pointIndex)
    if (!cur || c.priority < cur.priority) byPoint.set(c.pointIndex, c)
  }
  return [...byPoint.values()]
    .sort((x, y) => x.pointIndex - y.pointIndex)
    .map(({ priority: _priority, ...beat }) => beat)
}
