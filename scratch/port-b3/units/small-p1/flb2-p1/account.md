WAITS: (1) for `ndy655zg6`, a flaw this unit raised on kernel/record (`HistoryExpunging`, `Revising`): nothing there can follow a letter that stays, so substrate/contracts can hide what it read in the old file and can't yet remove it. (2) for a decision on what is told where a fact is gone (below).

Branch claude/sm-b3-p1, pushed, on claude/sm-b3-k (7ed30e8f4). `pnpm check` of the three packages and biome pass. No pull request. What is left, in full: /tmp/claude-0/s/621068003472/scratchpad/p19/small-p1/flb2-p1/left.md; the page: docs/engineering/slices/port/owed/flb2-p1.md.

**First: places where a fact is gone and nothing is told.** The hiding is built; what is told there is not decided. As for an expunged document, nothing is told of: a proceeding's caption, number and description (judgments); a recurrence and its expected meetings, and a progression's place in a search (calendar); a contract's passages, clauses and requirements, `clauseAt`, a subcontract's join, and the contract's place in a search (contracts). A definition's basis, a period's bound and a bundle's files read withheld, with no reason.
- The ground can't be told: `originalsOf` says that the act was another document's and is told to no reader. The day can.
- One thing changes for whoever may not see the letter: a facet's number and description, which they were shown, read empty.

## Done
- judgments, calendar: `files: true`. What was read in the old file is hidden at once in every read, removed by the act it followed, and kept from readers while a hold keeps the rows; what is read in the copy stays. One exception: an event's day in calendar, with what was raised by it, is hidden and goes only once substrate/time hides it (the next unit; below). `gaveWay` is told by `judgmentsExpungedUnderHold` and `calendarExpungedUnderHold`; app/plane needed no change.
- contracts: hidden at once in every read, the bundle's own files among them. Still `files: false`; joins have a new column `made_at`.
- All three: an act compares the version judged with the live one in the turn it writes, and judges again where it moved. No refusal is added, and no version or digest is kept (item 925).
- Tests: one walk of the states in each package. The one in contracts covers hidden, held and read again, not removed. The list of tables in the start test of judgments names `gave_way` now.

## Contract changes, all comments; none must act
- judgments: `judgmentsFollowExpunged`, `ProceedingFacet`.
- calendar: `startCalendar`, `DefinitionBasis`, `progressionOf`, `dueDate`, `calendarExpungedUnderHold`, `CalendarExpungedDespiteHold`. `progressionOf` (slice/action, slice/action-dates) now withholds a basis read in the old file; the shape is as it was.
- contracts: `TermsVersion`, `PeriodBound`.

## Notices
- Met: `nyqcncy6a`. calendar already did as `9nx9n3` says: `dueDateRun` in src/due.ts gives `found/civil-time`'s answer whole, and a stage is overdue only past the last day (`latestOf`, src/progressions.ts). `dueDate`'s comment was out of date, and is mended with the cite.
- Raised: `ndy655zg6`. substrate/norms, the next unit, needs it too, for its bundles.
- The three packages' part of `nyvvgkc2t`: judgments whole, calendar but for an event's day, contracts in part.
- flb2-k.md still says that judgments and calendar must act; those lines are to come out before the merge, or it raises notices that are met.

## Decided (technical), each with its tradeoff
- calendar, the point the design left open: each event's day keeps when a scan first read it (`Anchor.read`), not the row, since a later row may repeat an earlier day. Tradeoff: one more instant for each event in each row.
- That needs no new item of substrate/time, but two promises from the next unit: from the moment a file gives way its reads give nothing read in the old one, and `seenOrGone` answers of such an attestation as of one whose document was purged. Without the first, an old day stays in `overdue_raised`. calendar's test can't show that yet, so it gives the event another day from the copy.
- contracts: a clause goes by when its version was held. Tradeoff: the copy's text is held as a next version, which must name an amending document, and there is none but the letter itself.
- contracts: a join that doesn't say when it was made counts as read before.
- judgments: the hold on the record comes by `judgmentsFollowExpunged`. Tradeoff: a facet with a caption read before that call throws.

## Possible question for Bob
What does a member who may see the letter read where a fact was taken out? *Context:* the letter itself says that a passage was removed, and the day; these pages say nothing. *Options:* (a) nothing, as today for an expunged document: simplest, and a member can't tell a removed fact from one never entered; (b) "something read from this letter was removed on <day>", to whoever may see the letter, and the same for an expunged document: one more field in five packages, their words and screens. *Recommended:* (b). Neither is built as an answer: the code does as (a) until it is decided.
