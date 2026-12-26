# Read 4 of the last mends (85f24a9fc and the merge, after ca4bcf1ff). Every "run" was a throwaway test, removed; worktree clean.

"The assistant" = any caller that is no member. "Kept pair" = two passages, a document of which holds a kept text.

## 1. LEAK (run): a division of the candidate's own question opens the kept pair
packages/slice/contradiction/src/candidate.ts:224 (`isOfThem`), used by `joins` :238.
Two documents joined only by an entity in a kept text; a member takes the candidate up (assistant is told 0 candidates: right), then divides that question (`divideQuestion`; a leg may go to more than one part) with both legs in a part. The part is no row of TAKEN, so `joins` takes it for an independent question. The assistant's `candidates` then goes from 0 to 1, `joined: opposite_roles` through the part, state open. By the code the same holds for `pairsToCompare` and `mayHandOver`, since both go by `joins`.
Broken: "A question opened of a candidate over the two joins nothing": taking up is not to open it, and the part got both legs from nothing else.
Mend: `isOfThem` also follows what the question was divided from, up to the first, and asks TAKEN of each.

## 2. LEAK (run): what was done before anything open joined the two is told, with who and when, by every answer but the history
packages/slice/contradiction/src/reading.ts:138-153 (`difference`, `resolved`, `takenUp`, `dismissed`, `recommended`); recommendations.ts:29-48 (`recommendedRead`: `at`, `by`) and so `recommendationsOpen`/`openRecommendations`; marks.ts `markOf` (`at`, `by`); contradiction-acts/src/recommendations.ts:224 (`differences`, counted by `since`).
Kept pair, dismissed by ann on 22 Dec; on 27 Dec an open question first cites both. The assistant's `candidateHistory` gives the raising alone, nameless, as promised. `readCandidate` of the same candidate gives `dismissed: { as, words: "we knew this", by: "ann", at: 22 Dec }`. So too a recommendation of 22 Dec: `at` in `readCandidate` and in `openRecommendations`, with `by`. (Marks, differences and the count: read.)
Broken: the earlier history isn't told; `CandidateAct` says what was done before is left out, "whether or not anything was". A date before the oldest open joining says that the two were set side by side earlier, by a kept text or a member.
Mend: one test in candidate.ts (by `openSince`) that an act or a recommendation is older than the open joining; where so, by/at/words are null with `membersOnly`, or, simpler, `actsSeen`, `takenUpAs` and `seesRecommendation` leave it out for that call, so the state is worked out without it, as with a question it may not see. The second changes what state the assistant is told: say it in the contract.

## 3. SOMEBODY TOLD LESS, and a false "nothing" (run with LOOK_CHARS lowered to 1,000): a money column of plain numbers in a table over the size limit
packages/slice/find/src/find-in.ts:276 (`isLong = true`), segments.ts:197 (`held` null when long).
A MEMBER asks `findInThis` for money over a table "Fee ($)" / 100 / 101 / ... (500 rows). Under the limit: one column, 500 rows. Over it: no match, and `kinds: money cameOut "nothing"`, with nothing in `notRead`. The contract (contract.ts:1012) says each cell is then a match of its own; that is so for "$100" (run: 500 matches), not for a bare number, which `amounts` never reads. Before these mends such a table was read on over pages and its column told.
Broken: the contract's sentence; an undetermined answer is stated (8ghvb1).
Mend: where a table is too long, put a `notRead` of money (and dates) `part` for the document and mark the kind unread, so it says "none_so_far"; and put in the contract that a bare number under a currency's header is then not told. (Or keep only the walk's place in the position and read on, without the header's words.)

## 4. LEAK, small (run for the reader; read for the op): who raised a kept candidate, by `contested`
packages/slice/contradiction/src/disclosing.ts:194 (`!one.machine || ...`).
Two candidates that the assistant is told, both `raised: { by: null, membersOnly }`. `contestedReader` answers it `false` for the document of the one the machine raised and `true` for the one a member raised. It reaches the assistant by `heldCaptures` of intake/review (admits the assistant), as `notInABatch: ["contested"]`, for a document not released yet.
Broken: `Raised`: "none of this is told" (who).
Mend: in `isContested`, for a call from which the raising is kept (`isOfKept`), answer by what it is told, the same for both: contested where the conflict stands (the careful way; it only keeps a document out of a batch), or `null`.

## 5. SOMEBODY TOLD LESS (run): `candidates` about the question that joins the two disagrees with the pair
packages/slice/contradiction/src/reading.ts:251 with candidate.ts:299 (`joiningTold` gives the oldest alone), about.ts:44.
A pair joined openly by an entity (older) and by question Q; the candidate was raised by Q; a kept text stands elsewhere in one document. The assistant asks `candidates({ about: { question: Q } })`: none, `none: "none_judged"`. `pairsStanding` about Q, by which `pairsToCompare` goes, gives it the pair with that very candidate's id. A member is told 1. Before the mends the assistant was told it too. So also an unjudged-no-conflict count about Q.
Broken: the same said of one pair by both; "none_judged" is false.
Mend: for a kept pair, let `listRun` ask `isOf` of each thing that joins the two openly (`joinedOpenly` answering all it found), not of the oldest alone.

## 6. SOMEBODY TOLD LESS (run): the assistant is not told a column whose header stands below row 1, though nothing of the table is kept
packages/slice/find/src/segments.ts:141 (`#top = isInPart ? 1 : null`, whole document).
Table with an empty first row, then "Item | Fee ($)", 5, 6; the only kept text is a paragraph outside the table. Member: column "Fee ($)", 2 rows. Assistant: no match. A sheet with a title or blank line over its headers does the same, for a kept text on another sheet. It isn't a false answer (`part`, `membersOnly`, "none_so_far"), but what is left out is no kept text, which is all that the contract says is left out.
Mend: fix the top at row 1 only where a kept place lies in that table before its first cell told; or say it in the contract.

## 7. SOMEBODY TOLD LESS, small (run): a member checking the assistant's own path
packages/slice/contradiction/src/dimension.ts:46 (`isAsOf`).
`in_tension_with` over a kept pair is given to the assistant as of the day ("2026-12-22"). Derived again by the assistant: found. By a member, with the same derivation: `null`, so by the code `verifyChain` says to the member that the step doesn't match, though the conflict stands and they see it whole.
Mend: `isAsOf` takes a day too from a caller who is told the raising, where a side's document is kept from anyone (`forAnyone` eyes), and answers it as asked.

## 8. NEITHER (run with LOOK_CHARS lowered to 3,500): a table about as long as the limit is given twice
packages/slice/find/src/find-in.ts:264. The first page doesn't count its first batch, later pages, walking from the table's start, do. So between the limit and one batch more, page 1 tells the column (500 rows) and page 2 finds the table too long and gives each cell from there again (403 matches in all).
Mend: count the first batch too in `#goThrough` for `isLong`.

## Looked at and found right
- Reads (run): a list over 50 kept pairs (the page's most), 20 more questions citing the document: 4,096 statements for the assistant, 4,679 for a member; `isOfThem` 80 of them. Nothing grows by the kept rule. (A page is 50 at most, not 100.)
- A document with no kept text: `joiningTold`, `isOfKept`, `openSince`, `placeOf` all fall to the row as before.
- A candidate a member raised: told only while something open joins the two, nameless.
- Two open things, one taken back: the other is told, with its own later "since".
- `askForRespects`, `mayHandOver`, `recommendRespects`, `contradictionOf`, `exploreRespect`, disclosure, dimension, items and marks all go through `seesWhole`/`candidateSeen`.
- Positions of "find in this" hold no words; a header kept between pages is gone from the next.
