# `slice/find`: report on the code

23 December 2026, branch `claude/s-find`. Written to the contract as merged, over the real packages below it. The spine is in the package's `CLAUDE.md`.

**Done.** Every item of the contract is bound: the vocabulary; a search in lanes, its counts and the values of a field; browse; "find in this"; the two reads for a standing question; selections; the slots; the index, its two consumers, the operator's check and its making again; and removal. Its text index is registered with `intake/acquisition`, so with `slice/content`'s listener the last piece between the packages is there ("Can a running team read a document?", below): the first case of `passages.cases.ts` goes from a file a member brings to a passage found and cited. Added: `stillSeen`, which things a call may still see (`s-runs-standing`), and `findRebuild` (`restore-port.md`).

**Resting reader.** Find needs none: its index is derived and shown by each document's own sight, and a note's documents are edges, which the record judges.

## Contract changes

| Item | Change | Why | Users |
|---|---|---|---|
| `FindStart.scopes` | new | a projector does not say which scopes it was opened on | the composition root |
| `startFind` | the detail is `{ package, packageCode, name }` | `code` met the refusal's own, as elsewhere | the composition root |
| `PassageHit.part`, `FoundHere.part` | `ReadKind` for `UnitKind` | words read in a picture are of a kind `UnitKind` lacks | none yet |
| `JoinUnsupported` | an exclusion of an owner's condition standing alone is refused too | its owner can only be asked what holds | none yet |
| `stillSeen`, `findRebuild` | new | above | `slice/standing`; the root |
| `AskRead.unread`, `ContentHit` | words alone: a document's facts count too; `wordsWider` | true of the code | none |
| `intake/acquisition` `contentRead`, `substrate/entities` `referencesIn`, `slice/content` `observationsNamed` | new: what `contentOf`, `resolutionsFor` and `readObservation` answer, by the handle | a member who is away reaches no op, and search asks many at once | find alone |
| `kernel/provenance` `authoritiesHeld`, `authoritiesDetermined` | new | an issuing body is searched, and a determination told nobody | find alone |
| `found/query` `Comparison`, `conditionStands` | `grade:>=B` now means B and stronger | `0ych53` (Bob, item 351), which the code went against | every dimension that declares a grade; their code needs no change, and three cases of money, time and ties were turned about |

## Tests

**85 here** after the fixes below (65 before): 82 cases in workerd, 2 on what is declared, 1 on the shapes a model is told. Added elsewhere: 1 case in provenance, and assertions in entities, acquisition, content and `found/query`. All pass, as do those of the eight other packages whose code or tests changed; the eight packages that name find type-check; `biome check` is clean.

*Old tests:* the 45 files of `retrieval` and `retrieval-browse`, triaged by file name, and 22 of them by test title; none read line by line and none copied, since they call the old wire. Dropped: refusal numbers and sentences, the projection plan, the two facet forms, relays, saved forms, decorations, listeners in module order, the frontier (`slice/looks`), the grammar (`found/query`). What stands is proved anew.

*Not tested:* a record of real size (6,500 passages, 1,005 changed notes and 10,000 records are the most here); memory in a deployed Worker; `rebuild` inside a real restoration; the codes `op_not_owned` and `op_name_taken`; a money or time fact of the real dimensions, whose place a stated dimension takes, judged by the same `searchOver`.

## Notices taken

All ten. Met in code: `nf2f0jvty` (`CallContext.away`: such a call holds no selection), `ngr7dn8fq`, `nyj8egdeg` (`TextRepair`), `n985t83cp` (`wordsWider`, `useLimit` pass through), `nmgfet5p1`, `ntspt3e9r` (a subject's date in the browse), `n6tz4srrh` (above). Nothing asked of the code: `n84y1ar5y`, `n8dft1h1g`, `nbb5j236q`.

## Decided here, each with its tradeoff

1. **Relevance is worked out in the program over the things one look goes through** (BM25), since the engine's own ranks over hidden rows. *Against:* in a lane of more than 2,000 matches the order holds within each look, the newest first.
2. **A look goes through 2,000 things or 12 million characters; a page makes 3, a count 10, a selection of everything 40.** *Against:* a rare condition over a large record gives short or empty pages with a next one.
3. **The index keeps each word as `wordsMatch` folds it, one space between them,** so that it divides text just as that does, in any script (V1). *Against:* Korean takes up to three times the room there.
4. **Words that stand only before a seam, or in a sheet's first row, find no later unit by themselves;** a phrase across the seam is found. *Against:* a phrase of the header and a cell is found at the block alone.
5. **What is asked of documents by one owner is met by one record of its:** `tolls.amount:<500 tolls.kind:waiver` is one toll. *Against:* two separate facts of one document are not joined.
6. **Inside a focus, the document that brings a thing in is the one the rest is asked of.** An item named for itself is asked of any it rests on.
7. **`passage:` is false in every other lane.** *Against:* payments in documents that say a word are found through the passages lane alone.
8. **The team's own text is read through the projector for a call too,** its sight applied here. *Against:* a second place that judges sight, held to the record's rule by the cases.
9. **A position is sealed under a secret of the store,** which no export carries. *Against:* one given before a restore is refused.
10. **A column of a sheet is one match where every cell under its first row is an amount or a date,** or a plain number under a header that names a currency. *Against:* one stray word splits it into cells.
11. **The row of a match is shown only where somebody opened that part,** since cells are read of an interpreted part alone; for a member who is away it is absent.
12. **A person is found once in a place by the words, by a whole name the registry holds.** *Against:* a surname alone finds nobody.
13. **A run is bounded by 60 steps and not by time,** since the platform's clock stands still while a program works.
14. **A browse in a focus lists what it names and the project's own items,** not all that rests on its documents.

## Questions

None for Bob. Technical, followed as recommended: `rebuild` runs after its sources', which `slice/restore` orders by `derivedFrom`; the root should still check it.

## Left for others

- **The composition root:** the projector on the corpus and on every scope with team text, given with `scopes`; find among capture's `forgetters`; `findRebuild`; started after every dimension; `observationText` and every other `TeamText` registered before the first search; `registerFocus`, `registerMarks`.
- **`slice/inquiry`:** `registerCited` of content, without which `content:cited` reads as unreadable; its legs to `kernel/dimension`. **`slice/projects`, `slice/following`:** the two slots.
- **`slice/bias`, `publication`, `guides`:** say which of their bundles have text a search may find, leaving out what fewer may see. Until then `checkIndex` names them. `slice/operations` says so (`OPERATIONS_TEAM_TEXTS`), and its type is the one `registerTeamText` takes.
- **`slice/standing`:** `stillSeen` takes its `Held` things.
- **The edge:** words for the codes, among them `index_being_made`.

## Fixes

From the blind verification (`s-find-verify.md`), 23 December 2026. **24 fixed, V15 in part; none rejected whole.** Each defect and gap in the code has a case made from its probe or its account, but for V15's bound, which would take more text than a case can hold; the cases were not run against the code as it was. New cases: `changing.cases.ts` (the record changes between pages), `bounds.cases.ts` (large things), and more in `lanes`, `scope`, `sight`, `passages`, `finding` and `upkeep`.

| Finding | | How |
|---|---|---|
| V1 | fixed | Words are kept as they are folded, no longer five characters a letter. An item still too large for a row keeps no words and is judged from the record |
| V2, V3 | fixed | A page goes on after the last row's own place in the order; by relevance, and wherever a look is made again, it leaves out what was given, known by a digest of each id |
| V4 | fixed | The position names the documents looked in, not how many. One that joins the scope is looked in |
| V5 | fixed | A document read again is gone through again from its start; one put out of use between pages is named in `notRead` |
| V6 | fixed | An earlier part is judged over the documents looked in and narrowed to. The team's lane had the reverse fault, a note given twice, fixed alike |
| V7 | fixed | An earlier batch gave a record only by a document that the search is narrowed to |
| V8 | fixed | In the tally an owner that cannot answer leaves its condition undetermined, so its documents are in scope |
| V9 | fixed | A letter is judged here and not asked of content, so an undetermined cap is given marked, in this lane and of documents |
| V10 | fixed | Two contrary parts find nothing, whichever stands first |
| V11 | fixed | The check knows every dimension's types |
| V12 | fixed | The check compares both word tables, a unit's marks and the order columns |
| V13 | fixed | Things are ordered by the first 1,000 characters of a name, and a position may be longer |
| V14 | fixed | An owner is asked for ten pages of 200 records at a look, taken up by the next, and for no more of a document once one record meets the condition |
| V15 | in part | Tables are read ahead one at a time within the page's bound, only where a document has any, and a resumed page replays nothing. Rejected for the registry's names: they are read for each page, since nothing read from storage may outlive a request (`kr2j97`) and `substrate/entities` finds none by words |
| V16 | fixed | A batch of 256 units is a step, and its place is kept in its own transaction |
| V17 | fixed | Past a million characters of ids, only those are bound that the call would find in the index; past that again, nothing is read from the index and `unread` says so. How many changes are read has no bound, because one would let hidden changes show, against `search`'s promise; the consumer ends the backlog |
| V18 | fixed | What changed last is read first, by instant, wherever it was |
| V19 | fixed | Parts joined by "any" are never too many; only parts that multiply are |
| V20 | fixed | By the words of `Query`: one owner's conditions are met by one record of its on the document |
| V21 | fixed | A dimension's lane is put in order by `type`, one type after another |
| V22 | fixed | By the words of `findStanding`: a match's row is always `null` there, since cells are read by an op, which a member who is away does not reach |
| V23 | fixed | Cases for all it names but `nothingReads`, which cannot arise once find and content have started |
| V24 | fixed | That count goes through the gate, and a case watches every statement run for each read |
| V25 | fixed | Comments wrapped, the false one replaced, both unused exports gone |

**Contract changes, words alone:** `Query` (V20), `findStanding` (V22), `FoundInThis` (V4, V5), `OrderTold` (V21), `FoundAs` (a column's header, at most 300 characters, since a position holds it). The rest is wrapping. No other package's contract uses the five.

**Tradeoffs made here**

1. A page of a search with an owner's condition may come back short or empty with a next one, where many records rest on few documents.
2. A thing not given yet that changes between two pages moves to the front of an order by change, and is found only from the start again.
3. Where an owner's records leave more than 100 pages of 200 undetermined, the documents left are given marked, and the lane says it was cut.
4. A position grows by 7 characters for each hit of a look by relevance (at most 2,000) and for each document that "find in this" looked in.
5. Where a wider reading joins an owner's conditions, a record is checked against the earlier parts by asking the owner again, for as many records as rest on the same documents.

**Owed by others:** `slice/content`: `contentWhere` refuses its own position once the document it ended in is closed to the caller, so the next page of the content lane says `unreadable`, `position_malformed`. `substrate/entities`: names found by their words, which would spare find the whole registry.

**Questions:** none for Bob.

## Can a running team read a document?

**Between the packages, yes; in a deployed copy, not yet.** Capture, file safety, acquisition, content and find now have their code and the registrations that join them. A file a member brings is read, and a passage of it is found, opened and cited. A case shows it over the real packages in workerd, with stand-ins for what lies outside the store.

What is missing is what makes a copy run at all, and nobody holds it:

1. **The composition root,** which starts the packages in order, fills their slots and gives them the fleet's workers and the clock ("Left for others", and `OWED.md`, "Nobody's yet").
2. **`edge` and the screens,** through which a member brings a file, asks and reads the answer.
3. **The installer,** with the images of the fleet's workers built in the team's account.

Not known until it is deployed: memory and time in a real Worker, and a record of real size.

## Landing

Merged with `main` at pull request 290 (`slice/operations`), 23 December 2026: no conflict, no package that both sides changed, and the whole tree type-checks. So no test was run again here; `ci` runs them. Its first two runs failed in one case of `substrate/obligations`: a wake that derives a thousand occurrences takes 5 seconds here, and ran past the 30 seconds the platform allows one storage operation while everything else ran beside it. This branch changes what nearly every package stands on, so `ci` ran them nearly all. Made to happen here by giving the case a seventh of a processor. `ci` now runs one task for each processor, not 10 at once, and the case lets the store commit between its steps, as separate requests do. No assertion changed.

Of what is left for others, nothing was small and settled. What a search may find of bias, publications and guides is each owner's to judge by its own sight. `contentWhere` refuses the position of a document since closed, on purpose, exactly as it does one that never was. To resume past it without telling the two apart, its positions must be read by order, not looked up.

## Text for harvest map §6

Recorded as item 403, corrected against the code and the canon first.

> **Finding what the record holds, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../../engineering/slices/port/s-find-port.md`, which holds every other point with its tradeoff). (a) *Relevance is worked out over what one look goes through, all of it seen by the caller* (`6ay3kf`), never by the index's own ranks, which would tell of hidden rows. *Tradeoff:* past 2,000 matches the order holds within each look, the newest first. (b) *Work is bounded, and what was not reached is said:* a look goes through 2,000 things at most; a page makes 3 looks, a count 10, a selection of everything 40. *Tradeoff:* a rare condition over a large record gives short or empty pages with a next one. (c) *Read by the session:* conditions on one owner's records are met by one record of its: a waiver under $500 is one toll. *Tradeoff:* two facts of one document are not joined. (d) *"Find in this" tells of a person by the words of a document only where a whole name that the registry holds stands there.* *Tradeoff:* a surname alone in the text tells of nobody, though a search for it finds the text, and the person in the registry. (e) *A search's place is sealed under a secret no export carries.* *Tradeoff:* one given before a restore is refused. (f) *A grade and above now means that grade and stronger* (`0ych53`; Bob, item 351 (b)), which the code went against. (g) *A type of the team's writing whose owner declares no text is found by no search,* and the operator's check names it.
