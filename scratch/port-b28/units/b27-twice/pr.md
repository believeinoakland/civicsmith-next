An event recorded twice is joined into one on its page, and parted again

A member who sees that one thing that happened was recorded twice says so on the event's page, and may part the two again. What was decided when this was drawn (b24-twice, paper-read.md) stands; where the code had moved on, against.md says what is built instead.

**Rulings (technical, a session's; none of it Bob's words)**
1. **The page's own event is the one kept** (ui/subjects src/timeline-joined.ts, `joining`), so the address stays good. The form says first what joining does and who will read the reason; then the member chooses whom the other event concerned, and then the event itself. The page's own is never offered. *Tradeoff:* to keep the other, the act is done on its page.
2. **Only events that the member sees are listed, and the form says that to everybody alike**, so that it hints at no other. One withdrawn for them isn't listed; it is brought back first.
3. **What differs goes by the page's own event as the two are joined, and what is recorded later of either counts for the one**, a public register's next row too. The form says both. *Tradeoff:* a register may change what the page says of the one kept.
4. **Whoever can see something of both, or once could, reads who joined them and why**, and the form says so, since what was withdrawn or removed since doesn't take that away.
5. **One joined in stands under "Joined into this one"** (`joinedRow`): by whom, when, why, its sources, who took part by them, and "They are two events after all". Where its sources were withdrawn since, the row stands without them.
6. **Parting asks of what was added since which is the other's** (`parting`): nothing is ticked beforehand, and what can't be read is told so and can be ticked all the same. The rest stays.
7. **What an event was parted from is told under "What was put right"** (`partedFrom`), by whom, when and why, with the way to the other. One that isn't there for the member is "an event" that leads to its page, hidden and withdrawn alike.
8. **Whoever sees one side only reads nothing of a joining or a parting**: no row, no button, no count. They read the event by their own papers under either id.
9. **In "What it concerns" an event joined into another has its name by its old id too** (`knownAt`, timeline-page.ts), as in the heading.
10. **A split refuses all the papers that the caller sees of either of two joined events** (substrate/time src/event-acts.ts, `isParting`; `events_joined`), and leads to the parting. A split gives them a new id, and what had met a duty under the old one would be read by nobody, so that the duty read "Overdue". It holds for the papers of the one kept as for those of the one joined in, since the loss is the same. Whoever isn't told of the joining isn't refused by it: to them they are papers of one event. *Tradeoff:* to divide the papers in some other way, the two are parted first.
11. **An op names an event joined into another only to whoever knew it** (substrate/time src/ids-seen.ts, `asTold`): in `Event.aliases` of what `readEvent`, `eventsFor`, `eventPutRight` and the acts answer stand those ids alone that `eventIdsSeen` answers with no `since`. The reads for the packages above (`eventOf`, `eventListed`) name all, since they keep acts by those ids; substrate/obligations, which reads a duty's events by the op, adds the rest itself (`allIdsOf`). An act's old number stays for everybody, since anybody may give one to an event.
12. **A use of a power, linked before its event was joined into another, is told to whoever knew that event** (substrate/obligations src/held.ts, `usesSeen`), as what was matched to a duty is: who linked it and why was written for whoever saw it. An unlinking isn't told to whoever heard of no link. *Tradeoff:* whoever sees only the other event reads no use of the power there, until somebody who sees it links it.

**What it doesn't do:** it offers no split on any screen; it joins from the event's page alone, not from a person's timeline; an event that concerned nobody and in which nobody took part can't be found for joining; it tells nobody by a message that two events were joined, beyond the mark on what rests on them.

**For the canon (asked of Arch, one fold under `e9kx2j`, Timeline)**
- Its acts gain: "Say that two events are one, with a reason; Part them again, with a reason".
- Under "It must show", on the page of one event: "each event joined into it, with what it came with, and who joined it, when and why; and each that it was parted from, with who, when and why. Both are told only to whoever can see something of both, or once could of one that was joined."

**Notices met:** ngmcxzp3d, nybq1g0jq. **Raised:** a flaw on `placingsIn` (nb2r7sehn) of substrate/calendar: a placing in a step, made of an event before it was joined, is told to whoever sees only the other. njtpakgw0 is met in part (one event entered twice) and stays open for what its later reports ask.

**Old cases changed:** substrate/time ids-seen ("what was split from an event and came back"): the paper split off was added to the event, and no more the whole of one joined in; sight ("through a merge and a split"): a later paper is split off; substrate/office-acts stating: the two are parted, and not split. **New:** ui/subjects test/event-joined.test.ts, substrate/time test/joined-split.test.ts, substrate/obligations test/used-joined.test.ts.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5embNdUJ4JMqDXWzwhN
