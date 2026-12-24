# `intake/capture` written anew: what is left

For the coordinator and the two blind checkers. It goes once it is taken in.

## What was done

- Every section of `contract.ts` is coded anew, with 12 suites of 86 cases in all. `CLAUDE.md` says where each thing is.
- Nobody opened the earlier code, by their own accounts. J once ran `wc -l` over it in the main checkout (names, counts). R9 read parts of others' tests and sources beyond its task.
- `slice/restore`'s `whole` suite passes; `slice/operations`' `matching` passed on Q1's commit and was not run on the later ones. The other users are type-checked alone.

## Contract changes (notices taken: none were open)

- New: `ARRIVAL_ID`, `ArrivalId`, `ArrivalNamed`, `arrivalNamed`: an arrival's name, which answers still once its document is expunged.
- `arrival` in `Captured`, `AlreadyHeld` (`null` where the act filed none) and `Arrived`: used by `intake/sources`; `Arrived` by `slice/content` too.
- `documentsGone.stillHeld`: used by `intake/sources`, `slice/docket`, `slice/case-drafts`, `slice/contradiction`, `slice/import`.
- All of them, `edge/words` and `ui/entry` type-check unchanged. The lines below stand in `docs/engineering/slices/port/owed/p10-capture.md` too, where the merge reads them.

## Must act

- `intake/capture` `Arrived`, `arrivalNamed`, `ArrivalId` -> `intake/sources`: build `arrivalsGiven` and `withdrawnOf` on the arrival's name; keep it, and its document's id, with each giver.
- `intake/capture` `Captured`, `AlreadyHeld` -> `intake/sources`: `pullItem.filed` now carries `arrival`; keep it with the item.
- `intake/capture` `documentsGone` -> `slice/docket`: raise "still published" for each edition or entry that carries a document of `stillHeld`, and nothing on `null`.
- `intake/capture` * -> none: a field more, which readers may pass over; the other comments promise the same.

## Technical decisions, each with its cost

- Every fetch is directed as `request`, by the row written before it, so that the alarm can finish it. One row more for each capture.
- A limited copy's bringer is who approves it, its holder the original's. The same copy approved again by them, of another original, is a second sighting (by reading, no test), and stays with the first original's holder.
- Attestations don't count where the call sees a home that some reader of this document doesn't: who sees both reads "not co-attested".
- A purge of one document clears its files within a day, not at once: finding them at once needs a look over every file.
- `http` and `https` of an address are compared as one, so two pages may read as versions of each other.
- Digests are made for a certain stack only: any other page is compared by its bytes, and a repeat may be missed.
- A CSV is held to a sheet's limit, since its bytes show only text. `useJudged` opens a transaction of its own: called inside another's, it throws.
- All tables are step 1, though no ruling records it: nothing is installed. A copy of the earlier tables can't be put back.
- An act's `host_held` waits for the scheduler and ends at once in a member's call: a sweep's result comes a minute later.
- `stillHeld` is `null` for every confidential removal: a case's owner hears by capture's item alone. The arrivals' names stay, for administrators, and show how many came.
- A page fetched again while its parts are coming gets a receipt: one more. Later, capturing it again doesn't complete it.

## Gaps in the contract

- `CaptureStart` has no client of the archive worker, so what `needs_memory` waits for good. No code tells of a file too slow to unpack: it is tried once a day.
- `superseded` can't be reached: a proven version is always held, and is the target told. `requestCapture` says `act_not_in_force` of a document removed as it worked.
- `HolderTold` names the holder or the owners, never both. A holder who left the projects can't act; only capture's own item, of material unlawful to hold, tells the owners too.
- Reasons for a release and a retiring may be one line only, by the record's rule; the contract says 2,000 characters.
- `own_host` also stands for hosts that can't be read for a moment, which ends a page's parts. `PartNotHeld` has no word for "nobody asked".
- A run over the team has no member, so only the assistant sees or stops its requests. An archive that lacks files has no caution at release. `redactDocument` has no code for a copy over its limit.

## Possible questions for Bob (none raised)

- The canon has a release attested by the member's key; the contract asks only their own session.
- Administrators see material limited to discoverable projects they never joined. It is `kernel/authority`'s sight; a screen must not say "members only".
- No act takes a match back, so a posted copy that a paper was matched with can't be retired while the match stands.

## What no test holds

- `visit_over` and a page asked again for its visit; a store that is down midway; a body read in many calls; a takeover of a page that came signed in.
- `needs_memory`, a run that dies while cutting, TAR in bzip2, XZ, Zstandard or 7z; an archive's index that answers for a folder; verdicts by timestamp.
- An owed look at a cut; an approval whose original changes as its copy is read; the rebuild by its own suite is over the same store, not a new copy.
- `arrivalNamed` while a forgetter runs, and in a copy put back; a waiting copy against an upload in confidence; a member whose activity can't be read.
