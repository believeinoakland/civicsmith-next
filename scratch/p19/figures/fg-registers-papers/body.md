On paper only: the contracts of `slice/registers` and `slice/register-imports` with Bob's rule on a register's files (item 713, with 714 and 715) in them, and `slice/registers` cut a second time, into a new `slice/register-list` beneath it. Nothing under `packages/` changes, and no code is written from it until Bob has answered `qmtnbmfd3`.

**What it does**
- A file of a register has the period it covers, its own date, and its standing in the source's words, each read from the file or said by a member. Files of different periods stand side by side; those of the same data stand in the order of their own dates, whichever came in first. An undated file stands out of order, and no older file is refused or stops a reading.
- Two files can be set side by side, and a row that differs between them cited with both files.
- A member confirms the period before any row comes in. A file less good than one held asks for a reason, and is never refused for lacking one.
- What a file does to a row, wherever it stands, is in tables at `RowStanding` and `FileOrder`.
- The drawing of the cut is `docs/engineering/slices/splits/register-list.md`; what is owed is in `port/owed/fg-registers-papers.md` and `w9-registers-contracts.md`.

**Sizes, in bytes, as written and with the bindings:** `slice/register-list` 46,001 and 47,278; `slice/registers` 86,728 and 88,604; `slice/register-imports` 76,948 and 79,812.

**How it was checked.** The three papers type-check with all the others and with `claude/fg-civil-time` and `claude/fe-datasets`: the 25 errors there were before, none in these. A second reader read the contracts, and all 25 findings are mended; nobody has read the mends or the drawing a second time. No tests were run, since no code changes.

**Contract changes, and who must act**
- `slice/registers` * -> none: the contract on `main` is unchanged; these are documents.
- `slice/register-imports` * -> none: the same.

Nobody for `slice/register-list` either: no such package exists yet. What others take up with the code is on the unit's page.

**Technical decisions** (text for a harvest map §6 item)

> **The papers of the registers take in the rule on a register's files, and `slice/registers` is cut again.** Technical, decided by the session under item 494; the cut waits for Bob (`qmtnbmfd3`). (1) What is true of a register, or what a file says of itself, goes down to `slice/register-list`; what comes of holding it stays. (2) A file's place goes by its own date and never by what came in first, but for two of the very same date. *Read by the session:* what Civicsmith reads at a register's own address is dated by when the source gave it, unless a member dates it (`qzqqgw81x`). (3) A row belongs to one part and period, so one key in two periods is two rows, and "gone" is said only by a whole file of the same data. (4) What only a hidden project's reading found unchanged is told to nobody else, row by row, and a difference that would tell it can't be cited (`qteh1rkr2`); others are cited row by row (`qz8jy3nvf`). (5) No row comes in at a member's asking before its period is confirmed; an unattended reading goes on, its file marked. (6) `statedOrder` of `substrate/time` isn't used, since it answers by caller, while a file has one place for all. *Tradeoff:* a member is asked one thing more, and one package more is started, for a history that reads the same whatever order files came in; `slice/registers` is left 1,400 bytes of room, so its next addition cuts it again.

**Tradeoffs besides**
- After a period is corrected, a file speaks only for the rows kept from it until it is read again.
- A removed row's key is passed over in other periods of its part too, and counted as passed over.
- A case says that the team dated a file, not who did or why.

**Left open**
- `FigureStanding`, `CivilPeriod` and `comparePeriods` aren't on `main` yet; the builder looks them up before writing code.
- The canon needs an entry for `slice/register-list`, and one sentence of `0vxfpt` is out of date; the words for both are on the units' pages.
- The code of all three packages. It closes the notices `new10q472`, `ndxc5gnx7`, `nsf1swrdj` and `n4df3fj3s`; this closes none.

**Asked of Bob:** `qmtnbmfd3`, `qzqqgw81x`, `qz8jy3nvf`, `qteh1rkr2`.

**Known faults:** none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
