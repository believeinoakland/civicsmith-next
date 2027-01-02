# `w13-case-preparation-contracts`: account

**Done.** On `claude/w13-case-preparation-contracts` (committed, not pushed, no pull request): three papers in `/home/user/w13-case-preparation-contracts/docs/engineering/slices/splits/contracts/` and the page `/home/user/w13-case-preparation-contracts/docs/engineering/slices/port/owed/w13-case-preparation-contracts.md`. Nothing under `packages/`. `main` was merged in. No test was run.

| Paper | Formatted | Bound | Checkers |
|---|---|---|---|
| `slice-case-evidence.ts` | 73,293 | 74,516 | 1 (484 bytes to spare) |
| `slice-case-checks.ts` | 86,230 | 87,114 | 2, parting before `OnlyAReader` |
| `slice-case-preparation.ts` | 46,111 | 47,318 | 1 |

Source: `main` at `b63c016a9`, 114 items, the drawing's list exactly. By script each stands in one paper where drawn, but for `RegistrationRefused` (all three) and four divided: `startCasePreparation`, `expungeFromPreparation`, `CASE_PREPARATION_ITEMS`, `VoidCause`. 67 unchanged word for word, 47 changed; item by item with the reason in `/tmp/claude-0/s/952222146101/scratchpad/wave11-14-contracts/w13-case-preparation-contracts/changes.json`, which `build.mjs` there writes (it refuses a change that isn't listed). Type-checked with every paper on `main`, wave 12's three, and the slots of `determinations` and `withholding`: no error in ours. That `CHECKED` fails to compile without a cause was tried by taking one out; not tried for a missing want or row.

**New items.** Evidence: `reachOf`, `materialOf`, `momentOf`, `bytesOf`, `creditOf`, `evidenceStill`, `evidenceMovedAfter`, `creditsPublished`, `expungeFromEvidence`, `evidenceExpungedUnderHold`. Checks: `CHECKED`, `composeCase`, `judgeCase`, `judgeCaseNow`, `whatMoved`, `seenOfCase`, `caseWasPublished`, `tellOutcomes`, `OutwardActsForCases`, `expungeFromChecks`, `checksExpungedUnderHold`, `acknowledgedAfter`. Preparation: a rebuild (as the others), `registerPreparationHolds`, `preparationHoldReleased`, `preparationsResting`, `preparationsWorkedAfter`.
**Users of changed items:** `slice/case-signing` takes `CaseFault` and `CaseWant` from checks and `ProjectUnknown` from evidence; `determinations`, `action-dates` and `litigation-holds` as the page's table says; `edge/words` has the new codes. Nobody must act now.

**Notices, met in the words, closed with the code of:** evidence `nhg82s7ke`, `nqety7pt7`; checks `nrqwadcb6`, `n1psj4xka`, `npg7vb2t8`, `nq3g8n7s6`, `nxvmjcb0z`, `nf6xb9f2p`; preparation `n6h98r47s`, `n1ns85q53`, `ncq1cdkmv` (nothing is promised without the signer signed in), `nd8qpwt1t`, and `n87qzr6va` with the last of the three.

**The papers rest on three reads that don't exist yet.** `tiesMark` (`substrate/organisations`), `standingMark` (`substrate/analysis`), `originsMark` (`slice/question-reading`); words on the page. Without them a case could read held after a tie was disclosed, a calculation went stale or an origin came to be shared. They must be in before the code of checks.

**Decisions, each with its tradeoff**
- `VoidCause` stays in preparation, `MovedCause` is in checks, against the drawing's table of users: case-signing's line doesn't change. *Cost:* two names.
- `judgeCase`, `judgeCaseNow` in place of `judge`, `judgeNow`: `kernel/record` has the first name.
- One table with a line a check, `WANTED_AS` and `CHECK_VOIDS` read from it. *Cost:* the type is harder to read than a list. I chose which check each want stands for; `main` left it open.
- `withheld_source_misstated` voids by `source_lapsed`, not `check_fails`. *Cost:* members who joined see that a source's standing changed, as they already do for the others.
- A feed entry that names something stated voids at once, without comparing. *Cost:* some needless voids.
- What can't be worked out at once reads `undetermined` until the preparer opens the case or signs. *Cost:* a determination on it waits too; and `readPrepared`, a look, notes how far it went.
- Determinations are told after the closing commit (`tellOutcomes`), since no transaction spans two scopes. *Cost:* a moment in which an outcome still waits.
- Ties are attested under the prepared case's id, drawn first. *Cost:* preparing again asks for the owner's word again.
- Whether a member may see the source is noted as they choose their credit. *Cost:* sight given later isn't noticed until they choose again.
- A reason for relying on an unconfirmed document is judged as of preparing. *Cost:* a case may say "self-attested only" though a timestamp came since.

**For the units that move the code.** Five pull requests, `main` whole after each: (1) the three marks beneath; (2) the names, with case-signing's imports, once the contracts of waves 9, 10 and 12 are on `main` as contracts; (3) evidence with `tools/world-drafts`; (4) checks; (5) preparation with `slice/network`. (3) to (5) each with `app/plane` and `edge/words`. Two jobs for others, both before the code, none after. No package but the family itself takes a new handle now; no other world starts these pieces yet. `tools/world-drafts` starts `case-drafts` and `review-copies`. The writing of checks parts in three, of evidence in two; preparation has one writer.

**Not done.** No blind reading of the papers was made. The canon was not folded. The comments of unchanged items were moved and not read again one by one.

**Questions for Bob:** none. *Technical, for the coordinator:* `thinkingOf` takes what a case withholds by digest, case-signing's design (C4) wants ids; the papers follow the digests.

Read last from wave 12: `claude/w12-projects-contracts` at `ea48f1691`, not merged when I looked.
