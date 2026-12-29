# Wave 2: `substrate/obligations` and `substrate/analysis`

Branch `claude/below2-obligations-analysis`. Every change asked for is made, contract first. The whole tree type-checks; Biome is clean on `packages/substrate`; both packages' tests pass. Dependents' tests were not run.

## What was done

- **Citations (A K1, B K1), both packages.** Each act asks the record of what it newly cites. A document not released is refused `document_not_in_use`, naming it; a passage its document does not hold, `passage_unknown`; every passage while no passage reader is registered, `passages_unreadable`. One the record cannot place is admitted and stated in one shape (`PassageUndetermined`), kept with the obligation's version, the calculation or the workbook's binding. In obligations: declaring, revising, proposing, taking up, and a matter's document. In analysis: figures, threshold values, workbook bindings, the captures of tables and workbooks, proposed tables, a visit's testimony and exhibits, and a set's ids. What is held is still read, accepted and exported.
- **Find (C §3.1), both.** `obligation` and `calculation` are searched under their owner's sight, counted through the same sight, and answer `recordedAt`.
- **`TriggerAsk.ref` (G C1).** A recorded change's trigger is asked by its item, so a request whose date moves on receipt still shows what was recorded of it.
- **Analysis, joined (`tzr9r5`).** Switching a pattern, and naming a project as a record's focus, ask `positionReader`.
- **Analysis, the fence (item 301, `j5jjrt`).** Calculations, tables, sets, draws and workbooks made in a hidden project are absent to a caller outside it: read, listed, counted, searched, used as an input, or given to a lower package's slot.
- **Analysis, parties (D T4).** `GradeFacts.parties`, whole and for each input, beside the capture grade.
- **Comments.** The hypothesis test's filler is `slice/understanding`, by the id's form alone, in six contracts and six `CLAUDE.md` files; `CaptureReader` is `intake/file-safety`'s; the hypothesis layer in `PatternResult` is `slice/understanding`'s.

## Tests, as the runner counts them (each cases file as one)

| Package | Before | Now | Cases added |
|---|---:|---:|---|
| obligations | 80 | 95 | 13: `citations` 5, `find` 7, `transitions` 1 |
| analysis | 70 | 87 | 14: `citations` 4, `fence` 4, `find` 5, `calculations` 1 |

None dropped. Four analysis cases changed: two for the new fields, and two that read a hidden project's record from outside, now absent, so the project is made discoverable first (the refusals are in `fence`). One pattern case gained the administrator who never joined. Both set-ups register a use reader. Old tests ported: none; the old code has no verdict on use, dimension find or fence, and its other tests came with the packages.

## Contract changes and their users

| Item | Change | Used by |
|---|---|---|
| `TriggerAsk` | `ref`, `null` where a window is asked | none built; `slice/action` will |
| `ObligationVersion` | `passagesUndetermined` | none |
| obligations' declare, revise, propose, accept | two codes | none; analysis' tests call declare |
| `AnalysisStart` | `position`, `fence` | none; the composition root |
| `Calculation`, `Trial`, `WorkbookBinding` | `passagesUndetermined` | none |
| `GradeFacts` | `parties` | none built; `slice/basis` reads it |
| analysis' acts that cite a document | `document_not_in_use`; those citing a passage also `passages_unreadable` | none |
| `DrawKey` | also hashes the question (as it did) and the focus, where one is named | none |
| `Table.supersededBy` | `null` also for a table out of sight | none |

New dependencies: `found/query` in both; `kernel/authority` in analysis (types only). Tables: a column in obligations' `version`, analysis' `calculation` and `workbook_binding`; no migration, as nothing is installed.

**From `main`, unchanged:** analysis' spreadsheet engine, with the lines of `found/formats` and `found/runtime-limits` it needs, so this unit was built on them. They are in commits of their own and are the same as `main`'s.

## Notices

`nbmn97eny` (`kernel/record.readPassage`, on analysis): taken. Obligations had none.

## What other packages must do

- **`slice/action`:** answer `ref` with that one item whatever its date, or none where the call may not see it.
- **The composition root:** give analysis `positionReader(root)`, `projectFence(root)` and file-safety's capture reader.
- **`src/search.ts` is the same file in both packages.** Eight dimensions need it. Recommend one home, `found/query` or `kernel/dimension`, once the four units are in.

## Decisions (technical), each with its tradeoff

1. **An unregistered passage reader refuses.** Analysis let it through before. *Cost:* nothing is cited until `slice/content` fills it.
2. **What could not be placed is stated as it stood when cited**, not asked again on reads. *Cost:* it stays said after the text is read; a new revision that keeps the passage keeps it too.
3. **A set's ids are citations.** *Cost:* a set naming one unreleased document is refused whole.
4. **A draw's project is part of its key.** Otherwise a member outside would be answered a hidden project's draw and its visits. *Cost:* the same draw in two projects is two.
5. **A look goes through 1,000 records the caller may see**, and only those count towards the bound. *Cost:* time spent on hidden ones is not bounded.
6. **An obligation's days are those it stood as adopted**, as its `neighbours` read has them, not those its law is in force. *Cost:* a search by date does not find a duty that existed before the team adopted it. A withdrawn one is found, showing its date.
7. **Only calculations are searched in analysis.** Tables and sets are found through the calculations on them. *Cost:* a table nobody has computed over is not found.
8. **A calculation resting on another is not found by that one's documents.** *Cost:* two searches, against walking a chain on each record.
9. **The project named as focus is not a search field.** *Cost:* `calculationsOf` lists by it instead.
10. **Withdrawn:** that a superseding table in a hidden project still marks open calculations stale. It does not (Fixes, V1).

## Questions (technical; recommendations followed meanwhile)

- `j5jjrt`: does "fenced to that project" cover tables, sets and draws as well as calculations? Recommend yes, as the entry lists them all.
- `wt0wed`: an obligation's focus is still judged by sight, so an administrator may name a project they never joined. Recommend `positionReader` there too, in a later change; the task names it for analysis alone.
- `hcfewr`: a publisher may open a hidden project's thinking. The fence reads that choice once `slice/case-signing` records it; until then it stays closed.

## Fixes

From `below2-obligations-analysis-verify.md`: 11 fixed (V6 less one act), 1 rejected. Each fix has a case that shows the fault, save where the line says so.

- **V1, fixed.** A table's supersession is no longer stored on it but read from the declarations' vintages, under the call's sight. A staling keeps the two declarations that caused it, so a calculation is stale only to who may see both, in every read of it and in the feed; one so marked is still watched, so an open table supersedes for everyone later. A calculation resting on a stale one takes on its cause.
- **V2, fixed.** By the same: `supersededBy` is the first superseding table the call may see.
- **V3, fixed.** A table input is graded on each read by the declaration of it the call sees, in a recipe, in a workbook and through a calculation used as an input. *Cost:* one calculation may show two grades, to two people who see different captures of the same bytes.
- **V4, fixed.** An adoption is held with the declaration it was adopted over and follows its sight; the same roles adopted by a caller who cannot see it are an adoption of their own under the same key. An ingest follows the declarations it was asked over.
- **V5, fixed.** `CaptureReader` tells a capture not released, unknown and over the bound apart, and each act answers which. Asked for no bytes it says only whether the capture may be read, which is all a proposal asks. The tests' reader now keeps the contract.
- **V6, fixed for the request and the consumer.** `writeMoneyFromTable` refuses `document_not_in_use`; a row whose turn comes after the release was withdrawn is kept as refused with that code. Rejected for `adoptBinding`: a binding only proves a member adopted it, and the source a fact cites is the table's row (`money/contract.ts`, `BindingResolver`). `bindingResolver` must go on answering, or facts already held would vanish. Money's own act is listed below.
- **V7, fixed.** An open proposal states what the record could not place, and the obligation's first version states the passage the proposal was read from too.
- **V8, fixed.** Positions are opaque: the last calculation's id in `calculationsOf`, a random staling id in `staleSince`, which no longer moves for what it withholds.
- **V9, fixed.** A workbook's grounds are its standing bindings.
- **V10, fixed.** Five cases in `fence`: superseding and staleness in every read, positions, grades, bindings with ingests, and rosters. Writing the last found one more fault of the same kind, fixed: the people a roster's rows were matched to were held once for the bytes, so a hidden project's matches answered for an open declaration. Each declaration now holds its own.
- **V11, fixed.** `passages_unreadable` is shown for all five acts, and the bound of 1,000 in analysis.
- **V12, rejected.** `slices/BELOW.md` (harvest map §6 item 311) decides it: "Nothing is installed anywhere, so no stored data needs migrating; a table may simply change." It is later than `h6t7f0`'s item 187. The fixes here change tables in place on the same ground.

### Contract changes of the fixes

No other package's contract uses any of these items.

| Item | Change | Why |
|---|---|---|
| `CaptureReader`, `CaptureOver` | its own refusals named; 0 bytes asks only whether it may be read | V5 |
| `writeMoneyFromTable` | `document_not_in_use` | V6 |
| `StalePosition` | text, not a number | V8 |
| `OpenObligationsProposal`, answered by `openObligationsProposals` | new: an open proposal with `passagesUndetermined` | V7 |
| `ObligationVersion`, `Table.supersededBy`, `RecomputeStatus`, `GradeFacts`, `adoptBinding`, `bindingResolver`, `calculationsOf`, `staleSince` | their words only | V1-V4, V7, V8 |

`ANALYSIS_PACKAGE` declares a second id kind, `STL`, for stalings.

### What other packages must do, from the fixes

- **`substrate/money`:** its own act that records a fact from a table's row asks nothing about the document's use (`81qzj2`), and it cannot know the document: `AdoptedBinding` would have to carry it. And `writeFactsFromTable` lists a row already written with its fact's id, though the fact may rest on a binding the asker cannot see.
- **`intake/file-safety`:** its `captureReader` must refuse with the three codes above, and answer 0 bytes.

### Seen and left

- `patternResults`' position is a row's number, as the two of V8 were; the finding does not name it, and a pattern's results are replaced on each run, so its position needs a thought of its own.
