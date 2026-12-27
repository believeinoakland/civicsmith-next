fl22-j: once a document is expunged, substrate/entities, people, organisations, ties and money remove what they read out of it. Branch claude/sm-22-j, pushed, no pull request. It holds claude/sm-22-i and origin/main (319ee9eb5). `pnpm check` of the five passes; app/plane type-checks; Biome is clean. Page: docs/engineering/slices/port/owed/fl22-j.md (Decided, Owed by others, Must act). Design: design.md beside this file.

DONE, each by `whenExpunged` in src/expunged.ts, at phases 37 entities, 34 ties, 33 money, 32 organisations, 31 people (time 35, calendar 30 stand):
- entities: references, resolutions, marks, reports and identifiers of the document go; a relation loses its citation; the feed tells each entity once. `identifier` gained the column `document`, its bundle column.
- ties: placements, what awaits use and derived connections go; other connections keep the document's id alone in `cites`; mention chosen, shared values, uptake content and keys that are digests or hold values go; `derivation_made.strongest` goes by the whole store's hold.
- money: facts stay with id, codes, author and the document's id as sight; the rest is emptied; standings, fund types and proposals by the rule. A table's facts by `expungeTableFacts`.
- organisations: lines go by their own id and are told of as by hand; sectors keep the document's id; proposals by the rule; `linesMark` and `linesAboveMark` move as the document is marked. `line_removed` gained `along`.
- people: person facts and contacts go and are told of as by hand; claims that cite the document lose basis, note and dates.
Tests: one case a package (entities handle, ties citing, money resting, organisations expunge, people removed); each reads the tables and the contract, and shows what is told.

NOTICES: nnkv475yw, nh6ngtmtb, nr991nqsq, nyf25jxyw, nbpt7z43f mended, to be closed by whoever lands. n3bnaecag untouched: claude/sm-22-b wasn't finished (uncommitted work in its worktree), so nothing around officeActsMark was changed. Raised: n9451g4j7 (flaw, organisations `OrganisationsProposal`): a proposed match keeps values read from documents it doesn't name. It is a fault of the changed package that this unit did NOT mend: a mend changes the shape of the proposal, for which the contract has 91 bytes of its bound left, and its users.

CONTRACT CHANGES (users under "Must act"):
- new: entities `registerEntitiesExpunged`; people `registerPeopleExpunged`; money `registerMoneyExpunged`, `expungeTableFacts`; ties `TiesUnderHoldPosition`, `TiesExpungedDespiteHold`, `tiesExpungedUnderHold`.
- comments alone: entities `resolutionsChangedAfter`; money `moneyMoved`; organisations `startOrganisations`, `LineSeenBy`; ties `startTies`, `DerivationMade`.
- More than "a sentence at the start": people and money have no scheduler either, and a new field in what they are started with would break app/plane and some twenty tests' worlds; the feed of ties is owed by the contract of kernel/passages (`OnceExpunged.elsewhere`).
- Sizes: organisations 97,409 (bound 97,500; claude/sm-22-b adds to it too, so whoever merges second measures it), money 89,892 (bound 89,900).
- UNTIL UNIT M: app/plane registers none of the three new consumers, so entities, people and money remove nothing in the program; ties and organisations do. Datasets doesn't call `expungeTableFacts` yet.

TECHNICAL DECISIONS, each with its tradeoff:
- No money fact goes whole, since packages above that name one can't be asked. A nearly empty row stays for each.
- An identifier of a document the record holds no more is answered to nobody from the first firing, deleted without an expunging too. Between the deletion and that firing its value is still shown, without its passage.
- An identifier given again on another basis isn't kept twice (as the contract has it), so it goes with its first basis.
- `lineSeenBy` answers a line that went with its document as `purged`: otherwise an identity claim that this line alone hid would have been seen again. A line removed by hand before its document keeps its old rule.
- A line's withdrawal stays when the line goes with its document: it holds the member's reason, and the document's hold can't cover a row of no bundle. By hand it goes, as before.
- A derived connection goes whole; ties already replaces those freely.
- A document purged and never expunged: identifiers, lines and person facts go with it now; money's facts and ties' connections stay unseen, as before.
- A copy taken after a document was expunged, but before a package removed its rows, comes back without those of a bundle column, so nothing tells that such a line or person fact was removed; what it hid stays hidden.

A READING TO KNOW, not raised: `5qbxm3` lists "a line, a fact about a person" among what belongs to no document, so any hold in the team would stop a confidential removal of one. By this unit's task they go by the hold on their document, as the document itself does; one expunged by hand still asks the whole store.

POSSIBLE QUESTIONS FOR BOB: none.
FOR WHOEVER LANDS: no blind check was made of this branch.
