# Left of br-words-8 (U8)
Head 9f5e2e5f1a on claude/br-words-8, pushed, with origin/main of 30 December (b01b11a74d) in. No pull request. **No test was run, `once` neither.** Passed: typecheck of question-keeping, inquiry, question-reading, citing, steps, understanding, contradiction-acts, case-checks, plans, project-stances, app/plane, ui/question, tools/world-questions (tools/world by understanding); biome; package-keys. b82225266f and 2d1fd10026 were read by the third reader, whose mends 5a5184a107, ba973adf4e and aeae1684e0 nobody else has read. The typecheck passed for the packages of these too: publication, action-keeping, action, case-check-forms, case-signing, review-copies, edge/words, ui/case; 646d135fed, 89b3a3423f and 8f62877dc7 were read by that writer. Where a note below says "worked on" makes the words a member's, design.md governs.

## Runs, lowest first (the new file of each first, by `pnpm -w once`)
0. slice/publication: test/unworded.test.ts, then the check
1. slice/question-keeping: test/kept.test.ts and test/free-words.test.ts, then the check
2. slice/inquiry: test/kept.test.ts and test/free-words.test.ts, then the check
3. slice/question-reading: the check (one read changed; its world tells what runs had read)
4. slice/citing: test/kept.test.ts and test/free-words.test.ts, then the check
5. slice/steps: test/free-words.test.ts, then the check (turbo.json: `free-words` left out of the parts kept by themselves)
5a. slice/understanding: test/kept.test.ts, then the check in full
5b. slice/project-stances: test/kept.test.ts, then the check
5c. slice/action: test/kept.test.ts, then the check; slice/plans: the same. slice/action-keeping, slice/case-check-forms, slice/case-signing, edge/words, ui/case (one row or one read each): their checks, or ci
6. Older cases that say now that runs' reading may be seen: slice/case-checks left-out and told-aside, slice/case-preparation agreeing, slice/case-signing (support): their checks, or ci
7. By ci: app/plane (compose.ts 2 lines, holds.ts 3, tools.ts 3 tools); all else that stands on slice/question-keeping

## Landing
- With claude/br-13c: slice/case-check-forms contract.ts is changed by both, far apart; slice/case-signing src/items.ts and edge/words have one row more here.
- With claude/br-contra-words: one conflict, docs/engineering/slices/port/owed/b16-why.md, bullets beside each other: keep both.
- With claude/br-case-words: the same one, and app/plane src/tools.ts (imports beside each other): keep both.
- slice/citing's contract: 99,873 of 100,000; whoever adds to it next splits it. project-stances 99,000 too. question-keeping some 89,000, steps 89,515, inquiry 50,500.
- tools/world: `here.seesRuns`, `false` until a test sets it, as where nothing is registered.

## To be read with care
- **slice/question-keeping src/raised.ts holds all of the question's.** The words don't stand in the document while they are the AI's: its title is `question_raised` and `surfaced.words` has them, because kernel/record lets only a member's own call expunge a document's history and a `WordsForgetter` has no call. They go into the document as a member takes the question up, words it otherwise, or a case publishes it.
- `viewOf` is the one door (`isTold`); `anyViewOf` passes it by for what a call has just made and for the removal. The scheduler's context is told all (`tellingTo`), else ageing and every reader that works by `whole()` would lose questions.
- `isStanding`: not taken up (by any act that makes the asker), not worded otherwise (`theirs` = 0), not a finding of a published case. `isWorkedOn` (`worked`) only keeps the question; `isWordless` (`gone`) is one whose words went.
- Removal: `goesWhole` where not worked on and nothing cites it (`isRestedOn`, edges severed too, every project's); else `losesWords`, which tells `words` in the feed and flags nothing, as an expunging of words by a member doesn't.
- Lines of the history: `act.made_by`/`made_at` (second migration), judged by `actsTold`, which slice/question-reading asks after `linesSeen`. `SuggestionActed.made` is the same for an account of slice/citing, so every removal of an AI's account now has a line of its own (`apart` in slice/citing src/expunging.ts), and naming such accounts alone no longer empties the question's earlier states.
- Expunging why an AI raised a question: a line of its own, told to who is told the why and to who did it; the line of what else went then has no reason.
- slice/citing: `at` of an account is in whole seconds, compared as text: what was read within that second counts as read before. Too much hidden, never too little.
- slice/steps: `proposal.theirs` (third migration); a position that names a proposal not told counts as the start; one whose words went is a place still for whoever would be told it, and for nobody else. `Eyes.thing` asks `questionSeen` for a question.
- Old rows: `surfaced.theirs` null and taken up unreworded counts as the member's; lines from before are judged by `madeIn`, hidden where in doubt.
- Forgetters of slice/citing and slice/steps are their own (they keep the hold's answer in a table), that of slice/question-keeping is `forgetsWords` of kernel/passages, with a new feed for app/plane holds.ts.

## Known, and left as it is
- A question that an AI raised before this keeps its words in the record's history of its document: they are hidden, and the forgetter can't take them from there. No real AI has worked for a team.
- What a project draws on is told to slice/inquiry by the scheduler, right after the stance is written. An expunging that falls between the two would still take the question whole.
- Once such a question went whole, a leg on it in another question is answered as on something gone.
- Packages that ask the record alone whether a call sees something it names by id still name such a question by its id, never its words: intake/interpretation src/parts.ts and src/state.ts, intake/capture src/filing.ts, slice/looks src/sight.ts (found by a search, not each followed through). `questionSeen` of slice/inquiry is there for those above it.
- slice/understanding `surfaceNoticed` has no `free` in tools.ts: its words are judged here, but the constant is that package's to export (U9). Until then a run's count tells of such a question to who sees the finding.
- ui/question and ui/projects needed no change: "No explanation is shown." and no removal offered where why is null.

- **Settled:** a matter of slice/plans and what arose from a reply (slice/action) keep the question, by `registerWorkReader`; determinations, breach-effects and norm-answers need nothing. No notice is owed.
- A step planned for such a question alone is hidden with it from whoever may not be told it, and is seen again once the words went.
- `thingsSeen` of slice/project-stances goes by the record alone, so an act's names may still hold such a question's id, never its words (`Reader.question` asks `questionOf`).
- Reads by `whole()` above that were looked at for the words of a question drawn on: limited-looks (open ones alone, which are taken up), success-records, breach-effects, norm-answers (no words), determinations' mark (sealed), chainRead (`seen` by the call). `thinkingOf` gave them out and is mended.
