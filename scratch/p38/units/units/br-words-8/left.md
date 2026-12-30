# Left of br-words-8 (U8)
**After the first reading (findings.md): three commits of the reader on dc5c5a66bc, 8f62877dc7 89b3a3423f 646d135fed; read by nobody but them.** Runs: slice/understanding's check in full now (its code changed), after slice/steps. The rest of this note is the writer's, brought up to date.

Head dc5c5a66bc on claude/br-words-8, pushed; it stands on origin/main at a9aa739852 (nothing newer at the push). **No test was run, `once` neither.** No pull request. Typecheck of every package touched and of ui/question, edge/words, slice/plans, slice/contradiction, slice/litigation-holds; biome; package-keys; stale citations (local): passed. No dependency added (kernel/passages, a dependency of slice/question-keeping already, is used at run time now). Read by nobody but its writer.

## Runs, lowest first (the new file of each first, by `pnpm -w once`)
1. slice/question-keeping: test/free-words.test.ts, then the check
2. slice/inquiry: test/free-words.test.ts, then the check
3. slice/question-reading: the check (one read changed; its world tells what runs had read)
4. slice/citing: test/free-words.test.ts, then the check
5. slice/steps: test/free-words.test.ts, then the check (turbo.json: `free-words` left out of the parts kept by themselves)
6. Older cases that say now that runs' reading may be seen: slice/understanding test/workers/noticed, slice/case-checks left-out and told-aside, slice/case-preparation agreeing, slice/case-signing (support): their checks, or ci
7. By ci: app/plane (compose.ts 2 lines, holds.ts 3, tools.ts 3 tools); all else that stands on slice/question-keeping

## Landing
- With claude/br-contra-words: one conflict, docs/engineering/slices/port/owed/b16-why.md, bullets beside each other: keep both.
- With claude/br-case-words: the same one, and app/plane src/tools.ts (imports beside each other): keep both.
- slice/citing's contract: 99,873 of 100,000; whoever adds to it next splits it. question-keeping 86,743, steps 89,515, inquiry 49,157.
- tools/world: `here.seesRuns`, `false` until a test sets it, as where nothing is registered.

## To be read with care
- **slice/question-keeping src/raised.ts holds all of the question's.** The words don't stand in the document while they are the AI's: its title is `question_raised` and `surfaced.words` has them, because kernel/record lets only a member's own call expunge a document's history and a `WordsForgetter` has no call. They go into the document as a member takes the question up, words it otherwise, or a case publishes it.
- `viewOf` is the one door (`isTold`); `anyViewOf` passes it by for what a call has just made and for the removal. The scheduler's context is told all (`tellingTo`), else ageing and every reader that works by `whole()` would lose questions.
- `isStanding`: not taken up, not worked on by a member (`isWorkOn`, `countTakenUp`; `surfaced.theirs` = 1), not worded otherwise (`theirs` = 0), not a finding of a published case. The last is my own addition: a project may conclude on and publish a question that nobody took up, and a finding may not vanish.
- Removal of an untaken question: `deleteBundle` by the scheduler's context, then the rows of every table; what rests on it is flagged (`gated_deletion`). It has no work of a member's on it but a setting aside.
- Lines of the history: `act.made_by`/`made_at` (second migration), judged by `actsTold`, which slice/question-reading asks after `linesSeen`. `SuggestionActed.made` is the same for an account of slice/citing, so every removal of an AI's account now has a line of its own (`apart` in slice/citing src/expunging.ts), and naming such accounts alone no longer empties the question's earlier states.
- Expunging why an AI raised a question: a line of its own, told to who is told the why and to who did it; the line of what else went then has no reason.
- slice/citing: `at` of an account is in whole seconds, compared as text: what was read within that second counts as read before. Too much hidden, never too little.
- slice/steps: `proposal.theirs` (third migration); a position that names a proposal not told counts as the start; one whose words went is a place still for whoever would be told it, and for nobody else. `Eyes.thing` asks `questionSeen` for a question.
- Old rows: `surfaced.theirs` null and not reworded counts as the member's; lines from before are judged by `madeIn`, hidden where in doubt.
- Forgetters of slice/citing and slice/steps are their own (they keep the hold's answer in a table), that of slice/question-keeping is `forgetsWords` of kernel/passages, with a new feed for app/plane holds.ts.

## Known, and left as it is
- A question that an AI raised before this keeps its words in the record's history of its document: they are hidden, and the forgetter can't take them from there. No real AI has worked for a team.
- What a project draws on is told to slice/inquiry by the scheduler, right after the stance is written. An expunging that falls between the two would still take the question whole.
- `rested_on` can no longer name a hidden question: one that rests on anything has a member's work on it.
- Once such a question went whole, a leg on it in another question is answered as on something gone.
- Packages that ask the record alone whether a call sees something it names by id still name such a question by its id, never its words: intake/interpretation src/parts.ts and src/state.ts, intake/capture src/filing.ts, slice/looks src/sight.ts (found by a search, not each followed through). `questionSeen` of slice/inquiry is there for those above it.
- slice/understanding `surfaceNoticed` has no `free` in tools.ts: its words are judged here, but the constant is that package's to export (U9). Until then a run's count tells of such a question to who sees the finding.
- ui/question and ui/projects needed no change: "No explanation is shown." and no removal offered where why is null.
