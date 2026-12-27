# What items 322 to 329 change in the substrate and the case document: verification

Commit `e439e69`, judged against the canon as it stands on 22 December 2026, harvest map §6 items 322 to 329, the table in `../contracts/integration-contracts-intake.md`, the four standards groups and the contracts of the dependencies. Read: the whole change, `substrate/time`'s contract and the parts of its `src` the change leans on, and the changed parts of `organisations`, `contracts` and `slice/case-document`; the rest of the four packages was not read line by line. The builder's report was opened while its files were gathered, so this check was not fully blind; each finding rests on the source named.

Five probes of my own were run in workerd against the tree as it stands (`/tmp/claude-0/s/988651612951/scratchpad/b6-sub/probe.cases.ts`); the packages' own tests were not. In them Ann sees one hidden project and Bo sees none, the day is 21 December 2026, and minutes are due 10 days after a meeting unless said otherwise. `time/` below is `packages/substrate/time/`, and `case-document/` is `packages/slice/case-document/`.

## Defects

### V1 (defect) A meeting marked `rescheduled` is overdue on its old date though no new date is known
- **Where:** `time/src/progressions.ts` (`placedItem`, 311; the anchor, 468), `time/src/due.ts:175`, `time/src/lateness.ts:267`, `time/src/scan.ts:107-108`; the contract's words at `StageUndetermined`, `dueDate` and `overdueRaised`; pinned by `time/test/workers/due.cases.ts`, the last assertions of the last case.
- **What:** only the status `postponed` makes what is timed from an event undetermined. `rescheduled` alone is taken to say that the day held is the new one. `setStatus` needs no date, and one stated by its attestation does not govern until a member also calls `chooseGoverning`.
- **Evidence:** a meeting of 1 October, then `setStatus` to `rescheduled` on a testimony with no date: the instance's minutes read `overdue`, due 11 October; `dueDate` answers 11 October as set by law; the scan raises it as "Noticed"; and `lateStage`, once minutes of 10 December are placed, counts it late, 1 of 1. With a testimony that states 15 January 2027, the event's `when` is still 1 October and the minutes are still overdue since 11 October. The builder's own case does the first of these and asserts that a due date is answered.
- **Breaks:** `0sqc31` ("A postponed meeting owes none on its old date: until its new date is known, what is timed from it is undetermined, and nothing of it is overdue") and `jh23xx` ("postponed with no new date known, is undetermined ... never as late"). A status says that there is a new date, not that it is held. Treat `rescheduled` as put off until the event's when is a day other than the one it held when it was put off, in the one place all four readers ask.

### V2 (defect) The feed of what came overdue tells the day that only a hidden document states
- **Where:** `time/src/scan.ts:100-109` (`fromStands`), `overdueRaisedRun`.
- **What:** `derivation.fromWhen` and `due` are kept as the scheduler saw them. The check asks only whether the call may see a when of the event now, and compares the two days only where the status is `rescheduled`. When the event has since been given another governing attestation, the call is shown the old day, which came from a document it may not see.
- **Evidence:** an event held from a dated fact of a hidden document, 1 October, and raised: Bo's feed is empty. Ann then attests it from an open document, 5 October, and makes that govern. Bo's `readEvent` gives 5 October and one attestation; his feed now gives `fromWhen` 1 October, due 11 October. The weakness is older than this change, but the change rewrote this check and its words.
- **Breaks:** `p80hn5`, `8vc2p7`. Leave out whatever was not derived from the when the call sees now, whatever the status.

### V3 (defect) What was raised on a day since corrected still stands
- **Where:** as V2, `time/src/scan.ts:108`.
- **What:** the comparison of days is skipped unless the status is `rescheduled`, so an event whose date was corrected, or moved by a source's re-import, with its status left as `scheduled` or none keeps its old "overdue" in the feed, beside the new one.
- **Evidence:** the probe of V2: the event holds 5 October, and the feed says it is overdue counted from 1 October.
- **Breaks:** `m5d9k3` (a stage is timed from the event's own date) and `v0nj5a`; and the comment on `fromStands`, which promises "nor on the old day of one held on another". The same one-line cure as V2.

### V4 (defect) A meeting moved to a day with the same due date is never raised again
- **Where:** `time/src/tables.ts:337` (`UNIQUE (progression, entity, stage, due)`) with `time/src/scan.ts` `scanOnce` (`ON CONFLICT DO NOTHING`) and the new filter in `fromStands`.
- **What:** a row is unique by its due date, not by the item and day it was counted from. The new filter hides the row of the old day, and the scan cannot write the new one, since it has the same due. Before this change the old row was still shown.
- **Evidence:** minutes due 5 business days after; a meeting of Saturday 31 October raised, due 6 November; moved to Sunday 1 November and marked `rescheduled`; scanned on a later day. The instance reads `overdue`, due 6 November; the feed is empty, and stays so. By reading, the same follows where one of two meetings in a stage is put off and the other gives the same due.
- **Breaks:** `5wvpvb`, `kgagp5`, and `overdueRaised`'s promise to answer what the scan raised. What makes a row one must include `from` and `fromWhen`; that is a table change, with its migration (`h6t7f0`).

### V5 (defect) A search names the member who drew a date for a hidden finding
- **Where:** `time/src/searched.ts:362` (field and shown part `by`) and 438 (`recordedAtIn`); the author is the row's first, `time/src/dated-facts.ts` (`holdFacts`).
- **What:** a date is now seen by whoever sees the document, and with it, in every search and "find in this", who first drew it and the instant. `drawnFor` hides the finding, while `by` tells who was looking, at which passage and when; and `by` can be searched on, so all that a member drew can be listed.
- **Evidence:** Ann draws a date for a finding of a hidden project; Bo, asking `by = ann` on the document, is given the date with `by: ann` and `recorded: 2026-12-21T17:30:00.250Z`. Until this change he was given nothing.
- **Breaks:** `2x4bv8` ("What is withheld from outsiders is the fact that the project looked: the attribution ... and anything that would let a member infer the project"), and `f49wsh`'s last sentence. Item 325 (e) accepts only that "a date's presence tells that somebody cited or asked for that part". Tell `by` and `recorded` from the first row of `DRAWN_FOR` the call may see, as an event's are told from its first attestation in sight; undetermined where it sees none.

### V6 (defect) A withheld source's document still tells the time it came in, by its attestations
- **Where:** `case-document/contract.ts` (`Attestation`: `by: "project"` and `by: "member"`, each with `at: Instant`; `Material`'s withheld branch takes `Attestation[]` unchanged); `case-document/src/document-shape.ts` (`documentFields`); printed by `case-document/src/content.ts` (`attestation`) and accepted in a sentence by `case-document/src/evidence.ts` (`caseEvidence`).
- **What:** custody was cut to the day "whoever made it, the time of a hop there can tell when the source's material came in". The attestations beside it keep instants, and the page prints "Held in the project's record since {at}" and "Attested by {credit}, at {at}". For material handed straight to a member that first instant may be when it came in.
- **Evidence:** the package's own `everyForm` holds such a document, with a custody by the day and a member's attestation by the instant, and the shape accepts it. No shape, check or test refuses it.
- **Breaks:** `bas156` ("the day it came in, never the time") and `UnnamedSource`'s own promise, "The day is all a case tells of when". State the member's and the project's by the day where the source is withheld; a timestamp authority's and an archive's instants are in what they signed, so the contract must say what they tell and that a case may leave them out.

## Gaps

### V7 (gap) What a proposal was made for is told to everyone who sees the document
- **Where:** `time/src/dated-facts.ts` (`drawnForSeen`: a `proposal` row is answered with no question of sight, and the comment above it); `DrawnFor` in `time/contract.ts`.
- **What:** the comment says that a proposal "names nothing but the document's own passage". A proposal also holds the `request` it answers (`OpenProposal.request`), which may be one asked in a hidden project. The contract says that `drawnFor` is "each thing it was drawn for that the call may see"; here nothing is asked. A caller who read the open proposal, with its request, can now join the two for good. By `openTimeProposals` the request was already told, which should be judged with this.
- **Evidence:** the branch `Number(row.proposal) === 1 ? { proposal: ... }` comes before any `sees`. The one test, `proposals.cases.ts`, reads it as Ann alone; no case reads one as a member who may not see the request.
- **Breaks:** `f49wsh`: told only "to a caller who may see that citation or request". Answer it where the proposal has no request, or one the call may see.

### V8 (gap) The page does not say "an unnamed source" where there is no receipt
- **Where:** `case-document/src/content.ts` (`sourceLines`, the withheld branch); `case-document/src/words.ts:242` and `label.receipt`.
- **What:** the words "an unnamed source" stand only in the line of a receipt. A source who came another way has no receipts, and then the page says only "Source: Withheld: {reason}".
- **Evidence:** the materials section for `receipts: []`, which the contract allows and two tests use.
- **Breaks:** `yt47r5` ("a case shows 'an unnamed source'") and `bas156` ("otherwise 'an unnamed source'").

### V9 (gap) The published specification of the format now describes another shape
- **Where:** `packages/tool/case-checker/src/specification.ts:154` (`custody` as `{who, did, at}`) and 156 (`source` "withheld as above", with no `receipts`). Another worker's package: for the coordinator.
- **What:** a reader who follows it refuses a valid case, or writes one `readCaseDocument` refuses. The builder's report names it too; it must merge with this change or before any case is published.
- **Breaks:** `ndm7nh`.

### V10 (gap) The tests miss what the change turns on
- **Where:** `time/test/workers/scan.cases.ts`, `reads.cases.ts`, `proposals.cases.ts`, `due.cases.ts`.
- **What:** none shows the feed after a governing date changes with no change of status (V2, V3), the same due after a move (V4), what a search tells of who drew a date (V5: the case reads only counts, though its name says it tells "nothing of the finding"), a proposal read by another member (V7), or `rescheduled` with and without a new date in an instance and in the measure (V1). The one assertion on `rescheduled` in `due.cases.ts` has the comment "Held on another day after all", while the event holds its first day.
- **Breaks:** `c5whws`, `gjgwft`.

## Found sound

The grades of a person fact and of a contract's record, and both searches by grade (`3h8fv8`, `c5jc81`); `setKind` under the call's sight; a date drawn for a hidden finding read, cited, searched and marked stale by whoever sees its document, with the finding's id left out (`f49wsh`); a status corrected bringing back what was raised; canceled and postponed left out of the feed; receipts refused with a time or a day that is none. No state between requests, no promise lost and no clock or randomness taken from outside in the changed code; no old ids, open work or foreign SQL. The format staying version 1 breaks nothing: no case has been published in it. `substrate/norms`' row of the table was changed by another branch and is not judged here.
