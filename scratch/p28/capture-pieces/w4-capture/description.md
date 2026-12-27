# intake/capture: a document as evidence, written anew

*The part of this package in the family's pull request. Branch `claude/w4-capture`; page of what is owed: `docs/engineering/slices/port/owed/w4-capture.md`.*

## What it does

`intake/capture` is written whole from its contract (harvest map §6 items 528, 529, 530 and 593). It files a document as evidence by one act, whichever route brought it, and states of it: how, when and by whom each copy arrived; its grade, worked out at each reading; its weighing; how its source stands; what it was captured for; whom it is limited to and who holds it. It cuts back a paid result's address, removes a document, and gives two feeds, the export's readings and the rebuild. It alone writes documents to the record, for `intake/gathering`, `intake/review` and `intake/withholding` too. Two ops: `weigh_document` and `observations_of`.

`contract.ts` is 88,481 bytes. Past 90,000 a contract is cut again.

## How it was checked

- `pnpm check packages/intake/capture` passed: five test files over the real packages beneath it, some 35 to 50 seconds. A stand-in fills the slot after a filing, and another stands for the three packages above.
- Checked blind, and the mends that followed checked again. What was found is mended, with a test wherever the contract promises something of it; what isn't stands under "Known faults" and "Left open".
- **Not checked by a second reader:** the last mend, `b13a26658` (its diff from `3a4a9434e`), unless the coordinator says here that it was.
- Not run with the real `intake/gathering`, `review` and `withholding`: this pull request is where they first meet.

## Contract changes, and who must act

- `intake/capture` `limitDocuments` -> none: it also takes what was cut from a document given, or is a redacted copy of it, whoever holds that. Only `intake/withholding` uses it, and it lands here.
- `intake/capture` `PaidReader` -> none: its comment alone now says what `null` does for an arrival that a purge took; `paidReader` of `intake/sources` answers as before.
- `intake/capture` * -> none: the other items are as the contract had them, now bound to their code.
- What left the contract as it was divided is told by the family's pages, not by this one.

## Harvest map §6, a new item (number from the coordinator)

> **`intake/capture` is written anew from its contract** (25 December 2026, decided by the session that wrote it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) A letter is worked out at each reading; a file cut from an archive, or a page's part, keeps the ways in on which its letter may rest, for when the archive or page is gone, and marks of a paid result are still asked of them. *Tradeoff:* more is read for each grade, and nothing goes stale. (2) An arrival has a receipt of its own only where it states something the latest one doesn't. *Tradeoff:* two members who ask one address by turns write one at each turn. (3) What was observed is judged before a document is written, by rules that `kernel/provenance` holds too, until that has an item for it. *Tradeoff:* the rules stand in two places, and an address garbled by odd encodings may be refused here that provenance would take. (4) *Reading:* what was made in person isn't "given", so nothing is owed over it as over a stranger's file. (5) *Reading:* where a call sees a document and none of its receipts, the grade is C and nobody is named; so it is too for a file whose archive is gone, where any project is kept from the caller, since what the archive was limited to can't be told then. *Tradeoff:* a file of an archive that was open reads as C to them. (6) *Reading:* a paid result's address is cut out of a file's name only where it stands there by itself. *Tradeoff:* a name that merely resembles it stays. (7) A copy that came signed in is never the one by which an address is asked whether it changed. *Tradeoff:* a fetch more, for a public receipt. (8) Where it can't be told whether a document may be used, since when it has been out of use stays as last told.

## Known fault

It lets a promise fail, so nothing merges until it is mended (items 481 and 525).

- **A link from a page that the call can't see keeps a document from being limited** (`72kdx3`, `gse9ge`). `setDocumentEdge` throws where it is to withdraw such an edge as the system's own act, and `fitLinks` of `intake/review` can't keep its promise. `kernel/record` has had `withdrawEdges` for it on `main` since pull request 572, which this branch doesn't hold. *The family's to mend once `main` is merged in:* an item of `intake/capture` that calls it, and `fitLinks` calling that item. The page says how. Take this section out then, and add the item to the contract changes.

## Left open

- `kernel/provenance`: an item that judges an observation without recording it.
- `paidReader` of `intake/sources` is now asked of arrivals that a purge took, too. Read in its code: it answers true for a marked one, and nothing changes there.
- `intake/captured-files`: the comments on `whyOutOfUse` and `registerFileUse` are to allow that capture asks the reader of a document's own file too.
- The table `note` never leaves in a copy, until Bob answers `qs50tj6m6` (asked by another unit).
- `edge/words`, `app/plane` and the three packages above: what each needs is on the page.

## Notices met: close these with the pull request

Each was read. Of `intake/capture`:

- `nvqj8gnc4` (`w2v7z3`): the package is what the entry now says.
- `nbdg78tnw` (`ybn987`): the family's list; nothing here names its packages otherwise.
- `nsrappgfp` (`j69h1r`): this package holds none of a source's tables. A stranger's words never leave, which is what a reduced copy asks.
- `nxgkhyfaz` (`vkn739`): nothing is lifted out of a document here.
- `n08atcwr5` (`5mwm51`), `n16sk35x1` (`rrsk3k`), `n25pk42h3` (`n1rbbn`), `newcerc1j` (`d9hd76`), `nn8bgz41h` (`08pw87`), `ntrkq2gwa` (`qq843j`), `nvrs040ge` (`f40kxj`): the entry is unchanged, and this package no longer implements it; its key list is current.
- `n37hemscx` (`c3bj1m`), `n881bme8q` (`8fe7av`): what a link's target is shown to be is `intake/review`'s now. **Close them only once its description says that it holds both.**

Raised on `intake/capture`, and mended by another piece or with one:

- `njh20b4hs` (row 30): `served` of `Captured` and `AlreadyHeld` is filled in here; the orders that end later are `intake/gathering`'s. `slice/operations` must use it before the change is told: check its row before closing.
- `nee07ts06` (row 28): `intake/gathering`. `n9n5sk9q0` (row 29): `intake/review`. Close each by that piece's word.

## Notices left, and why

`canon notices --below intake/capture` names these too, on packages that this one uses:

- `nzb7vvby1` (`intake/captured-files`): a file altered in the store is to be put again from the next arrival of the same bytes. A job of its own there; nothing is asked of capture, whose `filesArrived` passes on what that package gives.
- `nc81j0dzq` (`v0y95w`), `nzc2vycb5` (`xvmk0h`) (`kernel/provenance`): the two kinds of a team's copy. Its table of givers waits for `qs50tj6m6`; nothing is asked of capture.

## Questions for Bob

None raised by this piece.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
