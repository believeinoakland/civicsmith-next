# The blind reading of claude/sm-b5-digest at a62496fae

Run: a throwaway case in intake/withholding (since removed): a file in an archive in an archive, and a redacted copy of it,
then each expunged in turn as confidential. No digest of what went stays in any table of any package, but that of a file
which an archive still held has as its entry: its bytes are held there still.

1. **Must (read; a promise of the contract).** src/expunge.ts:69. `forgetDigests` runs before the first `expunge` of the loop,
   which is where a hold or an incomplete ground refuses. `expungeDocument` promises "or refuses, and writes nothing"; a
   caller that goes on after the refusal and commits has lost the digests, and every receipt then says `undetermined` of a
   document that is held. Every caller now gives the refusal back, so no member meets it. Mend: read the receipts' numbers
   before the loop, delete after it.
2. **Must (read).** src/sources.ts, `sourceSeenBy`. A digest of the file a document CAME as goes by `coverFile` alone. Where it
   was taken out otherwise and any copy gave way later, `gone.find(at >= at)` finds that and says `removed`: a receipt that was
   tampered with reads as one whose digest went lawfully, against the table at the head and `SourceUndetermined`. Mend: a
   source named by a receipt from before the first giving way, or by the document's own copy, is the file it came as, and
   is `removed` only where a stand-in is in its place.
3. Not must, same lines (read): once covered, the receipt of the last copy (made of the file it came as) tells the day of the
   LAST giving way, not of the first, by which that file went. Goes with 2.
4. Not must (read): src/chain.ts `entryLocator` would write `sha256:<container>` as an address, plain, in the receipt's own row.
   No chain reaches it (a container's chain has a hop). Mend: throw there.
5. Not must (read): `source_digest` is a mutable table, so a digest ALTERED in it (not taken out) is told as it stands. On main an
   altered row was no better known within the team's copy: no check of rows reads what they say. An export's fingerprints cover it.
6. Not must (read): the comment of `SOURCE_DIGEST` says it is for administrators because it ties a receipt to a document its readers
   may not see; `made_from`, in the open part, ties them too, as `arrival.from_document` of capture does on main. The reason
   is the digest. A comment.
7. Not must (read): `normsByDocument` says that a redacted copy of an expunged document is told as `undetermined`; by the digest in the
   receipt it no longer is. Its only asker, case-checks, asks of what stands behind a document by id too (`materialBehind`), all
   the way up, so no case lets one through.
8. Elsewhere: slice/registers keeps the plain digest of an expunged document as `SourceFile.sha256`: raised already, nkw8ahdeq.
9. Decided besides: the rows of the old form go out (`restateReceipts`, `Restating`, `sourcesBefore`, the early rows of cut.ts and
   `documentsCut`, whose search by digests in the hops can find nothing any more, and capture's second step of `arrival`).

Who is told what: nothing found. A document that can't be seen, held or purged or removed as confidential, reads `not_told`
alike; the number of sources is that of the hops, told on main. The hold asked is the source's; all in one transaction.
Reads: one statement more for a page of receipts, by its key, and one asking of the record for each source; an insert for each
container at taking in. A team that never expunges reads the same digests wherever it may see the source.

## The decisions in pr.md, read afterwards
1 (no key, no mark), 2 (the source's hold), 4 (who is told), 6 (a letter covered): right, and as the code does. 3: right but for finding 2, and
silent on finding 5; both now in pr.md. 5: a gap in qx9bnd where the same bytes were a document too, on main before; its tradeoff is told.
7: void, since nothing recorded exists. The call left.md asks for in intake/withholding is not needed any more.

## What became of the findings
1, 2, 3, 4, 6: mended (a line for 1, 2 and 3 in source-digest.cases.ts; 2 seen to fail before). 5, 7: told in pr.md. 8: a notice stands. 9: done.
