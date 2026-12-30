# Substrate contracts: follow-ups below and beside the substrate

The 14 substrate contracts were written in three levels (`l01`, `l23a`/`l23b`, `l45a`/`l45b`), verified blind (`../verify/l01.md`, `l23.md`, `l45.md`), fixed by level, and then fitted together in one pass (21 December 2026, the "Integration" section below). Every change the notes asked of a package in `packages/substrate/*` is made. What remains is owed by `kernel/*`, `found/*` (with the jurisdiction profiles), the canon or the harvest map, which the substrate may not change. Each item says which contract relies on it and what that contract does until it is made, so nothing waits silently.

## What the kernel, the foundation and the canon owe

Done (21 December 2026): items 1-6 (harvest map §6 item 282; `../follow-ups/`), item 10 for Oakland's purchase orders (pull request #75). Items 13-22 (harvest map §6 item 283; item 16's move of Members' ties not made, with reasons there). Items 9 and 11 with `found/id-spaces` (item 284). Owed at the ports, from item 284: `substrate/judgments`' `ReporterCitation` gains `edition`; `substrate/contracts` reads "unpublished at source" from the body's contracts source (a profile mark to add then). Items 7 and 8 are optional and not made.

| # | Package or canon key | The change | Which contract relies on it | The stated limit until it is made |
|---|---|---|---|---|
| 1 | `kernel/record`, the cascade | `CascadeEvent.cause` gains `date_moved` and `participant_corrected`; `cascade` accepts as its source a row-held fact id of an owner's registered id kind (an event, a participant), flagging every bundle with an edge to it; it answers the dependents it saw in another scope and could not flag, as `deleteBundle`'s `unreached` does, and says whether it reaches project-scope dependents. (l01 A1, cross-level 1, Q1; `fn7snk`, `vydbpq`, `e7h6gf`.) | `substrate/time`: `chooseGoverning`, `correctParticipant`, `mergeEvents`, `splitEvent`, `importSourceRows` and their `CascadeReach`. | Every moved event and corrected participant is answered unreached (`cascade_unsupported`), never dropped. |
| 2 | `kernel/record` (or a passage reader `slice/content` registers with the kernel) | One reader of a passage's sight under the call's sight, decided once; it also answers whether a later revision of a document's bundle holds a given passage. (l23b T1 and cross-level; l45b Q6; `jppjc8`, `0vn2hx`.) | Every substrate contract's `passage_unknown`; norms' restricted declarations and `PassageStanding.newerCaptureHolds`; judgments' `passage_not_in_text`, `RelationUncited`. | Unbuilt: the check has no named mechanism. `newerCaptureHolds` reads `null` while no newer capture is held, and has no source to answer `true` or `false` once one is. |
| 3 | `kernel/record` | Resolve a row id (a money fact, a calculation) as a citation target in `Basis.cites`. (l45a Q5, l23a D1; `thagh6`.) | `substrate/money` (facts cited as legs), `substrate/analysis` (calculations cited as legs). | To be confirmed when the record's citation check is built; until then a leg citing a row is unverified by the gate. |
| 4 | `kernel/record` | A typed "held and visible" read for any id. (l45a Q6.) | `substrate/analysis`: `freezeSet`'s caller-given ids. | Otherwise the composition root registers a reader; analysis checks each id through whichever is given. |
| 5 | `kernel/instance` | `teamFiscalYear` and `setTeamFiscalYear`, beside the team's zone (the founder at setup, an administrator after). (l23a Q1; item 273, `xsghym`.) | `substrate/money`: `TeamFiscalYearReader`. | The composition root passes `() => null`, and the jurisdiction profile's fiscal year governs. |
| 6 | `kernel/authority` | Offer a read of the caller's capability (contribute) to other packages. (l23a Q3; `tzr9r5`.) | `substrate/money`, `substrate/organisations`, `substrate/analysis`: `ContributeReader`. | The composition root builds the reader from `kernel/authority`. |
| 7 | the kernel, optional | One hypothesis reader `slice/inquiry` registers once with the kernel (item 270). (l01 cross-level 4; l23a Q4 recommends against.) | `registerHypothesisTest` in time, ties, money, organisations, obligations, analysis. | None needed: each package keeps its own slot, of one identical type, filled with the same test; until filled, each refuses `hypotheses_unreadable`. |
| 8 | `kernel/store`, optional | An export class on table declarations. (l23a Q5; `j328nb`.) | `substrate/organisations`' `EXPORT_CLASSES`. | None needed: the exporting slice reads `EXPORT_CLASSES`; the column is the alternative only if more packages need classes. |
| 9 | `found/id-spaces` and the profiles' `found/jurisdictions` data | `Space` carries whether the jurisdiction publishes identifiers in that space. (l01 A21, cross-level 3; `w836t9`.) | `substrate/entities`: `entityByIdentifier`'s `IdentifierFound`, `unpublished_at_source`. | `unpublished_at_source` is never answered; an identifier not found reads as not found. |
| 10 | the profiles' `found/jurisdictions` data | A contracts source in each profile's `standard_sources` whose citation pattern matches its contract and purchase-order numbers, with a basis read from the body's own records; `oakland-alameda` first. (l01 Q2, l45b Q1.) | `substrate/contracts`: `holdTerms` through `instrumentKey`. | Contracts' terms are refused `instrument_key_unresolved` for that jurisdiction. |
| 11 | `found/id-spaces` | `recognizeSeries` carries each series' source kind in what it answers. (l45b Q3; a code change, no contract change.) | `substrate/policies`: the family check, which must ignore a series of kind `contract`. | A contracts series reads as a recognized designation to the family check. |
| 12 | `found/formats` | Its contract offers what analysis's `FormatsPort` names: cells of a delimited file, an export or a sheet's range, read to the end or refused; a workbook's formulas, cached values, constants, hidden parts, macros and links; a spreadsheet writer. (l45a Q2, D7.) | `substrate/analysis`: `FormatsPort` (then replaced by an import). | The composition root gives the port. |
| 13 | canon `dnkf6v` | Name `proceeding` among the kinds the registry carries. (l01 A10, cross-level 2, Q6; D2.) | `substrate/entities`: the closed kind list. | The contract keeps `proceeding` and says the fold is pending. |
| 14 | canon `k36rq5` | Its body lists "debt instrument" among the kinds, as `zhr87p` does (item 277). (l01 Q6.) | `substrate/contracts`: `CONTRACT_KINDS`. | The package entry's text lags its contract and `zhr87p`. |
| 15 | canon `nm9mhv`, `vg80ra` | Settle the contradiction ("applied only after a second member confirms it" against "governs from the draft … never a condition"); `vg80ra` likely governs. (l01 Q6, D13.) | None in the substrate (team rules are `slice/action`'s); recorded so it is not lost. | — |
| 16 | canon `pm1rn5`; `kk7x03`, `pqn47h` | Move Members' ties under Organizations and people (`qwpc7p`, `h7483f`, item 198); say which entity kinds are organisations. (l23a Q6, D16.) | `substrate/organisations`. | The contract follows item 198 and D16. |
| 17 | canon `k1g17w`, `fn3v54`, `bjt473`, `rq3rct`; `3k3wbp` | Move the determination entries from `jhbw0m` (the group `xcrk91` implements) to `slice/action` (item 273); `3k3wbp` is `slice/inquiry`'s act. (l23b T5.) | `substrate/norms` (not cited there). | None: the contract does not cite them. |
| 18 | canon `cenxbq` | Reword the court source as "an order, decree or ruling of a court or an agency in a proceeding, held as a judgment"; a grand jury's or audit's recommendation is evidence, cited from its report (item 274). (l45a Q3, C1, C15.) | `substrate/obligations`: `SOURCE_KINDS` (six, with `recommendation`), the `court` source accepting kinds `court` and `agency`. | The contract follows item 274 (newer) and contradicts the settled entry until folded. |
| 19 | canon `shee42` | An entry under Sources of an obligation: an obligation under a contract's clause is read as held under the contract, with the contract's period beside it. (l45a Q4, D3.) | `substrate/obligations`: `InForceRead`'s clause case. | The contract names the answer `dmshf0` and `kxdy96` already settle. |
| 20 | canon `t24bx4`, `0n8ye2`, `xmv4gf`, `4w0qyr` | `t24bx4` lists the four agency treatments `xh46j3` adds; `0n8ye2` lets an agency's order require a policy's portion (`ztny68`). (l45b Q5.) | `substrate/judgments`: `TREATMENTS`, `LINK_KINDS`' `requires`. | The contract follows `xh46j3` and `ztny68`. |
| 21 | canon `xh46j3` against `b8a7g7` | Should a court's decision be stayed pending appeal? Recommended yes. (l45b C14, question raised.) | `substrate/judgments`: `stayed` reaches only a judgment of kind `agency`. | A court's stay is not recordable. |
| 22 | harvest map §6 item 270 (the coordinator's) | Name the proceeding slot among the cuts: obligations reads a proceeding through a slot the composition root fills from judgments' `proceedingOf`. (l45a, C2.) | `substrate/obligations`: `registerProceedingReader`. | None: the slot is declared and filled; only the map's list lags. |

Two substrate items were raised as questions and not asked of any package by a cross-level list, so they stay with the coordinator: an `undated` list on contracts' money reader for debt facts placed nowhere (l23a Q2), and a change feed on money, `factsChangedAfter` (l45a Q1).

## Who fills what

Every slot declared in `packages/substrate/*`, its filler, and whether the filler's offered item has the slot's exact type. "Checked" means a type check (a scratch module importing every contract, calling each `register…` with the offered item, and asserting each offered item's type equal both ways to the slot's) passed on this branch; it belongs in `app/plane`'s filled-slot test when that package is written. A slice's filler cannot be checked until the slice exists; its row says what type it must offer.

| Slot (package) | Filler | Offered item | Type |
|---|---|---|---|
| `registerInForceResolver` (time) | `substrate/norms`, in `startNorms` | `inForceResolver(norms)` | checked, exact |
| `registerTimelineSource` (time), name `money` | composition root | `substrate/money`'s `moneyLane(money)` | checked, exact |
| `registerTimelineSource` (time), other names | composition root | the slices' sources of the team's own acts and the record's own acts (`slice/action` among them) | must be `TimelineSource` |
| `registerGoverningLines` (time) | composition root | `[lineKinds(organisations).lines.part_of]` | checked |
| `registerHypothesisTest` (time) | composition root | `slice/understanding`'s test, by an id's form alone | must be `(id: Id<string>) => boolean`; identical in all six packages (checked) |
| `registerFollowReader` (time) | composition root | `slice/following`'s read of members' following | must be `FollowReader` |
| `registerLiveDeadlines` (time), name `obligations` | composition root | `substrate/obligations`' `liveDeadlines(obligations)` (new) | checked, exact |
| `registerLiveDeadlines` (time), other names | composition root | `slice/action`'s clocks | must be `LiveDeadlineSource` |
| `registerOverlapKinds` (ties) | composition root | `overlapKinds(organisations)`, and `Object.values(eventKinds(time).roles)` | checked |
| `registerHypothesisTest` (ties) | composition root | `slice/understanding`'s test, by an id's form alone | as time's |
| `registerPartyReader` (contracts) | composition root | `substrate/organisations`' `partyReader(organisations)` (new) | checked, exact |
| `registerMoneyReader` (contracts) | composition root | `substrate/money`'s `contractMoneyReader(money)` | checked, exact |
| `registerLineReader` (money) | composition root | `substrate/organisations`' `lineReader(organisations)` | checked, exact |
| `registerBindingResolver` (money) | composition root | `substrate/analysis`' `bindingResolver(analysis)` | checked, exact (was C7; fixed) |
| `registerHypothesisTest` (money) | composition root | `slice/understanding`'s test, by an id's form alone | as time's |
| `registerBindingReader` (organisations) | composition root | `substrate/obligations`' `bindingReader(obligations)` | checked, exact |
| `registerRosterSource` (organisations), name `analysis` | composition root | `substrate/analysis`' `rosterSource(analysis)` | checked, exact (its table key fixed) |
| `registerHypothesisTest` (organisations) | composition root | `slice/understanding`'s test, by an id's form alone | as time's |
| `registerSourceReader` (organisations) | composition root | `intake/capture`'s reader of sources | must be `SourceReader` |
| `registerCommitmentsReader` (norms) | composition root | `substrate/obligations`' `commitmentsReader(obligations)` | checked, exact |
| `registerLayer` (norms) | each layer's start: `startLaw`, `startStandards`, `startPolicies`, `startJudgments` | its `LayerRegistration` (judgments' relation validator takes the new `{ kind, detail }` ends) | inside each start; no offered item |
| `registerTextOriginCheck` (policies), `team_sending` | composition root | `slice/action`'s check of the team's own sending | must be `TextOriginCheck` |
| `registerTextOriginCheck` (policies), `member_account` | composition root | `slice/content`'s check of members' own accounts | must be `TextOriginCheck` |
| `registerOccurrenceEvidence` (obligations), name `analysis` | composition root | `substrate/analysis`' `occurrenceEvidence(analysis)` | checked, exact |
| `registerTriggerSource` (obligations) | composition root | the slices' sources, `slice/action`'s requests the team sent among them | must be `TriggerSource` |
| `registerProceedingReader` (obligations) | composition root | an adapter over `substrate/judgments`' `proceedingOf`: `(ctx, p) => proceedingOf(judgments, ctx, p).ok` | checked (the adapter) |
| `registerHypothesisTest` (obligations) | composition root | `slice/understanding`'s test, by an id's form alone | as time's |
| `registerHypothesisTest` (analysis) | composition root | `slice/understanding`'s test, by an id's form alone | as time's |
| `registerProjectConcerns` (organisations) | composition root | `slice/projects`' read of what a project concerns | must be the slot's own type |
| `registerPassageJudge` (entities) | composition root | an adapter over `kernel/record`'s `readPassage` with version `null`, on a hold that reaches the corpus, and `heldAndVisible`'s `inUse` | must be `PassageJudge` and `DocumentUse` |
| `registerTextReader` (ties) | composition root | `intake/acquisition`'s reader of a document's text | must be the slot's own type |
| `registerPositionReader` (money, organisations) | composition root | `kernel/authority`'s `positionReader` | must be `PositionReader`; one type in both |

No slot is left without a named filler. Traverse and judgments declare no slot. Besides the slots, the composition root gives several packages readers at start (analysis's `positionReader` and `projectFence` from `kernel/authority`; the jurisdiction reader, `ContributeReader`, `TeamFiscalYearReader`, analysis's `CaptureReader`, `FormatsPort` and `SheetEngine`); items 5, 6 and 12 above are what would replace three of them.

## Integration

What this pass changed, per package (21 December 2026):

- **`substrate/contracts`.** `DebtServiceRow.principal` and `.interest` are `MoneySide | null`, so a date whose sum the summation rule refuses is answered as that refusal on its row (`zdtd89`, l23a B16). `registerPartyReader` names `partyReader` as its filler.
- **`substrate/money`.** `TableKey` and `BindingKey` (`Sha256Hex`, analysis's keys, held opaque) replace `Id<string>` in `AdoptedBinding`, `BindingResolver` and `FactSource.tableRow`; `BoundRow` says a row is the decimal form of its sheet's row number (C7). `SumRefused` and the whole-schedule refusal are gone, since contracts' row now carries the refusal.
- **`substrate/organisations`.** New `partyReader`, filling contracts' `registerPartyReader` from "contracts with" lines and signing participants (l01 A5). `RosterAnswer.table` is a `TableKey`, so analysis's `rosterSource` fits exactly (the same mismatch as C7). Depends now on `substrate/contracts` (package, tsconfig, lockfile, `CLAUDE.md`). The source reader's filler is named, `intake/capture`.
- **`substrate/obligations`.** New `liveDeadlines`, filling time's `registerLiveDeadlines` under the name `obligations` from the occurrences its recorded transitions leave pending, overdue or undetermined (l01 A7). `InForceRead`'s clause case says the contract's period is read as of a date only through `term` and `extended` (contracts' new `Period` fields).
- **`substrate/time`.** `LiveDeadline.deadline` and `RuleDue.deadlines` hold the owner's id or key as `string`, so an occurrence's key can be a live deadline. The follow reader's filler is named, `slice/operations`, and the live deadlines' fillers, obligations and `slice/action`.
- **`substrate/judgments`.** `startJudgments` says its relation validator is judged with the kind and both ends' `{ kind, detail }`, as norms' new `DetailValidators.relation` shows them.
- **`substrate/policies`.** The `member_account` check's filler is named, `slice/find`.
- **`substrate/analysis`.** `bindingResolver`'s doc states as fact what it relied on. C7, C9, C10 and C21 are closed in `l45a`'s table.

Checked and needing no change: time's `CascadeReach` answers, `holdEvent`'s `where`, `AttestedBy`, `Stage` and the other l01 items are imported by no higher contract; contracts' `Period` is embedded by obligations additively; `MoneyStart.traverse` and `startPolicies`' entities handle are the composition root's to pass; `registerTextOriginCheck`'s names are filled by slices; money's `RowWritten` refusal shape is read whole by analysis's `MoneyIngest`. `pnpm turbo run typecheck test` and `npx biome check packages` pass.
