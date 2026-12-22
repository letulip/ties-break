---
name: pull-request
description: Assemble a pull request for the current wave branch to the full house spec - verify every checkbox with a real command before ticking it, build the PR body from the template, and hand back a paste-ready description plus the compare URL. Use when a wave is finished and the owner needs a PR ("собери реквест", "готовь PR", "открой пул-реквест").
---

# /pull-request – the PR assembled to spec, every box earned

The owner merges; this skill only PREPARES. It never pushes to main, never opens the PR itself
(no `gh` on this machine – the output is a paste-ready body and the compare URL), and never ticks
a box it has not proven with a command in this session.

## Steps, in order

1. **The branch.** `git branch --show-current` – refuse to proceed on `main`. Confirm the branch
   is pushed and current: `git status -sb` shows no ahead/behind surprises; push if behind.
   One branch per wave – if the work is scattered, STOP and collect it first (the owner's rule).

2. **The gates, from files, never through a pipe.**
   - `npm run check > /tmp/pr-gate.log 2>&1; echo "CHECK_EXIT=$?" >> /tmp/pr-gate.log` – then READ
     the file. A wrapper's or a pipe's exit code is a documented lie in this repo.
   - Engine purity is inside `check` (`scripts/engine-purity.mjs`) – its line in the log is the
     proof behind the framework-free checkbox.
   - **`npm run test:sim`, ALWAYS, the same way** (owner, 22.08: critical functionality runs
     locally and regularly). ⚠ Not only when the diff "looks like" a model change – the August
     drift was caused by commits that did not look like one (a season table, a rival skill), which
     is exactly the heuristic that failed. ~5.5 min locally; the sims never run on the PR itself
     (CLAUDE.md's standing regime), so the PR body carries the local verdict, with the numbers
     whenever a corridor moved.

2a. **⚠⚠ AND THE LOG MUST BE NEWER THAN THE COMMAND** (29.08, caught in this repo's own final gate).
   Reading the exit code from a file instead of a pipe or a notification is rule one and two; rule
   three is that the file you read is **today's**. macOS is case-insensitive, so `/tmp/W29-cap.log`
   and `/tmp/w29-cap.log` are ONE file – a previous wave's green `CAP_EXIT=0` sat there looking
   perfect and nineteen hours old. Two of four verdicts were stale and would have been reported as a
   gate that never ran.

       START=$(date +%s)
       # ... run the gate ...
       [ "$(stat -f %m /tmp/gate.log)" -gt "$START" ] || echo "STALE – this log predates the run"

   ⭐ Check the mtime, or use a prefix unique to the run. A stale green is worse than a red: red stops
   you, stale ships.

2a-bis. **⚠ THE COMPONENT SUITE IS INSIDE `check`** – `npm run test:component` is one of its steps
   and has been since 05.08 (`eea12102`), so step 2's `CHECK_EXIT=0` covers it and no second run is
   owed. Quote its «Test Files … passed» line from the check log beside the box.

   ⚠⚠ **THIS STEP USED TO GIVE A WRONG REASON, CORRECTED 22.12** (the owner's review). It said the
   29.09 red PR happened because the suite «was in nobody's gate list» and `check` «does not run
   it». `check` ran it that day. The real cause is in the fix's own commit (`0b71df42`): **the Mac
   ran Node 26 and CI runs Node 22.** Node 26's experimental global `localStorage` shadowed
   happy-dom's, ten tests reasoned from its absence and went red on the runner; seven more were a
   wall-time race – 500 counted flushes ran out on a 2-core runner about twenty times slower.
   What that teaches is the container arm's lesson (step 2c), not a missing gate: **a suite green
   on this machine is green for this machine's Node and this machine's speed.** `tests/component/
   setup.ts` makes the storage absence deliberate now, and the waits are time-bound.

2b. **⚠ `npm run test:e2e`, ALWAYS, the same way** (owner, 29.08: «добавить в skill pull-request и
   гонять на локале как условие отправки кода на сервер»). Measured that day: **30 tests, 22 seconds,
   the whole suite** – cheaper than a single unit shard. At that price "smoke only" stopped being an
   economy and became a blind spot we were paying for in hand-caught defects.

       npm run test:e2e > /tmp/pr-e2e.log 2>&1; echo "E2E_EXIT=$?" >> /tmp/pr-e2e.log

   ⭐ **This is a CONDITION OF PUSHING, not a nicety** – his words are «условие отправки кода на
   сервер». A branch whose e2e is red does not go up, and the sentence «ветка готова» may not follow
   a run that was skipped.

   ⚠ Read the exit code from the FILE. This suite finishes fast enough that a wrapper's "exit code 0"
   arrives before the run does – that notification lied four times in one session.

   ⚠⚠ **AND THE PR'S CI RUNS THE WHOLE SUITE ON LINUX** (15.10, r52 J3 – this note used to say the CI
   gate was smoke-only; `ci.yml` runs `npm run test:e2e` unfiltered on Ubuntu). Linux Chromium sets
   glyphs on whole-pixel advances where a Mac keeps the fraction: the shop shelf's six segments had
   3.7 px to spare on the Mac and were 3 px short on the runner, so a green local suite went red on the
   PR. **A change that moves text metrics – a font, a size, a padding, a letter-spacing – also runs
   the suite in CI's own image before the push**: `mcr.microsoft.com/playwright:v<the repo's
   @playwright/test>-noble` under podman, the repo copied in read-only, `npm ci`, `CI=1 npm run
   test:e2e`, the exit code into a file (the full command: `docs/rounds/round-52.md`, the J3 record).

2c. **⚠ THE CONTAINER ARM – the CI's platform family, checked BEFORE the runner sees it** (owner,
   10.10: «добавь в скилл Пулл реквеста проверку с контейнером перед отправкой и галочку для этого
   в тело запроса»). The lesson it encodes, measured that day: the PR runner (ubuntu/x64, node 22)
   is a SECOND deterministic family for the coach-curve transcendentals – a last ulp is a cent, a
   cent is a different quote, and the runner produced seven snapshot digests no arm64 Mac could,
   three red CI runs in a row, until a podman capture matched all seven exactly and the twin grew a
   per-family fixture. The platform-pinned nets (today: `tests/i18n-l3-7-twin.test.ts`, which picks
   its fixture by `platform-arch` and REFUSES an unlisted family by name) therefore run in the CI's
   own family locally, before every hand-off:

       podman machine start
       podman run --rm --platform linux/amd64 -v "$PWD":/src:ro -v /tmp:/out docker.io/library/node:22 \
         bash -lc 'mkdir -p /w && cd /w && cp /src/package.json /src/package-lock.json . && \
           cp -r /src/src /src/tests /src/tools /src/scripts . && \
           cp /src/vite.config.ts /src/index.html /src/tsconfig*.json . && cp -r /src/public . ; \
           npm ci --no-audit --no-fund --loglevel=error > /out/pr-container.log 2>&1 && \
           npx vitest run tests/i18n-l3-7-twin.test.ts --project unit --reporter=dot >> /out/pr-container.log 2>&1; \
           echo "CONTAINER_EXIT=$?" >> /out/pr-container.log'
       podman machine stop

   Read `CONTAINER_EXIT` from the FILE, mtime fresher than the start. ~10–15 min under qemu (npm ci
   dominates) – the price of the runner never teaching the same lesson twice. ⚠ The copy into /w is
   DELIBERATE: the host's node_modules are arm64 binaries, and mounting the repo read-only keeps the
   container from ever writing into it. ⚠ A ruled wording change that refreshed the darwin twin
   fixture must refresh `old-arm.linux-x64.json` in the SAME session (the capture command lives in
   the twin's own header) – this arm is what catches a stale one before CI does. A new
   platform-pinned net joins this command's vitest list by name, never silently.

3. **The diff, read before described.** `git log --oneline main..HEAD` and
   `git diff --stat main...HEAD`. The What-section is written from what actually changed, not from
   memory: two sentences, the owner's numbering where the wave answered his items.
   ⚠ While reading it, check the two-language law (owner, r51 №14, 13.10): player-facing EN copy
   touched without its RU pair in the same diff is a STOP – collect the pair before assembling,
   do not ship the gap as a note. `npm run i18n:check` inside `check` proves the catalog half.

4. **The checklist, EARNED box by box – the check runs, then the box is ticked, in that order.**
   The owner's own words: «идут проверки и мы галочки проставляем». Every box in the template maps
   to a command or a fact from THIS session; run it, then write `[x]`:
   - *Prior discussion* – the Issue number, or the owner's ruling/session named in What (their real
     workflow: rulings happen in working sessions, not Issues). Never invent either.
   - *Tests added or updated, npm test green* – green from step 2's log; "added or updated" checked
     against the diff (a `src/**` change with zero `tests/**` changes gets a stated reason in What,
     not a silent tick).
   - *Engine purity* – step 2's `engine purity: ok` line, quoted mentally, ticked.
   - *npm run check green* – step 2's `CHECK_EXIT=0` from the FILE.
   - *Frozen capture* – run `npx vitest run tests/condition.test.ts`; unmoved → tick; moved → the
     re-pin story goes in What and the box is ticked only with it written.
   - *Save schema* – `git diff main...HEAD -- src/engine/migrations.ts src/engine/world.ts` tells
     the truth: untouched → tick; moved → the 4 parts named in What, then tick.
   - *Sim* – step 2 ran it unconditionally; `TESTSIM_EXIT=0` from the file → tick, numbers into
     What when a corridor moved.
   - *Platform-family container* – step 2c ran it; `CONTAINER_EXIT=0` from the file → tick. If a
     wording ruling moved the darwin fixture this session, the tick also asserts the linux fixture
     was refreshed beside it.
   A box whose command did not run in this session stays `[ ]`, with one line in What saying why –
   the checklist CI job will hold the merge, which is exactly its job.

4b. **⚠ THE WAVE-CLOSE DOC STEP** (R2-04, 23.08 – the ownership the second review asked for). Before
   the body is written, close the wave's own record: if the wave shipped player-visible work it owes
   a line in its round ledger (`docs/rounds/`) or a dated entry in `docs/decisions.md` when the owner
   ruled something; if it moved a volatile fact, `node scripts/doc-facts.mjs` already failed the gate
   and told you which. The rule the review earned: **repair without ownership rots in days** – so a
   wave that changes what is true also changes what the docs say it is, in the same PR.

4c. **⚠⚠ WHAT THE ROUND DID NOT DO – the unfinished-items block** (owner, round 29 #18: «добавить в
   скилл pull-request проверку несделанных пунктов из раунда»). He asked for this because items go
   quiet: the round-29 audit found round 8 #1 open for 34 days, kit wear on holiday asked FOUR times
   with no code, and a `[x]` sample where 1 of 10 was false. **My memory is not the instrument. The
   PR is.**

   Read the wave's ledger (`docs/rounds/round-<N>.md`) and put EVERY item that is not `[x]` or `[~]`
   into the body under **What the round did not do**, one line each, with its status mark and a
   half-sentence reason. `[?]` items are listed as questions HE still owes an answer to, and `[ ]`
   items say what blocks them.

   ⚠⚠ **AND NO LINE OF THE BODY MAY BE WRITTEN AS `- [ ]`** (owner, 22.12, on the protected-entries
   PR: «все пустые квадратики в описании будут считаться ошибкой. Если знак вопроса внутрь поставить,
   то ещё ок. Не делай так больше»). The `checklist` job in `.github/workflows/ci.yml` counts ANY
   `- [ ]` line in the body as an unticked box, so a ledger's open item copied with its mark turns
   the PR red on a block that was only reporting. A ledger `[ ]` goes in as a PLAIN bullet that
   starts with its status in words (`- Not done – …`, `- Not measured – …`); `[?]` stays as it is.
   Before the hand-off, ask the body the job's own question – it must print 0:

   ```bash
   grep -cE '^\s*[-*] \[ \] .+$' <body-file>
   ```

   ⚠ **This block is never omitted for being long, and never softened.** A wave that closed 8 of 20
   says so in the PR; the owner decides whether that is enough, and he cannot decide it from a body
   that only lists wins. ⭐ **If the ledger and the PR disagree, the PR is wrong** – the ledger was
   written from the work and the body is written from the ledger, never the other way round.

   ⚠ Also carry forward anything the wave REVIVED from an older round, naming the round it came from,
   so the older debt is visibly shrinking rather than silently re-filed.

4d. **The build line** (owner, round 29 #19: «может быть стоит какую-то версию добавить в настройках
   внизу строчкой? И в pull-request скилле обновлять при деплое?»). He cannot tell which build he is
   playing, and it has already cost a wrong diagnosis – I asserted his save predated a merged wave and
   was wrong by a whole schema version.

   Before the body is written, confirm the version line the app renders is the one this PR ships:
   the short commit SHA and the date, not a semver. ⭐ **A semver says what we intended; a SHA says
   what he is holding**, and the second is the question every defect report needs answered.

   ⚠ **CONFIRM IT, DO NOT ASSERT IT – and it is two commands, no browser needed** (round 29 #19
   shipped the reader so this step could not be decorative). `scripts/build-stamp.mjs` is the single
   source the build bakes from; `vite build` substitutes it into the bundle as a string literal, so
   the built file can be grepped for the value the script names:

   ```bash
   node scripts/build-stamp.mjs                    # -> "<sha> <date>", what a build made NOW bakes
   grep -l "$(node scripts/build-stamp.mjs | cut -d' ' -f1)" dist/assets/*.js
   ```

   The second command must name a file. If it names none, `dist/` predates the branch head – rebuild
   (`npx vite build`) and run it again rather than reporting the first command's answer, which is a
   statement about git and not about the bundle.

   ⚠ **AND THE SHA IT PRINTS IS THE BRANCH HEAD, NOT THE COMMIT THE OWNER WILL DEPLOY.** A merge
   makes a new commit, so the line his phone shows after the merge names *that* one. What this step
   proves is the mechanism – the app renders the commit its bundle was built from – not a value to
   copy into the body. Do not paste a SHA into the PR as "the version he will see".

   ⚠ If the line reads `unknown`, the build could not reach git (a shallow container, no history).
   That is the designed fallback, not a defect, and it is `tests/component/round29-build-line.test.ts`
   and `…-fallback.test.ts` that hold both paths.

5. **The body.** Fill `.github/pull_request_template.md` verbatim – What, then the checklist with
   every earned box ticked `[x]`. ⚠ For an EXISTING PR (a red `checklist` job on an open PR is the
   usual reason this skill is invoked) the deliverable is the same body as a REPLACEMENT – the
   owner pastes it over the description and the job re-runs on the edit. Append, when they exist: the sim numbers (step 2), the schema
   move (version, migration, fixture), the frozen-capture verdict (41550 / e6b0c709 moved or not),
   and re-aimed guard tests with their ⚠ reasons. Short dash `–` only; no Cyrillic in anything a
   public PR renders except the owner's own quoted rulings.

6. **Hand-off.** Print the finished body in one fenced block, then BOTH links:
   - for a NEW PR, the pre-filled compare URL – GitHub accepts the body in the query string, so the
     boxes arrive ticked from the first render and the `checklist` job starts green:
     `https://github.com/letulip/ties-break/compare/main...<branch>?expand=1&body=<url-encoded body>`
     (URL-encode with `python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.stdin.read()))"`;
     if the encoded body pushes the URL past ~8k characters, fall back to the bare compare link and
     the fenced block to paste);
   - for an EXISTING PR, the fenced block is the replacement description – the owner pastes it over
     the body and the `checklist` job re-runs on the edit.
   The owner opens, pastes if needed, merges.

## ⚠ THE STANDING RULE THIS SKILL EXISTS TO ENFORCE (23.08, learned the hard way)

**A pushed branch is NOT «ready to merge» until this skill has run and the body has been handed
over.** The day after the checklist job shipped, a branch went up with «мержится» and no assembled
body – the job sat red on every push, the boxes sat empty, and the owner rightly read it as «наши
проверки не сработали как было задумано». The failure was not the job and not the template: nothing
forced this skill to run. So the rule is on the ARCHITECT: the sentence «ветка готова, мержите»
may only follow a completed run of this skill, and the hand-off block is part of that sentence.

## What this skill never does

Tick an unproven box · open or merge the PR · push to main · run the sims on CI · trust a
notification's "exit code 0" over the log file.
