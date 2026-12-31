# First reading of "parts" (31 December 2026)
Joined: origin/main (twice), claude/sm-b22-parts-c, claude/sm-b22-parts-b. No conflict. The lines for CLAUDE.md are in; `laidOut` lost its third parameter, which nobody used any more.

## Findings
1. **WEIGHS, mended. "Gone" and "new" could be untrue of a sentence replaced by a line that stands elsewhere too** ("Reserved.", "Repealed."). Where the second edition has such a line more often than the first, its copies are neither open nor asked about, so in parts no message showed them beside the sentence whose place they took. The AI saw nothing there and could only say "gone"; the copy was then called "new"; and nothing told a member that the two were never set side by side. In one message, as on main, it sees all. Now: each sentence of the first that may be gone is shown with the four nearest copies too many of its stretch (`spare`, `sparesNear`). It is "gone" only where every copy of its stretch that stands for none was shown beside it, and such a copy is "new" only where all of its stretch that are said to be gone were shown it. Else `not_compared`. *Left:* a copy in another stretch isn't looked at (the risk that the design names: moved far and wholly reworded).
2. Mended. `counts` was worded "Pairs of days", but where business days are counted each pair counts twice: 26 days gave 650 "pairs", where there are 325. The word is now "Counts of the days between two days in the record"; `most` was in counts already. The case for it expected 325 and was wrong.
3. Mended. `not_compared` said "or have no answer" also where an answer came and isn't sure (a copy in a matter of one message, two answers that clash). Now "no sure answer", in the words and the contract.
4. Mended. `accounts` went by the piece, the contract and `not_shown` by the document: a paper of which one piece has the sentence and another is said to hold something could be told as `not_shown` although a sentence of it stands in `finds`. Now by the document everywhere.
5. Mended, contract alone: `many` of `parts` is the least number that there would be (two refusals reckon it before anything is cut).

## Read, and found right
- `risingOf`: walked by hand on the old case and on two that changed places; the same as the old one by its two properties. Its old case has passed since.
- A failed second list: agreed with the coordinator. What it asked about are all whose "gone" or "new" hangs on a sentence that wasn't shown to them, and all in a clash. The others were shown everything that is said to be new or gone. I found no way to an untrue "gone".
- A half-read document is `unread`, and takes away "nothing found". A part without a reply does the same; what other parts found stands.
- An answer that names a sentence placed by the program counts as none: it goes back, and takes "gone" and "new" from what wasn't shown beside it.
- One message: elements, order, facts and pages of two editions are those of main; evidence, another account and table too; the rule differs in the two places of `SENTENCES`. All pins have passed. "Gone" and "new" come out as on main; a copy whose sentence has no sure answer has `not_compared` in addition (ruling).
- Evidence: a side is unknown where any piece lost it and no sentence stands; "neither" needs all pieces. `twice` is told only where the numbers of the rows, each once, come to the sum. No check of an AI's answer is looser than on main.
- Item 1355 (on main since): the form with "reworded" and "changed" stays until the new question was tried, so nothing here changes for it. `differ` gives a member the words already.

## Not mended, no fault
- Of a paper in pieces where one piece shows something and another is said to hold something without a sentence, the second isn't told (ruling). The paper stands in `accounts`.
- A text of more than 100,000 points would end in an error of the program and not in a refusal. Nobody hands that in.

## Runs
- `editions-apart` by itself: once failed, once passed. **One needless run, mine:** my new case took E203 for a sentence of the second edition.
- `pnpm check packages/found/ai-jobs packages/edge/words`: first 1 failure of all (the 325 above, an expectation of writer A, whose right number led to finding 2); after the mend passed, 201 tasks. `edge/words` ran twice, since its words changed.
- found/ai-exchange not run: nothing of it changed.
