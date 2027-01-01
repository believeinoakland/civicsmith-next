# The digest of a removed document goes from the receipts of whatever was made from it

It mends `nzxggwxxq` (`kernel/provenance`, `Redacted`), and carries item 925 (`qx9bnd`) into receipts. It closes `nzxggwxxq` and `nhdgkdkcr`.

**What was wrong.** The receipt of a redacted copy kept its original's SHA-256 after the original was expunged. So did the receipt of a file cut from an archive (every archive's, at any depth), of a page's part, and of the rows kept of a register's file.

**What is so now.** The digest is kept by the document it is of, and by no receipt's row. It goes in the transaction that expunges that document, or takes away that file. The receipt stays: by whom, when, what was covered.

**Decided under Bob's delegation (technical, items 208 and 243; none of it his words):**
1. *No key and no mark.* Nothing has to be recognized by such a digest later: a case asks by the ids of the documents behind it. Tradeoff: `normsByDocument` of `substrate/norms`, asked of a redacted copy alone whose original was expunged, no longer ties the two by digest; `slice/case-checks` asks of the original's id beside it, as before.
2. *Whose hold.* That of the document the digest is of, alone; the copy's row isn't written. Tradeoff: a copy under a hold keeps its bytes, its receipt and which document it was made from, and not the original's digest.
3. *Gone, or tampered with.* The copy's row never changes, so no check of rows, in an export or a copy put back, finds a difference. Where a digest is missing, the record says why; where the record tells of nothing that took it, the receipt says `undetermined`. A file that a document came as loses its digest only where a stand-in takes its place, so one missing otherwise is `undetermined` too, whatever copy gave way since. A digest altered where it stands is told as it stands: inside the team's copy no check read what a row says before this either, and an export's fingerprints cover it. A published case states no digest from a receipt.
4. *Who is told* (reading of `3d7khy`, `8vc2p7`, `tnxf4b`). The digest is told only to whoever may see the document it is of; before, to everybody who saw the receipt. After a confidential removal only they are told that it was removed. On the other three grounds, everybody who sees the receipt is told the ground and the day. Tradeoff: whoever sees a redacted copy alone can't compare it with an original they hold.
5. *A register's file fetched at its source and never a document* keeps its digest in the receipt: it is a fact of that fetch. Tradeoff: if the same bytes were also held as a document and that is expunged, this fingerprint of a public file stays.
6. *A letter of which nothing was sent after all* (`coverFile`): its digest goes from these receipts too, by the letter's hold. The stand-in is never told as a digest.
7. *No receipts from before.* No copy of Civicsmith is installed anywhere, so nothing reads or restates a receipt that holds such a digest in its own row; and with them went what found the files of an archive by the digests in their hops, for receipts older still. Tradeoff: a database made by an earlier build can't be read on.

**The likes elsewhere.** `intake/capture`: the digest of what is stated of an arrival no longer covers another document's. `slice/registers`: rows kept of a register a member listed are at `register:<its id>` and no more at `sha256:<the file>`. Raised as flaws, both on `main` before this: `nkw8ahdeq` (`slice/registers` `SourceFile`: the file keeps its fingerprint once its document is expunged) and `nb9gm35mw` (`intake/attestations` `retryAttestations`: a file whose archive is gone gets no timestamp).

**Contract, by item.** `kernel/provenance`: `Receipt.madeFrom`, `SourceStated` (`SourceDigest`, `SourceRemoved`, `SourceNotTold`, `SourceUndetermined`) are new; `Hop.asserts.sha256` may be `null`; `Redacted`, `Unpacked`, `PartOfRegister`, `expungeDocument`, `forgetFile`, `coverFile` reworded. New table `source_digest` (administrators only); `receipts` step 7, `register` step 4. `intake/withholding` `forgetAsItCame`: `elsewhere` names what may hold the passage, no more what states the digest. `edge/words`: `removed`.

`nhdgkdkcr` (`5871np`, the key of marks travels) asks nothing here: provenance keeps no such key.

**How it was read and checked.** One blind reading, by whoever then mended it. Two things had to be mended: a refused `expungeDocument` had already taken the digests out, so a caller who went on and committed lost them, against its contract; and a digest taken out of a receipt read as lawfully gone once any copy of the same document gave way. Both have a line in `source-digest.cases.ts`. Smaller: once a letter's file is covered, a receipt tells the day that file went, and not that of the last copy; and no address is ever made of a container's digest. By a throwaway run through `intake/withholding`, of a file in an archive in an archive and its redacted copy, no table of any package keeps the digest of what was expunged, but where an archive still held has that very file in it.

`pnpm check` passed for `kernel/provenance`, `intake/capture`, `intake/withholding`, `intake/attestations`, `slice/registers` and `edge/words`; so did the cases of `app/plane`'s program, the one that puts a copy back among them.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
