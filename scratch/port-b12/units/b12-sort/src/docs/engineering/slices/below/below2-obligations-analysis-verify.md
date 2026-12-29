# Wave 2, `substrate/obligations` and `substrate/analysis`: blind verification

Judged against the task's changes, the contracts, the canon entries they cite and the four standards. The packages' own tests were not run. "Probe" means a new case run in workerd against this code, from outside the repository; each result given was seen. In the probes Ann is in hidden project A and Bo is outside it. Paths are under `packages/substrate/`.

One limit on blindness: the start of the builder's port report was read by mistake, after the code and before the probes. It calls V1 an accepted cost (its decision 10). The finding is judged on the canon alone.

## Defects

**V1. A hidden project's table marks an outsider's open calculation stale.** `analysis/src/calculations.ts:656, 674, 681-683`; `analysis/src/datasets.ts:494-504`.
- `superseded_by` is written on open tables by a table declared in a hidden project, and `tableSuperseded` reads it with no focus or sight. The status shows in `readCalculation`, find's `status` field, `staleSince` and the `current` of `occurrenceEvidence`.
- Probe: Bo's open calculation over Bo's open table. Ann declares a table of the same vintage in A; the consumer fires. Bo's calculation goes from `unchecked` to `stale`, and his `staleSince` from none to one item.
- Breaks: m3nb22 ("creating or changing a hidden project leaves an outsider's answers unchanged"); yw3b6b; j5jjrt.

**V2. Once a hidden table has superseded an open one, an open superseding table is never named.** `analysis/src/datasets.ts:496, 504, 343`.
- There is one `superseded_by`, written only where it is `NULL`. The hidden table takes it; `tableOf` then answers `null` to an outsider although a table they may see supersedes theirs.
- Probe: open table, then Ann's in A, then Bo's open one, all of one vintage. Bo reads `supersededBy: null` for the first; the third table's key was due.
- Breaks: `Table.supersededBy` ("`null` for none the call may see"), `analysis/contract.ts:445-460`; m3nb22.

**V3. A hidden project's declaration of the same bytes sets the grade of an open calculation or workbook.** `analysis/src/workbooks.ts:378`; `analysis/src/inputs.ts:138-140` through `datasets.ts:298`.
- `gradeOf` for a workbook takes the first declaration of the key with no sight at all. `bindInput` takes the first the creator sees, a hidden one included, and stores its grade in a calculation that names no project.
- Probes: Ann declares the bytes in A from a capture graded D, Bo declares them openly from one graded B (so C as an input). (a) Bo binds the open table to his own workbook: the input is graded D. (b) Ann creates a calculation with no focus: Bo reads D, while the same calculation made by Bo reads C.
- Breaks: m3nb22; j5jjrt; bqt7qs (each input carries its own capture's grade).

**V4. A money binding adopted in a hidden project is answered to an outsider, with who adopted it and when.** `analysis/src/ingest.ts:129-130`.
- The binding's key is the table's key and the roles, and it records no project. The act answers the row held.
- Probe: Ann declares a table in A and adopts a binding; an hour later Bo declares the same bytes openly and adopts the same roles. Bo is answered `by: "ann"` with Ann's time. `bindingResolver` gives money the same row.
- Breaks: yw3b6b; j5jjrt. The same leak was closed for draws, by putting the project in the key.

**V5. With the capture reader the contract describes, a table's or workbook's unreleased capture is refused `capture_unknown`, never `document_not_in_use`.** `analysis/src/datasets.ts:454-456`; `analysis/src/workbooks.ts:468-471`; `analysis/src/proposals.ts:76-77, 133-137`.
- `CaptureReader` (`analysis/contract.ts:202-211`) now refuses a capture no verdict has released. All three acts turn every refusal of it into `capture_unknown` and drop the reader's code, so the check that follows can never find a document held out of use. The member is told the capture does not exist, not that it is waiting.
- The proposal also asks the reader for at most 1 byte, twice, so a reader that keeps its bound may refuse every real capture.
- The tests do not show it: their fake reader (`analysis/test/workers/support.ts`, `captures`) answers unreleased captures and ignores the bound, against the contract. Found by reading.
- Breaks: `DocumentNotInUse` ("as the capture a table or workbook is read from"), `analysis/contract.ts:356-360`; b1pq6n (the member is told why); gjgwft.

## Gaps

**V6. Money facts are written from a table whose capture has been withdrawn from use.** `analysis/src/ingest.ts:112-147, 153-190, 332, 383-398`.
- `adoptBinding`, `writeMoneyFromTable`, the consumer and `bindingResolver` ask nothing about the document's use. Each row written is a new fact citing the capture. Money's own source check does not ask either (`money/src/record.ts:234`).
- Probe: a table is declared, its document is then held out of use, a binding is adopted and a row asked for. The outcome is a new money fact.
- Breaks: 81qzj2; the task's (a), "every write that accepts a citation". The contract does not list the code for these acts, so it needs a contract change.

**V7. A passage a proposal was read from, or cites, is admitted undetermined and nothing says so.** `obligations/src/proposals.ts:142-143, 221-222`.
- `judgeCitations` answers the passages it could not place, and both calls throw that away. The open proposal has no place for them. After uptake, `from` is not stated on the obligation either; the passages of the fields are.
- Probe: the reader cannot place `from`. The proposal is admitted, `openObligationsProposals` says nothing of it, and the obligation taken up has `passagesUndetermined: []`.
- Breaks: g89895; `proposeToObligations` ("asked of the record as a declaration's are"), `obligations/contract.ts:1196-1202`.

**V8. The positions of `staleSince` and `calculationsOf` tell of hidden calculations.** `analysis/src/calculations.ts:309, 548-560`.
- Both are raw row numbers. `staleSince` also moves its position past rows it withheld, and refuses positions by the highest row of all.
- Probes: only a calculation in A goes stale; Bo's `staleSince` changes from `{items: [], next: null}` to `{items: [], next: 1}`. With one calculation in A made before Bo's two, Bo's first page of `calculationsOf`, limit 1, answers `next: "2"`; his is the first he may see.
- The code is older than this change, but the fence now makes these rows hidden ones.
- Breaks: m3nb22; 8vc2p7.

**V9. A withdrawn binding still stands among the grounds find gives for a workbook.** `analysis/src/find.ts:200, 215`.
- `cites` leaves withdrawn bindings out; `grounds.basis.cites` reads the input index, which keeps them.
- Probe: a figure is bound from a document and unbound. The item's `cites` no longer has the document, its `grounds` still do.
- Breaks: 3h8fv8 (a fact's basis is what it rests on), as `FindItem` states it; the two parts of one answer disagree.

**V10. The fence is not tested where it fails.** `analysis/test/workers/fence.cases.ts`.
- No case covers staleness and `staleSince`, money bindings, ingests and `bindingResolver`, `rosterSource`, or the same bytes declared inside and outside a hidden project. V1, V3, V4 and V8 are there. The case that supersedes an open table with a hidden one does not fire the consumer or read a calculation.
- Breaks: 2nzkzj (promises of the contract go unproved), against `AnalysisStart` ("answered, listed, counted and used as an input only for a caller to whom the fence holds that project open").

**V11. Codes and a bound added to the contracts have no test.**
- `passages_unreadable` is shown for `declareObligation`, `createCalculation` and `trialEvaluation` only; not for `reviseObligation`, `proposeToObligations`, `acceptObligationsProposal`, `bindWorkbookInput` or `acceptAnalysisProposal`, which declare it.
- Analysis' bound of 1,000 calculations in one look, "saying so where it was cut" (`analysis/contract.ts`, `startAnalysis`), is tested in obligations alone; analysis has its own copy of the code.
- Breaks: 2nzkzj; z0v3vz (each package is tested alone).

## Standards

**V12. Tables changed shape with no migration.** `obligations/src/tables.ts:51`; `analysis/src/tables.ts:105, 273`.
- Three `NOT NULL` columns were added by editing the statements that first create the tables. An object that already ran them keeps the old shape, and every write then fails.
- Breaks: h6t7f0 ("a change to a package's tables ships with a forward-only migration"), which states no exception for tables not yet installed. If one is meant, it is for the coordinator to record.

## Checked and sound

- Every place an obligation's fields take a passage, and a matter's document, is asked; a revision asks only what is new and keeps what was said before.
- A document withdrawn after it was cited is still read, revised, accepted, exported and estimated over; an unfilled use reader or passage reader refuses.
- `TriggerAsk.ref`: an occurrence's key does not depend on its date, so a receipt recorded late leaves one occurrence, its earlier change still read and still withheld from who may not see the item.
- Find in both packages: hidden records move no item, count, page or bound; ten forms of period all pass the registry's judging.
- A public document captured by a hidden project hides nothing; tables and sets held both openly and in a hidden project are answered to outsiders by their open declaration, save for V3.
- Parties' grades beside the capture grade; joining read from `positionReader`; no comment in a substrate package still names `slice/inquiry`.
- No state between requests, unawaited promise, ambient clock or randomness in the changed code; no old ids or TODOs.
