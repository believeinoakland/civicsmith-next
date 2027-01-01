# Second reading: the commits that only their writer had read

## claude/sm-b28-joined
- **5e0f80e4d3 (calendar): SOUND.** Followed by hand: two placings of one joined event with another between them, a part taken out, joined and then parted, a row found before the joining. Each reader goes by the first placing that they are told of; nobody gets a hidden one, and no step reads overdue by one. A placing dated one ms after the joining is told to its maker.
- **0ced211d90 (time): SOUND.** An alias is named only to who knew that event before every joining of it; a paper added after a joining names none. Over an event the call doesn't see, leaving out the events within it loses nothing: `eventsWithin` asks that the larger one be seen, so it gave none before.

## claude/sm-b28-event
- **51f27d70e: SOUND. 1e71d6e80: SOUND** (made-up answers alone).
- **613feed3c: one fault, mended; SOUND with 75bece61f6.** `factsNamedTo` took the ids of an event from `eventOf`, which answers nothing once the event is withdrawn. So:
  - a figure kept by the joined-in id fell out of the sums of an instance as soon as the one event was withdrawn, though one of an event never joined stays (a payment counted not at all);
  - who knew only the event that stands, and asked by the hidden id, was then given the figures kept by that id, which they aren't while the event stands.
  It now goes by `eventIdsSeen` and `knownBy`, which hold for what is withdrawn or gone. New case in money's joined.cases.ts. Types of money green; that file passed by `pnpm once`, one run; nothing else ran.

## `one_or_two_unsaid`
- Before the joining, the two figures were told apart by their events and both counted. After it no sum counts either until a member says: so never twice, and never silently left out.
- **What a member reads** (money's checks): "One amount, or more?", the figures with their sources, "Nobody has said whether they do. Until somebody does, no sum counts them."
- **The way on:** "They are one amount, told more than once" and "They are two separate amounts", with a reason. Both are accepted by `sayWhetherSame`; if said to be one with different amounts, the member chooses which counts. A calculation's form has the same two buttons. Of more figures than one act takes, they are said of on their own pages.
- Who doesn't know the joined event reads the two as before the joining.
- **Where there is no way on shown:** an instance's amount in a project reads only `not_addable`, without which figures wait (slice/projects amounts.ts, `untold`). So it is of every such pair today, not of joined events alone. It doesn't read as too little or overdue. Not changed.

## Open, for the coordinator
- **Kept results are late.** As left.md point 2 says, money's feed tells nothing of a joining. A project's kept gaps are worked out again once a day, so there a payment counted twice stands a day at most; a detector's result stands until a figure moves. I didn't follow the detector further.
- left.md point 1 (obligations, `factDate`) is a true leak of this same question, outside these commits: it should be in before the joint.

## To run
As both left files say. money's whole suite hasn't run since this mend; `factsNamedTo` is also under the money lane, `factsWent`, money-sums, projects and obligations.
