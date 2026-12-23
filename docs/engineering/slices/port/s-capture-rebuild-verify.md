# `intake/capture`'s rebuild: blind verification

23 December 2026, branch `claude/s-capture-rebuild` at `1d8ddfe1`. Read-only. The package's own tests were not run; what follows rests on reading and on ten new probes, kept outside the repository in `/tmp/claude-0/s/470487297302/scratchpad/s-capture-rebuild/verify`. Paths are under `packages/intake/capture/` unless said.

**Found:** three defects, one gap, one standard.

## V1 (defect). A page whose stylesheet can't be read is never made again, and is tried every minute for ever
- **Where:** `src/replan.ts:105-106`, `src/derive.ts:102-104`.
- **What:** `planAgain` reads each stylesheet part and answers `"again"` when its bytes can't be had, whatever the cause. `derive` then answers `false`, and the consumer sets it due again in 60 seconds, without end. A file that is missing for good (not listed or absent as the copy was taken, or found not sound here) is not told apart from storage that is down for a moment. So one lost stylesheet costs the page its look, all its links and its digests. Before a copy is put back the same loss costs only the stylesheet, since making a page reads its kept plan and not its parts.
- **Evidence:** probe P1. The page of the first case, put back without its stylesheet's bytes. After ten firings a minute apart, `companionOf`, `digestsOf` and `linksOf` all still answer `not_derived_yet`, `page_plan` has no row, and `derive_due` is always a minute ahead.
- **Breaks:** `mqs8ht` (a failed supporting file is recorded as failed); `captureRebuild`'s promise that what is made of a document is made once it is in use (`contract.ts:273`).

## V2 (defect). `still_held` keeps the id of a holder removed later, so an export tells of a confidence
- **Where:** `src/expunge.ts:162-166` (written), `src/tables.ts:445-457`; nothing takes an id out of `holders`, and `src/clear.ts` drops a row only when no holder is left.
- **What:** `holders` is a list fixed at the first removal, in a table that now travels. If one of those holders is later removed as confidential, its id stays beside those that hold the same bytes still. Read with `gone`, which travels too, an export then says which documents hold the bytes of the one removed in confidence. The code and the report say that no copy carries anything of that ground. The id of a holder that was purged stays and travels in the same way. `remains` has the same list, but never leaves.
- **Evidence:** probe P2. A file open to the team and two archives holding it, one limited to a project; the file is removed as unlawful, then the limited archive as confidential. A day later, after the clearing, the copy holds `still_held.holders = [limited archive, other archive]` and `gone` names the limited archive with the ground `confidential`. Probe P2b: the same with a purge.
- **Breaks:** `3d7khy` (a confidence must not be told by the notice of its removal); `removalHolders`' promise in `kernel/provenance/contract.ts` that no copy carries anything of a confidential removal.

## V3 (defect). A page whose parts were still coming reads as complete until it is in use, and for good if it never is
- **Where:** `src/replan.ts:113-120` (the missing parts are written only there), `src/derive.ts` `derive` (it returns before that for a page out of use), `src/rebuild.ts:21-34`.
- **What:** the rows of the parts not yet fetched are not in `part` when the copy is taken; only the request's `outstanding` said that they were coming, and no request travels. Until the consumer makes the plan, `heldDocument` says that nothing is lacking and nothing outstanding, so the caution `page_incomplete` (`src/acts.ts:245`) isn't given either. A page that is waiting for a scan, or that has a threat, is never planned, and says so for as long.
- **Evidence:** probe P5, two images of which one was still to come. Right after the rebuild: `partsHeld 1, partsNotHeld [], outstanding 0`. Once the consumer has run: `partsNotHeld [{fetch_failed, 1}]`. The case at `test/workers/rebuilt.cases.ts` looks only after `settle`.
- **Breaks:** `captureRebuild`'s promise that each part a page lacks reads as not held; `mqs8ht`; `61jach`; `e7qaa1`.

## V4 (gap). In a copy put back, a document is in use on its old verdict before any scan there, and nobody has said that it may be
- **Where:** `src/rebuild.ts:21-34`, `contract.ts:273-282`; seen through `packages/intake/file-safety/src/files.ts` `rowOf`.
- **What:** file safety's notes travel, so as soon as a file is given again it is judged by the note made in the old copy. The contract's words ("told of again, as it was before") don't say so, the builder's report says that it "was not tried", and file safety's new case looks only after every scan is done, so its name ("every file is scanned, and ... are in use") hides the order.
- **Evidence:** file safety's own new case, stopped after `captureRebuild` and before the alarm is armed: the scanner had 0 calls, the minutes and the page were in use, and `readForUse` gave out the bytes. A file never scanned was held (`awaiting_scan`), as was the one with a threat.
- **Bears on:** `81qzj2`, `1a42tc`. The letter of `81qzj2` is met, since a verdict exists. Either say in the contract that a carried verdict holds until the new scan, and show it in the case, or hold each file until it is scanned here.

## V5 (standard). What the rebuild promises about being asked again is not tested, and a case helper has an input nothing uses
- **Where:** `test/workers/rebuilt.cases.ts:54-79`; `src/rebuild.ts:12`; `src/numbers.ts:10-30` and `packages/intake/fetch/src/numbers.ts:9-23`.
- **What:**
  - No case holds more than 100 documents, so the position the rebuild returns, going on from it, and starting again after a stop halfway are never exercised. Probe P3 did so with 230 documents and it holds: positions 100, 200, `null`, each file given once.
  - `moved` takes `lost`, "those said to be lost", and no case passes it. It is the case that would have found V1.
  - The branch for a copy that carries rows but no last number (`GREATEST`) is stated in a comment and shown by no case, in either package.
- **Breaks:** `2nzkzj` (a test proves a promise its package's contract makes), `gjgwft`; `OwnerRebuild` in `kernel/store/contract.ts` ("may be asked again from any position it returned, or from the start").

## Tried and found right
- Items for bytes held elsewhere keep the same key and words in a copy put back (P4).
- An address cut back before the plan is made, on a page with a stylesheet, its image, an address made only of a query, and a part that is gone: every part, the look and the links are as before (P6).
- One call over 100 pages of 400 parts each, the most a page has: 40,000 files given in 3.7 seconds here (P8).
- A page of 400 parts is given again whole, each file once (P7).
- No clock, randomness or state kept between requests was found in the new code, and nothing the contract excludes was brought.
