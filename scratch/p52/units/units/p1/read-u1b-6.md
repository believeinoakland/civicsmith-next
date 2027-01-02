# U1b, a sixth reading: 2e7ac121f9, and its mend 460b7a67e7 (claude/br-p1-u1, pushed)
**No test was run.** Types of breach-effects (src, tests), biome and Node's parse of the three changed files: clean. origin/main not merged in, so `package-keys --check` not run.
**Found: one fault of weight 3, mended; none of weight 1 or 2; four of weight 4, left and named (4).**
BE, SR, DET, time. L: the letter's event; O: another; H: a paper that the call doesn't see. t: when L's papers were withdrawn.
Order: the table was drawn from the contracts and the code of time. n-lost-kept-id.md and n-known-until.md were opened after the fault below was found; read-u1b-5.md after the table and the reading of every asker, but before the cases were traced, so section 3 was not made independently of it.

## 1. What `eventWithdrawnAt(L)` must answer, and does now
H there or not never changes the answer; it only decides whether the askers would otherwise tell the letter.

| | Never joined | O kept, L joined into it | L kept, O joined into it |
|---|---|---|---|
| nothing withdrawn | null | null | null |
| withdrawn before the joining | t | t (L is apart) | t, by the whole record |
| withdrawn after it | t | t | t |
| withdrawn, then removed, or its file gave way | t | t | **was null: the fault; now t** |
| removed, never withdrawn | null: gone, not withdrawn | null | null |
| one paper withdrawn, another removed unwithdrawn, either order | the one's t | the same | the same; see 4.1 |
| withdrawn, then limited away from the call | null, as to who never knew it | null | null |
| withdrawn, then purged | t (time keeps whom it was limited to) | t | **null still: 4.2** |
| read anew where all see it | null | t; the letter is told by the new attestation itself | t; the same |
| brought back | null | null | null |

Three joined: each of L's columns holds with the third into either, or L and O into the third (sidesOf, keptBefore, traced for L<-O->Q both ways, L<-O and L<-Q with O lost too).
A project's own sight (SR `ownSight`) goes the same way: a paper limited to another project is H to it.

Askers, where it answers t: BE undoneNot and isUntold say not_the_office unless an attestation that the call sees tells it; isLinkedSince leaves out a cure linked from t on, while nothing else tells the letter; SR eventIs is withdrawn, which cureEventIs turns to counts where the letter is the office's own still; withdrawnSince gives t; isCarriedSince leaves out what was carried from t on.

## 2. Read against it
**The fault (3).** bo withdraws L, which he knew by a paper P beside the letter; ann, who sees H, joins O into L; P is removed. `knownBy(bo, L)` is empty then (time apart.ts, keptBefore), and the match went by `eventWithdrawn`, which names no removed paper. So it answered null: the letter stood again for bo, by H alone, and a cure linked meanwhile came into sight. In SR the same turned eventIs of a lost ACT, L's id kept, from withdrawn to counts, so its rule could go into a case again. The commit's message and the contract claim the contrary.
**Mended** in BE line.ts `withdrawnAt`: of the papers by which the whole record knew L by its id, those that the call sees or could see as they went (`thingsSeen`: seen or gone), and when the last of them was withdrawn. The match by spelling is gone. The contract needed no change.

- Whole context: right. undoneNot for the whole record is given `whole()`, which sees whatever let somebody join the two, so it is never in the last branch wrongly; isLinkedSince leaves the scheduler out before asking; eventWithdrawnAt uses nothing of the state but time, stances and whole, so that it is made without `during` costs nothing.
- cureEventIs: isOwnStill is true too where the letter can't be read or its day isn't told, so it says counts there. Nothing follows: such a cure doesn't stand, and isOther and curesBeside both ask that.
- mayTellWithdrawn goes by `eventWithdrawn` still: after a removal the reason isn't told, only that something is out of sight. Right, on the safe side.
- Could ask and don't: SR successes.ts 278-286, DET, FF, counsel-packets, filings, norm-answers ask which id or which act, not since when a letter's event is withdrawn. None needs it.

## 3. The cases, traced; the refusals in the shared helpers
| Act | Refuses | Passes since |
|---|---|---|
| bring | gathering uploads.ts:80-91 (actor, size, filing), 136-151, 179-197 | a member's small text; limitedTo DUES, which ann is in, as in older cases |
| askForDate | time dated-facts.ts:255-269, givenFact 69-81; citing.ts 59-83 | four fields, a captured paper that ann sees, a listed kind, a whole day, paragraph 0 |
| holdEvent, holdEventFound | event-acts.ts judgeEvent 247-280; event-found.ts foundAt, run | kind and status listed, nothing concerned |
| attest | attestNow after parseAttest; givenAttestation events.ts:255-275 | ann sees event, fact and paper; the same one withdrawn doesn't count as held (sameAttestation) |
| addParticipant | event-acts.ts:516-545 | the attestation is the event's and ann sees it; role author |
| withdrawEvent | time withdrawn.ts:43-56 | bo sees L; no source's row |
| mergeEvents | event-acts.ts:717-725 | ann sees both, two ids |
| judged | DET judging.ts:64-67, 103-146, 194-200, 310-322 | as in BE event-withdrawn, by the same helper |
| linkCure | BE curing.ts judgeUndone (passage_unread, not_after, not_the_office, order_untold), line.ts breachActedOn, cure_stands | the letter reads, is dated 4 August after 3 June, its author told to ann; the second breach has no cure |
| expungeDocument | withholding removing.ts:196-216 | member, sees it, ground needs no order, plain reason, no confidentiality hold |
| recordSuccess (listed-joined) | SR successes.ts recordRun, aboutJudged | ann in TIPS, a past day, the event seen, one piece |

- **BE joined-own, O kept:** bo lost, by `eventWithdrawn`; linked since: left out; read anew: isOwn is false by isWithdrawn, and ownBy finds the new attestation. Holds.
- **BE joined-own, L kept:** the last branch: the letter's own paper is seen by bo, withdrawn t. H isn't his. Holds, in the mended form too.
- **SR withdrawn-joined 1:** by ActToCall; ann is told why by O's id, whose side has L's withdrawn testimony. **2:** act unknown to the project, eventIs, last branch: a testimony rests on no paper, so it is the project's; t. Holds.
- **SR listed-joined:** asks nothing that changed; the last line is 0, since L is known to bo as L and O as O.
Limits: of bring, judged and markCitable I read the refusals, not each package beneath them; older cases pass the same calls.

**New: BE test/withdrawn-removed (two cases, never run).** Fault 3 of read-u1b-5.md, and the fault above, by one helper: L is held by the letter's date with paper P, and by H; bo withdraws; joined or not; a cure is linked since; P is removed; bo and ann are told the same as before. Before each commit the last line fails: bo would be told that the cure stands.
Fault 2 has no case: it shows only in SR, and would need this whole setting a second time there. Fault 4 none either.

## 4. Against read-u1b-5.md; weight 4, left
Its faults 1 to 4 and their mends are right, but that 3 held only where L wasn't joined or O's id was kept. Its "the withdrawal's instant stays" missed the third column.
1. Ann knew L by a paper that bo withdrew (t) and by another; she links the cure later by the other; that one is removed. It counts as withdrawn since t, so her own cure is left out for her, and she can't end it. Known withheld, nothing hidden told; as before this commit. Way out: bring the event back, end the cure. DET has the exact instant for acts (`knewUntil`).
2. L's id kept and its withdrawn paper purged (not removed): null. Only time knows whom such a paper was limited to; n-lost-kept-id.md asks for that.
3. L joined, read anew and a cure linked by that reading, then all withdrawn again: it counts from the first t, so that cure is left out for who had seen it.
4. O withdrawn, joined with L while the call saw L, O's id kept, L's papers then removed unwithdrawn: O's instant is given for L.

## 5. Left
First runs by `pnpm -w once`, at your word: those of read-u1b-5.md, 5, and BE withdrawn-removed. No notice raised or closed.
Read by nobody but me: **460b7a67e7**. 2e7ac121f9 has now been read by two.
