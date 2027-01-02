# The reading of the lower half (0e01f1102d..0caaa86893), 2 January 2027
By reading alone. NO test was run. Types of kernel/store and slice/held-copies, biome and Node's own reader pass on what I changed.

## Every path to a locked copy, from the types
`LOCKED` is written in one place, `settleGoing`, and read in `lockedRemovals`, `isLocked`, `toldOf` and what ends a copy. Rows are read by `lockedRows`, files by `LockedRemoval.files`; both need a `LockedReader`, which slice/held-copies alone is given. There `goesIn` (the lawyer's file; asks `told`) and `goesToMember`/`whoMayHave` (a member's own; by design don't). Packages above reach it only by `askHold`/`askHoldOf`, `fileGoes`, `destroyLocked`, `releaseLocked`, and learn `isLocked` and `wentWhileHeld`, neither of which tells an answer.

## Mended (kernel/store)
1. What follows a removal, in a call that said "Yes", took the "No" of an earlier removal by the same id (a passage). Held back now.
2. What follows a removal that left no locked copy took the "No" of whatever member's call it ran in. Design section 3 says held back; now it is.
3. A passage of D answered "No" and locked; then D itself goes for good with a "Yes" (its owner's alone, or while no hold stood) and leaves no copy. What followed D took the passage's "No". Now -1 stands on the passage's line: it goes in itself, and nothing that follows D does.
4. The reader took `SELECT *` from a table that may gain a column while the program runs; it names its columns now.
5. `by_actor` and `ground` of `store__locked` are gone (below).
New case in may-tell.cases.ts for 1 to 3. **Contract:** one clause in `registerRemovalSaid` ("and may tell where that left no copy"); no type or item changed. 99,950 bytes: 50 are left.

## by_actor and ground: they go
No canon rule or contract wants them there. `d5kpaf` has the member, the ground and the instant in the tombstone, which no purge takes. `store__locked_told` has who and the ground too, for whoever placed a hold. `5md28d` says what a locked copy keeps and names neither. Landing S and P2 have src/locks.ts as the base has it, and nothing in them reads the two but `LockedRemoval`'s old fields, which only the store's own case asks. What a schedule cleared, or an act on no stated ground (`delete_step`, `delete_note`), leaves no tombstone: who did that is then not kept by the store at all, and no rule asks it to be.

## Read and found right
- Two calls at once: the answer is read before the first wait and kept in the asking; `state.asked` lives for one turn.
- Several commits, and one undone: the number is kept only once the commit stood; AUTOINCREMENT gives no number twice but after an undoing.
- A retry is a new answer for what it removes; what the first try locked keeps its own. A stop or an alarm: the follow-on takes the answer of what it follows, all else is held back.
- Rows from before, a table without the column, no reader registered: `told` is the removal's own number, held back and counted.
- Files: `outWhole` comes before the files and the rows; the walk over arrivals still runs; `unread` is still set.
- Tells of a hold or an answer: no count, error, wait or column reaches a caller; not in `store__locked_told`, tombstones, feed or a copy of the team.
- What goes with the copy: the line, and the answer on it, in every way a copy ends (`dropEmpty`, `clearLocked`).

## Cases, act by act
- may-tell, new case: `follows` and `over` as `HoldAsking` has them; the judge's "free" copies nothing and `settleGoing` notes the id as gone, but the passage's line still names it, so what follows is locked (`wentForGood`). DELETE on the package's own mutable table; `goes` reads the last line, which is the one just made; after "free" only `attempt` is used, as nothing is locked.
- may-tell, older three, and answered.cases: still hold by the new rule (D2 and D3 of the first have the same answers; in `answered` all follow-ons of the "Yes" have the document's id or the act's number, so still + 3).
- Older cases that expect a removed thing in the team's file: goes-in 1 to 3 alone. Their follow-ons name the document, which is locked with a "No". app/plane lawyers-file removes nothing. No other package's tests read the file's content.

## Left
1. **For Arch, not mended: a text that quotes two removed documents.** A letter, a prepared case or the evidence of a draft's copy follows one of them, the first that is locked (`wayOfText`, intake/withholding src/way.ts). With D1 "No" and D2 "Yes", both removed before the program gets to the text, it follows D1 and goes into the lawyer's file with D2's words. The same holds of an AI's words from a run that read both, and of a text that went with D1 before D2 was removed. The store can't see it: it is given one id. Mending it means telling intake/withholding which was held back, against design section 4 (only slice/held-copies learns an answer), and the act that is followed is told to other holders, so choosing by the answer would show it. Or `HoldAsking` changes, which 48 packages use. Reading 6 of the design ("the yes is of that removal alone") covers it if Arch lets it stand; the file warns that a source may still be named. Must be settled BEFORE the packages above are built, as either mend changes a contract item.
2. No test was run: first may-tell, then answered, then kernel/store and slice/held-copies whole.
3. left.md 2 and 5 as they were; its 4 is settled. My commit has been read by nobody else.
