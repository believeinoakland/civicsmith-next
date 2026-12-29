# `slice/looks`: the port

22 December 2026, branch `claude/s-looks`. Every item of the contract is bound. The package's tests pass, it type-checks, and Biome is clean. `intake/capture` and `intake/acquisition`, which import its types, type-check too. `kernel/provenance` gained one read (see Fixes).

## What was done

| File (`src/`) | Holds |
|---|---|
| `tables.ts`, `readings.ts` | 15 tables; the looks on leads and every member's word apart from the log |
| `check.ts`, `log.ts` | Every refusal of a look; the one append, the hand-over, a run's summary, the feed of answered looks |
| `sight.ts`, `rows.ts` | What a call may see; a row as it is read; how a subject stands |
| `missing.ts`, `reads.ts` | The opening and the missing look; the reads through the handle |
| `leads.ts`, `expunge.ts`, `frontier.ts` | The ops |

## Tests
The old modules hold 96 tests (12 files of `observation-log`, and `frontier`). I triaged them by title and read only some in full, so the split is an estimate.
- **Kept, by behaviour (about 45):** each refusal, revisits, answered looks, the fence, leads, the content states, the frontier's order, pages, parts and count.
- **Dropped (about 50):** refusal numbers, served sentences, stamps, migrations, instance figures, and what turned readings into looks (acquisition's now).
- **Now in the suite: 78.** 70 run in workerd: `record` 17, `carry` 6, `sight` 7, `runs` 6, `reads` 9, `leads` 9, `expunge` 5, `frontier` 11. Eight run in Node. They cover every refusal code and the tests `looks-port.md` and `looks-verify.md` in `contracts/` said were owed.

## Contract changes
No other package's code uses any of these yet, and no other contract names `carryLook`.

| Item | Change | Reason | Users to tell |
|---|---|---|---|
| `LookRefused`'s `look_malformed` (promise) | a condition, and the name of a detail's value, must be codes too | whoever sees the look reads them, and no sight is asked for them (`jkjtqp`) | `intake/capture`, `intake/acquisition`: their codes already fit |
| `LOOKS_READINGS` | added | `slice/export` needs one from every package whose rows travel | the composition root |

**Notices:** none was open on `7zf3ds`. No citation title is stale.

## Decisions, with tradeoffs
1. **A position is the id of the last item answered,** and one the caller may not see is `position_malformed`. *Cost:* where that item is purged between two pages, the reader starts again.
2. **The feed of answered looks leaves with an export, with its last position;** the looks on leads that were answered are kept apart and never leave. *Cost:* two tables of one shape.
3. **The feed's position is exempt from purge,** so a reader's own never runs ahead of it.
4. **A described subject or a reference whose words are expunged stands alone,** and equals no other. *Cost:* two looks for one thing may then show as two.
5. **A routine revisit is judged against the last look made before it,** not the last recorded, so a late hand-over never counts on a later look; and among the looks that name nothing it does not. *Cost:* after a look that names something else, a revisit is counted on the row before that look.
6. **A subject two channels know of is listed under each,** so the record keeps which produced it (`d8fea6`).
7. **A capture's text indexed but with no reading recorded reads `undetermined`,** naming the causes. Acquisition gives both.
8. **The tally walks the level at each page,** up to 10,000 subjects. *Cost:* time. The case that writes 10,001 looks and reads two pages of one takes under two seconds in all. A long run of hidden rows was not measured.
9. **A lead's own words are kept as written,** untrimmed; limits count characters, not bytes.
10. **An export names no file for a look's capture:** it may have been purged since, and its absence would read as a fault.

## What waits on Bob, and where to change it
- **Do leads travel in an export (question 7)?** `never` on seven tables in `tables.ts`. To send shared ones alone, the shared and the private need tables of their own.
- **Who reads a capture that brought nothing in, outside any project (question 3)?** `seesAuthority` in `rows.ts`: today the whole team.

## Questions
One, technical; the recommendation is followed.
- `jkjtqp`: may a page of the frontier stop short after passing over many hidden rows, and say so? That would tell that something was hidden. *Recommend* no; measure it in use.

## Fixes

22 December 2026, from `looks-verify.md`. 16 findings: 16 fixed, V8 in part. Each code defect has a test that fails without its fix by reading; none was run against the old code. The suite now holds 88 cases of its own; it and `kernel/provenance`'s pass once each, and both intake packages type-check.

| Finding | | Why |
|---|---|---|
| V1 | fixed | A revisit is counted only on a row naming the same things, judged among the looks that name nothing it does not (`lastUnder`) |
| V2 | fixed | The home is kept whoever may see it, by a new read of `kernel/provenance`, `registeredHome`. Bytes with no home then or now are reached by their digest |
| V3 | fixed | Where nothing the caller may read is left, the answer is `nothing_to_expunge` and a hidden reason stays, for whoever sees that share to expunge |
| V4 | fixed | How a subject stands is worked out once for each page. Reads of a long history double in size, up to 1,600 rows. The test counts statements, not time |
| V5 | fixed | One limit, `LOOK_PART_MAX`, on each part of a look, wherever it enters |
| V6 | fixed | Subjects at one instant are ordered by when their row was written, which no revisit moves |
| V7 | fixed | Only a purge made after `first` moves `since` |
| V8 | fixed for references; rejected for extents | A reference's text now stands with the words that can be expunged. An extent is a place, in `found/passages`' closed forms, and the row must say what was looked at and found (`5hfczm`). See the question below |
| V9 | fixed | A purged act, or the project of a failed capture, marks and withholds the look, is reached by its id, and no reader is asked |
| V10 | fixed | The feed is no longer declared derivable: it and its last position are exported, and the looks on leads answered are in `lead_answered`, never exported |
| V11 | fixed | A channel is asked for 200 at a time, then once more for its position after the last subject answered |
| V12, V13 | fixed | Tombstones are read: which words went, whether a hold stood, and none where nothing was done |
| V14 | fixed | Each of the three promises has its cases |
| V15 | fixed | The tests register a row kind, seen by the team or by a project, as a subject and as a result |
| V16 | fixed | The test reads a look on another member's lead |

**Contract changes**

| Item | Change | Reason | Users to tell |
|---|---|---|---|
| `kernel/provenance` `registeredHome`, `RegisteredHome` | added | V2 | none |
| `carryLook` | takes no `ctx`: as it was before the port | V2 left it no use | none |
| `SubjectSeen` | a reference's text may be `null` | V8 | none |
| `LOOK_PART_MAX` | added: 300,000 bytes, about 17,000 documents in one derivation; named by `look_malformed` and `result_unknown` | V5 | none |
| `appendLook`, `registerAuthority`, `LogOpened`, `WordsItem`, `NothingToExpunge`, `FrontierLooked`, `LOOKS_PACKAGE` (promises) | as the table above says | V1, V2, V3, V7 to V10 | `intake/capture` and `intake/acquisition` name other items only |

**Known and left:** a subject looked at again between two pages stands at its new look, so a reader who had not reached it meets it only on starting again.

**Question for the coordinator** (technical; the recommendation is followed)
- `arfayn`: an extent can hold a name from the document, such as a sheet's. Should it be expungeable too? *Recommend* no: the look would no longer say where it looked. *Cost:* after the document is purged, the scheduler and the operator still read that name; members do not.
