# Reading of J3 (organisations, people, office-acts, datasets, plans, understanding)
Read eeb76e6ba..f70a2dd85b in /home/user/sm-b28-keepers; my commits after it, pushed. **SOUND with the mends below.** pr-j3.md is to be read with this file, which governs where they differ.

## Who held what office, who is the same person: sound
- A line bounded by an event not known is withheld whole on every way through `lineView` (reads, withdrawing, the import's `held` and `corrected`, the line that took its place), and the refusal `line_expunged` follows the same rule. So no line is told as ended or standing by a day the reader can't see: the day is the one by their own sight, or none.
- An identity claim and what was removed of a person follow through `lineSeen`/`sawAll`. Nobody loses what they saw before a joining: of an event that none was joined into nothing is asked that wasn't before.

## Mended (weight)
1. **plans, tells (6).** Ruling 6 as built went by when the option's VERSION was written. Whoever can't see a date's basis may write the option again and leave it as it was (`basis: null`), and by that very act read the day and the hidden event, in the page and in the history. Now a date goes by when it was FIRST stated with that basis (`statedAt`). Case added to plans' event-joined. This took out the `stated` argument of `optionPut`, `basisShown`, `counted` and the act in `dateOf`.
2. **plans, tells (4).** A checkpoint kept in `standsTold` told its day; a proposal taken up (`adoptedProposal`, and which places were left as they were) told its text. Both ask `Eyes.sawThen` now.
3. **datasets, tells (5).** A table made AFTER the joining says "holds" between a subject and an office by a line bounded by the hidden event. Its rests named that event, judged by the table's own time, when whoever sees the other event counts as knowing it. Now each such line rests on the documents by which the maker knew the event as the line was recorded (class-of.ts alone; stated.ts and uses.ts untouched). Case added.
4. **office-acts, untrue of a member (4).** A proposal taken up as proposed was kept as "edited" where the member knows the event by another id. One line in uptake.ts. No case: nothing outside reads it directly.
5. organisations: `lineSeenBy.at` is `null` for a line that goes with its document though its row is held yet, as the contract says.
6. **Left open by J3, built:** slice/plan-replies `namesSeen` gives `optionSeen` the proposal's time, with a case of its own (test/event-joined.test.ts). `optionSeen` takes `stated` as a fifth argument; its only caller is plan-replies.

## The builder's departures
- datasets, cells keep the id that stands: agreed (one table's bytes for all). `isReadSeen` by `rests` alone: agreed; every event is put among `rests` by `eventCells` or `beside`, since the first tables.
- `knewEvent` in understanding, by when each was named: agreed.
- The three more places in plans: agreed, by the time in 1.

## Size
Some 190 lines for 60 reckoned: the wiring of a time to each asker, and comments. What could go went (1). `isAlone` stands five times in five packages; one function in time would save some 10 lines and a contract item. Not done: time is another's now.

## Not built, and why
- time's `eventsOutside` (left-j3, weight 2): it gives limits and no reader's sight; the rule by time and id would have to be worked out for sets of projects, far over ten lines, and in time. Tells only whoever limits a document.
- A line recorded in the very millisecond of a joining (weight 1): two separate calls; no mend until it is seen.

## For others
- **time (not followed to the end, weight 3):** `seenOrGoneOf` counts a PURGED paper as seen by everybody, as nothing tells its limits any more. So once a hidden event's only paper is purged, `knownBy(..).length > 0` is true for all, and with the joined event in sight what was kept by that id would be told. Where the documents are filtered too, nothing is. Best mended in `knownThrough`, by whoever holds time.
- J2: rests that come from obligations (`standsOn().on`, `obligationRests().on`) and name a line's events have the fault of 3 if they are kept under a later time. Not read.
- `restSeen` with `knownBy` (figures, went, normsread) merges cleanly by reading: my change is in class-of.ts alone.

## Tradeoffs to add to pr-j3.md
- A member who knows an event only by a paper added after the joining, and states an old date of an option again with the same basis, isn't told that basis; taking the date out and writing a new one is.
- A table that tells of a line bounded by a joined event is seen by who sees a paper that its maker knew the event by, and not by another paper alone.

## Runs
Types of the changed packages, plan-replies and app/plane: green. By `pnpm once`, green: event-joined of plans, datasets, plan-replies. **One needless run, mine:** plan-replies' first run failed on my made-up basis, which gave a `why` that a proposal may not give.
## To run, once, by the last reader
Those of left-j3.md, and slice/plan-replies. Old case changed: plans options.cases.ts (three calls of `optionSeen`).
`canon merged --dry-run` wants who must act for slice/understanding and substrate/organisation-forms, as left-j3.md says; add: slice/plans `optionSeen`, nobody but plan-replies, done here.
plans' contract.ts stands just under 100,000 bytes: the next change there needs room first.
