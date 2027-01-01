# Notes on the folds of items 1406 and 1407
Read only: no test, check, build, map or AI model; nothing folded. Code: /home/user/w1407 at af41a843be7, lines under packages/. All seven keys start from the canon as it stands: none is in the drafts of 1396 or 1398. `mk.py` makes both files from src-*.json.

## Per row: fold-1406
1. **ej0xnp** (sources: K1474 and a journey). The old sentences are kept; added is what the AI may say of an empty search. Borne out: slice/answer-check contract.ts "Rule: that nothing was found", judge.ts:426-465; ui/ai conversation.ts:488-517 (the lines beneath). Worded otherwise: the description's "of the documents' words" became "never that the team holds nothing", which is what a member would be misled by. Said too: of a name without an entry it can't (n0rhy0qt4 stays open). "Where nothing is held, it says so" stands as it was; the addition says how far that goes.
2. **arfq6z**. app/plane/src/tools.ts:387-418. **The description names the row Content alone; there are two such looks,** `concerns` at the level meaning and `namingDocuments` at content, and both are kept with the condition. So both rows are changed. Any thing of the registry, not only a body. An empty look with more still to read isn't logged.
3. **7h7gk4**. slice/assistant desk.ts:433; ui/ai conversation.ts:347, :416-427. "With what may be done instead": words, no act beside them, so the list of acts stays.

## Per row: fold-1407
4. **b7szx9**, retitled. found/ai-jobs from-record.ts; slice/assistant exchange.ts, searching.ts, jobs.ts; offered.ts:4 (`[]`). Beyond what the description asks:
   - "each with its paper, page and day": **neither page nor day is shown.** The day is null (exchange.ts:92); for the page, restsShown (conversation.ts:491-499) gives the paper's name and the quote. The address is kept. The design words stay, and both are named under "not built". The description has the day only.
   - "says which pages were read": it tells counts alone (ui/ai searched.ts). Worded so.
   - The second look and the AI's other words (rulings 46 to 51) were missing in the description's fold: added.
   - "What doesn't fit one message is asked in parts" isn't true of a question, which is never cut (contract.ts, `answerFromRecord`): excepted.
   - A question comes as an answer, not a proposal: added to that list.
   - Last line: a run asks for this job in the tests alone; for the five others no run does (jobs.ts). "(Not built yet.)" stays for those five only.
   Owes: slice/assistant (the four gaps), ui/ai (page and day shown). The second isn't in the description.
5. **0cznyk**. matter-numbers.ts, contract.ts `numbersOfMatters`. As described.
6. **emxbh9**. slice/find search.ts:128, :143; contract.ts:429, :820. As described. Title stays.
7. **fzfabr**: **missed by the description.** It said that the assistant "turns the result into a proposal", which is untrue of a question; and that the program itself searches there (record-looks.ts, tools.ts `driverLooks`) stood nowhere.

## Left as they are
- **9q8thz** (named by the description), and **w5j55g**, **pk6684**: each says in passing "the tally every passage answer carries". They are overviews; the exception stands in the rule, emxbh9. To change one word in three entries wasn't worth it. Yours to overturn.
- 8bzc9n is folded. s9p9w3 is in S/f/f1396/fold-case.json and needs nothing from here (nvfsxd2z9 stays open for ui/find).
- Looked at and not contradicted: r6qz6p (the panel names the levels), xsbbax, 5bp3ng, d7c9f2, gzmswj, 24z7dk, 86ma6q, trqgam, weerrh, 3axwg0, hjk254, hrs4jx (the exchange's words go with the run's), mcr5sh, fte9vh, kpwtmx, 9mfang, htd9m6. The last one says nothing of a part that an AI declined to look through; the description doesn't ask for it, and nothing in it is made untrue.

## In the code, to be looked at
- Ruling 38: a sentence of a paper that the check would hold back is shown alone where the next one doesn't help (exchange.ts `resultOf`). The check's own rule is that "The council approved the lease" stands only with "But the check bounced." beside it. Here it can stand without. It is the paper's own sentence, and no team gets it yet; a matter for the trial.

## Retitling b7szx9
Old: "Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim".
**A package implements it: found/ai-jobs.** So `canon package-keys packages/found/ai-jobs` has to be run after the fold, and its CLAUDE.md committed: ci compares the lists of changed packages (ci.yml:88), and would stop the next pull request that changes that package. The comments in code aren't compared. Those that cite the old title (by file:line):
- packages/ui/ai/src/searched.ts:51
- packages/ui/ai/test/searched.test.ts:47
- packages/slice/answer-check/contract.ts:185
- packages/slice/assistant/src/exchange.ts:4
- packages/slice/assistant/src/exchange.ts:57
- packages/slice/assistant/test/workers/exchange.cases.ts:80
- packages/slice/assistant/test/workers/second-look.cases.ts:25
- packages/slice/assistant/test/workers/whole-run.cases.ts:21
- packages/found/ai-jobs/src/days-gone-by.ts:51
- packages/found/ai-jobs/src/two-editions.ts:246
- packages/found/ai-jobs/src/carried-out.ts:203
- packages/found/ai-jobs/src/for-and-against.ts:77
- packages/found/ai-jobs/test/from-record.test.ts:28
- packages/found/ai-jobs/test/recipe-asked.test.ts:65
- packages/found/ai-jobs/test/told.test.ts:13
- packages/found/ai-jobs/test/editions-asked.test.ts:56
- packages/found/ai-jobs/test/twice-and-days.test.ts:21
- packages/found/ai-jobs/test/rule-beside-record.test.ts:63
- packages/found/ai-jobs/test/another-account.test.ts:51
- packages/found/ai-jobs/test/names-read.test.ts:48
- packages/found/ai-jobs/test/recipe-out.test.ts:139
- packages/found/ai-jobs/test/editions-in-parts.test.ts:89
- packages/found/ai-jobs/test/parts.test.ts:85
- packages/found/ai-jobs/test/parts.test.ts:191
- packages/found/ai-jobs/test/rule-in-parts.test.ts:86
- packages/found/ai-jobs/test/grouping.test.ts:41
- packages/found/ai-jobs/test/editions-again.test.ts:16
- packages/found/ai-jobs/test/for-and-against.test.ts:53
- packages/found/ai-jobs/CLAUDE.md:12
- packages/found/ai-jobs/contract.ts:37
- packages/found/ai-jobs/contract.ts:169
- packages/found/ai-jobs/contract.ts:217
- packages/found/ai-jobs/contract.ts:266
- packages/found/ai-jobs/contract.ts:331
- packages/found/ai-jobs/contract.ts:481
- packages/found/ai-jobs/contract.ts:587
