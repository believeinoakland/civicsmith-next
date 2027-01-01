# 9a, read blind (1 January 2027, for Port B #30)
Read at 2fc458f86b, origin/main (ai-answering.md, ai-answering-faults.md: "the page" below) and origin/claude/arch41-search, by reading alone. Nothing was run, no AI asked. **Order: arch-answers.md, then this page, then paper.md.** What isn't named here stands as the paper has it. as/ = slice/assistant/src/, fa/ = fleet/agent/src/, ac/ = slice/answer-check/src/, aj/ = found/ai-jobs/src/. \* = an estimate or an inference.

**Verdict: the first landing is READY TO BUILD as cut in §6. The driver (second landing) is ready with §1 and §2, once unit 9 part A has landed.** The paper's reading of the code is right wherever I held it against it, but for the findings below.

## 1. Findings that weigh

**1. Weight 9. `checkAnswer` does not pass every whole sentence (paper §2, §12).** Read at ac/judge.ts:592 on, ac/quotes.ts (`takenOutright`, `isOutright`), ac/readings.ts (`sentencesIn`, `quoted`), ac/form.ts:149. Given as `quote`, a sentence of the page is refused (`rests_on_nothing`) when:
- **it ends in "?"**: the mark is cut off the quote, and then found behind it ("is asked there");
- **the next sentence points back at it** ("But ...", "It ...", "This ..."), or it stands under a heading such as "Rumors", or within a quotation that began before it: it counts as supposed;
- **it is a table's row, a heading or a piece of a sentence over 1,500 characters.** The check takes lines without an empty line between them for ONE sentence; `sentencesIn` of found/ai-jobs cuts them. So the row is judged as a fragment: an "if" or "unless" anywhere in that block refuses it, and a neighbour's words may.
- A heading or a row by itself, with empty lines about it, passes.

And `resultWithout` (ac/without.ts) judges each sentence again later, so what was let in by another door would go at the first limited paper.

**The mend.** The words are the paper's, set by the program, and no AI's. So the check decides only what must stand *beside* a sentence, never whether it is shown:
- The driver puts all named sentences through `checkAnswer` in one call. One that fails is shown together with the sentence after it on that page, as one `AnswerSentence` whose single quote runs from the one to the other. If that fails in a second call too, it is shown as first named. None is withheld, and no count of failed ones is kept.
- What must hold of each is only that its quote stands at its address in what was read (`Readings.rested(rests).ok`). One that doesn't is left out as `quote_not_read`.
- In `resultWithout`, for a result with `searched`: a sentence stays if `Readings.rested(rests).ok` against what the member may still read and its words are its quotes' words; neither `judgeSentence` nor `eachStands` is asked. Some 8 lines. This must be decided before `searched` is set to `null` there. Since `searched` is then `null`, **a second pass over the same kept result would judge the old way**: so the result keeps `searched: { withheld: true }` in that case, not `null`.
- *Tradeoff:* a sentence that the closed lists would hold back is shown, beside its paper's title and a link to its page. That is what ai-answering.md §2 and item 1377 ask for.
- Cases (answer-check, one table): each of the kinds above, whole, and after one paper was limited.

**2. Weight 9. The gate refuses `browse` as drawn.** The paper gives `browse` to app/plane's tools with `parts: []`, "so that no AI is offered it". But `assistantGate` (as/gate.ts) asks the same `toolsOf` of every call of a run, the driver's among them, and answers `op_not_for_part`; `usesOnce` (as/using.ts) goes by `looksWith`, which is empty outside the step `look`.
- **Mend:** one function `driverLooks(state, run)` in as/tools.ts: `search`, `browse`, `readText` by name from `state.given.tools`, where `run.work.job` isn't null, else none. as/gate.ts takes `toolNamed(toolsOf(...)) ?? toolNamed(driverLooks(...))`; `orderOf` and `toolsOf` stay as they are, so no AI is told of them. 10 lines.
- The gate also wants a row of `used` in state `asked`, with the run's present step and that op, once the bound is used up. So the driver writes that row, and `spend`s the look, before each call, as `usesOnce` does.

**3. Weight 8. A new step `exchange` opens more than the paper says, and isn't needed.** `RunStepName` is made from `StepName` (slice/assistant contract.ts), and edge/words (codes/fleet-agent.ts:25) must have words for each. So commit 2 would also open edge/words and the panel's line on progress, and would stand in the way of unit 9.
- **Smaller:** no new step name. The exchange is the step `compose`, whose words "Writing" the member reads today. `nextStep(part, at, came, way?: "exchange")`: first `compose`; `sent_back` gives `compose` again **in the same pass**; `done` gives `{ end: "finished" }`; anything else `unreadable`. No `send` either: nothing is proposed, and `goesOn` ends the run by `overBy` as it does today. In the driver, every caller of `nextStep` for a run gives the `way` by `work.job`: `first` (as/moves.ts:134) and `goesOn` (as/desk.ts:63), or the run begins with `plan`.
- In the worker nothing asks for a name: an order with `answer: null` occurs in no run today (`formOf` always gives a form). fa/worker/stretch.ts then changes in two places: `firstTurn` gives `asked` alone, without "What is asked:", where `answer` is `null`; and in `#came`, with `form === null`, the text is given in as it came, `""` too, never asked again with `SAID.putRight`.
- *Tradeoff:* while the program searches, the member reads "Writing". The counts of looks and pages move beside it. A better word comes before the offer.

**4. Weight 8. Changing `INSTRUCTIONS_VERSION` would undo the gate's version.** The paper has `exchangeTold` "so in `INSTRUCTIONS_VERSION`". `GATE_VERSION` (found/ai-gate src/set.ts:18) ends with exactly that digest, and fleet/agent's own test (instructions.test.ts:73) holds the two alike: one word more in `TOLD` makes every result of the gate one of another version.
- **Mend:** `exchangeTold()` in fa/instructions.ts quotes rules that stand in `RULES` already, adds no sentence of its own, and is NOT put among `TOLD`. What the run keeps as its instructions is then the exchange's own `State.made` (`<exchange>/<job>@<version>`), put into `instructions` of run and answer by `tellsVersion` in place of `INSTRUCTIONS_VERSION`. The job's `version` is made another whenever the list of rules changes: say so in one line at both places.
- The rules: the four of `ALWAYS` (`who_you_are`, `only_what_is_shown`, `as_written`, `material`), which has point (6). Those of `WRITING` are for an AI that writes, and this one writes nothing. (Technical; mine.)

**5. Weight 7. `searched` lacks what the page has the member shown.** It has no `differ`, no words searched, no nearest sentences. The page's §2 is to be built with the driver "but for 24". The form, smaller and whole:
```
searched?: null | { withheld: true } | {
  answers: "all" | "some" | "none" | null;   // null: stopped, or "none" with sentences held to (20)
  notAnswered: readonly string[];            // parts of the question, found there word for word (19); else []
  differ: readonly number[];                 // places in `sentences`
  near: readonly AnswerSentence[];           // with "none": three at most
  counted: { from; to; days } | null;
  mayBeMore: boolean;                        // (3)
  words: readonly { says; byAi: boolean }[]; // (34)
  read: { pages; papers }; notRead: { pages; isMore; isCut; papersWithoutText };
}
```
- It is **optional** on `answer`, not `null` for the old way: results that devices hold from before haven't it, and no maker of a `RunResult` has to change.
- `isCut` goes within `notRead`; `unreadable` is a **number**, not ids.

**6. Weight 7. Two searches at once, and one that goes on after a stop.** `next` has no `once` about it as `use` has. Where the worker's program is renewed in the 26 to 45 seconds, it asks `next` again while the first still searches: twice the looks, and both count.
- **Mend:** the search runs in `once(state, "search <run> <step>", ...)`, and after every look asks `stillAt`; where the run moved it ends without writing. Ids are `<step>:<number>`; a look already `answered` is read from its words and not asked again, so a stop goes on where it was. Case: `next` asked twice at once gives one search and one order.

**7. Weight 6. A sentence over a page's end.** The paper cuts sentences "in each run of neighbouring pages". A sentence joined over two pages then stands in no one part (`ReadInRun.own.parts` has one address for each page), and its quote is found nowhere (`Readings.quoted`).
- **Mend:** sentences are cut **within each page alone**. One that goes over a page's end is two numbered lines, one after the other. Smaller, and every quote has one address. *Tradeoff:* the AI may name one half; the rule "every line without which it would be misread" covers it.

**8. Weight 6. Bounds and contract room are in two places that unit 9 has open.** See §5.

## 2. What is smaller and as true
| The paper has | Instead | Why |
|---|---|---|
| Step `exchange`, `send` | `compose`, and the end | Finding 3 |
| Column `answer.exchanged` with `Counts` | **Out** | Nobody reads it ("answered to nobody"). `hrs4jx` says what at most may be kept, not that it must be. It comes with its first reader, before the offer |
| Words kind `exchange` with state, message, papers' text, before, searched | `{ stage, state, papers: [use id, address][], before, words }` | The message is what `next(job, state)` gives each time, and the papers' words stand in `used` already. Held once, they go once |
| `exchange` in the expunging of turns (as/expunging.ts) | **Out: that file isn't opened** | Only an ask with empty `before` goes this way, so there is no turn. `removesRun` deletes every kind. It is named in `EITHER_WAY` (as/forgetting.ts) and in `lostSome` (as/entering.ts) alone |
| `searched` on every answer, `null` for the old way | Optional | Finding 5 |
| `checkAnswer` opened up for whole sentences | Not touched | Finding 1 |
| The estimate reckons the new askings | **Nothing** | `estimate` goes by the history of the part and a number of steps (slice/ai-use src/choose.ts:597, `estimateFor`). `stepsOf("ask")` gives 3 as today; for tests that is enough. Before the offer the job needs a history of its own |
| First commit: `slice/run-states` | Not in the first landing | §5 |

**What stands against "nothing smaller":** `work.job` is needed. Without it a release turns a run under way; kept among the words it would go with them in `lostSome`. So **one** nullable column.

**Sizes then\*:** some 950 new lines and 850 of cases, beside Arch's 595, against the paper's 1,200 and 1,140.

## 3. What §10 and §12 left open
1. **Time: borne.** The main program's processor bound is 300 seconds (app/plane src/configuration.ts:8), the worker waits for `next` with no time of its own (`Hold.wait`, fa/worker/stretch.ts), its alarm may last 15 minutes, and a run counts as silent after ten (`silentFrom`, as/calls.ts:196). Nothing cuts 45 seconds. If the program is stopped, the worker asks again after 2 seconds and the search goes on (finding 6). *What it costs:* each search of 2 to 4 seconds holds up the team's one database meanwhile, as an AI's own search does today. So `tally: false` after the first search (1389, 3) belongs in this landing.
2. **`checkAnswer`:** finding 1.
3. **A paper's day: no op gives a run one.** `heldDocument` has `entered`, when it came in; `browse` has `changed`; `readText` has neither; the day within a file's envelope belongs to a comment or a tracked change; substrate/time holds days of events, by passage, and not a paper's (`5w9vtw`). So the job takes `day: string | null` (two lines), the driver gives `null`, and **never** `entered` or `changed`, which an AI would take for the paper's. Point (22) then holds as worded, "where the record states it".
4. **How `read_text` names a page:** by `place.ref` ("page 3"); app/plane src/tools.ts:330 (`placed`) joins what has one address. An answer to the assistant holds five pages or 30,000 characters (`ASSISTANT_READS`), so three pages fit.
5. **The estimate:** §2.
6. **Open notices on slice/assistant:** `n1kzr03j2` (`declined`), `nb130nq5g` (what an AI may still have) and `nbbywq8as` (ids as telephone numbers) are unit 9's; the last doesn't touch a run that proposes nothing. `nczggf51m` (nxra50) and `ngr1h6fd5` (item 1327) are met in part: stage 3 is 9b. `ng5jvdxw7` (hrs4jx) is met by keeping nothing. None can be closed by 9a but ng5jvdxw7, for this job. I did not look for notices on the other packages.
7. **Bounds:** as Arch has them (100/200 looks, 150/300 pages, 20/40 calls). `kept` counts pages by length, three pages a neighbour read. They are a second row beside `PART_BOUNDS`, chosen in `boundsOf(part, asked, job)` (as/asking.ts), so that `quoteRun` and `startRun` go by the same.

## 4. The places marked BLIND, tried
| Place | Outcome |
|---|---|
| (2) sentences named before, asked anew whether they may be had | Holds if `before` names its use. `lostSome` drops the whole `exchange` kind when any use is lost, so no list of its own is needed |
| 1, search as the run | Holds: run's own bearer through `state.given.door`. All hits go into `rests`, read or not. **A consequence:** one hit that the run may no longer have makes `lostSome` begin the search anew. It ends, since the new search hasn't that hit |
| 2, "not read: 31 more pages" | Holds for a limited paper. Point (33), pages found by no word, has **no number** to give: `TextTally` counts documents. Say it in words: "Pages without any of these words weren't counted." Always the same |
| 3, later sight | Sentences hold by finding 1. `searched` becomes `{ withheld: true }`: counts, `differ`, `near`, `words` and days go together. `near` and `words` can quote a paper that is gone, so neither may stay |
| 4, "none" | Holds. `answers` is `null` where something was lost and the run ended before the exchange began anew |
| 5, message | Holds. The gap's line gives page numbers of a paper whose other pages the run has, so it tells nothing new |
| 6, state | Holds with §2: in `EITHER_WAY` and `lostSome`. `takenUp` gives `null` for another version, and it begins anew |
| 7, teammates | Today `did` tells them looks and pages as far as they may see them (`counted`). The new way adds nothing. `conditions.instructions` shows them `made`, so the job's name: no more than `part` tells |
| §9, "no word that one is missing" | **Untrue in one case:** a run that ends between `lostSome` and the next reply shows `no_longer_seen`, as today. Left so; the paper's line goes out |
| §9, `declined` | Meets unit 9: after an earlier reply, what stood stays (`ends` keeps the words `result`). Case: refused on the second message, and the first's sentences are shown with `answers: null` |

## 5. Where it meets unit 9, and the contract
| Function or place | Unit 9 part A | 9a |
|---|---|---|
| `lostSome` (as/entering.ts) | `mayStillHave`, requests | drops the kind `exchange` |
| `reads`, `kept` (as/using.ts) | things, line break, `looked.of` | used by the driver, exported |
| `told` (as/desk.ts) | `declined` | nothing; only its outcome |
| `comesOf` (as/composed.ts) | `wrongIn` beside it | the branch at its head, before `cut` |
| `RunEnd` (slice/assistant contract) | adds `declined` | moved by the split |
| `ReadInRun`, `resultWithout` (slice/answer-check) | `looked.of`, `absenceFails` | `searched` |
| app/plane tools.ts | `lookOf` | `browse` |
| edge/words codes, ui/ai screens.ts | words (A), sentences beneath a look (part B) | what stands under the answer |
| fleet/agent | `binds`, in the adapters alone | contract.ts, table.ts, bounds.ts, instructions.ts, stretch.ts. contract.ts may be opened by both\* (their paper allows under 300 bytes there for `binds`): different stretches, joined by hand. Else no file in common |

**`slice/run-states`.** Arch has said yes, so it is built; but it moves the very types that part A has just changed, and opens edge/words, ui/ai and app/plane for no change in behavior. So: **first commit of the second landing**, after part A. 9a needs only some 300 bytes\* there (`jobs?`, its import, one sentence; finding 3 spares the rule on a new step). Whether shortened comments do instead is question 1.

## 6. The first landing, cut for two builders
**Base: 2fc458f86b with origin/main taken in**, as unit 9 has it. Not origin/main alone: it lacks 1398, and slice/find's contract differs there by 427 lines. Both begin **now**, each on a branch and worktree of its own. The one file that unit 9 may open too is fleet/agent's contract.ts (§5).

**Builder 1, found/ai-jobs alone** (branch `claude/sm-b30-job`)
| | What | Files | Code / cases\* |
|---|---|---|---|
| 1a | `numbersOfMatters(text)`: numbers of contracts and cases, a word with figures only where "contract", "number", "case" or the like stands by it (1389, 3). Exported. Pushed first: builder 2 uses it | contract.ts, new src/matter-numbers.ts | 40 / 30 |
| 1b | The job `answer_from_record` (`JobName` gets it; `JOBS_OFFERED` stays empty) | contract.ts, new src/from-record.ts, new src/pages.ts, new test files | 330 / 280 |
| 1c | The question for other words, as a job of one element | the same, new src/other-words.ts | 60 / 40 |

What 1b does, by the page's §3 word for word:
- Takes `{ question, papers: { id, title, day, pages: { address, page: number | null, text }[] }[], before: { paper, address, text }[], rules, digest }`. It is one message, never cut in parts. It refuses by `JobTooLarge`.
- Layout: the question on a line of its own through `inLine`, no quotation marks (25); `[P1] title (day)`; lines by page (finding 7); where pages are left out between two shown, `(pages 4 to 8 aren't shown)` without a number (23), only where the pages have numbers; the question's part again after the papers; `hasForm` with the page's own form.
- With `before`: those sentences first, under their own titles, with numbers of their own (2). **The caller then joins both rounds: sentences named in either stand, and how far they answer is the second's.** `resultOf` takes both outcomes and does it.
- Elements: one, `answer`, of shape `own`: `answers`, `sentences`, `differ`, `not_answered` hold only together. So no flaw leaves a list beside another reply's `answers`.
- Reading: "P1" beside other sentences is dropped (12), as `idle_part_dropped`; alone it is `source_unknown`. Numbers without quotation marks are no JSON: leave that to the exchange.
- Check, each proved: no such sentence; "all" or "some" without one; "none" with one (`contradicts_itself`, **`isFirm`**, 20); `differ` not among `sentences`; one alone in `differ`, unless its line has two different amounts or two different days (11; `daysIn` of src/days.ts).
- Result: `answers`, `null` if "none" with sentences is still so at the end, and the sentences are shown (20); quotes as `{ paper, address, text }`, those alike word for word folded into the first, the others named as its copies (21); `differ`; `notAnswered`, split at " ... ", each part only if it stands in the question (19); `counted` by (7): only with "all", nothing in `differ`, exactly two days in all, a question about time, and no named sentence with a number of 1a that the others lack; `mayBeMore` where the question has "which", "every", "all", "ever", "latest", "last" or "how much in all" (3).
- 1c: gives the part left open, or "the whole question" (26); a list of eight at most; a word with a figure that isn't in the question is dropped.
- Cases: the page's eight (§1) by their table in §3, as replies by hand; each check once; gap; two rounds; a hostile title and a hostile line.

**Builder 2, fleet/agent, slice/find and the search** (branch `claude/sm-b30-search`)
| | What | Files | Code / cases\* |
|---|---|---|---|
| 2a | `nextStep`'s fourth argument; the two places of the worker; `exchangeTold()`; `EXCHANGE_BOUNDS` (findings 3 and 4, §3.7) | fleet/agent contract.ts, src/table.ts, bounds.ts, instructions.ts, worker/stretch.ts; new test files | 60 / 80 |
| 2b | `tally?: false` on `SearchAsk`: no count of how the texts were read. `tally` is then `null`, **and no level may be said to be searched through** (`tally === null` counts as all searched at src/search.ts:128 today: that line must ask why it is null) | slice/find contract.ts (239 bytes free), src/search.ts, the parser | 15 / 20 |
| 2c | Arch's two files taken over onto main's types, `numbersBeside` by 1a; the first search with the tally, the others without; what the driver adds later (`stillAt`, ids) enters by `Looks` alone | slice/assistant **new** src/searching.ts, src/question-words.ts, new test files; package.json for found/ai-jobs | 595 taken over, 40 / 130 |

- 2c adds files to slice/assistant and changes none that stands, but for package.json and tsconfig.json. Unit 9's uncommitted tree has neither\*: look again before the push.
- Nobody calls 2c yet, and nothing in 2a is reached: `way` is given by nobody, and no order has `answer: null`.

**After both, once unit 9 (A, and B for ui/ai) has landed: commit 5, by either,** on the joint: `searched` in slice/answer-check (contract.ts, src/without.ts; finding 1), its words in edge/words, and the lines under the answer in ui/ai conversation.ts. 130 / 90. The lines: "The papers don't agree on this:" above those that differ; "Nothing found for: '...'" with "some"; never "answered in full"; with `mayBeMore` "Other papers may have more."; beside a row of a table "This is a row of a table. Look at it on its page." (27, without offering the table job, which no team has); above each of `near` "Doesn't answer the question."; words of the AI's own marked as such.
*If it would hold up the landing, it goes first in the second one:* nothing of 1 or 2 rests on it.

**Suites, once, by the last reader:** found/ai-jobs, fleet/agent, slice/find, slice/assistant; edge/words, whose test/unmet-types.ts:269 lists `JobName`; what of slice/find's users the types name. With commit 5: slice/answer-check, ui/ai, edge/words.

**Second landing:** the split; the driver (jobs.ts, record-looks.ts, exchange.ts, the branches, gate.ts, `driverLooks`, the column, `browse`); the second look; the proof. The cases of the paper's §9 stand, with these more: findings 2 and 6, `declined` after one reply, a sentence that the next takes back. Point (28), a question that is a sum or about a rule, is left to the same step as "not a question that papers answer" (Arch's answer 1).

## 7. The page's points against the paper
| Has | 2 (but for whose "how far" counts: §6), 6, 7, 11, 12, 20 (but for the end), 22, 23, 24 (the old way) |
|---|---|
| **Lacks, now in §1 or §6** | 3, 18 (`not_answered`, not `left`), 19, 21, 25, 26, 27, 31, 33, 34, 35 |
| Elsewhere | 16 is raised; 1 (the program's line where contracts differ) and 32 come with "another amount", after this unit by Arch's answer 4; 28 before the offer; 8 and 17 are words |

## 8. The paper's decisions
- **Agreed:** today's `answer` form and no new member of `RunResult`; the program searching before an account is chosen; one transaction for reply and move; looks kept as `used` and `rests`; the driver holding the second look; the jobs handed in at `startAssistant` for tests alone; `JOBS_OFFERED` empty; what was turned down in §5; two landings; all of §9 but the two lines named in §4.
- **Overruled:** the step `exchange` and `send` (3); `exchangeTold` in `INSTRUCTIONS_VERSION` (4); the sentences put through `checkAnswer` as a condition of being shown (1); `browse` by `parts: []` alone (2); `answer.exchanged`, and the message and papers' text in the words (§2); the split first (§5); sentences across neighbouring pages (7); "All come after unit 9's part A": 1a to 2c don't.

## 9. Questions to Arch, each with a recommendation. None holds up the first landing
1. **Is `slice/run-states` still wanted?** You said yes when the driver was thought to need 700 bytes; it needs some 300\*, and two stretches of comment can give that. *Recommended:* yes, as the first commit of the second landing, since 9b and follow-ups need room too. *Tradeoff:* a package of types, and three suites more.
2. **No counts are kept of how an exchange went** (no `exchanged`), until somebody reads them. *Recommended:* so. *Tradeoff:* of the first runs nobody can look up afterwards how many tries they took.
3. **The day of a paper (22): nothing in the record states one.** *Recommended:* none is told in 9a, and a notice says that the record has no place for a paper's own day. *Tradeoff:* for "the latest" the AI goes by the days that stand in the papers' sentences; the trial's questions should be scored so.
4. **A sentence that the check would hold back is shown with the next one, or else alone** (finding 1). *Recommended:* so, by 1377. *Tradeoff:* a member may read a sentence that the one after next takes back.

**For Bob: nothing.**

**Not looked up:** whether slice/find's users read `tally` and expect it; the panel's code beyond conversation.ts's two places; what trails would share; notices on packages other than slice/assistant.
