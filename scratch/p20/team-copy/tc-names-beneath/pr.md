In a complete copy of a team's record, who a member said gave a document, its custody notes, and what a member wrote of a record made or obtained in person now leave locked, with the parts of the members who may read them. Before, no copy carried them. They come back beside their receipts once a member opens a part. It is the first of the two units of `docs/engineering/slices/port/owed/tc-names-contracts.md` (harvest map §6 items 556, 736, 737, 753 and 767).

## What it does

- `kernel/provenance`: the table `givers` is `leaves_locked`, and `provenanceLocked` answers its rows member by member and puts them back. A file cut from an archive keeps the number of the receipt whose giver it repeats (`giver_receipt`, a new column with its index), so it gets the giver back though the archive is gone.
- `kernel/store`: `purgesSoFar` counts the purges that changed a scope; `OwnerLocked` may have `seesAny`, which stops at the first row.
- `intake/source-parts`: whether a member may see something that leaves locked is asked of `seesAny` where an owner has it.
- `app/plane`: registers `provenanceLocked` after `peopleLocked`.
- `edge/words`: the three sentences on a table that leaves only locked, and the program's three, name also who gave something.

What was built otherwise than the page of the contracts, and why, is in `docs/engineering/slices/port/owed/tc-names-beneath.md`.

## How it was checked

`pnpm check` of the five packages passed on the branch's first commit, and again of `kernel/provenance` after the mends of a review by another worker. After main was merged in, `app/plane` and `edge/words`, which both sides changed, passed again. New cases: a part's rows come back once and for whoever sees the receipt, also for a file cut here meanwhile and where its archive was expunged; not where the document was expunged; and cut where the address was cut.

Not covered by a case: that `expungings` of provenance grows with an expunging, a cut or a purge (only `purgesSoFar` has one); and a part made after its address had already been cut (`is_cut` = 1).

## Contract changes, and who must act

- `kernel/provenance` `GiverNotCarried`, `InHandNotCarried`: `intake/withholding` must act, since a giver or custody notes that aren't here may now come back, so the opening of a document to the team names them too (`keptTells`). claude/tc-names-notes does it. The merge raises that notice.
- `kernel/provenance` `provenanceLocked`, new: nobody; `app/plane` registers it here. All else there is comments alone.
- `kernel/store` `OwnerLocked.seesAny`, optional, and `purgesSoFar`, new: nobody. `LeavesLocked`: its comment alone.
- `intake/source-parts`: comments alone; nobody.

## Technical decisions, for harvest map §6

**How who gave a document leaves locked and comes back** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). On items 753 and 767. (1) A row in a part names its receipt by document and instant, and has besides the number of the receipt whose giver it repeats, not always its own as on paper, so a file cut here from an inner archive gets its giver though the outer one was removed before the copy. (2) A row says whether its address had been cut before the part was made. Where it was cut here since, a giver with a `#` part of its own becomes the shorter address; where before, it stays as that cut left it. A giver shorter than its receipt's address isn't made longer. *Tradeoff:* one column more in each row. (3) A receipt's own row is put back before its container's. (4) A row left with the bare kind of evidence and no words is in no part, and none is written any more; else the words could never come back. No migration, since such a row says nothing. (5) A row with a column too many or too few, no words, or an attestation that isn't one counts as unread. *Tradeoff:* that part stays closed until an update. (6) `expungings` reads all of the corpus's tombstones and adds the purges. *Tradeoff:* slower with many, but only as parts are made and settled. (7) `seesAny` reads ten receipts at a time and stops at the first. *Tradeoff:* for a member who may see none of many limited receipts, it looks through all.

## Left open

- The notes of strangers, signed accounts and what shows a document genuine, with `keptTells`, are claude/tc-names-notes' and claude/tc-names-words'. Until then the opening of a limited document doesn't name a giver that isn't here. Nobody can meet that: no complete copy can be taken before claude/tc-program lands, so no part can bring a giver back.
- The words by which a complete copy is asked for and described, in `edge/words`, stay with claude/tc-program, by that page.

Known faults: none.

## Notices

Closed by this pull request: `nf9cbt57t`, `nt62w7ha6`, `n49dbpe5f` (`kernel/store`); `n317q9hgw`, `nzc2vycb5` (`kernel/provenance`); `na26f9yts`, `nwyrwq1dw`, `npgf1jsjk` (`intake/source-parts`). `m99y27`'s marks of what was removed (item 769) ask nothing more here: a giver's row whose receipt is gone is passed over, so it doesn't come back.

Met and landed past, none on what this branch changes:
- Items 753 and 767 or the removed link's fingerprint, each its own unit's: `nkrpg6nww` (`intake/sources`); `n0pt3bqa0`, `n2be8pv96`, `nk66nvtqq` (`slice/export`); `n4geg7zeb`, `nq0kfnq5y`, `nbvwbmnzw` (`slice/restore`); `nqw6n8g1n` (`substrate/people`).
- On packages that `app/plane` and `edge/words` only use. They are about questions, judgments, registers, amounts, filings, administrators' powers and what is published; none is about who gave something:
@@LIST@@

Questions raised for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
