# 9a, the driver of the exchange, for one job end to end: answering from the record (item 1401)
**arch-answers.md (15:06 UTC) governs over this page; §4 says where each of its points stands.** Drawn 1 January 2027 by reading alone: /home/user/sm-b29-told at 2fc458f86b with the uncommitted files of unit 9's part A (lines may move), and origin/claude/arch41-search. Nothing was run, built or asked of an AI. \* marks an estimate or inference. as/ = slice/assistant/src/, fa/ = fleet/agent/src/.
**In short.** A member asks as today. The program searches, puts the pages into one message, and the exchange asks and sends back what is provably wrong. The run's answer is the papers' own sentences in today's `answer` form, which the panel already shows. First out of slice/assistant's contract: the types of how a run stands. No team reaches the new way while `JOBS_OFFERED` is empty.

## 1. Today, step by step
1. The panel sends `startRun` with `{ is: "ask", words, before }` (ui/ai/src/asking.ts:521). `started` (as/starting.ts:186) and `opens` (:53) judge it; `begin` (as/begin.ts:46) writes the run, its work, answer 1 and the words `asked`.
2. `credentialAndRun` (as/starting.ts) mints the credential and opens the run; `first` (as/moves.ts:134) takes the first step from `nextStep` (fa/table.ts:32). For `ask`: plan, look, compose, send.
3. The worker asks the desk: `next` (as/desk.ts:116) goes through `enters` (as/entering.ts:37: credential, project, `lostSome` :109) to `orders` (as/desk.ts:153: bounds, account) and `orderOf` (:221: the part's rules, the question as JSON, all found so far, the tools).
4. Each call: `#ask` (fa/worker/stretch.ts:500), `leave` (as/desk.ts:295), the provider, `told` (:389), `#came` (stretch.ts:601). In `look` the AI itself picks searches and pages: `usesOnce` (as/using.ts:85), `reads` (:150, by the run's own door), `kept` (:250: words `used`, rows `rests`).
5. A step's reply: `comesOf` (as/composed.ts:214). Of `compose`, `checkAnswer` judges **the AI's own sentences** (:311). What fails goes back once, as `mend`; what passes is the words `result`.
6. `goesOn` (as/desk.ts:63) moves the run in one transaction; `ends` (as/entering.ts:78) closes it. The panel asks `runProgress` (as/progress.ts:100; ui/ai/src/keeper.ts:275), keeps the answer on the device, says `answerTaken` (keeper.ts:314), and shows it by `resultShown` and `bodyOf` (ui/ai/src/conversation.ts).

## 2. After
| Step | What happens | Where |
|---|---|---|
| Start | `startRun` unchanged. An `ask` with empty `before` keeps `job = "answer_from_record"` where that job may start | as/jobs.ts, the one place that asks `JOBS_OFFERED` |
| Table | With that job: `exchange, send`. No plan, look or compose | `nextStep(part, at, came, job?)` |
| Search | In the loop of `next`, before `orders` picks an account: all in scope if it fits one message, else the nearest pages (`searchedFor`). Each search and page goes through the run's door and is kept as `used` and `rests`, as an AI's own look is | as/searching.ts, question-words.ts (Arch's), record-looks.ts |
| Message | The job is made from the pages held; `takenUp` or `begin`; the message's `told` and `said` are the order, bare, no tools, `answer: null` | as/exchange.ts |
| Call | Account, room, limits, meter, stop: today's `leave` and `told`, untouched | |
| Reply | `take(job, state, messageId, text)`; new state, result so far, counts and move in the one transaction of `goesOn`. Not ended: `sent_back`, and `exchange` again in the same pass; else `done` | branch in `comesOf`, before `cut` and `isObject` are judged |
| Second look | If something is left: other words asked once, searched, one more message on new pages alone; then it ends | as/exchange.ts |
| Result | The sentences named, whole, each `{ says: "quote", rests: [document, address, quote] }`, through `checkAnswer("answer", ...)`; beside them `searched` | as/exchange.ts |
| Page | Today's answer; under it how far it answers, days counted, what was read and what wasn't | ui/ai conversation.ts |

**The result's form.** No new member of `RunResult` (b21 had `job`), but one field more on `answer`, `null` for the old way:
`searched: { answers: "all" | "some" | "none" | null; left; counted: { from, to, days } | null; read: { pages, papers }; notRead: { pages, isMore, unreadable }; isCut } | null`. `answers: null` is "stopped before it was settled".
*Why:* device, deletion, `resultWithout` sentence by sentence, and the links to a page then hold as they are. b21's "told whole or not at all" holds for `searched` alone. *Tradeoff:* `legal`, `offers`, `asksBack` and `determinations` stay empty in the new way.

## 3. The smallest whole way, in commits
Each compiles, stands by itself and leaves today's runs as they are. All come after unit 9's part A.
1. **The split** (§5).
2. **`fleet/agent`:** step `exchange`; `nextStep` with a job; `exchangeTold`. At `exchange` the first turn is the message alone, and an empty reply is given in as `null` at once, never asked again with `SAID.putRight` (stretch.ts `#came`): a paid message that the exchange wouldn't know of. Of b21's unit F this half alone; the gate's half waits for G2 to G4.
3. **`found/ai-jobs`:** the job with its layout, checks and second message. The words come from ai-answering-faults.md, which isn't on main yet: layout and checks can be built before it, the words and their version not.
4. **The search:** Arch's two files with 1389 (3): letters with figures only beside "contract", "number" and the like; `tally: false` after the first search (one optional field of `slice/find`). Nobody calls it yet.
5. **`slice/answer-check`:** `searched`, and what `resultWithout` makes of it; words and lines beneath the answer (`edge/words`, `ui/ai`).
6. **The driver, one message:** jobs.ts, record-looks.ts, exchange.ts, the branches, two columns, the words kind `exchange`. `browse` joins app/plane's tools with `parts: []`, so that no AI is offered it: it isn't there today (app/plane/src/tools.ts:59), though its contract admits the assistant.
7. **The second look:** other words, and new pages with the sentences named before. The driver holds this round, since `Made.more` is a pure function of the replies and can't search between two askings.
8. **The proof:** from `startRun` to `runProgress` and `answerTaken`, replies by hand, with the cases of §9.

After it: the line "another amount stands with C-7731"; 9b, the stronger model (1373, 1374); dropping or adding a sentence (1375).

## 4. Where each of Arch's points stands in the code to be written
| Point | Place |
|---|---|
| (2) a second message on new pages hands over the sentences named before | The driver keeps them in the words `exchange` as quotes (document, address, text) and hands them in as `before`; the job lays them out first, with numbers of their own, so that they can be named again or in "differ" (found/ai-jobs, new src/from-record.ts; as/exchange.ts). They must be among what `mark` covers: the job's layout does that by itself. **BLIND:** each is asked anew whether it may still be had |
| (6) "material" among the rules told | `exchangeTold("ask", "answer_from_record")` in fleet/agent, commit 2, and so in `INSTRUCTIONS_VERSION` |
| (7) days counted only with "all", nothing differing, and no sentence under another contract's number | The job's `resultOf`, by `daysIn` (src/days.ts) and a count of `found/civil-time`; "another number" by the same reading of numbers as the search's `numbersBeside`, which then belongs in found/ai-jobs for both. Given as `searched.counted`; the panel only sets it out |
| (11) one number in "differ" only where that line holds two amounts or two days | The job's `check`, on `differ`; else it goes back once |
| (12) "P1" beside other sentences dropped as a slip of form; alone it goes back | The job's own reading of `sentences` and `differ` (`OwnRead`): dropped counts as a `FormRepair`; alone it is a finding. Which of the closed names of repairs fits is the builder's |
| (16) rows of a table run together into one sentence | A notice on `found/ai-jobs` (`sentencesIn`, src/sentences.ts:108), not this unit's code. I raised none: the coordinator or Arch does |
| (20) "none" with sentences can't be held to | The job's `check`: `isFirm: true` on that finding, as in another-account.ts:211 |
| (22) a paper's day in its title line where the record states it, never guessed | `papers[].day` of the job's input, `null` else; as/record-looks.ts takes it from what the record answers. **Which op gives a run that day wasn't looked up** |
| (23) pages left out show as a line without a number; no sentence is joined across the gap | The job takes a paper as **pages with their numbers**, not as one text as `Document` does; sentences are cut in each run of neighbouring pages alone. `PaperRead.pages` of the search has the places already |

## 5. What leaves slice/assistant's contract first
- It is at 99,947 bytes with part A's uncommitted lines: 53 are free. The driver needs some 700\*: `jobs?` on `AssistantStart` with its sentence, and one rule in the head.
- **Out goes "how a run stands", into a new package `slice/run-states`:** `RunConditions`, `StoppedBy`, `RunWait`, `RunEnd`, `RunStepName`, `AssistantRunState`, `RunStanding` (contract.ts:648 to 772): **7,885 bytes, types alone**, no table, op or state. `RunWaitsCode` and `RunEndedCode` go along.
- Not into `slice/run-kinds`: these types need `slice/ai-accounts`, `slice/ai-use` and `fleet/agent`, on none of which run-kinds rests.
- Importers to move: edge/words (codes/slice-assistant.ts), ui/ai (stopped.ts), app/plane (asked-runs.ts). `slice/case-signing` (Port's) takes `StoppedBy` from here: an alias of some 60 bytes stays until Port moves it.
- **Turned down:** `finds` (4,029 bytes), written in the run's own transaction and removed by its expunging; the askings outside a run (translator, transcriber, limited looks, connection's test: some 3,500), whose code (once.ts, looking.ts, 637 lines) shares the table of calls with the desk.

## 6. Sizes, columns, suites
| Commit | Code\* | Tests\* | New cases\* |
|---|---|---|---|
| 1 split | 150, moved | 20 | 0 |
| 2 fleet/agent | 110 | 90 | 5 |
| 3 the job, with §4 | 400 | 340 | 16 |
| 4 the search | 595 written already, 40 for the mends | 150 | 6 |
| 5 answer-check, words, panel | 150 | 90 | 5 |
| 6 to 8 the driver | 500 | 450 | 12 |
| **Together** | **1,200 new, 745 taken over** | **1,140** | **44** |

Two landings: 1 to 5, then 6 to 8.
- **Two nullable columns in slice/assistant, by `ALTER TABLE`:** `work.job`, kept from the start so that a release doesn't turn a run (the row of `work` goes as the run ends, as/moves.ts:219); `answer.exchanged`, a list of `Counts` (`hrs4jx`: no word, no id).
- **New kind of words, `exchange`:** `{ state, message, papers in order with their addresses, before, searched }`. To be named in `EITHER_WAY` (as/forgetting.ts:154), in `lostSome` (beside `answered` and `sent_back`), and in the expunging of turns (as/expunging.ts:179).
- **Suites due, once:** fleet/agent, found/ai-jobs, slice/find, slice/answer-check, slice/assistant, edge/words, ui/ai; app/plane its types and its assistant file.
- **Contracts:** slice/find is at 99,761 bytes, so `tally` must fit 239. found/ai-jobs and slice/answer-check have room.

## 7. `JOBS_OFFERED` stays empty
- as/jobs.ts asks `start.jobs ?? JOBS_OFFERED`. app/plane gives no `jobs`, so for every team `work.job` is `null` and §1 runs as it does now. Only Civicsmith's own tests, which hand in `jobs` at `startAssistant`, reach the new way.
- Nothing is refused: it is the same ask. So an offer changes no way of asking, and taking it back sends new questions the old way, while a run under way ends as it began.
- The offer takes the final rules and its test (`3axwg0`, 1362), so the gate's half comes before it.
- **Plainly:** after this unit a question goes through the exchange in the built program, proved with replies by hand. For a team nothing has changed yet.

## 8. Who may learn of what (**BLIND**: for the blind reader to try)
1. **BLIND, search:** it looks as the run, never as the member or the system. Every document among the hits goes into `rests`, read or not, since the count of pages not read tells of them.
2. **BLIND, "not read: 31 more pages":** counts only what the run was answered. That a paper is limited to another project, or kept from AI, is never said of any; unit 9's two constant sentences (its answer 9) stand here too, always in the same words.
3. **BLIND, later sight:** a member who no longer sees one paper loses its sentences by `resultWithout`, and `searched` whole: its counts, and days counted from it, tell of the paper.
4. **BLIND, "none":** reads "in the pages read", never "not in the record"; `answers` is `null` if anything that the run had read was lost since.
5. **BLIND, message:** question, titles, days, pages, all from the run's own reads; no id. The line for pages left out (23) gives no title or number of anything that the run may not have.
6. **BLIND, state:** it may copy a paper's words (`left`), so it is words: in no log, error or item. `exchanged` is answered to nobody.
7. Teammates and a paying account learn what they learn of an `ask` today, and no more.

## 9. What goes wrong midway, and what the member reads
| What | What the program does | The member reads |
|---|---|---|
| The account's limit, between two messages | `leave` refuses; today's choosing waits or moves. The state is held, and the same message goes out under another step | Today's waiting lines, then the answer |
| The run's own bound, after a reply | Ends `bound` with what stands | The sentences so far, that it stopped before it was settled whether this is all, and today's line on the bound |
| That bound while searching | Stops reading, asks with what it has | The answer, and how much wasn't read |
| The AI refuses | Unit 9's `declined`, no second asking. 9b later asks the stronger model first | "Its AI declined to answer. An AI does so by rules of its own, and it says nothing against your question." |
| An unreadable or empty reply | Costs a try, goes back, six at most | At the end what stands, or that it could not be established |
| The member stops it | As today, no result | Today's line for a stop |
| The program stops | Before a call: the same order from the words held, no search. A reply is given in until taken, and twice changes nothing. One that comes after its stretch is dropped, and that message is paid for again, as today | Nothing of it |
| A paper limited, purged or kept from AI between two steps | `lostSome`: its uses, the state, `before` and its sentences go; the program searches anew, and the exchange begins anew (`mark` covers the papers) | The answer without it, and no word that one is missing |
| The project left, or the credential over | `barred` ends the run | Today's line |
| A search refused | Ends `refused` with its code, before anything is paid | Today's line |
| A release with another version of job or rules | The exchange begins anew from the words held | Nothing of it |

**Cases of commit 8:** the whole way with one fault sent back; without `jobs` the old steps to the letter; the same order, and the same reply, twice; a paper limited between two messages, also one that only `before` names; a bound after one reply; a bound while searching; `declined`; "none"; the second look; `exchanged` standing after deletion without a planted word.

## 10. Two things in the code to settle before it is built
1. **The usual bounds of `ask` don't bear this search:** 40 looks and 40 pages (fa/bounds.ts:45). A question takes some 12 searches (the trial, §6), up to 12 pages read for numbers, and up to some 28\* more, each asked with its neighbours: 50 to 60 looks\* and over 100 pages\* as `kept` counts them.
2. **Time:** the trial took 26 and 45 seconds a question, here all within one `next`. Whether the worker's request bears that **wasn't looked up**. Each search is kept under an id of step and number, so that one asked again goes on where it was.

## 11. Questions for Arch, each with a recommendation
1. **Which questions go the new way?** An `ask` may be "draft me a letter", and nothing tells them apart beforehand. *Recommended:* in 9a every `ask` with no earlier turn, for tests alone; before the offer, a fourth answer, "not a question that papers answer", on which the run goes on the old way. *Tradeoff:* an asking more for such requests. As the words are being written anew now, this is the time to say.
2. **Follow-ups** ("and the second one?"). *Recommended:* the old way, until a unit of its own. *Tradeoff:* a conversation begins in quotes and goes on in the AI's words.
3. **Bounds of their own for this job, in `fleet/agent`.** *Recommended:* usual and most of 100 and 200 looks, 150 and 300 pages, 20 and 40 calls; tokens as for `ask`. Two messages of six tries and one for words are 18 at most.\* *Tradeoff:* more work for the team's database.
4. **"Another amount stands with C-7731".** *Recommended:* after this unit, before the offer. *Tradeoff:* until then an overlooked clash isn't seen.
5. **A package for types alone, `slice/run-states`.** *Recommended:* yes, with the alias for Port. *Tradeoff:* a package without a behavior of its own.

**For Bob: nothing.** 1374 and 1377 settle what was his.

## 12. What I didn't reach
- **ai-answering-faults.md isn't on the branch I read.** I know its points only as arch-answers.md tells them.
- Whether `checkAnswer` passes every whole sentence as a `quote` (slice/answer-check/src/judge.ts:592 on): a heading, a table's row, one that the next sentence takes back. To be read before commit 5.
- How `read_text` addresses the parts of a page, and which op states a paper's day (22).
- The estimate before the start (as/quote.ts, `stepsOf`), which has to reckon the askings above.
- Open notices on slice/assistant that this meets, and what trails would share.
