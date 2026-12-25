`substrate/time` gains the reads that what is due, expected or late will ask by, among them `teamTime`, an event as the whole team sees it. The code of what is due moves into a folder of its own, `src/calendar/`, which reads time only through the contract. The next unit can then move that folder to `substrate/calendar`.

- **New in the contract,** word for word from the paper `splits/contracts/substrate-time.ts`: `teamTime` (`TeamTime`, `TeamEvent`, `TeamDocument`), `eventListed`, `attestationSeen`, `eventGrade`, `noHypothesisCited`. `eventsResting` and `eventKinds` keep today's words until calendar's part leaves them.
- **`src/calendar/`:** the seven files of what is due are moved, with calendar's half of the files that served both. `src/calendar/time.ts` is its only import of time's code, and no statement there names a table of time. `src/with-calendar.ts` answers the contract's calendar items through time's handle, so no user changes.
- **Whether an event was put off** (`n7tfaedzg`) is judged for each call from what it may see. A status that puts an event off keeps everything that gave its day then, and the statuses before it. A limited document so changes nothing told to a call that may not see it, whatever is read again, merged or split since.
- **The grade of an event's governing attestation** (`namzcrbh7`) is undetermined where the call may not see that attestation: in a relation's ends, in `event_concerns` and in `placed_in_stage`.
- **Taking up a proposal** (`n800w5111`) of a date marked stale leaves the mark; only `recordDatedFacts` takes it away.
- **Found on the way and mended:**
  - `Event.aliases` left out an event merged into one that was itself merged since.
  - A walk left out the placement of an event merged after it was placed.
  - A member's choice of an attestation whose document was since purged passed over an earlier choice that still stood; it now counts for nothing.

What calendar's builder removes and writes is in `docs/engineering/slices/port/owed/w3-time-reads.md`.

## How it was checked

`pnpm check packages/substrate/time` passed whole, after merging `main` in (which changed nothing in this package) and with the last mend; only the layout of one test file was changed after it. No other package changed, so none was run. Biome is clean.

- **New tests:** `test/workers/team.cases.ts` runs six histories, each with and without a limited document, and the three migrations from the shape before; one case in `proposals.cases.ts` covers the stale mark.
- **Tests moved:** calendar's cases moved with its code and kept their assertions. One case of `calendar/scan.cases.ts` expects the new shape of `put_off_from`.
- **No test of its own:** the mend for a choice whose document was purged. Only its migration is tested.

## Contract changes

`substrate/time`: five functions and three types are new and have no user yet. No other item's words or shape changed. **Must act:** none. `canon merged --dry-run`, run on the merged branch: the merge would raise no contract notice. The only code changed since is behind the contract.

## Technical decisions, as the text of a §6 item

**`substrate/time` answers what the whole team sees, and keeps what gave an event's day when it was put off** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (a) A status that puts an event off keeps every dated attestation of the event at that moment, in the order they governed, and the earlier statuses back to one that every call sees; each call takes the first it may see. *Tradeoff:* a few more entries a status, against working the past out from the present, which told of limited documents. (b) A merge chooses the kept event's dated attestations again, the governing one last, so its day stays for every call. *Tradeoff:* several choices are written where one was. (c) A choice whose document was purged counts for nothing. (d) For a status held before this, the migration takes what governed beside the one kept from what is held as it runs, since the older data never kept it; an event whose latest choice was purged is refused as stale until the rebuild has run. (e) `teamTime` reads whole events and keeps each for one reading. *Tradeoff:* some more indexed reads in the daily scan. (f) *Reading:* lateness and expected meetings date an event by the attestation that governs among those open to the team. (g) `eventsResting` asks `eventsOutside` of every event placed: slower the more is placed, and run only when a document is limited. (h) Small plumbing is written in both time and calendar until the folder is a package.

## Notices

- **Closed by this pull request,** each read:
  - The flaws `n7tfaedzg`, `namzcrbh7` and `n800w5111`, mended here.
  - `n5g4bfkda`, `n9dcd0grj`, `ngf28z2ky` (the canon's entries divided for this split) and `nvat5tka8` (a team's copy is of two kinds: no table of time's is a source's). They ask nothing of the code.
- **Left open on `substrate/time`,** none on what this branch changes in behavior:
  - `n6kdt9e6v`: a date held ungraded takes no later letter. The mend needs a table beside the append-only `dated_fact`, and a new promise in `recordDatedFacts`. It is for time's next unit, whose paper has it; this branch doesn't touch how dates are graded.
  - `nyxxf5yaz`: a stage overdue again after its event was off is not raised anew. The mend needs what was raised to be marked as ended, which `substrate/calendar`'s paper promises with the taking out of a stage. This branch moves that file and leaves how it raises as it was.
  - `nj4eqstbz`: a member may take an item out of a stage again. A new act, for `substrate/calendar`'s unit.
- **Left open on packages that this one only uses:**
  - `kernel/grammar` `ncpfvrevj`: numbers in front matter, which time doesn't write.
  - `kernel/store` `nth26ce81`: the two kinds of a team's copy (item 556), to be built there.

## Left open, and known faults

What is owed is in the unit's page. No question was raised for Bob. No fault of what this branch changes is known; `n6kdt9e6v` and `nyxxf5yaz` above stand on `main` already, in code it leaves as it behaves.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
