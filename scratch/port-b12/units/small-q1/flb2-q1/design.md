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

## substrate/money (part 2)

One helper, `MoneyState.standing()`; of a fact `factSight` (src/facts.ts): seen, unseen, or gone for everybody. No row goes: a fact, an act and a type stay, emptied, with the document's id and their time, so `standing` hides them for good.

| Row | When | Reads that show or count it | On L |
|---|---|---|---|
| FACT by a passage, or by a fact of L | `made_at` | all by `factSight`: seenRow (ops, the row kind of the record), moneyOf, factsOfParty, factsListed, factsFromPassage, search and "find in this", flows, the money lane, sets, together, Figures, resting; factsConcerning asks by the document | hidden; figure, period, parties, words taken |
| FACT of a table | `made_at`, by the document its binding names now | the same | hidden; goes by `expungeTableFacts` |
| FACT.standing_*, STANDING_SAID | their row's | standingOf, standingsSaid, standingDocuments | the earlier statement governs; words and place taken |
| FUND_TYPE.basis | `made_at` | fundTypeOf, resting | the type stays, basis null |
| PROPOSAL.proposal, uptake | `made_at`, `taken_at` | seen (open, accept, set aside, position) | as one not held; an open one goes whole |
| SET_ACT, SAME_SAID, CONCERN, WITHDRAWAL, ATTESTATION | the fact's | by the fact | stay, not shown |

- Read again in the copy: a new fact, with an id of its own; no key stops it but `row_key`, which `isLive` (src/record.ts) asks. A row whose old fact is gone is written anew.
- An act that said several facts to be one figure, one of them gone, links the others no more, as for an expunged document.
- `moneyMoved` moves at the mark, once; and again when a copy that gave way in its turn goes.
- No digest: ids are drawn, `row_key` and the table's key go with the words.

Who rests on facts: money-sums, analysis, obligations, organisations (declared ties), interest-checks, slice/contradiction, contradiction-acts, determinations, projects, case-evidence and case-checks ask `factOf` or `statesOf` at each read, so all answer at once. By what they hear: money-sums by `moneyMoved`; obligations by its own pass; the rest by the record's cascade over L or not at all (left.md).

## substrate/organisations (part 3)

One helper, `OrgState.standing()`; of a line `lineStands`, asked by `lineView`, which every read of lines goes through.

| Row | When | Reads that show or count it | On L |
|---|---|---|---|
| LINE with a passage | `made_at` | readLine, linesOf, structureAt, holderAt, partiesOf, proceedingLinks, careerOf, staffingAt, linesConcerning, peopleWithLines, lineReader, partyReader, linesListed, search, neighbours, the row kind LIN, linesResting/linesOutside | hidden; row goes by the whole hold |
| LINE by testimony, a rule, a source's row | - | the same | stay: they cite no document. `document` and `source_key` are set from two forms of one basis, so never both |
| lineSeenBy | - | people's claims | `purged: true` from the commit; `null` once the row went |
| linesAboveMark | - | question-reading | the line counts as removed from the commit; then `LINES_WENT` counts it at the entity it led from, so no mark comes again |
| linesMark | - | interest-checks, case-checks | moves at the mark, once |
| SECTOR | `made_at` | sectorsOf, sectorsFor | an earlier act governs; the basis keeps the id of L alone, the act stays |
| PROPOSAL.proposal, uptake | `made_at`, `taken_at` | open, accept, set aside, position | as one not held; an open one goes whole |
| LINE_WITHDRAWAL, LINE_REMOVED (a member's own expunging) | - | linesRemovedOf | stay |

- Never `keepRemoved` for a line read in an old file, even once L itself is expunged with the row still waiting: linesRemovedOf would say that L named the entity.

## substrate/people (part 3)

One helper, `PeopleState.standing()`; `factStands`, `claimStands` (each document cited, and what states the identifier).

| Row | When | Reads that show or count it | On L |
|---|---|---|---|
| PERSON_FACT, CONTACT | `made_at` | factView: personFactsOf, personAt, candidates' dates, personFactsListed, search, the row kind PFA, resting | hidden; row goes |
| IDENTITY_CLAIM citing L | `made_at` | claimSeen: identityOf, neighbours, search, the row kind IDC, resting, withdraw | hidden; basis, note and dates go |
| the same, on an identifier | `stated_at`, else `made_at` | the same | hidden while nothing states it; stands again once the copy states it (`stated_at` anew); else emptied, `documents` = [L] |
| the same, corroborated by a line of L | the line's | the same | hidden by `lineSeenBy`; says nothing of L, so it isn't emptied, and stays hidden |
| SOURCE_LINK | - | - | stays: a member's own word |

## States, every package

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
- Lines and sectors: substrate/interest-checks and slice/case-checks by `linesMark`; slice/question-reading by `linesAboveMark`; substrate/obligations, substrate/judgments, slice/escalation, slice/action-keeping, slice/action at each read; whoever names a LIN, IDC or PFA by the record's row kinds, at once.

## Every note, with its `about` (part 4)

seenBy is [] unless said. "row" = no mark: the row stays with its document and time. Told by whom: `kernel/passages`.

| Package, field | Stands on | Holds | About | Rests on | Kept by | Read at |
|---|---|---|---|---|---|---|
| entities `identifiers` | the entity | several | party | IDENTIFIER not withdrawn, `made_at` | mark, takeStated | `Entity.removed` |
| entities `documents` | the entity | several | party; to a member alone | REFERENCE by RESOLUTION, `read_at` | mark, noteReferences | first page of `concerns`, `namingDocuments` |
| entities `cites` | the relation | one | party | RELATION, `made_at` | mark, takeStated | `DeclaredRelation.removed` |
| entities `references` | the letter | several | other; none where any words are kept from the call | REFERENCE, `read_at` | mark, noteReferences | `referencesRemoved` |
| ties `connections` | both ends, the entity between | several | party; to a member alone | CONNECTION; readIn = ends or cited documents that went, seenBy = the other ends and documents | mark for a derived one, else row | first page of `connectionsOf` |
| ties `members` | the theme | several | other | PLACEMENT of a member, standing, `placed_at` | mark, takeWords | `readTheme` |
| money `facts` | payer, payee, fund, account, what is concerned | several | party | FACT not withdrawn, `made_at` | mark for the parties, row for what is concerned | first page of `moneyOf` |
| money `facts` | the letter | several | other | FACT by `sight_document` | row | `factsRemoved` |
| money `standing` | another fact | what was said later than what governs | party where the fact names an entity on a side, else other | STANDING_SAID, FACT.standing_* | row | `standingRemoved` of `MoneyFact`, `FigureState` |
| money `beside` | a fact | several | as `standing` | the fact adjusted, the adjustments | row | `FactRead.removed` |
| money `acts` | the set | several | party | the facts acted on | row | `MoneySet.removed` |
| money `basis` | the fund | the governing act's | other | FUND_TYPE | row | `FundTypeRead.removed` |
| organisations `lines` | both ends | several | party | LINE not withdrawn; seenBy its events | mark, takeLines | every read of an entity's lines |
| organisations `holder` | the office | until a line covering the date is made after | party | `holds` lines | mark, takeLines | `HolderAt.removed` |
| organisations `links` | both proceedings | several | other | links between proceedings | mark, takeLines | `proceedingLinks` |
| organisations `sector` | the organisation | what was set later than what governs | party | SECTOR | row | `sectorRemoved` |
| people `facts` | the person | several | party; never said to be a contact | PERSON_FACT, CONTACT not withdrawn | mark, takeFacts | `personFactsRemoved`, `PersonAt.removed` |
| people `identity` | both records | several | party | IDENTITY_CLAIM; readIn the documents that went, a corroborating line's among them; seenBy the rest and the lines held | row | `IdentityCluster.removed` |

Traps 4 to 7: a mark holds ids and an instant alone; an id that is no document (event, line, end) is judged by the package's `sees`; where an earlier act counts again only what is later than what governs is handed over; a non-member is told nothing of what a kept text may have said.
