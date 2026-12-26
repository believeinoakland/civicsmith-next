# w10-docket: after part 2 of 3 (a filing as members see it, and the acts on one)

Parts 1 and 2 are whole, committed and pushed on claude/w10-docket. Read first: CLAUDE.md "How it is built", the heads of src/tables.ts (who holds each fact), src/stands.ts and src/bars.ts.
Nobody opened the old docket or a held branch.

## Built
- Part 1: bounds, values, tables (of all parts), declare, state (`actRefused`, `owns`, `inSession`, `positionAt`/`placeAt`, slots `stop` and `expunged`, unused yet), readings, start; arrivals (table 1), withdrawal (table 2, `withdrawalOf(held)`), stands (table 3); held, judge, filing (`writeAct`, `writeStated`, `filedOf`).
- Part 2: bars.ts (`copyOf`, `copiesFor`, `documentBars`, `printedBar`, `originMissing`, `barsOf`, `archivedAt`, `gradeNow`), reads.ts, acts.ts; in held.ts `statedShown`, `removedFrom`, `whyOf`, `marksOn`, `pressureNow`, `saidOn`, `filingsBefore`.
- Bound: all but `weigh`, `mayPublish`, `filingFor`, `filingsOwed`, `entryMoved`, `registerPlacings`, `registerFilingExpunged`, `expungeFromDocket`, `docketMovedAfter`, `pressureOf`, `docketExpungedUnderHold`, `restingReader`.
- Tests: test/docket.test.ts runs filing, arriving, foreseen, reading, acting (23 cases, each file passed on this code; reading and acting take about 50 s each with others beside them). world.ts gained `shown`. one.sh <cases> in this folder runs one file.

## For part 3
- The bars had to be judged for the reads, so src/bars.ts is there: `mayPublish` is to go by it, so that there is one judge. `weigh` is `copyOf` of the document in force, where `goesAsCarried(kind)`; an owner's own document is judged as a `disclosure`: `documentBars`, `printedBar`, `originMissing`. A receipt takes the five bars the contract names out of `barsOf`; `not_withdrawn` is not in `barsOf`. `weighAgain`: `carriageLapsed` of slice/renditions waits for nothing.
- `filingsOwed`: `copiesFor(state, ctx, select, among)`, then `barsOf`. `filingFor`: `statedShown`. `pressureOf`: `marksOn`, whose items are its `marks`.
- `docketMovedAfter`: from ACT alone. `contest_ended` and `contest_begun` are editions; `pressure` stands on `marked_pressure` and on a `taken_back` that took a mark off; `unmarked_pressure` is always of a mark that stood. One act gives two events at most: a restating ends a contest and begins one; a taking back ends a contest and takes a mark off. So a position is twice `write_order`, and one more for the second.
- `removedFrom` looks for the tombstone in WORDS by `{filing, act, part: "states"}` of the act that stated last. Expunge by `{filing, act, part}`; leave part `expunged`, whose row has `document` null, since its reason is told to whoever reads the filing; and `pressure` for the other place. ACT.expunged says which was expunged.
- PLACING: a row a filing; `moves` goes up with each beginning and stopping, so that `seen` never comes back. SESSION by `writeAct`. The scheduler sees every document (sight `all`).
- `restingReader`: world.ts starts with `resting: []`; then name DOCKET_PACKAGE.name and register the reader before `w.open()`.
- UNDER_HOLD.over is the filing's own id (owed page); the hold is asked of the whole store, since rows are of several documents. The reason of expunging: `beginsWithAddress` first.
- Written and not tested, since only part 3 can reach it: a filing placed, received or being placed is `filing_settled` for each act, and once its entry was taken back may be moved again; a response in place of a received one, where the link is hidden from the call (shown `null`, kept as it is restated from the same, gone from another), and that a filing can't replace itself; what is expunged (`states` null, `removed`, bar `expunged`, declined as `expunged`, stated anew with nothing left of a draft's mark); a withdrawal that waits; a filing whose copy was purged (`document_unknown` with field `copy` until another copy; other words said on the first document).
- Not tested either: `found: "watch"`; that a page's or a cut file's archive copy is its container's.
- Last: take away src/later.ts, `pnpm check packages/slice/docket`, `canon package-keys` (the list changes with the fold: `kmjrr7` and `d9hd76` go), test/shapes.test.ts for the ops that admit the assistant (`filings`, `read_filing`), turbo.json in parts if a run passes five minutes, docs/engineering/slices/port/owed/w10-docket.md.

## Contract
No promise changed. One comment was wrapped anew (`expungeFromDocket`), and items bound. 84,827 bytes. package.json gained found/jurisdictions, and four packages for tests. No code was added.
For the contract, reported and left: `declineFiling` names no code for a cause that isn't so of a filing the docket doesn't owe (`expunged` where nothing was, `nothing_to_disclose` of a reaction). It answers `arguments_malformed`; recommended: say so in its comment (`d5kpaf`, `cdnz03`).

## Notices met
Part 1: naw8jef0m, nmkxs8sep (asks nothing), n5e0wt0r1, nc1h47c9t, nzbkxxm8v (ask nothing here). In part, `mayPublish` being part 3's: nftkqxdkn, nw64wzkr0, nrfdfpwrn, nv5nq3h98, ng6t9m0y6, nwmx1y059. Part 2 read no others.

## Technical decisions, each with its tradeoff
1. What an expunging takes stands in one table (`words`), what stays in another. Tradeoff: a filing is put together from two.
2. No state is stored: it is the newest act that moved the filing, and the placing. Tradeoff: some five small reads a filing.
3. Of the arrival is kept whether it came through the inbox and its local day, for a withdrawal's day once the document is gone. Tradeoff: that day outlives the document.
4. An arrival that a member names is taken even where one alone fits; "not told" gives way to the rule there. Tradeoff: a member can name a wrong one.
5. What a sender withdrew may be filed again by another arrival though nobody said yet who gave that; not where the arrival isn't told. Tradeoff: if the same person's older letter was uploaded twice, the second can be filed until somebody says who gave it.
6. A document that is a link alone is `document_missing` (8z96g9; Bob's qy0j95h3k). Tradeoff: the member captures the page first.
7. Who is a case's subject is looked for in every text of the edition as a whole word, letters' case kept. Tradeoff: a name in another case is refused.
8. "Watch" is said of a document whose first arrival is a fetch that no member stood behind. Tradeoff: one a member brought first and a watch met later counts as the member's.
9. An outline of a reaction by the subject is `must_be_listed`, of a statement by anyone else `no_standing`, since no code is their own.
10. A copy that takes a document's place is made from the document in force; after a purge took that, from the first. Tradeoff: to cover more, the copy is redacted again, not the original.
11. A filing taken back is pressure no more, and one marked since is. Taking a mark off where none stands writes nothing. Tradeoff: the note given then isn't kept.
12. A position is good for the case and the standing it was given for. Tradeoff: another filter starts from the top.
13. `names_private_person` bars a reaction too, as the contract says it of a filing. Tradeoff: an article that a member says names a private person isn't listed.
14. The archive copy is the one the bytes were captured from, else the newest save, else its archive file's. Tradeoff: of an address cut back, the first of these is not told.

## Questions for Bob
None.
