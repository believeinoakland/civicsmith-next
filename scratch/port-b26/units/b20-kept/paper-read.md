# The paper read blind (31 December 2026). This governs over paper.md.

By the code at 7df5dde727; nothing run. My own list was made before the paper was opened: the same six packages, the same finds. **Ready to build with the changes below.** The plan (one asker, at the holds; what is left found from what stands) holds. Four things weigh: W1 (somebody learns of the day), W2 (a failed try is never tried again), W3 and W4 (parts that can go).

## What must change
**W1. In three packages a member who isn't told all sees the taking happen on its day.** The paper's "PART sees nothing go" and "nobody else's changes" are untrue. action-dates (`proposals.ts:292`), citing (`free-words.ts:90`) and steps hide what is left; these three don't:
- **question-keeping.** A left line of `reworded` reads to PART `words: null, removed: false` (`raised.ts:192`, by `reads.ts:143`), and `removed: true` once taken, since `worded` stays 1. Where the line has the member's own reason, that is shown until the day and then goes. Whoever wrote why it was set aside reads it until the day (`raised.ts:191`, and `state.ts:276`).
- **guides.** `tellingTo` (`free-words.ts:51-67`): whoever set a proposal aside reads their own reason after its text went, until the day.
- **sweeps.** `tellingTo` (`free-words.ts:78-90`): the same, of an own reason, in (a) where another removed it and in (b).

Each of these tells already today, right after the removal, that something was kept. The rule for all: **what is left reads, to whoever may not be told all, exactly as it will once taken; ALL goes on reading it.** So the find of what is left is one function in the package, used by the taker and by the reader:
- question-keeping: a left line is first emptied for such a caller (`reason: null, words: null, removed: worded === 1`), then goes through `actsTold` as it is; the same in `asideOf`. No new field in `HeldActDone`: `actsHeld` may say `removed` of a left line though its words stand, and `actsTold` then empties it, or for ALL says `removed: false`. See that no other caller of `actsHeld` reads `removed` by itself.
- guides: a machine's row with `body === null` gives no `reason` to whoever isn't told all. One condition, no find needed: with no hold no reason outlives its text.
- sweeps: a left row that the caller may not read whole is told as `withoutRuns(row)`, and as nothing where that is `null`.

**W2. After an unknown answer or a throw nothing is tried again.** The pass isn't noted, `wake` stands where it was, so the scheduler holds the consumer (`kernel/scheduler/src/firing.ts:37`), and `isDue` answers no until the wake changes (`:53`): the paper's daily look doesn't run either. Instead: `KEPT` has the last whole pass, and beside it `again`, which a run that wasn't whole sets to now + 24 h, before it throws. `wake` is then the later of release + 24 h and `again`. It advances, so nothing is held or spins.

**W3. No maker in kernel/work.** An answer of `askHold` is over the store and not over a package (`kernel/store/src/holds.ts:59-85`), so the asker asks once and hands it on:
```ts
/** Takes for good, by the hold's answer for the whole team, at most so many of what a hold kept; answers how many. */
export type LeftWordsTaker = (hold: HoldAnswer, most: number) => number;
```
with `registerLeftWords` and `leftWordsTakers` as the paper has them: about 12 lines of source, 15 of contract, no logic, no test file there. litigation-holds: `askHold(store, { form: "whole" }, (hold) => …)`; where `hold.stands !== false` no taker is called and the run isn't whole (W2). Else each taker is called in the same turn, in a `try` of its own, 20 at most, each in one synchronous transaction of its package. **The answer is spent when that work returns: no `await` in a taker.** Where one answered 20, the run says `endedRows: true` and notes nothing, so it runs again. No loop within a run, and no guard against a batch that stands: each package's case shows that the second call answers 0.
So kernel/work knows no more of holds than `WordsForgetter` (`contract.ts:387`) has it know. The registry belongs beside that one: a slot in litigation-holds for each package would need an item in six contracts, citing's without room.

**W4. No new column, no `leftBy`, no migration.** The member's name is missing only where a row is marked without an expunging. Let it go through the same path as the rest, which leaves a tombstone with the name:
- action-dates `resting.ts:77-80`: no `UPDATE`; expunge and put the row back with `is_left = 1` as `:81-93` do, and return `null` there as now.
- citing `expunging.ts:192-195`: `goes(…, true)`, then `putAgain` of the row as it is with `isLeft: true`, and `continue` as now, so that `isAnyAis` isn't set by it. `leaveSuggested` (`suggested.ts:275`) goes out.

The taker then has the member from the last tombstone of that row, as in steps, sweeps (a) and guides. Rows marked before this change have none: `ITSELF`, as the paper says.

**W5. Of a left row that ALL took up since, the whole row goes, in action-dates too.** The paper puts back what they made theirs and changes the forgetter for it (section 7). Not needed: a member's words stand on the action; the forgetter (`expunging.ts:296`) and citing (`free-words.ts:164`) let it go whole already; and had no hold stood it couldn't have been taken up. Section 7's first point goes out.

**W6. The base.** `is_left`, `resting.ts` and step 3 of action-dates aren't on main: they come with `claude/br-6c` (31 December), and action-dates is on Port #40's list. This unit is built on that branch's code and merges after it. The coordinator tells Port, since action-dates changes here. Step 3 stays the last step.

## Held against what weighs most
- **Goes while a hold stands: no.** Only the answer for the whole team lets anything go, asked anew in the turn in which it goes; a hold placed between two batches stops the second. Two holds, one begun anew, one on another project or on everything: `anyStands` (`held.ts:101`) is of all. The other three grounds leave nothing.
- **Stays for good: no more, with W2.** A release arms the alarm (`acts.ts:125`), and `wake` is read from the acts, so a quiet team has its one wake. A removal that asked while the hold stood and wrote just after the release is why the day's wait is needed, and not only for D2.
- **The daily look stays, on `due` alone.** It is for what an unknown answer left, and for a stop between sweeps' two commits, with no hold in either. In a team where nothing fires that waits for the next firing: accepted, no wake for it. The contract says so and doesn't promise a day.
- **ALL learns nothing new by the day:** `hold_in_place` is answered to them at any time. No line, no feed, no count: agreed.
- **The tombstones** of one day with one ground may tell an administrator who reads an export that a hold ended. They may read the holds as well: accepted.
- **Copy put back, purge:** as the paper has it. Marks, tombstones and rows of one package are of one class or both stay behind.

## The finds, package by package
- action-dates, citing: by the mark. steps: `gone = 1` with a row of words. Exact.
- guides: exact, since nothing can be set aside once its text is gone (`proposals.ts:165`).
- question-keeping: as the paper has it, judged by `madeIn`, with `raisedOf` as it is now. What a member has made theirs since isn't an AI's and stays. The `expunged` line must be one without `proposal`, of the confidential ground, of a later `place`. `same_as` as the paper has it, in the same call.
- sweeps (a): the tombstone no older than `aside_at` is right (a run's `why` may have gone before a member set it aside); where `aside_at` is null any will do.
- sweeps (b): I looked for an act on which PART's removal leaves a proposal with no `words_expunged` in its history: `firstBeneath` notes only for `to_all` (`standing-acts/expunge.ts:362`). Where `to_call` alone went, (a)'s tombstone stands for it. So (a) and (b) together miss nothing. "Since it was taken up" is `>=`.
- standing-acts: no flaw: agreed. Old rows are found in all six.

## The decisions
| | |
|---|---|
| D1 one clock at the holds | **Agreed**, with W2 and W3. litigation-holds is on nobody's list, so nothing bars it. A second consumer, not a fourth piece of `action-holds`, whose pieces are synchronous and want `now` or nothing |
| D2 a day after | Agreed, for the race above too |
| D3 no line | Agreed |
| D4 the member's name | Agreed, from the tombstone (W4); in question-keeping and sweeps (b) from the line |
| D5 `same_as` with no tombstone | Agreed |
| D6 the shared judge not here | Agreed. Not right after either: it isn't asked for |
| D7 the four models stay | Agreed |
| Section 7 | First point out (W5). The two sentences in the contracts: agreed; W1 needs none |
| The reader in standing-acts | Agreed: a mark in sweeps would need a column and miss old rows |

## The cases
- **litigation-holds**, one new file, a taker of its own: two holds, nothing asked until the day after the second's release; one begun anew before the day; an unknown answer, then again a day later; one taker throws, the other is still asked, and again a day later; one that answers 20 is asked again.
- **Each of the six**, one case in a file of its own: PART removes under a hold elsewhere; the hold ends; the taker, had from `leftWordsTakers`, answers more than 0, then 0; the text is nowhere in the store; a member's work stands. **What PART and whoever wrote the reason read is taken after the removal and after the taking, and is the same to the letter.** That is where W1 shows: question-keeping's case has a `reworded` line with a reason, guides' and sweeps' a reason of a third member's. sweeps has (a) and (b). The refusal while a hold stands is litigation-holds' case, not repeated in the six.
- Before the first run search the old cases of question-keeping, guides and sweeps for `removed` and `reason` after a removal under a hold, and those of action-dates and citing for a count of tombstones.

## The two workers
It holds, evener so: **A** kernel/work (small now, pushed first), litigation-holds, app/plane, action-dates, guides, **steps**. **B** question-keeping, citing, standing-acts, sweeps, where W1 weighs most. No file in both. About 200 lines of source, none of migration; the suites as the paper lists them (kernel/work's own has no new case).

## Settled by the coordinator (Port B #20), 31 December 2026
W6 is wrong as to where it comes from: `is_left`, src/resting.ts and step 3 of slice/action-dates are in joint 40 and so in claude/br-provision-out, this unit's base; claude/br-6c changes none of these packages. Port #40 has said yes to action-dates and to slice/litigation-holds. The unit lands after Port's landing, and waits for no branch of the case.
