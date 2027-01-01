# Reading of J2's part (reader R-A): obligations, obligation-forms, analysis, datasets, ui/subjects, edge/words
Head read: 664891725b. My commit: b6212a34d5. No second reader of the whole is needed; the coordinator reads b6212a34d5.

## Mended
1. **(Weighed.) A duty could be recorded as met to people who read it as undetermined** (analysis calculations.ts `occurrenceEvidence`). Since J2 a calculation that is stale to the whole record, if only by something that some see (a table in a project), kept `meets: true` though the event that its rule began by was withdrawn: `restsOnWithdrawn` was no longer asked of a stale one. Obligations record changes by what the whole record is told (`entriesOf`: `one.meets`, or that of a doubt), so whoever doesn't see that table would have had "met" recorded, while their page said that it can't be told. `meets` is null there again. The same for the `meets` of a doubt among the stalings, which was so before J2 too. Case: analysis behind-stale.
2. **(The flaw handed over.) A table of uses frozen after a joining** told whoever saw the other event alone that it was a use. `HeldUse.known` (obligation-forms, moved there from obligations for room) has the papers by which its maker knew the event by the id of each link that stands, as it was linked; datasets `composeUses` asks for any one of them, for a row and for the numbers of undated and canceled acts. Case: datasets uses-since (the page and the table tell the same people, before and after the act is canceled). *Tradeoff:* whoever knew the event by another paper than its maker did isn't shown the table.
3. **A match dated in the next second** (`keptAt`). It can't make a duty met late: that goes by the day of what met it, never by when it was matched. But a pass of the record in that same second left it out and the next came an hour later, so "overdue" stood recorded, or was newly recorded, for that hour. The pass now comes again a second later (obligations transitions.ts `isAhead`). Case: obligations kept-ahead. Left as it is: for up to that second the page itself doesn't count the match.

## Asked and found sound
- `Occurrences.withdrawn`: by the reader's own sight, held against the duty now; nothing of a duty that was withdrawn before, of a day that is being worked out, or of an event outside the limits. The ids are those that the call knew.
- `event_withdrawn`: `countedOf` picks among the same calculations as before, so no state changes, only the reason; what measures days still running carries no such event.
- `standsOn` and the frozen table. Ruling 5 (wider than the paper) is right: a table that says "met" by one calculation would else tell whoever sees the withdrawn event of another that may have met it earlier. What it leaves out tells nobody otherwise. A table frozen before reads as it did, and by the joined half of `restSeen` to fewer, never to more.
- Ruling 6 (wider than the paper): agreed. What set the duty off is told as gone by the duty itself, so nothing goes in silence; a match under a trigger that the duty no longer has belongs to no occurrence that anybody reads.
- `metBy`, `usesRemoved`, `linkUse`, `sawEvent`, `startedSeen`, `keysOf`, analysis `restSeen`: each asks `knownBy` with the id and the time of the act. An event that was never joined reads as before.
- `factDate`: money answers both sights by the id that stands, so the reader's own list leaves out only what they don't know.
- ui/subjects and edge/words: the sentences say what was recorded and withdrawn, and not that a law is in force or a duty is over.

## Seen, not mended
- datasets `unlinkedOf`: a table asked for by named powers leaves out of its number of unlinked acts one that is a use of a power it doesn't name. Whoever sees the act and not that power (or that use) could find the number one short. It was so before this unit, for any hidden power. Weight 1; a notice, or a line of the coordinator's, is due.
- datasets dates by the millisecond, so `keptAt` bears on it only within one millisecond of a joining.

## Runs
Types of obligation-forms, obligations, datasets, analysis, office-acts, patterns: pass. New files, passed: datasets uses-since, obligations kept-ahead, analysis behind-stale. Needless runs: 4, all by my own made-up data: analysis behind-stale 1 (a table's period in the wrong shape), obligations kept-ahead 3 (Ann wasn't told whom the vote concerned; then I had overlooked that two rows of one state take two passes, and ran it twice to find that).
To run at the joint, as left-j2.md lists: obligations, analysis, datasets and obligation-forms whole, now also patterns and office-acts (users of `heldUses`).
