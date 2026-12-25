# intake/withholding: what is held back, and what is taken away, written anew

*The part of this package in the family's pull request. Branch `claude/w4-withholding`, at its head; page of what is owed: `docs/engineering/slices/port/owed/w4-withholding.md`.*

## What it does

`intake/withholding` is written whole from its contract (harvest map §6 items 528, 529, 530 and 593). It limits a document to named projects, opens it to the team and hands it on; flags what may need redacting, makes the redacted copy and approves it; removes a document that may not be held, and tells what was removed and who still holds its bytes; and cuts back the address of a paid result in every place that kept it. Each act is one transaction that judges the whole first and then calls down what `intake/capture`, `intake/gathering`, `intake/review` and `intake/attestations` hold, and what packages above registered.

`contract.ts` is 61,774 bytes. Past 90,000 a contract is cut again.

## How it was checked

- `pnpm check packages/intake/withholding` passed over the last code (41 tests, over the real packages beneath it), with the branches of `intake/capture`, `intake/gathering` and `intake/review` merged in, `bc45d1d54` of review among them. It hasn't run over today's `main`.
- Checked blind once: eleven findings, all real, all mended, each with a test but the bounds now stated in comments and one refusal (too much told by the redactor to be kept). A blind check of the whole package over that mend follows; its result is to be added here.

## Contract changes, and who must act

None asks another package to act. All are comments: `BytesHeldCode`; `openToTeam`, `handOver`, `limitToProjects`, `flagForRedaction`, `passOverCandidates`, `redactDocument` (their bounds; removals over 500,000 bytes together are `arguments_malformed`); `redactionsOf` (`refused` is of the last try); `approveRedaction` (a limited original nobody weighed gives a copy nobody did); `cutPaidAddress` and the head's order of a cut (the reasons kept here). It passes the member's context to `cutReviewed`, as `intake/review` asks. What `app/plane`, `edge/words`, `intake/sources` and `slice/registers` need is on the page.

## Harvest map §6, a new item (number from the coordinator)

> **`intake/withholding` is written anew from its contract** (25 December 2026, decided by the session that wrote it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) Opening and handing on judge every document as it stood, then write once. (2) What still holds removed bytes is judged at each reading and tidied once a day. *Tradeoff:* more is read, and nothing told is stale. (3) After a redacted copy is expunged, its redaction stays with the original, told to nobody. (4) A redacted copy whose original is expunged can't be limited again, not even by whoever brought both. *Tradeoff:* nothing kept says who brought the original, and what can't be checked is refused (`72kdx3`). (5) A cut puts the shorter reason in place with no tombstone, being no expunging. (6) *Reading:* a cut with nothing to cut is refused under a hold too. (7) A place is flagged once while it stands, and a machine doesn't flag again what a member took or passed over. (8) A redaction whose copy the call may not see is left out whole. (9) A copy takes the original's name only where it is of the same format; an approved copy of limited material, and one that gave way, have none. (10) *Reading:* only expunging asks the password; opening and approving are never undone and don't (item 462). (11) An item is keyed by document, ground and day.

## Known faults

Each lets a promise fail, so nothing merges until it is mended (items 481 and 525).

- **A redacted copy's reason that is a paid address and nothing more stays whole after the cut** (`pv4be6`; `cutPaidAddress`: "in every place that kept that very address"), in two places, neither this package's: the copy's arrival (`cutArrivals` of `intake/capture`, flaw notice `n8psfhbz8`) and its receipt (`cutReceiptAddress` of `kernel/provenance`, flaw notice `nem7tjwxb`). Seen by running it. The mend is in each notice; nothing changes here but a test that the cut reaches both.
- **A link from a page that the call can't see keeps a document from being limited** (`72kdx3`): `setDocumentEdge` of `intake/capture`, flaw notice `nk12mkxt0`. It is told in full in the part on `intake/review`.

## Left open

- Seven technical gaps in contract comments, with recommendations, on the page under "For the canon": `Arrived`, `DocumentExpunged.underHold`, `remains.waits`, `Redaction.approved`, `BroughtByAnother`, `giveWayToCopy`, `flagForRedaction`.
- `giveWayToCopy` throws for a demand that no profile lists, for words that can't be kept, and for the document's own bytes: `slice/registers` must refuse them first.
- Every package that registers a forgetter or a resting reader must be named to `startWithholding` and do so at its own start, or no document can be removed or limited.

## Notices met: close these with the pull request

Each was read, and asks nothing of this package's code.

- `neq1dy5wh` (`8fe7av`), `nz76n9gkq` (`c3bj1m`): how near a web archive's copy must be to show a link's version; this package judges no link.
- `nqhxxws2v` (`vkn739`): streets stay in the lists of what agendas name; this package keeps no such list.
- `n0fq2eh69` (`ybn987`): the family's list gains `intake/source-parts`; this package only cites the entry.

## Notices left, and why

`canon notices --below intake/withholding` names these too, on packages it uses:

- `n8psfhbz8` (`intake/capture`), `nem7tjwxb` (`kernel/provenance`): the first known fault. `nk12mkxt0`: the second.
- `n3e0y2cwa` (`intake/review`, `forgetReviewed`): met by `bc45d1d54`; closed by the part on `intake/review`.
- `nc81j0dzq` (`v0y95w`), `nzc2vycb5` (`xvmk0h`), on `kernel/provenance`: the two kinds of a team's copy; that package's to answer.
- `n64q7711z` (`kernel/provenance`, `ServedWithPage`), `nbcbp264x` (`intake/fetch`, `RenderLoad`), `nckq250j3` (`fleet/browser`, `Load`): when an archive took each load of a page; this package renders and states none.
- `n1stn6078` (`kernel/store`, `closeRestoration`): closing a large copy in several calls; a job of its own there.

## Questions for Bob

None.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
