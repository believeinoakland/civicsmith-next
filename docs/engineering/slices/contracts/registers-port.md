# `slice/registers`: report on the contract

22 December 2026, branch `claude/contract-registers`. Mode: contract only; no implementation, nothing bound.

**Done.** The package did not exist. It has its canon entry, `12yhgm` (change `c5mshsqjp`, `fold-registers.json`), beside `slice/following`, implementing `3gq50j`, `6w0wxd`, `p454x5`, `razm7v`, `s6ssw6`, `5mwm51` and `d9hd76`. It is scaffolded as the merged ones are: package file, project files, `CLAUDE.md` with its keys generated, root reference, lockfile. `contract.ts` declares every item and binds none. The notes are `registers.md`.

**The owner.** A package of its own stands: `registers.md` says why following, analysis and find are not better.

**The brief.** Steps 3 and 4 (implement, port tests) do not apply in this mode. The package's `CLAUDE.md` and `contract.ts`, to be read first, did not exist.

**Tests.** Kept 0, dropped 0, added 0, run 0 (`RULES.md` 6). There is no old code or test: the old plan T52 was not built. For the build:
- addresses and telephone numbers in a fixture found in no table, file, answer, log or item; a column whose heading hides them;
- a reading cut anywhere ends with the same rows as one never cut; a file that changes midway; a row that does not fit the headings;
- every answer with a hidden project's import present and absent, equal but for the rows themselves; `lastRead` after such a project's reading that found nothing;
- a filter with a name never read by the scheduler; a gated register never fetched; a paused team; a member leaving midway;
- a search leaves no word of itself anywhere;
- a removed row not brought back; the other rows' places unmoved;
- a limited register's row always with its words, and its files in no export;
- each wait refused, and admitted once its constant is `null`; each slot unfilled.

**Checked.** The package's typecheck passes and `biome check` is clean on it. The cited titles were compared with the canon by a script and match. `canon stale` could not run: `tools/canon` has no TypeScript installed here.

**Contract changes elsewhere.** None made. Asked for in `registers.md`. Eight packages must change before the code: `found/jurisdictions`, `found/formats`, `found/formats-container`, `kernel/provenance`, `intake/capture`, `intake/acquisition`, `slice/content`, `slice/following`. The largest are the registers' section of the profiles and capture's door for part of a file.

**Notices.** The package has none open. No other package was changed, so no other's were taken.

**Decisions.** Points 12 to 34 and choices 1 to 8 of `registers.md`. Those that most deserve a second look:
- any contributing member may read ahead for the team (14), against K4405, a session's;
- the full export leaves out federal campaign finance files (22);
- only new and changed rows are stored (17), and the source's file is not kept (choice 4).

**Questions.** T1 to T5, all technical, each with a recommendation. None for Bob.

**Not settled, and said so.** Whether a whole federal cycle fits the store is unmeasured. The sizes, formats and CourtListener's figures are the old research's of 21 October 2026 and were not read again.

**Not read whole.** Harvest map items 309 to 346 were read, with a few passages cut off by the tool; 347 and 348 were not found on this branch. Of the contracts it rests on, the parts used here. Of the integration files, only levels 4 and 5's.

**For the blind check, where a fault is likeliest:** what an outsider could learn from `RegisterHeld`, `Searched` and `goneSince`; `removeRow` beside capture's own redaction and expunging; an import begun by a member and later watched, under the pause; what the two types stated for following assume of it.

## Fixes

22 December 2026, from `registers-verify.md`. Fixed 31, rejected 0; V1 and V3 in part, since what the shared evidence shows by itself remains. The package has no implementation, so no test can run against it; what would have caught each is listed below for the build. The typecheck and `biome check` pass.

- **V1** fixed. `Searched.others` says the same of every register, and no list is said to be complete. In part it cannot be removed: `2x4bv8` keeps the evidence in the shared record, so that rows are held shows. The promise now claims only what can be kept.
- **V2** fixed. `lastRead` counts every reading that changed what is held, a row not found included; how a row stands is a fact of the source, as following has it.
- **V3** fixed. A kept file's name and receipt never tell the filter or a project; that rows were kept together remains, said in the contract and on the plan's screen.
- **V4** fixed. `listExported` answers what the export states. The filter is left out: it travels with the import, marked with its project.
- **V5** fixed. A named register takes the profiles' limit by host or headings, and a member may state another; a document a limited register came from is not exported.
- **V6** fixed. `RowPlaces.limitOn` and `citeRow` answer the limit; content's change is named in the notes.
- **V7** fixed. `NamePart`: columns that are parts of one name are read together.
- **V8** fixed. Judged cell by cell on arrival (`EMPTIED_CELL`), counted by column; no "most".
- **V9** fixed. Rows expunged with their file are barred as removed ones are, and counted `passedOver`.
- **V10** fixed. `RowRemoved.stillHeld`; `rowsRemovedUnderHold` for the package that keeps holds.
- **V11** fixed. `RowStanding`: gone, not found, or not read. A row amended out of the filter is kept as changed.
- **V12** fixed. Stated at `RowId`: no key or a repeated one, known by its cells, none dropped.
- **V13** fixed. `FileOrigin` is a union: served, or given.
- **V14** fixed. `PlanCount`, `stopCounting`, a place in `register-imports` and its cost, and an item when it ends.
- **V15** fixed. `asks_by_name` judges every word of a filter; a number needs a digit.
- **V16** fixed. A number has a space on its column and in a filter; none matches across registers without one.
- **V17** fixed. Spreadsheets, encodings, several files and the order of days. Answers in pages are not read, listed as a choice.
- **V18** fixed. `lookAtRegister` takes a held document.
- **V19** fixed. Stated at `RegisterFrom`; each version keeps `RegisterThen`; `no_longer_listed`.
- **V20** fixed. Only what is held bars a correction, which all can see; a reading that had kept nothing is cut (`register_changed`).
- **V21** fixed. Both stated at `importRegister`: no second reading, and no watching again.
- **V22** fixed. `NotWatched` has `ended`; `standing` leaves such an import out.
- **V23** fixed. What an assisted search keeps, and that its asker alone sees it, is stated at `RegisterWork`; the other promises are narrowed to `searchRegisters`.
- **V24** fixed. Told only to the member behind an alert it stops.
- **V25** fixed. The kept file is set `modified` and what cites it flagged; the extract says how the row stands and whether a later version is held.
- **V26** fixed. `rowsTakenFrom`. Capture has no act that limits a document afterward yet, so it waits for that.
- **V27** fixed. `source_whole`, as a cut and as why one is not watched; the plan's `inStretches`.
- **V28** fixed. `ROWS_ANSWER_MAX`, `REGISTER_LIMITS.rowBytes`, and pages that may be short.
- **V29** fixed. A row's id, places, standing and the reading that found it so are exported; only its cells are made again.
- **V30** fixed. The comment names the acts it answers, and why the other two need no wait.
- **V31** fixed. Item 3 corrected; 27 to 34 added.

**Contract changes.** All are in `slice/registers`, for the reasons above; its contract is not merged, and no other package's contract names it, so none is affected. Changed: `ColumnRole`, `UseLimit`, `RegisterFrom`, `RegisterForm`, `RegisterFound`, `lookAtRegister`, `RegisterStated`, `REGISTER_LIMITS`, `nameRegister`, `correctRegister`, `measureRegister`, `RowFilter`, `NotWatched`, `ImportPlan` (`counted` for `counting`), `ImportRefused`, `SourceFile`, `ReadingCut`, `ImportReading`, `Cell`, `RowVersion`, `RegisterRow` (`standing` for `goneSince`), `Searched`, `readingRows`, `citeRow`, `RowExtract`, `RowRemoved`, `RowPlaces`, `rowsNamed`, `listExported`, `ImportEndedCode`. Added: `NamePart`, `DayOrder`, `RegisterFile`, `EMPTIED_CELL`, `PlanCount`, `stopCounting`, `NoLongerListed`, `FileOrigin`, `RegisterThen`, `RowStanding`, `ROWS_ANSWER_MAX`, `RowRemovalPosition`, `rowsRemovedUnderHold`, `ListExported`, `rowsTakenFrom`.

**Tests for the build, beside those above.**
- V1 to V4, V24: every answer, item and export with a hidden project's import present and absent, equal but for the evidence; no row's standing later than `lastRead`; a failing service whose only alert is hidden tells nobody else.
- V5, V6: a federal file named at another address, or given as a document, has the words on every row and piece and is in no export.
- V7, V16, V17: a full name over four columns; one number in two registers; `03/04/2025` with an order and without.
- V8: a column harmless for a million rows and then an address; the cell is in no file, table or answer. A ten-digit license number stays.
- V9, V10: a kept file expunged, then read again; a row removed that a member's document still holds, under a hold and not.
- V11, V12: a row amended below the filter; a source asked by a filter; two rows of one key; two alike; no key.
- V13, V14, V27: a given file's extract with no address; a count cut by the source, by a member's stop and by leaving; a source that ignores requests for a part.
- V15, V20 to V22: a person's name in each field; a correction beneath a reading; an import begun again after its end; a last day passed.
- V19, V25, V26, V28, V29: a profile with another key, and one without the register; a citation flagged; `rowsTakenFrom`; a page of the longest rows; a gone row after a move.

## Landing

22 December 2026. `origin/main` was merged in; only the lockfile conflicted, and was made again. All 82 packages type-check, `biome check` is clean on the package, and the 68 cited titles match the canon as it now stands. No test was run: only this package changed here, and it has none. Harvest map items 347 to 351 and 355 touch this contract in one place, a document limited afterward (`72kdx3`, item 351), which `rowsTakenFrom` already answers for.

**Changes other packages must make.** None is small and settled enough to make here: each is a new part of another contract. They stay listed in `registers.md`.

**For Bob.** No question. Number 22 of `registers.md` comes nearest, and the canon's words settle it. What a member would meet is there, numbers 1 to 34, for the coordinator's summary.

**Notices.** `slice/registers` has none open. The six open on `slice/following` need that package's own reading, and none comes from this branch.

### Text for a harvest map §6 item

**Public registers: the contract of `slice/registers`** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `registers.md` in `../engineering/slices/contracts/`, which holds every other point with its tradeoff). Item 340 left `3gq50j` and `6w0wxd` (Bob's K4403) in no package's keys. They now have a package of their own, `12yhgm` (change `c5mshsqjp`), since the rows are many, are the team's as a whole and are read by several slices. (a) *An import goes through a plan,* which shows what it would add before the act exists. *Tradeoff:* one step more, and an exact count reads the source twice. (b) *An import and the interest it states are one record:* its filter is what is watched for, weekly. *Tradeoff:* an interest can't be stated without bringing the rows in, and a daily register is up to a week behind. (c) *A filter with a person's name in it is read again only by a member's act* (`008bcy`, `wy6nt9`). *Tradeoff:* that import falls behind until somebody reads it again. (d) *Street addresses and telephone numbers are dropped as a file arrives,* by column and by cell, and a member can't overrule it. *Tradeoff:* a wrong guess loses a useful cell, and an address inside free text stays. (e) *Only the wanted rows are kept, with the source file's fingerprint; the source's file is not.* *Tradeoff:* checking past the extract means fetching the file again, and the source may have replaced it. (f) *Rows are the team's; the project and its filter are told only to who sees that project* (`2x4bv8`, `fycvfs`). *Tradeoff:* that rows are held can suggest that somebody wanted them. (g) *Any contributing member may read ahead for the team,* once shown the size (`y830vm`; K4405, a session's, had kept it to administrators). *Tradeoff:* one member can fill much storage. (h) *A row gone from its register stays, marked,* and "gone" is said only when a file read whole lacks its key. *Tradeoff:* elsewhere a member reads "not found", which says less. (i) *A row removed by an order never comes back at a later reading.* *Tradeoff:* a mistaken removal is mended only by capturing the source as a document. (j) *The full export leaves out federal campaign finance files,* and states their sources and fingerprints (`p454x5`). *Tradeoff:* a team that moves reads that register again. (k) *An outside alert service is asked once a day, with the team's own free key,* and its word is not evidence (DEC-406). *Tradeoff:* up to a day's delay. (l) *The assistant reads no row until the assisted part has come.* *Tradeoff:* it can't look a row up for a member meanwhile. *Owed, and no limit decided:* whether a whole federal cycle fits the store is to be measured before the code, and the registers' facts, last read in October 2026, are to be read again. *Before the code:* eight packages change first, named in `registers.md`. *Canon folds recommended, not yet made:* T1 to T5 there.
