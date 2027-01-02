# design.md, part 1: norm-binding, money-sums (later writers add their packages)

One question in each: `stands(passage, at)` of src/state.ts. No: emptied (no extent); the document deleted (marked in EXPUNGED.gone, or not `bundleHeld` and not `purgedBundle`, or `wholeExpunging` tells an act); or `readBefore`. Only purged: as before.

## substrate/norm-binding
| Row | rests on | time | becomes |
|---|---|---|---|
| ADOPTION, IMPOSITION | cites; stated day, detail | at | row stays, `cites` = `{document}`, day and detail out; whole-store hold |
| PLACE_UNDETERMINED | passages | the subject's own time (a subject gone: goes) | the document's passages out; whole-store hold |
| PROPOSAL proposal/names | every passage named | made_at | undecided: row goes; decided: 'null' |
| PROPOSAL uptake | content | taken_at | content out |
| BENCHMARK, WITHDRAWAL, CHANGE | none | - | stay |

Reads: `rowSeen` (binds, bindsAt, bindsWithout, bindingTurnsOn, whomItBinds, adoptionsOf, readNorm, besideNorms, factSeen = the row kind and withdrawBinding); `proposalSeen` (readProposal, proposals, a fact's `proposal`, norms' slot); `standingFacts` (bindingResting); `decidedNow` (taking up after a wait: `proposal_unknown`). Each asks `stands`.
Traps: 1, 2 the helper; 3 no duplicate check, ids are drawn; 4 `tellGone` asks the feed whether the fact was told withdrawn; 5, 6, 7 the note's part; 8 no key of what was read; 9 `actCiting` compares versions. A day by an event is time's answer (whenOf, eventDocuments). `cites` without extent: hidden by the helper.
Who hears: bindingsChangedAfter ("withdrawn") -> slice/determinations, slice/case-checks. Others work it out at each read.

## substrate/money-sums
| Row | rests on | time | becomes |
|---|---|---|---|
| CHECK_PARAMETER | cites.passage, value | made_at | file: value null, `cites` `{passage:{document}}`; document: `expunged` form, an emptied one too; the document's hold |
| DETECTOR_VERSION.parameters | the same, each | made_at | the same, by a new row; whole-store hold |
| DETECTOR_RESULT | facts (money's sight); by its version, a parameter | - | what was noticed by a version with a parameter that doesn't stand is not shown; the next run takes it out |

Reads: parameterView, detectorView, statedIn (run), detectorResults, detectorNoticedBy, contractChecks, flowChecks, statedBy (parametersResting). `sourceGone`/`shareSourceGone`: only where the document is gone, from the deletion's commit. Of a letter: value and cites null.
Traps: 3 a parameter is stated anew, no duplicate check; 4 `marks` only brings on a run, idempotent; 9 `citePassage` keeps the version judged, asked again in the write's turn, begun again where it moved; `at` of a detector's version is drawn at the write, not before the waits.
Who rests on its ids: slice/understanding, by detectors and detectorNoticedBy at each read. No feed.

## substrate/obligations (part 2)
`stands(passage, at)`, `standsIn(document, at)` in src/state.ts; of a text the duty was adopted from, `textsGone` (src/held.ts), asked by the time of each version and change.
| Row | rests on | time | becomes |
|---|---|---|---|
| VERSION.fields | passages (with an extent); a matter alone doesn't count | made_at | not L's text: `{document}`, hidden from all; L's text: each place names L whole |
| VERSION.undetermined | passages, the proposal's too | made_at | L's out |
| OBLIGATION columns, `behind` (fact) | the versions above | the version's | as for an expunged document |
| TRANSITION | `documents`; for a duty that goes also a day its fields stated | recorded_at | the row goes; the next pass records anew |
| MATCH.occurrence | a day stated in the fields | the version's | '' |
| PROPOSAL proposal, behind / uptake | passages, the source's text | made_at / taken_at | undecided: goes; decided: emptied |
Reads: `seenHeld` (every read of a duty, the row kind, search, neighbours, slots), `transitionSight` (transitionsOf, transitionsFor, stateKnownOn, overdueNoticed, liveDeadlines, an occurrence's transitions), `seen` in proposals.ts, `whySeen`, `dutiesResting`, `lastRecorded`.
States: as the table above; `removed` of a duty adopted from L's text: shown, its place L whole; `gone`: the same to who could see L.
Who hears: `obligationsChangedAfter` -> slice/reevaluation. All others ask at each read: slice/action-keeping, action-dates, watches, question-reading, case-checks, case-evidence, understanding, plans, patterns, ui/subjects; substrate/datasets, analysis, calendar.
Traps: 1 `gone`/extent; 3 `lastRecorded` passes over an old change; 4 the obligation's `gone` flag, and `toldSince` for a change; 6, 7 the note's; 8 match and feed keys go; 9 `filesOf` at the write, `nowOf` for the second.

## States (both)
| State | Reads | Moved on by |
|---|---|---|
| stands | as the document | gives way -> old; deleted -> gone |
| old, not marked / marked / waits for a hold | hidden; what was made since shown | next firing; hold released, a day later -> removed |
| removed | hidden, the row by its id | gives way again: only what was made since; expunged: money-sums tells `sourceGone` |
| gone | hidden; `sourceGone` in money-sums | consumer -> removed |

## substrate/datasets (part 3)
`stands(passage, at)`, `standsIn(document, at)` in src/state.ts; `restStands` (src/stated.ts) for an id in what a frozen table of uses tells: events and duties are asked of themselves.
| Row | rests on | time | becomes |
|---|---|---|---|
| DATA_TABLE | document | made_at | emptied, seq, key or stand-in, member stay; document's hold |
| DATA_TABLE of uses | documents and duties in its `rests` list | made_at | the same, once nobody is told it whole; which go with a file is kept in list `went DOC UNTIL` |
| TABLE_ROW, ROSTER_MATCH, `drawn` list, DRAW.frame_hash | the table's declarations | the declaration's | go when no other declaration stands or waits for its own removal; whole-store hold |
| TABLE_SAID | standing: its passage, own made_at; the rest: the declaration | | emptied (codes, a member's reason stay) |
| MONEY_BINDING, INGEST, `asked` list, INGEST_OUTCOME (`stays`) | the declaration (adopted, declaration) | the declaration's | roles '{}', done, gone |
| VISIT, FROZEN_SET | a document's id alone | - | stay (ASK 7) |
Reads: `isReadSeen` (tableRow, tableSeen, declarationSeen: every read of a table, tablesHeld, tableValidOn, supersession, roster, binding, ingest, draw's frame, crosswalk); `toldTo` (Table.standing, money's standing), `standsBy`, `Outside` of resting.ts.
Traps: a crosswalk of L is hidden at once by tableRow, in the roster and in bindings; readTable shows no match, only cells of the table's own, so it says the same. 3 `repeated` passes over a hidden declaration. 4 `marks` tells by money's own guard, once. 8 tombstones hold numbers, the document, instants.
Who hears: `moneyMoved` for the facts; analysis by its own consumer; all others ask at each read (ui/subjects, ui/find, organisations' roster, money's resolver, contradiction, case-evidence, patterns).
States: as the table above; "old, waits": the same cells declared from the copy are seen by that declaration, and the rows then stay for good with it; `gone`: hidden from the deletion's commit.

## substrate/analysis (part 4)
`stands(passage, at)`, `standsIn(document, at)` in src/state.ts; `restStands` (src/stated.ts) for an id among what a value rests on: events, duties and norms are asked of themselves. What rests on a table, a set, a draw, a fact, an event, a duty, a norm is asked of its package at each read.
| Row | rests on a document itself | time | becomes |
|---|---|---|---|
| CALCULATION with HELD_JSON, COMPUTED_ROW | cited figures, threshold's value, the target's passages, `saidIn`, `binding`, a workbook's file | made_at | goes whole (`gone`), id, question, terms, method, author, acceptance stay |
| WORKBOOK_BINDING.source | a cited figure | its own made_at | goes with its calculation |
| WORKBOOK (`under`, `stays`) | its document | its calculation's made_at | row expunged |
| WORKBOOK_NOTE (lint) | through the workbook | the calculation's | written anew without its place |
| CALC_EVIDENCE | the duty; `started` | its calculation's made_at | occurrence key out |
| PROPOSAL, HELD_JSON | the capture's document, the standing's | made_at; what was put in its place: taken_at | undecided: goes; decided: emptied |
| STALED, BEHIND, CALC_INPUT | ids alone | - | stay |
Reads: `calculationRow` (every read of one, the row kind, search, both slots, resting's opposite), by `refStands`, `measureSeen`, `besideSeen`, `workbookSeen`; `evidenceSeen` by `startedSeen`; `bindingCauses`; `seen` in proposals.ts; `isNamedSeen`; `Outside` of resting.ts.
Traps: 1, 2 the helper; 3 no duplicate check, ids are drawn; 4 `fresh` in `tellGone`; 8 the occurrence's key goes, a table is known by its stand-in; 9 judged again where a file moved. `under` tells no time, so of a file only what was made up to `until` is taken, and a letter's own id keeps no limits (`couldSee` asks `sees`).
Who hears: `staleSince` -> slice/reevaluation, question-reading, case-checks. All others ask at each read.
States: as the tables above; `gone` is for good, so a calculation is made again over the copy.

## Every note, with its `about` (part 5)
| Package | Place, field | holds | about | read in | mark kept |
|---|---|---|---|---|---|
| norm-binding | the norm asked: `binding` (`BindingRead.removed`) | one, by what was said after the last still seen | party | the fact's passage; seen by its norms and events | no, rows stay |
| norm-binding | the norm: `adoption`, `imposition` | several | other | the same | no |
| money-sums | check's or detector's code: `value` (`CheckParameter.removed`, `AmountCheck.shareRemoved`) | one | other | the parameter's passage | no |
| obligations | the duty: `passages` | several | other | each version's passages, the clause's text | no |
| obligations | the duty: `why` | one | other | the proposal's document, and what of it stands no more | takeWords |
| obligations | the duty: `occurrences` (`Occurrences.removed`) | several | other | the change's documents | takeVersions |
| obligations | the entity: `obligor`, `obligee`, `enforcer` (`obligationsOf`) | several | party | each version's passages and facts' documents; seen by all the versions name | takeVersions, takeWords |
| datasets | the declaration: `standing` (`Table.standingRemoved`) | one, by what was said after | other; party where money's slot is given it | the standing's passage | no |
| datasets | the letter: `tables` (`tablesRemoved`) | several | other | each declaration, each frozen table of uses | no |
| analysis | the calculation: `calculation` (`Staled.removed`) | one | other | the documents behind it whose file gave way since | no |
