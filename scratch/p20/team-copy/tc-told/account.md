tc-told: slice/restore tells intake/source-parts of each copy it puts back.
Committed as 706946df1 on claude/tc-told (worktree /home/user/tc-told), on main at 6ceb8e00d (694). Not pushed, no pull request: whoever lands the unit does both.

DONE
- `RestoreStart` takes `sourceParts: SourceParts`; app/plane gives it the handle `parts` (src/compose.ts).
- `completeRestoration` calls `copyPutBack(parts, export id, kindOf(manifest), manifest.began)` in the call that completes the copy: after the store closed the restoration and every rebuild is done, just before the log's entry and the step `completed` (src/write.ts). `restorationUnderway` is still true then, so no act of the team comes first. A stop between the two comes to the same on the next call.
- The tests' worlds of slice/restore (support.ts, whole.ts) and tool/team-copy start the real intake/source-parts. The two small worlds got a scheduler whose alarm is never set. The lists of readings in checking.cases.ts and releases.cases.ts, and the list ITS_OWN in whole.cases.ts, name the new package's readings and its table `put_back`.
- One test added (putting-back.cases.ts): a reduced copy is stopped after the telling and before completion, then started again and completed. `sourcePartStanding` answers a member that one copy, once, with `taken` = `began` and `putBack` = the first instant.
- `pnpm check` of slice/restore, app/plane and tool/team-copy passed; biome is clean; key lists are current and no citation is stale. edge/words was not run: no code was added.
- The unit's page is docs/engineering/slices/port/owed/tc-told.md. Both packages' CLAUDE.md name the new dependencies.

CONTRACT CHANGES (slice/restore)
- `RestoreStart`: one field more. Only app/plane starts restore in the program, done here.
- `completeRestoration`: one sentence more, and a citation of j3d8gp. It is asked and answers as before.
- Must act: none. `canon merged --dry-run` says that the merge would raise no contract notice.

NOTICES
None taken or closed. All four on slice/restore ask for more than this unit builds, and stay open for the complete copy; name them in the pull request's description:
- n6c5b8h02 (j3d8gp): met for a reduced copy only. What holds while a complete copy's source part is closed isn't built.
- n049b2t3n (m99y27): tables that leave only locked are refused open already; the locked parts are not taken yet.
- neqnpx95g (v0y95w): a complete copy is still refused (`kind_unread`).
- nrm72yf4t (rv86d1): the source part of a complete copy can't be opened later yet.
On tool/team-copy, of which only the tests' world, package.json and CLAUDE.md changed, n5qwgj44g and nbjhtb5sp also wait for the complete copy.
For the landing: `canon notices --below slice/restore,app/plane,tool/team-copy` lists 21 open notices, these six among them; the others are on packages this unit doesn't change. The coordinator has to say how they stand to this merge.

DECISIONS (technical)
- When the copy was taken is the manifest's `began`, not `made`. The record isn't held still while it is read, so only what was recorded before `began` is sure to have been there to take. Tradeoff: something recorded between the two, and carried, counts as possibly missing, which warns too much and never too little. intake/sources compares nothing with this instant: consents and withdrawals govern by their own days, so nothing else rests on the choice.
- The telling comes after the rebuilds and not right after the store closes. Tradeoff: an owner's rebuild can't read that a copy was put back; none does. In return it stands beside the completion, and needs no step of its own.
- The scheduler and the parts are started by about 25 like lines in each of the two small worlds, and not by a shared starter in tools/, since the task named no tool to change. Tradeoff: a change to `SourcePartsStart` is made in both.
- To stop between the telling and the completion, the test gives restore alone a clock that throws (`restoresBy`), as restore reads its clock only once it has told. Tradeoff: if restore read its clock earlier, the test would fail at `putBack` or at the stop, and would have to be mended.

FOR WHO COMES NEXT (claude/tc-restore)
- `copyPutBack` throws for a complete copy with a page wanting. So every part page is to be kept (`keepPartPage`), and its absence refused, before the last call of `completeRestoration`. The kind is passed on already.
- No screen reads `sourcePartStanding` yet, so the warning itself still stands nowhere.

QUESTIONS FOR BOB
None new. q945n7yqb (the warning never ends) and qs50tj6m6 are both still unanswered; nothing here goes against what was decided on the first, or builds what waits for the second.
