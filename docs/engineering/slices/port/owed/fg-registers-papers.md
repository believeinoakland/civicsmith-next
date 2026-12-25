# `fg-registers-papers`: a register's files by period, date and standing, on paper, and the registers cut a second time

The papers: [`slice-register-list.ts`](../../../../../packages/slice/register-list/contract.ts) (new; its contract now), [`slice-registers.ts`](../../../../../packages/slice/registers/contract.ts), [`slice-register-imports.ts`](../../../../../packages/slice/register-imports/contract.ts). The cut: [`register-list.md`](../../splits/register-list.md), which Bob is to see before any code. Sizes, order and what each piece owes: [`w9-registers-contracts.md`](w9-registers-contracts.md), brought into step. No package has changed.

## Met

From [`rulings-figures.md`](rulings-figures.md), "the files of a register (713)", all on paper:

- `slice/registers`, `SourceFile` and `FileOrigin`: a file's period with who confirmed it (`FileCovers`, `SourceFile.confirmed`), its own date (`FileDate`), its standing in the source's words (`FileStanding`, with where its words stand, `FilePassage`); read by `fileSaid` from headings, name and address alone, said by a member with `settleFile`, who can take a date or a standing back. How a period stands to a part: `DataOf`.
- `slice/registers`, a row's versions: in the order of their files' own dates (`FileOrder`), what the source gives at a part's own address by when it gave it, and the same files in the same places whatever order they came in; by the tables at `RowStanding`: what each file does to a row by where it stands, and what a crossing, a count, a date stated later, a corrected period and a copy put back do. An earlier file, or one out of order, moves no standing, no line of `rowsMovedAfter`, no source status and no flag.
- `slice/registers`: `gone` is said only by a file of the same data, since a row is of one part and period (`RowId`). `PartHeld.servedAt` and `StretchCompared.older` are gone; an older file is placed.
- `slice/registers`: what a reading by a hidden project found as it was is told to nobody, and nothing goes by it, for the file (`FileOrder`) and row by row (`RowStanding`, "Which files speak of a row"). Whether an import was open is noted with the file, so a project hidden or opened later moves nothing.
- `slice/registers`: two states side by side, `rowsBetween`; their difference as evidence, `citeDifference`, where what both files say of the row is told to every member (`RowBetween.citable`), and as it travels, `RowExtract.says`.
- `slice/registers`: an original and its amendment in one file: the column's role `amendment`, and `RegisterRow.amendment`, with every row that amends one, and an entry amended that isn't held.
- `slice/register-imports`: `OlderFile` is gone, from the refusals, from `ReadingCut` and from the table; `ImportPlan.files` shows the period before rows come in, `importRegister` takes it confirmed (`PeriodUnconfirmed`), and a reading goes by what was confirmed (`ImportReading`, "What a file covers"). A reading a member asked for whose file, once opened, says another period ends before any row of it comes in (`period_unconfirmed` of `ReadingCut`); only one nobody started goes on, its file marked.
- `slice/register-imports` and `slice/registers`: a file of data of which a better one is held, later in order or more final by its source's words, asks for the reason of 715 (`PlanFile.better`, `importRegister`, `readImportAgain`), and never refuses for lacking one. The file says the reason, or that none was given (`SourceFile.why`), and `settleFile` takes one later.
- `edge/words`: `older_file` isn't added.

## Owed by others

- `found/civil-time`: `CivilPeriod` (`unit`, `start`, `end`) and `comparePeriods`, whose `same` says whether two periods are one. Written to claude/fg-civil-time at 38c02b20c (no change of the two at 11320f598), and type-checked with it.
- `found/calc`: `FigureStanding`, the five codes. No branch had it; it was declared in a scratch copy.
- `substrate/time`: `teamTime` as it is, for the day a document states it was published, which is noted as the file's date when it is first read. `statedOrder` isn't used: it answers by what the call may see and by today's dated facts, and by kinds of date that are no file's, while a file has one place for every member, by the date noted with it. `compare` of `found/civil-time` tells the later of two.
- `intake/gathering`, `admitRegisterPart`: *one item:* that it takes why a file comes in where a better one is held: the reason, that none was given yet, or that none is needed (`WhyLesser` here), and keeps it with the document, wherever that is decided to be. Nothing waits for it: until then `slice/registers` keeps it with the file. The question for a reason not given is the one that all such documents get.
- `found/calc`: nothing more. That `final` and `amended` are more final than `partial` and `preliminary` is said at `WhyLesser`; where `found/calc` comes to say it, that is asked.
- `found/register-files`, *not needed, and asked of nobody:* it gives no line above a file's headings and none at its foot, so a period or a date said there is stated by the member (`FileSaid`).
- `slice/case-facts`: `RegisterFile` lacks what the file covers, whether a member confirmed that, its own date with how it is known, and its standing; `RegisterExtract` lacks what the other files say of the row (`says`) and whether another row amends it, or it one, and whether that one is held. `FileTraveling` and `RowExtract` have them. It names no member, and doesn't give the reason a member dated a file by.
- `slice/case-document`: states them; a difference reads as one statement that names both files, by the two extracts or the one.
- `tool/case-checker`, `slice/case-judging`: hold a quoted difference to `says`, and say that both files are to be obtained from their source to go further.
- `slice/case-evidence`, `slice/case-checks` (papers): take `RowExtract` as it is now. What they judge by (`extractOf`, `rowsMovedAfter`) reads as before, but that `laterVersion` says whether the row reads otherwise in the last version than as cited, and that a line may be `period_corrected`, after which the row's id answers as before; no line comes for a file that isn't the last to speak of a row.
- `substrate/money`, `substrate/datasets`, when rows are read into facts: two rows joined by `RegisterRow.amendment` are two states of one figure, the file's standing goes with each, and its period is `RegisterRow.of`.
- `found/jurisdictions`: a register's columns in the profiles may say `amendment`. The names it gives parts are read for a period (`fileSaid`), so they are the source's own.
- `edge/words`, in the landing: `source_file_unknown`, `file_misstated`, `file_being_kept`, `not_same_data`, `no_difference`, `difference_untold`, `period_unconfirmed` (a refusal, and why a reading ended); the codes of `WhyLesser`, `not_held` of `RowAmendment`, and of `FilePassage.in`; the codes of `FileOrder`, of `FileDate.dated`, of `FileCovers`, of `RowBetween.did` and `RowExtract.says`; the role `amendment`; the facts `field` (of a file) and `part`. The standings and units are worded with `found/calc` and `found/civil-time`.
- `ui/find`, in the landing: before a register comes in, what each file covers, shown with the words it was read from, confirmed or corrected; its date, stated with a reason where none is known; the reason for a file less good than one held, asked again where the file says that none was given; and, where a reading ended since its file says another period, that period to confirm. The files of a register, by period and in order, with the mark that nobody confirmed one. A row's versions in the order of their files, those out of order apart, and what it amends. Two files side by side, and citing a row's difference. Where a difference can't be cited yet, that a reading for the team of that file makes it so.
- `app/plane`, in the landing: `startRegisterList`, first of the three (`w9-registers-contracts.md`).

## Owes

- The code of all three. What this unit decided that a builder must know stands at the items and in `w9-registers-contracts.md`, "Owes".
- Before the landing, `FigureStanding`, `CivilPeriod` and `comparePeriods` are looked up on `main` once more, and any other name or meaning is followed.

## For the scripts

What the prompt of each unit must now say otherwise. For all: read this page, `rulings-figures.md` (713) and `register-list.md`; nothing refuses or stops an older file; no code before Bob has seen the cut.

- `w9-registers-pieces`: three slices and not two: `slice/register-list` first (47 KB, one checker; some 60 KB of source), `slice/registers` (89 KB, 1,400 bytes under the line, so nothing is added to it without the next cut; two checkers, halves parting at "two files side by side"; written in two, tables with files and comparing first, then search, two files, evidence and removal). It waits for the landed types of `found/calc` and `found/civil-time`, for the canon's entry of `register-list`; the last is there (`nsp705`), and Bob has agreed to the cut (item 770 (d)).
- `w9-registers`: `slice/registers` takes `list` in its start, and `fetching` and `listed` no more; its tests' world starts `register-list`. Its first test walks both tables at `RowStanding`, and `FileOrder` with the same files brought in in another order. Notices closed by its code: as `w9-registers-contracts.md` has them, `new10q472` by placing an older file, and the canon's `ndxc5gnx7` and `nsf1swrdj` for its part.
- `w9-register-imports`: now 80 KB, so two checkers, halves parting at "the rows of a reading". It takes `list` in its start; `OlderFile` is no more; it asks for the period before rows come in, and gives `AskedOfFile`; it draws the id of `askForRegisters` first (`n4df3fj3s`). Notices: as before, with `ndxc5gnx7` and `nsf1swrdj`.
- `w9-registers-family`: six packages and not five: `register-list` too. The new words and screens are above; `older_file` gets no words. It waits for the same.

## For the canon

- Folded (`cyajs6vv8`, `fold-730-register-list.json`; item 770 (d)), with the key `nsp705`: a new entry for `slice/register-list`, and `12yhgm` and `s2v2jc` as `w9-registers-contracts.md` now words them, with the keys divided among the three.
- `0vxfpt` stays until the landing, and goes with it. Folded (item 730, `ctgsq7gcm`): one sentence of it was untrue: "No code brings rows in from a register yet." The code of `slice/registers` on `main` does, though the profiles list no register yet, so only one that a member names. In its place: "The code there is goes by the order in which files were read, and knows no period.".
- `nj9e72` stays: nothing of it is a register's but the standing of a file, which these papers add. `1a76ee` stays: that a reason is asked for a register's earlier file comes with the landing, and is a part of it alone.

## Asked of Bob

All answered "As recommended." (items 770 (d) and 771), so the papers stand and the code can be written: `qmtnbmfd3` (the cut), `qzqqgw81x` (a file read at a register's own address goes by when the source gave it), `qz8jy3nvf` (a difference is cited row by row) and `qteh1rkr2` (one that only a hidden project's reading shows is refused).

## Must act

- `slice/registers` * -> none: the contract on `main` is unchanged; the papers are documents.
- `slice/register-imports` * -> none: the same.

Nobody for `slice/register-list` either: it is a paper, and no such package exists yet.
