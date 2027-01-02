# The first half of answering from the record, second builder: the way of an exchange, a search without the tally, and the program's own search (1407, 9a)

Nothing changes for a run of today: no caller gives the new argument, no order has `answer: null`, no ask has `tally: false`, and nothing calls the search. GATE_VERSION and INSTRUCTIONS_VERSION are as they were. No AI was asked anything.

## Rulings
1. **The way `exchange` has one step, `compose`, and no step name of its own.** `nextStep(part, at, came, "exchange")`: `sent_back` asks again in the same pass, `done` ends. *Tradeoff:* while the program searches, the member reads "Writing". The argument is written out and is no named type, since a type of codes would need words in edge/words that no member reads.
2. **`exchangeTold()` is the four rules that hold everywhere, and is in no digest.** The job's own version stands for it. *Tradeoff:* whoever changes one of those rules must also make the job's version another; it says so at the function and in fleet/agent's CLAUDE.md, and must still be said at the job (found/ai-jobs, builder 1).
3. **`EXCHANGE_BOUNDS`:** 100/200 looks, 150/300 pages, 20/40 calls; time, tokens and bytes of `ask`; none for the open web, captures and proposals.
4. **An order with `answer: null` goes out bare, and an empty reply is given in as `""`.** Asked again by the worker, a paid reply would be unknown to who reads it. `soFar`, where there is any, still follows with its heading: nothing is dropped unsaid.
5. **`tally?: false` on `SearchAsk`; the level `content` is then never whole.** The condition is now that a tally says so (`tally?.allSearched === true`). For asks of today it comes to the same: without a tally the passages weren't searched, and then the level wasn't whole either. `countMatches` takes it too. `ReadAsk` leaves it out, so neither a selection nor a standing question can have it (slice/standing reads a missing tally as "nothing to count"). The assistant isn't told of it.
6. **The search is Arch's (1389), with these changes:**
   - Numbers by `numbersOfMatters`. Arch's cut into sentences ended one at "No." before a capital, which parted "No." from "C-7731"; by the new rule the number would have been lost. "No." and "Nos." now end none. "Inc." before a capital still does, as in the trial.
   - One tally for a question: the first search that looks in passages gives it, the others go without. It is the same for all, since only words are asked.
   - **Where everything in scope goes into the message, one search is made for its tally alone.** Else nothing would tell of a page that is a picture, or of a paper still being read, and the answer would say that all was read. *Tradeoff:* one look more.
   - A paper refused on the way (read anew meanwhile) isn't taken for whole: the nearest pages are searched instead.
   - **A question is bounded:** 25 of its things are searched by themselves (the first of each kind in turn), with at most 40 searches and 50 readings of pages in all, 91 of 100 looks with the listing. What wasn't searched stands in `unsearched`, and `isCut` is then true. An ordinary question has some 7 things and makes some 12 searches. Where everything in scope is tried first and doesn't fit one message, those readings come on top (at most some 35), and the run's own bound may then be met.
   - **A refused search doesn't refuse the question,** nor does a bound met on the way: the step ends with what it has. Only where every search was refused is the question refused, with the first code.
   - **A paper is told as without text only by the codes that say so** (`NO_TEXT`, held against `readText` in test/searching-types.ts). After any other refusal not everything went in, and the nearest pages are searched.
   - **Every part of a page goes in:** the later runs of a long page and the words of its pictures were taken for the page's first part and dropped, also where all was told as read.
   - **A word that was cut, and that no other word stands beside, keeps its pages and is told as cut.** Before, its pages were lost and it was told as searched.
   - **"decision 2051" is no day in December:** only a month's own name or its short form is one.
   - `isMoreBeside` says that papers read whole hold text beside their own (a slide's notes, a comment) that didn't go in; `tally.membersOnly` is passed on.
   - A quotation is searched by its first 40 words. A longer one went over the longest query, and the whole question was refused. *Tradeoff:* none seen; `says` stays whole.

## For the folds
- **emxbh9** (and 9q8thz above it), "Every passage answer carries its level, the counts of documents in scope, and a tally": no longer true of every one. Text asked for: add "A program that searches several times for one question may ask for the tally once. A search without it never says that the text in scope was searched whole."
- **weerrh:** unchanged; a run of the exchange has bounds of its own.
- **mhtmea, 8yk35n, 5bp3ng, kpwtmx, 1389 (3):** as built; no change of text.
- **What the code doesn't do of it yet:** no run goes this way; who reads the tally in an answer is the driver (second landing).
- **Packages that owe something:** found/ai-jobs: one line at the job, that its version is made another whenever a rule of `exchangeTold` changes. slice/assistant: the driver. Else none: the items changed (`nextStep`, `StepOrder`, `SearchAsk`, `SearchAnswer`, `ReadAsk`) only allow more.

## Notices met
None. Open ones seen on fleet/agent (n4m3khrpp, n7hc53vkf, n0tbg9zbq), slice/find (nsgzv8rt1) and slice/assistant aren't this unit's.

## Old cases changed
None. "plain words are given in as they are" (fleet/agent) holds as it stands.
