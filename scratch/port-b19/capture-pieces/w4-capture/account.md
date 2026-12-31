# w4-capture: account of the mend of fault 3 (25 December 2026)

WAITS TO LAND: for the family (w4-capture-family). Nothing of this package is left. Commit 3a4a9434e on claude/w4-capture, pushed. Check only the diff from 4be128243.

**The fault.** A file cut from an archive, or a page's part, kept the letter its archive last left it. A paid mark made after that was lost once the archive was purged, so the file rose from C to B (`eamk94`).
**The mend.** The arrival now keeps, in the column `kept` (`Way` of arrivals.ts), every way in on which its letter may rest: letter, whose, and which arrival `PaidReader` is to be asked of. `gradeOfArrival` asks at each reading, after a purge too. The column `lowered` is gone. grade.ts: `waysOf`, `waysOfArrival`, `settled`; below.ts: `changing`.
**Its like, found and mended.**
- `markUnprotected` told nothing to the files cut from its document, so a purge gave them back B. It tells them now.
- A second sighting that didn't better the archive's letter wasn't kept for its files, so a mark on the first would have lowered them wrongly after a purge. It is kept now.
- A redacted copy and a register's part keep the letter that the original had then: that is the contract's own promise, and stays.

**Tests.** One case, in test/workers/removed.cases.ts. `pnpm check packages/intake/capture` passed (27 s); biome is clean.
**Contract changes: none.** 88,350 bytes. Must act: none new. Notices taken: none.

**Decisions, each with its tradeoff**
- Ways that no mark could bring to govern are left out, so the list stays short. Each second sighting reads the document's arrivals twice more, and writes to the files below only where the list changed.
- Where the reader answers `null` of an arrival that is gone, it goes by whether that came signed in, by which `paidReader` of `intake/sources` answers for an unmarked one. Else every file of a purged upload would fall to C. While the document is held, `null` lowers, as the contract says.
- An expunging settles each way with the mark of then, at any depth, and names no arrival of the removed document. It looks through all arrivals once, which only an expunging pays.
- Where a page is marked unprotected, its files keep its one letter, C, with nothing to ask: no mark lowers C.
- A file whose nearer archive was purged isn't told of a later change to the outer one: it keeps what the nearer one last left, but for the marks, which are still asked. No promise fails by it: a second sighting can only better a letter, and `markUnprotected` is for a page's document, from which no archive is cut.

**For intake/sources** (on the unit's page): `paidReader` is asked of purged arrivals, and must answer true for a marked one whatever else it finds. By the earlier page it does; not checked in its code here.
**Questions for Bob:** none. No earlier capture code was opened. Some of the comments of intake/sources' contract were read directly, not by `canon item`.

The account of all that was written before this is account-parts-1-to-3.md beside it; its notices to close at landing stand.
