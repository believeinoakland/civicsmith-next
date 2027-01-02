# What a joined or hidden event lets out or loses (nb2r7sehn, nxahdkpd2, na46ng2d3, n2b587d4h, nbzz8je6z)

Read in /home/user/sm-b28-joint at c51a3fa82, by reading alone; nothing was run. Paths are under packages/substrate. Ann sees the limited paper of event B and the open one of A; Bo sees A alone; B is joined into A (or A into B: the ids may stand either way).

## The one rule, in one place
**What a member kept by an event's id is told to whoever knew that event by that id: before any joining, or by the time it was kept.** It is ruling 12 of sm-b27-twice, which stands today in `usesSeen` (obligations src/held.ts:338) as `ownIds(..).includes(id) || wasSeen(id, made_at)`. It moves down to time, as one function that answers by which documents:

    knownBy(time, ctx, id, at: Instant | null): readonly (readonly Id<string>[])[]      // src/ids-seen.ts, about 20 lines

- Of `idsSeenBy(..).find(id)`: the documents of each `by` with `since === null`, or `at` after `since`, or every `joined` instant after `since`. Times are compared as times. `[]`: not told.
- `idsSeenBy` answers `by: []` for an event of one paper (its `isOnly` line): `knownBy` gives that attestation's own documents there. `idsSeenBy` itself stays as it is, since `readBy` of obligations counts on it.
- An event that nothing was joined into has `joined = {}`, so whoever sees it, or saw it before it was withdrawn or its paper went (`seenOrGoneOf`), is told as today. So no caller needs an `isJoined` test, and nothing changes for an event never joined.
- **Matches keep the stricter test** (`wasSeen`, `rowsFor`): of an event never joined, a match made before its first open paper isn't told. That is decided and isn't touched.

## 1. nb2r7sehn: placings (calendar). So as told; not met
Each read asks only whether the placed id answers to an event the call sees now: `standsAs`/`seenAs`/`placedItem` (src/progressions.ts:399-437). **New file src/placed.ts** (progressions.ts has 998 lines), which takes `seenAs`, `isWithdrawn`, `standsAs`, `isOpen` along and adds:
- `placedAs(state, ctx, row)`: the id the placing stands under for the call, or `null` where it isn't told (`knownBy(time, ctx, row.item, row.made_at)` empty). A document: as `standsAs`.
- `isOpenPlacing(state, ctx, team, row)`: `isOpen(team, item)`, and for an event some answer of `knownBy` whose documents are all unlimited (`limitedTo(time, document)` empty, as `readBy` does). Asked in this order, so most rows cost nothing more.
- `standsAs` answers, of an event the call sees only as withdrawn, `eventWithdrawn(..)[0].event` (as `asStands` of obligations), not the row's id.

| Reader of `PLACEMENT`/`TAKEN_OUT` | What changes |
|---|---|
| `readStages` progressions.ts:560 | a row not told is skipped first, before `placedItem`, `itemRemoved` and `withdrawn`, which would each tell of it |
| `placeInStageRun` :828 | "held already" and "full" go by `placedAs` (select `made_at`); the id written: see below |
| `settledStages` :756 | by `isOpenPlacing`; takes `ctx`, selects `made_at` |
| `instancesForRun` :972 | by `placedAs`; selects `made_at` |
| `takeOutOfStageRun` placings.ts:61 | takes out only what the caller is told of; `still` and `endCounted`: see below |
| `placingsInRun` :119 | rows told alone, with `item` the id that stands; **positions are made after that filter, of the shown id**: today `nth` counts rows alike that are hidden, and the position holds the row's id |
| `placingsOfRun` :177 | `min(seq) … LIMIT` may pick a hidden row, or count one: read all rows after the position, filter, then the first of each stage, then cut |
| `placementsOf` neighbours.ts:48 | by `placedAs`; selects `made_at` |
| `placedRemoved` removed.ts:99 | rows told alone: `eventsRemoved` of B speaks of A's letters |
| `observe` observed.ts:260, `placedIn` :243 | `open` of a held item: some row of it is an `isOpenPlacing` (so also the early `return null`); `placedIn` selects `made_at`. The scheduler itself is told of every row |
| `toldOf` observed.ts:484 | takes the instance's rows of both tables. An anchor, a `held` and a `withdrawn` count for the call only if some row of that item there is told to it. Without this Bo is told "overdue, counted from A" of a stage that he reads as empty. `telling` (scan.ts:251) passes them, read once an instance |
| `casesOf` lateness.ts:189 | rows that aren't `isOpenPlacing` are left out first, those withdrawn too; selects `made_at` |

**Unchanged, and why:** `standingOf` items.ts:104 and `read` :226 (candidates only, each judged by `instanceOf`); `everyInstance`, `anyPlaced` (the scan's own); `goneOf`, `governingOf`, `untold.ts`, `sights.ts` (an event's own day, by its own sight); `resting.ts:29` (asks whom a limit takes a placing from, under no caller's sight); `progressionsHolding` handle.ts:100 (contract: internal, applies no sight, for the order of work; its callers are slice/aspirations held.ts:210 and slice/projects reached.ts:73); `stagesChangedAfter` (names no item); readings.ts (names of tables). Searched: `PLACEMENT|TAKEN_OUT` and `standsAs|seenAs|placedItem|eventListed|eventOf|isOpen(` in calendar/src. Above it, `readInstance`/`instancesFor` are asked by money-sums checks.ts:392, slice/projects flows.ts:52 and ui/subjects timeline.ts:234, 252, and only read less.

**Then, for Ann:** as today, but a placing names A. **For Bo:** no reason, name, count, position, note or overdue that comes of B's placing; he reads the stage as he did before the joining, and can place A there himself.

**The id that a placing is written under.** `UNIQUE (progression, entity, stage, item)` (tables.ts:50) would throw where Bo places the event and a hidden row holds that very id (B kept, A joined into it). So the row takes an id the caller knew: the one named if `knownBy(id, null)` answers, else the first such of `eventIdsSeen`, else the first of its ids with no row in that stage. An id the caller knew is never taken by a row hidden from them, since all kept by it is told to them. It also gives each their own placing back when the two are parted, as `eventWritten` does for a match. Where no id is free (both placed there while hidden, and the caller sees only a paper added since the joining): question 1.

**Taking out.** Bo's act takes out the rows told to him alone; with none, `not_placed`. Ann's hidden row stands, so `still` (the stages where the item stands yet) is made of every row left, told or not: `endCounted` then ends nothing for her. For Bo `toldOf` ends it: of an item of which some row stands, only standing rows told to him count; of one of which none stands, those taken out count too, as today. *Tradeoff:* a position of `overdueRaised` that he held for it is then refused, and he begins again.

Sizes: src 130 (40 of them moved), tests 150.

### substrate/norms, `seesEvent`. So, and wider than the one relation
src/state.ts:171 asks `eventOf(..).ok`, so what was declared by B's id is told to Bo once it answers as A: a relation's effect (relations.ts:259), and equally a norm's start, end and enactment (norms.ts:56, 94), a detail's part (named.ts:109), what a fact names (facts.ts:494), what a search finds (find.ts:107, 315).
**Change:** `seesEvent(ctx, event, at)`, which also asks `knownBy(.., at)`; `at` is `madeAt(row)`, which each caller has beside it for `seesPassage` (named.ts `withheld` gets it as a parameter from its two callers, :142 and :158; find.ts:315 reads the fact's row through `factSeen`). `NO_SIGHT` stays true. removed.ts:52 has `at`. seen-once.ts:30: `Sees.event` takes `at` as `passage` does, and its second half (`eventAttestedOnce`) asks the same of an event that was joined, else the feed tells it: leave the second half to an event that the call sees no more.
**For Bo:** the relation isn't listed, and the start reads not stated, as before the joining: undetermined, and not untrue. Whoever sees the open event can state it anew by that. Src 30, tests 50. No contract text.

## 2. nxahdkpd2: the larger event (time). So
`largerSeen` (src/events.ts:979-983) lets a `within` relation by where `seenStanding(larger)` is `null`, unless it was withdrawn. **Change:** the second filter becomes `seenStanding(state, ctx, larger, tx) !== null` alone, for both ways. With it in removed.ts: `itself` goes from `readBeside` (:57) and from its three statements (`eventRead`, `askedRead`, `atRemoved`), so that what went is told only to who could see both. Fewer lines than now (about 8).
- Everybody who sees both: as now. Whoever doesn't see the larger one: `null`, as where nothing says so. `pieces.ts:154`, neighbours and `relationsOfEvents` ask for both ends already.
- Goes through the same function: `withinSeen`, `detailsSeen`, `eventsWithin`, `withinLoops` (also the import's, by what is open to all: a loop through an event not open to all no longer keeps a row out, as its comment says). Above: slice/determinations acting.ts:266, 297, 399 (reads each by `eventListed` and sets `isCut` where it gets `null`; it now gets none, and says nothing held back), slice/export render-others.ts:70 and render-ftm.ts:128, ui/matter things.ts:121, ui/subjects parts.ts:237 (no "an event" with no name any more). None needs a change.
- Contract: `Event`'s text, 52 bytes less (below).

## 3. na46ng2d3: the id by which another event is named (time). So
`mergeEventsRun` rewrites `CONCERN.target`, `WITHIN.larger` and `RELATION.to_event`. `concernsSeen`, `detailsSeen` and `was` of `eventPutRight` answer them as they stand.
**Change:** in src/events.ts `namedIn(state, ctx, what, {target, attestation})` (about 18 lines): where the target is no event, or the call sees an attestation of it that isn't withdrawn, the target as it is; else each id that `PIECE` keeps of that statement (`what`, `id` = the attestation) whose `standing` is the target, or the target where none is kept. Several, where two were joined into one: each, as before the joining.
- "Sees something that counts" is `attestationsSeen(..).some(withdrawn_at === null)`, and not `seenStanding`, since `was` is read through `asBefore()`, where withdrawn ones count.
- `concernsSeen` and `detailsSeen` sort again by the id answered, else the order tells of the joining.
- `within`: after nxahdkpd2 only `was` can name one the call sees nothing of (the larger one withdrawn by the reader too). `Larger` carries what states it, `{ what: "within", id: attestation }` or `{ what: "relation", id: link }`; of a link `PIECE` keeps the end that moved (`other = 'to'`, the event in `event`). `withinSeen` maps the one it answers; `upwardFrom`, `eventsWithin` and `withinLoops` go on by standing ids.
- **A reader the notice lacks: neighbours.ts:129-157.** Explore tells a concern by `target` itself, and looks for `c.target = node`. It must name by `namedIn`, and look by the node's standing id too, then keep the lines with the node at an end; else E's line to X changes its `id` and `to` as X is joined.
- The whole record's sight sees every event that holds a paper, so calendar's lateness (team-time.ts `named` takes `seenStanding` of each id anyway), norm-binding facts.ts:219, 441 and export go on as they are. `linkedEvents` is asked by standing ids. searched.ts takes `event.concerns` of the call's own view.
Src 55, tests 90 with nxahdkpd2's and `knownBy`'s.

## 4. n2b587d4h: "met by" (obligations). Both parts so
`metBy` (src/neighbours.ts:135) goes through the matches by the key each was kept under. `relationshipsRemoved` (removed.ts:354) does the same, and `meeting` of `occurrencesRemoved` (:221) tells of a match whose occurrence the call can't see.
**Change:** in named.ts `matchedOccurrences(state, ctx, held): readonly Occurring[]`: each occurrence something was matched to, once, as the call reads it.
- Trigger an event: the ids of `eventIdsConcerning` whose key is among those kept; for keys left over, each event's ids by `eventIdsSeen`, **all of them**, since a match that Ann made under B's key after the joining is told to Bo under A. Which rows count is `rowsFor`'s. Then `ofEvent`. An event that the call doesn't see, or that the trigger gives no more, gives none.
- A source's item: the items that the source answers this call over `EVERY_DAY`, by key. One that can't be asked gives none.
- A date or a recurrence: by the key as now: it is hidden from nobody who sees the duty.
- `metBy` then takes `governingMatch(..).match` of each (for a date or a recurrence `governingOf` as now); `relationshipsRemoved` takes `matchesRemoved(.., governing.read)`, and `occurrencesRemoved` the rows of `rowsFor`. Each takes `held`, which every caller has.
**For Ann:** one line an occurrence, of what governs it. **For whoever sees the duty and the letter and not the event that set it off:** no line, from either end, by `rederive` neither, and no note. `USE_LINK` needs nothing. The other reads of `MATCH` stand: event-keys.ts:46 (it is the right one), resting.ts:93 and expunged.ts:237 (under nobody's sight), matching.ts:94 (a number). Time: the second look asks some queries of each event of the body, as `amongEvents` does today for a key it doesn't know, and only where a key is left over.
And `usesSeen` takes `knownBy(..).length > 0` for its own two tests, so that the rule stands once (2 lines fewer). Src 60, tests 80. Contract: nothing.

## 5. nbzz8je6z: a calculation that measured (analysis). So, but for one claim
Only the line that says what it measures is withheld (`evidenceSeen`, src/calculations.ts:169); the calculation is still read on its own page. The duty does read overdue.
**Change, in analysis alone.** The notice would have obligations ask for each key. But three places there ask a source (`evidenceFor` occurrences.ts:694, `isInMeasured` whom.ts:66, `metSeen`'s caller rests.ts:425), one by a kept `ask`; and `ask.trigger` already names the event. So:
- `occurrenceEvidence` (calculations.ts:884): where `ask.trigger.kind` is `event`, `e.occurrence` is any key made of the ids of `eventIdsSeen(time, ctx, trigger.ref)`, and `ask.occurrence`; a row counts where its key's id is `knownBy(.., c.made_at)`. Each calculation once.
- `startedSeen` (evidence.ts:97): `one.id === event.value.id`, and `knownBy(started.event, at)`.
**For Ann:** the duty reads met again, and the calculation says what it measures; both as before the joining, and again after a parting. **For Bo:** as before the joining: the duty by what he sees, and no calculation told as its measure. Changes recorded since are right by themselves, as `isInMeasured` asks the same source. Src 30, tests 60. No contract text. Of `CALC_EVIDENCE` nothing else reads by key (:172 by the calculation).

## Contract bytes (limit 100,000)
| Contract | Now | After | |
|---|---|---|---|
| time | 99,991 | 100,291 | **+300 exactly**: `knownBy` +355, the text of `EventDetails` +81, `Event.within` -52, the text of `eventIdsSeen` shortened -84. So the split of b28-went goes first, or takes 291 bytes more out; `knownBy` goes wherever `eventIdsSeen` goes |
| norms, obligations, analysis | 99,991 / 99,958 / 99,994 | the same | none needed |
| calendar | 89,793 | about 90,000 | `StagePlacing.item`: "by the id it stands under", not "as it was named"; `placingsIn`, `placingsOf`, the header (:20): a placing of an event joined since is told to whoever knew it |

Texts for time, measured (bytes.py here):
- `Event`: "the larger event it is within, where the call sees that event and the attestation stating it (held with the event, else by a `within` relation; where what the call sees would …".
- `EventDetails` adds: "An event of which the call sees nothing that counts has the id it was stated by."
- `knownBy`: "By which documents the call knew an event when something was kept by that id of it (`null`: before any joining): of each attestation by which it did; none, and it is told nothing of that."
- `eventIdsSeen`: "The ids that an event goes by: its own first, then each joined into it, with when it came to be one with each other (`joined`), and since when what was kept by an id is the call's (`since`; `null`: always), and by each attestation alone, with its documents (`by`). None for one it never saw. Internal: an id with a `since` is named to nobody."
**If no split lands in time:** `knownBy` can be written over `eventIdsSeen` in calendar, norms and analysis, 9 lines each, and the sentence in `EventDetails` left out; time is then at 99,939. It says the rule four times, so I advise against it.

## Old cases that become untrue
- calendar test/workers/progressions.cases.ts:453 (its name: "its placing names it as the member did") and :466: `[absorbed.id]` becomes `[kept.id]`.
- calendar test/workers/sight.cases.ts:717: `[first.id, true]` becomes `[second.id, true]`.
- None in time by reading: of the 14 places that relate by `within`, none has a larger event hidden from who is asked; gave-way.cases.ts:272 answers the same, since link and larger event rest on one letter. None found in norms (merged-votes), obligations or analysis; none in slice/ relates by `within`.

## New cases (a small file of its own each)
- time `known-by`: each answer of `knownBy` (never joined; before, after; a paper added since; withdrawn; `null`). `larger-hidden`: a link to a hidden event by an open paper, in the event, its details, its `removed`. `named-then`: a hidden event concerned, then joined: id, order and Explore's line stay; two joined into one stay two; `was.within` by statement and by link.
- calendar `placed-joined`: Bo reads nothing of B's placing in any of the seven reads, and positions are alike; he places A, with B kept and with A kept, and each has their own after the parting; he takes his out and Ann's stands; what is overdue is raised for him and not for Ann; `settled` and lateness by open placings alone.
- norms `relation-joined`: a relation and a start by B; one recorded after the joining is told. obligations `met-by-hidden`: the trigger hidden; an item of a source hidden; joined and corrected gives one line; one matched after the joining is told to both. analysis `measured-joined`: joined, parted, as Bo.

## How the work divides
About 335 lines of code (40 of them moved) and 430 of tests, by package:
- **Builder 1: time, then calendar** (about 455). `knownBy` with its contract line is pushed first, after the split.
- **Builder 2: obligations, analysis, norms** (about 310), once `knownBy` is there. b28-went works in occurrences.ts and removed.ts of obligations at the same time: this unit touches neighbours.ts, named.ts, held.ts:338 and two places of removed.ts (:221, :354).

## Decided here (technical; no ruling says it)
1. **A placing, and what a norm or a calculation goes by, is told as a power's use is**: to whoever knew the event by that id before the joining, or by the time of the act. *Tradeoff:* whoever sees only the other event reads a step as empty, or a law's start as not stated, until somebody who sees it says it again.
2. **A placing is answered by the id its event stands under**, for everybody (8vc2p7). *Tradeoff:* who placed it reads another id than they gave, which leads to the same event.
3. **What counts for the whole team counts only open placings** (settled, late). *Tradeoff:* a step that a limited placing fills may be raised as overdue for whoever reads it as empty. That is what they read.
4. **What a paper states of another event is told to whoever reads the paper, by the id that stands, where they see something of that event.** It is not asked whether they knew it by the id stated: the paper is their own, and no member's reason is told with it. *Tradeoff:* somebody who kept the old id can tell that the two were joined.
5. **The evidence is found by its source, and not asked for by each key**, so that obligations doesn't change.
6. **A page of placings begun before a joining may be refused afterwards (`position_malformed`) and is begun again**, since a position holds the id shown.

**Canon text needed:** none. 8vc2p7 and p80hn5 say it.

## Flaws found beside the unit, not raised
- substrate/norm-binding `seesEvent` (src/state.ts:130, asked at 6 places): "A fact by which a norm binds a body, kept by the id of an event that only a limited paper tells of, is told once that event is joined into one that the call sees. Should: as `seesEvent` of norms, by `knownBy` and when the fact was made." Weight 4, about 25 lines. See question 2.
- Like it, by reading the one line alone: datasets stated.ts:53 (`restSeen`), money facts.ts:246 (`concernsSeen`), judgments standing.ts:34, office-acts there.ts:35, people sight.ts:24, organisations removed.ts:26. Each asks only whether the id answers now. Not read to the end.
- norms, once mended: "A relation or a start that is recorded after a joining by the old id of the joined event is answered with that id to whoever knew only the other (`relationFrom`, `boundSeen`)." It tells that there was another. Weight 5.
- analysis: "A calculation made after a joining is kept under the key of the event that stands; after a parting it measures for that one alone, though its maker saw only the other." Weight 5.

## Questions for Arch
1. Where every id of a joined event is taken in a step by placings hidden from the member, the table can't hold another (a migration may not rename a table, so its `UNIQUE` can't go). *Recommended:* refuse it as `stage_full`. It takes two hidden placings of one thing in one step, and a reader who sees only a paper added after the joining; it does tell that reader that something stands there. The other way is a new table without the key, about 30 lines and a change of the export.
2. Is norm-binding taken in with norms? *Recommended:* yes: one rule, `seesEvent` is the same word for word, and both speak of what binds a government; its suite falls due. The other six as one notice, for a later unit.
