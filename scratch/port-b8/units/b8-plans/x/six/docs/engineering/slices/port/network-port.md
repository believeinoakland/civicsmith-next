# `slice/network`: the port

22 December 2026, branch `claude/s-network`. Every item of the contract is bound. The package's 55 cases pass, all in workerd; it and `slice/public-read`, the one package that imports it, type-check, and Biome is clean.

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
| `src/tables.ts`, `readings.ts` | 11 tables, what an export reads of them |

## Tests

- **Old, 13 in `seals.test.mjs`:** eight kept by behaviour, none lifted, since formats and tables all changed: R14 (what counts; the first and later weeks; the wake), R15 (one timestamp; every authority failing), R16 (nothing told before an opening), R17 (only the edition's own lines, once; a week still being worked). R14's padding and R18 are `slice/seal-format`'s. The other R17 (an edition not yet whole; the attestation's wake) and R30 test calls and notices that are gone. The five of `ratification/seals.test.mjs` are dropped: they test the call from signing that the published feed replaces.
- **Reversed since:** weeks from before the first run are sealed, as are a closed project's, a refused timestamp is asked for again, and an untimestamped week is not opened.
- **55 cases:** seal 26, timestamp 7, open 12, reads 10. Each refusal code and each reason a week waits has one. Of the list in `contracts/network-port.md`, those on the form are seal-format's.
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
| `startNetwork`, the alarm | a run that throws puts off what the others left, where any other reports that it ended rows | a thrown run reports nothing, and the scheduler would hold the consumer |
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

## Questions

None new. Bob's open answers touch nothing here: which lines count is in `src/gather.ts` alone, and the three days, fourteen days and delays are each one constant (`FOCUS_WAIT`, `SEAL_LATE_DAYS`, `delayAfter`).

The three of `contracts/network.md`: work on a shared question and the seals in an export are built as recommended there; the open checker reading openings was settled by `slice/seal-format`.

## Fixes

After the blind verification (`network-verify.md`): 13 fixed, none rejected, one owed (V9), one for the coordinator (V8). Each fixed defect (V1-V7) has a test of its own, which fails on the code of before.

| Finding | Outcome | Why, and how |
|---|---|---|
| V1 | fixed | a week closes with `left_out` wherever a gathered line was not sealed, so also where its focus was said too late |
| V2 | fixed | when one piece throws, what the others left with a past wake is put off a minute; the failure is still told |
| V3 | fixed | `sealHealth`, and a sealing with the projects unread, pass over the weeks already closed |
| V4 | fixed | while a week waits for a focus, the ended weeks after it are gathered and their focuses asked, again as each week ends; each week keeps its own first asking |
| V5 | fixed | what the feeds tell of a purge is kept (`purged`, ids only, made again from the record) and gives no line |
| V6 | fixed | a gathered week with a line the caller sees is said to wait, unless only a focus holds it |
| V7 | fixed | a sealing with nothing to do ends its leftover wait, the projects unread or not |
| V8 | not changed | the code follows the contract; see the question below |
| V9 | owed | real, but `intake/fetch` binds no `timestampMade`, so no test can reach it; one starting with fetch itself is due when it is built |
| V10 | fixed | `startWith` takes the budget; cases for a spent budget, with and without a failure, and for twelve weeks to stamp |
| V11 | fixed | cases for an asking that throws while an edition waits and for the reverse, each with its delays |
| V12 | fixed | a case for a week whose only record's focus was never said |
| V13 | fixed | the case counts rows as well, over feeds of one change and of fifty more, and once a later week has ended |
| V14 | fixed | both comments say what is, not what is to come |
| V15 | fixed | `n8zqgv` is cited where the oldest goes first: `oldestUngathered`, `oldestUnstamped`, `openEditions` |

The contract changed in words only (`startNetwork`, the alarm). `slice/public-read` alone imports the package, for the type `Network`, so nothing there changes.

**For the coordinator (V8).** `sealsBehind` turns from `null` exactly 14 days after the oldest week's end, so an administrator who asks daily can work out the week, and so when a hidden project alone was worked on. It takes two weeks without a timestamp. Either the contract says that the week can be worked out, or the answer is made coarser: told only from a day that several weeks share, such as the first of a month, which tells administrators later.
