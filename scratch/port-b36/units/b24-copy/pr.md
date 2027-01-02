# A copy of the team says that what a hold keeps locked stays behind

Item 1371: no copy of a team carries the copies that a litigation hold keeps locked. Until now only the act's own words and the page on holds said so. Now each copy does, hold or none. No stored row and no migration changes.

## What changes
- **`slice/export`:** `LacksCode` has `held_copies`, last in `COPY_LACKS` for both kinds, so each new copy's manifest states it, and `completeCopyAsked` answers it.
- **The program (`tool/team-copy`)** prints, before it begins a copy and when one is finished, checked or put back: "Where a locked copy of something removed stays for a litigation hold, it is left out. Until such a hold ends, keep every Civicsmith that it stood in, even once your team's record is in another. This is said of every copy, hold or none."
- **Settings, copies of the record (`ui/settings`, words alone):** the list "What a complete copy leaves out" has the first of these sentences; the note above it, which every administrator sees, says it of both kinds, with what to keep and that it is said hold or none.
- **`slice/restore`** hands on what a copy's manifest states, as before; no line changes.

## Decided, as rulings (a session, under Bob's delegation of technical questions; none of it his words)
1. **No code asks whether a hold stands.** The list is a constant. A line under a hold alone would tell of it to whoever has the copy. Tradeoff: teams that never have a hold read it at every copy.
2. **It says "every Civicsmith that it stood in", where the canon says "its first Civicsmith".** After a second move under one hold both earlier ones are needed; for a hold placed only after the move, the first isn't. Tradeoff: none is named, so the reader has to know where the hold stood.
3. **In settings, what to keep is said once,** in the note and not in the list; that the copies are left out stands in both, as with leads. Tradeoff: the list alone doesn't say what to do.
4. **The note is a protected word,** as the same warning on the page on holds is. Tradeoff: a change to its translation is recorded.
5. **A copy made before says what it said then.** One whose manifest states no list at all is read as a reduced one of today, so the line is said of it, which is true. A copy under way as the release changes has its manifest made anew.

## Canon texts asked of Arch
- `5871np`, in place of "Each copy always says so, hold or none, and a team under a hold keeps its first Civicsmith until the hold ends. (Not built yet.)": "Each copy always says so, hold or none, and until a hold ends a team keeps every Civicsmith that it stood in."

Fold it before the four notices are closed, since a fold raises notices anew.

## Notices met
`nnqypf8h2`, `nxd5j2cr8`, `npe5b36bf`, `nw1wq7mcb`. Nobody has to act on the changed contract item (docs/engineering/slices/port/owed/b24-copy.md).

## Old cases changed
- `tool/team-copy`: the lists of what each kind lacks have one line more (`support.ts`, `taking`, `complete`, `putting-back`); two places that counted lines by position follow (`taking`, `putting-back`).
- `ui/settings` `settings.test.ts`: the made-up answer has the new code, and its words are looked for.
- No new case: the cases of `slice/export` compare with `COPY_LACKS` itself.
