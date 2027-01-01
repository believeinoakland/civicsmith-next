# nb4fhdsha, commits 1 to 3 as built: who may learn of what
Gate = `attestationSeen` (substrate/time/src/events.ts): a row with `withdrawn_at` set, or read without that column, is seen by nobody. `asBefore()` (state.ts) is time as though nothing had been withdrawn, each call under its own sight still. "own" = the mark counts only where the attestation stands on that same event (W6): `CASE WHEN a.event = x.event THEN a.withdrawn_at END`. Lines are of commit 8f1ea9fc96; in event-acts.ts those after 731 stand 2 lower since.

## Statements that go through the gate
| File:line | Reads | Column |
|---|---|---|
| events.ts:121 attestationsSeen | an event's attestations | `a.*` |
| events.ts:829 attestationIdSeen | one by its id | yes |
| events.ts:845 to 933 concernsSeen, detailsSeen, statedSeen | concerns, kind, status, place | own |
| events.ts:964, 970 linkedEvents | participant; concern | yes; own |
| events.ts largerSeen (withinSeen, eventsWithin, withinLoops) | held within; `within` relation | own; yes (always empty there) |
| event-reads.ts:158, 476 | links; `precedes` | `a.*`; yes. Both ends are asked by `eventSeen` / the events read |
| import.ts:287 | who is named already, open to all | yes |
| neighbours.ts:117, 131, 155 | Explore: part, concern, link | yes; own; yes |
| searched.ts:300, 325, 400 | search: event, link, what a document states | `a.*`; yes; yes |
| team-time.ts:36, 100 (two halves) | `answers`; what a document attests | yes |
## Statements that ask no gate, and why
| File:line | Why |
|---|---|
| events.ts:335 sameAttestation | `withdrawn_at IS NULL`: the same word given again is a new one that counts |
| events.ts:350 sameRelation; relations.ts:30 | a relation's own attestation stands on no event, so it is never marked |
| events.ts:403 datedInOrder | marked rows left out by name; a choice of one is passed over, and holds again on return |
| events.ts:564 putOffFrom (W5) | keeps marked statuses, and a marked one never stops it; they are taken out as it is read (`keptWithout`) |
| events.ts mayLieIn | only narrows, and may answer too many; each is judged after |
| events.ts documentsOf, documentsOnce, documentsWent, limitedToOf, seenOrGoneOf | tell which documents a row names, never that it counts. For telling of a change afterward |
| events.ts attestedOnce (`eventAttestedOnce`) | every attestation, marked or not (W9 rests on this) |
| events.ts:616, 1038, 1156 dayPutOffFrom, daysBefore, offsSeen | ask the gate of `asBefore()`, since `statedSeen` has taken out what was withdrawn from this event already; else a split one would lose the day it was put off from |
| moved.ts:54 dateHeld, :65 attested | marked ones left out, in what each status keeps too; movedSince then judges by `asBefore()` |
| moved.ts purge statements | go by the days held (`WHEN`), which hold none of a marked row |
| moves-seen.ts documentsHeld; took-part.ts:27 | by the gate, with no sight: a marked row gives nobody |
| event-acts.ts:486, 533, 833 | only name candidates; `attestationOfEventSeen` judges each |
| event-acts.ts:739 merge | chooses in the order of `asBefore()`, so that a marked day governs again on return |
| event-acts.ts splitEvent | the new event is given nothing that was withdrawn before |
| withdrawn.ts:51 | a source's row alone, which every member sees |
| withdrawn.ts toTell | documents by id, kept with the cascade and shown to nobody |
| parting.ts, pieces.ts, ids-seen.ts:100, put-back.ts, expunged.ts, readings.ts | move, list, clean or rebuild rows, whoever sees them; the mark goes along. ids-seen counts a marked row only beside a seen one by the same papers |
| removed.ts (all) | tell that a letter's file gave way, to who may see that letter and to nobody else |
| relation-feed.ts | goes by who could see once; neither act writes to this feed (W1) |
| resting.ts:55, 78 (W5) | unmarked rows, or all where every one is marked; a marked part of a standing event states nothing |
| resting.ts eventsOutside, eventsResting: participant, link, cited | how a row stands by its papers, whether it counts or not, since it can come back |
| citing.ts:112 | what is cited, judged for safety; the act refuses after |
| start.ts:83, 85 | the record's test of an event or a participant: `asBefore()`. So whoever could see it still finds it held; the act on it asks time |
## Who reads the reason, who and when
`eventPutRight.withdrawn` (members alone) and `eventWithdrawn`: only the attestations by which that same call would see the event. `eventWithdrawn` is empty for whoever still sees the event, never saw it, or names none.
## Who is told (withdrawn.ts `toTell`), one cause both ways
- over the event's ids: whoever could see one marked row.
- over each participant that a marked row names: whoever could see that row. (Narrower than paper-read §2, which gave all of them the event's readers.)
- over each event linked by a standing link (W1): whoever could see a marked row, AND the link, AND one attestation of that event, marked or not. In the act's own answer only where the caller sees the link and that event.
## A joining after a withdrawal (`statedNoMore`, took-part.ts, asked by mergeEventsRun before anything moves)
Where the one still stated status, place, a concern or a larger event by an attestation that was withdrawn from the other (they were split before), it states it no more once joined. Told by `event_withdrawn` over the ids of that one: `by` the documents of each such attestation, `among` those by which that event is read then. In the act's answer only where the caller could see such an attestation (`asBefore()`). Its statement reads the marked rows without the gate, since it tells of them and counts nothing. A kind alone isn't told of: each attestation states one.

# Commit 4 as built (b99c3425bb, not read yet): who may learn of what
`eventWithdrawn(time, ctx, id)` answers by the call's own sight, and nothing where the call still sees the event or never saw it. Every new reading asks it alone, so whoever never saw the event reads as before, and whoever sees another paper reads by that.
| Where | Who is told otherwise |
|---|---|
| norms, norm-binding `seesEvent`; organisations `resolveValidity`; analysis, datasets `restSeen` | whoever could see a marked row: what names the event stays, with no day |
| obligations `matchSeen`, `isSourceWithdrawn`; money `concernsWithdrawn` | the same: `event_withdrawn` |
| obligations `limitsOnce` (rests, whom, lines, transitions) | nobody by itself: it adds the limits of marked rows, so that their readers are a reading of their own, and no change goes by the limits of what stands alone |
| obligations `datingSeen` | whoever could see the marked row by which a change was told goes on being told it |
| calendar `standsAs`, `readStages`, `observe` | the same: `item_withdrawn`; what was placed is still listed to them |
| calendar `casesOf` | everybody alike: by `TeamTime.withdrawn`, what was open to the team alone |
