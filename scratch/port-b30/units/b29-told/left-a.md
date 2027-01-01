# Unit 9, part A: what stands and what is next (1 January 2027, second writer)
Branch claude/sm-b29-told, pushed, 8d7846de53. Order of authority as before: arch-answers.md, paper-read.md, paper.md. `as/` = packages/slice/assistant/src/. main isn't merged in since 2fc458f86b (29 commits behind): take it in before the next run.

## What stands, each whole
- **(1) the contracts** (8e9cdea340). For pr-a.md: the type `MembersOnlyUncounted` stands in slice/run-kinds; the two rules of slice/assistant were only said shorter.
- **(2) who may learn of what** (0e0a80a61b), with the last of ndcgpp9s7. The places: places.md. `mayStillHave` in as/read.ts.
- **(3) "nothing was found"** (8d7846de53). What it is held against: false-sentences.md. `absenceFails` in slice/answer-check src/judge.ts, `unfound` and `tellsOf` in src/readings.ts. It bears nothing out for a real run until (4) hands it an empty look.

Checked: types of all that rests on slice/answer-check, slice/assistant and app/plane green (229 tasks); slice/assistant test/still-had.test.ts, app/plane test/policy-work.test.ts and slice/answer-check test/nothing-found.test.ts passed, each run once. `canon merged --dry-run` wasn't run; owed/b29-told.md isn't written; pr-a.md has (2) and (3).

Sizes: slice/assistant contract 99,956 bytes, **44 left**.

## Not in the contracts yet, since each comes with its code
`sentenceAround` of slice/answer-check (4); the setting `binds` of fleet/agent (6); what substrate/money's Find says (6).

## What the code says and the paper doesn't (by reading)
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

- For (4): only a look at `content` (`namingDocuments`) bears a sentence out; one by `meaning` (`concerns`) that found something undoes it, so its `of` matters as well.

## Next, in the order of the task
(4); (5); (6): n0tbg9zbq, substrate/money, and ui/feed's rest. Then owed/b29-told.md, `canon merged --dry-run`, the rest of pr-a.md.

## To run, once, by the last reader
slice/assistant, slice/answer-check, slice/run-kinds, slice/watches, app/plane, edge/words, ui/feed, substrate/money, fleet/agent, and what the gate counts beside them.
Old cases brought up to date by reading and not run: slice/answer-check test/sentences.test.ts, borne.test.ts, answers.test.ts, without.test.ts, support.ts. Still to turn: app/plane test/tools.test.ts:252, its name and :255, with (4).
