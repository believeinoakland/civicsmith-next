# The old cases of items 1406 and 1407, searched against the joined code (1 January 2027)
Branch claude/sm-b31-old. Compared: 34a7afe551 and claude/sm-b30-ai, first at 69b7fc125e and then at b16816d5ea (merged in). By reading; no test was run.
**No old case was found untrue beyond those that the units changed themselves.** Mended were three pages of what is owed, no test and no code.

## What weighs, for whoever runs the suites
- Cases that the units brought up to date by reading and that haven't run since: slice/answer-check sentences, borne, answers; edge/words read.ts and unmet-types.ts (bound.test.ts). I walked each row of the first three through `absenceFails`, and each type of run-states, answer-check, run-kinds and ai-jobs through `judge` of bound.test.ts: they hold.
- slice/run-states is the one package with no script `test` (the other packages of types alone have one that finds no files). So it isn't in suites.txt.
- origin/main (4 commits further, item 1411's documents) isn't taken in.

## Changed packages
- **substrate/money** (find.ts: three parts more in `shown`): searched, nothing. find.cases.ts 88 to 110 and 432 compare `shown` whole, and the world's reader answers `{ amount: null, period: null }` (reads.cases.ts 196), so that no part comes.
- **found/ai-jobs**: searched, nothing. The pins are of each job by itself and no shared word changed; laid.test.ts 104 has `JOBS_OFFERED` empty, as it is.
- **fleet/agent** (`nextStep`'s way, an order with `answer: null` bare, an empty reply given in): searched, nothing. Of stretch.cases.ts only 394 and 539 order plain words; they look at the answer and the count of calls, and neither reply is empty. `SAID`, `RULES` and the version are as they were.
- **slice/find** (`tally`): searched, nothing. A level `content` was whole only where the passages were searched and told, before too (search.ts 110 to 130; lanes.ts 328).
- **slice/answer-check**: nothing beyond the units' own changes. support.ts gives `looked.of`.
- **slice/run-kinds, slice/run-states**: a type more, types alone. Nothing.
- **slice/watches** (`declined` passed over): nothing; no old case answers so.
- **slice/assistant**: searched, nothing. Looked for, by what changed:
  - the column `job` of `work`: no case writes that table by a raw INSERT (telling.cases.ts 403 sets another column);
  - `mayStillHave` at each look: old tools answer with `things` in gone-paper.cases.ts alone, which asks `seen`, `counted` and `findsIn`, none of which goes by it; `over.record` there isn't asked as an AI's own run;
  - the refusal `request_absent`: asking.cases.ts 560 to 670 hands over work whose tool names nothing; carried.cases.ts 170 names a document that the run may have;
  - `declined`: no old case has a call that ended `refused`, nor an answer that stopped so;
  - `contact_given` for ids: request.cases.ts 37 and 38 hold, since a request's own id isn't among what was handed; desk.cases.ts 560 too;
  - `looked`: world.ts 491 looks at an address and at the level `documents`, so it bears nothing out, as before;
  - the events and states of states.cases.ts: no new one.
  - New cases held against code that came after them: searching, searching-bounds (the search was parted into functions, and `found` has `title`; each compares named fields), given-out, exchange, second-look, whole-run (the second reading's `mayLookOn` and `isIdle`), believed, still-had. They hold.
- **edge/words**: bound.test.ts and say.test.ts by reading. No new sentence has a word that is avoided, British spelling or a placeholder without a value; `declined` of the refusals is declared by no op, so SAME_CONDITION stays. The sentences that the second reading worded anew are locked nowhere.
- **ui/feed** (`run_declined`): nothing; no case lists the codes.
- **ui/ai**: nothing. Old cases have no sentence that rests on a look, and no result with `searched`. searched.test.ts holds against the line beneath each sentence that differs: its list has the line twice, in that order.
- **app/plane**: nothing beyond the units' own (tools.test.ts). workers/assistant.cases.ts hands a question's work over and looks at questions of the run's own project: both may be had.

## Unchanged packages that use what changed
Nothing in any: slice/project-journal, slice/projects, slice/standing, slice/run-web, slice/restore, ui/action, ui/case, ui/document, ui/find (records-said.ts passes over a part that is true or false), ui/home, ui/matter, ui/projects, ui/question, ui/settings, ui/shell, ui/subjects, fleet/ai-tester, dist/ai-scorer, intake/acquisition (the transcriber's refusals), substrate/organisations, kernel/dimension.

## Mended: docs/engineering/slices/port/owed/
- b30-search.md, new: nobody must act on `nextStep`, `StepOrder`, `SearchAsk`, `ReadAsk`. Without it the merge raised a notice on fleet/agent, "who must act is not stated".
- b29-told.md: `AskedRun` named beside `AskedRunSays`.
- b30-from-record.md: said that nobody calls the jobs and that the driver, the result and the lines are owed. They are built here; papers' own days are what is left.

`canon merged --dry-run`: "The merge would raise no contract notice", against origin/main and against 34a7afe551. `package-keys --check`: right. `biome ci`: 0 errors.

## suites.txt
26 suites, each behind those that it rests on. 12 are of changed packages; 14 are due by a changed item: slice/project-journal, projects, run-web, standing; ui/action, case, document, find, home, matter, projects, question, settings, subjects. Due too and left to ci: fleet/ai-tester, ui/shell.
