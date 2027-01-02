What is kept by the id of an event joined to another: lines, claims, office acts, frozen tables, plans and hypotheses (organisations, people, office-acts, datasets, plans, understanding)

The worst was organisations': a line (an office held, until when) bounded by a hidden event was told, with that event's id, once the event was joined to an open one.

## Rulings (technical; none of it Bob's words)
1. **A line bounded by an event is told to whoever sees the event, and knew it by the id held, before any joining or by when the line was recorded;** each reader is answered by the id they know. Of a line that is gone its time isn't kept, so only who knew the event before any joining is told that it went. *Tradeoff:* who knew it only after the joining isn't told that a line went which they could read.
2. **Lines and what is said of an office's act are written by the id their recorder knows,** so they are theirs still once the two are parted. To an import, two ids of one event say the same: a source's row that names the other id corrects nothing.
3. **What was said of an act, withdrawn or gone, is judged by the same rule everywhere,** so nobody is refused `already_said`, or may take back, because of a statement they aren't told of. *Tradeoff:* the same words may stand twice, by two members.
4. **A proposal on an act is told by the same rule, and names the event by the id its reader knows.** It is kept by the id given. *Tradeoff:* after a parting, one that a member made by the id that stood is on that event.
5. **A frozen table of acts names, in its cells and its draws, the event that stands, the same for everybody; what it takes to see it is kept by the id that its maker knew.** *Why not the cells too, as the papers ask:* a table's bytes are one for all readers, so the maker's id would be named to who never knew it, `frozenStands` would say "differ" to a colleague though nothing moved, and a draw couldn't be made again alike. *Tradeoff:* after a parting, the maker's row names an id they can't open.
6. **A plan's date counted from an event, its basis, what went of the event and a mark made by its move** go by when the version of the option, or the mark, was written. *Tradeoff:* an option revised after the joining tells its dates to who knew the event by then.
7. **In understanding, everything kept that names an event goes by when it was named,** hypotheses, judgments, proposals and decisions on findings alike.

## Where the code departs from the papers
- paper-read 6, datasets: ruling 5. `isReadSeen` no longer asks of `events` beside `rests`: each event is always among `rests`, and by `events` alone the maker would lose the table.
- rest.md, plans: two places named; `basisShown` (the event's id in the basis), the basis in the history (`optionPut`) and `seesMark` let out the same, and are mended too.
- rest.md, understanding: `knownBy(id, null)` would hide from a member their own hypothesis on an event they know by a later paper, and named only findings. The time is read from the act or the proposal (`namedBy`). It asks by a new reader at startup, `knewEvent`, since time is no dependency of the package: no change to pnpm-lock.yaml; one line in app/plane and in four test worlds.
- `LineSeenBy.at` is new (organisation-forms): when a held line was recorded, `null` for one expunged. obligations, analysis and Port's determinations can ask `knownBy` with it.

## Notices met
None closes by this part alone: it is the rest of nb2r7sehn's and nxahdkpd2's landing (8vc2p7).

## Old cases changed
organisations expunge.cases.ts ("what a line was seen by is told alike ..."): `at` beside the rest. No other was found.

## New cases
One in test/event-joined.test.ts of each: organisations, people, office-acts, datasets, plans, understanding.

## Runs
The types of what changed and of app/plane, project-journal, projects, aspirations: green. Each new file once by `pnpm once`, passed the first time. No needless run.

## For the folds
- 8vc2p7, p80hn5: organisations src/validity.ts `knewEvent`, `resolveValidity`, `asKnown`; src/removed.ts `sawEvent`; people src/sight.ts `eventSeen`, `eventSaw`; office-acts src/reading.ts `Sight.knew`, `isShown`, src/told.ts `proposedIn`, src/stating.ts `write`; plans src/sight.ts `Eyes.knew`, `seesMark`, src/option-dates.ts `counted`, `basisShown`; understanding src/named.ts `Look.#judged`. The code does NOT say that a line, a statement or a date is withheld because of a joining, and does NOT open by a paper added after the joining what was kept before it.
- 2pb6vf (frozen tables of acts): datasets src/stated.ts `Stated.by`. It does NOT rewrite a frozen table's cells when events are joined or parted.
