# below2-money-org: `substrate/money`, `organisations`, `contracts`

All three changes are made in each package, contract first. The packages' tests pass and Biome is clean; everything that depends on contracts (so also on money and organisations) type-checks. **`substrate/obligations`' tests will fail until its set-up registers a use reader** (below).

## What was done
1. **Citing (A K1, B K1).** Every write that takes a passage asks `readPassage`, after sight. It refuses `document_not_in_use`, `passage_outside_document` (both name the document) and `passages_unreadable` (no reader registered). Where the record cannot tell, the passage is admitted and held with `within: "undetermined"`, which every read shows.
   - Money: facts, fund types, check and detector parameters, proposals and their uptake. Organisations: lines, sectors, identity claims (both passages), person facts, proposals and their uptake. Contracts: texts, clauses, requirements, subcontract joins.
   - Also asked, in use only: an amending document; the document of a clause a period cites; what a fact cited as a source rests on; the table a fact is written from, once analysis names it.
   - Reads of what is held ask the sight alone, open proposals included.
2. **Find (C §3.1).** Money answers its standing facts; organisations its standing lines, claims and person facts, never a member's declared tie; contracts its records, by the contract's entity. Each answers `find`, `count` and `recordedAt` under its own sight. A look stops at a published bound that counts only what the caller sees.
3. **Joined participant (`tzr9r5`).** `registerPositionReader` in money and organisations. `switchDetector`, `switchCheck` and `disclosedTies` read it. Unfilled: the switches refuse `positions_unreadable`, and disclosed ties are shown to administrators alone.
4. **Found and fixed.** Two concurrent calls could write one table row twice (`t9qem8`). Money and organisations took extents the grammar cannot read; they now use `readExtent`, and `factsFromPassage` finds narrower passages. Comments now name `slice/understanding` and `slice/projects` as fillers.

## Tests, as the runner counts them
| Package | Before | Now | Cases added |
|---|---:|---:|---|
| money | 88 | 112 | 22: citing 10, find 11, position 1 |
| organisations | 84 | 102 | 16: citing 6, find 8, position 1, disclosed ties 1 |
| contracts | 57 | 70 | 11: citing 6, find 5 |

None dropped and no assertion changed. Set-ups register a use and a passage reader, and test documents hold a large file. Old tests ported: none. The old gate let citing start before the scan, and the old search kept an index; money's and people's `recordedBy` were read for how they did it.

## Contract changes and their users
| Item | Change | Used by |
|---|---|---|
| `CitationRefused` and its three new codes | on each write that cites | obligations, analysis, judgments (ops called; all type-check) |
| `HeldPassage` (contracts) | new; replaces `CitedPassage` in held facts of all three | obligations (clauses), analysis (facts), judgments (lines) |
| `setPeriod`, `writeFactsFromTable`, `RowRefusal` | `document_not_in_use` | analysis (the last two) |
| `AdoptedBinding.passage` (money) | new, optional | analysis fills it |
| `PositionReader`, `registerPositionReader`, `positions_unreadable` | new | composition root; analysis may take the type |
| `*_FIND_FIELDS`, `*_LOOK_MAX`, record type names | new | `slice/find` |
| `disclosedTies` | by position, no longer by sight | none |

Tables: an index on the time recorded, on four. `found/passages` and `found/query` are new dependencies.

## Notices taken
`neh6xzrmn` (money); `nmqpnvcve`, `n4zsz2qmh`, `nj9mac7jh`, `nr1z7hw8p` (organisations); `nsvp4xbs3` (contracts, already met by wave 2's record). Read; none needed a change of behaviour. `nmqpnvcve` (a litigation hold stops the confidential ground) waits for `kernel/store`, as BELOW.md says.

## What other packages must do
- **`substrate/obligations`, tests:** `registerUseReader(kernel, () => ({ use: "released" }))`. Its documents hold large files.
- **`substrate/analysis`:** give `passage` in its binding resolver (its table row has `document` and `extent`). Until then money cannot ask whether that document is in use, and a search by document misses those facts.
- **Composition root:** register `positionReader` in both slots.
- **`kernel/dimension` (recommended):** `src/search.ts` is one file copied in three packages, since nothing below could be changed here. It judges any owner's records against an ask; every other dimension needs the same.

## Decisions (technical), each with its tradeoff
1. **The position reader is a slot, not a start argument.** *Cost:* it can be left unfilled, which refuses. A required argument would break three packages' set-ups.
2. **The mark is kept with the citation as it was judged,** not asked again at reads. *Cost:* it may outlive the doubt.
3. **A fact on a fact needs the root document in use;** attesting a held figure does not. *Cost:* a chain stops growing while a document is out.
4. **Record types are those the record knows** (bundles and row kinds): money sets, sectors, fund types and joins are not searched. *Cost:* a trail is not found by its label.
5. **A contract resting on anything unseen is left out whole,** though `readContract` shows its visible parts.
6. **Ordering by a field covers one look only,** and says it is bounded. Bounds: 2,000 records, 500 contracts; not measured.
7. **A bound not stated is undetermined** when asked, so many contracts are answered marked.
8. **A clause now keeps who held it,** inside its file, so "find in this" names the right member.
9. **Naming a project as a trail's focus, and disclosing a tie to one, stay by sight:** neither entry asks for joining.

## Questions (technical; recommendations followed)
- `g89895`, `5fyehr`: the canon wants the level and the reason, or the figure. The record's passage reader answers only yes, no or cannot tell. Recommend it answer `found/passages`' `ExtentBounds`.
- `b1pq6n`: "the member is told why". `kernel/ops` passes on only a refusal's `items`, so the reason is lost. Recommend it carry `heldFor`.
- `3h8fv8`: a person fact and a contract's record hold no grade, so a search reads them undetermined. Recommend a person fact earn C, as a single reading does in money.
- `p80hn5`: contracts' walk answers a subcontract join to a caller who may not see the document stating it, with no citation (older than this work, left as it is). Recommend leaving the join out.
- `t144kd`: fields that may hold several values are not sortable, as in find's report.
