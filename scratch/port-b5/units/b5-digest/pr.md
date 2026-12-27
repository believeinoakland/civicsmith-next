# The digest of a removed document goes from the receipts of whatever was made from it

It mends `nzxggwxxq` (`kernel/provenance`, `Redacted`), and carries item 925 (`qx9bnd`) into receipts. It contains claude/sm-b5-wh, and lands after 935.

**What was wrong.** The receipt of a redacted copy kept its original's SHA-256 after the original was expunged. So did the receipt of a file cut from an archive (every archive's, at any depth), of a page's part, and of the rows kept of a register's file.

**What is so now.** The digest is kept by the document it is of, and by no receipt's row. It goes in the transaction that expunges that document, or takes away that file. The receipt stays: by whom, when, what was covered.

**Decided under Bob's delegation (technical, items 208 and 243; none of it his words):**
1. *No key and no mark.* Nothing has to be recognized by such a digest later: a case asks by the ids of the documents behind it. Tradeoff: `normsByDocument` of `substrate/norms`, asked of a redacted copy alone whose original was expunged, no longer ties the two by digest; `slice/case-checks` asks of the original's id beside it, as before.
2. *Whose hold.* That of the document the digest is of, alone; the copy's row isn't written. Tradeoff: a copy under a hold keeps its bytes, its receipt and which document it was made from, and not the original's digest.
3. *Gone, or tampered with.* The copy's row never changes, so no check of rows, in an export or a copy put back, finds a difference. Where a digest is missing, the record says why; where the record tells of nothing that took it, the receipt says `undetermined`. A published case states no digest from a receipt.
4. *Who is told* (reading of `3d7khy`, `8vc2p7`, `tnxf4b`). The digest is told only to whoever may see the document it is of; before, to everybody who saw the receipt. After a confidential removal only they are told that it was removed. On the other three grounds, everybody who sees the receipt is told the ground and the day. Tradeoff: whoever sees a redacted copy alone can't compare it with an original they hold.
5. *A register's file fetched at its source and never a document* keeps its digest in the receipt: it is a fact of that fetch. Tradeoff: if the same bytes were also held as a document and that is expunged, this fingerprint of a public file stays.
6. *A letter of which nothing was sent after all* (`coverFile`): its digest goes from these receipts too, by the letter's hold. The stand-in is never told as a digest.
7. *Rows from before* read in the new way at once. `restateReceipts` takes the digest out of the row itself, by the hold of the document whose receipt it is. No team has such rows (item 946 (4)). The call belongs in `intake/withholding` (left.md).

**The likes elsewhere.** `intake/capture`: the digest of what is stated of an arrival no longer covers another document's; rows from before are emptied by a migration. `slice/registers`: rows kept of a register a member listed are at `register:<its id>` and no more at `sha256:<the file>`. Raised as flaws, both on `main` before this: `nkw8ahdeq` (`slice/registers` `SourceFile`: the file keeps its fingerprint once its document is expunged) and `nb9gm35mw` (`intake/attestations` `retryAttestations`: a file whose archive is gone gets no timestamp).

**Contract, by item.** `kernel/provenance`: `Receipt.madeFrom`, `SourceStated` (`SourceDigest`, `SourceRemoved`, `SourceNotTold`, `SourceUndetermined`), `restateReceipts`, `Restating` are new; `Hop.asserts.sha256` may be `null`; `Redacted`, `Unpacked`, `PartOfRegister`, `expungeDocument`, `forgetFile`, `coverFile` reworded. New table `source_digest` (administrators only); `receipts` step 7, `register` step 4. `intake/withholding` `forgetAsItCame`: `elsewhere` names what may hold the passage, no more what states the digest. `edge/words`: `removed`.

`nhdgkdkcr` (`5871np`, the key of marks travels) asks nothing here: provenance keeps no such key.
