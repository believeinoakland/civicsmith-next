# Unit 9, part A: what stands and what is next (1 January 2027)
Stopped by the coordinator's word after the contracts. Branch claude/sm-b29-told, pushed, 8e9cdea340, on 2fc458f86b. Order of authority as before: arch-answers.md, paper-read.md, paper.md. `as/` = packages/slice/assistant/src/.

## What stands: (1), the contracts, one commit
Checked: types green of all that rests on slice/answer-check and ui/feed, with edge/words (229 tasks, 38 run); biome ci 0 errors; package-keys fine. **No test was run. `canon merged --dry-run` wasn't run,** and owed/b29-told.md, pr-a.md aren't written.
- slice/assistant `RunEnd` has `declined`; item `run_ended` lists it. The two rules are reworded as paper-read.md has them. 99,947 bytes: **53 left.**
- slice/answer-check `ReadInRun.looked` has `of: Id<string> | null`. as/using.ts fills it from the look's entity. **The check doesn't read it yet.** test/support.ts `look()` gives `of: null`; (3) needs it as a parameter.
- slice/run-kinds has the type `MembersOnlyUncounted` = "members_only_uncounted". I put it there and not in slice/looks, since 70 packages name slice/looks as a dependency and 5 name slice/run-kinds; the log takes any code as a condition. Its words stand in edge/words codes/slice-looks.ts, as the reading says, with a line in edge/words test/read.ts (`READ_AS`).
- ui/feed has `run_declined`; app/plane asked-runs.ts maps `declined` to it.
- Words in edge/words: "Its AI declined to answer"; the queue's and the feed's sentences word for word from paper-read.md 8; "Texts that only members may read weren't counted."
- Nothing ends a run `declined` yet, and no look has the condition yet. No word to an AI has changed.

**Part B can begin** on `declined`, `run_declined`, `looked.of` and the condition. Its own are the panel's sentences of `declined` and both sentences beneath an empty look (screens.ts).

## Not in the contracts yet, since each comes with its code
`sentenceAround` of slice/answer-check (4); the setting `binds` of fleet/agent (6); what substrate/money's Find says (6).

## What the code says and the paper doesn't (by reading, nothing run)
**(2) who may learn of what**
- The rows of a package's request (id `request`, as/carried.ts `keepGiven`) and of turns (id `turn/<run>`) have role `read` too, so `rowsRead` and `lostFrom` already have them. `lostSome` (as/entering.ts) goes through `used` words alone, so it judges turns by `tellable` and the request by nothing.
- Request rows exist only where the kind's receiver is a tool that proposes.
- `mayHaveTold` and `lostFrom` filter on `sort === "document"`: that filter is the fault in both, beside the call of `aiMayHave`.
- In `reads` (as/using.ts) `of` holds `things` and `work` as well; only `documents` is asked.
- `rowsOf` in as/carried.ts isn't exported, and carried.ts imports read.ts, not asking.ts; asking.ts importing it makes no circle that I saw. Its rows for a told run carry `within` = that run's number.
- Not looked up: `wholeRestriction`, its owner and what it gives for a question, a fact or a norm.

**(3) "nothing was found"** (slice/answer-check src/judge.ts)
- `absenceFails` is at about line 427. `failsBy` (line 98) blanks known names of two words or more before it; `sentence.whole` is what the name must be sought in.
- `covered` takes any empty look; `known` takes any word that `namedBy(readings, …)` has: those are the two holes.
- `Readings.rested` (src/readings.ts about 449) matches a look by `level` and `found` alone. src/without.ts:30 uses `looks` too.
- For a sentence that is `proposed` or `joins`, and for a `text`, the looks come by other ways (`judge`, line 591 on): follow each before writing the rule.
- Words kept by a run from before this commit have no `of`: compare by equality with an id, never by `!== null` alone.
- I had not begun the list of false sentences. paper-read.md 1 has the ways to start from.

**(4)**
- app/plane src/tools.ts `lookOf` (about 384): every answer to an AI has `membersOnly: true`, whether or not anything was left out (substrate/entities src/kept.ts:33). So `looked_indeterminate` with the condition replaces `null` where only that stands against it; `after` or `next` still gives `null`.
- as/using.ts `kept`: `look.state === "looked_indeterminate"` gives `looked: null`; the exception for the condition goes there, and `found` must then be false (today's line would make it true).
- as/composed.ts `wrongIn` is the one place for the ids of nbbywq8as; `isOurs` is today's exception. `textsIn` gives whole values.

**(5) a model's refusal**
- as/desk.ts `told`: `opening` is set only on the statement's own call, whose id ends with `OPENING`, so `opening === null` picks the run's call. End `declined` only where `run.work.stepName !== "mend"`; at `mend`, `comesOf` gives `unreadable` and `nextStep` goes to `send`, as today.
- `ended: "refused"` comes from the answer's `stopped` (fleet/agent src/worker/told.ts:43). fleet/agent src/worker/stretch.ts:612 doesn't ask a second time after a refusal.
- as/once.ts, last line of the asking: `answer.stopped === "refused"` there becomes `failed("declined")`. Keep it out of `PASSES`; put it into `PASSED_OVER` of slice/watches src/judged.ts:41.
- A standing question's reading that ends `declined` is told as `reading_ended` (as/moves.ts:181): right as it is.
- edge/words refusals.ts has no entry `too_long` or `unreadable`, so I don't know where a translation shows such a code. Look there before adding `declined`.

## Next, in the order of the task
(2) whole, with the last of ndcgpp9s7 (app/plane src/assisting.ts about 143 to 163, not read by me); (3) whole; (4); (5); (6): n0tbg9zbq, substrate/money, and ui/feed's rest. Then owed/b29-told.md, `canon merged --dry-run`, pr-a.md.

For pr-a.md from this commit: the type's place (above), and that the two rules were only said shorter.

## To run, once, by the last reader
slice/assistant, slice/answer-check, slice/run-kinds, slice/watches, app/plane, edge/words, ui/feed, substrate/money, fleet/agent, and what the gate counts beside them. Old cases that turn: those named in paper-read.md 1 and paper.md §5; none was touched yet.
