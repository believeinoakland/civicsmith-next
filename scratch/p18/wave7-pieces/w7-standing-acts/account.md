# w7-standing-acts, both writers

**Done.** `slice/standing-acts` holds the one table of acts and every write of one. `slice/operations` registers watch, request and sweep by `registerActKind` and keeps their columns in `source`, `sweep`, `address`, `look`, `run` and its other tables. app/plane, edge/words (vocabulary `standing-acts`), tools/world-standing-acts and a line of tools/template's README follow. Page: docs/engineering/slices/port/owed/w7-standing-acts.md.
Sizes: slice/standing-acts 80,098 bytes; slice/operations 94,002, PAST 90,000 (131,182 before; sweeps and proposals leave with the next landing).

**Departed from the task: nothing removes a whole act.** Item 716 (Bob, 25 December, on qny0exanm; canon jarf3z; origin/main's rulings-716-718.md) came after the task was written and closes qm0f8pp6d. So `{ whole }`, the state `expunged`, `what` of `words_expunged` and of `forget`, `forgetRequestsUnder` and the digest of a watch expunged are out of both contracts and the code, of slice-operations.ts on paper and of the contracts' page. n5ae0wmy8 is no flaw and is closed already. No test of `{ whole }` stands.

**Flaws closed, each with its test:** npecr7ev7 (`over`), nka9vbk56 (turns missed, in `noteTurn`), naj2pg6qt (`TurnOf`; in slice/operations a look that ends after its watch was stopped and set going again takes no turn of the new standing).

**Contract changes**
- slice/standing-acts against its paper: `ActTurn` `taken` has `by`; comments of `ActGoing`, `dueActs`, `moved`, `expungeStandingWords`; what item 716 takes out.
- slice/operations: 60 items removed, all taken from slice/standing-acts by everybody already. `OperationsStart` takes `acts`, and gives up `custody`, `activeMember` and `demandKnown`, which nothing here uses now. `OPERATIONS_ITEMS` has five kinds. `watchInvestigation` refuses `capability_missing` where a watch would be stood up, since `makeAct` asks for it. Must act: none for each (the page says why).

**Notices to close by the pull request's number** (`canon notices-done`):
- slice/operations: npecr7ev7, nka9vbk56, naj2pg6qt, nr2m970fa, n3a0ys94d, n9n9mf0br, n34zwv923. nhdkf31v4 STAYS open for the two landings after this.
- slice/standing-acts: n2vs6ey4k, n2vzqdb10, nb3y81ykh, nggf0nrys, nk22rtqrg, npyqjn48p, nrg1rxq3m, ntts594k5, nvfmkj8vc, nw5bhw3f7, nzk5ja0bv. n6pep3v4n and nc1veya21 (item 715) say what isn't built: read, nothing done for them.
- slice/sweeps has 13 of the same fold; that package wasn't changed: left for its landing.

**Decisions, each with its tradeoff**
- One table `source` for watches and requests, with the kind and project beside the act's id. Tradeoff: two columns said twice, neither of which ever changes; the feed of news and the search by address need no question to the other package.
- Whether an act stands is asked of slice/standing-acts for each row, never kept here. Tradeoff: a wake goes over the rows until one stands.
- Addresses are written in `moved` alone, so they can't differ from what the act says.
- A request whose document is a shell has no turn told (`never`), as `Running` promises; main told one.
- An item of a source out of reach is raised of an act that stands alone; main raised it of a stopped request that had its document.
- `changeSweep` and `ratifySweep` leave their judging to standing acts, after `keepBrowser`. Tradeoff: a refused act has kept what its caller's browser presents, which is no part of the act.
- `REASON_MAX`, `STANDING_LIMITS` and the like are imported from slice/standing-acts, not written twice.
- What a purge of one act removes in the middle of a look isn't guarded against, as on main.

**A flaw in intake/gathering, not mended or noticed:** `forgetRequestsUnder` throws when the hold was asked of the act, as its contract says to ask it, since the table `request` has no bundle column. Nobody calls it, and rulings-716-718.md takes it out when that package is next opened, so I raised no notice.

**Questions for Bob:** none. qm0f8pp6d is settled by item 716.

**Checked:** `pnpm check` of slice/standing-acts, slice/operations, slice/following, app/plane and edge/words, `pnpm typecheck` of everything, and biome: all pass on the pushed branch. origin/main has moved since and isn't merged in. A type error of tool/team-copy met on the way was a stale dist in this worktree alone.

WAITS TO LAND: claude/w6-family (no pull request opened). slice/operations' contract is past 90,000 bytes. Item 716 took `{ whole }` out.
