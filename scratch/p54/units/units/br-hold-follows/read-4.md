# Fourth reading of claude/br-hold-follows (350b6b9853 -> 16d87dfee9)

Three faults of weight 2 found by reading and mended; none was shown by a run on the old code.

1. **A document that only stands BEHIND what a case quotes** (the original of a redacted copy, the archive a file was cut from) destroyed the case's text, or a review copy's evidence, when that went as unlawful or on an order, though a hold covers the case and the copy it quotes stays. The contract of slice/case-evidence says such a document is neither stated nor told. Older than this unit (4-11). Now it voids the case as before, and the text is kept locked under its own id. Not rare: redact, then expunge the original.
2. **kernel/store's order of ids as the sign of what went whole (read-3's first open point): yes, the asker could be misled.** (a) Something asked over the whole store with about:[D] and locked made D, gone for good, look locked: the text followed D and went for good while another document it quotes was locked. (b) Words of a part of D asked over D's own bundle (a docket suggestion, a flag's note) and unlawful made locked D look destroyed: the order is no sign there either. Now `wentWhileHeld(store, id)` of kernel/store tells by the id itself: a locked copy is found by it / it went for good / not known; and when `destroyLocked` destroyed it as unlawful. Lines written before this don't say so, and are read as "not known": kept.
3. **Several gone, none known to be locked:** the text followed the first by time. If that had gone for good under the hold, and of another nothing was known (gone with no hold, or before), the text went for good. Now it follows one that isn't known to have gone for good.

## (a) Who else judges for itself: nobody
Searched every askHold, askHoldOf, destroyLocked, removedWhileHeld, WordsForgetter and documentsGone in src. wayOfText has two askers (inTurn, wayOf). All others follow ONE removal and leave the judging to askHoldOf, or are a member's own act. Carry out only: goAsWent, clearAsWent, lookAtLocked. `quotesNothingGone` asks whatWent. app/plane holds.ts only tells.

## (b) wayOfText as a truth table, now
States of one thing: U = its own act on a ground no hold stops, or destroyed since by its id as unlawful; L = a locked copy is found by it; G = known to have gone for good under a hold; N = nothing known (no hold, or before it); ? = act not told.
| | alone | with U | with L | with G | with N | with ? | and not known to be all |
|---|---|---|---|---|---|---|---|
| U | destroyed | destroyed | destroyed (*) | destroyed | destroyed | destroyed | destroyed |
| L | locked, under L | | locked, the first L | locked, L | locked, L | locked, L | locked, L |
| G | goes for good | | | goes for good | locked, N | locked, own id | locked, own id |
| N | locked, N | | | | locked, the first N | locked, own id | locked, own id |
| ? | locked, own id | | | | | locked, own id | locked, own id |
"Locked" is while a hold stands; with none the text goes. Something behind a quoted thing went: as "not known to be all". Nothing given, all known: the asker says "stands". The store throws: wayOfText throws; review copies take it as "can't be told" (locked), a case stays and is asked again, clearText and clearReleased drop nothing, a letter's removal fails and nothing goes.
(*) Your sentence "nothing else in it is under a hold" would keep this one. I left it destroyed: 5qbxm3 says that what may not be held or what a court orders removed goes without the hold's release, since keeping it can harm more; an older case of way-went has it so. The other document's own locked copy stays. Whoever wants it otherwise changes one line of way.ts.

## A hold ends while another begins within the day (read-3's second point)
The daily look does ask the holds of the moment: releaseLocked asks in the turn in which it drops, and left-words asks anyStands besides; goAsWent and clearAsWent ask the judge through askHoldOf in the same turn. What lookAtLocked destroys without asking is unlawful, on an order or a demand. The case read-3 left open (first gone as its owner's alone, second with no hold, hold 2 begun) is fault 3: mended, it is locked now.

## With claude/sm-b27-removed 05b0360ac8
They meet rightly. removalTold is a read by the record alone; it touches neither way.ts, passages.ts nor a hold. One conflict by git merge-tree in the whole join: the line of names in packages/intake/withholding/CLAUDE.md; keep both, `removalTold` and `wayOfText`.

## Left
- kernel/store contract.ts is 99,997 bytes: FULL. Three sentences of it were cut to make room (who is told of a hold in `expunge`; joining in `transact`; what `tombstonesFor` reads).
- pins.out: a document that the case names only as left out, "or whose words it may give", still counts as quoted, since the case names it.
- A member's court order or demand on a locked copy leaves a text that quotes another locked document besides locked (n8ntse084, as before).

## Runs, each once, all passed
kernel/store went-while-held (new) and locks; withholding way-of-text and passage-follows; case-checks way-went. None needless. Types of these three, case-preparation, review-copies and app/plane; biome; parse.mjs: clean.

## Read by nobody but me
16d87dfee9.
