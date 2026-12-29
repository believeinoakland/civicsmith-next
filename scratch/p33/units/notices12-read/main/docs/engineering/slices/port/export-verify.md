# `slice/export`: blind verification

22 December 2026, commit `bfe0eae` on `claude/s-export`. Judged against the canon, the contracts and the standards alone; the builder's report was not read. The package's tests were not run; each probe was new. Paths are from the repository's root.

3 defects, 8 gaps, 1 on the standards. V1 and V2 matter most.

Found sound: every op that takes something out admits the operator's class alone, and the log an administrator's session alone; an export is logged before a page leaves, and a rendering in the same transaction that hands it over; a table marked never is named with no rows, count, marker or removal told of it; a page altered, moved to another place or missing from its sequence is found; an expunging or a purge has the table taken again from its first page and drops the manifest; a purge of the whole store ends the export; what an awaited file read finds is judged again before it is written down; no state is kept between requests, and the clock is passed in; citation titles are current; no old ids, open-work marks or foreign SQL; the formatter passes.

## V1 (defect) `packages/slice/export/src/take.ts:97`

A file told as removed, and so destroyed by the holder, is said to be taken already when a row names it again. `keepNaming` sets `named = 1` on the old row of `FILES` and keeps its `done`, `next` and `size`. `exportFiles` then answers `next: null, removed: false`, `exportProgress` counts it as taken, and `makeManifest` lists it as held whole. The copy does not hold it, and nothing but the check says so. A holder that seals without checking has a manifest naming bytes it was told to destroy.

*Evidence.* Probe: take all; expunge the version naming a file; retake (the file is `removed`, and the holder destroys it); write a new version naming the same file; retake. `next: null, removed: false`, 5 named and 5 taken, a manifest is made, and `verifyExport` finds `file_missing`.

*Breaks.* `p3qz7g`; contract `exportFiles` (what the copy holds of a removed file is to be destroyed; `next` is `null` when it has been taken to its end).

## V2 (gap) `packages/slice/export/src/files.ts:108`

A file whose only naming row has just been expunged is still handed over, even when it is asked for the first time after the expunging. `takeFileRun` never reads the removals (`markRemoved`), though `exportProgress` already tells the table as `removed`. The contract says only that the holder is told once the table is taken again; it does not say the bytes may leave meanwhile.

*Evidence.* Probe: take the table, expunge the row as unlawful to hold, then `takeFile` at 0. `exportProgress` tells `version` removed, and the call answers the letter's bytes.

*Breaks.* `pz0s2d`; contract `takeFile` (only a file a carried row names).

## V3 (defect) `packages/slice/export/src/verify.ts:425`

The checker takes the sender's word for how many rows could not be read. `countsOf` adds up each entry's `unread`, and nothing compares it with the rows the checker's own readings could not read. A false figure passes, and is given back in a verified verdict as a count.

*Evidence.* Probe: an honest copy whose `audit` page entry claims `unread: 5` with no unreadable row. Verdict `verified`, `rowsUnread: 5`.

*Breaks.* `hv0erp` (trusts nothing the sending copy asserts); contract `verifyExport`, `PageEntry.unread`.

## V4 (gap) `packages/slice/export/src/verify.ts:255`

A row repeated is not noticed, and neither is one that was passed over. The manifest states each table's key, but the check never holds rows to it. Where a row's key changes while the table is being taken, the copy holds the row twice, or not at all, and is still verified. The contract says the check finds what is torn before sealing; for a table whose readings say nothing, it cannot.

*Evidence.* Probe on a hand-written copy: one row on two pages, and one row twice in a page: `verified`. Probe on a real export of 1,500 rows: after page 0, one row's key moves from 1400 to 1 and another's from 20 to 9000. The copy lacks the first and holds the second twice; verdict `verified`. A row passed over cannot be seen by the check; the contract should say so.

*Breaks.* `p3qz7g`, `hv0erp`; contract `beginExport` (what that tears the check finds).

## V5 (gap) `packages/slice/export/src/render-people.ts:61`

A line's title is rendered as the document words it, so a home address or phone number in one goes out. It is in `lineTold` for every line, in FollowTheMoney's `summary` or `relationship` (`render-ftm.ts:152`, `:160`) and in Popolo's `label` (`render-others.ts:161`). Parties, places and purchases in a document's words are withheld for this very reason; titles are neither withheld nor said to be a risk.

*Evidence.* Probe: a `holds` line titled "Tenant, 12 Elm Row, tel. 555-0100". Both renderings of people hold the address and the number, with `withheld` empty.

*Breaks.* `wj58gn`, `vkn739`; contract `takeRendering` (no home address or phone number is rendered). Whether a title is to be left out or its risk stated may be a question for architecture.

## V6 (defect) `packages/slice/export/src/verify.ts:346`

A file listed twice is reported at the wrong place. The finding is `part_fault`, whose `index` is a part's number everywhere else, but here it is the file's position among all the files. A holder told to look at that part looks at one that is sound, or at one that does not exist.

*Evidence.* Probe: a manifest listing its last file twice gives `part_fault` at `index: 4`; the position is that of the file, not of its part. The test (`test/verify.test.ts`, "a file listed twice") checks the code alone.

*Breaks.* Contract `CheckPlace`, `PartFault`.

## V7 (gap) `packages/slice/export/src/verify.ts:349`

A file the manifest lists and no row names passes unremarked. The check goes from rows to files and never back, so a file that only a withheld row names, such as a photograph of a giver, could travel and the check would verify the copy. The sender does not do this today; the receiver could not tell if it did. The contract has no code for it.

*Evidence.* Probe: a copy with one more file, named by no row: `verified`, no remark.

*Breaks.* `xvmk0h`, `hv0erp`; contract `takeFile` (one named only by rows that never leave does not travel). It needs a contract change: a finding or remark code, given only where every row was read.

## V8 (gap) `packages/slice/export/src/render.ts:115`

Nothing tells the holder that a rendering already taken holds a record expunged or purged since. Tables, markers and files are told; the renderings, which state the same names and events in full, are not, and the contract is silent.

*Evidence.* By reading: `exportProgress` answers tables, markers and files alone, and `RENDERINGS` keeps only the format and when it was first rendered.

*Breaks.* `pz0s2d`. A sentence in the contract, or a mark on the formats rendered before a removal, would settle it.

## V9 (gap) `packages/slice/export/src/manifest.ts:121`

When a table's class becomes `never`, or a table is declared no more, while an export is being taken, the pages already handed over are forgotten in silence. The holder is told of the files those rows named, but not that the pages are to be destroyed: the table is simply gone from `exportProgress`, and the check never looks at a page the manifest does not list. Rows that may no longer leave stay in the copy.

*Evidence.* By reading `forgetUncarried` and `exportProgressRun`; the case "a table declared while an export is taken…" asserts that the table is absent from progress, and nothing about its pages.

*Breaks.* `j69h1r`; contract `exportProgress`.

## V10 (gap) `packages/slice/export/src/render.ts:93`

A position no answer gave can make `takeRendering` throw instead of refusing `position_unknown`. The digest in a position is no secret, as `state.ts:149` says, so one made for other text passes `positionOf` and is then given to `JSON.parse` unjudged. `exportLog` in the same way reads a position that is no number as one with nothing after it.

*Evidence.* Probe: the position made for the text `x`: `SyntaxError: Unexpected token 'x'`.

*Breaks.* `19f91f`, `z4kz1j` (data from outside is checked where it enters); contract `PositionUnknown`.

## V11 (gap) `packages/slice/export/test/workers/taking.cases.ts`

Contract promises no test shows:

- `takeMarkers` refusing `page_out_of_order` (a probe shows that it does).
- `startExport` refusing `op_name_taken` or `op_not_owned`.
- A file named again after it was told as removed (V1), and one asked after its row was expunged (V2).
- `changed_since` for a table whose class or key changed after completion (`take.ts:241`).
- `arguments_malformed` for `takePage`, `takeFile`, `exportFiles`, `makeManifest`, `completeExport`, `manifestPart` and `takeRendering`.
- A page entry's `unread` against what the checker reads (V3).

*Breaks.* `gjgwft`; the contract items named.

## V12 (standard) `packages/slice/export/contract.ts:118`

`ExportStart` asks for `randomness`, and nothing in `src/` uses it: the store allocates the export's id with its own. The composition root must supply something that does nothing. Doc comments at lines 434, 822 and 824 also run past the 120 columns the rest of the file keeps, left so by an edit.

*Breaks.* `xh1y8s` (the doc comment says what the item takes it for: "the clock and randomness").
