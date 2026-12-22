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
6. **An obligation's days are those it stood as adopted**, as its `neighbours` read has them, not those its law is in force. *Cost:* a search by date does not find a duty that existed before the team adopted it.
7. **A withdrawn obligation is found**, showing its date, and can be left out by `withdrawn`.
8. **Only calculations are searched in analysis.** Tables and sets are found through the calculations on them. *Cost:* a table nobody has computed over is not found.
9. **A calculation resting on another is not found by that one's documents.** *Cost:* two searches, against walking a chain on each record.
10. **The project named as focus is not a search field.** *Cost:* `calculationsOf` lists by it instead.
11. **A superseding table in a hidden project still marks open calculations stale.** *Cost:* an outsider sees that a source changed, and no more.

## Questions (technical; recommendations followed meanwhile)

- `j5jjrt`: does "fenced to that project" cover tables, sets and draws as well as calculations? Recommend yes, as the entry lists them all.
- `wt0wed`: an obligation's focus is still judged by sight, so an administrator may name a project they never joined. Recommend `positionReader` there too, in a later change; the task names it for analysis alone.
- `hcfewr`: a publisher may open a hidden project's thinking. The fence reads that choice once `slice/case-signing` records it; until then it stays closed.
