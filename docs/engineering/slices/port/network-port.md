# `slice/network`: the port

22 December 2026, branch `claude/s-network`. Every item of the contract is bound. The package's 43 tests pass, all in workerd; it and `slice/public-read`, the one package that imports it, type-check, and Biome is clean.

**Not yet proved: the real asking for a timestamp.** `intake/fetch` binds nothing yet, so `timestampMade` is called but was never run. The tests stand in for it at one place (`startWith` in `src/start.ts`). Until fetch is written, the test run prints one esbuild warning about it. When it is, no code here changes; one test should start with fetch itself.

## What was done

| File | Holds |
|---|---|
| `src/consumer.ts` | `weekly-seal`: three pieces of work, none stopped by another's failure |
| `src/feeds.ts`, `gather.ts` | the change feeds; what a week's lines are; the focus of team-wide records |
| `src/seal.ts` | the trees, a project's seal, the week's, and when the next is due |
| `src/stamp.ts` | the timestamp: asked for, judged, asked for again |
| `src/open.ts` | the editions published, the lines each names, the openings |
| `src/reads.ts`, `health.ts` | `openingsAfter`, `weeksToOpen`; `sealHealth`, `sealsBehind` |
| `src/tables.ts`, `readings.ts` | 10 tables, what an export reads of them |

## Tests

- **Old, 13 in `seals.test.mjs`:** eight kept by behaviour, none lifted, since formats and tables all changed: R14 (what counts; the first and later weeks; the wake), R15 (one timestamp; every authority failing), R16 (nothing told before an opening), R17 (only the edition's own lines, once; a week still being worked). R14's padding and R18 are `slice/seal-format`'s. The other R17 (an edition not yet whole; the attestation's wake) and R30 test calls and notices that are gone. The five of `ratification/seals.test.mjs` are dropped: they test the call from signing that the published feed replaces.
- **Reversed since:** weeks from before the first run are sealed, as are a closed project's, a refused timestamp is asked for again, and an untimestamped week is not opened.
- **43 cases:** seal 21, timestamp 6, open 9, reads 7. Each refusal code and each reason a week waits has one. Of the list in `contracts/network-port.md`, those on the form are seal-format's.
- Openings are read and checked by `readOpening` and `checkOpening`, over editions published through the published record's own steps.

## Contract changes

All here. `slice/public-read` alone imports the package: it uses the type `Network` alone, which is unchanged. No notice is owed.

| Item | Change | Reason |
|---|---|---|
| `NETWORK_READINGS` | new | an export is not begun while a table has no reading. The composition root registers it |
| `TimestampUnusable`, `startNetwork` | a token stating an instant before the week ended is not kept | `checkOpening` faults such an opening for ever, so the week could never be proved |
| `WorkCounted` | "changed since" is now "a version made live, or deleted, since", and up to when the focus was said, not first asked | a comment moves no focus, so its work need not be lost; a write during the wait may move it, and a line in the wrong project would say more than was done |
| `startNetwork` | an owner with no focus reader is not waited for | `focus_unregistered` says that no later asking answers |
| `SealHealth.leftOut` | also a week left with nothing to seal | else a week whose only work was left out is told to nobody |
| `SealHealth.unsealed` | while the projects are unread, an ended week counts as not sealed | nothing can tell whether it holds work |
| `startNetwork`, cost | a wake also reads what was published, and one row of every feed where a later week has ended since the last closed | an ended week elsewhere would be found up to a week late |

## Notices

None was open on `q92c9v`.

## Decisions, each with its tradeoff

1. **What stands beside a line is stored with it** (768 bytes a line), not made again. *Tradeoff:* space, for openings that survive a purge of other lines.
2. **Each project is sealed in a commit of its own, the week in the last.** *Tradeoff:* one project's week is one step, however many lines it has.
3. **The first refusal of a timestamp ends the asking for every week,** since it is the authorities' and not the week's: a minute, doubling to a day. *Tradeoff:* a second week waits though it might have been served.
4. **A run reads, seals and asks after 20,000 things at most,** and asks for ten timestamps. *Tradeoff:* a copy long off takes several firings.
5. **Where each feed was read is not exported,** being remade from the record. A copy reads its feeds again from the start and passes over every closed week. *Tradeoff:* one long first run.
6. **`weeksToOpen` tells of a week gathered and not yet sealed** where it waits only for a record the caller does not see, so that `through` stays true without telling of it.
7. **A piece of work that throws is put off like any failure,** and the others go on. *Tradeoff:* a defect shows once a delay, in the scheduler's report, and not at every firing.

**Limits.** While one week waits for a focus, a later ended week waits behind it. If the first waits only for a record the caller cannot see, `through` still stops before the later week. It takes a copy that was off for weeks. A line that cites a record of the project purged before the week was read is still made; it can only open where an edition names that record.

## Questions

None new. Bob's open answers touch nothing here: which lines count is in `src/gather.ts` alone, and the three days, fourteen days and delays are each one constant (`FOCUS_WAIT`, `SEAL_LATE_DAYS`, `delayAfter`).

The three of `contracts/network.md`: work on a shared question and the seals in an export are built as recommended there; the open checker reading openings was settled by `slice/seal-format`.
