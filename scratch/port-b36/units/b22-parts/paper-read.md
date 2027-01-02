# Read blind: unit "parts". What stands here governs over `paper.md`; what isn't named here holds as drawn
Read at claude/sm-b22-parts, 9ae6ffd58c (since then at f53f6f7c29, nothing of these packages changed) (31 December 2026). No test was run, no code changed, no AI asked. Paths without a folder are in `packages/found/ai-jobs/`.

**READY TO BUILD** with §1 and §2. No question that the build waits for; one for Arch in §4, already settled for the build.

## 1. Findings that weigh
### 1.1 The days check stays as it is (paper §5 row "1345", §7.8, §9.10: overruled)
`src/rule-beside-record.ts` 296-312. The paper drops two checks wherever the rule has more than one sentence or an exception. **That is a check loosened,** and item 1345 (3) doesn't ask for it: it speaks of which *sentences* a member needs, and not of counts. Nor do the two checks ask for what was done where an exception decides:
- Line 300, no count given: it goes back only where nothing at all is in "count". "none" answers it.
- Line 307, a count given whose day no named sentence has: the AI itself said that its label rests on those days (`COUNTED`). An answer that rests on an exception says "none", and has no fault today. Where one sentence alone tells of the day, `mend` adds it (270-275).

Rulings 1337 and `later.md` hold: no check is loosened. **Do this:** leave `check` and `clashOf` to the letter. Of item 1345 only the words of paper §4 (1) are built. Case 8 becomes: exception, only the fact that shows it, count "none": no fault, one message, no count shown. `test/every-fault.test.ts` 30-44 keeps its rule and its made-up answer (only its driver changes).

### 1.2 `left_out` would say something untrue (paper §2 "No answer", §3 editions, §5 rows 1 and 2)
Its words are "The AI gave no answer that could be used." (`edge/words/src/words/codes/found-ai-exchange.ts` 22). The paper puts it on a part that nobody was asked, on a "gone" that the AI did give, and on an "open" that stands. `not_settled` ("The AI says that the sources leave something open.") is as wrong for `for_a_member`. **Do this:** `Fault.code` gets four codes of the jobs' own; `left_out` and `not_settled` stay for what the exchange itself found.
```ts
/** What a result itself says of an answer, beside the exchange's codes. */
export type ResultFault = "not_reached" | "not_compared" | "not_shown" | "not_its_to_say";
export type Fault = { readonly code: Exclude<CodeName, "says_it_directly" | "read_as_meant" | "no_check"> | ResultFault; /* rest as today */ };
```
| Code | Where | Words in `edge/words` (`found-ai-jobs.ts`) |
|---|---|---|
| `not_reached` | each thing of a job whose `Came` is `null` or missing | "No answer came to this." |
| `not_compared` | a "gone" or "new" that isn't said; `other` is the other edition's id | "Some sentences of the other edition weren't set beside this one, or have no answer. So it isn't said whether this one is gone or new." |
| `not_shown` | an "open" without a sentence of the rule (`other: "rule"`); a document said to hold something, with no sentence of it (`other`: the document) | "The AI named no sentence that shows this." |
| `not_its_to_say` | the answers `for_a_member` and `for_the_evidence` | "The AI says that this isn't for it to answer." |

`ways` is `null`, and `quotes` empty, for all four. So the stand-in outcome isn't made with `left_out`: `resultOf` gives a thing of an unreached job no value and `not_reached`. A document gets `not_shown` only where the exchange has no fault between it and the answer already, so that one thing isn't told twice.

### 1.3 Documents that nobody read, where every part failed
Contract line 133: `RuleBesideRecord.unread` names all "where nobody was asked at all"; the code (337) goes by `asked.length`. With parts, all jobs can be `null`, and the paper then lists no document as unread. **Do this:** `unread` has every document where no job has a single answer (value not `null`); else those without words. Its comment says "or since no answer came at all". `AnotherAccount.looked` has this right already.

`groups` says "Which papers were **read** together" and lists failed parts too. **Its words become:** "Which papers were put to an AI together, one list for each asking of the first list, whether or not an answer came: of that `unread`, or the papers' faults, tell. One list where all were." For evidence and another account alike; no list where nobody is asked. A paper stands once in a list.

### 1.4 Two editions: the bound on the second list isn't proved, and the line to the AI is untrue
**(a) The proof fails** (paper §3, "never longer than another cut of it"):
- "A stretch that fits an empty part isn't broken" isn't a plain greedy cut. Say that Z fills half a part, A one and a half, B half. First: Z+A1, A2+B, two parts. In the second list what is left of A is 0.9: it fits a part and mustn't be broken, so Z, A, B are three parts.
- Kind (b) needs both sentences of the first and the one of the second together. One of them was a neighbor *in its part* and not among what is shown with it, so more is shown than before.
- A greedy cut leaves no room to "fill up with those named together".

**Do this: the bound is a rule, and nothing hangs on a proof.** `mostMore` is `jobs.length`, or 0 where that is 1. The second list is made of **units**, in the order of the first sentence of each along the first list's order:
1. A clash: all sentences of both editions that lay claim to each other, joined until none is left over: two of the first with one of the second, whichever side said it; a pair that one part names and another, which saw both, denies; a sentence of the second that names one of the first whose own part didn't give it that place ("gone" too, or without a label).
2. Each "gone" left over, with up to four sentences called "new" that its part didn't show: greatest likeness first, also below 1/3, then nearer by place, then the earlier.
3. Each "new" that is in no unit yet, with up to four "gone" likewise.

A sentence that is in an earlier unit isn't put in again. Every open sentence of a unit is an element, and each is shown with its neighbors as in the first list. Units go in order into the part at hand while it fits, else into a new one. One that doesn't fit an empty part is cut as a stretch is. **What would need a part more than `mostMore` isn't asked:** its clash is told as it is, and its "gone" and "new" get no label and `not_compared`. No unit: `[]`.

**(b) The new line** says that what is shown are "those that don't stand alike in both". In a part they aren't all of them, so an AI would take the rest for unchanged. **It becomes:** `Of both editions only some sentences are shown here, and more may differ than these. Answer for those that the form names, by what is shown.` It is told in every job of a matter that is over today's limits, those of the second list too, behind the question at both of its places.

**(c) What each part may know.** The program's facts name only marks of which one is shown (a pair is told whole where one of its two is). `mend` and `check` of a part go by the whole texts' `copies`, `pairs`, `labels`, `bound` and by the part's own answers.

### 1.5 Two editions: how labels are joined
In this order for each sentence, and not for the list as a whole:
1. What the program knows.
2. The second list's answer, where it has a usable value for this sentence.
3. A pair (any label but "gone" and "new", with its place) of the first list. It goes before "gone" or "new" from a part that didn't show both.
4. "Gone" or "new" of the first list.

"Gone" and "new", whether from 2 or 4, are said only where **all** of this holds: each open sentence of the other edition that this one's part didn't show has a usable answer; no standing answer names this one; and, where the second list ought to have asked about it, that gave a usable answer. Else `null` with `not_compared`. `resultOf` reckons for itself what the second list ought to have been, also where a job of the first stopped short, so that `more` was `null`.

Then the whole-text part of `checked` (one place used twice, `fewer`, the order of two called "same") runs **once over the joined answers**. Of what it finds, only what lies between answers of different jobs is added to the exchanges' own findings, and a label that it refutes is `null` as today (381-383).

A sentence of the second that stands several times and that nobody is asked about (`often.second`): `null` because a copy in the first has no sure answer gets `not_compared` too.

### 1.6 A piece of a long sentence, `differ` (paper §5 row 5)
"Told beside the piece in which it begins" leaves the pieces after it with an empty list, and the contract says of an empty list that only spaces differ (`contract.ts` 224). **Do this:** a place is told beside **every** piece of the first that it touches; words only put in stand beside the piece where they come in, those at the very end beside the last. The contract adds: "Of a piece of a very long sentence: the places of the whole sentence that touch it. Empty where none does, though the pieces were cut at other words."
- A sentence that isn't cut, beside one that isn't, is compared as today, to the letter: nothing is taken off its ends first, which could move a place.
- Over 4,000,000 pairs of words the middle is one place, cut to the piece and to the one named as its place. The contract says that such a place may hold words that both have.
- Two whole sentences are compared once for all their pieces, and not once a piece.
- Case: a word put in at a cut; a place over two pieces is told at both.

### 1.7 `twice` may state a false sum (paper §5 row 3)
Taken apart into its own rows, a sum may reach one row by two ways (`totalsIn` lets a sum be made of sums, one of which holds another). The rows are then a set, and "is the sum of the rows `of`" isn't true. **Do this:** after taking apart, tell it only where the numbers of the rows of `of`, each once, added up (`addDecimals`) come to the row's own. `beneath` passes over a part that is neither counted nor a sum: then nothing is told either.

### 1.8 `held` beside a rule can't be told apart
The exchange's `held` has no `other` (`found/ai-exchange/src/rounds.ts` 80). In this job only `contradicts_itself` can be held, and both kinds of it are about the count. So `ruleBesideRecord` tells **no** `held` at all; `held_against_proof` and every flaw stay. Old lines 137, 179 and 269 of its test follow.

### 1.9 The numbers told with a piece of a paper, for another account
"Numbers of papers in it: ..." and "Of ... it names: ..." (`another-account.ts` 71-75) would say "none" of a piece whose paper has the number on its first page. That is untrue of the paper, and the AI isn't told that it sees a piece. **Do this:** both lines are made of the whole paper's text and stand with each of its pieces.

### 1.10 Cutting a paper
- Two pieces of one paper never stand in one part (a middle piece and the last could fit): the next piece begins a new part, or for another account goes into the first that has none of them.
- A piece doesn't end behind a sentence that ends with ":", nor between two pieces of one sentence, as long as another place in its second half will do. Otherwise an item loses its lead, or a sentence its end.

## 2. Smaller, to be done
1. **The room of what the claim rests on** (paper §3): not "twice the list of numbers". Count these papers as they are shown, with the lines that the program adds to each, and the claim. Over 32,000: `claim`.
2. **Reckon before likeness:** if more open sentences stand in one edition than 40 parts of 120 can hold, refuse as `parts` first. Likeness goes by a map from a stem to its sentences, not by every pair of texts.
3. **Order:** letters are compared by code unit (`<`), never by `localeCompare`; "the same share of the stretch" is `Math.floor(n * second / first)`. Sort by all three keys named, so that no tie is left.
4. **`not_answered`** also stands for a table without a row, where nobody was asked. Its words: "Not every part of the recipe has an answer." **`amount_unread`:** "A cell of the column to be added isn't written as a plain number or an amount in dollars."
5. **An open row in `mend`:** the rule's sentences are taken from both lists ("rule" and "record"), the record's and the count dropped. Given again it comes out the same. "Open" with another "open" that brings the rule's sentence: taken only where none stood.
6. **`many` for `counts`** is pairs of days, as `most` is; the comment doesn't say that a member takes `many - most` less *of documents*. All other refusals as drawn.
7. **`words` of evidence:** two pieces that give the same word with the same two meanings give it once.
8. **A document may stand in `accounts` and in `unread`:** one piece showed something, another has no answer. The contract says so at `unread`.
9. **Paper §1, "takes up", 3:** true only while the parts keep their places. A document put in moves all behind it, and those begin anew. Say so; build nothing for it.
10. **`more`** is `null` as long as one job of the first list hasn't ended. A caller that gives up on a job hands in what it has to `resultOf`, and gets no second list.
11. The pairs of `begin`/`takenUp` need the test of paper §7.9 with two parts that are the same to the letter.

## 3. The six things asked, and the paper's own decisions
| | |
|---|---|
| (1) Editions: order, cut, second list | Order and cut agreed. The second list by §1.4; it can have more parts than the first as drawn, and can't by the rule |
| (2) "Gone" and "new" with a failed part | **Agreed, against the design's §3.** Item 1344 (2) is the ruling and is stricter; "its likeliest partner" is a guess by likeness, and "gone" rests on nothing having been missed. Where every sentence without an answer *was* shown beside this one, the label rests on what was seen, and stands |
| (3) Item 1345 and the days | **Overruled:** a check loosened (§1.1) |
| (4) An open point without its rule sentence | **Agreed, not sent back:** every open point is asked about once more anyhow, with the words that ask for the sentence. It is told as `not_shown`. No check of today is lost, since today nothing is asked |
| (5) `finds` | **Agreed:** several parts may each find something. What must follow: §5 |
| (6) Over 300 counts refused | **Agreed:** the days are the record's, and each part has the whole record, so fewer points save no count. It waits for the finding step |

Paper §9: **1, 2, 5, 6, 7 agreed** as reasoned there. **3 agreed:** else one long paper would refuse the whole search; `groups` tells of it. **4 agreed,** with §1.9 and §1.10. **8, 9** as above. **10 overruled** (§1.1). **11 overruled in its way** (§1.4); that there is no third list is right. **12 agreed.**

"The record doesn't tell" stands beside a failed part of points: each part read the whole record, so nothing hangs on the other. "Both" of evidence stands though a piece failed: it needs nothing to be absent.

The words changed for the rule (paper §4, 1 and 2) are needed, one by item 1345 and one by point 1 of `nbj8vvx65`. `VERSION` as drawn. All else within today's limits stays to the letter: I found no other changed message.

**The six points of `nbj8vvx65`, on every path:** 1 by the words, `takes` and `not_shown`. 2 by `finds`, `not_shown`, `not_its_to_say`. 3 by §1.7 and §1.8. 4 by `notCarried` and §2.4. 5 by §1.6. 6 by `many`, and by the parts.

**Goes out:** the loosened check; the stand-in outcome with `left_out`; the proof about the greedy cut. Nothing else is too much.

## 4. For Arch (nothing waits for it)
"Item 1345 (3): where a rule's exception decides, an AI may still give a count of days. If several sentences of the record have such a day and it named none of them, its answer goes back once today, though what was done isn't needed there. Code can't tell when an exception decides, so letting this pass would let it pass too wherever a point rests on two ordinary sentences of a rule. Shall the check stay? Recommended: yes. It costs a message now and then, and no wrong label." Built as recommended.

Arch also folds `b7szx9` once this is built (paper §10).

## 5. What `finds` and the parts change elsewhere (tell the coordinator; not built here)
**The Assistant** (`$S/p19/b21-assistant/paper-read.md`)
1. §1.3: `checkAnswer("answer", ...)` for **each** of `finds` with its own quotes. What doesn't pass is that find's `account: null`, with its code beside it; its quotes stay. `outcome` stays `answered` while one find is there. Case 7 with none, one and two finds.
2. `JobCame` takes the new `AnotherAccount` whole: `finds`, `groups`, two outcomes in place of four.
3. §3 and the kept kind `exchange`: in place of `{ state, message }` two lists, each entry a state with its message id. A reply is taken by list, place and message id. The step is `done` when `more` isn't `null` and every job of both lists has ended. One message at a time, by place, is enough at first.
4. `exchanged` holds a list of `Counts`, one for each job.
5. §5.2: no longer "what is left of 40 documents and 120,000 characters". Whether a document still fits, the job itself says: made with it, it isn't `job_too_large`. One with which it is, is left out and named, and the next that fits is taken. The run's own bounds on looks and pages stay.
6. Before the start the member is told of `jobs.length` to `6 * (jobs.length + mostMore)` askings; the run's bound on calls has to know it. Stopped at a bound: `resultOf` with what there is.
7. §4.4 stays: "nothing found" also needs every opened document among those handed in.

**The gate** (same page, §7.6)
1. `anotherAccount` over an item's documents must give one job; `drawSet` throws if it gives another number. Then `finds` has none or one.
2. `answerOf`: `outcome`, `looked` from the result; `text` is the find's `account`, else `""`; `quotes` are those of all finds. `outcome: null` is no answer, as there.
3. `resultOf([outcomeOf(job, state)], [])` in place of `resultOf(outcome)`.

## 6. Who builds what
1. **Writer A first, alone:** the contract whole (all types of the paper with §1 and §2 here), `src/parts.ts`, `laid.ts`, `sentences.ts`, `found.ts`, all five jobs as lists of one, `test/driven.ts` with the old cases, points in parts, the words of `SENTENCES`, the open row, `held`, `twice`, `notCarried`, `many`, all of `edge/words`, `CLAUDE.md`. `groups` and `finds` are there with one entry. Its types pass before B and C begin. Until B and C are done, what is over today's limits is refused as today in their jobs.
2. **Then B and C side by side,** each in a worktree of its own from A's last commit:
   - **B:** pieces of a paper, `for-and-against.ts`, `another-account.ts`, `together.ts`; cases 2 to 6 of paper §7.
   - **C:** `two-editions.ts`, `editions-apart.ts`, `compare.ts`; cases 10 to 14, and §1.6.
   - Neither changes the contract, `parts.ts`, `laid.ts`, `edge/words` or `CLAUDE.md`, but that B adds the cut of a paper to `parts.ts`. What one needs changed there goes into its left.md.
3. **One reader** joins the two, adds their lines to `CLAUDE.md`, mends all findings, and only then runs the suites once: `found/ai-jobs`, `edge/words`.

One pull request, since the contract is true only with all three.

Cases beside the paper's §7: a part never asked says `not_reached`, and one with a useless reply `left_out`; all parts of a rule failed names every document as unread; a second list that would need a part too many leaves `not_compared`; a "gone" whose second asking gave nothing usable; two sentences of the second list's answer that clash with a pair of the first; a sum that reaches a row by two ways isn't told. In the old files paper §8 holds, but for `every-fault` 30-44 (§1.1).
