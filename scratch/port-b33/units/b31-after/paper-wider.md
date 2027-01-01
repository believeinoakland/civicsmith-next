# A wider message, and an AI's words before the first search (last piece of item 1415)

Written before Arch's answers: since then 140 looks and 200 pages are usual, up to eight papers more come by the AI's words, and a later asking tells which were searched (rulings 38 to 43 of pr.md, which govern).

## The way it goes
| | Until now | From now |
|---|---|---|
| Everything in scope fits one message | 28 papers, 64,000 characters: all goes in, one AI message | the same, at 96,000. No words are asked for, nothing more is paid |
| Else, first | the search, by the member's words | **an AI is asked once for other words, of the whole question** |
| First search | member's words; pages until 64,000 | the same, to the letter, until 64,000; then the AI's words; the pages they bring that aren't in yet, ranked by the member's words **and** the AI's together, until 96,000; what is left goes back to the member's pages |
| First message | the question | the same |
| "some"/"none" | other words for the part left open, second search, second message | the same; a word that was searched already isn't searched again |

An unfit word can't make it worse: the AI's words are searched only after the member's pages stand in the message, with what looks are left, and never so that a bound is met.
Where the asking brings nothing fit, can't be read, or is declined, the search goes on without it, unsaid. Where only one call is left, or a bound was met, it isn't asked.

## At the worst
| | Looks (usual 100) | Calls (usual 20) | Characters (job takes 120,000) |
|---|---|---|---|
| First message, usual (Arch) | 1 list + 15 searches + 33 reads = 49 | 1 + 1 | 96,000 |
| First message, worst | 1 + 40 + 50 = 91, then up to 8 for the AI's words and no read left = 99 | 1 + 6 | 104,000 with the question and the one before |
| Scope of 28 papers that just doesn't fit | up to some 38 reads on top (pages of 2,000 characters), some 66 (pages of 500); and one look more for each paper without text | | |
| Second message | up to 8 searches + 50 reads, only while looks are left | 1 + 6, so 14 in all | the same 104,000, its former sentences within it |
| Follow-up | shared out beforehand, 91 at most; the AI's words only of what is left over | as above | the same |

- **Characters:** questions and papers together never take more than 104,000, as before (64,000 + 40,000). So the room is 96,000 up to 8,000 characters of questions, and shrinks to 64,000 at 40,000. Without this a long question would have broken the job's 120,000 and thrown.
- **Pages (usual 150):** a read of three pages of 2,000 characters counts as 2, so 33 reads are 66, and as many again in a second look 132. Pages of 3,000 and more: 99 and 198, over 150.
- **Tokens (usual 400,000):** usual run some 55,000. Worst, twelve messages of 104,000 characters at 3 to a token: some 416,000, just over. The first answer then stands.
- **Where the bounds don't reach:** a usual question with a full second look takes some 90 looks, which fits. It doesn't where a scope of 28 papers just doesn't fit (38 + 49 = 87 before the second look), or where pages are long. **Proposed, not built:** usual looks 100 -> 140, usual pages 150 -> 200; the most (200, 300) and the tokens stay. Until then the second look finds less, and says so.

## What each change touches
1. found/ai-jobs `otherWords`: `notAnswered: null` = nothing was searched yet; one constant for the line. Every old message is the same to the letter, so VERSION "1" stays.
2. slice/assistant searching.ts: `Room.own`, `wholeFor` (the first half by itself), `Others` for `searchedFor`, one helper for an AI's words that both looks use.
3. exchange.ts: no new stage. `words` and `search` without a first answer are those before the first search. A stop or a release goes on from there; a loss or an expunging drops all and begins anew, the asking too (the former question may be in it).
4. desk.ts: an AI that declines to give words at first doesn't end the run.
5. choosing.ts: the quote counts four askings for a job, where three were counted (by the steps of a usual question).
6. ui/ai, edge/words, answer-check: nothing. The words come as `byAi`, whose line stands.

Who may learn of what: the asking has the two questions alone. Its words go with `searched` once a member may see less, or once the former question goes.
