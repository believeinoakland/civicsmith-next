# Pull request 956, read blind at 4b9ddd28d

F = the register's file (its bytes); S = the document that is the file; S2 = another of the same bytes; A = page or archive with F inside; D = F filed out of A; K = the kept file with the rows read; K' = the copy that took K's place. "Entry" = where a kept text is declared. Asked as an outsider. "all" = every row closed.

## The table

| The entry is on | The promises ask | Search and row reads (`slice/registers`) | K's own words (`keptFrom(K)`: `readContent`, citing, finding) | How known |
|---|---|---|---|---|
| K, one line; F read from S | that row | that row | that row | run |
| K, one line; F read at its source and K has F's very bytes | that row | **all** (finding 2) | that row | run |
| K whole, K2 another kept file of F | K's rows, none of K2's | so | so | branch's test, read |
| S, whole or at a place, K read from S | all | all | all | run |
| S; K read at the source, S brought in by itself | all | all | **open** (finding 1) | run |
| K; the same S | S closed | n/a | **S open** (finding 1) | run |
| S2, seen or hidden, K read from S | all | all | all (same bytes) | read, branch's test |
| A, K read from A | all | all | all | branch's test |
| D, K read from A | all | all | **open** (finding 1) | run |
| K read from A | D closed | n/a | **D open** (finding 1) | run |
| a file beside F in A | none | none | none | branch's test |
| D or S expunged after F was read | all | all | open as before (finding 1) | run |
| D expunged before F was read out of A | all | **open** (finding 3) | **open** | run |
| S expunged before, S2 held | all | all, by the text's tie | all | read |
| S expunged before, nothing of it held | can't be known (contract) | open | open | read |
| A redacted copy of S, or of A | all | all | all | read |
| F covered, in A's redacted copy; D held | all, may be the same | all (`coveredIn`) | open (K isn't tied to D, finding 1) | read |
| K, one line; then K' took over | all of K' (no place can be told) | all | all | run |
| K' itself, one line | that row | that row | that row | run |
| S after K' took over | all | all | all | run |
| S of a later file with the same row unchanged | not said: the row's cells are of the earlier file | open, as on main | open | run |
| any of these, a copy put back | the same | the same (`carrier`, `bar_key` travel for administrators) | the same | branch's test, read |

No row that main closes opens for data written by this branch. Finding 2 is new against main. In `intake/text` the places hold by the ways listed in `line.ts`; the one tie missing is K to the document that is its file.

## Findings

1. **A kept file's words are open though the document that is its file is declared, and the other way round.** Run. `packages/intake/capture/src/ways.ts:62` (`tiesOf`), used by `packages/intake/text/src/line.ts:67`. K is tied only to the document it was read from: none where F was read at its source, the archive A where F was in one. A member declares the sold standard on S (or on D, which opening A files by itself). `searchRegisters` answers an outsider `not_a_session`; `readContent` of a cited row of K gives "Ada Lane, 100.00, F-1". Declared on K, S and D stay open. Breaks `5cajqx`, and the contract of `slice/registers` ("all rows that were read from a file, where it was declared from any document that has that file"). Main has it too. Smallest mend: K's arrival states the file's digest (`PartOfRegister.file`); let `tiesOf` tie K, as `register_part`, to each document whose own file has it, and `leaveLine` write that down as such a document goes.

2. **One line of a kept file declared closes every row of it.** Run; new against main. `packages/slice/registers/src/carriers.ts:54` with `src/kept.ts:44`. Where a small clean file is read whole at its source, K has the very bytes of F (`apart` in `keeping.ts` only keeps K apart from documents held), so `holdersOf(F)` answers K, and K counts as a document that has the file. An entry on line 3 of K gives an outsider `not_a_session` for the whole register; it should leave the other row. Breaks "an entry on one place closes what stands at that place and no other row". Smallest mend: leave the row's own kept document out of the carriers its row is judged by.

3. **Rows read out of an archive after its file's document was expunged are open.** Run. `packages/slice/registers/src/kept.ts:23` (`"above"`). A is held and opened; the standard is declared on D; D is expunged; then a register's file is read from A. `keptFrom(A)` says A is kept (its line knows D), but `"above"` doesn't look down, D is no holder and was never sealed as a carrier, so all rows are given. Breaks "after an expunging this holds". Main has it too. Smallest mend: for a carrier that has F inside, and isn't F, count also what is written of expunged files that came out of it: which one was F can't be told, so close (`8ghvb1`).

4. **A reading's headings open again once the document of its file is expunged.** Run. `packages/slice/register-imports/src/told.ts:70-73`. A file read at its source; S of the same bytes, declared: the assistant is told `leftOut: []`, `emptied: []`, `membersOnly`. S expunged: it is told the headings "Remark" and "Contributor" again, and by the same path what a `cut` says of its period. `slice/registers` still knows by its sealed carriers, this package asks `holdersOf` alone. Breaks "after an expunging this holds". Main has it too. Smallest mend: have `slice/registers` answer whether a file of some bytes is kept from a call (`isFileKept`), and ask that here instead of `holdersOf`.

5. **Some ties stay for good.** Read. `packages/intake/text/src/line.ts:252` (`dropLines`), `packages/slice/registers/src/carriers.ts:99` (`dropCarriers`). Both run only as some document is expunged. Where the last document of a line went while a norm still asked, and that norm is then withdrawn or corrected, the rows stay until any other document is expunged, which may be never. And a line whose last document goes by a purge isn't looked at even then: `waits` is 0 and nothing starts from it. Breaks ruling 936's third condition. Smallest mend: a scheduled look at the rows that may go, for every line and not only those that wait.

## The tradeoffs of the page and the pull request, read after the above

- "An entry on one row closes that row alone, whatever else has the same bytes" (page, pull request, `slice/registers`): doesn't hold where the kept file has the bytes of the file (finding 2).
- "Known faults: none", and "up to one of these, and down to what else came out of it: never, each has its own text" (`line.ts`): doesn't hold for K and D, both out of one archive, whose text is the same (finding 1). Reading (7), two kept parts of one file, stands.
- "`slice/register-imports` go by the same rule": not once the document is expunged (finding 4).
- A tie that stays until the next expunging, and after a purge: said as a tradeoff in the page and the pull request, but the contract of `intake/text` ("is kept until no document of its line is held and no text declared from one") and that of `slice/registers` promise it without that, as does ruling 936's condition. Mend it or say it in both contracts, and have the delay put with 936 (finding 5).
- `kept_copy` gone without a carry-over, and `carrier` not filled from files read before: fine, nothing is installed (item 531).
- The rest (places the same only between the same bytes; every row closed by an entry on a document that has the file; sealed ids for administrators; rows of an unknown secret close all) agree with the contracts.

How run: throwaway cases in `slice/registers` and `slice/register-imports`, one file at a time, removed; the worktree is clean. Nothing was run on main: what is said of it is read.
