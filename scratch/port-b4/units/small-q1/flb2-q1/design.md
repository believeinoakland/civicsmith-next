# flb2-q1, design by package (each writer adds its own)

"Old": made up to the last instant the document's file gave way. L: a letter whose file gave way.

## substrate/entities (part 1)

One helper, `EntitiesState.standing()` in src/state.ts: (document, when read) -> stands. No from the commit in which the
document was deleted (not held, and not merely purged) or its file gave way. `since(document)`: from when the present file stands.

| Row | When it was read | Reads that show or count it | On L |
|---|---|---|---|
| REFERENCE | `read_at` (new; null = before any file gave way) | heldFor (resolutionsFor, referencesIn, resolve, testify), resolutionsApart, namingDocuments | hidden; old rows go (`under` + `stays`) |
| RESOLUTION, STALE, DISPUTE | their reference's | the same, strongestAfter (concerns, strongestByDocument), mentionsIn, neighbours (count and hops), entitySeen, namedSince | the same |
| IDENTIFIER (a row a document) | `made_at` | standingRows/Holders (entityByIdentifier, addIdentifier, recognizer), statedIn, identifiersHeld, entitiesOf, withdrawIdentifier, entitySeen, entitiesResting | hidden from all; the row goes |
| RELATION.cites | `made_at` | relationOf, neighbours, entitySeen, entitiesResting | reads as none; emptied |
| NAMED, ENTITY, ALIAS, CHANGE | - | - | stay |

- Key of a reference: takes in `since(document)` where a file gave way; else as before. So one read again in the copy is a row of its own, `first_at` begins anew, a report on the old one doesn't reach it, and one kept as stale stays with the old. Every use of the key goes through `keyIn`.
- `read_at` is never at or before `since`: one read in the very millisecond is put just after, else its key would keep it hidden for good.
- An identifier stated again by the copy is a row of its own: the old one no longer counts among what states it.
- `marks` tells rows no earlier waiting mark told (`gave_way` still holds that mark). In a copy put back the marks are gone and the feed tells again: it is read by packages alone, which derive again and find the same. Not a trap.
- heldSpaces asks nothing: it only narrows which spaces are tried, and each is asked of standing rows after.
- Race: version of each cited document before the judge = version at the write, else the act begins again.

## substrate/ties (part 1)

One helper, `TiesState.stands(passage or document, at)`: as above; a passage without extent no longer stands.
`rowSeen` (connections.ts) is the one judge of a connection row: ends, cited documents, and that all it rests on stands.

| Row | When | Reads | On L |
|---|---|---|---|
| CONNECTION mentioned_together | the mentions' own: `mentionAt` finds each end's now | heldWith, standingConnection, connectionFromEnd, search, derivationCut, the wait for use | hidden; deleted |
| step_source, file_member, shared_identifier | `made_at` (moves as a membership is recorded again) | the same, stepSourcesFor, markStale, citations, resting | hidden; `cites` keeps the id alone, keys of a value or a passage go |
| asserted_* | cite nothing | | stay and are shown: a member's word that names L |
| CHOICE | `made_at` | choicesOf | not there, nor as lapsed (it would show the old words); emptied |
| SHARED | `made_at` | none | values and judgment go |
| PLACEMENT | `placed_at`, else `proposed_at` | standingAt, readTheme, neighbours, search, proposals, resting, "set aside before" | hidden; goes (`under` + `stays`), the whole document's too (design, section 2) |
| PLACEMENT.uptake of another document's hunch | when taken up | none | its content goes |
| DERIVATION_MADE.strongest | `made_at` | derivationsMade | `null`; written anew by the whole store's hold |
| DERIVATION_MADE.documents | | derivationsMade, read by slice/projects alone, internal | stays: ids, as for an expunged document |
| AWAITING_USE | whether L names the entity now | none | goes where it doesn't |

- Read again in the copy while an old row waits: a membership, a source, a shared identifier and a placement are each held as a new row, under a hold or not, so nothing shows whether one stands. A membership's old judgments stay with the old row.
- A derived connection's id is made of kind, ends, day and method: the old row is given an id of its own (`<id>~<seq>`) and no pair as the pair is derived again. deriveEntity deletes no row that is hidden so: the consumer's removal does.

## States, both packages

| State | Read | Then |
|---|---|---|
| stands | as the document is seen | file gives way -> old |
| old, no run yet | hidden, from the commit | marked, told once by entities' feed |
| old, a hold | the same | tried daily; what the copy says is held beside it |
| old, no hold | gone, the copy's rows stand | gives way again -> old, up to the later instant |
| document deleted, not taken yet | hidden from the commit | marked, removed |
| document purged only | as before this unit | - |

## Who above rests on these, and hears by what

- Entities: slice/projects, slice/contradiction-acts and ties by `resolutionsChangedAfter`; the rest read as they answer (money, people, find, citing, watches, determinations, question-reading, follow-readings).
- Connections: slice/content (`connection_unknown`), slice/case-evidence (`connection_underived`), slice/projects by `derivationsMade`.
