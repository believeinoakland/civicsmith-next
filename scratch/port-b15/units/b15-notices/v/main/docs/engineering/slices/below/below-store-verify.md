# `kernel/store`, section U2 of `BELOW.md`: blind verification

Judged against the canon entries, `contract.ts` and the four standards groups. The package's tests were not run. New probes ran in workerd through `tools/workers-test`: 21 on edge cases, and one that bound the tables of 13 packages and read a page of each. All paths are under `packages/kernel/store/` unless given whole.

## Findings

**V1, defect. An index that cannot be made again is bound, and then blocks every expunging and purge of its package.** `src/fulltext.ts:44-54` (used at `src/bind.ts:217`). `canBeMadeAgain` checks only which table the index names, never that the table has the index's columns.
Evidence: `fts5(title, content='${texts}')`, with `texts (id, body, bundle)` and `derivedFrom: ["texts"]`, binds. Rows can be written to it. Then `expunge` of a `texts` row throws `no such column: T.title` and the row stays; `purge` of the whole store throws the same. A source column renamed by a migration of the source gives the same result (probed at a first binding), and on a later start the index is not judged at all, since only tables whose own migrations ran are (`changed`, `src/bind.ts`).
Breaks: `2tmbhk`, `0c6kn6`, the contract's `MigrationFailed` ("a virtual table the store cannot clear of a removed word"), and `19f91f` (a throw where a code is promised). No test covers it.

**V2, defect. `putFile` accepts bytes that are not the digest's when the digest is already held.** `src/files.ts:132`. The `head` answers before the bytes are looked at.
Evidence: put "right" under its digest, then "wrong" under the same digest: the answer is `{ok: true, value: "held"}`. The held file is unharmed, but the caller is told that its bytes are held, and they are lost.
Breaks: the contract of `putFile` ("or refuses bytes that are not its own", `contract.ts:911`) and `DigestMismatch`. The test of a mismatch uses only a digest that is not held.

**V3, gap. An upload in parts that is still open keeps expunged bytes and can put them back.** `src/files.ts` `deleteFile`; `contract.ts:1003-1012`.
Evidence: begin an upload and put its part, put the same file whole, `deleteFile` answers `true`; `completeFile` of the open upload then answers `stored`, and `hasFile` is `true`. The contract tells the caller to expunge the rows and check other documents, and says nothing of open uploads of that digest.
Breaks: `2tmbhk`, `7jqj2r` (an expunging reaches what comes after). At the least, `deleteFile` must state that the caller first abandons every open upload of the digest; the store keeps no list of them.

**V4, gap. The page reader loses or repeats rows for tables the store accepts.** `src/export.ts:56-64, 110-176`. Four cases, each probed with a limit of 1:
- a column named `rowid`: `SELECT rowid` reads that column, so three rows of one value answer one row and `next: null`; two are lost in silence;
- a declared key whose letter case differs from the column's (`id` for a column `Id`): the position is always null and the first row is answered without end;
- a value that does not survive a position (an infinite REAL, an integer past 2^53): the same row without end;
- a primary key column that is an SQL keyword (`"order"`), or a declared key the table lacks: `exportRows` throws a syntax or column error.
Breaks: `p3qz7g`, `j69h1r` (never omitted silently), the contract of `exportRows`. The tables of 13 packages are not affected: the probe read 200 tables across the scopes with no error (`instance` and `judgments` were not in it). Refuse such a table at binding, or quote names and read the row number under a name no column shadows.

**V5, gap. Two tables derived from each other both bind, and neither's rows leave.** `src/bind.ts:69-73`. `admit` refuses only a table derived from itself.
Evidence: `a` from `b` and `b` from `a` bind, and `exportRows` answers `rows_withheld` for both.
Breaks: `j69h1r` (only a table that can be rebuilt travels as its rule); the contract's "what every row of the table can be rebuilt from". A cycle of any length within a package should be `source_undeclared` or a code of its own.

**V6, gap. `parseFileUpload` accepts an upload whose digest state is not of its size.** `src/files.ts:189`. The snapshot carries the number of bytes it covers, and it is not compared with `size`.
Evidence: an upload of 15 bytes with the snapshot of an empty stream is accepted. With the snapshot of other bytes of the same length, `completeFile` answers `stored`, and the wrong bytes are held under the digest. The second cannot be told from the value alone; the first can.
Breaks: `UploadMalformed` ("not one the store made"), and `FileStore`'s promise that what is read under a digest is what it is the digest of. The contract should also say that this promise rests on the owner giving back the upload unchanged.

**V7, gap. A term too long to be a date throws.** `src/claims.ts:28, 58`.
Evidence: `acquireClaim(h, "k", a, Number.MAX_SAFE_INTEGER)` throws `RangeError: Invalid time value`, though the term is a positive whole number. `acquireLease` does the same, from before this change.
Breaks: `19f91f`; `TermMalformed` does not cover it. Nothing is claimed.

**V8, gap. `exportTombstones` does not say how a reader knows it has them all.** `contract.ts:851-868`, `src/expunge.ts:139, 167`. A page is cut at 1,000 whatever limit is asked, which the contract does not state, and `next` is never `null`. A reader that asks for 5,000 and gets 1,000 will take that as the end. A malformed limit answers an empty page, where `exportRows` refuses `limit_malformed`; so an export can leave without its tombstones and nobody told.
Breaks: `pz0s2d`, `xh1y8s` (the doc comment says what it returns).

**V9, gap. `organisations`' contract now says the opposite of its tables.** `packages/substrate/organisations/contract.ts:1358-1361` and `src/declare.ts:221` say that lines and person facts are exported (`EXPORT_CLASSES.line`, `person_fact`: `"exported"`); `src/tables.ts` declares `line`, `line_withdrawal` and `person_fact` `never`. Its test (`test/workers/start.cases.ts:153`) asserts the contract's side. The contract also keeps a second `ExportClass` type beside the store's.
Breaks: `j69h1r`, `j328nb`, and `k0cnxx` for the rows withheld. `never` is the safe side while the rows are mixed, and the builder's report owes the split; until it is made, the contract must say so.

**V10, gap. `completeFile`'s refusal `upload_lost` has no test.** `src/files.ts:229-233`; `test/workers/files.cases.ts`. The code is asserted only for `putFilePart`. By probe the behaviour is right: a part put again with other bytes makes the older upload's completion answer `upload_lost`, and nothing is held.
Breaks: `xh1y8s`, `2nzkzj` (a promise of the contract unproven).

**V11, gap. A failed abandon is dropped when the digest does not match.** `src/files.ts:224`. The contract says `completeFile` "abandons the upload and refuses"; the outcome of `abandonFile` is ignored.
Evidence: with a bucket whose `abort` fails, the answer is `digest_mismatch`, and the parts stay until the platform drops them. The caller, told that the upload is abandoned, will not abandon it.
Breaks: the contract of `completeFile`. Say that the parts may remain and that `abandonFile` may be called again.

**V12, standard. A comment tells the old code's history.** `src/export.ts:83`: "The old export set both from the measured cost of a page."
Breaks: `253mer`, `pz5jfw`. State the reason (a page's measured cost), not where it came from.

## Probed and found right

- Two uploads of one digest completed together, and two whole puts, leave one right file.
- A captured upload is not completed, continued or abandoned through the published store.
- Ranges: the last byte, a length past the end, an offset at or past the end, the largest whole numbers, an empty file.
- A claim taken twice at the instant of its expiry: the first is given, the second refused.
- An expunging through a joined transaction clears the other package's index.
- An own-text index is paged, a row is expunged between pages, and the rest is read without loss.
- Paging over mixed value types, null keys and a case-blind collation.
- A purge and a binding after a page was left part-read.
- Quoted `'content'=''` is refused at binding.
- No state is kept between requests, and no promise is left unawaited; the clock and randomness are passed in. No old id, TODO or foreign SQL was found.
