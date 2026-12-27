# b5-digest: the digest of another document in a receipt

**The shape.** A receipt's own row no longer holds the digest of any other document. It names, in a new column `made_from`, the documents it was made from (ids alone, `d5kpaf`), the innermost first. Each digest stands in a row of a new table `source_digest`, whose bundle is the OTHER document: receipt number, place in the chain, that document, digest. Every read joins the two. So the digest is a fact of the original, kept by the original, and goes with it by construction, in the transaction that removes it.

**No key.** Nothing has to be recognized by it afterwards: what a case may not publish whole is asked by ids (`slice/case-checks` asks of every document behind another, held or not; `intake/text` keeps its ties), and `intake/attestations` reads a container's marks only while the container has a receipt. So the digest goes, and no second secret comes up.

**Whose litigation hold.** The original's alone, which is asked already. The row that goes is the original's; the copy's row isn't written, so there is nothing for the copy's hold to keep. Under a hold on the original a confidential expunging is refused and the digest stays with the rest; on the other three grounds it goes, and the tombstones of the original's rows say what was answered. Under a hold on the copy its bytes, its receipt, by whom, when, what was covered and from which document it was made all stay; only the original's digest goes. Tradeoff: who holds the copy under a hold can't show by the digest alone which file it was made from; the id of that document still says it.
A row written before this step holds the digest itself. Rewriting it is an expunging in the copy's own rows, so there the COPY's hold is asked (`restateReceipts`): on the confidential ground it waits while one stands.

**Gone or tampered.** The copy's row never changes, so whatever compares rows (a team copy's pages and marks, a copy put back, `slice/export`'s verifier) finds no difference in it. The row says which documents it was made from. Where the digest is missing, the record says why:
 - the record tells that the document was expunged whole (`wholeExpunging`), or its file gave way after the receipt (`originalsOf`), or that it was purged: it went lawfully;
 - the record holds the document and tells of none of these: `undetermined`. Nothing of this program takes a digest out so, and it is never said to have been removed.
No tombstone tells of the row's going: it would travel, and tell that something was made from a document removed as confidential (as `removals_told` does it). A published case carries no digest from a receipt (its custody has who, what, when), so the public verifier has nothing of this.

**Who is told.** The digest is told only to a call that may see that other document. Then hidden, removed as confidential and never seen answer alike (`8vc2p7`, `3d7khy`): `not_told`, and the evidence simply doesn't have the field.

| Receipt (what it was made from) | the other document | kept in the receipt | digest | a check answers | whoever could see that document | anybody else who sees the receipt |
|---|---|---|---|---|---|---|
| redacted copy (`original`), unpacked file (`container`, at each depth), page's part (`page`), rows kept of a register's file that a document holds (`file`) | held, or deleted and not expunged | all | kept by the other document | sound | the digest | `not_told` |
| the same | expunged as confidential | by whom, when, what was covered, the hops, the id (never told) | gone | sound | `removed`, `confidential`, the day | `not_told` |
| the same | expunged: unlawful to hold, court order, lawful demand | the same | gone | sound | `removed`, the ground, the day | the same: the material may stand in what was made from it, and must not stay in silence |
| the same | its file gave way to a copy (`forgetFile`) | the same | that copy's digest gone | sound | `removed`, no ground, the day (its history gives that day too, and never the ground) | `not_told` |
| the same | its file gave way, the file it came as | the same | kept, plain (item 905: the fingerprint of a letter that was sent) | sound | the digest | `not_told` |
| the same | a letter of which nothing was sent after all (`coverFile`): a stand-in took the place of the digest it came by | the same | gone, in every such receipt, by the letter's hold; the stand-in is never told as a digest | sound | `removed`, no ground, the day the file went | `not_told` |
| the same | purged | the same | gone | sound | `not_told`: no member is told of what names a purged document | `not_told` |
| the same | in a published case | the same | as in the rows above. The edition states its own fingerprints, which aren't provenance's and aren't touched | sound | as above | as above |
| the same | held, its row missing | the same | missing | tampered or lost | `undetermined` | `not_told` |
| rows kept of a register's file fetched at its source (`file`, `served_whole`) | none: the file never was a document | all, the digest too | kept in the receipt | sound | the digest | the digest |

The last row: the digest is of what that fetch itself saw at a public source, a fact of this document's own arrival, as another home of the same bytes keeps its own. It goes with this document.

**Rows from before.** An append-only table's rows aren't changed by a migration, so a row from before is told by its empty `made_from`. It is read in the new way at once (its digest is told only where the other document is a home of it still and the call sees it). What stands in the row itself goes by `restateReceipts`, by the act that expunged the original, with the hold of the document whose row it is; it is called for each document made from one that was removed.

**The likes elsewhere.**
 - `intake/capture`, `arrival.said`: a plain digest of all that is stated of an arrival, the other document's digest among it. That is left out of it; rows from before are emptied by a migration (it only serves to join an arrival to the last one).
 - `slice/registers`: rows kept of a register that a member listed had `sha256:<digest of the file>` as their address, in the receipt and the arrival. They get the register's id.
 - `slice/registers` `FILE`: a file keeps its fingerprint after its document is expunged, by its contract. Not here: a flaw notice.
