# Pull request 956 (claude/sm-b4-made at 2fb94d250), read blind

## 1. slice/registers/src/kept.ts:35 and :36: rows go out whose own source file is a kept document (run: a regression)
`rowsKept` now asks the document that a row's file came as only where the kept file has no document. It relies on `keptFrom`
tying the kept file to that document. But a file is noted once by `sameAs` (`files.ts:166`: inside, its own sha256, changed),
whichever document it came as. A second reading of the same file out of another document (two ZIPs with one CSV inside) goes
by the first `FILE` row, while its kept file arrives from the second document. The two documents aren't tied.
Rows: s1 and s2 are two documents, one CSV in each. Reading 1 of s1 keeps Ada; reading 2 of s2 keeps Ben. A standard kept
inside the team is declared from s1.
- An outside client (`{ unsigned: "bo" }`), `searchRegisters`: this branch gives Ben's row, cells and all, and its
  `source.document` is s1, the kept document. With origin/main's `kept.ts` the same call answers `not_a_session`.
- Breaks `5cajqx`, and the head of the registers contract: "all of them where the text was declared from the document that
  its file came as".
- Smallest mend: ask the source too wherever it isn't in the kept file's own line, that is where it isn't among the `from` of
  the kept document's arrivals; else as now.

## 2. intake/text/src/clearing.ts:126-137 with asking.ts:69: in a team's copy put back, a mark spreads to all that shares only the page (run)
A document kept through a line alone gets a `KEPT_COPY` row. Put back, that row has no id beside it, and `testsOf` reads it as
if the text were declared from that very document (`[WHOLE]`), so all along ITS line is kept too.
Rows: a page P with two parts F1, F2 (the same for an archive); the text is declared from F1; F1 is expunged.
- Here: P kept, F2 open. Put back: P kept and F2 kept whole. After the entry is corrected: still both. So every other part of
  the page, or every file of a large archive, is refused to the assistant for good.
- Breaks "Two of one page or one archive don't go by each other", and "so is each document that was kept, as one was
  expunged": F2 never was.
- Smallest mend: tell a mark by line from one by bytes (a column that travels) and let one by line keep its own document whole
  without being a ground for others; what else was kept through the expunged one has a mark of its own already.

## 3. intake/text/src/line.ts:134-160 (`covered`): work grows with the square of an archive's files (simulated, not in workerd)
For each file of an archive that has a redacted copy, all files of the other form are walked again, and all that differ are
gathered. `Line.along` alone, reads stubbed out, original and copy differing in every file: 0.8 ms a file at 1,000 files,
2.4 ms at 3,000, 10.7 ms at 10,000 (the limit, `archive.members`). `handOnKept` does it for each file twice in one
transaction, where the archive itself is kept: about 14 s at 3,000 and over 200 s at 10,000, so expunging such an archive can't
end. A list of 1,000 such files costs an assistant's call about 10 s. Only where something is kept in the team, and worst where
most files differ.
- Smallest mend: work out once for each pair of forms what differs, and share that set between the files; in `handOnKept` judge
  the files of one archive together.

## Looked at and found sound
- Same bytes held before; two captures of one page with one served file; circles; one expunged in the middle, in the live
  store; an original that gave way; `partsNamed` from either side; order of the forgetters (text before gathering and capture);
  the plane's `mayBeArchive`; the migration's `unpacked` for old untold rows; no digest is written, ids alone.
- Inherent, and so already for same bytes: an open document reads `membersOnly` to an assistant since a document it can't see
  is kept. The answer names no other document.

## The three notices
- `nzyzy66w2`: what it asks is met whole in the live store (copies up and down, second sightings, the original gone, the
  contract's word on a second download). Findings 1 and 2 are side effects of its mend; 4 is where it stops in a copy put back.
- `nydta7erw`: met whole. `tiesOf` tells by any arrival and by none, with the way; `madeFrom` is left as it was.
- `n32sdjch8`: met whole. `partsNamed` answers for many documents from either side, `tiesOf` asks it, `leaveLine` writes `holds`.

## After reading the pull request and the unit's page
4. Tradeoff (4) understates itself (intake/text/contract.ts, comment of `keptFrom`; read, and finding 2 run).
   - "What was kept through that document is whole": also what was NOT kept, as finding 2 shows.
   - The contract adds that in a copy put back "what is declared later is not looked for past a document expunged before". So
     original A, copy X expunged, copy B of X: a standard declared from A after X went is closed in B here, and given to the
     assistant in B once a copy is put back. That is text let out, against `5cajqx`, and the pull request names only the
     over-keeping. Mend: say it in the decision at least; better, mark at the export or as the line of an expunged one is read.
5. Tradeoff (6), "judged by the document that holds them, not by the file they came in as well", and the page's reason
   "since `keptFrom` knows there what was declared from the document its file came as", don't hold: finding 1.
6. "Left open ... by reading, not measured, compare slowly": measured in simulation, it is no slowness but a removal that can't
   end near the limit of 10,000 files (finding 3). It should stand as a known fault if it isn't mended.
7. Small, read: a determination's note is written for a search by `keptFrom(..., "anyone")`, and written anew at once only as a
   norm changes. Where a new copy or page alone closes a document that a row names, the note stays findable until the daily
   round. The page says that all other users "get the new answer at the next call"; this one gets it within a day.
The other tradeoffs hold: whole where places can't be told; the page kept by its part and not the other parts; `tiesOf` beside
`madeFrom`; old untold rows as an archive's; ids alone and no digest (`qx9bnd`, 925).
