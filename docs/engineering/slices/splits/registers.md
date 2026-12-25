# Splitting `slice/registers`

> **The contracts are in [`contracts/`](contracts/)** (604), and they hold where this drawing says otherwise. `registers` came to 90 KB, and the rule on a register's files (713) made it larger, so it is cut once more, with `slice/register-list` beneath it: [`register-list.md`](register-list.md), to which Bob has agreed (item 770). `filterFault` is `filterFor`; the files' forms and what is left out of a cell stand in `found/register-files`.

> **Mended on reading all the drawings together, 24 December 2026.** `slice/registers` would be the largest source written by one builder beside so large a contract (310 KB, 74). The cut named below is therefore made at once: a pure package, here called `found/register-files`, opens a register's file, unpacks and decodes it, parts it into rows and takes contacts out (about 80 KB of source, 15 of contract; an estimate). `openRegisterFile` and part of `arrivingRow` then rest on it. `register-imports` takes its turns from `slice/follow-readings`, the act of following from `slice/following`, the pause from `slice/standing-acts`.

**In short.** Yes, into two. `slice/registers` keeps what registers there are and the rows held of them, about 74 KB; `slice/register-imports` brings rows in, watches what projects brought in, and asks the alert services, about 61 KB. Today 115 KB in one. Nothing in it resists.

The earlier "no" rests on registers, imports and rows needing each other both ways. In truth the way back is narrow: a row asks nothing of an import but which filters brought rows in, to tell a member what a search covered.

**Worst cost.** The reading of a register, where most of the old faults were, is cut in two: `register-imports` carries it on step by step, and `registers` decides which rows are new, changed or gone, and files them. That is some ten new promises, and the two must agree on each.

## The pieces

| Piece | Holds | Contract, KB: assigned + head, binding, new = total | Source, KB (guess) | Needs of the other |
|---|---|---|---|---|
| `slice/registers` | registers listed or named by a member, their size, columns and limits on use; how their files are read; the rows, their versions, how each stands, their files and index; search; a row as evidence; what was removed | 58.9 + 15.4 = **74** | 310 | one slot, filled by `register-imports` |
| `slice/register-imports` | plans and counts; imports, their filters and readings; watching; alerts and their key; the assisted part; the items | 49.2 + 11.8 = **61** | 190 | `registers` |

Both live in the corpus. "Assigned" is measured, item by item, 184 items; most of the present binding (12.6 KB) is in the first. The rest is estimated, itemised at the end, and holds the mends A1 to A9 and B of `registers-build.md`. If every new promise came out half as long again, the larger would be about 80 KB: two checkers and not one, still well under the limit. Together 135 KB.

`slice/registers` has much source for its contract. If its builder compacts, reading a file (open, unpack, decode, part into rows, take contacts out; some 80 KB of source, no table and no sight) comes out as a package of its own in `found/`, at little cost in promises. That is the next cut to make. Taking the alerts out, which the design names first, would relieve the smaller piece.

## What crosses

**`registers` to `register-imports`:** 27 types and one op: ids, `RowFilter`, `RegisterRow`, `SourceFile`, and refusals. New promises, about 10 KB:
- `registerRead`: a register as a reading goes by it, and whether that changed since.
- `openRegisterFile`, `arrivingRow`: rows out of a source's file from any place in it, cut down, contacts gone, asked of the filter.
- `partStands`, `rowsMeeting`, `setAgainstHeld`: whether a part can be compared yet, which held rows a filter covers, what came against what is held.
- `markRows(tx, …)`, `keepRows(…)`, `noteRead(tx, …)`: how rows stand now; new rows filed as a capture; that the register was read.
- `keptOf(reading)`, `rowsOfReading(reading)`: what became of the files a reading kept, and its rows.
- `filterFault`; `forgetNamedWords(tx, …)`.

A plan's count uses the same comparison as a reading, as the design demands (F3).

**The slot `registerImportsSeen`,** declared in `registers`, filled by `register-imports`: of one register, the imports this call may see, with parts, filter and last reading. Search says by it what was covered, and a register says when it was last read. Until it is filled, none is seen, which is what `Searched` already says it may mean.

**No cycle:** `register-imports` → `registers`, and the slot answers upward. Following's sources (`interestSource`, `standingBehind`) and slots go to `register-imports`; content's and capture's (`rowPlaces`, `extractOf`) stay.

## Acts that touch two pieces

| Act | How it stays one |
|---|---|
| comparing a stretch of rows | `register-imports` opens the transaction and writes its counts and its place; `markRows` joins it |
| filing new rows | the file is first a capture, as today; then `keepRows` commits its rows and calls the reading back inside that commit, so its place moves with them. The commit asks again whether a row was removed meanwhile |
| a file found safe and its rows taken out | **two commits.** `registers` makes the index; `register-imports` reads what came of it (`keptOf`) and ends the reading. Counts are read, never added up twice, so a stop between them loses nothing |
| ending a reading | `register-imports` opens; `noteRead` joins |
| expunging words | one op as today, in `register-imports`; for a register's words `forgetNamedWords` joins |
| a document expunged or limited | capture already takes a forgetter and a reader of what rests on it from each package; both give theirs, and capture's transaction holds all |
| a match the assistant proposed, taken up | two commits, as today: the match by `matchRow`, then the proposal's mark |
| correcting a register while it is being read | the reading asks `registerRead` at every step and cuts itself, as today |

## Facts with one holder

By the design's numbers.

| Piece | Facts |
|---|---|
| `registers` | F2 when a register was last read, asking the slot; F3 which row this is; F5 how it stands; F6 which file and row lie at a place; F7 whether a row may be read now; F8 whether one may come in; F9 the limit on use; F10 where a file came from; what is still to be removed |
| `register-imports` | F1 who may see an import, plan or alert; F4 which rows a file speaks for, told to `registers` at each comparison; F11 whether a filter asks by a person's name; F12 whose act it is and why it doesn't run; states of a reading, a watch, an alert and a service |

T1, T5, T6 and T7 are moved in `register-imports`, T2 to T4 in `registers`.

## Who uses it, and which piece each will use

| User | Piece |
|---|---|
| `slice/case-preparation` | `registers` (`extractOf`, `rowsMovedAfter`) |
| `slice/projects` | `register-imports` (what a project offers a filter) |
| `ui/find`, `edge/words` | both: the ops where they now stand; owners change, names don't |
| `app/plane` | starts both, and names both to capture as forgetter and as reader of what rests |

## Order, unknowns, questions

**Order:** `registers`, then `register-imports`. The five promises about comparing and filing are written against the design's tables T1 to T3 and read by somebody else before either is built.

**Not known:**
- Whether the promises of a reading hold as drawn: they are from the earlier code and the design, and nobody has tried them. Their length is the largest guess.
- How `register-imports` learns that a file was released. It asks at each turn of the one alarm; a reading may then end a turn later than today.
- Tables change owner. If any copy of a team's data must survive the rewriting, its rows need moving; I found nothing that says whether one does.

**For Bob:** nothing from the split. No answer, refusal or screen changes. Two points of the design stand as they did, A5 and A7; the third, refusing an older file (A3), Bob has turned down (item 713).

---

# The full assignment

Made by script from `packages/slice/registers/contract.ts`: 184 items (types, values and functions, the two re-exports counted as one each), each in exactly one piece, none missing or doubled. Bytes count an item with its comments and canon lines.

## `slice/registers`: 98 items, 58,944 bytes assigned

| Part of the contract it adds | Bytes |
|---|---|
| assigned items (measured) | 58,944 |
| opening words (guess) | 1,300 |
| imported types (worked out from the names used) | 2,081 |
| bound implementations (worked out) | 1,494 |
| new: `RegisterRead`, `registerRead`: a register as a reading goes by it, and whether that has changed since | 1,000 |
| new: `openRegisterFile`: a register's file unpacked, decoded and parted into rows from any place in it | 1,300 |
| new: `arrivingRow`: a row cut to its columns, its contacts left out, asked of the filter, with what it is known by | 900 |
| new: `rowsMeeting`: which rows held a filter covers | 600 |
| new: `partStands`: whether a part's rows are settled enough to be compared, and rows known anew by a changed key | 600 |
| new: `setAgainstHeld`: the rows that came against those held, a part of their range at a time | 1,200 |
| new: `markRows`: says in the transaction given which rows stand, went or were not found, and flags what cites them | 900 |
| new: `keepRows`: files new rows as one capture, calling the reading back inside the commit | 1,300 |
| new: `keptOf`: what became of the files a reading kept, and how many rows were added or changed | 500 |
| new: `noteRead`: that a register was read, and how big it proved, in the transaction given | 400 |
| new: `rowsOfReading`: the rows a reading added, changed or lost | 500 |
| new: `filterFault`: whether a register can answer a filter | 300 |
| new: `registerImportsSeen`: the slot by which the imports a call may see are asked for | 700 |
| new: `forgetNamedWords`: removes what was said of a register, in the transaction given | 500 |
| new: mends the design asks for: A1, A4 to A8, B1, B6, B8, and `rowsTakenFrom` gone (B5) | 650 |
| new: `register-rows` and the upkeep of rows, in a consumer type of its own | 900 |
| new: what goes from `RegistersStart`, `startRegisters`, `REGISTERS_BUNDLES` and `REGISTERS_PACKAGE` to the other | -1,700 |
| **total** | **74,369** |

- **binding** (13 of 19, 9,016): `REGISTERS_PACKAGE`, `NAMED_REGISTER_ID`, `RegisterId`, `REGISTERS_BUNDLES`, `Registers`, `ListedRegister`, `ListedLimit`, `ListedReader`, `RegistersStart`, `RegistrationRefused`, `startRegisters`, `REGISTERS_READINGS`, `registersRebuild`
- **what waits** (whole, 1,290): `REGISTERS_WAIT`, `OfficersWait`, `AssistedWaits`
- **the registers there are** (whole, 10,353): `Figure`, `RegisterKind`, `RegisterAccess`, `NamePart`, `DayOrder`, `ColumnRole`, `ColumnLeftOut`, `RegisterColumn`, `RegisterPart`, `reexport{UseLimit}`, `RegisterFrom`, `RegisterHeld`, `Register`, `REGISTERS_PAGE_MAX`, `ROWS_ANSWER_MAX`, `RegistersPage`, `RegisterUnknown`, `registers`, `SourceUnread`, `ActRequired`, `measureRegister`
- **a register a member names** (whole, 11,151): `RegisterForm`, `RegisterFound`, `lookAtRegister`, `RegisterFile`, `RegisterStated`, `REGISTER_LIMITS`, `StatementMalformed`, `ColumnIsContact`, `PHONE_LEFT_OUT`, `ADDRESS_LEFT_OUT`, `AddressKept`, `RegisterListed`, `nameRegister`, `RegisterKnown`, `RegisterInUse`, `correctRegister`
- **which rows** (4 of 8, 2,690): `RowFilter`, `FILTER_LIMITS`, `FilterMalformed`, `FilterUnanswerable`
- **what an import would add** (5 of 16, 920): `PartUnknown`, `ColumnsUnsaid`, `NoLongerListed`, `DocumentLimited`, `NotThatRegister`
- **bringing one in** (4 of 23, 1,975): `FileOrigin`, `SourceFile`, `ReadingId`, `KEPT_FILE_MAX`
- **rows** (13 of 15, 8,849): `RowId`, `CellRead`, `Cell`, `RegisterThen`, `RowVersion`, `RowMatch`, `RowStanding`, `RegisterRow`, `Searched`, `searchRegisters`, `RowUnknown`, `RowRemovedAlready`, `readRow`
- **a row as evidence** (15 of 18, 10,235): `RowHeld`, `citeRow`, `RowExtract`, `NotARow`, `extractOf`, `NameAlone`, `NotAnIdentifier`, `matchRow`, `RowRemoved`, `removeRow`, `RowRemovalPosition`, `rowsRemovedUnderHold`, `RowMovePosition`, `RowMoved`, `rowsMovedAfter`
- **for the packages below and above** (4 of 8, 2,465): `rowPlaces`, `rowsNamed`, `registersResting`, `rowsTakenFrom`

## `slice/register-imports`: 86 items, 49,226 bytes assigned

| Part of the contract it adds | Bytes |
|---|---|
| assigned items (measured) | 49,226 |
| opening words (guess) | 1,300 |
| imported types (worked out from the names used) | 1,925 |
| bound implementations (worked out) | 1,692 |
| new: its own declaration, bundles, readings, handle and start | 4,700 |
| new: `importsResting`: what capture asks of a reading under way that takes a document | 400 |
| new: mends: A1, A2, A3, A9, B2, B3, B7, B9 | 1,900 |
| new: that a reading waits for `keptOf`, said in its consumer | 300 |
| new: what `RegistersConsumer` says of rows and their upkeep, gone | -450 |
| **total** | **60,993** |

- **binding** (6 of 19, 3,624): `IMPORT_ID`, `ALERT_ID`, `ImportId`, `AlertId`, `ALERT_KEY`, `RegistersConsumer`
- **which rows** (4 of 8, 2,048): `ProjectFacts`, `ProjectFactsReader`, `registerProjectFacts`, `prefillFilter`
- **what an import would add** (11 of 16, 7,694): `ImportFrom`, `ImportFor`, `NotWatched`, `PlanId`, `PlanCount`, `ImportPlan`, `ImportRefused`, `planImport`, `PlanUnknown`, `readPlan`, `stopCounting`
- **bringing one in** (19 of 23, 13,050): `ReadingCut`, `ImportReading`, `RegisterImport`, `PlanCounting`, `PlanStale`, `importRegister`, `ImportUnknown`, `imports`, `importReadings`, `ReadingUnderWay`, `NothingUnderWay`, `readImportAgain`, `stopReading`, `Unwatchable`, `setWatched`, `StandingId`, `StandingUnknown`, `setStandingEnd`, `takeOverStanding`
- **rows** (2 of 15, 1,119): `ReadingUnknown`, `readingRows`
- **a row as evidence** (3 of 18, 1,936): `RegisterWordsItem`, `NothingToExpunge`, `expungeRegisterWords`
- **watching a filer, a license or a docket by its number** (whole, 1,500): `NoAnswerForOne`, `IdentifierUnnamed`, `identifierSubject`
- **alerts from an outside service** (whole, 6,539): `AlertServiceName`, `AlertService`, `alertServices`, `ServiceUnknown`, `KeyRefused`, `KeysUnready`, `connectAlerts`, `NotConnected`, `disconnectAlerts`, `AlertNotRunning`, `Alert`, `AlertsFull`, `askForAlert`, `stopAlert`, `alerts`
- **the assisted part** (whole, 6,289): `RegisterWork`, `RegisterProposal`, `REGISTER_WORK`, `askForRegisters`, `RegisterProposalRefused`, `proposeForRegisters`, `openRegisterProposals`, `ProposalUnknown`, `acceptForRegisters`, `declineForRegisters`
- **for the packages below and above** (4 of 8, 2,016): `reexport{InterestNotRead, InterestTurn, InterestTurns}`, `registerInterestTurns`, `interestSource`, `standingBehind`
- **what members are told** (whole, 3,411): `ImportEndedCode`, `StandingPausedCode`, `AlertCameCode`, `AlertsUnreadCode`, `IMPORT_ENDED`, `STANDING_PAUSED`, `ALERT_CAME`, `ALERTS_UNREAD`, `REGISTERS_ITEMS`

Named today from `slice/registers` (27): `RegisterId`, `Registers`, `OfficersWait`, `AssistedWaits`, `Figure`, `ColumnLeftOut`, `RegistersPage`, `RegisterUnknown`, `registers`, `SourceUnread`, `ActRequired`, `RowFilter`, `FilterMalformed`, `FilterUnanswerable`, `PartUnknown`, `ColumnsUnsaid`, `NoLongerListed`, `DocumentLimited`, `NotThatRegister`, `SourceFile`, `ReadingId`, `RowVersion`, `RegisterRow`, `RowUnknown`, `RowRemovedAlready`, `NameAlone`, `NotAnIdentifier`.

The head of today's contract (opening, imports, bound implementations: 6,756 bytes) is written anew for each piece and counted above.
