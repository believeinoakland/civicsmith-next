# flb2-p2, design (norms first; time's part by the second writer)

## norms: rows that rest on a passage, when made, and what becomes of them
| Row | made at | read by | hidden | removed |
|---|---|---|---|---|
| NORM held/copy/period/basis | declared_at | normFrom, inforce, find, file-references, kept, resting, normHeld | at once, by `seesPassage` | cut to `{document}`, dates out |
| PORTION | at (null = before every giving way) | portionSeen, portionRow | the same | cut |
| FORCE, RELATION, OVERRIDE, KNOWN | at | forceSeen, relationSeen, factSeen, knownSeen | the same | cut |
| DETAIL_NAMES, PLACE_UNDETERMINED | the norm's or fact's of `subject` | *DetailSeen, undeterminedOf | the same | cut; part `null` |
| REWRITING (norm.json) | declared_at | normFileReferences | given to nobody till rewritten | promote + expungeHistory, `until` |
| TEXT_MARK | - | normsByDocument | stays: keyed digests alone (925) | stays |
| CHANGE | - | normsChangedAfter | - | told once, by what the feed says already |

Every norm row has one time for all its passages, so one giving way takes all or nothing of one document in it: REWRITING
needs no second note (`elsewhere` passes over a norm declared after `until`).

## states of a letter: stands -> gave way, unmarked (hidden) -> marked (told) -> waits under a hold (hidden) -> removed ->
read again in the copy (new rows stand) -> a second time (rows up to the later `until`) -> expunged (as today).

## notes, all `about: "other"`
| Where | place | holds | rests |
|---|---|---|---|
| `Norm.removed` | norm, `norm` | several | its text, cite, search, copy, basis, detail; portions, forces, known-through, relations and overrides at either end |
| `PeriodBound` not stated | norm, `start` / `end` | one | that bound |
| `InForceAnswer.removed` | first norm read, `in_force` | several | bounds, basis, current-through, known-through, temporal relations, overrides of the portion |
No mark is kept (`keepRemovedNote`): every row stays with its document and its time.


## time: rows that rest on a passage, when made, and what becomes of them
An attestation has one time for both its documents: no act cites a dated fact read in a file that went (`datedFactSeen`), so
a fact is old exactly where the attestation made of it is.
| Row | made at | read by | hidden | removed |
|---|---|---|---|---|
| DATED_FACT | made_at | datedFactsFor, datedFactOf, statedOrder, teamTime, search, citations, acts by its id, documentAttestation | at once, `state.standing` | expunged; rows of the copy added again (`stays`) |
| EARNED, STALE, DRAWN_FOR | the fact's | with the fact | with it | the same |
| ATTESTATION (dated_fact) | made_at | attestationSeen: every read of an event, its status, where, concerns, larger, participants, relations, neighbours, resting | at once | cut to the documents' ids; fact id out |
| PASSAGE_ON | the attestation's | datedInOrder | - | expunged; those of the copy stay |
| STATED place, PARTICIPANT vote | the attestation's | with it | with it | words out |
| WHEN.days | - | heldWhen, mayLieIn | readers pass the old day over at once | derived anew with the telling (`gone_told`) |
| PROPOSAL | proposal made_at, uptake taken_at | open, accept, set aside | at once | open ones go, decided ones emptied |
| MOVED_FOR | - | ids and numbers alone | stays | stays |

Dated fact's id, a digest of place and value: ATTESTATION.dated_fact and PROPOSAL.made nulled; DATED_FACT, EARNED, STALE,
DRAWN_FOR expunged by document, the tombstone naming the document; nothing else keeps it. Read again in a copy it takes in
the instant the present file stands from, so it is another id.

States: stands -> gave way, untold (hidden to all; when not stale) -> told, by the next act on the event or the firing
(`gone_told` = 1: no day of it counts) -> waits under a hold (hidden) -> removed -> read again in the copy (new fact id, new
attestation) -> second time (till the later instant) -> expunged. Put back: `gone_told` travels, `gave_way` doesn't; told ones
aren't told again.

Notes: | Where | place | about | holds | rests |
| Event.removed | event, `event` | other | several | its attestations; statuses, wheres, concerns, larger ones (seenBy it) and standing relations (seenBy the other end) resting on others' |
| Event.participantsRemoved, whoWasSent.removed | event, `participants` | party | several | its standing participants' attestations (of the three roles) |
| datesRemoved | the letter, `dates` | other | several | its dated facts (marks once removed), and attestations with a passage in it |
Untold by decision: undecided proposals; order and sequence; a search; teamTime.

Traps: 1 by `gone_told` + readBefore, not GONE. 2 as told. 3 the id. 4 only what stands (also the import's participant). 5 filter.
6 `gone_told`, and no PASSAGE_ON row for an emptied passage. 7 goneOf names L. 8 standing only. 9 by made_at / taken_at.
n2mvhpshq: no code of time.
