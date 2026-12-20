---
type: report
status: current
area: delivery
last-reviewed: 2026-12-19
---
# Handoff – r54/dynasty-echoes (17–19.12.2026)

## How this wave was run
A Game Jolt player's idea – tie the mother's long injury to the daughter's support and to a
sponsor's interest in the comeback – came to the owner, and he brought it as a draft for review.
His 21.10 rule held: three specs were written and discussed before anything was built
([mother echoes](../specs/mother-echoes-2026-12.md),
[specialists before the pro career](../specs/specialists-before-pro-2026-12.md),
[her say on ads](../specs/her-say-on-ads-2026-12.md)), three measurements came first, and on
19.12 he said «на шаги 2–8 строим точно. Целиком». Plan: [round-54-plan](../plans/round-54-plan-2026-12.md).
Ledger: [round-54.md](../rounds/round-54.md). Builders no lower than sonnet; by his one-time
permission some ran in parallel, each in its own worktree and branch, joined by the architect.

The law every line of this wave obeys (his, 19.12): the player is the parent and manager; in
generation 2 that parent IS the successful mother. Whoever «remembers the mother» speaks to HER
(«мы с вами работали»), and of the daughter in the third person. The booth and the papers alone
speak to the public and say «her mother».

## Shipped (what the player sees)
- The masseur, the psychologist and the hitting partner can be hired from day one – no «Locked»
  cards (step 2). A junior's psychologist card says «Raises her composure», the line the
  measurement supports (about one point of wins, no promise about tight matches).
- The papers and the booth compare her with her mother (step 4): she passes her mother's best
  rank; her first professional title and first Slam title when the mother had them; a layoff of
  twelve weeks or more when the mother had one; her return from it. Words say «months» – the
  longest layoff in the game is 22 weeks.
- A house that worked with her recognises her in a letter about her daughter – kit and
  advertising houses, one sentence, terms untouched (step 6). A refused advertising house that
  writes again says so and points at her new title or better rank – terms untouched (step 7).
- One coach on the daughter's market «worked with you» and starts the pair's chemistry one band
  warmer; the masseur and the psychologist say the same if the mother had them (step 5).
- «Her mother's courts»: if the mother owned the academy's courts or its building, the daughter's
  court bill is 50 % or 75 % smaller while she is a junior, with a note on the Spending tab
  (step 8). Land alone gives nothing. The academy still does not cross as an asset.
- Nothing visible: schema v95 → v96 in one step (step 3) – the longest finished layoff and the
  «ever had a masseur / psychologist» flags in the career totals; the mother's layoff, staff,
  houses and academy rung on the handover.

## Measured, and what missed
- A twelve-week layoff she came back from: 26 % of careers; none past 22 weeks.
- The specialists' old gate opened at a median age of 15.8 and never in 10 of 180 careers.
- Lifted gates add no bankruptcies on the «player» policy. With the price taken out a masseur
  cuts injury weeks to 18 by a quarter to a third; a bottom-rung hitting partner does nothing
  visible for a junior; the psychologist's cool head adds seven points of composure and about one
  point of wins.
- A refused advertising house writes again within two seasons after 77 % of refusals – the return
  is near-certain, so the memory is in the letter, not in the return.
- Misses kept on the page: the architect's four masseur predictions under a paid specialist (the
  bench turns any weekly cost into skipped trips); the warm chemistry start (about 0.4 of a band
  stays, not a full band); «her courts» raising the lowest balance (the bench spends the saving
  on tournaments).

## Open (the owner's)
- The review sheet: https://claude.ai/artifact/8dEogGA9YbaiUPX53YpMDm – seven «Р54» sections,
  32 rows (29 DRAFT strings in the game, three gentle drafts about trailing her mother that are
  NOT wired). His marks in the artifact's db (`reviews`), applied as before.
- Second wave, his «можем оставить»: step 9 (her word – on advertising, and her refusal of her
  mother's courts through the `usesHerCourts` seam) and step 9б (the house's disposition, a «not
  now» answer).
- «First Slam» in the papers was read as her first Slam TITLE, not her debut – his to confirm.
- The sponsor-help gate now sees the discounted court bill for a family on her mother's courts.
- A returning house's «new best rank» is read from closed seasons (no weekly rank history): a
  rank she already held on the refusal week can read as new.
- The hitting partner's card says nothing about how little the bottom rung does for a junior –
  no line was asked for, none was added.
- The film archive branch on GitHub still holds four clips; the rewritten history waits in
  `../tb-film-clean` (branch `tmp/film-clean`) for his approval of the force-push. Ten merged or
  superseded remote branches wait for his `git push origin --delete`.

## Gates
FINAL CHAIN (clean worktree `tb-r54-gate`, `npm ci`, every verdict from its own file with a
freshness check). At `61c95630` (`r54h-*.log`): check `R54H_CHECK_EXIT=0` (engine purity ok, the
no-media gate ok, unit green in 422 s with one accepted late ack, component 336 files / 3949,
build, install size ok), e2e on the Mac `R54H_E2E_EXIT=0` (151), lqa:ru `R54H_LQA_EXIT=0`, e2e in
CI's Linux image `R54H_LINUX_E2E_EXIT=0` (151), build line `61c9563` in the gate's `dist`. At
`d5cdf398` (`r54g-*.log`; above it only two re-recorded identity records, one CSS declaration for
coach names on narrow screens and docs): sim `R54G_SIM_EXIT=0` (13 files, 380 s) and, in a
linux/amd64 node:22 container, the l3-7 twin with the three coach-travel files
`R54G_CONTAINER_EXIT=0` (4 files / 30). The first chain at `d5cdf398` was red in two places, both
closed: the inbox and shop identity records (they are taken from the e2e fixtures, which N11
regenerated – re-recorded, only the `pro*` and `parting*` arms moved) and one coach row 34 px over
its browser-face height in the Linux image (a name 2 px wider than its column – N12).
Frozen MAIN capture unmoved (41550 / `e6b0c709`). Schema v95 → v96, all four parts.

## Process notes
- The architect's brief told step 2 to keep three snapshot keys whose only readers it removed;
  E-07 («no member nobody reads») caught it at the close. A key with no reader leaves the wire.
- The e2e `belated` recipe had not broken: the shape is as frequent as before (1.7 % of careers)
  but the first accepted seed moved to the 716th; the search ceiling was 900. Now 1500.
- Two fixture recipes were asking a different question than the screen: `sinking` counted raw
  feed candidates where the Season screen draws `weekEventStack`; `pro` never asked for a coach
  though a spec quotes one. Both recipes now state the shape their specs need.
- New gate: `scripts/no-media.mjs` – no video, raw audio, archive or file over 5 MB in git.
