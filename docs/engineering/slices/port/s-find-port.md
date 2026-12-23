# `slice/find`: report on the code

23 December 2026, branch `claude/s-find`. Written to the contract as merged, over the real packages below it. The spine is in the package's `CLAUDE.md`.

**Done.** Every item of the contract is bound: the vocabulary; a search in lanes, its counts and the values of a field; browse; "find in this"; the two reads for a standing question; selections; the slots; the index, its two consumers, the operator's check and its making again; and removal. Its text index is registered with `intake/acquisition`, so with `slice/content`'s listener a running team reads documents: the first case of `passages.cases.ts` goes from a file a member brings to a passage found and cited. Added: `stillSeen`, which things a call may still see (`s-runs-standing`), and `findRebuild` (`restore-port.md`).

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

**65 here:** 62 cases in workerd, 2 on what is declared, 1 on the shapes a model is told. Added elsewhere: 1 case in provenance, and assertions in entities, acquisition, content and `found/query`. All pass, as do those of the eight other packages whose code or tests changed; the eight packages that name find type-check; `biome check` is clean.

*Old tests:* the 45 files of `retrieval` and `retrieval-browse`, triaged by file name, and 22 of them by test title; none read line by line and none copied, since they call the old wire. Dropped: refusal numbers and sentences, the projection plan, the two facet forms, relays, saved forms, decorations, listeners in module order, the frontier (`slice/looks`), the grammar (`found/query`). What stands is proved anew.

*Not tested:* a record of real size (6,500 passages, 1,005 changed notes and 10,000 records are the most here); memory in a deployed Worker; `rebuild` inside a real restoration; the codes `op_not_owned` and `op_name_taken`; a money or time fact of the real dimensions, whose place a stated dimension takes, judged by the same `searchOver`.

## Notices taken

All ten. Met in code: `nf2f0jvty` (`CallContext.away`: such a call holds no selection), `ngr7dn8fq`, `nyj8egdeg` (`TextRepair`), `n985t83cp` (`wordsWider`, `useLimit` pass through), `nmgfet5p1`, `ntspt3e9r` (a subject's date in the browse), `n6tz4srrh` (above). Nothing asked of the code: `n84y1ar5y`, `n8dft1h1g`, `nbb5j236q`.

## Decided here, each with its tradeoff

1. **Relevance is worked out in the program over the things one look goes through** (BM25), since the engine's own ranks over hidden rows. *Against:* in a lane of more than 2,000 matches the order holds within each look, the newest first.
2. **A look goes through 2,000 things or 12 million characters; a page makes 3, a count 10, a selection of everything 40.** *Against:* a rare condition over a large record gives short or empty pages with a next one.
3. **The index keeps each word in letters, digits and underscores,** so that it divides text just as `wordsMatch` does, in any script. *Against:* text in other scripts takes about five times the room there.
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
- **`slice/bias`, `operations`, `publication`, `guides`:** say which of their bundles have text a search may find. Until then `checkIndex` names them.
- **`slice/standing`:** `stillSeen` takes its `Held` things.
- **The edge:** words for the codes, among them `index_being_made`.
