## `fl22-j`: once a document is expunged, what five dimensions read out of it goes

**What it does.** `substrate/entities`, `ties`, `money`, `organisations` and `people` kept what they had read out of a document after it was expunged. Each now has a consumer made by `whenExpunged` of `kernel/passages`, at phases 37, 34, 33, 32 and 31.

- `entities`: the document's references, resolutions, marks and reports go, and each identifier it stated, value and all. A relation loses its citation. The feed tells each entity once. An identifier that another document or a member stated too is kept in a row of its own and still stands.
- `ties`: placements, what awaits a document's use and derived connections go. Other connections keep the document's id alone, by which nobody sees them.
- `money`: each fact stays with its id, its codes, who recorded it and the document's id; the rest is emptied. `expungeTableFacts` does the same for facts written from a table.
- `organisations`: lines go and are told of as when a member expunges them. A sector keeps the document's id alone, and proposals that cite the document are cleared. A proposed match keeps its fields' names and never their values, and a migration takes the values out of those already held.
- `people`: person facts and contacts go. An identity claim that cites the document, or whose identifier nothing else states, keeps its two records, its grade and who made it when, without its basis, note or dates.

**How it was checked.** `pnpm check` of `entities`, `people` and `organisations` passed on the last code. `money` and `ties` passed whole before the last mends, which changed neither; `ci` runs them again over the changed `entities`. `app/plane` type-checks. `main` was merged in afterwards without a conflict, bringing only `found/jurisdictions` and documents, so nothing was run again. The migration's SQL was tried on sample rows only. A blind check found ten faults: those of this unit's packages are mended, with tests for what an identity claim rests on, proposed matches, purges, holds and a second document's identifier. **Nobody but their author has reviewed those mends (6189da107).** One of them turned a test's expectation round: lines and facts that went on under a hold are now told by the feeds.

**Known faults, open until mended**

- `nskt0cra0` (`app/plane`): the program registers none of the consumers of `entities`, `people` and `money`, so there these three remove nothing, and an identifier read from an expunged document is still answered. `nnkv475yw`, `nh6ngtmtb` and `nbpt7z43f` stay open until it is mended.
- `n3j4w5ps3` (`substrate/datasets`): it doesn't call `expungeTableFacts`, so facts written from an expunged document's table stay, seen by nobody. `nbpt7z43f` waits for this too.

**Contract changes, and who must act**

- `entities`: `registerEntitiesExpunged` is new; `app/plane` calls it once at startup with entities' holds on the scheduler and the record. `identifierStatedIn` is new; `people` uses it here. `addIdentifier` and `resolutionsChangedAfter` change in their comments; nobody must act.
- `people`: `registerPeopleExpunged` is new; `app/plane` calls it once at startup.
- `money`: `registerMoneyExpunged` is new; `app/plane` calls it once at startup. `expungeTableFacts` is new; `substrate/datasets` calls it for each binding of an expunged document's table, as the document is marked and as it is removed. `moneyMoved` changes in its comment; nobody must act.
- `ties`: `TiesUnderHoldPosition`, `TiesExpungedDespiteHold` and `tiesExpungedUnderHold` are new; `app/plane` gives the last to `registerRemovedUnderHold` once `slice/litigation-holds` has its code on `main`. `startTies` and `DerivationMade` change in their comments; nobody must act.
- `organisations`: in `OrganisationsProposal` a match's `fields` are names alone; no other code makes or reads one. `Candidate`, `LineSeenBy` and `startOrganisations` change in their comments; nobody must act.

**Technical decisions** (the text of a harvest map §6 item, decided by the session)

> Once a document is expunged, `substrate/entities`, `ties`, `money`, `organisations` and `people` each remove what they read out of it, by `whenExpunged` of `kernel/passages`, dependents before what they rest on. A row that others point at stays with ids and codes alone. (1) No money fact goes whole, since the packages above that name one can't be asked; the tradeoff is a nearly empty row for each. (2) Reading of `5qbxm3`: any hold in the team covers a line, a person fact and an identity claim, whatever document it rests on; the tradeoff is that a hold on anything keeps them, seen by nobody, from a removal as confidential. (3) A second statement of an identifier is kept beside the first and isn't checked against another entity's period; if the first goes and the two then meet, the read answers `undetermined`. (4) Between a document's deletion and the consumer's first firing, an identifier's value is still shown, without its passage. (5) `lineSeenBy` answers a line that went with its document as `purged`, so a claim it hid stays hidden; the line's withdrawal stays, with the member's reason. (6) A proposed match names its fields and no value; whoever looks reads the values again under their own sight. (7) A purge that is no expunging leaves these packages' rows as before. The unit's page, `owed/fl22-j.md`, has the rest.

**Notices met whole, to be closed by this pull request:** `nr991nqsq`, `nyf25jxyw`, `n9451g4j7`.

**Left open:** besides the faults above, `n3bnaecag` is mended on `claude/sm-22-b`. Two notices raised on these packages since the unit began are not met: `nmsnp2n9k` (`entities`, `resolutionsFor`) and `n6zrg9fhd` (`organisations`, `RosterNotReadCode`).

**Questions for Bob:** none.
