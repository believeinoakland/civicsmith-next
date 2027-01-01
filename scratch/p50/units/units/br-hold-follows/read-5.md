# Fifth reading of claude/br-hold-follows: 16d87dfee9 alone, with what it rests on

Nothing that weighs was found; nothing was changed; nothing was run. Head stays 16d87dfee9. By reading only.

## `wentWhileHeld` (kernel/store src/locks.ts)
- SQL: `over = ?` against the exact text that `destroyedAs` writes for the same id; the last line by position. No page: one line is read. No index on `over`, so the table is looked through once for each thing that went; it was read whole before too.
- Several removals of one id: a locked copy by the id wins over "went for good", as in `wentForGood`, so the two never say otherwise.
- Locked, then destroyed by its id: `isLocked` false, `unlawful` told. By order or demand: no line, so "went for good" (as before, n8ntse084).
- Destroyed, then something of it locked again: both are told; `wayOfText` takes unlawful first. Destroyed by the id BEFORE the thing itself went: not counted (`isSince`).
- Never seen, tables not made, or a line of the older form: null. Kept.
- `removedWhileHeld` still gives `about: [id]`; app/plane tells the placer and the administrators as before.

## `wayOfText` and its askers
- Two askers: `inTurn` (a letter; all whole, all told, so it always gets one to follow) and `wayOf` (case, review copy). Null is taken by all three users of `WayWent` as "under its own id".
- Order holds: known unlawful or ordered first, then locked, then doubt, then one not known to have gone for good, then for good.

## What only stands behind
- Too much: no. An archive, an original or a register's file no longer destroys the text; the text is void as before and kept locked while a hold stands, and simply goes where none does.
- Too little: no. What is stated itself is asked by its own id, also where it stands behind another too. Of a register's file expunged, the rows stay in the record in the kept file (slice/registers evidence.cases), so that what the case quotes of them isn't known to be unlawful; if the kept file goes, that is stated and destroys.

## The three shortened comments of kernel/store's contract
- `transact`, joining by value: stands at `joinTransaction` and in the package's CLAUDE.md.
- `expunge`, who is owed word: the line names the package that keeps the holds; slice/litigation-holds' contract says who is told, and `registerRemovedUnderHold` that the one source is made from `removedWhileHeld`. "A feed of its own for each package" was out of date.
- `tombstonesFor`, only the table's own are read: written nowhere now; the query (`conditionOf`, src/expunge.ts) does it. A word on cost, no promise that anything rests on.

## Seen, and left: older than this commit, rare, and it errs to keeping
- A letter's passage whose document D was destroyed as unlawful, after which something that hangs on D was locked over D's bundle: `askHoldOf` follows D, finds that copy, and locks the letter's old file instead of destroying it.
