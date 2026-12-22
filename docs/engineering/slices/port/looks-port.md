# `slice/looks`: the port

22 December 2026, branch `claude/s-looks`. Every item of the contract is bound. The package's tests pass, it type-checks, and Biome is clean. `intake/capture` and `intake/acquisition`, which import its types, type-check too. No other package was changed.

## What was done

| File (`src/`) | Holds |
|---|---|
| `tables.ts`, `readings.ts` | 14 tables; the looks on leads and every member's word apart from the log |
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
| `carryLook` | takes the handing call's `ctx`, second | A look must keep the document that was a capture's home when it was recorded, and `kernel/provenance` answers a home only to a call | None yet. `intake/acquisition`'s notes plan to use it for ties' derivations; later steps and the assistant |
| `registerAuthority` (promise) | where the recording call could not see a capture's home, the home held at the read stands for it | the same limit | none |
| `LookRefused`'s `look_malformed` (promise) | a condition, and the name of a detail's value, must be codes too | whoever sees the look reads them, and no sight is asked for them (`jkjtqp`) | `intake/capture`, `intake/acquisition`: their codes already fit |
| `LOOKS_READINGS` | added | `slice/export` needs one from every package whose rows travel | the composition root |

**Notices:** none was open on `7zf3ds`. No citation title is stale.

## Needed from another package
- **`kernel/provenance`: a capture's home without sight,** as `purgedBundle` answers for the record. Until then, where the recording call could not see the home, and that document is purged later, the scheduler is not told so and the look's words cannot be expunged by the purged thing. If the bytes are captured again, that look is shown again. The scheduler sees every document, so this arises only for a member's or a run's own look at bytes held under a document hidden from them. The place to change is `Viewer.capture` and `homesOf`.

## Decisions, with tradeoffs
1. **A position is the id of the last item answered,** and one the caller may not see is `position_malformed`. *Cost:* where that item is purged between two pages, the reader starts again.
2. **The feed of answered looks and its last position are declared derived,** so none of their rows leave: some are of looks on leads. *Cost:* a copy put back numbers the feed afresh.
3. **The feed's position is exempt from purge,** so a reader's own never runs ahead of it.
4. **A described subject whose words are expunged stands alone,** and equals no other. *Cost:* two looks for one thing may then show as two.
5. **A routine revisit is judged against the last look made before it,** not the last recorded, so a late hand-over never counts on a later look.
6. **A subject two channels know of is listed under each,** so the record keeps which produced it (`d8fea6`).
7. **A capture's text indexed but with no reading recorded reads `undetermined`,** naming the causes. Acquisition gives both.
8. **The tally walks the level at each page,** up to 10,000 subjects. *Cost:* time. The case that writes 10,001 looks and reads two pages of one takes under two seconds in all. A long run of hidden rows was not measured.
9. **A lead's own words are kept as written,** untrimmed; limits count characters, not bytes.
10. **An export names no file for a look's capture:** it may have been purged since, and its absence would read as a fault.

## What waits on Bob, and where to change it
- **Do leads travel in an export (question 7)?** `never` on six tables in `tables.ts`. To send shared ones alone, the shared and the private need tables of their own.
- **Who reads a capture that brought nothing in, outside any project (question 3)?** `seesAuthority` in `rows.ts`: today the whole team.

## Questions
One, technical; the recommendation is followed.
- `jkjtqp`: may a page of the frontier stop short after passing over many hidden rows, and say so? That would tell that something was hidden. *Recommend* no; measure it in use.
