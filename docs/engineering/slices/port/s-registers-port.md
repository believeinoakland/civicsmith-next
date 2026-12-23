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

**75 here:** 57 cases in workerd over the real packages, 17 in plain Node (4 on what is declared, 6 on the index and the matching, 7 on reading files), 1 on the shapes a model is told. Every refusal code is met but two that the layers below give first: `not_a_session` (the door says `session_required`) and `address_not_https` (`intake/fetch`'s, passed on). Added below: 3 cases in `intake/capture`, 1 in `intake/acquisition`. All pass, with the whole tests of the five other packages changed (686) and of `edge/words` (39); `biome check` is clean, no citation is stale, and every package over a changed contract type-checks.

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
