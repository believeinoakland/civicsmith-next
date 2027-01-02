# An event that was withdrawn for somebody stays its own event to them once it is joined to another (item 1400, part 2)

Commits 31ea0670bf (flaw 1, nd1payden), cd9187c839 (`eventsUndone`), d085b1e56e (`eventsMoved`), 50db43a9c7 (the owed page). Flaw 2 and nc33tqa2x are not in it.

**Rulings** (numbered on from pr.md)
9. To who saw nothing of an event any more as it was joined to another, because all that they had seen of it was withdrawn or gone before, the two are two still. By its own id it reads, and is refused, as before the joining, in every read and act of substrate/time; nothing of it is told there as the other's, nor by its id what befell the other since (`eventMovesSeen`, `CascadeReach`). It ends once they, or anybody who could, bring it back. *Tradeoff:* a letter about the first that they read still is read as about the other (7tkt9r before 8vc2p7, as item 1399 has it), and no more by the first's id in a timeline or a walk; by what it says they may work the joining out.
10. Where the one kept is the one withdrawn, its id is the other's from then on: the other goes by its own id to them, and what was kept by the first's before is withheld. *Tradeoff:* it reads "withheld" and not "withdrawn" until it is brought back; an old link to it, and an old act's number that it had, open the other; what was withdrawn is told on the other's page, since else nobody could bring it back.
11. That half of 10 holds only where they read something of the one joined in as the two were joined. Else nothing changes for them. (The reading had it always: then a joining to a hidden event, and an open paper added later, would have withheld what they kept, and so told of the joining.)
12. "Before the joining" is told by instants: withdrawn strictly before, gone at it or before. Where the record tells no instant (a purge), the event isn't apart.
13. What was withdrawn or gone before a joining doesn't count as having been seen "as they were joined": whoever had no more than that isn't told of it and can't part it. Who joined them always can.
14. What the whole team is told (`teamTime`) goes by what was open to all, never by who asks.
15. `eventsUndone` tells a package which events that had reversed or amended another count no more, to just whom `eventPutRight` would tell. `eventsMoved` is a text that is another after a joining, a parting, a split, a withdrawal or a bringing back; it tells no event.
16. Flaws ntp0jstd3 and the second half of ngmcxzp3d stay out, though the contract is open, since no package uses the act.

16a. What was kept by an id of an event before a joining is told of the joined event to nobody to whom the two are two still: `knownBy` and `knownByEach` take, optionally, the event that it is told as. *Tradeoff:* some 450 bytes more in the contract.
16b. A parting is told (`eventMovesSeen`, `eventPutRight`) to whoever read something of both as they were joined, and to nobody else.

**Notices met:** nd1payden.
**Old cases turned:** none. Two that the first version broke hold again by the second reader's mend (43782efd69), by reading: time named-then (the last) and determinations event-withdrawn-joined (the second).

## For the folds
- `substrate/time` `eventWithdrawn`, `NotJoined`: by their comments in the contract. Port owes, before a screen joins events: determinations `seesEvent` asks the id kept too (b32-raised/gone-act.md); success-records and determinations compare by `eventKnownAs` (list-by-event.md). Found by the second reader and not raised yet: success-records `eventIs` and norm-answers `knewPair`, (code-read-2.md, "Not mended"); both can ask `knownBy` with `as` now. office-acts and money do so since 7c941d501c.
- `substrate/time` `eventsUndone`, `eventsMoved` (new): none; `substrate/norms` and `substrate/money` ask them in the same landing.
