# w10-orders-beneath: account of both writers

Branch claude/w10-orders-beneath, pushed at 9b9f382e7 (from origin/main 2b1a12205; main has moved since, not merged in). No pull request. `pnpm check` of the five packages together, once: 53 tasks, 0 failed. tools/world-published type-checks; tools/world-docket lost one line (`leftVisible: []`) and was not type-checked, since its ground includes packages this branch leaves broken. Biome is clean.

## Done
- **Court orders and whole-edition deletion (734).** slice/case-facts: `OrderRef`. slice/case-document: `WithheldByOrder`, `orderedWords`, a previous edition stated as deleted, and their words. slice/case-judging: its lines and the two tests on `mtb4xp`. slice/public-docket: the entries `court_order` and `deletion`, the stamps `ordered` and `deleted`, src/orders.ts, reach.ts, words.ts, the tables `holds`, `ends`, `reach`, `words`. slice/publication: src/reach.ts (what a destroyed document needs is now src/stated.ts), words.ts, paths.ts, the table `words`, the consumer `late-archives`, everything withheld or shown as deleted, orders.cases.ts.
- **A home left visible (756).** `LeftVisible` and `leftVisible` out of the format, its words, checks and tests, and out of both worlds.
- **What must stay** was walked by the page's list and stands; the unit's page says where each is, under "Met".
- Contracts in bytes: publication 75,690 (was 86,424), public-docket 67,872, case-facts 79,285, case-document 73,648, case-judging 62,262.
- Today's slice/docket was not opened. By accident one grep over all contracts printed line 1829 of its contract (part 2); nothing was taken from it.

## Contract changes and who must act
docs/engineering/slices/port/owed/w10-orders-beneath.md, "Must act", item by item with file and line; `canon merged --dry-run` reads every line. New from part 2, beyond the task's list:
- `PublishedEdition.document` is `{ text, document, signature }`, without `shown`; `ShownDocument` is gone.
- `file_deleted` names the entry by `by`, not `order` (as `RefusalDetail` of public-docket does).
- `PublishedCase.title` and `FindingPublished.claim` are never `null`.
- `withheld` is gone from `Naming`; `whereIs`, `readPublishedFile` and `publishedFileSize` no longer refuse `file_withheld`; `signaturesOf`, `editionAsSigned`, `caseFileOf` and `linkPublished` no longer refuse `edition_deleted`.
- `ui/entry` (src/front.ts:143, 148) is touched and court-orders.md doesn't name it.
- `sealing` of tools/world-published is gone; its users are listed on the page under "Owed by others".

## For the units after
- What still speaks of orders or has `leftVisible` in slice/import is listed line by line on the page; nothing there was changed.
- app/plane, edge/words, ui/*, slice/public-read, slice/case-drafts, slice/review-copies, slice/network, slice/question-keeping and tool/case-checker use what went, so they are expected not to type-check on this branch until their units are in (not run).
- canon keys: the generated key lists are as they were; the six rules are cited nowhere in the five packages or the two worlds.

## Notices met, for description.md
case-facts nk9v8h8fs nkbsefffz ns23mdbj0 nwygsmhfd; case-document n2c034cax nypdmexcm; case-judging n9svzndk9 n7aqs4ssz n8jb54py3 ng7bjf55w nhvjbqsyj; publication nh4r66rgp nmygrn1cj nn0bvdwv0 (it lost src/words.ts's line; the other places cite the entries and still hold). nmxmxjvns, ndf9z1xxs and ng4amgxdf no longer show as open on slice/public-docket.

## Technical decisions, each with its tradeoff
1. `bytes_unknown` stays: whether a sealed document's bytes were deleted as unlawful can't be told either. Tradeoff: one the team holds no more can't be published anew, as before.
2. `DeletionGround` and `ground` stay with one value, in the signed entry, the stamps and publication's `deletions` table, since a reader is told it and the papers use it. Tradeoff: a field of one value.
3. An order named in a refusal became `by`. Tradeoff: edge/words and the readers follow.
4. `OtherForm` lost `part` and `entries`, `EntryForeseen` lost `reaches` and `entries`: always empty for a deletion.
5. A stamp's row keeps `entry` alone: only an order stamped another case's edition.
6. `shown` went with `ShownDocument` rather than staying a tag of one value. Tradeoff: each reader changes a line it would have had to open anyway.
7. The consumer `deleted-editions` is `deleted-documents` now, and the `deletions` table lost `case_id`, `edition` and the order's columns. Tradeoff: none installed, so it changes in place.
8. No text of publication can be destroyed any more, so `PUBLICATION_READINGS.accounts` answers nothing, as the docket's does.
9. A finding's text is still judged by `barsOver` beside the files: it can have the bytes of a deleted document. Tradeoff: a rare case, kept as built.
10. found/calc, found/passages are development dependencies of publication now, found/civil-time none.
11. Tests: dropped with their promise were orders.cases.ts, nine cases of deletion.cases.ts, three of documents.cases.ts and one of case-files.cases.ts. Seven others that used an order reach the same by a document unlawful to hold: a hold standing, both forms and an archive, two cases sharing a file, `removedFrom`, a failing bucket, a copy put back, foreseeing.

Possible questions for Bob: none. Flaws found and left: none.
