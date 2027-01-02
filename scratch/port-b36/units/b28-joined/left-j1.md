# Builder J1: substrate/time, substrate/calendar

**The contract of substrate/time for both units stands in commit c057a00a6** (branch claude/sm-b28-joined, pushed, types of time green). What changes after it in time is behind this contract, but for nothing named here.

## The new functions, all from @civicsmith/substrate-time
- `knownBy(time, ctx, id, at: Instant | null): readonly (readonly Id<string>[])[]`: by which documents the call knew the event by that id, before any joining or by `at`. Empty: told nothing of what was kept by that id then. It says "knew", never "sees": a paper withdrawn or gone counts, so ADD it with "and" to your test of today. A testimony or a source's row gives an empty list of documents, so ask `.length > 0` of the outer list. An event never joined answers for whoever sees or saw it, whatever `at`. It costs 3 queries and more: ask it only where the event has an alias that begins `EVT-`, or where the call sees it no more.
- `eventKnownAs(time, ctx, id): EventId`: the id to WRITE by, and the id to ANSWER in place of a kept one: the one given where the call knew the event by it, else the first it knew it by, else the one it reads the event under. One never seen comes back as given. `eventWritten` of obligations is this.
- `eventsBefore(time, ctx, entity: Id<string>): readonly EventBefore[]`: each event that had something withdrawn that the call could see, and that concerned the entity or had it take part before that; one that the call still sees in part too. `EventBefore = { by, at, reason, was: Event }`; `was.id` and `was.aliases` are only ids that the call knew. `reason` is for members alone. For nh7r4h4vq.
- `eventWithdrawn(..)` answers `documents: readonly Id<string>[]` with each withdrawal: what its attestation rests on. For section E: beside the withdrawn event stand these documents, and `restSeen` of datasets asks for them (none for a testimony, which every member sees).
- `eventPutRight` answers `undone: readonly EventBefore[]` (nt4h5t8z2), and `withdrawn` has the type `EventBefore | null`. Made-up answers need `undone: []` (ui/subjects/test/event-withdrawn.test.ts:42).

## State: BUILT, read and mended, head 0ced211d90, pushed. Open in time: `atRemoved` by a guessed id, weight 1 (read-j1.md).
## What others should know
- calendar: `standsAs`, `seenAs`, `placedAs`, `isOpenPlacing` stand in src/placed.ts. Its contract changed in comments alone.
- `eventWritten` of obligations: give way to `eventKnownAs`. `knownBy` with `null` is `ownIds(..).includes(id)`.
- The types of packages above time weren't run: of them only ui/subjects' made-up `eventPutRight` needs a change (`undone: []`).
- `event-forms`: its key list is as the joint has it now (3bd30229d8); this branch lacks that commit, so `package-keys --check` says so until the joint is taken in.
- `canon merged --dry-run`: "substrate/calendar: who must act is not stated". The landing's page under docs/engineering/slices/port/owed/ must say of substrate/calendar: nobody must act (comments alone).
## To run, once, by the last reader
substrate/time, substrate/calendar (whole suites; the new files passed already); edge/words (the contract of time has the new type `EventBefore`).
