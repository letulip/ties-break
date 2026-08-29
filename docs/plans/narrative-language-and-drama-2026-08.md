---
type: plan
status: draft
area: narrative
canonical: false
last-reviewed: 2026-08-29
---

# The language around the match – a whole-career narrative and drama programme

## Status and relationship to the existing design

This plan records the owner's 29.08 direction: film research must not stop at match commentary.
Ties Break should improve the language of the whole life around tennis – notes, observations,
birthdays, school, college, travel, injuries, money, coaches, sponsors, adult relationships,
burnout, moral choices and endings – so one career feels like a family accumulating a history.

This is a **narrative programme**, not a new delivery priority. The only ordering authority remains
[now / next / later](../now-next-later.md). It builds on, and does not replace:

- the current speaker and age-distance rules in the [human-voice guide](../design/human-voice-guide.md);
- the first implemented language pass and its [follow-on proposals](human-language-proposals-2026-08-19.md);
- the mechanics and dependency order in [the private-life design](the-private-life.md) and its
  [build plan](the-private-life-build.md);
- the match-language evidence in the [commentary lexicon](../research/commentary-lexicon.md) and
  [Round 16 commentary spec](../specs/round16-commentary.md).

The implementation boundary is important. The runtime already knows about school, college,
matches, travel, money, injuries, coaches, sponsors, birthdays, diary facts and endings. It does
**not** yet contain `spirit`, the parent-child `bond`, burnout or a private-life relationship. Copy
may deepen the first group now. It must not pretend to observe the second group before the state
exists.

## 1. The proposition

The game should not merely report what happened. It should notice what the career is doing to this
family.

The dramatic unit is therefore not “a colourful sentence”. It is a fact travelling through a
relationship:

1. something happens to her;
2. the parent learns about it – perhaps late or incompletely;
3. the parent interprets what they can see;
4. the player responds as the parent;
5. she makes her own decision;
6. the response has an immediate and sometimes delayed consequence;
7. a later scene remembers it.

Done well, the game will not feel as though it periodically emits human-like notes. It will feel as
though this particular family has shared ten or twenty imperfect years.

### Goals

- Give every authored surface a distinct speaker, knowledge boundary and job.
- Replace summaries with concrete observations, behaviour, objects, friction and subtext.
- Let drama emerge from existing mechanics colliding, not from a detached soap-opera event table.
- Make moral choices understandable on both sides and meaningful over time.
- Give relationships, burnout and recovery persistent memory once their mechanics exist.
- Use film language for pacing, reversal, silence and callbacks while keeping every line original.
- Preserve determinism, offline play, short mobile layouts and the match/presentation boundary.

### Non-goals

- Copying, lightly rewriting or hiding recognisable film dialogue.
- Making every week speak, every loss profound or every choice a moral examination.
- A universal `humanize(text)` helper, synonym spinner or runtime LLM.
- Letting the parent choose the daughter's partner, marriage, pregnancy or private decision.
- Adding residence, relationship or mental-health state only to license decorative prose.
- Replacing precise money, medical, eligibility or destructive-action copy with literary language.

## 2. What film references are for

Films are a reference library for **dramatic grammar**. Tennis reporting, rules and the generated
match record remain the authority for tennis facts.

| Reference | Useful grammar | Application in Ties Break | What not to borrow |
| --- | --- | --- | --- |
| [*Wimbledon*](https://www.universalpicturesathome.com/movies/wimbledon) ([unofficial transcript supplied by the owner](http://www.script-o-rama.com/movie_scripts/w/wimbledon-script-transcript-kirsten-dunst.html)) | a declining career, fear of the life after tennis, hotels and airports, friend/opponent tension, romance versus focus, family and media seeing different stories | retirement pressure, tour loneliness, public success beside private uncertainty, agents and press returning when results do | dialogue, character equivalents, the film's exact romance or tournament plot |
| [*Challengers*](https://www.tennis.com/news/articles/new-movie-challengers-asks-where-does-tennis-take-us) | tennis as communication; present action carrying an old relationship; motifs returning with altered meaning | callbacks to an earlier decision, the same shot or object meaning something different years later, match text carrying personal history only where evidence permits | recreating its triangle, chronology or signature exchanges |
| [*Untold: Breaking Point*](https://www.netflix.com/title/81026434) | pressure and anxiety cannot be reduced to a loss streak; a public performer may fail privately before the result explains it | progressive burnout signals, professional help, recovery that is not a button or instant stat refill | diagnosing a character from one behaviour or using a real player's crisis as flavour |
| [*Borg vs McEnroe*](https://subslikescript.com/movie/Borg_vs_McEnroe-5727282) | ritual under pressure, public persona versus private strain, expectation as an antagonist | recurring preparation details, coach/media/parent voices disagreeing honestly about the same observable week, fame framing the player too simply | copying the film's rituals or family incidents, turning temperament into a stereotype, or inventing thoughts during matches |
| [*Strokes of Genius*](https://subslikescript.com/movie/Strokes_of_Genius-8638420) | rivalry as development rather than hatred; solitude during play; a result gaining meaning later | rival memory, delayed interpretation, home as an adult anchor, recovery and retirement notes that do not force an instant lesson | converting real-player testimony into fictional biography or equating playing style with personality |
| [*The Royal Tenenbaums*](https://subslikescript.com/movie/The_Royal_Tenenbaums-265666) | precise objects carrying family memory, childhood roles persisting into adulthood, understated humour and incomplete repair | career-long motifs, prodigy aftermath, partial family repair and a life after tennis | its dialogue, eccentric authorial voice, family plot, or sensitive material used as dramatic decoration |
| [*Battle of the Sexes*](https://www.cliohistory.org/about/cliodocumentaryfilms/battleofsexes) | a match carrying institutional, economic and identity stakes outside the court | later fame, sponsorship, press obligations and unequal expectations changing what a result means | importing the historical figures or conflict as fictional decoration |
| [*King Richard*](https://www.tennis.com/news/articles/king-richard-movie-review-will-smith-serena-venus-williams) | parental love, ambition and control coexist; family members can want compatible ends for incompatible reasons | the parent can make a harmful choice for an intelligible reason; the daughter gradually claims the career | making the player a version of a real parent or treating control as proof of love |
| [*Break Point*](https://media.netflix.com/en/only-on-netflix/81569920) | the tour as work: repetition, travel, team dependence, uncertainty and ordinary weeks between highlights | adult-career texture, team voices, ranking pressure and the cost of staying on tour | real-player anecdotes presented as fictional events |

Ideas, structures, factual tennis vocabulary and themes may inspire original work. Recognisable
expression remains somebody else's. Every production line must be newly written, and no hidden
reference should require the player to recognise its source for the scene to work.

### 2.1 Source quality and limits

The three owner-supplied pages reviewed on 29.08 are subtitle-derived transcripts, not verified
production screenplays. They are strong enough to study finished-film rhythm, repeated motifs,
scene order and the contrast between spoken voices. They are weak evidence for stage direction,
speaker attribution and historical fact: subtitle lines can be merged, mistimed or assigned only
by inference. Accordingly:

- use them as evidence for dramatic patterns, never as a quotation bank;
- do not treat a docudrama scene or documentary edit as proof of a real event or motive;
- cross-check any tennis or biographical claim that would become game fact;
- keep all examples and production copy original;
- do not reproduce real players, branded tournaments or recognisable scene sequences.

### 2.2 Transcript review – *Borg vs McEnroe*

The useful subject is not an “ice versus fire” character pair. It is the machinery required to
keep those public labels intact while both people are under pressure.

| observed device | useful lesson for Ties Break | boundary |
| --- | --- | --- |
| Media repeatedly reduces two complicated players to a clean hero/villain contrast. | A future fame layer may carry a `publicFrame` that differs from the daughter's actual record and relationships. Media, parent and coach can therefore describe the same week differently. | Do not let a headline become a hidden personality fact or a moral score. |
| The defending champion's calm is maintained through preparation rituals, familiar places and exact equipment routines. | Repeated objects and routines can establish normality cheaply. A missing towel, reordered bag or unfamiliar room can then carry pressure without an adjective announcing it. | Do not copy the film's specific catalogue of rituals or imply that every routine is pathology. |
| Tiny disruptions expose more than a generic “nervous” line. | Author a baseline detail first and change it later. Narrative value comes from continuity across weeks, not from a bigger pool of one-off anxiety synonyms. | A changed routine is an observation, not a diagnosis. |
| Public success sits beside a desire to be ordinary and inaccessible to the crowd. | Adult fame scenes should contrast public obligations with private spaces: a hotel door, a quiet meal, an unanswered phone or a familiar local place. | Do not claim a private wish unless she says it or the parent has a believable route to know. |
| The press and commercial team package behaviour, photographs and rivalry for sale. | Sponsorship, publicity and moral choices can conflict without making either side cartoonish: income, privacy, reputation and calendar time are separate consequences. | Publicity must not reveal engine-private facts merely because they are dramatically convenient. |
| A child seeks approval while the standard for approval keeps moving. | Parent choices can leave a durable memory even when the parent believes they are motivating her. A later callback can expose the difference between intent and effect. | Use an original family situation; do not recreate the film's grades or approval exchange. |
| Friends are also opponents, and practical misunderstandings strain trust before repair. | Rival/friend state should permit help, envy, awkwardness and competition at once. Repair should require later behaviour, not one apology card. | Do not turn every rival into a betrayal plot. |
| The final aftermath is bodily, brief and awkward rather than a closing speech. | Important matches may end with silence, a small action or one restrained line. The diary can interpret later rather than explaining the meaning courtside. | Do not withhold score, injury or decision facts that the player needs. |

The match language supplies useful rhythm around serve direction, return pressure, break points,
new balls, set recovery and tiebreaks. It also demonstrates two traps: excessive combat metaphor
and commentators claiming to know a player's mind. Ties Break should take the score context and
selectivity, not the unsupported psychology.

### 2.3 Transcript review – *Strokes of Genius*

This source makes rivalry valuable as a relationship across time. The opponent is not merely the
next difficulty modifier; she can become a measuring stick, source of motivation and eventually a
keeper of shared history.

| observed device | useful lesson for Ties Break | boundary |
| --- | --- | --- |
| Contrasting styles invite simple “artist” and “worker” archetypes. | Media can assign a reductive frame while the engine retains nuanced skills, choices and match evidence. | Never infer temperament, morality or effort from play style. |
| Rivals learn each other deeply and force adaptation without needing hatred. | A stable rival record can license preparation notes, tactical callbacks and recognition years later. | A rival needs repeated evidence before the game declares a defining rivalry. |
| Tennis remains solitary at the moment of play; the player must solve the match herself. | Match and between-set copy should preserve the daughter's agency. The parent and coach can prepare or observe, but cannot narrate every correction as their intervention. | Do not use “alone” to erase the real team or family contribution. |
| Defending a record creates a different pressure from chasing it. | Tournament previews and diary lines should distinguish expectation pressure from underdog opportunity even when the numeric stakes are similar. | Pressure is context, not a deterministic result penalty by itself. |
| Home, family and familiar community remain an adult anchor. | Independent life after 22 should mean a different knowledge route, not automatic estrangement. Calls, visits and a chosen home base can sustain warmth without restoring parental omniscience. | Do not invent residence state merely to license prose; wait for a real mechanic or an established event route. |
| The meaning of a severe loss arrives weeks later rather than in the handshake. | Important beats need an optional delayed echo. Store the fact and consequence, then make later interpretation eligible without forcing an immediate moral. | Do not persist rendered prose; preserve the structured event and choose fresh licensed wording. |
| Loss of motivation is more alarming than an isolated loss. | Burnout escalation should include sustained indifference to entering, preparing for or caring about results. | One quiet reaction or skipped event is not sufficient evidence for burnout. |
| After competition, compassion and later companionship can resume. | Rivalry can survive retirement and contribute to ending synthesis. A final callback may be warm without rewriting years of competition as friendship. | Do not guarantee reconciliation or make it a reward for winning. |

The long match sequence also earns drama through interruptions, lost opportunities, changing light,
score pressure and occasional refusal to explain. That supports selective silence in the text match.
Silence must sit beside, not replace, the exact score and mechanically important facts.

### 2.4 Transcript review – *The Royal Tenenbaums*

This is not a tennis-realism source. Its value is structural: how a family remembers a prodigy,
how repeated objects compress years, and how adults fail to escape roles assigned in childhood.

| observed device | useful lesson for Ties Break | boundary |
| --- | --- | --- |
| Deadpan chapter-like narration compresses long periods into precise facts and objects. | Use this economy for milestones, time jumps and endings. One exact object can carry more history than a paragraph of generalized warmth. | The film's eccentric narrator voice would overwhelm ordinary weekly diary copy; do not imitate it. |
| A childhood prodigy identity survives after the career has stalled. | Later-career scenes should ask who she is when performance no longer organizes every day, and whether the parent can update their view of her. | Do not treat early success as a destiny or adult difficulty as deserved collapse. |
| A disastrous match is publicly attributed to a private family cause. | This is a counterexample for Ties Break: live match copy may describe errors and visible conduct, while relationship interpretation belongs in a separately licensed later scene. | The match writer must never expose or infer a breakup, bond state or family conflict. |
| Family members retain different and incomplete versions of the same history. | Persistent decisions need `happenedWeek`, `knownWeek` and viewpoint-aware callbacks. Correction can itself become a dramatic beat. | The engine's omniscient record is not any speaker's knowledge. |
| Small possessions recur with altered meaning. | Candidate motifs include a spare key, old accreditation, racket bag, ice pack, charger, birthday object or travel photograph. Establish first; echo later. | Do not add a generic symbol engine or persist a `motifId` until a second real callback proves the need. |
| Humour comes from understatement, mismatch and flawed behaviour rather than a punchline. | Warm notes should let the situation be funny: practical details, affectionate friction and what goes unsaid. | A synonym spinner cannot create this; avoid joke endings attached to every note. |
| Repair is partial and behavioural. People show up, notice details and accept responsibility over time. | `bond` recovery should be a trajectory supported by several actions. One apology can begin repair but cannot reset the relationship. | Do not collapse a complex parent into a good/bad meter. |
| Life after the old role gives the ending its final movement. | Retirement should show a next identity or ordinary purpose, not stop at the final ranking and trophy count. | The specific post-career outcome must follow player history and shipped mechanics, not the film's ending. |

The film also contains self-harm, addiction and severe family crisis. None of those should be mined
for colour, surprise or “mature” atmosphere. Adding comparable material would require an explicit
product decision, sensitivity controls, specialist review, content warnings and a safer design
brief. It is outside this narrative-copy programme unless the owner deliberately opens that scope.

### 2.5 Cross-source design decisions

| combined finding | decision for the programme |
| --- | --- |
| Pressure is most convincing when it changes a familiar routine. | Establish stable preparation, travel or family details before authoring a disruption. Prefer an observable change to a mood adjective. |
| Public stories are simpler than private truth. | Keep media framing separate from match facts, family knowledge and future psychological state. Contradiction between voices is allowed when each voice is honestly licensed. |
| A rival is a long relationship, not a stat label. | Let repeated matches license memory, adaptation and later-life acknowledgement; do not require friendship or hostility. |
| Meaning often arrives after the event. | Add delayed echoes to structured beats: `happenedWeek`, `knownWeek`, an eligibility delay and a stable consequence. Do not force a lesson into the result screen. |
| Objects and rituals create continuity more efficiently than extra adjectives. | Audit existing facts for reusable objects first. A persisted motif earns its schema only when at least two later surfaces consume it. |
| The match has the narrowest knowledge licence. | It reports score and observable play. Private cause, moral interpretation and family response remain outside the match surface. |
| Repair and recovery are trajectories. | Several later actions must support repaired bond, recovered spirit or changed rivalry; no single popup restores them. |
| Adult independence is distance, not disappearance. | Preserve calls, visits and chosen disclosure after 22 while removing automatic household observation. |
| A career needs a life beyond its last match. | Ending synthesis should connect results to identity, relationships, remembered objects and the next ordinary role where mechanics license it. |

Original applications of these patterns, deliberately unrelated to the source dialogue:

> The bag was packed in the usual order. The spare grips were not.

> Same city, same hotel. She asked reception for a different room.

> She checked the draw for her own name, then for one other.

> Three weeks later, the loss had stopped looking like the same loss.

> The old accreditation still says PLAYER. The new one does not.

> For years we knew how to ask about tennis. Tuesday needed another question.

### 2.6 Research stop rule

These three transcripts, together with the existing *Wimbledon* review and tennis-language
research, are enough for the current backlog. They converge on the main unanswered design needs:
ritual disruption, public/private voice, rivalry memory, delayed meaning, partial repair and life
after tennis. More YouTube subtitles or outtakes are **not necessary now**.

Seek another film transcript only when a delivery slice has a named question the current sources do
not answer – for example, how a spouse with a separate career speaks during a schedule conflict.
Record the question before collecting the source. This prevents research from becoming a phrase
harvest or an open-ended substitute for testing generated careers.

## 3. One fact, several honest voices

The game needs multiple voices because the parent's diary cannot carry the entire life layer.

| Voice | Knows | Does | Must not do |
| --- | --- | --- | --- |
| Parent / diary | what was seen at home when young; later, calls, messages, visits, photographs and what she chose to say | notices, worries, jokes, misreads, remembers | diagnose, read her mind, observe an adult household without a route |
| Daughter | her boundary, request, decision and what she is ready to disclose | speaks directly at real reaction surfaces | become a tooltip for a hidden stat or ask the parent to choose her private life |
| Coach | practice and match evidence, schedule and fitness information legitimately shared | gives candid tennis observations and cautions | narrate romance, family motives or private emotion as fact |
| Partner | their own time, work, travel and family needs | becomes a second adult with a legitimate claim on the calendar | exist only as a morale buff/debuff or automatic villain |
| Psychologist | what she has disclosed in a professional relationship, mostly confidential | changes recovery and offers careful general guidance | report session content to the parent or perform a magical cure |
| Media | results, rankings, public appearances, rumours and its own incentives | simplifies, speculates and sometimes gets the public story wrong | expose private state merely because the engine knows it |
| Match writer | the generated match record and presentation annotations | describes observable play, score and evidence-backed motifs | influence the result, invent personality or explain private-life causes |
| Product/system | exact state and consequences the player must act on | states costs, dates, locks, medical facts and confirmations plainly | become poetic when precision is the job |

Every phrase family needs a declared speaker and a fact licence. “The engine knows” is not enough;
the speaker must have a believable route to know.

### Knowledge routes

The existing `DiaryLifeStage` should remain the one age-distance axis. New narrative facts should
add a small explicit route where it matters:

- `shared`: directly seen in the family routine;
- `told`: she said it on a call or in person;
- `message`: text or family chat;
- `photo`: a visible detail, never the unpictured context;
- `coach`: information the coach may legitimately share;
- `public`: draw, result, press or public post;
- `inferred`: the parent's labelled interpretation, never asserted as her inner truth;
- `unknown`: the event exists in the world but the parent has not learned it.

The route is not flavour. It decides which sentences are legal.

## 4. The dramatic beat

An important life event should unfold instead of arriving as one complete paragraph.

```text
PRIVATE FACT
  Something happened; the parent may not know yet.

CLUE
  A changed booking, short call, photograph, absence, object or observable behaviour.

INTERPRETATION
  The parent or coach offers only the reading their evidence supports.

REACTION
  The player chooses what the parent says or does – not what she decides.

CONSEQUENCE
  Spirit, bond, schedule, money or availability moves, if the mechanic licenses it.

ECHO
  A later note recalls the response through a detail rather than a scorecard.

CORRECTION
  The parent may eventually learn that the first interpretation was incomplete.
```

The complete structure is for consequential beats. Ordinary weeks may use only clue or echo. A
career made entirely of modal dialogs is not a life.

### Structured memory, not stored prose

Long-lived consequences need a small structured record. The exact shape belongs to the private-life
implementation, but the information contract is approximately:

```ts
interface NarrativeBeatRecord {
  kind: NarrativeBeatKind
  happenedWeek: number
  knownWeek: number | null
  knowledgeRoute: KnowledgeRoute | null
  parentReaction: ReactionId | null
  resolvedWeek: number | null
}
```

Current wording is then derived deterministically from the record, current life stage, bond band,
surrounding career facts and the speaker. Persist identity and consequence, not a generated sentence.
Existing historical event-text stability remains a separate compatibility requirement; do not
rewrite old saved strings in place.

## 5. Drama comes from collisions

Do not roll “dramatic week”. Let two honest systems demand incompatible things at once:

- a birthday during rehabilitation;
- exams before the tournament that could change the junior year;
- a breakup immediately before a major event;
- a final on the weekend of a family wedding;
- a sponsor shoot during a low-spirit period;
- a new relationship during the first independent seasons;
- a dangerous entry when the family is almost out of money;
- a college decision after the best season of her life;
- pregnancy just after a career-high ranking;
- bereavement while travel and withdrawal deadlines keep moving;
- retirement discussions after an unexpected title.

The implementation should compose existing facts rather than create a phrase for every Cartesian
combination. One beat is primary; a small collision clause carries the second fact, or the quieter
fact waits and becomes the next echo.

## 6. Moral choices without a morality quiz

There should be no universal good-parent score and no choice whose labels mean kind / neutral /
cruel. `Spirit` is what life is doing to her now. `Bond` is the relationship's slower memory. They
must remain separate for the reason already established in the private-life design.

A strong choice places two legitimate responsibilities in conflict:

- protect her health / respect her competitive choice;
- protect family finances / fund one more attempt;
- ask what is wrong / give her privacy;
- attend a personal event / honour a sponsor commitment;
- encourage time away / fear she will not return;
- tell the truth about her chances / offer comfort now;
- welcome a partner / worry about the effect on travel;
- support motherhood / privately grieve for the disappearing season;
- keep more family money / recognise that an adult daughter earned it.

The consequence should often be delayed and pattern-based. One awkward answer cannot define ten
years of parenting; repeatedly refusing to listen can. A response may improve the schedule and hurt
the bond, or cost money and protect it. If one answer dominates every axis, it is not a choice.

### Example: a relationship ends

Private fact: the attachment ended last week. The parent learns late.

First clue:

> She called from the airport and talked about luggage for six minutes.

Coach's licensed observation:

> Her preparation was late twice this week. I cut Friday short.

Possible reactions – intentionally not three moral labels:

- “Do you want me to come?” – immediate closeness, but may ignore her wish for space.
- “I’m here when you want to talk.” – respects privacy; she may hear distance in a strained bond.
- “We need to decide about next week.” – practical and perhaps necessary, but emotionally mistimed.

Later echo, once the parent is told:

> She finally used his name. Past tense.

Long-memory echo with a close bond:

> “You didn’t make me explain it.” She remembers that.

With a strained bond:

> “You asked about the tournament first.” She remembers that too.

All sample lines in this plan are original design examples, not proposed final copy.

## 7. Burnout is a trajectory, not an event card

Burnout must emerge from accumulated, understandable pressure. Candidate inputs already planned or
present include sustained training load, too few breaks, pushed knocks, repeated injuries, long
travel, sponsor obligations, low autonomy, relationship strain and low `spirit`. Results may be a
signal or consequence; a loss streak must not be its definition.

### Escalation ladder

| stage | what the world carries | what the parent may see | gameplay |
| --- | --- | --- | --- |
| 0 – ordinary fatigue | condition/load only | ordinary tiredness language | rest/training system already owns it |
| 1 – avoidance | pressure has accumulated; spirit below its usual band | subject changes, unopened calendar, delayed reply, shortened practice | warning through diary/coach; no diagnosis |
| 2 – disruption | sustained low spirit and affected routine | missed preparation, fewer entries considered, withdrawal from an optional obligation | reaction surface; break becomes a meaningful option |
| 3 – disclosure | she chooses or is forced to say something directly; sustained indifference may now accompany avoidance | “I don’t want to see a court this week.” or she no longer cares which events are entered | parent response; psychologist or time away can help |
| 4 – burnout | threshold and duration are mechanically satisfied | professional language may finally name it | recovery plan, possible pause or quit pressure |
| 5 – recovery | pressure removed; recovery curve in progress | uneven return, better weeks mixed with setbacks | psychologist shortens the curve; no instant refill |

Examples of escalation:

> She changed the subject when I mentioned January.

> The new season calendar is still unopened.

> Practice finished after forty minutes. The coach didn’t reschedule.

> She says she is tired. Not match tired.

> “I don’t want a lighter week. I want no tennis this week.”

Only the last stages should use a direct clinical or quasi-clinical term, and preferably through a
professional or her own words. The parent must not diagnose from a photograph.

### Recovery and the psychologist

Recovery must be visible over weeks and non-linear in presentation even if the underlying arithmetic
is simple. A psychologist earns a salary by shortening or softening the recovery curve, not by
printing confidential session notes or adding a permanent buff. The parent may know that an
appointment happened and observe later behaviour; the content of the session remains hers.

Burnout is not moral punishment for losing, choosing a partner or becoming a parent. It is a cost of
pressure and insufficient recovery, with sensitivity settings and careful wording. A run of losses
can still matter, but sustained detachment from winning, losing and preparing is a stronger late
signal than the results themselves.

## 8. Relationships and other adult-life beats

The [private-life plan](the-private-life.md) remains the mechanical authority and dependency order.
This programme adds the narrative contract around its steps.

### Someone exists

- `happenedWeek` and `knownWeek` must differ: a relationship can exist before the parent knows.
- Discovery should come through an ordinary clue more often than an announcement.
- The person needs at least a stable identity and `wants` before repeated scenes; a disposable
  “partner” label is a modifier, not a character.
- A relationship may lift baseline spirit but must also create time, travel and later schedule
  conflicts or it is only a buff slot.

### It ends

- The end belongs to her private life; the parent receives a clue and then perhaps disclosure.
- It affects `spirit` and recovery, not skill.
- The player's meaningful action is the response and practical support.
- Later copy remembers how the parent behaved, not only that the slot became empty.

### Marriage

- Marriage is not a relationship reward tier. It introduces a second adult with an opinion and
  legitimate needs around travel, home, money and time.
- The player does not approve the marriage. They respond to being told and to later conflicts.
- The spouse must not be written as the obstacle to “the real career”.

### Pregnancy and motherhood

- This is a career fork with months out, ranking consequences, a possible protected return and no
  guaranteed outcome – not a spirit event.
- The game must not frame pregnancy as injury, punishment, automatic retirement or automatic
  fulfilment.
- The owner must rule whether return, ending or both are supported before copy is commissioned.
- Language and mechanics require subject-matter review.

### A death in the family

- This is not an attachment transition and must not reuse breakup copy or arithmetic.
- It can reach the player-character as well as the daughter, which changes the product's emotional
  contract.
- It ships last, only with an off switch or equivalent sensitivity control, and after grief-specific
  review. A dramatic reference is not sufficient evidence for its design.

## 9. Whole-game language surface map

| surface | immediate editorial opportunity | future stateful opportunity |
| --- | --- | --- |
| Weekly diary / Home | more stage-specific quiet weeks, money pressure, travel aftermath, adult calls and visits | bond echoes, delayed private-life clues, burnout progression |
| Birthdays | collision-aware headings and outcomes; better memory of asked/given/time together | a birthday recalling earlier responses, partner/spouse presence, strained or close bond |
| School | specific routine, exams, negotiation and the cost of fitting tennis around childhood | autonomy friction and the first bond consequences |
| After school, under 22 | fewer household-child assumptions; more negotiation, work and self-direction | first direct opinions, relationship discovery, independent decisions |
| College | one postcard per lived year; calls, return, absence and changed routines | relationships and spirit continuing without the parent observing campus life |
| Independent 22+ | calls, messages, photographs, visits, scheduled family time | delayed knowledge, partner/spouse, burnout, private choices and long-memory callbacks |
| Injury / rehab | concrete objects and behaviour around the clinical truth | frustration, fear and recovery shaped by spirit and support |
| Coach | broader factual observations about preparation, schedule and patterns | strain warnings, without disclosing private information |
| Sponsors / media | less templated letters; public wording that has incentives | obligations colliding with private life; public story diverging from family knowledge |
| Money / shop | keep transaction copy exact; make consequences visible elsewhere | generosity/control conflicts and the adult daughter's own claim on earnings |
| Tournament preview | parent/coach anticipation separated clearly | private-life collision acknowledged only by a speaker who knows it |
| Text match | richer evidence-backed tennis motifs and cinematic pacing | rare callbacks to known career history, never causal mind-reading |
| Endings | connect the statistical epilogue to remembered objects and choices | relationship, burnout and family arc summarised from persistent records |

## 10. Original working examples across the career

These demonstrate the intended grammar; they are not an approved production catalogue.

### School

> The maths book came too. It spent most of Saturday under the racket bag.

> Breakfast at six. She called it morning only after the second bus.

> The cake waited until practice ended. So did we.

### Leaving school and college

> Last bell. On Monday the mornings are hers.

> She called from campus to ask where we keep the good tape. Some things travel badly.

> Two bags came home. The accent took another week.

### Independent life

> Sunday dinner moved to Tuesday. Her calendar won again.

> A photograph from rehab: three bands, one coffee, no patience.

> She sent the booking. Two names this time.

### Birthdays

> Twenty-four. We found a gap in her calendar.

> The parcel arrived before she did. She opened it on the call.

> A pause, then a very good thank-you.

### Injury and recovery

> The scan supplied the facts. The silence on the drive supplied the rest.

> She asked about the return date before she asked what it was.

> First morning without the brace. She left it by the door anyway.

### Money and sponsors

> We can afford the flight or the extra week with the coach. Not both.

> The sponsor called it an opportunity. Her calendar called it Thursday.

> Prize money in on Monday. The physio took most of it by Friday.

### Relationship and burnout

> She said “we” twice and changed the subject both times.

> One passenger again. She sent the booking without mentioning it.

> The rackets were packed. The tournament was not.

> We discussed the ranking. She asked whether I’d heard what she said.

### Later career and ending

> The young players ask for photographs now. She still checks the strings first.

> Retirement came up over coffee. Neither of us used the word twice.

> The last accreditation is still in the kitchen drawer.

## 11. The text match is one part of the programme

The existing match generator already understands selectivity, point importance, occasion and
surface vocabulary. Its next gain is structure rather than a synonym count:

1. sparse scorekeeper voice;
2. observable live-writer voice;
3. analyst callbacks licensed by detected motifs;
4. UI pacing – silence, score holds and compression around routine play;
5. deterministic presentation annotations for terms the record does not yet license.

Match text may acknowledge established public context – return match, final, known injury – but it
must not explain a missed forehand with a breakup, spirit or family conflict. Presentation consumes
the result and never changes it. The public explanation of the collapsing prodigy in *The Royal
Tenenbaums* is the explicit counterexample: visible errors belong to the match; their private cause
does not, even when a later family scene can establish it honestly.

## 12. Architecture: KISS, DRY and YAGNI

### Keep

- One shared `DiaryLifeStage`; do not scatter age comparisons through phrase pools.
- Small typed fact packets and explicit phrase licences.
- Purpose-scoped deterministic copy selection; never MAIN.
- The existing separation between simulation facts and presentation words.
- Silence as a valid result when no line has earned its place.

### Introduce only when the second real use exists

- One general reaction surface after birthday and the first life beat prove the common contract.
- One small narrative-beat record for persistent consequences.
- One knowledge-route type when at least two surfaces need delayed or mediated knowledge.
- One delayed-echo eligibility field when at least two shipped beats need later interpretation.
- One public-frame record only when fame or media play creates consequences outside prose.
- One motif analyser for match callbacks rather than more conditionals in the large commentary file.
- One persisted object or ritual motif only after two later callbacks prove it has behaviour.
- One development-only phrase preview/provenance tool shared by diary, birthdays and related pools.

### Avoid

- A universal prose engine. Each speaker has different facts and risks.
- One class per relationship event. The private-life plan's one attachment spine remains simpler.
- Persisting strings solely so the game can remember them.
- A mood adjective matrix multiplied across every event.
- Hidden random moral judgement.
- A visible bond number unless the owner reverses the established fog rule.
- Broad rewrites of diary or commentary before current behaviour and repetition are measured.

## 13. Delivery slices

The owner must pick a wave before any row becomes **Now**. Sizes are implementation plus editorial
effort, not calendar promises.

| slice | deliverable | dependency | size | backlog state |
| --- | --- | --- | --- | --- |
| N0 | this blueprint, backlog route, three-transcript review, cross-source decisions and source boundary | none | S | documented |
| N1 | current-fact corpus audit by surface, speaker, stage and knowledge route; repetition report from full careers | none | M | Next |
| N2 | development-only phrase preview/provenance tool: eligible lines, licence, speaker, length, duplicate openings | N1 defines the questions | S–M | Next |
| N3 | editorial wave over facts already shipped: diary, birthdays, school, college, adult life, injury, travel, sponsor and ending copy | N1; N2 strongly preferred | M–L | Next |
| N4 | cinematic text-match wave: current-data vocabulary, motif detection, pacing; annotation expansion is a separate sub-slice | independent of private life | M / L with annotations | Later |
| N5 | `spirit`, `bond` and one reaction surface | private-life build steps 1–2 | L | Next – owned by the private-life backlog, not duplicated here |
| N6 | relationship arrival, delayed discovery and relationship ending with recovery and callbacks | N5 | L | Next – private-life steps 3–4 |
| N7 | burnout escalation and psychologist recovery | N5; coordinate with N6 recovery mechanics | M–L | Later |
| N8 | marriage and spouse schedule voice | N6; owner rulings | L | Parked |
| N9 | pregnancy/motherhood career fork | N6; research and owner ruling | L | Parked |
| N10 | bereavement with sensitivity control | N5; grief-specific review and owner ruling | L | Parked |
| N11 | ending synthesis and long-memory callbacks across the complete life layer | the records it summarises | M | Later |

N5–N10 remain mechanically governed by the existing private-life documents. This plan governs how
their facts become scenes and how those scenes join the rest of the game's language.

## 14. Authoring and verification

### Before writing

1. Print every currently eligible line for representative facts at ages 14, 18, 22, 27 and 31.
2. Play or probe at least ten complete careers and record repeated lines by state and stage.
3. Mark each surface with speaker, fact source, knowledge route, maximum length and silence policy.
4. Identify the states that recur often enough to need twelve lines and rare states that need six.
5. Find repeated objects and routines already licensed by the record before proposing new state.

### For every new phrase family

- Unit-test that every factual claim has a licence and cannot appear outside it.
- Test life-stage and knowledge-route exclusions, especially 22+ household knowledge.
- Test deterministic selection and no MAIN draw movement.
- Test collisions: birthday + injury, travel + loss, sponsor + tournament, and later private-life
  combinations as they ship.
- Measure duplicate openings, identical sentence frames and repeat intervals.
- Mount-test any copy that can change phone layout or the last visible dialog action.
- Have a human editor read generated sequences, not a spreadsheet of isolated lines.

### Editorial review questions

- Could this exact speaker know it?
- Is the line evidence, interpretation or system fact, and is that distinction visible?
- Does it observe rather than summarize?
- Is it still true after a loss, bad financial week or strained relationship?
- Does a neighbouring line use the same opening and cadence?
- Is the humour inside the family situation rather than performed by the writer?
- Does the scene leave anything for the player to infer?
- Will a callback remain comprehensible years later without explaining the original scene again?
- Is silence stronger?

AI-detector scores are not an acceptance criterion. Repetition, contradiction, false knowledge and
editorial judgement are.

## 15. Risks

| risk | guardrail |
| --- | --- |
| Soap opera displaces the tennis simulation | make drama arise from system collisions; cap major beats; preserve quiet seasons |
| “Warm” copy obscures choices and money | keep product/system voice plain and render emotional consequences elsewhere |
| Parent becomes omniscient after 22 | life stage + explicit knowledge route + exclusion tests |
| Daughter becomes an asset with a mood stat | she decides; parent reacts; no player menu for her private decisions |
| One optimal moral answer | put two real responsibilities in conflict and split spirit/bond/money/schedule consequences |
| Burnout becomes punishment for losing | accumulate pressure/recovery facts; results alone never define it |
| Mental health becomes flavour | staged mechanics, professional review, careful language and sensitivity controls |
| Partner becomes buff, villain or reskinned coach | stable identity, wants, time and legitimate schedule conflicts |
| Phrase count grows while voice worsens | build the preview tool; expand only measured repetitive pools |
| Film homage becomes imitation | borrow structure and themes only; keep every line and character pattern original |
| Subtitle transcript is mistaken for a screenplay or factual source | use it for rhythm and motifs only; verify facts elsewhere and avoid inferred attribution |
| Sports mythology flattens personality into playing style | media may simplify; mechanics and trusted voices remain evidence-based |
| Sensitive film material becomes dramatic decoration | keep self-harm, addiction and severe crisis outside scope without an explicit decision, controls and specialist review |
| Narrative state bloats saves | persist only identity, decisions and consequences needed for later behaviour |

## 16. Owner rulings required before later slices

1. May bereavement be disabled independently, and what other sensitive content needs controls?
2. Does motherhood support return, ending or both?
3. How public may relationships become, and can media report an unconfirmed one?
4. When may the daughter speak directly rather than through the parent's account?
5. Are partners named and characterised, and what diversity/localisation policy governs them?
6. Does age 22 remain the narrative-distance boundary after playtesting, or should distance follow a
   future residence state?
7. How strongly may sustained low spirit affect results before the layer feels punitive?
8. Which moral conflicts belong in a launchable game, and which are optional mature-content layers?
9. Are self-harm, addiction and comparable severe crises explicitly excluded, or must a future
   separate sensitivity brief define them before any implementation?

## 17. Definition of success

The programme succeeds when:

- a player can distinguish parent, daughter, coach, media and system lines without their labels;
- a 14-, 19-, 24- and 31-year-old career cannot accidentally receive the same household voice;
- the game can be quiet for an ordinary week and precise in a consequential one;
- a later note can recall how the parent responded without replaying or explaining the old scene;
- burnout is foreseeable, recoverable and not reducible to losing;
- relationship choices change what the family remembers without letting the parent choose her life;
- the match, money and eligibility facts remain completely honest;
- ten generated careers feel related to the same game but not written from the same template;
- no runtime network generation, copyrighted dialogue or nondeterministic simulation is introduced.
