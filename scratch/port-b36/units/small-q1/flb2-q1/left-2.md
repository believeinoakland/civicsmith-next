# flb2-q1, left by writers 1 and 2 (substrate/entities, substrate/ties, substrate/money, whole but for the note)

Branch claude/sm-b4-q1, pushed, 210b72b65. `pnpm check` of the three with packages/edge/words passed. design.md beside this has the tables of rows, reads and states: add your packages.
## For Arch, new: a place section 4 doesn't name
- **A member's choice of a mention** (ties, `chooseMention`) made on the old file goes with no word. q-design counted on `lapsed` telling it, but `lapsed` gives the reference chosen, which is the old file's words, so it is not shown. Recommended: the note on the connection's ends (`connections`) covers it, nothing more. *Tradeoff:* the member isn't told that the choice was theirs. Built so.

## Built
- One question, `standing()` in src/state.ts of each: `(document, at) => boolean`, each document asked once. No for a document deleted (not `bundleHeld`, and not merely purged) or something `readBefore`. The model for your packages: rows are filtered by it in JS, SQL gets no condition on `GONE` any more.
- `readAt(document...)` gives the instant a row written now is held at: just after the present file took its place if the clock stands still. Without it a row read in the copy in the same millisecond is hidden for good; the tests' clocks stand still, so you will meet it.
- `versionOf` and `isOfNow` (src/citing.ts): the act begins again (calls itself) where a cited document's version moved while it was judged.
- src/expunged.ts: `goesWith(went, at)`; `held`, `marks`, `elsewhere`, `remove`, `stays`; feeds name `EXPUNGED.gaveWay`. `gaveWay` and `notes` are in TABLES, `notes` in the readings as SAYS_NOTHING; nothing asks the note.
- entities: `REFERENCE.read_at` (migration, null = before any file gave way); its key takes in when the present file took its place (`keyIn`); the record hold is `state.record`, set by `registerEntitiesExpunged` (null in a tests' world that doesn't call it: then everything stands). New: `entitiesExpungedUnderHold`, `EntitiesUnderHoldPosition`, `EntitiesExpungedDespiteHold`.
- ties: `restingNow`, `seenBy`, `passagesStand` (src/connections.ts), `placedAt` (src/state.ts). `tiesExpungedUnderHold` tells of files too.
- Tests: one case each, "gave way" in handle.cases.ts and citing.cases.ts, with `givesWay` in support.ts. A capture needs an original (`capture:` in `promote`), or `replaceOriginal` refuses `capture_unknown`.

- **money:** `standing()`, `readAt`, `versionOf` as above; `factSight` (src/facts.ts) tells gone from unseen; `isOfNow` comes with `citePassage`, `readStanding` and `Judged`, and asks whether the facts named still stand. `expungeTableFacts` with a file takes the facts written up to `until` through the binding. New: `moneyExpungedUnderHold`, `MoneyUnderHoldPosition`, `MoneyExpungedDespiteHold`. Contract 98,449 bytes: 1,551 free, and 1,033 in cite lines a neighbour repeats.
- Tests of money: one case, "gave way" in resting.cases.ts; support.ts has `givesWay`, `holds`, `meanwhile`.

## Know
- A store joins at most **five** SELECTs in one UNION: more throws, and the scheduler only names the consumer under `threw`, so the test shows rows that never go. Run separate statements.
- `strongestByDocument`, `mentionsOf`, `mentionAt`, `referencesIn`, `identifiersHeld`, `identifierStatedIn` give nothing old, deleted documents included, from the commit. For people: `identifierStatedIn` asked now says what states an identifier now; `statedStill` (identity.ts:244-249) must stop asking `GONE` alone.
- Order of phases: money 33, organisations 32, people 31 run before ties 34 and entities 37, which so still hold their rows, but hidden.
- app/plane (writer 3): `entitiesExpungedUnderHold` into src/holds.ts and compose.ts as `tiesExpungedUnderHold` stands, and `moneyExpungedUnderHold` likewise.
- Scratch: sub.py (asserted replacements), run.sh <package dir>, one.sh <package dir> <cases name> (one cases file).

## Where a note will stand (writer 4; none asked or kept yet)
arch.md has 'The notes may be built' since 21:52 UTC; `about`: `party` for entities' `identifiers`, `documents`, `cites` and ties' `connections`, `other` for `members` and the letter's `references`.
Persons and organisations, Arch's limit holds:
- entities src/registry.ts `entitiesOf` (`identifiers`, on the entity; rows IDENTIFIER, `made_at`); src/reads.ts `concernsRun` (`documents`, on the entity; REFERENCE by RESOLUTION); src/relations.ts `relationOf` (`cites`, one, on the relation, which joins two entities).
- ties src/asserting.ts `connectionsOfRun` (`connections`, on both ends and the entity it runs through; CONNECTION old rows but the asserted). An end may be a document: a file membership, a shared identifier.
The letter: entities src/resolve.ts `resolutionsForRun` or the one small read of ASK 4 (`references`). A theme: ties src/themes.ts `readThemeRun` (`members`; a hunch goes untold).
Money, rows that stay with their document and time, so no mark but the first: `facts` on each entity, fund and account a fact named (`party`; `moneyOf`, src/reads.ts; its own concerns stay in CONCERN, but payer and payee are emptied, so mark in src/expunged.ts `takeWords`, before the last update of FACT, `expungeTableFacts` too); `standing` on another document's fact (`other`, one; `standingOf` and `standingsSaid`, src/standing.ts: hand on only what was said after the one that went); `adjusts` on a fact that adjusts one gone (`other`; `factView`); `acts` on the set (`other`, or `party` if Arch reads an attribution so; `setView`, src/sets.ts); `basis` on the fund (`other`; src/funds.ts); the letter's `facts` (`other`), one small read, rows by `sight_document`.
Kept (`keepRemovedNote`) in: entities src/expunged.ts `takeStated` (identifiers, `cites`), and in `remove` for the four tables of `under`, read before they go; ties src/expunged.ts `takeWords` (connections, placements likewise). `takeStrongest` tells nothing.

## Contract changes, for the page's "Must act"
- `substrate/entities` `registerEntitiesExpunged`, `resolutionsChangedAfter` -> none: comments; the second tells of more entities, and each reader derives again as for any other.
- `substrate/entities` `entitiesExpungedUnderHold`, `EntitiesUnderHoldPosition`, `EntitiesExpungedDespiteHold` -> none: new; `app/plane` gives it to `slice/litigation-holds` here (writer 3).
- `substrate/ties` `startTies`, `DerivationMade`, `TiesExpungedDespiteHold`, `tiesExpungedUnderHold` -> none: the feed `app/plane` gives already tells of files too.
- `substrate/money` `registerMoneyExpunged`, `moneyMoved`, `FundTypeRead` -> none: comments; what went with a file is answered as what went with a document.
- `substrate/money` `expungeTableFacts` -> `substrate/datasets` (other unit; below).
- `substrate/money` `FactsGiven`, `StatesAnswered` -> none: `unseen` no longer counts a fact gone for everybody, and `substrate/money-sums` withholds by it as before.
- `substrate/money` `moneyExpungedUnderHold`, `MoneyUnderHoldPosition`, `MoneyExpungedDespiteHold` -> none: new; `app/plane` gives it on (writer 3).

## Outside the unit, nothing changed
- **`substrate/datasets` (flb2-q2):** money hides each fact written from a table before the file of the document that its binding names gave way, though the same binding is adopted over the copy, and a row is then written anew. So datasets must call `expungeTableFacts` with the file for each such binding too, even where an adoption over the copy stands, but not where the resolver names another document; else those facts keep their words, hidden. `null` first, as now.
- **`slice/projects`** (src/reached.ts, `amountsFeed`): its amounts are read again by `factsChangedAfter`, which tells of no fact that went, with a document neither (on main already). Seen by reading alone, not tried: whether a condition on an amount is looked at again soon enough is for the coordinator to have checked, and a flaw notice if not.
- `slice/content` and `slice/case-evidence` read a connection by its id and answer `connection_unknown` and `connection_underived` at once: nothing to do. `slice/projects` hears by the feeds.
- Whoever hands `derivationsMade` to the log of looks (nobody does yet): `documents` of a derivation made before a file gave way still names the letter beside the entity, so such a row must be shown to nobody who isn't told that. Only `slice/projects` reads it now, for itself.

## Decided
- All of a letter's old placements go, those of the whole letter too (section 2). *Tradeoff:* a member places the copy again.
- A membership inferred in the old file isn't taken up again in place: the copy's has a new id and no judgment, hold or none. *Tradeoff:* a member confirms it again.
- Under a hold, the old row of a derived connection gives its id and pair to the one derived from the copy (`<id>~<seq>`). *Tradeoff:* the preserved row's id differs by that ending.
- In a copy of the team put back, entities' feed tells its entities once more, since the marks don't travel. *Tradeoff:* one needless derivation.
- `standing` is written in each package. *Tradeoff:* the same twelve lines in ten; one item in `kernel/passages` would hold it, but that is another session's branch.
- A fact gone withholds no check or sum that others give, for whoever couldn't see L too, as a withdrawn one doesn't. *Tradeoff:* a check that was withheld from them comes up. Otherwise it would be withheld from everybody for good, as it was after an expunging (mended).
- A row's old fact whose own binding isn't answered counts as gone where it is older than the present file of the document now named. *Tradeoff:* a row may be written twice where the old one is of another, limited document. Right after a document is deleted, and until datasets has run, a row of the same table may still be told as written already.
- A proposal read in the old file is `proposal_unknown`, also to a member who is taking it up. *Tradeoff:* they aren't told why.
Notices: none open on the three packages; `nyvvgkc2t` met in part. Questions for Bob: none.
