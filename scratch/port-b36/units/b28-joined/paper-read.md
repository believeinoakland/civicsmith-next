# Blind reading of "What a joined or hidden event lets out or loses"

Read in /home/user/sm-b28-joint at c51a3fa82. My own list was made from the notices and the code before paper.md was opened. No test was run. One thing was tried outside the repository: six SQL statements in an empty in-memory SQLite (section 2). Paths are under packages/substrate. This file governs over paper.md; arch-answers.md governs over both. Ann sees B's limited paper and A; Bo sees A alone; B is joined into A, or A into B.

**READY TO BUILD with the changes below.** One thing needs a word from the coordinator first: section 2 meets Arch's reason without a second table. What weighs: 1b, 1c, 2, 3a, 3b, 3c, 4, 5b, and of the six, organisations and office-acts.

## 1. The rule itself (`knownBy`): right, with four conditions
Told to whoever knew the event by that id before any joining, or by the time the thing was kept. I looked for something smaller and found nothing as true:
- Only "by the time it was kept" (`wasSeen`) takes from a reader, for an event never joined, what they are told today.
- Only "before any joining" hides from Bo what was done of the one event after the joining.
- It must answer documents and not yes or no: `isOpenPlacing` and 1b need them.

**What it costs, to be said in the ruling:** whoever sees the joined event only by a paper added AFTER the joining is told nothing that was kept before it, by either id. That holds for the whole team where that later paper is open. A step then reads empty, perhaps overdue, and a law's start "not stated", until somebody says it again. It can't be otherwise: nothing says of which of the two the later paper is, and whoever could open the past by attesting the event would read what was hidden. Nobody was told otherwise before the joining, since they saw neither event.

**a. It says "knew", never "sees".** It goes by `seenOrGoneOf`: a paper withdrawn or gone counts. So every caller keeps its own test of today and ADDS this one with "and". Used alone in `startedSeen`, `restSeen`, `seesEvent` or `resolveValidity`, it would show what went.

**b. (weighs) The second halves that ask `eventAttestedOnce`.** That function answers the papers of the event that STANDS, so Bo passes by A's papers for a thing kept by B's id. The paper has norms seen-once.ts:30 only, and its mend there ("leave the half to an event the call sees no more") still tells Bo once all of A's papers are withdrawn or gone. In each place, `eventAttestedOnce(id)` becomes `knownBy(ctx, id, at)`, and the filter over its documents stays (it keeps out what was purged):
- norms src/seen-once.ts:31 and **src/removed.ts:53** (not in the paper as such: with `seesEvent` mended, Bo fails it, falls into this branch, and is told by A's papers that something went of a relation he never heard of);
- norm-binding src/seen-once.ts:26 and **src/removed.ts:87**, the same;
- organisations src/removed.ts:35; people src/sight.ts:32.
norms removed.ts:72 is a filter and stays.

**c. (weighs) Not asked of an event that was never joined.** `idsSeenBy` makes three queries and one or more for each paper, and the paper asks it of every row of `readStages`, `casesOf`, `settledStages`, `observe` and `instancesForRun`. In calendar, `placedAs` has the event from `eventListed` already: with no alias that begins `EVT-` the row is told as today. Only a joined event, or one the call no longer sees, asks `knownBy`. This also keeps every answer about a never-joined event the same by construction. `usesSeen` has the same guard (`isJoined`): keep it there.

**d. Several sides.** Joined A+B, then C: an id is "own" only where the paper came before EVERY joining of that id. Right as written. Times as times, strictly after.

**One helper more in time, `eventKnownAs(time, ctx, id): EventId`** (some 8 lines; `eventWritten` of obligations src/event-keys.ts moves down and calls it): the id given where the call knew the event by it; else the first id it knew it by; else the one that stands. It serves two things that the paper leaves as flaws of weight 5:
- **writing**, so that a parting gives each their own back (sections 2, 5b, 6);
- **answering** a kept id, so that no hidden id is named (section 4).
The contract is to be split first, so there is room.

## 2. The UNIQUE of `placement` (arch-answers 3)
**The paper's premise is untrue in effect.** A migration can't rename a table, but it can rename a COLUMN, and this very file has done so for this very reason: `RAISED`, step 2 (calendar src/tables.ts:182), renamed `due` to `counted` and since then fills it with the row's own id, so that its UNIQUE never strikes. The same here, as step 3 of `PLACEMENT`:

    { step: 3, statements: (t) => [
      sql`DROP INDEX ${t}_by_item`,
      sql`ALTER TABLE ${t} RENAME COLUMN item TO counted`,
      sql`ALTER TABLE ${t} ADD COLUMN item TEXT`,
      sql`UPDATE ${t} SET item = counted, counted = seq`,
      sql`CREATE INDEX ${t}_by_item ON ${t} (item)`,
    ] }

The UNIQUE becomes (progression, entity, stage, counted), and `counted` is the row's number, which no other row has. `placeInStageRun` writes it: `INSERT … (seq, counted, …) SELECT n, n, … FROM (SELECT coalesce(max(seq), 0) + 1 AS n FROM (…))`. I ran these statements over two rows of the old shape and then inserted a second row of the same item in the same stage: all went through, and each kept its item. Dropping an index in a mutable table has a precedent (norms src/tables.ts:85). **About 12 lines.**
- Carried over: every row, in place, in one transaction. `taken_out` is untouched, since `moveOut`'s SELECT names its columns (keep it so).
- Export: the same table, one step further, one column more; readings.ts stays. An older copy is put back at its own step and brought forward by kernel/store (`bringForward`). Nobody reads an old table, for there is none.

**A new table, if Arch wants it all the same.** About 45 to 60 lines and a trap:
- `placed_item`, mutable, the columns of `placement` without the UNIQUE, declared after it; step 1 creates it and its two indexes and inserts from `${PLACEMENT}`. It goes into `TABLES`, readings.ts, and `derivedFrom` of `SETTLED`.
- `placement` stays declared for good: `openRestoration` refuses a copy that names an unknown table (kernel/store src/restore.ts, `table_unknown`). Its old rows stay in every export too, since a migration changes only its own table.
- **The trap:** when a copy from before this change is put back, the new table has already run its step 1 over an empty `placement`, and the copy doesn't name it, so no step is left to run at the close. Every placing would be lost without a word, and steps read as missing or overdue. So `calendarRebuild` must carry over too, with a case for it.
- All twelve statements that name `PLACEMENT` go to the new one; only the carrying over reads the old.

**My recommendation: the column.** It does what the ruling asks (nobody is refused because something hidden stands there) in a quarter of the lines. Since the ruling's words are "a new table", the coordinator tells Arch before the build.

**Do the rules about the id fall away?** One of three does, with either form:
- "else the first of its ids with no row in that stage", and `stage_full` for a hidden placing: **gone**. `stage_full` stays for what the caller is told of.
- "the one named if the caller knew it, else another they knew" **stays** (`eventKnownAs`, one line). Without it: A is kept, Ann knows only B, the screen gives her A's id, and she places it. After a parting the placing is A's, she is told nothing of it, and her step reads empty and overdue.
- "an id the caller knew is never taken by a hidden row" is needed no more.

Two rows of one item in one stage can now stand. Readers that bear it: `readStages` (each id once), neighbours (a Map), `casesOf` (Maps by id), `placingsInRun` (`nth`), `placingsOfRun` once it takes the first of each stage. Two calls can't both write, since nothing is awaited between "held already" and the insert.

## 3. Placings (nb2r7sehn): agreed, with these changes
The table of readers is complete for `PLACEMENT` and `TAKEN_OUT` (my own search gives the same), but for c.

**a. (weighs) `toldOf` by "some row of that item there is told" is not exact.** What a scan found is history, kept by the id that stood THEN. Row 1, before the joining, holds Ann's B as standing against the step. Bo is told "overdue" by row 1. Later Bo places A himself, and the two are joined. By the paper's rule row 1's B now answers as an event of which Bo has a placing, so row 1 was never overdue for him, and his position is refused. Likewise the paper's own tradeoff (after Bo takes out his own, his position is refused where a hidden row still stands, and is good where none does) tells him of the hidden row. That decision is **overruled**. Instead:
- `observe` writes beside an anchor, a `held` and a `withdrawn` of an event that others were joined into the numbers of the placings by which it stood there (`placed?: readonly number[]`, by `seq`, which a placing keeps when it is taken out). For any other event nothing is written, so `isSame` finds no change and no row is added for it.
- `toldOf` counts an entry with `placed` where one of those rows, in either table, is told to the call; one without it, of an event that has since been joined, where `knownBy(item, null)` answers; any other as today. Whether a row stands or was taken out makes no difference: each found row says what stood then.
- `endCounted` writes the item with `placed` less those taken out, where others are left, and without the item where none is. So Bo's ends, Ann's stands, and no position is refused.
Some 25 lines. Keep it that small: `overdueRaised` has no caller outside its tests today.

**b. (weighs) `observe`'s other early return** (observed.ts:284, "withdrawn whole … leaves nobody"): it goes by what every member saw of the EVENT. Where only B's hidden placing stands there, whoever isn't told of it can still read the step overdue, and nothing is raised. Ask `isOpenPlacing` there too.

**c. (weighs little) `progressionsHolding`** (handle.ts:96) is given a `ctx`, and slice/aspirations held.ts:210 orders a member's work by it: an order that changes by a hidden placing. Filter by `placedAs`, and select `made_at`. slice/projects asks with the whole sight, so nothing changes there. Two lines and its sentence in the contract.

**d.** `standsAs` by `eventWithdrawn(..)[0].event`, `placedRemoved`, positions made after the filter, `placingsOfRun` cut after it, and lateness by open placings: agreed. In `readStages`, skipping first is safe: an attestation keeps its documents after an expunging (time src/removed.ts:5), so whoever saw it still knows it, and the note that it went isn't lost.

**e.** `SETTLED` and the queue agree again only at the next day's scan after the merge. Accepted.

## 4. norms and norm-binding
- `seesEvent(ctx, event, at)` with `knownBy` added: agreed for both, with 1b in both. norm-binding's askers: proposal-sight.ts:70, facts.ts:697, removed.ts:27 and 84, seen-once.ts:25. `Sees.event` gets `at` in both packages.
- **The hidden id that is answered (the paper's flaw of weight 5) is mended here (weighs):** `relationFrom` and `boundSeen` answer `eventKnownAs(id)`. It reads the same for whoever knew the event by that id. Two lines each.
- **The reverse:** nobody reads a law as not in force who was rightly told otherwise. A start that isn't told reads "not stated", so undetermined, and calendar's `basisForce` says `basis_undetermined` and not overdue.

## 5. time, obligations, analysis
**a. nxahdkpd2: agreed.** Smaller than today and as true. determinations' `isCut` no longer says that something is held back, which is right by 8vc2p7.

**b. na46ng2d3: agreed, with two mends of the text (weigh, as the build would go wrong by it).**
- Of `concern` and `within`, `PIECE` keeps the two ends as stated: `event` is the one that states it and `other` the one named. It is `other` whose `standing` must be the target, and `event` must stand as the event read, since after a split one attestation can state for two events. These rows stay after a parting, so without that test an old one answers.
- Of a `relation`, each joining on the way keeps a row of its own (X into Y, Y into Z: two rows with `to`). Take the FIRST by `seq`. All of them would name two events where the link states one.
- "Sees something that counts", sorting again, and neighbours.ts:129: agreed. That Bo reads the id that stands once he sees the event (decision 4): agreed.

**c. n2b587d4h: agreed,** both parts and the two places in removed.ts. To be said in the ruling: a match made under a trigger that the duty no longer has gives no line in Explore any more, as the duty's page gives no occurrence for it.

**d. nbzz8je6z: agreed that analysis alone changes.** And (weighs) the paper's second flaw of analysis is mended here, not told of: Ann sees only B, A is kept, she makes a calculation after the joining, and it is kept under A's key. After a parting, a screen act now, her duty reads overdue though she measured it as met. `evidenceOf` keeps `started.event` and the key made of `eventKnownAs(ref)` (`occurrenceKeyOf` is a dependency already), and `evidenceSeen` answers the key made of `eventKnownAs(started.event)`. Five lines.
- **The same line as datasets stands in analysis src/stated.ts:34** (`restSeen`), which the paper doesn't name: `knownBy(.., at)` added with "and", one line.

## 6. The six that look alike, each read to the end
"Tells" is of Bo after the joining. In each the mend is the test of today AND `knownBy`.

| Package | Does a joining tell or lose? Where | Mend |
|---|---|---|
| **organisations** (removed.ts:26) | **Tells, and it is the worst of the six; the place is another than the one named.** `resolveValidity` (src/validity.ts:121) withholds a line whole where an event that bounds it isn't seen, and it asks `eventOf` alone. So a line (an office held, a membership) read in an open document and bounded by hidden B is told to Bo once B is joined: who held what, until when, and B's id. Screens: a person's and an office's page, by `lines_of_entity` and all that reads `lineView`, `linesAt` and `linesConcerning`. removed.ts:26 and 35: "a line was removed", on `linesRemovedOf` and in the notes; and line-acts.ts:246, where the refusal `line_expunged` stands in place of `event_unknown`. Loses nothing. | `resolveValidity(state, ctx, held, at)`, asked at lines.ts:395 and 422 with the row's `made_at`; it answers `eventKnownAs(bound.event)`. `sawEvent(.., at)` by 1b; a line that is gone has no time kept, so `null`. `LineSeenBy` gets `at: Instant \| null`, for people. About 18 lines; the contract has room (74,053). |
| **office-acts** (there.ts:35) | **Tells.** `Act.events` holds every id of the event (`eventOf` gives them all), so Ann's statement of why a power was used, kept by B's id, stands beside A for Bo wherever he sees the letter it cites: her name, the time, and that B was an act. On the power's page, `read_office_acts`, and in what is frozen from it (`saidOfActs`). Also: `already_said` names her statement; `withdraw` lets him take it back; what went of it is told (reading.ts:215); and a proposal kept for B is listed. Loses nothing until a parting. | One place: `Sight` gets `knew(event, at)` and `isShown` asks it of `row.event` and `row.at`. That mends reading, `already_said` and withdrawing. The same in the filter of reading.ts:220, and for a proposal's `act.event` with its `made_at` (proposals.ts, `proposalAs` and both `isThere`). `write` keeps `eventKnownAs`. Leave `rowsOf` unfiltered, since `write` reads its own row back by it and throws where it doesn't. About 16 lines. |
| **people** (sight.ts:24) | **Tells, through organisations' lines.** An identity claim that rests on a line bounded by B is told on "the same person" (`identity_of`), and the list of what was removed of a person (removed.ts:112) says that something of a person was removed. Loses nothing. | `eventSeen` and `eventSaw` take `at`: `LineSeenBy.at` for a line, `null` for what is kept of a thing removed. 1b in `eventSaw`. About 10 lines. |
| **datasets** (stated.ts:53) | **Next to nothing.** A frozen table names B by its id AND by the documents that state its kind and day, and B was hidden from Bo because he sees none of its documents, so the table stays withheld. What is left is an act told only by its id, where its day is stated by an attestation that a split left with another event. Loses nothing. | `restSeen`, the line of an event: and `knownBy(.., at)`. One line; `at` is there. |
| **judgments** (standing.ts:34) | **Nothing of its own.** The start comes from `normOf`, which norms withholds, and a stay's end from a relation's detail, whose part names its event (`events: [until.event]`, detail.ts:186), which norms' `withheld` takes out. Once norms is mended, Bo reads as before the joining: `start_unstated`, `stay_end_unstated`. It is reached only through norms today. | None. No suite falls due for it. |
| **money** (facts.ts:246; another builder's) | **Tells and loses.** Tells: `concernsSeen` and `factEvents` (flows.ts:113) show Bo that a payment he sees concerns A, and date it, which puts it on the Timeline and into sums by date. Loses: what is looked for by the id given (handle.ts:166 `laneRows`, together.ts:66 and 85) doesn't find a fact kept by B's id under A; and two sources of one payment, one naming A and one B, are told apart (figures.ts:379 `#concernsApart`), though they are one event now, so it can be counted twice (read from that function and not followed into the sums). | What its mend must do: (1) ask `knownBy(id, when the fact was made)` too, in both places; (2) answer and compare by the id that STANDS, each once, in the order held, since the first dated event governs; (3) look for facts by every id of the event, then judge each; (4) let `concernsWithdrawn` keep its `before` in the same ids. |

**Seen by the same search, not read to the end:** obligations src/removed.ts:51 and occurrences.ts:340, and analysis src/behind.ts:175 and 198 (`eventAttestedOnce` of a kept id); like-cases acts-behind.ts:67 (two rows that came to be one event: `acts_moved`); and in slice/, packages of Port's that keep an event's id (determinations, norm-answers, success-records, breach-effects, filings, action-dates), of which determinations above.ts:127 judges a line's events by `eventOf` alone. interest-checks is no such case: it goes by the attestation that states the thing, which the call must see.

## 7. Decisions of the paper
1 agreed, with the cost in section 1 written into it. 2 agreed. 3 agreed. 4 agreed. 5 agreed. 6 agreed: a position holds the id shown, which changes for everybody; but no position may be refused because of something hidden (3a). The tradeoff under "Taking out": overruled (3a). Its two flaws "weight 5": mended here (4, 5d). Question 1: section 2. Question 2: taken in.

**Cases to add to the paper's:** norms and norm-binding, what went of a relation by B isn't told to Bo; calendar, a copy of the old shape put back keeps its placings, two hidden placings and Bo's own in one step, and a position stays good after Bo takes his out; analysis, made after the joining, then parted; organisations, a line bounded by B; office-acts, a statement by B's id: reading, `already_said`, withdrawing. Untrue old cases: as the paper lists. I looked up the two of calendar and they are so.

## 8. Sizes (code, estimated by reading)
Paper 335; the column 12; `toldOf` about the same as the paper's; `eventKnownAs` and its uses 20; 1b 10; norm-binding 25; organisations 18, office-acts 16, people 10, datasets and analysis 2. **About 450 lines of code and 560 of tests.** Builder 1: time, calendar. Builder 2: obligations, analysis, norms, norm-binding. A third for organisations, people, office-acts, datasets, once time is pushed.

## For the coordinator to take to Arch
1. Section 2: the renamed column in place of a new table. *Recommended:* yes.
2. Writing by the id that the member knew is taken in for calendar, analysis and office-acts. norms, norm-binding, organisations and datasets also write the id they are given, so after a parting a member who knew only the event joined in may lose a start, a line or a frozen table that they recorded in between. *Recommended:* one line at each write, in this landing, since parting is on the same screen; else one notice.
