# w10-orders-beneath: left by writer 1 for writer 2

(Both writers are done; account.md in this folder says it all.)

Done, committed and pushed: points (a), (b) and (g) for case-facts, case-document, case-judging, public-docket. Their
test files pass (public-docket 28 with its workers cases, case-document 86, case-judging 116, case-facts 24) and they
type-check. `pnpm check` of the five is yours, once each. Yours: (c), (e), the rest of (g), (d) and (f) of all.

## What slice/public-docket is now (its contract is 67 KB)
- src/orders.ts, reach.ts, words.ts are gone; `src/standing.ts` holds `editionStanding`, `deletionsOf`, `copyDeletedBy`.
- Tables: texts, entries, stamps (case_id, edition, entry, stamp, material, at), let_in, bytes, signing_keys, put_back,
  numbers. `holds`, `ends`, `reach`, `words` went whole: a document unlawful to hold needs none of them.
- `EditionsAsked`, your slot: no `reached`; `whatChanged` answers `readonly string[] | null` (the format was for the words
  of orders); `documentsStated` takes `materials` or `documents`, no `{ at, path }`. `carrying`, `documentFiles`,
  `askFile`, `isGoing`, `written`, `caseHeld` as they were.
- `deletionsOf` answers the list `{ material, by }[]` itself. `EditionStanding` = newest, withdrawn, stamps.
  `Stamp`: `withdrawn` | `document_deleted`, `reason` always words. `EntryFile` has no `withheld`.
- `ActBrings` = documents, files. `barsOver` answers `material_unlawful` or `bytes_unknown`.
- `RefusalDetail` = finding, file, `by` (the entry that deleted; it was `order`). `part` and `at` are gone.
- `DeletionPlaced`: `document` | `copy`. `EntryMove`: `withdrawn`, `document_deleted`, `entry_placed`.
- `withholdArchives` is gone: your consumer `late-archives` (src/slot.ts) goes with it, and its dependency if unused.
- `publicDocketRebuild` has no tables and is done in one call; test/workers/rebuilt.cases.ts:122 of publication names
  the docket's table `words`.
- It no longer depends on slice/case-document and slice/case-judging (package.json, tsconfig.json, lockfile).

## The format
- `PreviousEdition` has one form, all words. An edition whose predecessor had an order or was deleted has no other way.
- `leftVisible`, `LeftVisible`, `OrderRef`, `WithheldByOrder`, `orderedWords` and four fixed words are gone.
- "copy.covered.home_address" lost "unless it says that it does and why".

## For publication (looked at, not touched)
- src/words.ts: `wordsDigest` and `wordsOfDocument` are used by publish.ts, judge.ts (`words` of ActBrings) and reach.ts,
  all for orders: nothing of a document unlawful to hold needs them now, so the table and its digests go whole, with
  `materials[].leftVisible[].reason`. What item 800 put in that table goes with it, and only that.
- `deletePublishedFile` of kernel/store takes an order as ground too: leave it, give it the one that is left.
- `pnpm run typecheck` in the package lists every place (60 and more errors on this branch now).
- In /tmp/claude-0/s/053059964164/scratchpad/p18/wave10-pieces/w10-orders-beneath: ed.py (exact replace helpers) and w.py (rewraps only comment lines this branch
  made longer than 120; it leaves main's as they are, since a reflowed comment raises notices).

## The page: docs/engineering/slices/port/owed/w10-orders-beneath.md
Written for the four; add publication's items under "Must act" (`canon merged --dry-run` lists them; `withheld` on
`editionsNaming`, `whereIs` and the reads of a file each by name), its row under "Met", and the walk of (d). Of (d) in my
packages: `sameDocuments`, `keepBytes`, `barsOver`, `unlawfulOver`, `letInAgain` stand (src/documents.ts); the numbers
(src/numbers.ts) as built; `withdrawal`, `response_withdrawn`, `document_deletion`, `copy_deletion` (src/entry-format.ts,
src/judge.ts, src/placing.ts); `home_details_unchecked` and `HomeDetail` (case-judging, case-facts).

## Notices met, for description.md
case-facts: nk9v8h8fs nkbsefffz ns23mdbj0 nwygsmhfd. case-document: n2c034cax nypdmexcm. case-judging: n9svzndk9
n7aqs4ssz n8jb54py3 ng7bjf55w nhvjbqsyj. slice/publication's, open and yours: nh4r66rgp nmygrn1cj nn0bvdwv0.
On slice/public-docket `canon notices` shows none open today, so nmxmxjvns, ndf9z1xxs, ng4amgxdf are closed or renamed.

## Technical decisions, each with its tradeoff
1. `bytes_unknown` stays, though it was written for orders: whether the bytes were deleted as unlawful can't be told
   either (`xxcn1b`). Tradeoff: a sealed document the team holds no more can't be published anew, as before.
2. `DeletionGround` stays a type with one arm, and `ground` stays in the signed entry and in `entries`: a reader is told
   it, and the papers of the three docket packages and of the import use it. Tradeoff: a field of one value.
3. `RefusalDetail.order` became `by`, since no order is left to name. Tradeoff: edge/words and the readers follow.
4. `OtherForm` lost `part` and `entries`, `EntryForeseen` lost `reaches` and `entries`: always null or empty for a
   deletion. slice/docket-signing's paper takes the types by name and reads neither.
5. A stamp's row keeps `entry` alone: only an order stamped an edition of another case.
6. Two stale titles (`e2accy`) are rewritten in the contracts of case-document and case-judging.

Questions for Bob: none.
