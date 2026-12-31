# `found/ai-exchange`: decisions of the first version, each with its tradeoff

Built for the trial of item 1312, by the draft design in `docs/engineering/slices/port/owed/ai-exchange-design.md`, and changed after it by its §14 and items 1314 and 1315. It stands on a branch, and in no product. **What is new since that trial was asked of no AI:** the trial's first replies were read by the new code, for the four kinds whose form of answer is still the same.

## The exchange

| Decision | Tradeoff |
| --- | --- |
| Its state is plain data; `next` says what to ask, `take` takes the replies. It calls nobody. | Whoever drives it handles waiting, money and lost calls. |
| **An element holds what belongs together** (a label with its two sentences and its count). Elements whose answers contradict each other are chosen together. | One wrong part sends the whole element back. |
| **Codes are compared by the worst one, then by the number of flaws; the earlier version stays where they are equal.** | A better answer with the same code isn't taken. |
| **Only what code proves is a flaw, and code mends it where only one reading is possible** (item 1314). What a kind of work only supposed (a label for a number is an odd one for a column where each value is there twice; a paper of another matter's number is no account of this one) isn't checked any more. | A wrong judgment that code can't see stays in the answer. |
| **There is no second look.** To add one, it gets a purpose of its own in `Message`, what it found becomes findings of a version, and the kind says what to look at; `take` is the one place where a version is given what was found. | |
| Four lines go back. Where none fits a proven fault to the letter, the nearest is taken: "It can be read in two ways: reworded or changed" for a sentence called the same that isn't, and "isn't in the source: 'date'" for a column without a day. | The AI is told less than the program knows. |
| **What the AI leaves open is a field of its own, `left_open`, beside the answers.** It has a code that is no flaw, stays with the element whichever version is chosen, and is handed over with it. An answer's place that says "not settled" counts as no answer, and never takes that of a written one. | An AI that rightly gives a wrong answer up doesn't win: both are handed over. |
| An element to which the last reply gave no answer, but said that it is left open, isn't asked again. | |
| **It ends after three tries in a row with nothing better,** and not after the first: the three ways of asking again (told what was wrong, fewer sources, afresh) each get one turn. Bob's words are that "successive answers aren't improving enough". | Up to two calls more for an element that can't be mended. |
| All that fell short goes back in one message. | A long list may distract a small model. |
| **The question stands before the papers and after them,** in every message. | Its tokens are paid for twice. |
| Reading guesses at nothing: two choices named, an unknown number or a word not offered goes back. Each repair is counted by kind. | A few plain meanings are sent back too. |
| "Asked narrower" is done by showing fewer sources. | It is weaker than the design's "Which of these sentences speaks of it?" |

## What each brief adds, and why code in the product could know it

No brief, label or check is given the key: `exchange-kinds.ts` takes the item without it. **But whoever wrote the briefs and checks had read these questions, several of their keys and the faults of past answers before,** so that what was thought of was led by them, however general each rule is. While they were built, the checks were also tried against all fifty keys, several times. That showed two slips, and both were mended by a general rule: sentences were cut in two after "U.S.", before a bracket and before items that go on with their lead's own sentence ("only after: i. ..."); and a rule's sentence that sets days was taken to need a count always, so that "none" may now be said. **So the numbering of sentences was seen to fit these ten questions of `real_norm`, and wasn't tried on others.**

The questions' own words are kept, but for those on the old answer's form, which the new form takes the place of. Each replacement stands in `exchange-kinds.ts`, and a question without the words isn't asked.

- **`real_norm`.** Sentences numbered, from the page's lines and stops. Every two days that the record's own papers tell of, counted by the counting that the product has; which of them matter isn't said. A title is given as it stands, and says already which agreement a page is of. _Mended:_ a sentence in the wrong one of the two lists; a count in calendar days where the rule counts business days, or the other way. _Checks:_ both sentences given; a label that doesn't agree with the count, where the rule's sentence sets one number of days. _The program makes the calls of `count_days` that an answer rests on, so whether the AI calls the tool rightly isn't tried any more._
- **`hard_editions`.** Which sentences stand word for word in both editions, by comparing texts. **This does a good part of the test's work.** Whether one that stands in both was moved is known to code where only one reading is possible; it isn't told beforehand, and a wrong label there is put right. **So for these sentences the test says nothing of the AI any more.** "was" and "now" are cut to the words that differ, with each day whole, as the question asks. A gain here speaks for the program and not for the AI's judgment; what is left to that is: other words, another meaning, gone, or new.
- **`table_recipe`.** Each cell with its column's letter; of each column the form of its cells (days, numbers, words, words with figures) and how many differ; and which cells are as much as the cells above them. No label of the answer is given; that of a column of days code puts right. _Not judged by anything:_ which rows are kept, unless one contradicts the column taken or counts a sum twice. A wrong row passes as `no_check`.
- **`investigate_no_account`.** The AI looks through the record with its tools as today, asked in the same words; its answer there is paid for and put aside. Of each paper that it read whole: the numbers of papers in it, and which of the claim's names and numbers it has. "Whose it is, on what contract" is said no further than that, since a paper doesn't always state it. **The right answer to all ten is "none". This brief leans that way, so a gain shows nothing until `investigate_account`, where there is one, is asked too.**
- **`hard_sides`.** The question names every paper of the record, so the program opens them all, with their sentences numbered. _The AI's reading by tools isn't tried any more._ It points at the sentences for the claim and those against it, and code makes the label. What the question itself says of its claim ("It speaks of ...") stands between the claim and what is asked. A sentence may stand in both lists. A page isn't split. _Nothing proves a wrong label here,_ so that only a paper left out, or a number that isn't one of its own sentences, goes back. It is scored by paper too, since one wrong paper of some 27 fails its question.

## What isn't in it

No second look; no second AI; no dialect; no pictures; no provider's strict form; `borne_out_twice` (nothing gives it yet); no page with a wrong label put in to see whether an AI follows it.

## Trying it

`tools/ai-first-tests/exchange.ts` drives it. With stand-ins:

    node --no-warnings tools/ai-first-tests/exchange.ts --papers=<material's folder> --out=<folder outside the repository> --stand-in=good|mends|never|gives_up|odd

Its one test: `pnpm once packages/found/ai-exchange/test/exchange.test.ts`.
