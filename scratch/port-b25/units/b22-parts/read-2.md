# Last reading of "parts" (31 December 2026): commit af6db08da6, narrowly
Question: can a repeated sentence still be told as gone, new or moved without having been held against what it should be? Two ways were left, both mended.

1. **WEIGHS, mended. A copy too many in another stretch led to an untrue "gone" and "new", and nothing told of it.** An open sentence of the second edition that is like one from another stretch is shown with it; a copy too many wasn't, since it is no open one. A sentence moved to another place and slightly reworded, so that it now has the words of another, was "gone" and the copy "new", without `not_compared`. That isn't the risk of the design (moved far AND wholly reworded). Now `sparesLike` shows each sentence that may be gone the nearest copy of the two likest lines too many, by the likeness that holds for open sentences.
2. **Mended. More copies in the first edition than in the second, over four in the second:** each is shown its four nearest copies. Where one of the first had no answer, or two named the same copy, another could be "gone" while a copy that nobody named had never been shown beside it. `isAlone` now asks that each copy of its own words was named or shown. Else `not_compared`.

## Walked, and right
- No copy too many: `spare` is empty and nothing changes. One and several in one stretch, side by side: the four nearest, "gone" only where every one was named or seen, the copy "new" only likewise.
- As many copies in both: each of the first is `bound`, never gone. More in the first: no `spare`, and the count (`fewer`) holds how many can be gone.
- A failed part: `isShownAll` takes "gone" and "new" from all, copies too.
- "Moved" of a copy rests on its own answer and the order of the texts, as before.
- One message: `apart` is null, and its view has every sentence, so that all three conditions are met; no text of a message goes through the changed code.
- Withheld without need: only where more than four copies too many stand in one stretch and nobody names them (ruling 18). It is true that they weren't compared.
- Left, as the design says: moved far and wholly reworded into a line that stands elsewhere is gone and new.
- Room: one sentence with all it may be shown with is at most 17 of 1,500 characters; a part has room for 21 beside the longest titles.
- `accounts`: no document without a sentence in `finds`. It also has to be said to hold something (by the AI, of any piece), as the contract says: one that is quoted but said to hold "nothing", or has no answer of its own, isn't listed, and its fault or `unread` says so. Not changed.
- 5a658df4ad and 6b3e132cfa: right.

## Runs
`pnpm check packages/found/ai-jobs` once, passed (6 tasks, 2 ran). An earlier call was ended by my own time limit while it waited its turn; no test had begun. No needless run.
