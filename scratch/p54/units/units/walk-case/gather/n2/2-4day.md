On slice/breach-effects `undoingOf`, kind flaw. **2-4, its first half. Weight 2.** A day first read from the wrong line keeps an act's undoing out of every case, for good, with no way to mend it on any screen.

Seen: a member links the Harbour Master's own notice as what undid the contract. They had read its day, 14 December 2026, first from the line that Timeline offered, "I cancel contract No. 2026-14 ..."; it was taken, marked "it can't be told from the words cited whether they give this day". They then read the same day from the line "14 December 2026". The undoing counts on Matter, and no case can ever state it. A date once read can't be taken back. What helped was to bring the page in a second time and do it all again.

Should, by Arch: for equal days the reading whose words give the day wins over the first.

Cause: src/undoing.ts, `madeOn`, takes the first of equal days and passes over only one whose words are known not to give it (`inText === false`), not one of which that can't be told. slice/success-records, src/undone.ts, `undoingIn`, then wants words that give that day alone, and has the other line. The reading is kept with the cure (`dated` of `UndoneKept`), so what was linked before is to be read anew, or it stays shut out.

By Arch it goes into the landing after item 1392.

Found by walking on 1 January 2027, walk 2 of the case (the case undone), on claude/walk-case b5c490602a; the cause was read there and in no test.
