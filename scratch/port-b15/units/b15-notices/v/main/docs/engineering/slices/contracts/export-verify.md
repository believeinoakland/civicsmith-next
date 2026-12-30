# `slice/export`: blind verification of its contract

Judged against `r8305x`, every entry of `z5v5c4`, the entries `contract.ts` cites, the contracts of its dependencies (and `kernel/store`'s and `kernel/record`'s tables, for whether a promise can be kept), and the four standards groups. The package has no `src/` and no test, as a contract round allows, so no finding is about untested code. No test was run. `contract.ts` is `packages/slice/export/contract.ts`; `export.md` is `docs/engineering/slices/contracts/export.md`. Every finding is from reading unless it says it was probed.

What held: the operator's class alone for every op that hands something over, an administrator refused before arguments are read; the log written at the beginning; a never-exported table stated without key, count or marker; every citation's title matches the canon.

## Defects

**V1, defect. The copy can only be checked once nothing in it can be mended.** `contract.ts:411-425, 169, 269, 623-640`. `verifyExport` needs the manifest, which exists only after `completeExport`; after that `takePage` answers only what the manifest already fingerprints, else `changed_since`. The reading is not held still (`:214-216`), so an honest export of a working team can seal a gap (`export.md`, "a version added during the reading can be missed behind it"), and `completeExport` has no code for one. The check then says `not_verified`, and the only way on is a new export: every page and every file again, with the same chance of a gap. A busy team may never finish.
Breaks: `k0cnxx`, `hv0erp`, `p3qz7g` (resumed alone). Let what was taken be checked before it is sealed, or let `completeExport` name the tables to take again.

**V2, defect. A table the sender calls never-exported, and leaves out, verifies.** `contract.ts:623-628, 558-560`. `CheckGiven.expects` holds scope, owner and table, and no class and no `carried`. A manifest that states `versions` as `carried: "none"` or as `carried: "rule"`, with no page of it, meets every check: the table is stated, no page of it is listed, the counts agree. The rows are gone and the verdict can be `verified`, since rows never read name nothing.
Breaks: `hv0erp` (trusts nothing the sending copy asserts), `j69h1r` (never omitted silently). `expects` must carry the class and whether the table is derived, with a finding for a difference.

**V3, defect. An expunging during an export says nothing of the files already handed over.** `contract.ts:343-345, 313-329, 411-414`. `PartProgress.removed` is of a table or a scope's markers. Where the expunged row named a captured file already taken, no answer says that file is to be destroyed, whether `exportFiles` and the manifest still list it, or whether the export's own record of its digest goes. The file is usually the material unlawful to hold.
Breaks: `pz0s2d`, `2tmbhk`. `export.md:23` speaks of pages only.

**V4, defect. The order promised cannot be known.** `contract.ts:214` ("Tables are taken in the order answered, so that what a row names is read after it"). Nothing this package is given says which table names what: `RowReader` is a function, `OwnerReadings` states no order, and `exportTables` answers "in the order declared", scope by scope. Nor is the order kept: `takePage` has no refusal for a table taken before its turn (`page_out_of_order` is of pages in one table).
Breaks: the contract's own promise; a wrong order gives the false gaps of V1.

**V5, defect. After the beginning, a package without readings no longer stops an export.** `contract.ts:143-147, 156, 222-227, 269-279, 418-423`. `readings_unready` is refused by `beginExport` alone. An export runs up to 14 days, over restarts and new versions, and `completeExport` takes in "a table declared since the export began". If that table's package has no readings, its rows' files are never listed and the manifest is sealed without them. Likewise a row whose reader answers `null` (`:113-115`) while it is taken: no answer says so to the taker, and it is found only by the check, after sealing (V1).
Breaks: `j69h1r`, `r8305x` (named rather than left out in silence).

## Gaps

**V6, gap. A table with no reader is taken to name nothing, in silence.** `contract.ts:122-141`. "A table left out names nothing", and `readingsMissing` looks only at packages. An owner that adds a table, or misspells one in `tables` (keyed by plain text), registers without a refusal; its files are left out of the export, and the check, which uses the same readings, agrees. Each table whose rows travel should be stated, one that names nothing included, and an unknown name refused.
Breaks: `j69h1r`.

**V7, gap. Markers go stale and the contract does not say so.** `contract.ts:343-345, 411-414`. For a scope's markers, `removed` ("an expunging has since removed a row of it") has no meaning. If a row is expunged after the markers' last page was taken, `completeExport` asks for the table again and not for the markers. Taken so, the row is absent and no marker stands for it, which the check reports as `history_broken` or `text_missing`.
Breaks: `pz0s2d` (a marker travels in its place).

**V8, gap. The purge of one bundle during an export is not covered.** `contract.ts:159-160`. Only a purge of the whole store ends one. A one-bundle purge leaves no marker and is not told to other packages by the store; pages already taken keep the purged rows, and tables taken afterwards lack them, so the check finds a broken history that no marker accounts for, and the holder is not told to destroy anything.
Breaks: `0c6kn6`; the contract's `history_broken` and `text_missing` allow for markers only.

**V9, gap. "Verified" does not say what was not checked.** `contract.ts:597-618, 622, 626-627, 635`. With `fingerprint: null` the copy may have been altered throughout and resealed (a table's last page dropped, say, with its counts), and with `expects: null` a whole table may be missing. Both answer plain `verified`; only a doc comment says less was shown. The verdict should state both, or be a remark.
Breaks: `hv0erp`.

**V10, gap. A page does not carry its table's class.** `contract.ts:232-241, 490-500`. `kernel/store` promises that the class "marks every row", and that administrators' rows "travel marked for administrators alone". Here the class stands in the manifest only: neither `PageEntry`, nor the page's body, nor what `readPage` answers has it, though a page is fetched and read alone.
Breaks: `j69h1r` (by its export class), `p3qz7g`.

**V11, gap. A rendering leaves things out without saying so.** `contract.ts:682-688`. "A field the record does not hold is left out", and so is a party or place held only in a document's words, and every parcel. A reader cannot tell a payee withheld from one the source never stated, a difference the money dimension keeps. Nothing in the item, the body or `RenderingPart` says that something was withheld.
Breaks: `r8305x` (named rather than left out in silence), `6cneqw`. State it in the part's extension field, by code, without the value.

**V12, gap. The id ledger asked of `kernel/store` would tell of what never leaves.** `export.md:39`. The ledger holds every issued id, those of never-exported rows among them, so stating it in an export gives their number and their ids, against `contract.ts:199-200` and D5. The request must exclude them, or ask only for what stops an id being issued again.
Breaks: `xvmk0h`, `j69h1r`.

**V13, gap. The log's counts are written and never answered.** `contract.ts:411-412` says the manifest's counts are written in the log; `ExportLogEntry.completed` (`:449`) has the instant and the fingerprint only, and `taken` has no markers and no absent files. Administrators cannot read what the log is said to hold.
Breaks: `pg8wrt`; the contract's own promise.

**V14, gap. Refusals without a code or a fixed meaning.**
- `contract.ts:321, 324-329`: "Ranges are taken in order", and no code is for one that is not. `range_malformed` is the store's, with another meaning.
- `:333`, `exportLog` (`:456`) and `:693`: `position_malformed` is imported from the store, where it means "not one a page of that table answered". Here it is of a list, a log and a rendering.
- `:601-602`: `total` "counts what was found past those listed": all that was found, or only the excess?
- `:513-522, 633-634`: `verifyExport` "never throws for what a copy holds", and does not say what follows when a read of the copy fails. Missing and unreadable for now differ.
- `:613-617`: a copy not verified loses its remarks.
Breaks: `xh1y8s`, `19f91f`.

**V15, gap. A completed export's manifest cannot be fetched after its end.** `contract.ts:159-160, 427-432`. `manifestPart` refuses `export_ended`, for a completed export too. One completed late on the last day, or whose answer was lost, leaves a holder with every page and no manifest, though handing over a part of it takes nothing more from the record.
Breaks: `hv0erp`, `p3qz7g` (resumed). Not listed in `export.md`.

**V16, gap. Exactness is promised beyond what the store gives.** `contract.ts:491-494` ("each is read back as it was stored"). `kernel/store` returns no bigint and refuses to bind one past the safe integers or a number that is not finite (`packages/kernel/store/src/engine.ts:48-64`), so the `integer` and `inf` forms stand for values that do not reach this package. For a large number that does, a real of 2^60, "a whole number past what JSON holds exactly" would mark it an integer. Negative zero is read back as zero (probed: `JSON.stringify(-0)` is `0`). State which JavaScript types take which form.
Breaks: the contract's own promise.

**V17, gap. Limits missing from the list for Bob.** `export.md:16-28`, against `RULES.md` 4. Not listed: a rendering leaves out withdrawn records and everything marked for administrators only (`contract.ts:679-680`); a page or file asked again after completion is refused if the record has changed (`changed_since`); no export begins while a package has no readings; the manifest closes after 14 days (V15).

**V18, gap. An entry of the group is not accounted for.** `a9xshw` (settled): the honest limit, that a team whose root of trust is captured loses its unpublished thinking, "is stated to teams plainly". Neither the contract nor `export.md` covers it or says which package does, as `export.md` does for `rpzs7r` and `1ecd6s`.

**V19, gap. An authored act by the operator's token rests on no stated ground.** `contract.ts:182-185, 222-227`. `ecaq42`: "No operator bearer token delivers an authored act"; `hsk2aa` lists the custodial acts it may still do, and export is not among them. `cvdzrd` requires the token here, so the design is right, but the two entries pull apart and neither the contract nor the notes says so. For the coordinator: add export to `hsk2aa`, and cite it with `xtkpkf` on the class rule.

## Standard

**V20, standard. A citation of an entry about something else.** `contract.ts:604` cites `wwwc20` on `ExportVerdict`. That entry is of identifier spaces: outside a floor, undetermined, unjoined, a different value, one system. No change to it would change this type.
Breaks: `jjnbmj`. Remove it.

**V21, standard. Numbers in prose, and two ways of counting.** `contract.ts:331-332` (1,000 files a page) and `:452` (200 log entries a page) are bounds given only in a comment, where every other bound is a constant. Pages and manifest parts count from 0, and a rendering's parts from 1 (`:663`).
Breaks: consistency with the contract's own constants; no entry.
