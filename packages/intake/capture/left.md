# `intake/capture` written anew: what is left

For the coordinator and the two blind checkers. Taken from the workers' notes; it goes once it is taken in.

## What was done

- Every section of `contract.ts` is coded anew, 12 suites with 86 cases, and `CLAUDE.md` says where each thing is. All tables are migration step 1.
- By their own accounts nobody opened the earlier code. Worker J once ran `wc -l` over its files in the main checkout, and saw names and line counts alone.
- Worker R9 read parts of other packages' tests and sources beyond its task.
- `slice/restore`'s `whole` case names the tables that change in a copy put back. `slice/operations`' `matching` suite passed on worker Q1's commit, and was not run on the later ones.

## Contract changes

- New: `ARRIVAL_ID`, `ArrivalId`, `ArrivalNamed`, `arrivalNamed`: an arrival's name, which answers still once its document is expunged.
- `arrival` in `Captured`, `AlreadyHeld` (`null` where the act filed none) and `Arrived`: used by `intake/sources`; `Arrived` by `slice/content` too.
- `documentsGone.stillHeld`: used by `intake/sources`, `slice/docket`, `slice/case-drafts`, `slice/contradiction`, `slice/import`.
- All of them, `edge/words` and `ui/entry` type-check unchanged. The lines below must stand in this unit's page under `docs/engineering/slices/port/owed/`, where the merge reads them.

## Must act

- `intake/capture` `Arrived`, `arrivalNamed`, `ArrivalId` -> `intake/sources`: build `arrivalsGiven` and `withdrawnOf` on the arrival's name; keep it, and its document's id, with each giver.
- `intake/capture` `Captured`, `AlreadyHeld` -> `intake/sources`: `pullItem.filed` now carries `arrival`; keep it with the item.
- `intake/capture` `documentsGone` -> `slice/docket`: raise "still published" for each edition or entry that carries a document of `stillHeld`, and nothing on `null`.
- `intake/capture` * -> none: a field more, which readers may pass over; the other comments promise the same.

## Notices taken

None were open.

## Technical decisions, each with its cost

- Every fetch is directed as `request`, by the row written before it, so that the alarm can finish it. One row more for each capture.
- A limited copy's bringer is who approves it, its holder the original's. Two originals of two bringers with the same copy, approved by one member, throw.
- Attestations count unless the call sees a home that not every reader of this document does. Who sees both reads "not co-attested".
- A purge of one document clears its files within a day, not at once: finding them at once needs a look over every file.
- `http` and `https` of an address are compared as one: two pages that differ only so are versions of each other.
- Digests of a page are made for a certain stack only; any other page is compared by its bytes, so a repeat may be missed.
- A CSV is held to a sheet's limit, by its media type or its name: its bytes show only text.
- All tables are step 1, though no ruling records it: nothing is installed. A copy of the earlier tables can't be put back.
- An act's `host_held` waits for the scheduler and ends at once in a member's call: a sweep's result comes a minute later.
- `useJudged` opens a transaction of its own, as the contract gives it none: called inside another's, it throws.
- `stillHeld` is `null` for every confidential removal: a published case's owner hears of it by capture's own item alone.
- The names of a confidentially removed document's arrivals stay, for administrators: they show how many came, and in which years.
- A page fetched again while its parts are coming gets a receipt, never only an observation, since its parts must name one.
- A second sighting of a page takes up no parts: capturing it again doesn't complete it.

## Gaps in the contract

- `CaptureStart` has no client of the archive worker, so what `needs_memory` waits for good. No code tells of a file too slow to unpack: it is tried once a day.
- `superseded` can't be reached: a proven version is always held, and is then the target told.
- `HolderTold` names the holder or the owners, never both: a holder who left the projects can't act, though the active holder alone is told.
- Reasons for a release and a retiring may be one line only, by the record's rule; the contract says 2,000 characters.
- `own_host` also stands for hosts that can't be read for a moment, which ends a page's parts. `PartNotHeld` has no word for "nobody asked".
- A run over the team has no member, so nobody but the assistant sees or stops its requests.
- An archive that lacks files has no caution at release. `redactDocument` has no code for a member's copy over its limit.
- `requestCapture` answers `act_not_in_force` for a document removed as it worked. `corroborateCopy` says `not_posted` of a retired copy.
- `boundaryMissed` is kept and told nowhere; `wholeElsewhere` never says that something followed the path.

## Possible questions for Bob (none raised)

- The canon has a release attested by the member's key; the contract asks only their own session.
- Administrators see material limited to discoverable projects they never joined. It is `kernel/authority`'s sight; a screen must not say "members only".
- No act takes a match back, so a posted copy that a paper was matched with can't be retired while the match stands.

## What no test holds

- `visit_over` and a page asked again for its visit; a store that is down midway; a body read in many calls; a takeover of a page that came signed in.
- `needs_memory`, a run that dies while cutting, TAR in bzip2, XZ, Zstandard or 7z; an archive's index that answers for a folder; verdicts by timestamp.
- An owed look at a cut; an approval whose original changes as its copy is read; the rebuild by its own suite is over the same store, not a new copy.
- `arrivalNamed` while a forgetter runs, and in a copy put back; a waiting copy against an upload in confidence; a member whose activity can't be read.
