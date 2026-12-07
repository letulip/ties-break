---
type: plan
status: current
area: marketing
canonical: false
last-reviewed: 2026-10-12
---

# GameJolt content plan — October–December 2026

This is the working publishing plan for the
[Ties Break: Ace Parent GameJolt page](https://gamejolt.com/games/ties-break/1090357).
It turns the 12 October 2026 post audit into an eight-week schedule, reusable production rules,
and a place to record results. Check an item only when the post is live; replace working titles
with the published titles and links afterwards.

## Goal

Make the page feel like one continuing career rather than a catalogue of features. Each full
devlog should show one human conflict, one consequential choice, and the real simulation beneath
it. Short Wednesday posts should create recognition or curiosity and lead into Saturday's story.

The primary success signals are:

1. more readers returning from one post to the next;
2. more non-author comments and reactions;
3. more visits and followers on the game page;
4. a sustainable rhythm of two strong posts per week without manufacturing footage that the live
   game cannot reproduce.

## Baseline from the 12 October audit

- 18 published posts; mean 47.3 views and median 44 views.
- The strongest reach came from **When Rest Becomes Training** (96 views), **The Nine Years Before
  the Career Begins** (87), **Growing Up in Ties Break: One Career, Five Stages** (68), and **One
  Week, Two Futures** (65).
- **This Is Alice** reached only 22 views but produced the most conversation: 3 reactions and 7
  comments. Short character posts are therefore useful for intimacy, not necessarily reach.
- The current game page showed 5 views, 2 likes, and 1 follower. Post reach is not yet turning into
  enough page activity.
- The author account appeared to have reacted to the posts. Treat one reaction as a possible author
  baseline, and count top-level comments from other people separately from reply totals.
- Do not compare a one-day-old post with a post that has accumulated views for two months. Use
  age-matched 24-hour, 72-hour, and 7-day readings.

### What has worked

- A paradox or consequence in the title: winning while losing money, resting as training, starting
  a career years before professional tennis.
- One recognisable person moving through time or through two possible futures.
- Real values visible in the UI, especially when the numbers move before and after a choice.
- A clear sequence: **before → decision → consequence**.
- One simple closing question that a reader can answer without knowing the whole game.

### What has held posts back

- Feature summaries with no immediate personal conflict.
- Explaining several systems at once, especially economy posts with many rules and assets.
- A technical explanation before the reader has seen what is at stake.
- Preview text that promises a possibility instead of showing a specific event that happened.
- Broad questions with four or more possible directions. A binary or tightly framed question is
  easier to answer.

## Publishing rhythm

| Slot | Local time (WITA) | Purpose | Typical length |
| --- | --- | --- | --- |
| Wednesday | 21:30 | WIP, character beat, one comparison, or a teaser for the same week's story | 70–180 words; 8–20 s video or one strong image |
| Saturday | 20:00 | Full devlog with real gameplay evidence | 450–650 words; 30–45 s video |

The historical leaders were published around Saturday 20:00 and Wednesday 22:00 WITA. Content is
the stronger variable, so keep these slots stable for four weeks before changing them. If a second
time-window test is needed, use Sunday morning WITA for a US Saturday-evening audience, but change
only one variable at a time.

## Eight-week calendar

| Week | Wednesday companion | Saturday full devlog | Central contrast | Status |
| --- | --- | --- | --- | --- |
| 1 · 14/17 Oct | **She Remembers What You Said** | **The Game Learned to Understand a Relationship** | The same event inside a close and a distant parent–child relationship | [ ] WIP · [ ] full |
| 2 · 21/24 Oct | **Same Talent. One Different Choice.** | **Same Potential. Different Childhoods.** | One seed and potential, two prologues, two starting careers | [ ] WIP · [ ] full |
| 3 · 28/31 Oct | **Temperament Is Not a Debuff** | **A Psychologist Does Not Replace Her Personality** | Growth without erasing identity | [ ] WIP · [ ] full |
| 4 · 4/7 Nov | **Rich on Paper. Short on Cash.** | **The Family Owns $7 Million. The Bank Balance Is Empty.** | Assets, construction time, carrying cost, and liquidity | [ ] WIP · [ ] full |
| 5 · 11/14 Nov | **Five Ages. One Face. A Whole Life.** | **One Career, Five Ages—and a Life Between Them** | Tennis progress alongside marriage, parenthood, loss, and memory | [ ] WIP · [ ] full |
| 6 · 18/21 Nov | **The Calendar Did Not Stop for Grief** | **Grief Does Not Check the Tournament Calendar** | A funeral, emotional state, and the next scheduled match | [ ] WIP · [ ] full |
| 7 · 25/28 Nov | **You Press Watch. Then the Match Exists.** | **Every Point Has a Reason—Again** | A live result generated on demand, then replayed as an explainable match record | [ ] WIP · [ ] full |
| 8 · 2/5 Dec | **Twelve Entries. Which Would You Spend?** | **The Tour Gives Her Protection, Not Her Old Life Back** | Return from motherhood: protected entries, form, ranking, and family choices | [ ] WIP · [ ] full |

The sequence alternates people-focused and systems-focused stories. Week 8 deliberately gives the
8 October motherhood post almost two months of distance before returning with a narrower strategic
question.

## Weekly briefs

### Week 1 — the implemented relationship layer

**Reason to publish:** the September post said the game could simulate a career but still had to
understand a relationship. This is the receipt: what was a design question is now playable.

**Wednesday hook:** “One month ago, this was a design problem. Now Alice remembers what you said.”

**Video:** use the same situation twice. Keep the event, age, and career state constant; change the
relationship history or bond state. Show what the parent learns, when they learn it, and how Alice
responds. End on two visibly different lines, not an exposed debug meter.

**Full-post question:** “Would you rather hear the difficult truth immediately—or only when she is
ready to tell you?”

**Before recording:** verify the current bond bands, memory rules, disclosure route, and exact
player-facing vocabulary against the live code and tests. Do not claim that every line is bespoke
or that the relationship directly changes match odds unless runtime evidence says so.

### Week 2 — two childhoods from one seed

**Reason to publish:** combines the strongest parts of the old skills comparison and the proven
“two futures” structure.

**Wednesday hook:** a split screen at age 9 with the same portrait and potential, followed by one
choice on each side.

**Video:** begin from two copies of the same seed. Keep hidden talent constant. Make different
prologue decisions, then reveal the handover at the start of the career: realised skills, earned
play style, opening coach rung, family reserve, and the coach's reading of her current build.
Temperament and potential remain identical; the relationship layer starts neutral in both careers.

**Full-post question:** “Which beginning would you choose: the stronger build, or the larger family
reserve?”

**Before recording:** reproduce both paths from fresh saves and record only differences that the
engine creates. Keep potential and temperament visibly matched, do not imply that the prologue
creates relationship history, and say when a choice affects development indirectly rather than
instantly.

### Week 3 — psychologist and temperament

**Reason to publish:** it shows a humane version of progression. The psychologist can help, but the
child is not a collection of penalties to optimise away.

**Wednesday hook:** “She did not become a different person. She became better at living as
herself.”

**Video:** show the temperament before support, the psychologist choice and its time/cost, then a
later situation where the improvement is visible. Keep immutable identity and trainable behaviour
on the screen together.

**Full-post question:** “Should a management game let you remove every weakness—or ask you to work
with the person who is already there?”

**Before recording:** verify which temperament or psychology values can change, the cadence and
limits of the work, and whether the effect is guaranteed, probabilistic, or bounded.

### Week 4 — wealth versus liquidity

**Reason to publish:** refreshes the shop, long construction times, delivery queue, and secondary
market as one understandable dilemma instead of another system tour.

**Wednesday hook:** show a large total asset value beside a small available balance and one urgent
career expense.

**Video:** start on the family balance; open owned and pending assets; show one project still taking
weeks to finish and its carrying cost; receive a real resale offer; compare “sell now” with “keep
paying”; return to the expense the family must fund.

**Full-post question:** “Would you take the bad offer today—or risk running out of cash while you
wait?”

**Before recording:** use one real save and one asset. Record exact purchase price, current offer,
weeks remaining, recurring cost, and available cash. Do not explain the whole market algorithm in
the lead.

### Week 5 — aging plus private life

**Reason to publish:** refreshes the successful five-stage aging format now that the life around the
career is much richer.

**Wednesday hook:** five rapid portraits with one line: “The rankings remember the player. The
album remembers the person.”

**Video:** revisit the same woman at five ages. Pair one tennis fact with one life fact at each
stage: childhood, first professional season, relationship or wedding, motherhood and return, later
career or retirement. Use the album as the final reveal.

**Full-post question:** “Which moment would your family remember: the first title, the wedding, or
the comeback?”

**Before recording:** mount real screens from valid world snapshots. Do not hand-write details that
the engine can supply, and do not imply that every career must contain the same life events.

### Week 6 — grief inside a working calendar

**Reason to publish:** demonstrates that private life is not cosmetic, while giving one major event
enough space to be treated with care.

**Wednesday hook:** a calendar entry, the funeral moment, then the next tournament still waiting.

**Video:** show the relationship or family context first, then the loss, the child's response, and
the calendar decision that follows. The emotional consequence should remain visible after the
event card closes.

**Full-post question:** “Would you withdraw immediately—or wait and let her decide whether she
wants to play?”

**Before recording:** verify what grief changes today and what is only presentation. Avoid turning
death into a percentage reveal or using celebratory editing around the event.

### Week 7 — the match engine, corrected and refreshed

**Reason to publish:** the earlier match post deserves a sharper version. Pressing **Watch Match**
is the moment the engine generates the match; the result is uncertain, while the finished record
is deterministic and explainable once generated.

**Wednesday hook:** “The match is not waiting behind the button. The button starts it.”

**Video:** show both players and conditions, press **Watch Match**, then follow a short run of points
with serve order, score, commentary, and final statistics. Replay the generated record to
demonstrate stable presentation without suggesting that the outcome was known beforehand.

**Full-post question:** “When you watch a simulation, do you want pure suspense—or the ability to
understand why it happened?”

**Before recording:** re-read the current match-generation path and tests. Verify the exact role of
the real-shot data set, transition model, seed, conditions, parent presence, and travelling coach.
The post must distinguish:

- generation at the button press;
- uncertainty before generation;
- deterministic ownership of the completed match record;
- the coach's professional-career travel opportunity and its actual benefits;
- the planned morale effect of a parent's presence from any effect already implemented.

Do not reuse an old “everything is pre-calculated” explanation.

### Week 8 — the strategic return from motherhood

**Reason to publish:** this is a sequel, not a repost. The emotional announcement already exists;
this story is about spending a limited route back to competition.

**Wednesday hook:** show the protected-entry count beside three possible tournaments.

**Video:** begin after the birth and absence, show ranking/form/condition, then compare two calendar
plans from cloned saves. Spend one protected entry and show what protection does—and what it does
not restore automatically.

**Full-post question:** “Would you use the protection on a safer event now—or save it for the stage
she used to belong on?”

**Before recording:** verify the current number, expiry, eligibility, and consequences of protected
entries. Use the real live implementation, not the original design document.

## Reusable full-devlog structure

1. **Title:** 6–10 words; a human consequence or paradox, not a feature name.
2. **Opening, 40–70 words:** character → immediate situation → conflict. Put the most specific fact
   in the preview-visible lines.
3. **What happened:** narrate the captured save and decision before explaining machinery.
4. **Why the simulation did it:** explain only the 2–4 rules needed to understand that outcome.
5. **Why it matters later:** name the next consequence without listing the entire system.
6. **One question:** binary or tightly framed.
7. **Follow CTA:** “Follow Ties Break: Ace Parent—the next video continues from the same career.”

Use 2–4 real numbers per post. Numbers should reveal a decision, not decorate the text. Keep the
first paragraph understandable to someone who has never read a previous devlog.

## Reusable video structure

| Time | Beat | Requirement |
| --- | --- | --- |
| 0–2 s | Hook | The conflict is readable with sound off; keep text inside the central 16:9-safe area even for a vertical source |
| 2–8 s | Before | Character, date/age, money/condition/rank, or other starting fact |
| 8–18 s | Decision | One action in the real UI; no montage of unrelated tabs |
| 18–32 s | Consequence | Let the important number, line, or calendar change stay long enough to read |
| 32–40 s | Meaning | One plain sentence connecting the mechanic to the relationship or career |
| 40–45 s | End card | Logo, game title, and one short question or follow invitation |

Use the Sora typeface for floating captions. Prefer one sentence at a time, two lines maximum. Use
high contrast and avoid placing essential text at the extreme top or bottom, where GameJolt's crop
or interface can cover it.

## Publishing checklist

- [ ] The opening claim was reproduced in the current build or a current save.
- [ ] Runtime behaviour was checked against code/tests when the post explains an algorithm.
- [ ] The video contains a real before, decision, and consequence.
- [ ] The first frame and first two lines work as a preview.
- [ ] Every displayed number matches the recorded save.
- [ ] The post distinguishes implemented behaviour from planned behaviour.
- [ ] One final question invites a specific answer.
- [ ] The game page is linked and the follow CTA is present.
- [ ] Communities and tags are relevant; do not cross-post into an unrelated community merely for
      reach.
- [ ] Published title, URL, and initial metrics were added to this document.

Suggested stable tags: `#TiesBreak`, `#IndieDev`, `#GameDev`, `#SimulationGame`, and
`#TennisGame`. Add the day's event tag, such as `#WIPWednesday` or `#ScreenshotSaturday`, and at
most one topic tag. Relevance matters more than tag count.

## Measurement ledger

Read metrics at roughly the same post age. The GameJolt totals can include the author's own
reaction and reply comments, so keep the cleaner counts in the final columns.

| Published | Post | Slot | 24 h views | 72 h views | 7 d views | Non-author reactions | External top-level comments | Game-page change | Decision/notes |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| — | — | — | — | — | — | — | — | — | — |

After four full devlogs, calculate the rolling median for comparable Saturday posts. A post is a
candidate for a sequel if its age-matched reach is at least 1.25× that median, or if it produces at
least two meaningful external replies even with average reach. Do not optimise around views alone:
a post that brings a follower or starts a real discussion can be more valuable than passive reach.

## Refresh policy

- Refresh a successful subject as a **sequel with new evidence**, not a rewritten duplicate.
- Leave 4–6 weeks between closely related full devlogs unless the second post resolves an explicit
  cliff-hanger.
- Link back to the earlier post in one sentence, then let the new story stand alone.
- Keep a proven visual grammar—same character through time, split futures, before/after—but change
  the decision and consequence.
- Never refresh a claim until the current implementation has been reproduced again.

## Backlog after the eight-week run

1. **Is a Better Coach Worth Two Plane Tickets?** — travelling-team cost versus professional
   benefit.
2. **Crossing from Juniors to the Professional Tour** — the first season where junior success no
   longer guarantees relevance.
3. **College Is Not Game Over** — an alternative route, not a failure state.
4. **$29,298 Today—or Keep Paying for 89 Weeks?** — one secondary-market asset, one liquidity
   choice, updated with a real save.
5. **She Made Up Her Mind Before She Told Us** — a wedding story told through relationship and
   disclosure rather than an event list.
6. **The Ending She Chose Herself** — revisit career endings through agency after enough readers
   have seen the relationship system in action.
7. **This Is Alice, Again** — a monthly character micro-post with no system explanation; use it to
   invite conversation rather than maximise reach.

## Existing-post maintenance

Do one light copy pass when GameJolt editing time is available; do not republish merely to fix text.

- “She Signed the Deal. It Took Her Week.” needs a natural article or revised second sentence.
- “Eight Ways a Career Can End—and Two of Them Belong Entirely to Child” needs “the child” or a
  more personal title.
- Remove the repeated “But” in the relationship-post preview.
- Correct the visible grammar/typos in the older skills post.
- Add a consistent game-page/follow CTA to the strongest evergreen posts if GameJolt permits edits
  without harming their distribution.

## Audit snapshot: all published posts through 12 October 2026

These are cumulative page values observed during the audit, not age-normalised performance.

| # | Published (WITA) | Post | Views | Reactions | Comments |
| ---: | --- | --- | ---: | ---: | ---: |
| 1 | 12 Aug · 19:22 | This Is Alice | 22 | 3 | 7 |
| 2 | 15 Aug · 20:26 | What Would Be Yours? Different Paths of Player Development | 60 | 5 | 0 |
| 3 | 19 Aug · 22:00 | Growing Up in Ties Break: One Career, Five Stages | 68 | 3 | 5 |
| 4 | 22 Aug · 22:00 | Every Point Has a Reason: Inside the Ties Break Match Engine | 47 | 2 | 2 |
| 5 | 26 Aug · 22:00 | One Week, Two Futures | 65 | 3 | 2 |
| 6 | 29 Aug · 22:00 | She Won—and We Still Lost Money | 43 | 2 | 0 |
| 7 | 3 Sep · 12:46 | Three Rankings, One Career | 52 | 3 | 0 |
| 8 | 5 Sep · 20:04 | When Rest Becomes Training | 96 | 3 | 0 |
| 9 | 9 Sep · 22:00 | The Game Can Simulate a Career. Now It Has to Understand a Relationship. | 55 | 2 | 0 |
| 10 | 12 Sep · 19:57 | The Nine Years Before the Career Begins | 87 | 3 | 0 |
| 11 | 16 Sep · 22:00 | Two Talented Players. Two Very Different Careers. | 43 | 1 | 0 |
| 12 | 19 Sep · 23:00 | Eight Ways a Career Can End—and Two of Them Belong Entirely to Child | 45 | 2 | 0 |
| 13 | 23 Sep · 23:00 | She Signed the Deal. It Took Her Week. | 38 | 1 | 0 |
| 14 | 26 Sep · 23:00 | Family Paid $7 Million. The Plane Is Still 43 Weeks Away. | 36 | 2 | 0 |
| 15 | 30 Sep · 23:00 | The Car Is Worth $35,714. That Doesn't Mean Anyone Will Pay It. | 29 | 1 | 0 |
| 16 | 4 Oct · 09:38 | The Calendar Remembers More Than Tennis | 40 | 2 | 0 |
| 17 | 8 Oct · 08:39 | She Became a Mother. The Tour Did Not Wait. | 14 | 1 | 0 |
| 18 | 11 Oct · 08:38 | Motherhood WIP Wednesday short | 11 | 1 | 0 |
