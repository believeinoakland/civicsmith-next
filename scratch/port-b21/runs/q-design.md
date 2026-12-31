# Unit Q: the ten packages of pull request 940 follow a letter whose file gave way

Prepared for Port B #4, 26 December 2026. Read, not run: no code was written and no test made. Code read at `main` 52934c9f1 (940 merged), claude/sm-b3-k 764ca906b (the kernel), claude/sm-b3-p1 634d02141 (the pattern). L is the letter; "old" is what was made up to the last instant its file gave way (`readBefore`).

## 1. In short

- **All ten read from documents**, so none may stand with `files: false`. Proof: section 2, column "reads".
- **Two units:** q1 entities, ties, money, organisations, people; q2 norm-binding, money-sums, obligations, datasets, analysis. Each in `parts` (section 7).
- **Seven questions for Arch** (section 4). Until they are answered in U/small-q1/arch.md and U/small-q2/arch.md, a worker builds the rest and leaves those points.
- **Contract room is enough without a cut by Arch,** in analysis too, but there it is tight (section 6).
- **Main must be merged in first, and then nothing compiles** until all ten state `files`. Section 8 says how two units side by side get round that.
- Arch's two further points: section 5.

## 2. The ten, one by one

"Feed" is what tells `slice/litigation-holds` of what went under a hold. Every package binds `EXPUNGED.gaveWay` and `EXPUNGED.notes` (reading `SAYS_NOTHING`), and names `gaveWay` in its feed.

### q1

| Package | Reads from documents | What goes | Hidden today by | Note stands on | What stays |
|---|---|---|---|---|---|
| **entities** (phase 37) | references, resolutions, reports, stale marks (bundle column `document`); identifiers with their value; a relation's `cites` | the four tables' old rows (`under`, with `stays`); old identifiers; an old relation's `cites` | `state.sees` on the document; **identifiers by the consumer's mark alone** | the entity, `identifiers` and `documents`; the relation, `cites`; L, `references` (ASK 4) | the entity, aliases, the relation, `NAMED`, the feed |
| **ties** (34) | cited passages, chosen mentions, shared values, file memberships, placements in themes; connections derived from mentions | derived connections of old mentions; `cites`, `unchecked`, `pair_key` of others; old placements (`under`); `AWAITING_USE`; the strongest connection of a derivation as made | `seen` in connections.ts (both ends and each cited document); **derivations as made by the mark** | both ends, `connections` (ASK 1, 5); the theme, `members` | an asserted connection's row, by its id |
| **money** (33) | facts (figure, period, parties, words), standings, fund types' basis, proposals; facts of tables by datasets | the same fields as for an expunged document | `factSeen` by `sight_document` | payer, payee, fund, and what a fact concerns: `facts` (ASK 1); another document's fact: `standing` (ASK 2), `adjusts`; the set, `acts`; the fund, `basis`; L, `facts` (ASK 4) | the row with id and codes; the fund's type, a member's act |
| **organisations** (32) | lines, sectors' basis, proposed matches | old lines, by the whole store's hold; the passage of a sector | `lineView`, `sectorsSeen`; **`linesAboveMark` by the mark** | the entity, `lines` (ASK 1) and `sector` (ASK 2); the answer of `holderAt` (ASK 2) | offices, declared ties, withdrawals; lines from a source's row, which cite no document |
| **people** (31) | person facts, contacts, identity claims by passage, by line or by an identifier read there | the same, by the whole store's hold; a claim stays with its two records | `sees`, `claimSeen`; **a claim's identifier by the mark** (`statedStill`) | the person, `facts`; the claim's records, `identity` (ASK 1) | source links: a member's own word |

### q2

| Package | Reads from documents | What goes | Hidden today by | Note stands on | What stays |
|---|---|---|---|---|---|
| **norm-binding** (31) | adoptions and impositions with passage, day, detail; proposals; untold places | the passage, a stated day, the detail; an undecided proposal whole | `state.sees` on `cites` | the norm: `adoptions`, `impositions`; **the answers of `binds`, `bindsAt`, `bindsWithout`** (ASK 2) | the row with its norms, body, member, reason |
| **money-sums** (31) | a check's and a detector's parameter: value and passage | both | `citesSeen` for the passage; **the value by the mark** (`isSourceGone`) | the parameter, `value`; the amount check that waits for it (ASK 2) | who stated it, when; other parameters |
| **obligations** (29) | fields of every version, `behind`, untold places, recorded changes dated by a document, proposals | of a duty adopted from L's text as law, policy, standard or clause: only places. Of any other that cites L: all fields (ASK 6). Recorded changes dated by it | `restsOnSeen`, `textsGone` (`bundleHeld`, so at once) | **the duty that stays, `passages`** (te0cnm); the obligor, obligee and enforcer, `obligations`; the duty, `occurrences` | the duty as adopted, its `clause` words, who and when, matches |
| **datasets** (28) | tables, what is said of them, roster matches, bindings, draws, frozen tables of uses; asks to write facts | a table's rows with its last declaration that stands; words, columns, roles; the facts written by it | `isReadSeen`, by the declaration's document | L, `tables` (ASK 4); another document's table, `standing` (ASK 2); the draw, `frame` | the declaration's number, stand-in, member; visits (ASK 7) |
| **analysis** (27) | tables, figures, thresholds, workbooks, facts, duties: all that is behind a calculation | all it was computed over and came to; the workbook; an occurrence's key; proposals | `calculationRow` through `refStands`, and `gone` | told by `staleSince` (ASK 4) | id, question, terms, method, author, acceptance |

**Which package reads nothing from documents? None.** `heldOf` in each src/expunged.ts on `main` names the columns; money-sums, the nearest, holds a passage and the value read there (`CHECK_PARAMETER.cites`, `DETECTOR_VERSION.parameters`).

## 3. Traps

### All ten
1. **A row that keeps the document's id is seen again.** `{ document }` without an extent hides today since the document is gone. L stays, so `sees` says yes: an emptied fact, claim, connection, adoption or duty would come up as an empty thing. Every read asks the package's one helper.
2. **One helper in state.ts for both questions** (Arch's point 1, section 5): `stands(document, at)`, or by passage. Everything asks it, SQL included, by a function over rows or a list of documents.
3. **The same thing read again in the copy** must be held anew where the old row waits under a hold. Look at every key, `ON CONFLICT`, "held already" and duplicate check.
4. **`marks` tells once,** of old rows only; today each `tell` takes all of the document's rows. A row put in from a copy of the team whose mark is gone must not tell again.
5. **A mark holds documents alone.** Lines and claims are seen by events too, and facts by an inquiry or a line. Put such an id among `seenBy` only if `heldAndVisible` answers it and `originalsOf` says nothing of it; Port B #3 is to confirm that (section 9). Else keep no mark, and tell from the row while it stands.
6. **A field of one value counts as filled by an older entry** (`removedNotes`, `isFilled`). Where an earlier act counts again, hand it only what was said after the one that went (ASK 2).
7. **A caller that is no member,** where anything of L is kept inside the team (`keptFrom`): give no note, and say nothing new; the constant `membersOnly` already covers it. Else the note would tell that a kept text names an entity (`8vc2p7`).
8. Item 925: a dated key made of what was read is a digest. No new one stays, in a note, a mark or a tombstone's key.
9. The act that judges a passage compares the version judged with the live one at the write, as calendar's `mayCite` and `isOfNow` do. Most of the ten have a `citePassage` and a `documentsInUse` of their own, and `documentsInUse` asks only whether the document is in use.

### entities
- **`REFERENCE` has no time.** Add `read_at` by a migration; a row without one was read before any file could give way (contracts decided the same of joins).
- **`ref_key` is a digest of the reference,** and `keepReference` holds a known one no second time. A reference that reads the same in the copy would stay hidden. The key takes in the instant from which the present file stands, where one gave way; no other key changes. `RESOLUTION`, `STALE`, `DISPUTE` go by the same key; `first_at` must not be taken over from an old row.
- The state has no hold on the record: `registerEntitiesExpunged` is given one. Keep it there, as judgments does.
- `entitySeen` counts identifiers and `cites` too, and `NAMED` stays.
- The feed `resolutionsChangedAfter` is told of each entity once more; ties then derives anew.
- A new feed of what went under a hold: this package has none.

### ties
- `derivationsMade` names every document considered; the strongest connection is hidden by the mark alone.
- A derived connection's row says `made_at`, but rests on mentions that may be older or newer: ask of the mentions, not of the row.
- The derivation after the reading of the copy must not be stopped by a chosen mention that is old (`CHOICE.made_at`).
- `PLACEMENT` is `under`, unique by theme and target: the same place in the copy may be placed again.

### money
- `takeWords` and `tell` go by `sight_document`: bound both by `made_at`. A fact from a fact goes by the root's sight and its own time.
- **`expungeTableFacts` with a file:** it sets `sight_document` to L, after which L's readers see it, and it leaves its tombstone by a row of `GONE`. For a file: hidden by the helper, and the tombstone by a row of `gaveWay`. The type `ExpungedDocument` already carries it, so its signature stays. **q2 rests on this.**
- `figure <> 'null'` stands in one read only (figures.ts): the others must not show an emptied fact.
- `strongestByDocument` and `mentionsOf`, by which sides are graded, give nothing old: entities' part.
- A new feed of what went under a hold: this package has none.

### organisations
- **`keepRemoved` tells the ground, the member and the day** (`linesRemovedOf`), and the ground here is that of the other document's act. For a file call it never: the shared note alone (931 (2)). `importSourceLines` needs nothing of it, since a line from a source's row cites no document; check that a line can't have both.
- `lineSeenBy` answers people of a line since gone: a file's line must read as seen by nobody, though nothing is kept of it.
- `linesExpungedUnderHold` finds its tombstones by table name: a file's own come up of themselves, `gaveWay` must be added, and no line told twice.
- `linesAboveMark` leaves out the old lines at once; "no mark comes again" must hold when the rows go later.

### people
- The same with its own `keepRemoved` and `removedOfPerson`, and with `peopleExpungedUnderHold`.
- A claim on an identifier: `statedStill` asks entities, and `stated_in` holds documents without a time. L may state the identifier in the old file and in the copy: ask what states it now, and go by the claim's `made_at`.
- A contact leaves in no copy, but the marks do: the field's name is `facts`, and nothing says "contact".

### norm-binding
- `namedBy` hands passages to a dozen places; `cites` without an extent is one of an expunged document, or of L.
- An adoption by an event whose day L stated goes by time's answer (`whenOf`, `eventDocuments`), with unit P's second half.
- `binds` answers no refusal for what is missing: it turns to "benchmark" or "undetermined". That is the premise of obligations, analysis, the layers and the slices.

### money-sums
- `shareSourceGone` and `sourceGone` say "no longer held", untrue of L: they stay for an expunged document, and L is told by the note.
- A parameter for every contract is of no id (`contract` is `''`). `NotePlace.of` wants one: take the check's or the detector's code if `Id<string>` allows it, else ask Port B #3 before anything is made beside it.
- What detectors found: `runAnew`; until the next run no result may show that rests on what went (`DETECTOR_RESULT.rests` holds facts, not the parameter).

### obligations
- **te0cnm:** `textsGone` asks `bundleHeld`. For L it must also say "gone" of what was adopted by the old text (`behind`, by the version's time), or the duty is hidden once contracts hides the clause and norms the text. A version made since from the copy keeps its places.
- `goneSeen` asks whom a document was limited to as it went; L is still held, so ask `sees`.
- `took(TRANSITION, { obligation })` takes all of a duty's recorded changes: with a file only those dated by it.
- `CHANGED`, `MATCH`, `RUN`, and the keys of occurrences by a day read in L: as for an expunged document, by the version's time.

### datasets
- One key for a table read from the old file and from the copy where the cells are alike: the rows stay while a declaration of the copy stands (`standing`), and `repeated` must not find the old one.
- `takeKeys` puts the stand-in in the place of the key only when nothing stands: after that, the same table from the copy is a new table.
- The document of `MONEY_BINDING` and `INGEST_OUTCOME` is their bundle column, the latter `under`: give `stays` by the ask's declaration.
- `HELD_LIST` keeps under `listOf.went(document)` which uses went: a second time needs its own.
- `apartOf` takes roster matches made through a crosswalk of L: hidden at once by `told` in handle.ts; see that readTable says the same.

### analysis
- `Beneath.under` tells documents and no time. A calculation goes with L only if it was made while the old file stood; one made since by the copy stays. `isUnseen` alone tells them apart only once every package beneath hides what is old.
- `noteDeleted` keeps with an id "the documents deleted as it went" and whom they were limited to: for L keep the instant, and judge by who sees L.
- `couldSee` judges a deleted document by `limited_to`: L by `sees`.
- It runs first (27), while the rows beneath still stand but are hidden: `refStands` must answer by sight and not by what is held.

## 4. For Arch: places where a fact goes with nothing told, and no answer covers

*Ready to send. Covered already, and built so: the shared note on the emptied field or on the thing a missing row was about (his answer 1); the note in an answer that others take as a premise (2); search tells nothing (3); a letter's own list by one small read (4); an undecided proposal untold; a duty adopted from a law's or a contract's text stays, its note alone being told.*

> **ASK 1. A thing between two: told at one end or at both?** A line, an identity claim, a payment from one to another, a connection. For a relation between norms you said both. But organisations' and people's contracts say of a line or a claim that somebody expunged that it is told at the first end only, since "told of at both, one removal would say that the two were joined".
> *Recommended:* both ends, to whoever sees the letter. Everything read from the letter goes at once, so two notes don't say that one thing joined them, and a member who looks from the other end isn't left with a silent gap. What a member expunges by an act of their own stays as it is. *Tradeoff:* from a letter that named only two, one may guess that they had to do with each other.
>
> **ASK 2. An earlier answer counts again.** With what the letter said gone, an older statement governs: a sector, how settled a figure is, how settled a table is, who held an office on a day, whether a norm binds a body, an amount check. The field isn't empty, so by the rule of a single field nothing would be told.
> *Recommended:* as for "in force": the answer stays as the rest of the record bears it out, with the note in the answer itself, till somebody says something later than what went. For a check's threshold no earlier value comes back, as 940 has it. Every package that takes such an answer as a premise gets the note. *Tradeoff:* more answers carry a field that is nearly always empty.
>
> **ASK 3. An identifier read from the letter is read by everybody,** also by those who may not see the letter, since the registry is everybody's. When it goes, they too find it gone.
> *Recommended:* it goes for all. Only whoever sees the letter is told, on the entity. A lookup by the number says "none" to all and tells nothing, as a search does. *Tradeoff:* for those who can't see the letter something vanishes without a word; to tell them would tell of the letter.
>
> **ASK 4. What has no page left:** a table, a calculation, a frozen set that held a fact, a payment opened by its own id.
> *Recommended:* by your fourth answer: one small read each in entities, money and datasets says that something read from this letter went. By its own id each answers as one not held. A calculation is told by `staleSince`, once, as for an expunged document, and that line carries the shared note and the day; no further place, since the contract of analysis has no room for one. A set reads as absent, as it does today for anyone who can't see one of its things. *Tradeoff:* who opens an old link to a calculation reads only that there is none.
>
> **ASK 5. What the machine worked out:** connections derived from the letter's mentions, what a detector noticed, a duty's occurrences.
> *Recommended:* connections by ASK 1; what a detector noticed goes untold, since its threshold or its facts are told of where they stood; a duty's occurrences get the note on the duty, as its days may have moved. All are worked out again.
>
> **ASK 6. A duty that a member adopted from something else than a law, a policy, a standard or a contract's clause:** practice, a report, a recommendation that the letter states. `te0cnm` keeps only the former.
> *Recommended:* as 940 for an expunged document: it goes, whoever rested on it is told once, and the note stands on the lists of who owes, is owed and enforces. *Tradeoff:* a duty a member adopted is gone, and is adopted again from the copy.
>
> **ASK 7. A visit in a draw** names the letter as its testimony or an exhibit. A visit is never changed (`pygct7`).
> *Recommended:* it stays and is shown: the finding is the member's own, and a visit names a document and none of its words.

*Smaller, decided here unless Arch says no:* other documents' references that were resolved by an identifier of L keep their grade, as after an expunging; a side's grade in money falls by itself; `proposedBy.why` and a relation's `cites` are single fields under his decision; a chosen mention lapses and says so already (`lapsed`).

**To be searched before code, by each worker:** who above rests on the package's ids (findings, steps, standing acts, marks), and by what they hear that one went. The record's cascade names L, and nobody who cites only a fact, a line or a duty. A reader outside the unit is named in left.md with what it must do, and isn't changed.

## 5. Arch's two further points

### Point 1: hidden at once for an expunged document too
One question, one answer: the helper of trap 2 says no as soon as the record holds the document no more, or the thing was read in a file that gave way.

- **What "no more" means:** deleted, whether expunged yet or not. **Not one that was only purged:** a purge leaves identifiers, person facts and lines, as `main` has it. So: marked in `EXPUNGED.gone`; or not `bundleHeld` and not `purgedBundle`; or `wholeExpunging` tells an act. All three are in `kernel/record`; no new item.
- **Where it is late on `main`,** by search for reads that ask the consumer's mark:

| Package | What is answered till the first run | Where |
|---|---|---|
| entities | an identifier's value, whom it names, what is resolved by it | identifiers.ts (157, 163, 175, 202, 269), handle-reads.ts:60, registry.ts:75 |
| people | a claim that rests on such an identifier | identity.ts:249 |
| money-sums | the value of a threshold or a share, and what is worked out by it | `isSourceGone`, citations.ts:83 (checks.ts, detectors.ts, detector-run.ts) |
| ties | the strongest connection of a derivation as made | derive.ts:269 |
| organisations | the mark of the lines above a body | above.ts:85, 90 |
| money, norm-binding, obligations, datasets, analysis | none found: each asks the document's sight or `bundleHeld`. The worker confirms it by the same search | |

- entities tells its feed only at the mark, so what ties derived stands till then; its connections are hidden already by sight.
- **Outcome: fits in both units, in all ten; in the tasks.** 940's sentence under "Left open" is met with it, and "From when the consumer finds …" in `registerEntitiesExpunged` is put right.

### Point 2: a walk and a search leave kept texts out
- **The walk: told on `main` already,** by 940 (its unit X, b6e5be633). `explore` says to every model, always: "References in a text that only members may read were not counted, whether or not there are any." It is in the op's text and not in the answer, so it tells nobody whether there is one. `connectionsOf`, `concerns` and `namingDocuments` say `membersOnly` to every caller that is no member.
- **The search: not told.** ties and money leave records out in silence (`#connections`, src/searched.ts). `SEARCH_USE` in `slice/find` speaks of passages alone, and `COUNT_USE` of nothing.
- It can't be mended in ties or entities: a dimension's page has no field for it (`found/query`, `kernel/dimension`), and a mark on a hit isn't there where nothing is found. A sentence in the two texts of `slice/find`, always said, is enough, and changes no contract.
- **Outcome: another package, so a notice's text is drafted: q-notice-search-kept.md.** `slice/find` has the notice `nz6bq20k2` (`referencesIn`) open on the same matter: one job for both.

## 6. The contracts' room

Bytes; at most 100,000. K is claude/sm-b3-k, "merged" is K with `main` (merged by trial, no conflict).

| | K | main = merged | free | the unit adds, about | after, before cuts |
|---|---|---|---|---|---|
| entities | 46,708 | 54,201 | 45,799 | 1,900 | 56,100 |
| ties | 61,922 | 64,069 | 35,931 | 900 | 65,000 |
| money | 94,521 | 95,985 | 4,015 | 1,900 | 97,900 |
| **organisations** | 97,506 | 97,856 | 2,144 | 1,100 | 98,950 |
| people | 35,793 | 36,945 | 63,055 | 700 | 37,600 |
| norm-binding | 39,587 | 41,254 | 58,746 | 900 | 42,200 |
| money-sums | 47,188 | 48,621 | 51,379 | 800 | 49,400 |
| obligations | 78,838 | 81,992 | 18,008 | 1,000 | 83,000 |
| datasets | 80,272 | 84,765 | 15,235 | 1,100 | 85,900 |
| **analysis** | 99,716 | 99,097 | 903 | 550 | 99,650 |

What a unit adds is an estimate. No promise goes in what follows.

**analysis.** claude/sm-b4-heads has it at 99,029 (`main` with 940 merged in, not committed yet), so 971 free there. It took "Only the evaluator computes: …" from the head already. Left to take, each said by the title of an entry cited on the same item:

| Item | Sentence | Bytes | Said by |
|---|---|---|---|
| `CALCULATION_ID` | "A workbook is a calculation and takes this kind; there is no second workbook identity." | 86 | the title of `jqkcph` |
| `createCalculation` | "No number is taken from the caller." | 36 | the title of `ryy53v` |
| `startAnalysis` | "only the evaluator's result is stored, and" | 43 | the title of `ryy53v` |
| `calculationForCase` | "; one the call may not see whole is refused exactly as one not held" | 67 | the title of `wh3v52` |
| `CalculationUnknown` | ": a hidden one is answered exactly as an absent one" | 51 | the title of `wh3v52` |

283 together; and as a reserve 585 in cite lines that a neighbour repeats. So about 700 free at the end, and 1,300 with the reserve. If less than 500 is left, the worker stops and Arch is asked.

**organisations,** 233 bytes the same way: "It holds no amount." (`8wq35e`, 19); "Lines are not walked here: a chain is a preset of the one exploration." (`g7n2jv`, 70); ", never to fill in an event's participant" (`1b822g`, 41); "; an organisation-level line is never read as a holder" (`1vfg70`, 54, cited on `HolderAt`, the item before); "and never undone" (16, beside "terminal"); and a third said by `LineEnd`, which every read refers to (33). Reserve: 3,114 in cite lines that a neighbour repeats.

**money** needs no cut. Reserve: 1,033.

## 7. The split

| | src | contract | tests | together | tokens to read once |
|---|---|---|---|---|---|
| q1 | 1,139 KB | 349 KB | 923 KB | 2.4 MB | about 600,000 |
| q2 | 1,487 KB | 348 KB | 1,149 KB | 3.0 MB | about 750,000 |

**Why so:**
- Every use between the two goes one way. Within q1: ties, money, organisations, people on entities; organisations on money; people on organisations. Within q2: obligations on norm-binding; datasets on obligations; analysis on the other four. Across: q2 on q1 only.
- It is how 940 built them (its units J, and L with M), so each five has one manner of code.
- **Shared files:** app/plane only in q1 (feeds of entities and money, src/holds.ts and src/compose.ts). q2's five have their feeds and starts, whose signatures stay. norm-binding, obligations and datasets start as they do now. `packages/edge/words/test/unmet-types.ts` takes a line from either where a new type is met by nobody.
- Contracts that both would touch: none. What q2 needs of q1 is `expungeTableFacts` with a file, and that entities, money and organisations answer nothing old. Both without a change of a signature.

**Parts,** one writer after another on the unit's branch (a worker ends at 500,000 tokens, BUILDERS.md rule 5):

| | Packages | KB | tokens, all read |
|---|---|---|---|
| q1, 1 | entities, ties | 835 | 210,000 |
| q1, 2 | money | 640 | 160,000 |
| q1, 3 | organisations, people; app/plane; the page | 935 | 235,000 |
| q2, 1 | norm-binding, money-sums | 700 | 175,000 |
| q2, 2 | obligations | 775 | 195,000 |
| q2, 3 | datasets | 553 | 140,000 |
| q2, 4 | analysis; the page | 970 | 240,000 |

**The check** is blind, as asked. One checker would read more than 500,000 tokens if it read all; it needs src and contracts, about 370,000 for q1 and 460,000 for q2. For q2 that is at the edge: `halves` stands ready in both runs, so that only `check` has to be changed to `"halves"`. **Recommended for q2.**

## 8. Side by side

- **After `main` is merged in, all ten fail to type-check,** since K's type asks for `files`. So each unit first makes one commit of its own, "stand-in", with `files: false` in the other unit's five and nothing else, so that its own tests run, and takes it back by a revert as its last commit. Then neither branch tells anything of the other's packages, and both merge clean. **A branch by itself doesn't compile at the end; the two together do.** Whoever joins them checks that.
- Simpler, if the coordinator likes: one common start, K with `main` merged and `files: false` in all ten, given to both as base; then no stand-in is needed.
- Neither unit writes in flb2-k.md: one line there names all ten and `slice/filings`. The coordinator takes it out as both are joined.
- Unit P's second half (norms, time) adds its own feed in app/plane/src/holds.ts: lines beside q1's.
- **claude/sm-b4-heads** changes in substrate/analysis: the contract's head and `addWorkbook`, src/workbooks.ts, a new src/cell-contacts.ts, CLAUDE.md, package.json. q2 changes none of these but CLAUDE.md, and analysis is its last part. If heads is on `main` by then, it is merged in first and the contract measured from there; if not, q2 takes the sentences of section 6 alone, none that heads takes, and ends with 700 bytes free by its own count, so that both fit.

## 9. Open, for the coordinator

1. **Item 931 (2) and the kernel differ.** 931: "on a list it stays". `removedNotes` on claude/sm-b3-k 764ca906b takes a letter's note from a list once one thing read in the present file stands there, and flb2-k.md says so. Port B #3's word of 21:17 is as 931. For Port B #3 to settle; the ten hand on what the kernel answers, so nothing in them changes.
2. For Port B #3: may `ReadThen.seenBy` hold ids that are no documents (an event, a norm, a line)? And may `NotePlace.of` be a code of the package (a check's name)?
3. `slice/filings` stands on K's list too and isn't among the ten; at `main` it has no `whenExpunged` yet. Whose it is should be said before 935 lands.
4. `n3c29sf2w` (`substrate/datasets`, item 936) is open. 936 says it doesn't mean the stand-ins' secret, so datasets needs no change: to be shown and closed by its own job.
5. `nq7gh8sab` (`substrate/analysis`, `addWorkbook`) is heads'.
6. What pages show of the note (`ui/subjects`, `ui/document`) is in no unit yet; the same is open for P. "Must act" will name them.
7. The counts of places are from a search, and no list to work from.
