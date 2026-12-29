# Verification: putting a team's copy back, and taking an export

22 December 2026, branch `claude/s-restore` at `eb032a6`, read blind against the canon and the contracts. The packages' own tests were not run. The probes are cases of my own, run in workerd over the packages' test helpers; they are not in the repository.

7 defects, 3 gaps, 2 departures from a standard.

## V1 (defect)

- **Where:** `packages/kernel/store/src/restore.ts:169,175,376`
- **What:** A class-`never` table that already holds a row passes `isNewCopy`, though a copy may carry rows for it (one whose class has since become `never`). If the copy's rows are of an earlier step, `makeAt` drops the table and the row the package wrote for itself is lost without a word. If of the same step, the count can never match, so a verified copy is refused `copy_disturbed` and can never be completed.
- **Evidence:** Probe p6: own row 'own key' in the never table. Earlier step: completed 'ok', table holds only the old copy's row. Same step: every page written, then `copy_disturbed`.
- **Breaks:** kernel/store contract: `openRestoration` makes a table again only "empty"; `isNewCopy` passes never tables over because a package may write one as it starts; r1vgyv

## V2 (defect)

- **Where:** `packages/slice/restore/src/pages.ts:145; src/state.ts:114; src/judge.ts:234`
- **What:** Rows of a table whose class here is `never`, with no reading registered, are written without being checked. `noteRows` skips them on the ground that "Its rows are not written", which is false: only tables rebuilt from others are passed over. `restoreUnready` does not ask for the reading, no finding or remark is made, and the blind flag also silences `file_stray` for the whole copy.
- **Evidence:** Probe p1: such a table carried a row naming a file the manifest does not list, a missing text and a gap in its history. Restore answered `verified` and wrote all 4 rows; `verifyExport` on the same copy and readings answered `not_verified`, `table_unread`. releases.cases.ts tests the writing of such rows, and not that they were unread.
- **Breaks:** hv0erp; `judgeCopy`'s promise of the findings `verifyExport` gives; rv86d1 (put back "only once the whole export has been checked there")

## V3 (defect)

- **Where:** `packages/slice/restore/src/begin.ts:83-98; contract.ts:278`
- **What:** A file given for a copy that is then given up stays in the new copy's bucket for good when another copy is put back in its place. If the second export was taken after an expunging, the expunged bytes remain in the completed Civicsmith, named by no row and by no marker's file. The contract says such a file goes when the copy is discarded, but here the copy is kept.
- **Evidence:** Probe p2: gave copy A with a file 'Unlawful scan.', began again with copy B lacking that file and its row, completed as `verified`; `readFile` still returned 'Unlawful scan.'.
- **Breaks:** 2tmbhk (expunging removes the content), pz0s2d (a removed row's content does not travel)

## V4 (defect)

- **Where:** `packages/slice/restore/src/fit.ts:16-23,36; src/begin.ts:171-183`
- **What:** A table the copy states otherwise than this Civicsmith declares it is not found. One this Civicsmith exports, stated as carried `none`, is accepted and reported as `never_leaves`, so lost rows are told as rows that never travel. A differing class is not compared either (by reading). `unchecked` does not say that the tables were not held to those expected.
- **Evidence:** Probe p10: `bulk` (exported here) restated as `none`/`never`, its pages left out. Restore: `verified`, `unchecked` empty, 1,001 rows absent, `readCopy.empty` says `never_leaves`. `verifyExport` with the tables expected: `not_verified`, `table_misstated`.
- **Breaks:** hv0erp (the receiver trusts nothing the sender asserts); j69h1r; `judgeCopy`'s contract, which excepts only tables undeclared or unstated; `NotCarried`'s meaning

## V5 (defect)

- **Where:** `packages/slice/restore/src/fit.ts:21-36`
- **What:** A table the copy carried as its rule, which this Civicsmith now declares `never` and rebuilds from nothing, comes back empty and is named nowhere: neither a misfit nor among the empty tables, so not in the log either.
- **Evidence:** Probe p5: `readCopy` answered no misfits and no empty table of that package.
- **Breaks:** j69h1r (never omitted silently); `readCopy` and `RestorationEntry.empty`, which promise every table that comes back empty

## V6 (defect)

- **Where:** `packages/kernel/store/src/restore.ts:366-380; packages/slice/restore/contract.ts:354`
- **What:** Another writer's change made while the copy is being written is found only if it changes a table's number of rows. An update, or a removal and an addition, passes and the copy is completed. restore's contract promises to find "whether anything else wrote in the copy"; the store's promises only the count. The one test inserts a row.
- **Evidence:** Probe p3: after every page was written, `UPDATE` set the audit row to 'forged' and moved an item's head; `completeRestoration` completed.
- **Breaks:** `completeRestoration`'s contract; hv0erp

## V7 (defect)

- **Where:** `packages/tool/team-copy/src/put-back.ts:93-121,146-148,171; src/session.ts:63,130`
- **What:** `put-back` does not hold what a Civicsmith answers to a shape where it goes on by it. A misfit or finding code newer than the program throws a TypeError after half the output, as does a verdict left out. A `next` that does not advance is asked for ever (`take` guards the same case). An answer with no `completed` is told as put back, status 0.
- **Evidence:** Probe q, with words as a plain record: 'table_retired' and 'row_forged' both threw "Cannot read properties of undefined (reading 'replace')"; a verdict left out threw; `next: 0` was asked 500 times until stopped; `{}` from complete_restoration printed `program.put_back`, status 0. The tests' words are a Proxy that answers any key, which hides the first.
- **Breaks:** `runProgram`'s contract: "Never throws for what ... a Civicsmith answers"; z4kz1j (data from outside is checked where it enters)

## V8 (gap)

- **Where:** `packages/tool/team-copy/src/put-back.ts:134-148,170-180`
- **What:** `put-back` prints no verdict when the copy is verified. So a person is not told that files were absent at source, nor that without a fingerprint the program cannot tell whether this is the copy the team took, nor when the copy was taken, by which they could see that words expunged since would come back.
- **Evidence:** Probe q2: a copy taken with `verified_with_remarks` and `absent_at_source`, put back with no fingerprint: status 0, lines only `empty.never_leaves`, `checking_there`, `writing`, `put_back`, `enter_again`.
- **Breaks:** hv0erp; `ProgramStatus` 0 ("verified, with remarks or without"); `beginRestoration`'s contract ("which the verdict then says"); pz0s2d

## V9 (gap)

- **Where:** `packages/slice/restore/src/begin.ts:200-206; test/workers/checking.cases.ts:271`
- **What:** Of several gaps in one table's sequence of pages only the first is found, so the findings and their total differ from `verifyExport`'s. The test that holds the two together asks, for faults of the manifest, only that each code found is among those expected, so it cannot see this.
- **Evidence:** Probe p4: `bulk` listed at 1 and 3. Restore: one `page_missing` (0); `verifyExport` lists `page_missing` at 0 and at 2 (its other findings come of the bodies, which restore does not reach).
- **Breaks:** `givePart`'s contract: held "as `verifyExport` holds them"

## V10 (gap)

- **Where:** `packages/slice/restore/src/files.ts:88,121; contract.ts `giveFile``
- **What:** The refusal `upload_lost`, and that the file is then given again from 0, has no test.
- **Evidence:** No occurrence of `upload_lost` under packages/slice/restore/test.
- **Breaks:** 2nzkzj; `giveFile`'s contract

## V11 (standard)

- **Where:** `packages/slice/restore/contract.ts:214`
- **What:** `beginRestoration` says it may be begun again until the first row is written. It is refused as soon as the copy is judged verified, before any row, as `judgeCopy`'s comment rightly says; the two contradict.
- **Evidence:** Probe p3: begun again after the verdict and before any page was written: `copy_not_empty`.
- **Breaks:** xh1y8s (a contract item's comment states its promise)

## V12 (standard)

- **Where:** `packages/tool/team-copy/src/put-back.ts:134`
- **What:** The fingerprint typed by a person is a plain string in `PutBackAsked`, and is passed to `verifyExport` by `as never`, which turns the type check off. `check` parses it properly.
- **Evidence:** `fingerprint: fingerprint as never`. No wrong result today: program.ts parses the argument first.
- **Breaks:** z4kz1j (ids have distinct types; outside data is checked where it enters)

## Held, by reading

- No row is written before the verdict; a page is written only if it matches the verified manifest's fingerprint, once, in its turn.
- Ids: sequential ids go on past the floors and the ids carried. Opaque ids that no carried row holds are not known to the new copy, as the contract says.
- A call broken off between the store's commit and restore's own goes on correctly in opening, writing and closing.
- Workers: no module state, clock passed in, no promise left; `giveFile` and `judgeCopy` look again at their row after each wait.
- No old ids, open work or SQL past the store's handle in the new packages.
- What a litigation hold's check answered does not travel with a marker, by the contract; the holds of a court order are in tables that travel.

Not checked: a record of the real packages (none offers a rebuild yet), sizes near Cloudflare's limits, and every canon entry the wider merge touches.
