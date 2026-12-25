# `w9-registers-contracts`: the contracts of `found/register-files`, `slice/registers` and `slice/register-imports`, on paper

**Overruled in one point** (item [713](../../../../harvest/rulings/713.md), 25 December 2026): no older file is refused or stopped. The two papers of `slice/registers` and `slice/register-imports` are changed by [`rulings-figures.md`](rulings-figures.md) before any code.

The papers are `found-register-files.ts` (the contract of [`found/register-files`](../../../../../packages/found/register-files/contract.ts) now), [`slice-registers.ts`](../../splits/contracts/slice-registers.ts) and [`slice-register-imports.ts`](../../splits/contracts/slice-register-imports.ts), made by script from the contract of `slice/registers` as `main` had it at `e0ffd3c28`. No package has changed. Sizes in bytes, formatted, and as a contract bound to its code:

| Paper | Formatted | Bound | Checkers |
|---|---|---|---|
| `found-register-files.ts` | 20,732 | 21,655 | one |
| `slice-registers.ts` | 87,244 | 89,605 | two |
| `slice-register-imports.ts` | 72,127 | 75,009 | one |

**`slice/registers` stands some 400 bytes under the line where it would be cut again,** where the drawing guessed 74,000. What it offers to `slice/register-imports` takes 26,000 where 10,000 were guessed; that is the guess the drawing called its largest. Written whole it came to 95,092 bound; what was said twice took out some, and no promise went. A first reading by somebody else asked for some 3,500 bytes more, and what is pure (what a cell can read as, and how much is taken) went to `found/register-files` for them. Its checkers' halves part at the section "rows". **Nothing goes into it without a cut.** The cut to make then: the registers there are and those a member names (sections 2 to 4 and `ListedRegister`, some 27,000 bytes) as a package beneath, passed on by `slice/registers`, so that no user moves. It isn't made now because it isn't clean: three facts would cross it by a new slot (what is held of a register and when it was read; whether it is in use, asked in a correction's commit; the feed's lines that a register or its limit changed), at some 4,000 bytes, a package and a job. Cutting along the reading (comparing and keeping apart from search and evidence) goes through F3 to F7.

`main` has the drawing's 184 items, none more and none fewer. `rowsTakenFrom` is gone (B5). `RegistrationRefused` stands twice, since each start has it. Eleven are declared in `found/register-files` and passed on by `slice/registers`, where they were drawn, so no user moves: `RegisterForm`, `PHONE_LEFT_OUT`, `ADDRESS_LEFT_OUT`, `AddressKept`, `NamePart`, `DayOrder`, `ColumnLeftOut`, `CellRead`, `REGISTER_LIMITS`, `KEPT_FILE_MAX`, `FILTER_LIMITS`. With them goes `RowNotTaken`, which is new. Every other item stands where it was drawn. 106 read as they did but for the handle and line breaks; 75 differ, for a reason under "Met", or because an item they name is another package's now. 75 are new. The papers were type-checked together with those of waves 4 to 8. What stands under "Met" holds on `main` once the piece's code has landed.

## Met

On paper, for the units that write the code to make true. A notice is closed by the pull request that brings the code.

- **The promises of comparing and filing,** in `slice/registers`: `partStands`, `rowsMeeting`, `setAgainstHeld`, `markRows`, `keepRows`, with `registerRead`, `filterFor` (the drawing's `filterFault`, which also gives a filter its one form), `openRegisterFile`, `arrivingRow`, `keptOf`, `rowsOfReading`, `noteRead`, `sourceFileOf`, `forgetNamedWords`. A plan's count and its sample use `setAgainstHeld` itself (F3). `markRows` alone joins the caller's transaction; `keepRows` opens its own and calls the caller back in the one in which the rows are held.
- `slice/registers`, `n5xgxk5p4` (rows 7 and 15 of `faults-now.md`), closed by `slice/register-imports`: `expungeRegisterWords` says what stays, the address in the log of looks among it, so that its promise is true; and `registerWordsExpungedUnderHold` tells of one made under a hold, with `over`. **Its rule for a hold isn't pull request 403's,** which has a register's words covered by a hold on the register's own entry, and any import's by any hold in the team. `5qbxm3` counts what belongs to no document, project, action or case as covered while any hold stands, so that is said here of a register's words and of an import for the team; an import for a project belongs to that project, and a hold on the import or its project covers it. The plans that go with an import are its own maker's counts for the same thing, and are judged with it. The first half changes if Bob answers `qm0f8pp6d` otherwise (it took the place of `qdh5wvf52`, and until he answers the address stays): then `slice/register-imports` calls `forgetLookWords` in that transaction, for the import and for the plans it was begun by.
- `neef2n7at`, by `slice/register-imports`: every file asked of a source is a look, a count's and a stopped reading's too (`ImportReading`, `planImport`). What `measureRegister`, `lookAtRegister` and an estimate ask is none (`x2ecqv`).
- `new10q472`: the line with a comma too many by `found/register-files` (`FileTold.closed`), an older file by `slice/register-imports` (`OlderFile`; `ReadingCut` for readings that cross), which asks `PartHeld.servedAt`. Refusing is what `q85w3kpdt` recommends; Bob's answer governs. An older file is judged by what every member may know and by the caller's own imports: a hidden project's reading that found nothing new moves it for nobody. Such a reading still turns nothing back: `slice/registers` keeps, told to nobody, the instant of the latest file a part was compared with, and `StretchCompared.older` says where an older one would move something. Read at its source, that file is then asked anew; read from a document, it is cut only where a row held would change or be marked.
- `nrn5g6s3d` (A5), by `slice/registers`: `Searched.unsearched`. `n2363re3q` (A6), by `slice/registers`, with `CellCut.stated` of `found/register-files`: `setAgainstHeld`, `Cell`; `readingRows` says it. A town or a postal code that both views tell is compared all the same, and what a later view tells has its own instant (`CellRead`, `since`), so nothing is said of a time before it. What can't be told is a street changed for another where the town and postal code kept are the same: no street is kept to compare (`vkn739`). The contract says so. `n1h7danhm` (A7), `nz270fskv` (A8: `FileOrigin.address` may be `null`, and is asked of capture at each telling, `sourceFileOf`), by `slice/registers`. `nxtynbw0y` (A9), by both: `SourceFile`, `ImportReading`.
- A4 was no flaw of the code there was; the contract now says it (`removeRow`).
- `ndq3mkvfv`: eight of the nine by `slice/registers`, `Unwatchable` by `slice/register-imports`. Each names its fact. New names: `column`, `reads`, `part`, `register`, `name`, `ground`, `at`; and `served` and `held` of `OlderFile`.
- `nnzb0y2g2` (`vkn739`): holds as it is. The two places it now excepts are no register's; rows keep of an address the town, the postal code and the neighborhood, and the council district, which `3gq50j` allows.
- `nwjcac1yq` (`j69h1r`), `nbaka9n47` (`v0y95w`): each package says which tables travel; none is a source's and none is in the class of a complete copy alone. What a copy put back knows is said at the two rebuilds. `ne3tezdp4` (`12yhgm`): below, "For the canon".
- B1 to B9, each at the item it names. B10: "For the canon".
- **The tables,** each where the fact is held: T1 and the counts at `ImportReading`, T2 at `KeptState`, T3 at `RowStanding`, T4 at `removeRow`, T5 at `RegisterImport`, T6 at `Alert`, T7 at `AlertService`. Of T2, two states more: `meant`, before capture is asked, and `barring`. T4 is told in words, as it has one way through.
- **One spelling:** `RowFilter` with `filterFor`; `RegisterListed` (addresses); `UseLimit` (hosts, headings); `FileTold` (headings). **Where two acts meet:** `keepRows`, `RegisterInUse`, `RowBeingKept`, `ImportReading`, `importRegister`, `interestSource`, `takeOverStanding`.
- `slice/registers`, "What was said of how a register a member named is read, whole": `Register.stated`.
- `slice/registers`, "Fill in the neighborhood and council district of rows held": `Cell`, `setAgainstHeld`. The other half of that row is `new10q472`.
- `slice/registers`, F6, with `w6-acquisition-contracts` and `w7-content-contracts`: `keptFileOf` is the one answer, from capture's commit.
- `slice/registers`, "The assisted part": stays refused on purpose.
- `slice/case-preparation`, `slice/publication`, registers-build.md, end of part 5: these contracts have nobody to tell. The document a kept file's rows came from is `Arrived.from` of `intake/capture`, by which `slice/case-preparation` asks `orderOver`; `rowsNamed` gives it too (`SourceFile.document`), and `extractOf` leaves it out, since it doesn't travel.
- Every expunging here is `terminal` and asks for the password (`21ce86`).

What no design named, and the papers now say:

- A row that is wanted, and another of the same key that isn't: what the filter doesn't want and nobody holds is never kept, but its digest is set aside until the file is compared (`RowsAgainst.dropped`), so that a key standing on two lines is never taken for one row's change (`setAgainstHeld`, 2).
- Which rows held a file speaks for is listed before it arrives (`rowsMeeting`). What another import brings in meanwhile is not judged by it; and the source is let say "unchanged" only where nothing of the part moved since.
- When a register was last read may be `null`, while its first file is still being kept (`RegisterHeld`).
- A file being kept rests on the document its rows come from, from the first commit of `keepRows`, so that document can't be limited to projects meanwhile (`registersResting`).
- The kept files of a register a member named bear its id, not its name, since that name may be expunged and a document's name stays. The cost: a list of documents shows a code there until a screen puts the name beside it (`keptFileOf`).
- While a file is being kept, a row of it can't be removed (`RowBeingKept`) and the register counts as held, for everybody (`RegisterHeld`). So a refusal tells no more than the list of registers does.
- Words expunged from what was said of a register go from its rows' versions too (`forgetNamedWords`).
- An expunged import takes the plans it was begun by, and no other member's: one that vanished would tell its maker of the import.
- A row removed goes from what a reading set aside in the same commit, since `slice/register-imports` is a forgetter of withholding's as well.

## Owed by others

- `found/row-changes`: where a record and a field of a text end is one fact, and `partText` of `found/register-files` holds it. Once that has landed, `openRows` asks it, for delimited text and for JSON, having told the form itself. **With the first pull request below,** and until then there are two; no user of `partText` exists before it. Both take a record of at most 8,000,000 characters (`RECORD_CHARS_MAX`, `ROW_CHARS_MAX`). Its contract doesn't change. The other way round would have asked an item more of a contract that is being built.
- `slice/looks`, as 403 brings it: the comment of `forgetLookWords` says that `slice/registers` calls it as an import is expunged, with each plan. By item 624 nobody does. It should name the forgetting of documents alone.
- `slice/projects`, a contract alone: the comment on `factsReader` names `slice/register-imports`' `registerProjectFacts`. Its import is right already.
- `slice/action`, then `slice/litigation-holds`: `rowsRemovedUnderHold` gives a line for each kept file, with `over`; and there is one feed more, `registerWordsExpungedUnderHold`, whose `over` is `null` where any hold in the team covers it.
- `slice/case-preparation`, a contract alone: nothing. It keeps `registers: Registers`. That it states an address no longer told as `null` can now be done.
- `app/plane`, **in the landing:** `startRegisters` without what it takes no longer; then `startRegisterImports` with `registers`, `acts` and its own holds: `REGISTER_IMPORTS_BUNDLES`, `REGISTER_WORK`, `REGISTERS_ITEMS`, `ALERT_KEY`, its own derived files. `interestSource`, `registerInterestTurns` and `standingBehind` take its handle. `REGISTER_IMPORTS_PACKAGE` joins the packages, the forgetters (before `REGISTERS_PACKAGE`) and `RESTING`, with `registerImportsResting`; its readings and, after `registersRebuild`, its rebuild join their lists.
- `edge/words`, **in the landing:** `codes/slice-registers.ts` is parted in two, each code under its package; `RegisterForm` and what was left out stay under `slice/registers`, which passes them on. New: `older_file` (a refusal, and a reading cut), `row_being_kept`, `unsearched`, the codes of `FileUnread`, an address no longer told, and the facts above.
- `ui/find`, **in the landing:** `lastRead` may be `null` (`src/registers-rows.ts`, `src/registers-import.ts`); what is kept of an address may have a later instant of its own (`since`); a kept file of a register a member named is shown with that register's name. `src/registers-watch.ts` asks the words of an alert's reasons under `slice/register-imports` (two places); `src/registers-rows.ts` shows a file's address that is `null` as no longer told; a search says where rows weren't searched (`unsearched`). At its next change: correcting a register starts from `Register.stated`.
- `ui/subjects`: nothing.
- **The plan of the splits, for the coordinator:**
  - `splits/ORDER.md`, wave 9: `found/register-files` lands first, with `found/row-changes`; then `registers` and `register-imports` together. No job for the users. In "The likeliest to be compacted", `registers` has 90 of contract, two checkers, and "where it is cut next" as above; its writing parts in two (below, "Owes").
  - `splits/README.md`, the row of registers: `registers` 87 (90 bound), `register-imports` 72 (75 bound), `found/register-files` 21 (22 bound), measured on the contracts; and `registers` among those that nothing is added to without a cut.
  - `splits/registers.md`, at its head: "The contracts are in `contracts/`. `registers` came to 90 KB: see [`w9-registers-contracts.md`](../port/owed/w9-registers-contracts.md) for where it would be cut next. `filterFault` is `filterFor`; the files' forms and what is left out of a cell stand in `found/register-files`."

## Owes

For whoever writes the code, by piece. All are written from the papers alone.

- `found/register-files` rests on `found/formats` (a sheet's cells), `found/formats-container` (archives) and `found/jurisdictions` (`contactFinder`, `localityReader`). It takes nothing of `found/readers-civic`, whose rows are records of a legislative system, and nothing of `found/row-changes`, which asks it.
- `found/register-files`: a place to read on from is taken where a record begins, so an unfinished record is read again and never carried; what is carried of an archive is its window. The fingerprint's state is in it too.
- `slice/registers`: one function moves a row (T3) and one a kept file (T2), each from a table in code, which one test walks. The feed, the mark and the source status are written by the first alone.
- `slice/registers`: one mark for each part, moved by every write of its rows, files, bars and description, is what `markRows` asks again. `StretchCompared` carries in memory which mark it was made at and how each row is to be marked, by the very object, as its contract says.
- `slice/registers`, `keepRows`: what is put by at the first commit is the whole file, in this package's own derived files, so that `register-rows` can end it without its caller. **Try first:** filing it, being stopped before the last commit, and finding it again by asking capture once more with the same bytes.
- `slice/registers`: digests of rows are listed as their file is kept; the index for searches waits for the verdict. A copy put back lists them again from the files released.
- `slice/registers`: a member's own redacted copy of a kept file is found by `madeFrom` of `intake/capture`; the rows wait until it is in use, and only those whose cells it lacks get their mark.
- `slice/registers`: `addressSaid` reads back names and codes; the maps and bases that go with them are kept once for each view.
- `slice/registers`, its writing in two, for its source (some 230 KB): first the tables, T2 and T3, the index and the four sections for `slice/register-imports`; then what registers there are, those a member names, search, evidence and removal, which use the first.
- `slice/register-imports`: T1 is one table for readings and counts. `sees(ctx, id)` and `mayAct(ctx, thing)` stand once each (F1), and `running(thing)` once (F12). Whose act a plan was is kept with its id alone once the plan is forgotten, for the log of looks.
- `slice/register-imports`: asks `registerRead` at every step; which rows a file speaks for (F4) is decided there and told by `covered` and `speaks`.
- `slice/register-imports`: an alert's first answer after two weeks unread tells nothing. The figure is this unit's.
- *Tests' worlds:* `slice/registers`' needs no following, standing acts, work or items any more. `slice/register-imports` starts `slice/registers` by hand, with `tools/world-following`. **No starter is worth it:** no third package starts either.

**In what order, and in how many pull requests:** two, `main` whole after each, and no job for the users. They come after waves 4 to 8, whose promises they rest on (`admitRegisterPart`, `madeFrom`, `StandingActs`, `registerInterestSource`), and after 403.

1. *`found/register-files`,* with `found/row-changes`, which asks it from then on. Two packages.
2. *The landing:* `slice/registers`, `slice/register-imports`, `app/plane`, `edge/words`, `ui/find`. Five. The old package goes whole, so neither slice can land alone: what goes up to `slice/register-imports` can't be passed on by `slice/registers`. It closes the nine notices of `slice/registers` that "Met" names as flaws, and takes the four of the canon.

**Checking with CourtListener's real answers,** and a register of millions of rows on Cloudflare, stay owed as `OWED.md` has them.

- **Asked of Bob already,** and followed as recommended meanwhile: `q85w3kpdt` (an older file), `qm0f8pp6d` (the address in the log). Raised with this unit, and followed the same way: `q7gmvh76n` on `s2v2jc`, a document cut as older because a reading its bringer can't see found the register as held (`OlderFile`, `ReadingCut`).

## For the canon

By the architecture role, once this has merged and before a piece lands.

- A new entry for a package of `found/`, beside that of `found/row-changes`, tier foundations. Title: "`found/register-files`: a public register's file, read". Body: "Opens a register's file, unpacks and decodes it, parts it into rows from any place in it, and takes street addresses and telephone numbers out of them, keeping where an address is. It alone says where a record of a text ends. It keeps nothing, and knows no register a team holds." Why: "Together with `slice/registers` it passes what one builder can hold."
- `12yhgm`, title: "`slice/registers`: the public registers, and the rows held of them". Body: "The public registers the team knows of, and those a member names: what each is, where it comes from, how big it is and how its files are read; and the rows held of them: which row is which, how each stands in its register, and what may not come in again. Rows are searched, cited as evidence and removed here. Bringing them in, and what a project has said it is interested in, is `slice/register-imports`'."
- `s2v2jc`, body: "Bringing rows in from a public register: the plan of an import and its counts, the imports with their filters and readings, watching what a project brought in, and asking the services that send alerts. What registers there are, and the rows held of them, are `slice/registers`'." Its last sentence goes.
- The keys that the two implement alike today, divided by which paper cites an entry under each:
  - `found/register-files`: its own, and `vkn739`, `2nan1z`.
  - `slice/registers`: `12yhgm`, `s6ssw6`, `razm7v`, `p454x5`, `6w0wxd`, `3gq50j`, `5mwm51`; and `aqe6nw` of `d9hd76`.
  - `slice/register-imports`: `s2v2jc`, `d9hd76`, `7m4571`, `6w0wxd`, `3gq50j`, `5mwm51`; and `s6ssw6`, for what a reading keeps.
- `7senfn` lacks a reason that looks are made for, which the log has (B10). Its list ends: "a watched address, something followed, the bringing in of a public register, or a step of an inquiry."

## Must act

- `slice/registers` * -> none: no contract on `main` changes; the papers are documents.
- `slice/register-imports` * -> none: the same.
