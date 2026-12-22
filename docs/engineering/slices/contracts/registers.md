# Contract of `slice/registers`

Written 22 December 2026 for `3gq50j` and the screen `6w0wxd`, which no package had (`following.md`, T4; harvest map §6 item 340). Contract only, type-checked; no test run. "Old" is the read-only repository, whose plan (T52, K4403, K4405) was never built, so there is no old code to port. K4405's points are the old session's, not Bob's words.

**In short.** A member picks a public register from a list, or names one. They choose which rows they want, starting from their project, and see what that would add and about how long it takes. The register is then read in the background with no AI. Its rows can be searched, compared with the last reading and cited. What a project brought in is read again weekly by itself. One filer, license or docket is watched by its number.

**Is a merged package the better owner?** No. `slice/following` keeps no row of what it reads, reads five dimensions and has 1,788 lines of contract. `substrate/analysis` holds a table for a calculation, at most 20 MiB. `slice/find` answers the record's searches, which registers must stay out of (`s6ssw6`). *Tradeoff:* one more contract and two slots in following.

## What a member would meet that the canon does not state

**Settled, with the source**
1. **Columns of street addresses and telephone numbers are dropped as the file arrives,** before anything is stored; the original's fingerprint and the dropped headings are kept (`vkn739`; Bob, K4403, "doctrine: as recommended", point 5). An organization's address is dropped too, since a sole practitioner's may be a home.
2. **Company officers are listed and can't be brought in,** whole or in part, until the beta (`3gq50j`). One officer's page can still be captured.
3. **The assisted part answers "not yet"** to everyone (`3gq50j`), and the assistant can't read rows until then. Both waits are one constant, `REGISTERS_WAIT`. The canon sets them, not the session.
4. **What a project brings in is watched by itself; what is read ahead for the team is not** (`3gq50j`; Bob, K4403: "only automatically watch for changes that projects have a stated interest in"). One item for each reading that finds a change, with a count (K4403, point 7).
5. **A filter with a person's name in it is never read again by itself** (`008bcy`, `wy6nt9`). A member can read it again at any time.
6. **A register behind an account or a fee** comes in from a document the member captured, signed in, or gave (`r449qm`; item 337). Such a file is held to the limits of any other, so a very large one can't come in this way.
7. **What was searched for is written nowhere** (`x2ecqv`), and register rows come into no other search (`s6ssw6`).
8. **A federal campaign finance row carries the law's words wherever it is shown** (`p454x5`).
9. **A row is joined to a person or organization by a number, never a name** (`3r1jr9`).
10. **Rows are the team's, whichever project brought them in;** the project and its filter are told only to those who see it (`2x4bv8`, `fycvfs`).
11. **Outside alerts need the team's own free key,** off until a member connects one (Bob, DEC-406; `7zxj55`). Nothing unattended uses a paid account.

**Decided by the session, with the tradeoff**
12. **Importing goes through a plan:** the member sees the figures before the act exists. Each says stated, counted or estimated. *Tradeoff:* one step more.
13. **An exact count reads the whole source and keeps nothing.** *Tradeoff:* a large register is read twice, so an estimate is offered first.
14. **Any contributing member may read ahead for the team,** once shown the size. K4405 (3) kept it to administrators, but `y830vm`, later, closes their list without it. *Tradeoff:* one member can fill much storage. There is no cap.
15. **A column nobody described is left out,** and one that reads as an address or a telephone number can't be kept by saying otherwise. *Tradeoff:* a useful column may be missing until someone describes it, and a wrong guess can't be overruled.
16. **Free text can still hold an address.** A memo column is kept as words. *Tradeoff:* against dropping what a filing says. What is published is checked at publication.
17. **Only rows new or changed are stored** at a later reading. *Tradeoff:* the last file kept isn't the whole register as it stood that day; the rows and their marks say that.
18. **A row gone from a register stays,** marked with since when.
19. **A document limited to named projects can't be a source,** since rows are the team's. *Tradeoff:* a register received in confidence is read as a document only.
20. **Once rows are held, a named register's file, key and kept columns can't be changed;** it is named again. *Tradeoff:* two entries in the list.
21. **Removing one row** (a court order, or a listed lawful demand) replaces the kept file with a copy in which that row is empty, and no later reading brings it back. *Tradeoff:* whatever cites another row of that file is flagged once.
22. **The full export leaves out the kept files of a register under such a limit,** and states the filter, source and fingerprints instead; cited rows travel with their citations. `p454x5` says "no donor list is exported" with no exception. *Tradeoff:* a team that moves reads that register again.
23. **Watched imports are read weekly.** *Tradeoff:* a daily register is up to a week behind; a member can read it now, or follow one number daily.
24. **An alert asks once a day.** CourtListener's free key allowed 125 requests a day when read on 21 October 2026, so that is the most; pushing alerts to the team was a paid feature. *Tradeoff:* up to a day's delay. An alert is the service's word and can't be cited; the docket's page can.
25. **A search says by which filters rows came in,** as far as the reader may see, so "not found" isn't taken for "not in the register". *Tradeoff:* rows a hidden project brought in are found with no filter told.
26. **Limits:** 200 entries of 200 characters in a filter, 500 columns, names of 200 characters; a plan is kept for a week.

**Truly Bob's:** none. Number 22 comes nearest: the canon's words settle it, but he may want a team that leaves to take those files.

## Choices, with tradeoffs

1. **An import and its interest are one record.** The filter is kept with the import and watching looks only for it, so there is nothing to keep apart. *Against:* an interest can't be stated without bringing the rows in.
2. **Watching one number stays following's.** `identifierSubject` only makes the address, so there is one way to watch and to stop. *Against:* the screen calls two packages.
3. **Following keeps the turns and tells; registers reads.** *Against:* two slots. *For:* one pause, one order of work and one kind of item.
4. **The source's file is not kept, only its fingerprint and what was wanted of it.** An FEC cycle is 1.5 to 5.5 GiB. *Against:* a stranger must fetch the file again to check past the extract, and a source may replace it.
5. **Kept files are at most a spreadsheet's limit,** so any reader opens them. *Against:* many documents for one large import.
6. **Rows are citable as `sheet-range` extents** of the kept file; no new kind of extent.
7. **Where rows live is not promised.** Intended: the cells in the kept files, and in the corpus' tables only what is searched by, with each row's place. *Against:* a page of results reads files. **To measure before the code:** a storage object holds 10 GB (`vyw0qw`), so a whole federal cycle may need tables in R2 (`16nq46`, `4fbenf`). That is work owed, no limit decided: Bob asked for whole registers (K4403).
8. **Alerts are here, not in following,** since the screen has them and following holds no key.

## What other packages must offer or change

**Must change first (blocks the code)**
- **`found/jurisdictions`**: a section of registers: key, kind, name, source, address, access, parts with their files, form, headings with roles and which are left out, the key columns, the limit on use with the law's words, the address for one number, a query the source filters by itself, and stated sizes; and the validator's faults. Facts measured in October 2026 are in the old `build/plan/measures-T52-DEC406.md`; each must be read again.
- **`intake/capture`**: a door by which a package gives the wanted part of a file as it arrives, with the source file's fingerprint, and capture keeps that part (`captureUnder` keeps what is served whole). Also the redacted copy of a kept file with one row emptied, and `slice/registers` among its forgetters.
- **`kernel/provenance`**: a directing act of the kind `import`; and a receipt that says a capture is part of a file, with that file's fingerprint and the headings dropped.
- **`found/formats`**: a delimited reader that takes a file in pieces and goes on from a stated place, with headings given apart. **`found/formats-container`**: one member of a ZIP64 read by ranges and gone on with in a later invocation. A SHA-256 that can be carried from one invocation to the next.
- **`slice/following`**: a slot for `InterestSource`, and the reader `InterestTurns`; `FOLLOW_CHANGED` for an interest, offering `readingRows`; its answer to fetch for one. This contract states both types until following declares them.
- **`intake/acquisition`**: a document `rowPlaces` holds isn't read into the record's text. **`slice/content`**: a slot for `RowPlaces`, asked in place of a reading.

**Blocks a part**
- **`slice/projects`** (not written): `ProjectFacts`. Until then a filter starts empty.
- **`slice/looks`**: an authority of the kind `import`.
- **`slice/content`** (`Carried`), **`slice/case-document`**, **`slice/publication`**, **`tool/case-checker`**: a row travels as `RowExtract`, never its file; the checker holds the cells to the quotation and says what it can't check; each name in `RowExtract.names` is weighed as any other person's.
- **`slice/export`**: asks `listExported` of every document.
- **`substrate/money`**: reads rows into money by `rowsNamed`, at a member's request.
- **The root**: joins `standingBehind`; gives the record the three bundle types and sealed secrets `ALERT_KEY`.
- **The grammar of ids** (`a7ncz0`): `NREG`, `RIMP`, `RALERT`, opaque.

**Where it stands:** level 6 of `SURVEY.md`, above following and content; reason 5, size, with following. **Beside it,** `slice/steps`, `contradiction`, `case-drafts` and `import` need nothing from here, and nothing here waits on them.

## What each consumer costs a team (`aqe6nw`)

- `register-imports`: what the plan said. Most sources can't be asked for part, so the whole file is read though few rows are kept.
- `register-rows`: no request. `register-alerts`: one request a day for each alert. `register-upkeep`: no request.
- No AI. A team that brought in nothing pays nothing.

## Technical questions

Each recommendation is followed meanwhile.
- **T1. `3gq50j`** doesn't say that a filter with a name isn't watched, nor what is dropped on arrival. *Recommend* two sentences: "A filter that asks by a name is read again only by a member's act. What is not wanted, and every street address and telephone number, is dropped as the file arrives; the file's fingerprint and the headings dropped are kept."
- **T2. Outside alerts stand only in the screen `6w0wxd`.** *Recommend* a rule in `3ra7ce`: "An outside alert service is asked only once the team has connected it with its own free key. What it says is its own word, and is not evidence." Sources: DEC-406, K1449.
- **T3. `2kmeh7` (provisional)** lets nothing captured be read before its verdict, and choosing rows reads a file as it arrives. *Recommend* a clause: choosing which part of a register's file to keep is part of capturing it, and gives out no content.
- **T4. `p454x5` and `razm7v`** also bind the export, content, the case document and the checker. *Recommend* linking them to those packages when they change.
- **T5. `s6ssw6` against `x48v7a`** (every document's text is read whole and searchable). *Recommend* that the narrower governs, said in `x48v7a`.
