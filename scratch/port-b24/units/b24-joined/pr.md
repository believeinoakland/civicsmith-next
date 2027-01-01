# What was matched to a duty goes on counting once its event is joined into another

In `substrate/time`, `substrate/obligations` and the words of `substrate/obligation-forms`. No table, no migration, no new op. It lands before or with the joining and parting of events (claude/sm-b24-twice), never after them.

A duty's time is known by a key made of its event's id. Once that event was joined into another, the matches kept under the old key were read no more, and a duty that was met read "Overdue". The other way round, whoever saw only the joined event was given all that had been matched to the other before, with its reasons.

## What changes
- **`eventIdsSeen` (time, new, between packages alone):** the ids that an event goes by; when each came to be one with each other; and since when what was kept by it is the call's.
- **Matches** are read under every id of the event, for an occurrence, for what stands overdue, for a recorded change that says late, for what an answer rests on, and for the taking back.
- **The old key** leads to the occurrence of the event that stands, for whoever sees something of the joined one. To anybody else it is `occurrence_unknown`, as a key that never was.
- **Contracts:** the refusals that six acts of time share, and three of obligations, are named once (`Attesting`, `FieldsRefused`, neither exported). No act refuses otherwise than before. time 99,501 to 99,499 bytes, obligations 99,909 to 99,257. Neither type writes a code of its own, and every code still stands in the type that had it, so `edge/words` has nothing to list (read, not run).

## Decided, as rulings (sessions, under Bob's delegation of technical questions; none of it his words)
1. **Whoever sees nothing of one of the two hears of nothing matched to it while it was apart.** What was matched since the joining is told to whoever sees either, since it is one event with two papers. Cost: such a reader may read "Overdue" where others read "met"; nobody tells them why, which 6t0dsw allows.
2. **A paper added after a joining opens nothing of before it.** Else a member who sees only the joined event could attest it by their own word, and they and everybody would read what was matched to the other. Whoever sees a paper of before keeps all they had.
3. **The same second counts as before.** Matches are written to the second and joinings more finely, so they are compared as times and never as text. Cost: a match made since, but within that second, isn't told to who may hear only of what came since. By the same rule, a match made since but within that second didn't correct the other event's.
4. **No match governs again that one taken back had corrected**, of its own event, and of the other where the two were one by then. One taken back before the joining undoes nothing of the other's.
5. **Of two that contradict each other the later governs**, of those that the call hears of.
6. **A match is kept under an id of which its author sees something themselves**, the standing one first, and a taking back under that of the match it takes back; every answer names the key of the one that stands. So whoever sees only the joined event has their match still once the two are parted. Cost: what somebody who saw both matched since stays with the kept event.
7. **The pass derives with every match and leaves them out reading by reading**, since readings with one due date share a derivation. What is recorded is never written from what one of them sees.

## Where the code asked for something else than the paper
- The paper's `joined` was one moment for each id, of its becoming one with the event that stands. With C joined into B and B later into A, a match made of B between the two and taken back would then have revived C's. So `joined` says it for each pair.
- `isOver` of `governingOf` was one answer, of the match last taken back. Of two events another one taken back may be the one that stood over an earlier match. It is a list now (`over`), and for a single event holds what it held.
- W5 asks for the ids again within the transaction. The event is read again right after the only wait instead, and nothing is awaited from there to the writing, so nothing can come between; whether anything is owed is judged by that reading too.

## Left out, on purpose
- **The recorded changes under the old key stay there** and are asked for by it alone. Both events had set the duty running before, so nothing is told a second time. A plan's step that waits on the old key finds the time of the one that stands by `occurrenceAt`, with that one's history.
- The lines "met by" in Explore go on by each key: a corrected one may stand beside the other. They name no time.
- Where a match still governs and a later one, of the other event, was taken back over another, `standsOn` doesn't name the one taken back: the occurrence doesn't tell of it, and whoever misses it reads another answer.
- After a parting, a paper that was added meanwhile and stays with the kept event is an ordinary paper of it, and opens what was matched before, as any later paper does on main today (notice-reason.md).
- Measured duties (notice-measured.md): another package, and no screen offers it.
- The sentence on the parting form, "What was matched to a duty meanwhile stays with this one.", goes with whoever builds that form.

## Notices to raise (drawn beside this; not raised by me)
notice-measured.md, notice-reason.md, notice-aliases.md.

## Canon texts asked of Arch
- Under nee22w: "A match stays with the event that it was made of, and counts for the one that this was joined into."

## Notices met
np05e9esh.

## Cases
New: `obligations/test/workers/joined.cases.ts` (eight) and `time/test/workers/ids-seen.cases.ts` (one: three events joined in turn, and parted). No old case changed: none joins an event that has a match. No case proves that an ordinary event asks nothing more: the code asks only where `aliases` has an event's id, and nowhere on reading without that, but for the walk through a trigger's events after a key that none of them has.
