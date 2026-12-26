# w11-understanding: left by writer 2 (proposals and notes), for writer 3, keeping what still holds of writer 1

Branch claude/w11-understanding (from claude/w11-names 1bef58a7e; its landing waits for that alone). Pushed. Typechecks; tests pass (hypotheses, bearings, shapes, proposals, notes: 40 s each, side by side).

## Built (packages/slice/understanding)
- src/tables.ts: ALL tables of every part. src/state.ts head: tables of states, and which place answers each fact. CLAUDE.md "How it is built".
- src/named.ts `Look` (one call's reading; a new one in each transaction): `name(asked)`, `sees(named)`, `gone`, `withholds(at, named)`; `isPurged`, `writeNamed`, `namedBy`, `mattersOf`. `Limited`: null | "purged" | sets of projects, any one of which suffices.
- src/texts.ts `wordingJudged`, `writtenIn`, `actHeld`; src/values.ts `textJudged`, parsers, facts, `sealed`.
- src/state.ts `writeAct` (act + words + feed row; `TELLS`), `state.act` (transaction, then arms), `state.transact`, `nextPosition`, `positionAt`/`placeAfter`, `sessionRefused`, `actRefused`, `positionRefused`, `projectOpen`, `keptTo`, slot `falseAlarms`.
- src/hypotheses.ts `hypothesisFor`, `statedJudged`, `personsUnsaid`, `questionRefused`, `holdIn`, `reread`, `shown`, `heldAfter`; `hypothesisOf` is written there but NOT bound (yours).
- src/bearings.ts, src/dimension.ts, src/start.ts (add your ops, consumer, producer). src/declare.ts: `act`, `look`, `propose`, `ownLook`.
- src/proposals.ts: `proposalFor`, `proposalIn`; `BECOMES` (the table as data) through `decidable`; `proposeRun`, `openRun`, reads, taking up, setting aside, `registerFalseAlarms`. src/notes.ts: notes and `noteToShare`.
- Bound: "binding" but readings/rebuild; "hypotheses"; "what bears"; "the system's own"; "private notes". The rest declared.

## Writer 3 must know
- src/noticed.ts `noticedNow` is a placeholder that always answers `noticed_unread`: write it. It must answer `rests` as NamedAs with roles `finding/<i>` (one i for an instance), named by `look.name`; `holdRun` keeps them and `findingSeen` reads them. No test covers `fromFinding` yet.
- A rate: `partsOf`/`measured` in proposals.ts compare text with FALSE_ALARMS_MAX exactly. Your gate must use the same reader: export it (or move it to values.ts) and give it numbers too.
- Proposals: OFFERED tables until first taken up, then TAKEN, whole, in the act's transaction. Words by parts `statement`, `how`, `contributes/<place>`, `aside/<n>`. A proposal closes by having no `statement` row (or its document gone): expunging one deletes all its WORDS/OFFERED_WORDS rows, sets `purged` where due, and writes no decision. The item "hypothesis offered": those `openRun` would answer the call (`proposalIn(...).open`), no feed tells of them; `batchAfter` pages both tables.
- NOTE and BECAME go in neither readings nor feed; no alarm is armed for them.
- Consumer: position in KEPT under `GONE_FEED`; a document whose removal waits for a hold: KEPT row `waiting/<position>` = JSON {document, at, ...}. `Look.gone` reads both. Remove only words of acts with at <= gone.at (a revision written after stays: tested). A hypothesis' words go if ANY form names the document; a bearing's by its own named rows (roles `weighed`, `leg`). Write `purged` into `named.limited` and `offered_named.limited` by `isPurged`. Remove hypotheses whose project is purged (HiddenReader null); proposals kept to one too.
- `expunge` takes a project's hold answer only for rows whose bundle column names that project: words of hypotheses have bundle = question, so set `bundle` to the project in the same transaction first; else ask of the whole store.
- LAST (exported) holds both feeds' last positions; CHANGED and UNDER_HOLD never leave.
- `judgedOn`, `standing`, `weighedSeen`, `legsOf` in bearings.ts are private: export what hypothesisWords and restingReader need.
- Fact names used: `place`, `leg`, `field` (codes `statement`, `reason`, `why`, `how`, `contributes`, `note`), `size`, `bound`; `place` counts from 0 (FROM_ZERO of edge/words). A search shows the part `is` = `hypothesis` and the fields. Record type `hypothesis`, relationship kind `supposed`. Kind of work `hypotheses`.
- app/plane gives five more: entities, stands, everyProject, jurisdiction, whole. `registerFalseAlarms` is slice/assistant's to fill; until then nothing of the assistant's is held.
- The tests' world: `items: own.items([])` becomes UNDERSTANDING_ITEMS; `w.keeps(UNDERSTANDING_PACKAGE, text)` finds a word in every table.

## Contract changes (users: none; all in docs/engineering/slices/port/owed/w11-understanding.md)
- `UnderstandingStart` + `entities`, `stands`, `everyProject`, `jurisdiction`, `whole`.
- `HypothesisProposal`: at most ABOUT_MAX inputs; the assistant's with none is malformed. `ProposalDecided.hypothesis` may be null.

## Notices
Read all 17. Met: ntz2fwgdq. Ask nothing here: n11w73vxx, nfrevje2c, n9afjn1h6, nkdnqpy8e (cited no more). Of part 3: nx6xfn98f, nzqzsrf99, nsht4gy8k, n1y343d5k (tables' export classes are laid out, readings are yours). The rest are of the two other packages.

## Decisions, each with its tradeoff
- Tests run over tools/world: nothing it reaches rests on slice/understanding, so no circle. Tradeoff: if that changes, the world must be written out.
- Limit of a row: each project enough alone, else the fewest of the namer's that together are. Tradeoff: another pair that would also do isn't kept.
- An `other` hypothesis may join a thing to itself. A leg only an accepted version holds may be weighed too. A hypothesis may name a passage that couldn't be cited now. A hunch says no time. More than 100 at one thing: a walk is told the number. A search looks through 2,000 at a time. A gated deletion (no expunging) leaves the words.
- Open proposals are read after a proposal's id; an id not held or not seen is `arguments_malformed`. Tradeoff: a page begins again if that one was hidden meanwhile.
- `how` has the bound of a statement (4,000), `contributes` that of a reason (2,000).
- A note's change is always told a millisecond later than the one before, since `was` is an instant. What became of a note is shown only while its author may see it.
- A proposal's text taken up as proposed carries no draft mark: `fromSystem` says it (kernel/work, DraftMark).

## For Bob: nothing.
