# below2-money-org: verification

Read against the canon, the three contracts, `kernel/record`'s and `kernel/dimension`'s contracts, `BELOW.md` and surveys A K1, B K1 and C §3.1. The packages' own tests were not run. Nineteen new probes were run in workerd. The builder's report was opened with the other files, so this check was not fully blind; every finding rests on the source named, not on that report.

Paths are under `packages/substrate/`.

## Findings

### V1 (defect) One moved event refuses the whole team's search of organisations
- **Where:** `organisations/src/find.ts:98`.
- **What:** a line's validity is answered with its events' dates as they now are. If an event moves so that a line's start falls after its end, `kernel/dimension` refuses the validity, and with it the whole page: every caller who sees that line gets no lines, claims or person facts.
- **Evidence:** probe: a line from an appointment (2020-01-01) to 2021-01-01, beside another line. `chooseGoverning` moves the appointment to 2022-01-01. `findIn` answered 2 records before and `answer_nonconforming` after; `readLine` still answers the line.
- **Breaks:** `v2aghh`; `FindNonconforming` (a validity whose end is before its start); `8ghvb1` (such a line's days are undetermined).

### V2 (defect) A negative amount is shown and ordered as a positive one, and none can be asked for
- **Where:** `money/src/find.ts:82`, `:86`, `:159`.
- **What:** a single figure's `value` is unsigned digits with its `sign` beside it. The search reads `value` alone. The number asked is given the other way, as a signed text, which `found/calc` refuses, and the refusal is read as undetermined.
- **Evidence:** probe with `$500`, `($500)` and `$100`: `($500)` shows `amount: "500"`; ascending order is `$100`, `$500`, `($500)`; `amount = -500` and `amount < -100` answer all three as undetermined.
- **Breaks:** `vhcgef` (every amount has an explicit sign), `qfmd7w`, `5jqvyt`; `MONEY_FIND_FIELDS` ("compared exactly").

### V3 (defect) A claim resting on lines the caller may not see is found and counted
- **Where:** `organisations/src/find.ts:169`, by `organisations/src/identity.ts:192`.
- **What:** a corroborated claim rests on two named lines, which earn its B. Only the documents of its own two passages are asked for. A caller who may not see those lines still finds the claim, with the grade they earned, and counts it.
- **Evidence:** probe: both lines cite a hidden document and the claim's passages a public one. Bo's `readLine` answers `line_unknown`; his search answers the claim at B. `identityOf` uses the same test (older than this change) and also names the two lines.
- **Breaks:** `v2aghh` ("a record resting on anything the caller may not see is left out whole and never counted"), `8vc2p7`, `m3nb22`.

### V4 (defect) "Find in this" names contracts that have no record, or whose record is withheld from the caller
- **Where:** `contracts/src/find.ts:183`.
- **What:** each standing join is answered as a `contract` record named by its subcontract, without asking whether that contract has a record or whether the call sees it whole. `find` and `count` leave both out.
- **Evidence:** probe, as Bo: `recordedAt` names a contract with no record (`readContract`: `record_absent`), and one whose text is a hidden document. His `find` answers neither.
- **Breaks:** `v2aghh`; `RecordedAtAnswer` ("an owner's records at the passages asked, as the call's sight allows"); `CONTRACTS_FIND_FIELDS` ("answered only where the call may see every passage ... it rests on").

### V5 (defect) A document put out of use while an act waits is still cited
- **Where:** `money/src/citations.ts:23`, and its copies in organisations and contracts; `money/src/record.ts:49`; `contracts/src/acts.ts:164`, `:223`; `organisations/src/identity.ts:239`.
- **What:** use is judged before the record waits for the passage reader, and the acts then wait again (a second passage, matching a payment's sides, a document's dates). Nothing asks again before the write.
- **Evidence:** probes: a reader that puts the document out of use as it answers, and one that puts the first of two out of use as it judges the second. `recordFact`, `holdTerms` and `claimIdentity` all write.
- **Breaks:** `81qzj2`; `UseReader` ("the answer can be withdrawn, so it is asked for at each use"). `documentInUse` is synchronous, so it can be asked again just before or inside the transaction, as `holdTerms` does for the amending document.

### V6 (gap) A fact is written from a table without anything saying that its document's use is unknown
- **Where:** `money/src/judge.ts:235`, `money/src/record.ts:289`, `money/contract.ts:251`.
- **What:** where the binding names no passage, the fact is written and its source says nothing. `substrate/analysis`' resolver names none today, so every fact written from a table takes this path. The contract says use "is analysis' to have asked", but analysis asks only when it reads the table, not at money's later write.
- **Evidence:** probe: `recordFact` on a table row under a binding with no passage succeeds, and `readFact` answers a bare `tableRow`. No test shows this case as unstated.
- **Breaks:** `81qzj2`; the task's (a), refuse or admit "'undetermined' stated". Refuse until the passage is named, or mark the source.

### V7 (gap) A search can name a document the caller may not see, through a table's passage
- **Where:** `money/src/find.ts:112`.
- **What:** a table fact's passage is answered in `cites` and `grounds` as the binding resolver gives it. Money never asks whether the call sees that document, though `recordFact` on the same binding does and refuses `passage_unknown`.
- **Evidence:** probe: a binding all may see, whose passage is a hidden document. Bo's search names `DOC-2026-0002`. It needs a resolver that is wider than its document, which analysis' is not known to be.
- **Breaks:** `v2aghh` (the owner applies the sight), `m6svhy`.

### V8 (gap) "Find in this" misses money facts that a search by the same document finds
- **Where:** `money/src/find.ts:213`.
- **What:** `find` answers a fact on a fact, and a fact from a table, as citing the passage beneath it. `recordedAt` answers only facts whose own source is a passage, and the contract does not say so.
- **Evidence:** probe: for one document, `find` answers three facts and `recordedAt` one, with `bounded: false`.
- **Breaks:** `RecordedAt` ("a record that cites one of the passages asked"); survey C §3.1.

### V9 (gap) A search by an amending document does not find the contract it amended
- **Where:** `contracts/src/find.ts:93`.
- **What:** the amending document is part of what the record rests on, and hides the record where it is unseen, but it is in neither `cites` nor `grounds.basis.cites`.
- **Evidence:** probe: a version amended by a document and quoting another; `documents: [amending]` answers nothing.
- **Breaks:** `CountAsk` ("the documents of which it must rest on one"), `v2aghh`, `3h8fv8`. A document with no passage cannot stand in `cites`, so `kernel/dimension` may have to settle how it is answered; at least the contract should state the limit.

### V10 (gap) The contract does not say which words find a contract
- **Where:** `contracts/src/find.ts:94`; `contracts/contract.ts:477`.
- **What:** the only text matched is the instrument's key. A contract's name finds nothing, and so does any word where no text is held. Money and organisations state their texts; contracts does not.
- **Evidence:** probe: a contract entity labeled "Harbor dredging" is not found by "dredging".
- **Breaks:** `xh1y8s` (a contract item states its promise), `v2aghh` ("each dimension declares what a search may ask of it, by words").

### V11 (standard) Indexes are added by editing the first migration, and clauses held before have no holder
- **Where:** `money/src/tables.ts:43`; `organisations/src/tables.ts:40`, `:149`, `:165`; `contracts/src/find.ts:176`.
- **What:** the four indexes stand in step 1, so a store already at step 1 never gets them; contracts' own table shows the right form (`step: 2`). A clause's `by` is new in the version's file. For a clause held before, `recordedBy` is undefined, which the registry refuses, and the whole answer with it.
- **Evidence:** by reading; not probed. No test reads the previous shape.
- **Breaks:** `h6t7f0` ("forward-only migration ... tested against the previous shape of the data").

### V12 (gap) Refusals and marks lack the figure, the level and the reason the canon asks for
- **Where:** `money/src/citations.ts:23-28`, and its copies; `HeldPassage` in `contracts/contract.ts`.
- **What:** `passage_outside_document` gives no figure, `within: "undetermined"` gives no level or reason, and `document_not_in_use` drops the record's `heldFor`. The code and tests cite the entries as if they were met.
- **Evidence:** by reading. The first two need the record's passage reader to say more, and the third needs `kernel/ops` to carry the reason, so the fix is not these packages' alone.
- **Breaks:** `5fyehr`, `g89895`, `b1pq6n`.

### V13 (gap) An ordered search takes a position it did not make
- **Where:** `money/src/search.ts:304` (the same file in all three).
- **What:** the form of a position is judged only in the owner's own order. In a field's order any key is taken, and a text key set against numbers compares as neither before nor after.
- **Evidence:** probe: `order: amount` with a cursor from the unordered search, and with `["zz","q"]`, both answer a page; unordered, the second is `position_malformed`.
- **Breaks:** `find`'s own promise in that file; `t144kd` (no row on two pages or on none).

### V14 (standard) "Find in this" reads whole tables in organisations
- **Where:** `organisations/src/find.ts:243-247`.
- **What:** `line.document` and `person_fact.document` have no index, so each question reads every line and person fact held. Money indexes the same column.
- **Evidence:** by reading `organisations/src/tables.ts`.
- **Breaks:** `rw0sg1` (nothing in a dimension may slow members' everyday reads).

### V15 (gap) Contract promises no test shows
- **Where:** `money/test/workers/citations.cases.ts`; `contracts/test/workers/citations.cases.ts`.
- **What:** not shown: a row refused `document_not_in_use` as rows are written (`RowRefusal`); a clause refused `passages_unreadable`; a proposal's uptake refused `passage_outside_document`; a negative amount in a search; a claim's lines out of sight in a search.
- **Breaks:** `2nzkzj`, `gjgwft`.

### V16 (standard) One 426-line file is copied into three packages, and nothing keeps the copies the same
- **Where:** `money/src/search.ts`, `organisations/src/search.ts`, `contracts/src/search.ts` (identical today, by checksum).
- **What:** each `CLAUDE.md` says it is "kept the same", which rests on memory. V13 already has to be fixed three times, and four more dimensions need it. The place for it is below them (`found/query` or `kernel/dimension`).
- **Breaks:** no single entry; `rgtx4a` (conformance kept by process) comes nearest.

## Looked for and not found
- An administrator who never joined switching a detector or check: refused in both packages, and `positions_unreadable` with the slot unfilled.
- A citation before release, after withdrawal from use, or outside its document, with no change during the act: refused, sight judged first.
- A members' tie, or a hidden document's record, moving a count, bound, page or cursor: none beyond V3 and V4.
- A public document hidden because a hidden project captured it: these packages take the record's word on sight and add nothing of their own.
- Module-level state, unawaited promises, the clock or randomness read directly, old ids, `TODO`s, or SQL on another package's tables: none.
