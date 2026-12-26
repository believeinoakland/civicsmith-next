flb2-h5: done and committed on claude/sm-b2-h5 (worktree /home/user/sm-b2-h5), not pushed. The branch starts from 12e4aae55; origin/main has moved since (918, 920), and nothing in it touches slice/determinations.

WHAT WAS DONE (slice/determinations alone; edge/words needs nothing, the new field is no code)
- Every change of the feed tells `restsOnUnpublished: boolean | null`: whether the determination rests, from then on, on a held finding not yet published. `tell` (src/feed.ts) works it out in the change's own transaction, as `rests` reads at that instant.
- `reevaluate` told `settled` before it kept what the new look rests on, so the field would always have said false. The findings are now kept first (`actOn` takes them).
- `republished` is told once, after every finding of the determination has moved, so two cases coming out together don't leave the first row wrong.
- npddn0jnw: `republished` is told of a superseded determination too.
- Found here and mended: where a member looked, or superseded, between a case's publishing and the consumer's round, onto another held finding, nothing told that the first was out meanwhile. Both acts now take the editions first and tell `republished` before their own change. `takeEditions` moved from src/consumer.ts to src/feed.ts.
- Table `changed`, step 2: a nullable column `unpublished`. Rows from before read null. The table never leaves the team.
- CLAUDE.md of the package: two rows of its tables.
- Page: /home/user/sm-b2-h5/docs/engineering/slices/port/owed/flb2-h5.md. Design: /tmp/claude-0/s/216929619278/scratchpad/p19/small-h5/flb2-h5/design.md.

TESTS
- One new case in test/workers/told.cases.ts: held, looked at on a published finding, on a held one again, out and looked at before the round, superseded while held, out by a round. It begins with a row written under the table's earlier shape (h6t7f0 asks that of a migration).
- `pnpm check packages/slice/determinations`: passed. The first run failed on one type error of mine in src/determining.ts, mended. biome: clean.
- slice/success-records and app/plane typecheck; their tests were not run (ci does).

CONTRACT CHANGES
- `DeterminationsChanged`: the new field; `republished` "told of a superseded one too"; the warning to judge sight first.
- `merged --dry-run`: users edge/words and slice/success-records; one notice would be raised, to slice/escalation. Its "Must act" says what `movedAfter` reads and that `stoodBetween` and `happenedTo` go.
- Read for the others: slice/success-records gains `republished` of a superseded determination that a carried cure is of, which is right; app/plane reads the cures linked and ended alone.
- contract.ts is 90,626 bytes (was 90,168). The package's CLAUDE.md says nothing is added past 90,000 without as much taken out; I took nothing out, since the task says to keep the other items' words. The canon's limit is 100,000.

NOTICES
- Taken: nn54fvwh1, npddn0jnw. The second wasn't named in the task; it is the case the task describes (published later without an act), on the same item.
- Left open on this package, none of them touched:
  - nn1h913mj (Stirred): the next unit's.
  - n21zcw8gs (notes on rows against a kept text): waits on an item claude/sm-22-s brings to substrate/norms.
  - njyba7fef (fgqh1e, mark a norm that changed though the determination holds): asks for new contract and code, beside nn1h913mj.
  - nmv8bna9w (cyhzyr), n9xwqhfc7 (nh6ewp), nb2wezbkq (5cajqx): from their before and after they seem to ask nothing of this package, but I didn't check each cited site. Whoever lands this must settle them or have them settled: item 440 bars a merge while a notice that asks something of the code is open on the package.

DECISIONS (technical)
- The field is on every kind of change, not only made, settled and republished. Tradeoff: a small read at each row; no user needs a list of which kinds can move it.
- It goes by `rests` as read then, not by what the consumer last kept. Tradeoff: between publishing and the round another change may already say false, and `republished` then says false again. Both are true.
- null only for rows from before. Tradeoff: slice/escalation answers "can't be told" for a stretch that rests on those alone.

QUESTIONS FOR BOB: none. No canon entry was found unclear or contradicted.
FOR MEMORY: nothing.
