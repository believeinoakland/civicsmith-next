# flb2-find: every place that turns on `referencesIn`, who reaches it, what it says of a kept mention

Callers that are no member: the assistant (`run`), an outside client. Member (signed in, away) and scheduler: as now.

## slice/find (`src/facts.ts`, `src/find-in.ts`)
| place | reached by | with a kept mention, before | after |
|---|---|---|---|
| `concerns` (`about:ENT`, every lane that rests on a document) | search, countMatches, countValues, tally's scope | found, counted: tells the text names it | undetermined in `about`, as is every document holding a kept text that the rest doesn't name it in |
| `-about:ENT` | the same | left out: tells it too | undetermined |
| `#concerned` (`about` present; the values of `about`) | the same; countValues | the entity is a value | open names alone; the document counts under `undetermined` too |
| `#references` of find in this (people) | findInThis | filtered already, `membersOnly` said | the same, by the one place |
| selections, standing questions, browse | members alone, or no `about` of a document | - | as now |
| people, amounts by words | `unitsNamed` | asks itself | as now |
`about` of an item or of a dimension's record is what its owner states: as now.

## slice/contradiction (`src/facts.ts` `concernsOf`)
| place | reached by | before | after |
|---|---|---|---|
| `entitiesOf` in `isOf` (about an entity) | candidates, its counts and `none`; pairsStanding, so pairsToCompare | listed, counted | not |
| `entitiesOf` in `factsOn` (`entities`) | read_candidate, candidates | named, `same` told | open names alone, `same` null, `membersOnly` |
| `joined.through` of a candidate that `same_entity` made (kept, not asked again) | read_candidate, candidates, `isOf`, candidateToActOn (recommend, fared) | the entity told | `joined` null |
| `through` given to pairsStanding | slice/contradiction-acts | passed | null, as for any joining not the call's to see |
A rule's issuer and an amount's parties are stated by a member: as now.
`words` of an amount: "~" before the digits of an approximate one.

## slice/contradiction-acts (`src/reads.ts` `concernsOf`)
| place | reached by | before | after |
|---|---|---|---|
| `judge`, `same_entity` | pairsToCompare (pairs, counts, `unstated`), pairsToJudge, proposeJudgment, askForJudgment | formed or counted | never reached: each pair is asked of `pairsStanding` first, which answers null |
| the consumer's `takeDocument` | the scheduler | whole | as now |
