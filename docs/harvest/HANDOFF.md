# Civicsmith re-architecture: handoff

As of 24 December 2026, kept by Port #12, which starts no successor (391). **This is one page, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. It carries where the work stands, what runs and the queue, and no rule of process (488): that goes in a skill, `BUILDERS.md` or the workflows' README, a rule of Bob's in its ruling too, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

**Later rulings go before this page:** 528 to 531. All 25 packages over 100 KB are split first, in the order of [`ORDER.md`](../engineering/slices/splits/ORDER.md) (529), and wave 1 is running. Capture, acquisition and the docket are written anew; 400, 405, 407 and 410 don't merge, and 406 is moved (530). Every known flaw on `main` stands as a notice (531). 418 has merged.

## What may merge

Bob, 24 December (524, 525): finished pull requests may merge, `ci` green, the compaction check passed and **no known fault named in the description**, one at a time. A merge that the permission check refuses is left alone and told to him. Merged that day: 390 to 394, 399, 402, 408, 412, 414, 421 and the documents.

- **The five large ones don't: 400, 405, 406, 407 and 410.** Every package whose contract passes 100 KB is split first, until the workflow can build each piece without compaction (528). **Nothing is built or mended in the five, and no other large package starts, until the splits are drawn and Bob has seen them. No transcript, workflow folder or scratch file of a docket unit is deleted.**
- **418** (`fleet/provider-programs`: stop reasons told truly, prompts sent once) is green and has no known fault; the permission check refused its auto-merge, and Bob is asked.
- **398, 404 and 411** merge only together with 405, which holds the mends of one fault or two of each. 405 must first take 398's new code `styles-untold` (loses no text, told to members).
- **396** comes after 398: its lint looks for no `number_as_text` until `numberAsText` of 398 is on `main`.
- **403** waits for 400: its `ci` fails on a fault of `main` in `intake/capture`. **401** waits with the docket: what was deleted as unlawful can be published again from another document with the same bytes, and mending that needs `intake/capture`.

## Where the large ones stand

Each holds the newest commits of those beneath it, but 410 lacks b7a0c4d6 of 407. The last check of each found faults, all are mended, and **nobody but their writers has read those last mends**:

| Pull request | Last check: found, of them serious | The mends nobody has read |
|---|---|---|
| 400 `intake/capture`, with `intake/fetch` | 5, 4 (capture); 3, 2 (fetch says outright whether a source was asked) | 7f076d69; 41f0ba54 |
| 405 `intake/acquisition` | 6, 1 | c3094d3b |
| 406 `intake/sources` | 2, 1 | ae51c870 |
| 407 `slice/docket` | 1, 1, after 3, 3 the round before | b7a0c4d6 |
| 410 `slice/docket-signing` | 1, 1 | 00b3d302 |

Most of capture's turned on which attempt the log is told of; most of the docket's on how a file cut from a redacted archive reached the team. Both came back after the fact had been given one holder. Bob let the docket be mended and checked again (523); that ended with b7a0c4d6 for 407, and 410's was stopped before it began.

**If they merge:** 400, 401, 406, 407 and 410 together through 410's branch, never 407 without 410; 405 with 398, 404 and 411. **Before 407 and 410 land, the canon change `ck2gak7bn` is folded again:** Arch backed it out (`c04h7h6m9`), since `main` has one docket, and their code cites its key `7j5xwa`. The two notices it raised are closed.

## Running

None.

## Queued, in this order

1. **The splits of the 25 packages whose contracts pass 100 KB** (528), drawn on paper by `docs/engineering/slices/contracts/DESIGN-BRIEF.md`, the ten that need building first; Bob sees them before anything is built. What becomes of the five large pull requests follows from them.
2. **Small faults of `main` that `OWED.md` names,** outside the five, by the workflow: `units.js` now holds every worker to rule 7 of `BUILDERS.md`, tried dry and not yet in a live run, so watch its first.
3. **After the merges: one contract round** for what the designs ask of packages beneath, `slice/plans` (`ReplyRuns`, for the assistant) and `intake/file-safety` (an act by which a reader has altered bytes held at once, for 405) among them (each design's §5, and "Decided by the coordinator" at its end): `kernel/authority`, `substrate/time`, `substrate/money`, `substrate/obligations`, `intake/capture` (`forgetRequestsUnder`), `slice/steps`, `slice/contradiction`, `slice/publication` (`foreseeEdition`, and a copy older than its last publishing, which must be settled before a first case is signed), `slice/docket` (`pressureOf`), `slice/docket-signing` (`undisclosedOf`), and `over` in the feeds of what a hold covered. It closes 403's notice on `slice/registers`, too.
4. **The builds, by the workflow,** each package over 100 KB split first (528), with its design in `docs/engineering/slices/contracts/<package>-build.md` as material: `inquiry`, `following`, `registers`; then `project-stances`, `understanding`, `reevaluation`, `aspirations`, the other two of `projects`; `determinations`; `action`, `litigation-holds`; `filings`, `escalation`, `plans`; `case-preparation`, `case-signing`; the assistant. The contract is changed first, by the design's text. Known faults of [`faults-on-main.md`](../engineering/slices/port/faults-on-main.md) are met in them.
5. **The other screens** (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md): `ui/question`, `ui/subjects`, `ui/published`, the code of `ui/feed`, then those whose packages are written. No sign-in at a source can begin from Add until `intake/fetch` has an op for `browserOwner`.
6. Wave 3 (`wave3.json`), Wave 4 (`wave4.json`), the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459).

**For a split,** the brief is `docs/engineering/slices/contracts/DESIGN-BRIEF.md`: one worker, one page, no code.

## Open with Bob, in the viewer

He can't look a question up by its key: in anything he reads, name it by what it asks (Arch, 24 December).

- **In chat, not in the viewer:** may 418 merge, though the permission check refused it?
- **Decided under 494 and built so:** `qfaxh2a1r` (which AI account packages are written anew), `qbsjzg1pd`, `qa60sa6pq`, `q682qz4dd`, `qw3xp18ne`, `qqq4wz4tw`, `q9hz3kaad`, `q2dh28qmq`, `q7n0rvg5d`, `qrsq7qgqv`, `qjmn2740s`, `q7d14h1n7` (streets in agendas; not yet built so).
- **Decided for the designs, nothing built:** `q85w3kpdt`, `qny0exanm`, `q6nvarze9`, `qnyhe57s7`, `qtf3kk4sw`, `qc5c2wp2h`, `qwxyq8vv6` (what becomes of the assistant's work when its member leaves the project).
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good should ask the password (462 says yes); and where he sees the marks against AIs on the published list; and whether, before a first team uses the program, one reading is made across all packages for what can't be undone.
- **He is back at times** (he wrote on 24 December), and 494 stands until he says otherwise. Technical, for you: an expunging's rung is `terminal` in the kernel and the template and `irreversible` in `slice/operations`, `slice/looks` and `intake/capture`; make it `terminal` everywhere, with each package's next change. And a recipe from outside should be held to `found/calc`'s `cells` bound, with a figure in `found/runtime-limits`.

Held: no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, aren't offered before they are tried.

Bob wants usage not held back until 26 December. How he works with us is in [`workflows/README.md`](../engineering/substrate/workflows/README.md), "The session that coordinates" (488).

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Next free: 534, given out by Arch |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md). Each open pull request has a page of its own in `port/owed/` on its branch, taken in once it merges |
| What every slice contract keeps | [`RULES.md`](../engineering/slices/contracts/RULES.md) |
| How a package is built; how units are run | [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| The checkers' findings, as returned | `claude/p11-evidence` |
| Designs of a division, material for the splits (528) | `claude/p11-acquire-split`, `claude/p11-capture-split` |
| Port #12's workers | their transcripts stand in its own container alone, and go when that is reclaimed: `/root/.claude/projects/-home-user-civicsmith-next/76144da0-8e2e-53cc-a6dd-6f80c56a849e/subagents/workflows/`. Not pushed, since the repository is public |
| The sessions | Port #12 (`session_018BhcefMbM8dpT36RhPBNiB`) is depth 6 and the last. The discussion session is Arch #10 (`session_018Bhceddm8Bxf6RrNHnjbWY`; [`DISCUSSION.md`](DISCUSSION.md)); it gives out §6 numbers, and wants only results and stops |
| The prompt for a session | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
