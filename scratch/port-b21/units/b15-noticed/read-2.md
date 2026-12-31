# Second reading of claude/sm-b15-noticed

Decided first, from the notice and 6t0dsw, m3nb22, 8vc2p7: everybody's recorded changes are those of a record without what they can't see; a state is told once; nobody is left at a state that is no longer so for them.

1. MENDED (was finding 1, c5b88e466). The leak was closed only where nothing governs after the taking back. Seen payment Y (met), a payment X whose limits can't be told over it, X taken back, then Z that all see: whoever doesn't see X was told "met" twice, a hint. `isTakenBack` can't say it, since the row rests on Z.
2. MENDED (was finding 3, "silence, never false"). A flaw: X over Y, X taken back, then Y taken back. Whoever sees only Y stayed at "met" in `stateKnownOn`, with no live deadline and no "Noticed", while their page says overdue: the notice's own fault. So too with X alone once the day passes, which ruling 3 had let stand.
   One mend for both: X makes readings as a project does (`namedIn`, `Reader` of whom.ts); the special case of c5b88e466 is gone.
3. MENDED, found with it. A payment like X dated by an event whose day differs by reader was dated by the whole record for all, so who sees X and not that day's document was told nothing. Each reading now dates it by its own sight.
4. MENDED (was finding 2). An untrue cause: after an exception, a match was told as "source_changed" where the event's status had changed too. A canceled event's end is now marked in the row (`calledOff`). Rows from before the mark: the cause is asked as main asks it.
5. Read and right: rows apart by cause and match; the waiting second (each pass records one of those that wait); the last change of a reading asked by the sight it is derived with, so no row at every pass; `changeLimits` never names a match as a project; no names of others' matches in any answer; staleness asked of every match; lateStands for who is cut to four.

Known, by the rulings: whoever comes to see X goes by the changes of those who saw it (as on joining a project).
Runs: matched.test.ts by `pnpm once`, green the first time; then `pnpm check packages/substrate/obligations` once, for the package's code changed. No needless run.
My commit in code has been read by nobody else.
