Events joined or hidden: what was kept by an id is told to whoever knew the event by it (substrate/time, substrate/calendar)

Meets nb2r7sehn, nxahdkpd2 and na46ng2d3; and gives time's part of nt4h5t8z2 (`undone`) and nh7r4h4vq (`eventsBefore`), whose other parts are other builders'.

## Rulings (technical; none of it Bob's words)
1. **What a member kept by an event's id is told to whoever knew the event by that id: before any joining, or by when it was kept** (`knownBy`). *Tradeoff:* whoever sees the joined event only by a paper added after the joining is told nothing kept before it, by either id, the whole team too where that paper is open; a step then reads empty, perhaps overdue, until somebody says it again. Nobody was told otherwise before the joining.
2. **A placing is written by the id its maker knew (`eventKnownAs`) and answered by the id that stands.** *Tradeoff:* who placed it may read another id than they gave, which leads to the same event.
3. **Two placings of one event may stand in a step, each told to its own readers.** The table's UNIQUE names a column that holds the row's own number since (step 3 of `placement`). That the same member can't place an event twice, by either id, is asked in one stretch with the insert, nothing awaited between. Where the clock hasn't moved since a joining, or went back, the placing is dated one millisecond after that joining (as `readAt` does for a file that took another's place), else its own maker wouldn't be told of it and could place it again. That happens only to who knew the event by no id before the joining. *Tradeoff:* the order told is true, the millisecond isn't: a made-at may lie ahead of the clock.
4. **What a scan found of an event that others had been joined into keeps it once for each of its placings there, in the order placed** (`placed`, the placing's number), and each reader is told of it by those that they are told of: so for each the step is timed from the first that they know of, as the step itself reads. Taking out ends it for whoever is told of none of those left, and for nobody else; no position is refused because of something hidden. *Tradeoff:* the first scan after a joining adds a row to each stage it touches, and an event placed twice is kept twice in it.
5. **For the whole team (settled, late, never raised) only a placing open to all counts.** *Tradeoff:* a step that a limited placing fills may be raised as overdue for whoever reads it as empty.
6. **A page of placings begun before a joining may be refused afterward (`position_malformed`) and is begun again,** since a position holds the id shown, for everybody alike.
7. **An event's larger event is told only to who sees that one,** by a link as by a statement; so is what went of it.
8. **What a paper states of another event, of which the reader sees nothing that counts, is answered by the id it was stated by;** once they see something of it, by the id that stands. *Tradeoff:* who kept the old id can then tell that the two were joined.
9. **Beside an event stands, for its reader, what had reversed or amended it and was withdrawn: where they could see both events and the link as that was withdrawn, whatever became of the link since.** *Tradeoff:* a link corrected later still stands in that line.
10. **An event before its withdrawal leaves out what was attested after the last withdrawal that the reader could see.** *Limits:* two papers withdrawn at different times are shown together, with the day of the last; a paper made before it but joined in from another event since counts as of the event. Every part is a paper that the reader sees or saw.
11. **A withdrawal is answered with the documents that its attestation rests on** (`eventWithdrawn`), for section E of b28-went.

12. **An op names the id of an event joined in to whoever knew the event by it before any joining,** also by a paper added to it later than its first (`asTold` by `ownIdsOf`; it was only for who saw it from its first second).
13. **A timeline over an event that the call doesn't see reads what concerns it by the very id that the link names.** Over the id of the one it was joined to, it reads nothing.

## Where the code departs from the papers
- `eventsBefore` keeps only an event whose reading before the withdrawal itself names the entity: a naming by a hidden paper tells nothing. The caller needn't ask again, but may.
- `eventKnownAs`, of an event of which the call sees only what was withdrawn and that it knew by no id before a joining, answers the id it had then, not the one that stands now.
- "Attested after" looks at whatever states something of the event (a split's attestations and a link's too), not at its own attestations alone.
- `placed` is one number and not a list: kept together at the place of the first, an event stood for its reader where only a hidden placing had it, so that a scan raised the step by another event than the step read by, or raised one that read undetermined (the reader's finding 1).
- `isOpenPlacing` asks `knownBy` of every open event, since time answers at once by no cheaper question whether others were joined into it. It is asked by the scan and the measure of lateness, never by a page.
- ui/matter isn't changed: that a law taken back reads in force again is Port's page, by a notice.

## Old cases changed
calendar progressions.cases.ts ("an event is taken out of a stage ...": its name, and the id that stands); sight.cases.ts ("two events placed in a stage and merged since ...": both by the id that stands). None in time.

## New cases
time: known-by (3), named-then (4), undone (6). calendar: placed-joined (6).

## Runs
Each new file passed by `pnpm once`. **Two needless failed runs, both of made-up data in new cases:** known-by called an act under a context it had made itself; placed-joined had a publication on the meeting's own day, so their order read undetermined. placed-joined ran once more for the case of lateness, added after it. Its reader ran placed-joined, known-by and named-then once each after the mends, and **known-by once more: a third needless failed run, of the same cause** (a context that `admitCaller` hadn't made).

## For the folds
- 8vc2p7 (what is kept by an id of a joined event): time src/ids-seen.ts `knownThrough`, `ownIdsOf`; calendar src/placed.ts `placingSeen`. It does NOT open by a paper added after the joining anything kept before that.
- Placings (1t7tht, vh3ss6): calendar src/placed.ts `placedAs`, `isOpenPlacing`, `writtenAs`; src/observed.ts `observe`, `toldOf`, `without`. The code does NOT refuse a placing because a hidden one stands there, and does NOT say that one does.
- kf1hnz (the larger event): time src/events.ts `largerSeen`, `namedIn`. It does NOT say that an event lies within something hidden.
- jxgqrg and wherever a law taken back is told: time src/put-right.ts `undoneOf`, `beforeOfEntity`. It does NOT tell of a link to an event that the reader didn't see then, nor of one made after the withdrawal, nor say that the law is in force.
