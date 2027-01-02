# Piece 3, builder A (claude/sm-b36-picks)
## Rulings (technical, a session's; what each costs)
1. **`adjusted` stands in `ui/ai/src/adjusted.ts`** with its types and is named by what the device holds (`AnswerSearched`): `pickedFrom` makes its input. It proves nothing anew. *Cost:* no count and no sign of doubt comes by a pick.
2. **A replaced line goes with any line that may have replaced it, not with the last one** (paper-read, finding 8, said the last). The contract of `slice/answer-check` says it is never shown without all of `by`, and of several nobody knows which one replaced it. *Cost:* of two that may have replaced it, leaving out the harmless one also takes the old line away; "Put it back" brings both. Piece 2 settled the same for whoever may see less (`wentAlong` of `slice/answer-check`), and so does a line that goes along take others with it. `ui/ai` has that rule once more in 20 lines: taking in the function would load the check's lists of words into the browser. *Cost:* who changes the one must change the other; the comment says so.
3. **`goneWith`** tells in which left-out line's fold a line that went along stands; `saidOfTwo` has "gone" where no line gives one of the two amounts. Both beyond the paper: the drawing would have had to work them out again.
4. **In an answer without `parts` what came open stays open:** "some" stays "some", with `notAnswered` and `isOpenUntold` as the open parts. By the paper's table it would have become "all" with no line left out. Only "all" becomes "untold", once a line that answers is left out; one that is only read with another changes nothing of how far the rest answers.
5. **"none" stays "none"** where nothing was put in, so that nobody is told "You left out every sentence" who left out none.
6. **`only` holds one number at a time**, and a line under another number that the member also left out themselves counts as left out by them: the part is then untold.
7. **"Same" or "differ" counts only where it names all lines of the group or pair.** *Cost:* once an answer is made anew with one line more in a group, the pick no longer fits; the member says it again.
8. **`counted.at` is left out where either list is empty** (an answer kept by an older release): the count then goes with the first line left out.
9. **An empty list of quotes makes the next question one to the papers** (`former.ts`, `jobs.ts`), after an answer that found nothing as after one of which its member left nothing. A turn with no list goes the old way, and so does a list of blank quotes alone.
10. `parts` is sent only where it is settled how far the sentences answer and each is shown. The second half of this (a sentence not shown, `isAll`) has no case: the exchange drops the run's papers and asks anew before such an answer could be made.

## For the folds (item 1408)
- **`3sjajj`, `b7szx9`, `7z23py`:** the texts of for-arch.md with paper-read.md §7's addition, once builder B's part has landed with this. In `3sjajj`, if it speaks of what went along: "what was only to be read with a sentence goes with it".
- **Not done by this part alone:** nothing is shown or kept yet; no menu, no store, no `quotes: []` from the device. All of it is builder B's.
- **Who still owes by `3sjajj`:** as for-arch.md lists: `ui/subjects`, `substrate/analysis`, `slice/reevaluation`, `ui/shell`. By `b7szx9` and `7z23py`: none from this part.
- Mended in the unit, since untrue by it: "was answered with quotes" in `slice/assistant/contract.ts` (the rule on a question asked as a job) and in its CLAUDE.md. Comments alone; no type of that contract changed.

## Old cases changed
- `slice/assistant/test/workers/exchange.cases.ts`, `second-look.cases.ts`: `parts` in the whole `searched` that each compares. Piece 2's own fields stand in the same two comparisons since the merge.
- Looked at and still true: `follow-up.cases.ts` (no list, and a list of a blank quote, go the old way).

## Runs
`ui/ai/test/adjusted.test.ts` (10 cases): twice, green both times, the second since the merge with piece 2 changed the rule on lines that go along. `slice/assistant/test/parts-told.test.ts` (2): once, green, before that merge. No needless run. Types green over all that depends on `slice/assistant` and `slice/answer-check`, after the merge.
