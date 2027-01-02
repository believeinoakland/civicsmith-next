# flb2-p1: judgments, calendar and contracts follow a file that gave way

L is the letter; "old" is what was made at or before the last instant its file gave way (`readBefore`).
"Now" is claude/sm-b3-k. For an expunged document none of the three packages states a ground or a day anywhere:
the most any of them says is the word `withheld`. For L itself, `intake/withholding`'s note and the bundle's history
tell that a passage was removed and the day, never the ground or the member (another document's act, `originalsOf`).

## What a member who may see L sees where the fact was

| # | Place | Now | After, as for an expunged document | Told? |
|---|---|---|---|---|
| J1 | a proceeding's caption | shown | `null` | NOTHING TOLD |
| J2 | its number, description, and both in the label | shown | empty, left out of the label; so also for whoever may not see L, to whom they were shown | NOTHING TOLD |
| C1 | a progression's basis | statement and passage | `{ withheld: true }` | told as withheld |
| C2 | a recurrence observed in L, and the meetings expected by it | shown | gone from expected meetings and search | NOTHING TOLD |
| C3 | a stage that L excuses | excused, with the bound its passage went unchecked at | still excused; the bound isn't given | stands |
| C4 | a stage's day read in L, and what was raised by it | shown | gone with the event's day, which is `substrate/time`'s to tell | time's |
| C5 | a progression based on L, in a search | found | not found; read by its key it stands | NOTHING TOLD |
| K1 | passages of a version's text | shown | left out; the version stands | NOTHING TOLD |
| K2 | clauses and requirements; `clauseAt` | shown | left out; `clause_unknown` | NOTHING TOLD |
| K3 | a period's bound stated by such a clause | the date | `{ stated: "withheld" }` | told as withheld |
| K4 | the document that amended a version, where it is L | its id | its id | stands |
| K5 | a subcontract joined by a passage of L | walked | gone from walks; an act on it is `subcontract_absent` | NOTHING TOLD |
| K6 | the contract, in a search | found | not found; read by its entity it stands | NOTHING TOLD |
| K7 | the contract bundle's own files | given | withheld by the record | told as withheld |

The rows with NOTHING TOLD are not decided here: the fact is hidden and removed, as the task and the design ask, and
what is told there is left open (left.md).

## Rows, reads and what becomes of both

- judgments `proceeding_facet`, by `made_at`: `facetFrom`, `proceedingsResting`. Removed by the whole store's hold.
- calendar `definition`, by `made_at`: `definitionOf` (every read, `progressionOf` too), search, `recordedAt`, `stagesResting`.
  `recurrence`, by `made_at`: `recurrenceSeen` (expected meetings, search, `recordedAt`). `stays` gives those made later.
  `discharge`, by `made_at`: the passage goes, the id stays; the bound is read only while the passage stands.
  `overdue_raised`: a day belongs to no row's instant, since a later row may repeat it (`endCounted`). So each anchor
  keeps when a scan read it (`read`), and carries it wherever it is copied. A scan after the instant reads the event
  as time then shows it, without what was read in the old file, so a day read later is the copy's, and one read
  before is the old file's. No attestation's time is needed of `substrate/time`; that its reads hide at once is.
- contracts: a version's file has the instant of its row in `version`; a clause lies within its version's text, so it
  has the same. `subcontract` gets `made_at`; a row without one was made before any file could give way.
- Item 925: no version of a document is kept. It is compared while an act waits, and forgotten.

## The race at the write

An act takes the live version with its judgment, and compares it in the turn it writes; where it moved, it is judged
again. No refusal is added.

## Where a note stands on a person or an organisation (`NotedField.about: "party"`, K at 38c67db42)

Looked through all three packages and ui/subjects.

| Place | On what | About a party? |
|---|---|---|
| calendar: `ExpectedMeetings.removed`, a body's recurrences | the body, an organisation | yes, set |
| calendar: the same in the whole team's sight | the body | nothing told: the reader answers for the caller alone, and the scheduler sees all |
| calendar: `DefinitionRead.removed` | a progression | no |
| judgments: `ProceedingFacet.removed` | a proceeding | no, by the item's own words; its parties are organisations' lines |
| contracts: `TermsVersion.removed`, a bound's, `clauseAt`'s | the contract itself | no, by the item's own words |
| contracts: `ContractRead.joinsRemoved` | a contract, joined to a contract | no: neither end is a person or an organisation |
| contracts: `ContractRead.parties` | the contract's party | carries no note: a yes or no of `PartyReader`, filled by substrate/organisations, which owes the note (on the page) |
| ui/subjects: Proceeding, its list, a flow's basis on the Timeline | as the three above | hands on what it is given; shows no expected meetings, and lines on a party's page are organisations' |

Rows handed over: all of them, hidden ones too. No row's sight rests on anything but documents (entities are team-wide),
so no package gives `sees`. A requirement is read in its own document (`readIn`) and seen with its clause's (`seenBy`).
