# A search of a larger record asks less of each paper

Meets nj72bxp31. Every search counts how the text of up to 1,000 papers stands. By the code, for a PDF read from its file, that took about 161 reads of the store for each paper, and takes about 68 now: for 769 papers about 52,000 instead of 124,000. These are counts of what the code asks; nothing was timed. The notice closes on them.

## What changed
- `intake/acquisition`: `textStatesOf` asks `documentFacts` whether a paper is held, where it asked for the whole view of it (`heldDocuments`) and used nothing else of that. It also gives the paper's `reading`, which it had already.
- `intake/file-safety`: `soundSince` reads the file's digest alone. One that arrived and isn't taken up is found as before.
- `intake/interpretation`: `kindReadersNewer` may be given the texts the same call has read, and then doesn't ask for them again.
- `intake/text`: the new `unitsCounted` gives how many units are held of each of at most 200 readings, in one read.
- `slice/find`: what the index holds of 200 papers is counted in one statement, with the call's sight in it, and held against that. The condition `text_state` and "find in this" go the same way. The contract doesn't change.

Nobody is told of a paper they can't see: `textsHeld` and `useOf` still apply the call's sight to each, and the count in the index keeps its gate.

## Rulings
1. **The mend is one change in five packages.** Tradeoff: three contracts grow. The two parts that change no contract would have left about 121 of the 161 reads.
2. **`unitsCounted` answers `null` for a reading that is no paper's current one or still lands as its first, and find then says that the index is being made.** Before, a text that couldn't be counted passed as whole. Tradeoff: should a later caller wait between the two questions, a paper read again meanwhile is told as not searched whole, which is the safe side.
3. **`kindReadersNewer` trusts its caller to hand over what it read in the same call.** Tradeoff: a caller that hands over another call's texts would be told of those. It has one caller that does.
4. **No `tally: false` in `search`, the notice's second wish.** `null` would then mean two things, and `slice/standing` and `ui/find` read it as "nothing lacking". Tradeoff: a picker that shows no tally still waits for it.
5. **Nothing is kept between searches, and the index's own mark (`owes`) isn't trusted in place of counting.** Tradeoff: the work still grows with the record, up to 1,000 papers. Otherwise a tally could be stale, or call a paper whole whose index was lost.
6. **Two contracts stood just under 100,000 bytes, so texts there were shortened.** `intake/text` (99,996): `unitsHeld`, `readingsAfter`, `forgetText`, `captureAsked`, `TextIndex`. `intake/interpretation` (99,996): the head, `compareCaptures`, `followPicture`, `kindReadersNewer`. What went are reasons, repetitions, and what other packages do. `unitsHeld` no longer says that it is for the index alone, which wasn't so: `slice/norm-answers`, among others, asks it.

## Tests
New, each in a file of its own, run once and green: `slice/find` `short`, `intake/text` `counted`, `intake/interpretation` `newer`, `intake/acquisition` `told`. No old case became untrue, and none was changed. Nobody outside must act (`docs/engineering/slices/port/owed/b25-find.md`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
