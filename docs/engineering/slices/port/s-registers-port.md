# `slice/registers`: report on the code

23 December 2026, branch `claude/s-registers`. Written to the merged contract, over the real packages below it. How it is built is in the package's `CLAUDE.md`; the choices of the contract are in `../contracts/registers.md`.

**Done.** Every item of the contract is bound. The assisted part is built and refused to everyone in one place (`REGISTERS_WAIT.assisted`), and company officers' registers wait likewise. `found/jurisdictions` lists no register yet, so until it does only one a member names can be brought in.

## How large a register can be

**A whole federal cycle does not fit the store.** Measured with 3 million made-up rows in the FEC's form, not real ones: 199 bytes a row (82 zipped), so near 72 million rows in the largest cycle (a zip of 5.87 GB). Found by name, day, amount and place in SQLite, a row takes 150 to 160 bytes: some 11 GB, where one team's whole store holds 10.

So the tables hold a file's directory, and of a row only its later versions, marks and removals. The cells are in the kept files (at most 50 MB and 100,000 rows each), and beside each is an index of 212 bytes a row in the package's own space of derived files. That cycle would be some 720 kept files, 14 GB of rows and 15 GB of indexes in R2. No size is refused.

*Time, on this machine:* about 0.1 ms of processor a row to read, clean, set aside and index: 2 to 3 hours for that cycle, in runs of 15 seconds. *Run through whole:* 100,040 rows, brought in, searched and compared with a changed file in 18 seconds. **Tens of millions of rows are reckoned from these figures and never run,** nor was any of it measured on Cloudflare.

## What others can rely on

- **`slice/projects`:** `registerProjectFacts`, so that a filter begins with what a project is about; `imports` for a project's own list; and a hidden project's import told to nobody else, though its rows are the team's.
- **`slice/case-preparation`:** `citeRow` for an address in a kept file; `extractOf` for the row as a labeled extract, with the source file's digest and date, the limit on use, what was left out, each name to weigh, and whether a later version is held; `rowsMovedAfter`, which tells of every row changed, gone, back or removed; `rowsNamed`. A row's id and its place never change, also when a row beside it is removed.

## Contract changes

Only the composition root and `slice/content`'s slot use what changed in registers.

| Item | Change | Why |
|---|---|---|
| `UseLimit`, `RowPlaces`; `InterestSource` and its kin | taken from `slice/content` and `slice/following` | they own them |
| `RegistersStart` | `derived`, `operating`, `listed`, `zone`, `joined`, `activeProject`, `demandKnown` new | the indexes; the pause; the profiles' registers; what other packages are given |
| `ListedRegister`, `ListedLimit`, `ListedReader` | new | the form the profiles' section is asked for in |
| `REGISTERS_READINGS`, `registersRebuild`, `registersResting`, `expungeRegisterWords` | new | export, a copy put back, limiting a document, expunging members' words |
| `removeRow` | `demand_kind_unlisted` | as every other package |
| `kernel/provenance` | the route `register_part`; an act of the kind `register` | a receipt that says the file was cut down, and what the whole one was |
| `intake/capture` | `admitRegisterPart`, `giveWayToCopy`; `register_part` in `GradeBasis` and `Arrived` | filing a part, and removing a row in one commit |
| `intake/acquisition`, `slice/find` | `registerRegisterFiles`; the state `register_rows` | a register is not text of the record |
| `slice/looks` | `ActAuthorityKind` gains `register` | the log says what directed a look |

`edge/words` landed meanwhile and asks for the words with the code, so every act, refusal, item and code of registers has its words there, with those the changed packages gained. They are a first draft nobody has reviewed.

## Tests

*As first written; after the fixes there are 101 (Fixes, below).* **75 here:** 57 cases in workerd over the real packages, 17 in plain Node (4 on what is declared, 6 on the index and the matching, 7 on reading files), 1 on the shapes a model is told. Every refusal code is met but two that the layers below give first: `not_a_session` (the door says `session_required`) and `address_not_https` (`intake/fetch`'s, passed on). Added below: 3 cases in `intake/capture`, 1 in `intake/acquisition`. All pass, with the whole tests of the five other packages changed (686) and of `edge/words` (39); `biome check` is clean, no citation is stale, and every package over a changed contract type-checks.

*Old tests:* none; the old T52 was never built. *Not tested:* a real register's file; a register of millions of rows; CourtListener itself; a real copy put back (its tables are emptied by hand).

## Notices taken

Read, none asking a change here: registers `nfjjr90c6`, `nkpzj3hgb`, `nr78gqtyj`, `nct7empr5`, and `nmgfqetvs` (`vkn739`, whose new title is now cited: rows leave house numbers, streets and phones out as before). The notices open on `intake/capture` (7), `intake/acquisition` (8), `slice/looks` (`nsmhdx6zt`) and `slice/find` (`nbvm7ta1s`) stood before this work; I compared the texts of the first two packages' and looks', which ask nothing of what changed here, and left all of them open for whoever has those packages.

## Decided here, each with its tradeoff

1. **Rows in files, indexes in R2.** *Against:* a search reads files, some 720 of them for a cycle; it works 10 seconds, then gives a short page that goes on.
2. **A file cut midway brings in nothing of itself.** Files finished before it stay, and the reading says it was cut. *Against:* a source that keeps failing gives nothing.
3. **One reading at a time for each part of a register.** Two at once would each keep a row the other did. *Against:* the second waits, also for file safety to clear the first's file.
4. **A source served only whole, or a spreadsheet or JSON, is read up to 50 MB** (`source_whole`). A text file in stretches has no bound.
5. **A sample says how many rows are held or changed only where at most 8 files are kept;** past that it says that nobody asked, and a count tells.
6. **Removing a row files each kept file again without its cells.** The copy waits for its verdict, and its rows with it.
7. **Another key for a register** keeps its rows' ids where their cells tell the new key; the others are looked for no longer, and what comes is held beside them, so such a row can stand twice.
8. **A filter that names an organization the registry does not know is read again only by a member** (`asks_by_name`), since it may be a person's name.
9. **A row held that an expunged file also kept takes no later version,** as the contract says: it reads `not_read`.

## Questions

None new for Bob.

## Left for others, in `OWED.md`

The profiles' section of registers and Oakland's neighborhoods; the root's wiring; projects' and case-preparation's part; money's reading of rows; the screens. The service's ways of asking (`docket-entries` by docket, newest first) are from research of October 2026: check them with a real key before alerts are offered. PR 305 (`AreaRead.map`, Oakland's neighborhoods) had not merged, so this is built on `main`'s form: an address whose neighborhood no profile tells says so, and none is guessed.

## Fixes

23 December 2026, for the 26 findings in `s-registers-verify.md`. Each was checked against the code and the contract. **26 fixed, none rejected.** V7 and V8 are narrower than one might wish, as said there. No assertion was weakened; the case that a file expunged takes its rows with it asserts more than it did.

| Id | | What was done |
|---|---|---|
| V1 | fixed | The record holds the same bytes as one document, so a kept file that may equal another ends in blank lines, which hold no row, and is a document of its own. A file held from use whose rows come again is still one file. |
| V2 | fixed | The copy left by a removal is told apart in the same way. |
| V3 | fixed | Each answer is read by the filter for its own number (`FILE.asks`). |
| V4 | fixed | `""` alone on a line is a record; only a line with nothing on it is blank. |
| V5 | fixed | Only a byte that is no part of a UTF-8 character is read as Windows-1252, wherever stretches end. |
| V6 | fixed | A postal code column is looked through for contacts too. A nine-digit code is cut to five there and, in other words, after a state's two letters or "ZIP". A bare `12345-6789` in a column of words stays, since it may be a case number. |
| V7 | fixed | A row's digests leave out the neighborhood and the district. The town and the postal code stay in them, so a profile that reads either otherwise would still show as a change. |
| V8 | fixed | With any line of the file unread, a missing row is `not_found`. *Against:* a source that always has a bad line never gives `gone`. |
| V9 | fixed | Rows held under one key are told by their cells; removing one of them bars no other. |
| V10 | fixed | A row is set against what is held by its cells before it is taken for a change of its key's row. |
| V11 | fixed | A plan's sample sets all its rows, to about 100,000, against those held. What rests on part of them, or on a filter where rows are held, says `estimated`. |
| V12 | fixed | A plan uses the import's own matching, removed rows included. |
| V13 | fixed | Sizes are noted only by a reading that changed what is held; the pace of a plan comes from readings the member may see. |
| V14 | fixed | A search lists an import once a reading of it has come to its end. |
| V15 | fixed | Counts have tables of their own, never exported. Expunging an import removes the count, and the address and file that held its number. |
| V16 | fixed | Every step asks, in the commit that writes, whether its reading is still under way. A file filed as it was stopped is told of. |
| V17 | fixed | A correction is asked about at every step. One made in the instant a file is being filed cuts the reading, and that one file's rows stay, as when a profile changes. |
| V18 | fixed | `unknown` is written where the hold could not be asked. |
| V19 | fixed | The row's postal code and state are taken, unless its town is another than the address names. |
| V20 | fixed | What arrived is counted for each file, and a file begun anew is counted anew. |
| V21 | fixed | A number of no space is asked at the address of each space; where one has none, the whole file is read. |
| V22 | fixed | Such a register is refused (`columns_unsaid`), and a watched import of it is cut (`register_changed`). |
| V23 | fixed | A limit on any register whose rows came from the document is answered. |
| V24 | fixed | The answer names whom the filter does not ask for (`without`). |
| V25 | fixed | Numbers within a list or an object stay as written. A row's size is that of its kept cells in bytes; a source record of over 8,388,608 characters is still not taken. |
| V26 | fixed | Every use of the bucket is tried, tags are counted, the missing cases are written, and `paused_ms` and `off` are gone. |

**Found by the new cases:** `takeOverStanding` never worked where the member's browser was never read, since following's turns can't say so. The reading now keeps why it waits (`held_by`), and taking over works. What following owes is in `OWED.md`.

**Contract changes,** seen by no other package's contract (none uses the changed items; `slice/projects`, `slice/case-preparation` and `edge/words` type-check): `prefillFilter` answers `without`, for V24; and two comments, `ColumnsUnsaid` (V22) and `REGISTER_LIMITS` (V25).

**Tests:** 101, all passing: 76 cases in workerd and 25 in plain Node. Two case files are new, `apart` and `stopped`. `biome check` is clean, and no citation is stale.

**Seen and left:**

- A line with one comma too many whose last cell is blank passes for a line that ends in a comma, so its cells are read one column off.
- The log of looks keeps the address asked, with a number in it, after the import is expunged; that log is `slice/looks`'.

**The possible question, settled on landing:** rows held from before the profiles list a town's neighborhoods stay without one, since their street was not kept. Not raised for Bob: `3gq50j` already says "undetermined" where the profile can't tell, so what is left is technical. See below.

## On landing

23 December 2026. `main` was merged in, with `slice/import` and `slice/docket`. The one conflict was in `OWED.md`. The whole tree type-checks. The tests run were those of `edge/words`, which both sides changed, and of `slice/following` and this package, changed below; `ci` runs the rest.

**Done here.**

- *A watched import whose reading waits for a member's browser now says so* (`mz962p`). `InterestNotRead` in `slice/following` gains `browser_unread`. Following can't know it, so `slice/registers` adds it to the turn from its own reading.
- *`import_unknown` has words of its own for registers,* since `slice/import` means an imported case by the same code.

- *Registers is started by the composition root,* which landed meanwhile (`app/plane`): its start, readings, rebuild, forgetter and resting reader; its rows given to `slice/content` and `intake/acquisition`; its interests to `slice/following` and the turns back; and its pauses joined with the others. `listed` answers no register there until a profile lists one. `registerProjectFacts` waits for `slice/projects`. The tests of `app/plane` pass.

- *A case of `slice/import` that failed by chance in `ci` is mended.* Its test world drew the gap between requests at random, and a short one spent the host's allowance: with the draw held low two cases of `checking.cases.ts` fail each time, and with it held high none. It is now held as in the other test worlds; no assertion changed.

- *So is one of `tool/browser-capture`.* A page has loaded before its lazy pictures come, and the case on which pictures are asked for copied the page without waiting. Served late, the picture is missing each time; the case now serves it late and waits for it.

**Decided on landing.** *Rows held without a neighborhood are filled in when their import is read again, as no change of the register's.* Not built, and in `OWED.md`: until then they say `undetermined`. *Against:* a member who filters by neighborhood misses them meanwhile. It does not arise for Oakland if its data merges before any register is brought in (pull request 305).

**Notices.** The five on this package (`nfjjr90c6`, `nkpzj3hgb`, `nr78gqtyj`, `nct7empr5`, `nmgfqetvs`) were read again and are met: they close with this pull request. Of `nct7empr5`, following now reads more kinds of text as a dataset, which this package does not use; of `nmgfqetvs`, the exception is for a document in a published case, and a register's rows still leave streets and phones out.

**What others can now rely on** is as listed above, under "What others can rely on", and is built. In short, for `slice/projects`: `registerProjectFacts` and `imports`. For `slice/case-preparation`: `citeRow`, `extractOf`, `rowsMovedAfter` and `rowsNamed`, with ids and places that never change.

**How large a register can be:** no size is refused. 100,040 rows were run through whole, on this machine; a full federal cycle, near 72 million rows, is reckoned at 2 to 3 hours and 29 GB of files, and was never run.

**Questions for Bob:** none.

## Text for harvest map §6

> **Public registers, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../../engineering/slices/port/s-registers-port.md`, which holds every other point with its tradeoff). (a) *A register's rows stay in files, with an index beside each; the team's store holds only a directory,* since a whole federal cycle's index alone, near 11 GB, outgrows the 10 GB a store holds. *Tradeoff:* a search reads files, so it may give a short page and go on. (b) *No size is refused.* Run whole: 100,040 rows; tens of millions are reckoned, never run. (c) *A file cut midway brings in nothing of itself;* files finished before it stay. *Tradeoff:* a source that keeps failing gives nothing. (d) *With any line of a file unread, a missing row is "not found", never "gone"*. *Tradeoff:* a source with a lasting bad line never tells of a removal. (e) *Removing a row files its kept file again without it.* (f) *A filter that names an organization the registry doesn't know is read again only by a member,* since it may be a person's name (`3gq50j`). (g) *Read by the session, of `3gq50j`:* rows held before a town's neighborhoods are known say "undetermined", and are to be filled in when read again, as no change of the register's; not built yet. (h) The assisted part and company officers' registers are refused to everyone for now, as `3gq50j` has them come later.
