# 8b: left (reader and lander, Port #30, 29 December 2026)

Read blind and mended; the pull request is open (see its number in body.md's last line). Left: ci, the merge by the coordinator, closing the notices body.md names.

Read by nobody but its writer: the reader's own mend 2a0895005 (slice/norm-answers src/reading.ts `documentsUnnoted`, `documentsHad`, `hadOf`; its case in test/workers/reading.cases.ts; three sentences of contracts).

## What each branch must do as it takes main in (tried with `git merge-tree`)
**claude/br-6b2-d**: conflicts in slice/norm-answers alone.
- `CLAUDE.md`, the list of ops: keep both (`noteNorms` here, its own new names there).
- `src/for-above.ts`: imports (both), and `normsHeld`: its `isPairHeld` in place of the inline test, with this branch's `noted`, `rests`, `rested` in the answer. `documentsHad` takes the working, not the pair.
- Nothing else here reads differently for it, but `NormRead.withheld`: it is told before a change is noted too.

**claude/br-6b2-part**: conflicts in slice/norm-answers (`contract.ts` NormHeld, `src/for-above.ts`, `answers.cases.ts`) and slice/determinations (`contract.ts` DeterminationInLine, `src/beneath.ts`). slice/breach-effects joins by itself.
- `DeterminationInLine` takes `noted`, `rests`, `rested` of `NormHeld` and its `part`; `wasBroken` goes from it. `NormHeld.wasBroken` has no reader outside its package then: take it away with its function and the two tests' lines.
- It notes an outcome as another where the part alone changed (`isAlike` in `note`). Three places compare the outcome alone and must compare the part too: `documentsUnnoted` (slice/norm-answers src/reading.ts), `noted` of `NormHeld` (it holds outcomes; give the part with each), `isUnnoted` (slice/escalation src/line.ts).
- `noBreachOf` and the rule "how a norm pursued is settled" (slice/escalation): "no breach" where a list now speaks of another part than the one that was broken clears nothing by itself (vs0tsj, item 1114). `n9bpncw7h` stays open for that and is this branch's to close.

**claude/br-6b2**: joins without a conflict (its slice/norm-answers is main's).
