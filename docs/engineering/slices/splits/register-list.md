# How `slice/registers` is cut a second time

*Paper only, 25 December 2026, under rulings 528 and 529, with what Bob ruled on the files of a register ([713](../../../harvest/rulings/713.md)) in it. The first cut is [`registers.md`](registers.md). Both papers are written whole, in [`contracts/`](contracts/), type-checked with every other, and measured, so the sizes are counted and not guessed; the sources are. A second reader has read the papers, and what they found is mended in them; none has read this drawing. Nothing is built from it until Bob has answered: `qmtnbmfd3` in the canon viewer.*

**In short**
- **Two packages of one:** `slice/register-list` **47 KB** (which public registers there are, and what a file says of itself) and, above it, `slice/registers` **89 KB** (the files read and the rows held). Undivided it would be about 122.
- **What makes it necessary:** the paper stood at 89.6 KB, 400 bytes under the line. The ruling adds some 30: a file has a period, a date and a standing; rows stand in the order of their files' dates; two files are set side by side, and the difference is cited.
- **Who changes:** nobody by name. Every item that moves down is passed on by `slice/registers`. `app/plane` starts one package more, and `slice/register-imports` takes one handle more.
- **Worst cost:** one slot upward with three answers, 5.5 KB of new promises and bindings, and a third package in a landing that was two.

## The pieces

| Piece | What it holds | Items | Contract, KB | **Bound** | Source, est. |
|---|---|---|---|---|---|
| `slice/register-list` | The registers the profiles list and those a member names; their sizes, columns and limits on use; measuring one, looking at a file, describing and correcting; a register as a reading goes by it, and its file opened; what a file says of its period, its date and its standing, and the form in which a member says it | 48 moved, 21 new | 46.0 | **47** | 60 KB |
| `slice/registers` | The files read, side by side and in order; the rows, which is which, their versions and how each stands; search; two files side by side; a row and a difference as evidence; removal; comparing, marking and keeping for a reading | 76 stay, 18 new | 86.7 | **89** | 225 KB |
| `slice/register-imports` | as it was, with the period confirmed before rows come in | 96 stay, 3 new, 1 gone | 76.9 | **80** | 195 KB |

KB are thousands of bytes. `slice/registers` has 1.4 to the 90 at which it would be cut again, so the next thing added to it cuts it, as below. It and `slice/register-imports` are over 75, so two checkers read each; one reads `register-list`.

**What decides where a new item goes:** what is true of a register, or what a file or a member says of a file, before anything is held, goes to `register-list`. What comes of holding it, such as where a file stands among others and what it does to a row, goes to `registers`.

## Which cut disturbs fewest

| Cut | `slice/registers` then, bound | Who changes | Verdict |
|---|---|---|---|
| None | about 122 | nobody | Not allowed (528) |
| The registers there are and those a member names, beneath | about 95 | the root; one handle | Over the line |
| **The same, with what a file says of itself** | **89 (measured)** | **the same** | **Drawn here.** What is added goes down clean: it needs the opened file and no row |
| Rows' versions and states apart from the rest, along how a row stands | not measured | | No clean line. Which row it is, where its file stands and how the row stands are worked out together, in the commit that keeps it (F3 to F8 of [`registers-build.md`](../contracts/registers-build.md)); every search and extract asks them too |
| Two files side by side and evidence, above | about 114 (estimated) | `ui/find`, `edge/words`, the root, and the papers `case-evidence` and `case-checks` | Not enough alone. It takes 10 KB out and offers some 3 upward. **The next cut,** after this one: `registers` would then be about 80 |
| What is there for `slice/register-imports`, as its own package | about 100 (estimated) | `register-imports` | Two packages would write the same tables of rows |

## What crosses

**Down, called by `slice/registers`:** `registerOf` (a register as this call sees it), `describedNow` (its name and limit now, for the feed and the limit on a document), `forgetStatedWords` (joins its transaction), and types.

**Up, the slot `RegisterUse`,** filled by `slice/registers`, three answers:

1. `held`: what is held of a register and when it was last read, and how big a part proved, as far as the call may know.
2. `inUse`: asked in the commit that corrects a register.
3. `moved`: writes the feed's line, in that same commit, that a register or its limit changed.

**What it must never do:** say by whom, for which project or by what filter anything was brought in. Until it is filled no register is held, which is then true. `registerRead` and `openRegisterFile`, which `slice/register-imports` calls at each step, take the handle of `register-list`.

**No circle:** `register-imports` → `registers` → `register-list`; none beneath uses any of the three.

## Acts that touch two pieces

| Act | How it stays one |
|---|---|
| A register is corrected | `register-list` writes; `inUse` is asked, and `moved` joins, in its transaction. A file whose keeping begins meanwhile asks the register's stamp in its own first commit (`keepRows`) |
| The words of a register are expunged | `slice/register-imports` opens; `forgetNamedWords` joins, and `forgetStatedWords` within it; the first takes the same words from the rows' versions |
| A reading proves how big a register is | `noteRead` alone, in `slice/registers`; the list is told of it as it is read |
| The profiles change a limit | nobody acts: `slice/registers` finds it by `describedNow` |

## Facts with one holder

| Fact | Holder |
|---|---|
| what a register is, its limit, its description now and its stamp | `register-list` |
| what a file says of itself: `fileSaid` | `register-list` |
| what a member settled a file to be, and who | `registers` |
| which of two files is the later | `found/civil-time` (`compare`), by the date noted with each; the place that follows, `registers` (`FileOrder`) |
| why a file came in beside a better one | `registers`, with the file (`WhyLesser`) |
| whether two files hold the same data | `found/civil-time` (`comparePeriods`), by `DataOf` |
| which row this is, its versions, how it stands | `registers`, by the one table at `RowStanding` |
| by what filter a reading asked a file | `register-imports`, asked through its slot; never kept twice |
| what is held, and when last read | `registers` |

## Who uses it

`slice/register-imports`, `slice/case-preparation` (papers `case-evidence`, `case-checks`), `ui/find` and `edge/words` keep their imports. In `edge/words` the codes that move stand under a heading of their own. `app/plane` starts `register-list` first; gives it `fetching` and `listed`, which leave the start of `registers`; and names its tables, readings, rebuild and `REGISTERS_BUNDLES` as its.

## Order, and how to undo it

All three land in one pull request, as the two were to: `register-list` first, `registers` next, `register-imports` last. It can be written as soon as the types of `found/calc` and `found/civil-time` are in. **To undo it** before code: the two papers are put back into one, by script, and it is then over 100 KB. After: the items keep their names, so only the root and `register-imports` would change back; the tables of named registers and sizes change owner, which is free until the first installation.

**The canon** needs an entry for the package (words in [`w9-registers-contracts.md`](../port/owed/w9-registers-contracts.md)). No rule changes, and the cut alone changes nothing a member sees.

## The full assignment

Every one of the 124 items `slice/registers` had on paper, each in one piece (by script). `RegistrationRefused` stands in both, since each start has it, and what `found/register-files` declares is passed on by both.

**`slice/register-list`**

- *binding:* `NAMED_REGISTER_ID`, `RegisterId`, `REGISTERS_BUNDLES`, `ListedRegister`, `ListedLimit`, `ListedReader`
- *what waits (whole):* `REGISTERS_WAIT`, `OfficersWait`, `AssistedWaits`
- *the registers there are (whole, but `ROWS_ANSWER_MAX`):* `Figure`, `RegisterKind`, `RegisterAccess`, `ColumnRole`, `RegisterColumn`, `RegisterPart`, `UseLimit` passed on, `RegisterFrom`, `RegisterHeld`, `Register`, `REGISTERS_PAGE_MAX`, `RegistersPage`, `RegisterUnknown`, `registers`, `SourceUnread`, `ActRequired`, `measureRegister`
- *a register a member names (whole):* `RegisterFound`, `lookAtRegister`, `RegisterFile`, `RegisterStated`, `StatementMalformed`, `ColumnIsContact`, `RegisterListed`, `nameRegister`, `RegisterKnown`, `RegisterInUse`, `correctRegister`
- *why a register or a document can't be read (whole):* `PartUnknown`, `ColumnsUnsaid`, `NoLongerListed`, `DocumentLimited`, `NotThatRegister`
- *rows:* `FileOrigin`, `RegisterThen`
- *a register as it is read:* `RegisterStamp`, `RegisterRead`, `registerRead`, `RegisterFileOpened`, `openRegisterFile`
- *New for the cut:* `REGISTER_LIST_PACKAGE`, `REGISTER_LIST_READINGS`, `RegisterList`, `RegisterListStart`, `startRegisterList`, `registerListRebuild`, `registerOf`, `describedNow`, `forgetStatedWords`, `RegisterUse`, `registerRegisterUse`, and `RegistrationRefused`, which each start has. *New by the ruling:* `FileCovers`, `DataOf`, `FileDate`, `FilePassage`, `FileStanding`, `FileSaid`, `fileSaid`, `FileSettled`, `FileMisstated`

**`slice/registers`:** all else.

- *binding:* `REGISTERS_PACKAGE`, `Registers`, `RegistersStart`, `RegistrationRefused`, `RegisterRowsConsumer`, `startRegisters`, `REGISTERS_READINGS`, `registersRebuild`, `ROWS_ANSWER_MAX`
- *which rows:* `RowFilter`, `FilterMalformed`, `FilterUnanswerable`, `filterFor`
- *files and rows:* `SourceFile`, `ReadingId`, `RowId`, `Cell`, `RowVersion`, `RowMatch`, `RowStanding`, `RegisterRow`, `Searched`, `searchRegisters`, `RowUnknown`, `RowRemovedAlready`, `readRow`
- *a row as evidence (whole):* `RowHeld`, `citeRow`, `RowExtract`, `NotARow`, `extractOf`, `NameAlone`, `NotAnIdentifier`, `matchRow`, `RowRemoved`, `RowBeingKept`, `removeRow`, `RowRemovalPosition`, `rowsRemovedUnderHold`, `RowMovePosition`, `RowMoved`, `rowsMovedAfter`
- *for `slice/register-imports`:* `FileReadFrom`, `sourceFileOf`, `RowKnown`, `RowKept`, `RowArrived`, `arrivingRow`, `PartHeld`, `partStands`, `RowCovered`, `STRETCH_ROWS_MAX`, `rowsMeeting`, `SpeaksFor`, `RowsAgainst`, `RowToKeep`, `StretchCompared`, `setAgainstHeld`, `ComparedStale`, `markRows`, `RowsKeep`, `RowsKeptNow`, `RegisterMoved`, `keepRows`, `KeptState`, `KeptOf`, `keptOf`, `rowsOfReading`, `noteRead`, `forgetNamedWords`
- *the slot, and for others:* `ImportsSeen`, `registerImportsSeen`, `keptFileOf`, `rowPlaces`, `rowsNamed`, `registersResting`
- *New by the ruling:* `SourceFileId`, `FileOrder`, `FileNamed`, `filesOfRegister`, `SourceFileUnknown`, `FileBeingKept`, `settleFile`, `RowAmendment`, `NotSameData`, `RowBetween`, `rowsBetween`, `NoDifference`, `DifferenceUntold`, `citeDifference`, `FileTraveling`, `FileToPlace`, `WhyLesser`, `AskedOfFile`
