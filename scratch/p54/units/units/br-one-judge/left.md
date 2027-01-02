# Left of br-one-judge (30 December 2026)
claude/br-joint-40 is at 02acb00efa, pushed, no pull request: joint 39 (3d759f6d8e) with claude/br-due-lines (0d8e08b72b) merged in, and nothing else. **Item 1297 is not built:** design.md says why, and asks for a decision. **No test was run, `once` neither.**

- The merge: no conflict; its tree is exactly git's own merge of the two. The one file that both sides changed is edge/words src/words/screens.ts. In substrate/obligations joint 39 changed force.ts and whom.ts, br-due-lines lines.ts, rests.ts, stands-on.ts and transitions.ts, so neither lost anything.
- The type check of the whole tree (226 tasks), biome and package-keys (35 lists) pass.

## Runs
Joint 39's list (../br-joint-39/left.md) with br-due-lines' (../br-due-lines/left.md), each package once. New beside joint 39's: found/civil-time; substrate/calendar (first `once test/doubtful-lines.test.ts`). In substrate/obligations also first `once test/doubted-lines.test.ts`. slice/action-dates, ui/action, ui/subjects, edge/words and substrate/obligations have changed since joint 39's run, so its passes there don't count here.

## Open
- `nrjqw7mwz` stays open. ids-final.txt is empty on purpose, since whatever stands in it is closed.
- Whether to build way 3, in two units, on a branch after this joint (design.md, the end).
