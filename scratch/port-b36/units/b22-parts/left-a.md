# What writer A leaves to B, C and the reader
Head of A: f1dadb6203 on claude/sm-b22-parts, origin/main of 31 December taken in (8c3a3f3425). Paths are in `packages/found/ai-jobs/`. Types pass here and in `packages/edge/words`.

## What stands for both
- **`contract.ts`: whole.** `Came`, `Made` (`jobs`, `more`, `mostMore`, `resultOf(first, second)`), `ResultFault`, `ForAndAgainst` (`words`, `groups`), `AnotherAccount` (`finds`, `groups`), `TwoEditions` (its comments say what C builds), `NotCarried`. All codes have their words in `edge/words`.
- **`src/parts.ts`:**
  - `AT_ONCE` (20 points, 120 sentences), `OF_A_PART` (28 documents, 64,000 characters, 8 points, 120 sentences), `TEXT_IN_PARTS` (2,560,000: `beyond("text", many, TEXT_IN_PARTS)` before anything is read or cut).
  - `inParts(all, fits)`: the greedy cut in order. What doesn't fit alone gets its own part: refuse or cut it first.
  - `inOneList(jobs, resultOf)`: `Made` without a second list. `haveEnded(jobs, came)`: for C's own `more`.
  - `answersOf(job, came)` gives `(id) => Answer`; `isReached` is `false` where the job asks about the id and no reply came; an id that it doesn't ask about is "nothing said". `besideOf(answer, quoteOf, idOf)` makes `faults` and `open`.
- **`src/laid.ts`:** `beyond(what, many, most?)`; `handedIn(documents, beside)`, the characters before reading; `readOf(documents)`, sentences without numbers; `numbered(reads, beside, atOf?)`, one message's numbers, `lineOf`, `quoteOf`, `length`, with no limit checked; `laidOut`, the whole matter with today's limits. A piece of a paper is a `Read` with the same `document` and some of its sentences: its quotes then stand at their places in the whole paper.
- **`src/sentences.ts`:** `sentencesIn(text)`; `Sentence.whole`, where the sentence stands that a piece is of; `isHeading(text, one)`, `isAfterEmptyLine(text, one)`.
- **`src/found.ts`:** `faultOf(code, other?)` for the four codes.
- **`test/driven.ts`:** `drive(made, replies)`; `replies(message, { list, place, turn })` gives a value (sent as JSON), a text as it stands, or `undefined` to leave the job where it is. `inTurn(...replies)`, `onlyJob(made)`. It asks `more`, drives the second list, and holds it to `mostMore`.
- **`src/rule-beside-record.ts`** shows the pattern: what is shared once, `jobOf(some)` for a part, `parts.map(jobOf)`, and `resultOf` by each part's `answersOf`.

## B's
- `for-and-against.ts`, `another-account.ts`, `together.ts`, and the cut of a paper in `parts.ts` (paper-read §1.10). Both files go by `laidOut` and one job now, so 41 papers are refused as `documents`, and the list of numbers in another account as `text` (paper: `claim`, with paper-read §2.1). `beyond` knows `claim` (32,000), `rests` (14) and `parts` (40).
- `resultOf` of both speaks of one part. Another account's rules for `accounts`, `not_shown`, `not_its_to_say`, `not_reached` are there for one part, to be made general; `groups` too. Evidence: the same word with the same meanings once (paper-read §2.7).
- `sumsIn(document, sentences)` goes by numbered sentences: over the whole paper, then to the piece that has the sentence (by `from`).
- The numbers told of a paper are those of its whole text, with each piece (paper-read §1.9).
- Old lines that change: for-and-against "too much is refused" (41 papers, the 90,000 characters), another-account "more than a job takes".
- Cases 2 to 6 of paper §7, in a file of its own: `test/parts.test.ts` is free.

## C's
- `two-editions.ts`, `editions-apart.ts`, `compare.ts`; `VERSION` of two editions to "2" with the new line and checks (it is "1" now, words and pin unmoved).
- The refusal `beyond("parts", Math.ceil(longest / 120), 1)` is a stopgap: it goes.
- `not_compared` is given nowhere yet: all of paper-read §1.5, also that a repeated sentence of the second that nobody is asked about has it. `differ` still is `null` for a piece cut at other words (§1.6), against the contract's text.
- Old lines that change: two-editions "too much is refused", and the last two of `wordsApart` (its `isCut`).
- **To be weighed first:** the design on main (`ai-large-jobs.md`, changed by 66cb34446a after the paper was read) says of a failed part "nothing in any part is called gone or new (item 1344 (2); so built)". Paper-read §1.5 and §3 (2) let "gone" stand where every sentence without an answer was shown beside it. Which holds decides the join. The coordinator settles it or asks Arch; the contract's text is by paper-read, and changes with it.
- Cases 10 to 14, in `test/editions-apart.test.ts`.

## To run (by the last reader, once, after all mends)
`pnpm check packages/found/ai-jobs packages/edge/words`. The old files of `found/ai-jobs` changed here and haven't run: another-account, every-fault, for-and-against, laid, rule-beside-record, table-figures, table-recipe, two-editions. `rule-in-parts` and `told` passed.

## Elsewhere, not built here
Paper-read §5 (`slice/assistant`, `fleet/ai-tester`). No package but `edge/words` depends on `found/ai-jobs` today.
