# Reading of J1 (substrate/time, substrate/calendar; and b6c8f1104, 90bee407a)

**SOUND after the mends.** Read: fad3a48c8..c5d89f53e6 and the two older commits. My commits: 5e0f80e4d3 (calendar), 0ced211d90 (time). Types of both packages green; biome ci clean. Ran: placed-joined, known-by, named-then, one pass each. Known-by failed once before that on a context that my new case had made itself: a needless run, the same slip that pr-j1.md already told of.

## Mended
1. **(weighed) A scan raised a step by the place of a hidden placing.** `observe` kept a joined event once, at the place of its first placing, with all their numbers. Ann places hidden B, Bo then places C and A, and B is joined into A: Bo's step is timed from C, but `overdueRaised` told him A. Where C had been withdrawn, his step read undetermined and he was told overdue all the same. Now each placing is kept by itself (`placed` is one number, `foundAs`), in `anchors`, `held`, `withdrawn` and `before`; about as many lines as before. New case. `overdueRaised` has no caller outside calendar today, so no screen showed it.
2. **A placing's date.** One millisecond after the clock wasn't enough where the clock went back since the joining: its maker wasn't told of it and could place it twice (Arch's condition). Now it is one millisecond after the joining, whatever the clock says. No case: read only.
3. **Told too little (b6c8f1104).** `asTold` named a joined id only with no `since`. Who had known B by a second paper, added before the joining, was no longer told that A is B, while `eventKnownAs` did name them B. Now by `ownIdsOf`, and the sentence at `eventIdsSeen` with it. New case.
4. **A timeline over an unseen id.** X says openly that it concerns hidden B; B is joined into hidden A. Bo's timeline over A's id gave X, over an id never held nothing: so A was told to be held, and to be B. `eventsOver` now asks for the id that X states. Over B's id he reads X as before. New case.

## The questions asked
- **The millisecond: is it true?** The order is, the millisecond isn't. It only happens to who knew the event by no id before a joining of that very millisecond. An order of writing would be cleaner, but time's joinings and calendar's placings have no number in common, and `readAt` in calendar's state.ts does the same for files. Left so.
- **One member, one placing:** holds. `held` is asked by `placedAs` and nothing is awaited between it and the insert; the case tries both ids, and the unmoved clock.
- **The column:** sound. `counted` is the row's number, unique over both tables; `moveOut` names its columns; an older copy comes forward by step 3, with a case.
- **Overdue who wasn't before?** Only by ruling 5 and by the cost under ruling 1, both agreed, and by finding 1, mended. **No longer told?** Only who came by a paper added after the joining (ruling 1).
- **`knownBy`, `eventsBefore`, `undone`, `documents`:** nothing found. Both ends and the link must have been seen as of the withdrawal; `reason` and who withdrew go to members alone; the documents are those the reader sees or saw.
- **The three changed old expectations** (two cases): each was untrue by ruling 2, since they asserted that a joined-in id is answered. The code wasn't made wrong to fit them.
- **90bee407a:** `usesSeen` is right, count and refusal (`act_standing`) included.

## For the coordinator, not mended here
- **obligations src/powers.ts:211 (`linkUse`) writes the id that stands** (weight 3). Ann knows only B, which was joined into A, and links a use: it is kept by A, and after a parting she has it no more. One line: `eventKnownAs(state.time, ctx, event.value.id)`. It is not in the paper; it belongs to the builder of obligations.
- **obligations src/matched.ts:44 (`usesRemoved`)** takes the latest act by the id it was kept by (weight 1): a use linked by B and unlinked by A after the joining still counts as linked when B's paper goes, so that something is told to have gone of a use that no longer stood.
- **time src/removed.ts `atRemoved`** (weight 1): asked by the id of an event that the call doesn't see, it tells what went of a statement about it, also where that named the one joined in. It takes a removal and a guessed id.
- **`knownBy` compares strictly, to the millisecond.** A package that dates to the second (obligations, for one) and keeps something in the very second of a joining may not tell it to its own maker, if they came by a later paper. Its builders should know.
- What a scan found before this landing of events joined earlier still has no `placed`: who knew only the one joined in reads that as never raised until the next scan.

## To run, once, by the last reader
As left-j1.md says: the whole suites of substrate/time and substrate/calendar, and edge/words. I ran none of them: my mends touch the scan, timelines and aliases, which older cases cover too. I searched the old cases of both for aliases, timelines over an event and `before`, and found none made untrue; I did not walk the old scan cases one by one.
