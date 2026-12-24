# Civicsmith re-architecture: handoff

As of 24 December 2026, kept by Port #11, for Port #12. **This is one page, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. It carries where the work stands, what runs and the queue, and no rule of process (488): that goes in a skill, `BUILDERS.md` or the workflows' README, a rule of Bob's in its ruling too, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

## Nothing merges yet

Claude Code's permission check refused the merge step for 390, 391 and 392. By item 491 nobody merges them another way. **No merge is tried until Bob answers `q483tkv5a`, or says so himself;** and the large packages (400, 405, 407, 410, and 406, which rests on 400) wait for `q76q0cx65` as well, whether item 517's measure is good enough. Until then:

- units run with `open: true`; pull requests are opened and stay open;
- **nothing new is built on the open stack** (Arch, 24 December): finish what is open, make designs, and stop and wait for Bob when neither is left. That is no failure.

**The order, once he allows it,** `ci` green and the compaction check passed for each (it did for all): 390, 391, 392, 393, 394, 396, 398, 399, 401, 404, 411, 403 (its `ci` fails on a fault of `main` in `intake/capture`, which 400 mends: after 400 if so), 402; then the knot below; then 408, 412 and 414, for which `nqvx91jp9` stands in the way too; 405. Notices: 390 closes `nq8q2ceeg`, 393 `nda33y5gm,ncafkr7zx`, 410 `nexw7b107,nqvx91jp9`.

**A knot:** those last two stand in the way of 400, and only 407 and 410 close them, which rest on 400. The branch of 410 holds 390, 400, 401, 406 and 407: once it has their newest commits, merge them together through it (343 joined five so), and never 407 without 410. 405 rests on 398, 404 and 411.

## Where the work stands

| Pull request | What | Left before it is ready |
|---|---|---|
| 400 `intake/capture` | four whole readings; a request's life is one table, walked by a test | `p12.json`: a page's parts as one table; attempts withdrawn or expired leave no look (`c486z7`, a known fault); the last mends read |
| 405 `intake/acquisition` | three whole readings; what is missing, and where an agenda's item begins, have one holder | `p12.json`: a page as it lands, and what was opened, each as one table; every street left out of its lists until Bob answers (`qqbx640ak`; as built they stay); `ci` fails in `slice/content` and `slice/operations`; the last mends read. Possibly serious and open: `intake/file-safety` has no act to hold altered bytes at once |
| 406 `intake/sources` | an arrival has a name, and a withdrawal goes by it | its `ci` fails only because it holds an old commit of 400; merges with 400 through 410's branch |
| 407 `slice/docket`, 410 `slice/docket-signing` | three whole readings each; which arrival a response came by is one table, walked by a test | `p12.json`: one fault found by reading, then the last mends read. 410 takes in 407's newest commits, and its tests run on them |
| 390 to 394, 396, 398, 399, 401 to 404, 408, 411, 412, 414 | finished; see their descriptions and items 502 to 522 | nothing |

**The measure** (517) in one line: two whole readings, everything mended, what caused two serious faults or more rebuilt at its cause, the mends read by fresh checkers until clean. **What we have learned of it:** the checks of mends go on finding serious faults, and most turn on one thing that goes through states without a table. So look for the cause first, and don't send a third round of single mends.

## Running

None.

## Queued, in this order

1. **The units of [`p12.json`](../engineering/slices/workflows/p12.json),** three chains side by side, on the open branches. Then what the table shows as left.
2. **The assistant's design** (`slice/assistant`), by the brief below; the last of those Arch named.
3. **After the merges: one contract round** for what the designs ask of packages beneath (each design's §5, and "Decided by the coordinator" at its end): `kernel/authority`, `substrate/time`, `substrate/money`, `substrate/obligations`, `intake/capture` (`forgetRequestsUnder`), `slice/steps`, `slice/contradiction`, `slice/publication` (`foreseeEdition`, and a copy older than its last publishing, which must be settled before a first case is signed), `slice/docket` (`pressureOf`), `slice/docket-signing` (`undisclosedOf`), and `over` in the feeds of what a hold covered. It closes 403's notice on `slice/registers`, too.
4. **The builds, by session, three at a time** (496, 517), each from its design in `docs/engineering/slices/contracts/<package>-build.md`: `inquiry`, `following`, `registers`; then `project-stances`, `understanding`, `reevaluation`, `aspirations`, the other two of `projects`; `determinations`; `action`, `litigation-holds`; `filings`, `escalation`, `plans`; `case-preparation`, `case-signing`; the assistant. A session changes its contract first, by the design's text. Known faults of [`faults-on-main.md`](../engineering/slices/port/faults-on-main.md) are met in them.
5. **The other screens** (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md): `ui/question`, `ui/subjects`, `ui/published`, the code of `ui/feed`, then those whose packages are written. No sign-in at a source can begin from Add until `intake/fetch` has an op for `browserOwner`. `ui/entry` takes `firstReliedOn` once 390 is in.
6. Wave 3 (`wave3.json`), Wave 4 (`wave4.json`), the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459).

**For a design,** the brief is `docs/engineering/slices/contracts/DESIGN-BRIEF.md`: one worker, one page, no code.

## Open with Bob, in the viewer

- **What holds everything:** `q483tkv5a` (with `qcqcpfr7j`), `q76q0cx65`.
- **Decided under 494 and built so:** `q0dzrhs8j`, `q2ng70h2c`, `qbsjzg1pd`, `qa60sa6pq`, `q682qz4dd`, `qgkh85mgh`, `q09zq0z3g`, `qw3xp18ne`, `qqq4wz4tw`, `q9hz3kaad`, `q2dh28qmq`, `q7n0rvg5d`, `qrsq7qgqv`, `qjmn2740s`, `qp33h3kqn` with `qqbx640ak` (streets in agendas; not yet built so).
- **Decided for the designs, nothing built:** `q85w3kpdt`, `qny0exanm`, `q6nvarze9`, `qnyhe57s7`, `qtf3kk4sw`, `qc5c2wp2h`.
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good should ask the password (462 says yes); and where he sees the marks against AIs on the published list.
- **He is away** (490, 494). Technical, for you: an expunging's rung is `terminal` in the kernel and the template and `irreversible` in `slice/operations`, `slice/looks` and `intake/capture`; make it `terminal` everywhere, with each package's next change. And a recipe from outside should be held to `found/calc`'s `cells` bound, with a figure in `found/runtime-limits`.

Held: no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, aren't offered before they are tried.

Bob wants usage not held back until 26 December. How he works with us is in [`workflows/README.md`](../engineering/substrate/workflows/README.md), "The session that coordinates" (488).

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Next free: 523, given out by Arch |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md). Each open pull request has a page of its own in `port/owed/` on its branch, taken in once it merges |
| What every slice contract keeps | [`RULES.md`](../engineering/slices/contracts/RULES.md) |
| How a package is built; how units are run | [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| The checkers' findings, as returned | `claude/p11-evidence`; compared in `evidence/readings-compared.md` |
| Designs of a division, not taken (517) | `claude/p11-acquire-split`, `claude/p11-capture-split` |
| The sessions | Port #11 (`session_018BhcegCgqMirQGW6LzV826`) was depth 5, Port #12 is depth 6 and starts no successor (391). The building sessions of capture and acquisition have ended. The discussion session is Arch #10 (`session_018Bhceddm8Bxf6RrNHnjbWY`; [`DISCUSSION.md`](DISCUSSION.md)); it gives out §6 numbers, and wants only results and stops |
| The prompt for a session | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
