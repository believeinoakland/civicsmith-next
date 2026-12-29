# w7-sweeps

**Done, committed on claude/w7-sweeps (not pushed, no pull request).** `slice/sweeps` holds its own code, moved by `git mv` out of `slice/operations`: runs, matching, proposals, the slate, their tables (`sweep` for `held_since`, `run`, `run_page`, `run_link`, `swept`, `open`, `proposal`, `reached`), two consumers (`gathering-sweep`, `sweep-findings`), its items, its forgetter and its kind. `slice/operations` keeps watches and named requests, and gained the paper's section for the package that sweeps (src/for-sweeps.ts). app/plane, edge/words (vocabulary `sweeps`) and tools/world-standing-acts are in step. Page: docs/engineering/slices/port/owed/w7-sweeps.md.
Contract sizes: slice/sweeps 38,017 bytes; slice/operations 73,545 (94,554 before).

**Waits for nothing:** 727 is on main (25 December, 17:44 UTC). origin/main was merged in before the last checks; merge it again before landing.

**Contract changes against the papers**
- `judgeStanding` answers `Outcome<true, StandingRefused>` and not a code or `null`: else a refused proposal could not tell which field is wrong or which address is closed.
- `captureCame` takes `served` (`CopyServed | null`), as `requestsEnded` told it, and never answers `refused`: else an archive's copy of what is held already would read as the publisher's, and end a run of failures.
- `OperationsStart` has lost `provenance` and `work`, which nothing there uses now; the page of the unit before left that to the next landing.
- `acceptStanding` refuses `other_project` (new, by the paper) and no longer `project_unknown`. Its words are in edge/words.
- `readSweep` and the project of `dueSlate` aren't here; they alone stay in docs/engineering/slices/splits/contracts/slice-sweeps.ts. The paper of slice/operations stays whole, with the two items above corrected.
Must act: none, for each contract (`canon merged --dry-run` raises no contract notice). ui/intake, the one user outside this change, takes everything from slice/sweeps already and takes up no proposal.

**Notices to close by the pull request's number**
- slice/sweeps, all 13 of the fold of the split, read and asking nothing more: n1h19z542, n1wm9dahz, n6cemq0eq, n9khf25d7, nd16wbzta, ndqn04zt0, nezkxmhcb, nf85ry8ae, nmcpgddzd, nngmfpj0f, nwqwaq4ct, nx9qdecv9, nxph46w1n.
- slice/operations nhdkf31v4: BOTH parts are met, though the task expected the first to stay open. `standAsked` lands here and promises it: a watch that stood already keeps an entry `changed` with the proposal it was taken up from. Tested in test/workers/proposing.cases.ts.
- The other notices on slice/operations are 727's to close. app/plane's ndfbs7y6r is not this unit's.

**Flaws met and mended, each with its test**
- A page or link that is gone counted as gone only since the last run where one between was refused or held back, so its removal was confirmed late or never. It now counts from the first run that said so, unless one between found it there.
- `sweepsRebuild`: in a copy put back, a run let go of what it waited for and never asked again in that run, though the contract promises it does. It asks again, and its budget counts the fetch once.
- An archive's copy of a link no longer counts as its source answering (as was so for pages already); no test of its own.

**Technical decisions, each with its tradeoff**
- The uptake of a watch that stood is written by `reviseAct` with the fields as they were. Tradeoff: its version moves, so a member who had it open reads it again before changing it.
- `edge/words`: the vocabulary `operations` still answers sweeps' codes, by naming `sweeps`, since ui/intake asks by it. Tradeoff: those codes are listed twice until ui/intake is next opened.
- `acceptStanding` judges in its transaction, after `keepBrowser`. Tradeoff: a refused taking-up has kept what the caller's browser presents, as for `changeSweep` already.
- The item kind `sweep_condition` keeps its name and words; its number is now `sweeps-1`.
- The tests' world of slice/sweeps starts the family by hand, as that of slice/operations does, since tools/world-standing-acts rests on both. Tradeoff: the long start stands in both (item 595).
- `checkStanding` asks `fieldFaults` of slice/standing-acts, so a request's fields are judged by slice/operations alone.

**Tests:** moved with what they prove. Mixed cases were parted: sweeps' halves of closing, enduring, expunging, rebuilt, requesting, standing and telling are in slice/sweeps' telling, enduring and expunging cases.

**Checked:** `pnpm typecheck` of everything; `pnpm check` of slice/sweeps, slice/operations, app/plane and edge/words; biome on all changed folders. All pass. The dependents' tests (slice/following, slice/import, slice/registers, which use the starter) weren't run: they are `ci`'s.

**Left:** the unit after builds slice/operations by its paper (`readWatch`, `readNamedRequest`, njh20b4hs), then `readSweep` and the project of `dueSlate`. What item 715 asks of sweeps isn't built.

**Questions for Bob:** none.
