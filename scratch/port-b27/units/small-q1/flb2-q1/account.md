# flb2-q1, account of all four parts (branch claude/sm-b4-q1, from claude/sm-b4-q0 with claude/sm-b3-k at b8b6a2671 merged in)

**For Arch #16, first: three places his answers don't name.**
1. people: an identity claim that a line of the letter alone corroborated is hidden as the line goes, and nobody is told. NOT BUILT. Recommended: people marks it on both records in its own run (phase 31, before organisations' 32), while the line's row still says what it was read in. Tradeoff: `heldOf` of people counts such claims too.
2. ties: a member's chosen mention that goes is told only by the note on the connection's ends, not as their choice. Built so. Tradeoff: the member isn't told that the choice was theirs.
3. money: other states of a figure that went are told on the entity and the letter, not in `StatesHeld`. Built so. Tradeoff: a reader of one fact alone doesn't see that a linked state went.

## Done
- All five state `files: true`: what was read in a letter's old file, or in a deleted document, is hidden from the commit on by one question (`standing()` in src/state.ts of each), removed by the consumer, held anew when read in the copy, and compared with the live version at the write.
- The shared note: design.md has the table of all 18 notes with place, `about`, what it rests on and whether a mark is kept. Code: src/removed.ts of entities, ties and money; src/notes.ts of organisations and people. `keepRemovedNote` runs in the transaction that removes; rows that stay tell themselves.
- app/plane: the feeds of entities and money in src/holds.ts and src/compose.ts.
- Page: docs/engineering/slices/port/owed/flb2-q1.md, with "Must act".
- Notices: `nak4cnqct` and `n3svbmjgc` closed by this unit (name both in the description); `nyvvgkc2t` met for these five. No other notice open on them.
- Tests: the one walk in each package now tells the notes too, for Ann (could see the removed document), Bo (couldn't) and, in entities and ties, the assistant: before, hidden, under a hold, read again, a second file on an open ground, removed, expunged. Each tests' world registers a `WentReader`.

## Contract changes (users: the page's "Must act"; all 305 test projects of the repository type-check)
- New in part 4: entities `Removed`, `referencesRemoved`; money `factsRemoved`; organisations `sectorRemoved`; people `personFactsRemoved`. Earlier parts: `entitiesExpungedUnderHold`, `moneyExpungedUnderHold` with their types; `ExpungedDespiteHold.over` optional.
- One field more, `removed`: entities `Entity`, `DeclaredRelation`, `concerns`, `namingDocuments`; ties `connectionsOf`, `readTheme`; money `FactRead`, `moneyOf`, `MoneySet`, `FundTypeRead`; organisations `linesOf`, `Structure`, `HolderAt`, `ProceedingParties`, `proceedingLinks`, `careerOf`, `Staffing`, `LinesConcerning`; people `IdentityCluster`, `PersonAt` (and `linesRemoved`). `standingRemoved`: money `MoneyFact`, `FigureState`, optional on `AdoptedBinding`.
- Bytes: money 99,425, organisations 99,284 (no reserve taken), the others far below.

## Decided in part 4, each with its tradeoff
- `party` on all but the letter, a theme, a proceeding's links, a fund's type, and a fact that names no entity on a side; a set always `party`. Tradeoff: on a confidence fewer are told that a figure's standing fell back.
- To a non-member nothing of the documents concerning an entity, nor of connections: what went may have been of a kept text. Tradeoff: the assistant isn't told there; `membersOnly` stands.
- A paged list tells on its first page. Tradeoff: a reader that begins later isn't told; else each page asks of every document again.
- A bare list has a read of its own beside it. Tradeoff: a page asks twice; no caller had to change (obligations and interest-checks are other units').
- An office's note stays until a line covering the date asked is recorded after what went, since nobody knows which dates a removed line covered. Tradeoff: told for a date it may not bear on.
- Only what no longer stands is handed to `removedNotes`, not every row, since on a list the rest changes no answer. Tradeoff: none seen; where a later act fills the field, the package stops at it.
- A line bounded by an event that went with the file is told to nobody. Tradeoff: the letter's own word alone.
- An emptied claim keeps `stated_at`, and names the document of a corroborating line that went in the line's place. Tradeoff: one more id in the row.
Those of parts 1 to 3 stand on the page.

## Outside the unit, unchanged (on the page)
`ui/*` show no note yet; interest-checks must ask `readBefore`; datasets must call `expungeTableFacts` for each file; `slice/projects` amounts are unchecked.

Checked: `pnpm check` of the five with app/plane and edge/words passed, and organisations once more after its last commit; every test project of the repository type-checks. Dependents' tests were not run: `ci` does. Pushed; no pull request opened.

Questions for Bob: none.
