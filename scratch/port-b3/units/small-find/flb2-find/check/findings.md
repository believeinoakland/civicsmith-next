# Findings on ec28c2596 (by reading; one probe of found/query's conditionFits/conditionStands on `about`: only `=` and `present` fit it, both undetermined of a kept document)

V1 gap packages/slice/contradiction/src/candidate.ts:209-219 (shown by src/reading.ts:161-168)
To the assistant a machine-raised candidate over two passages, joined by `same_entity` through a mention that only a kept text holds, is given `joined: null` beside `raised.by: "machine"`. A member's own candidate has `by: "member"`, and the machine always records a joining, so the null says that something is held back. In a document with a kept text, where both sides are passages, that is a kept mention, a question the caller can't see, or a mention since disputed or stale. `facts.entities` of the same answer names whom the open document names and says `membersOnly` of the other, so with one name there the kept text is all but said to name that one. Were nobody named, there would be no such candidate. Nothing says of the document alone that its joining may be left out, as `membersOnly` does of `entities`. Breaks 5cajqx, 8vc2p7.

V2 gap packages/slice/contradiction-acts/src/judging.ts:130-145
`askForJudgments` judges the pairs under the member's sight and puts them in the request as they are, `{ key: "same_entity", a, b }`. Handed to the assistant, the request tells it that the two documents name one entity, though only a kept text does; `pairsToJudge` then gives it `null` and `proposeJudgment` `pair_unformed`, which confirms that the joining is what is kept. The request can also never be answered by the assistant, and the member is told nothing. The contract (JUDGMENT_WORK, askForJudgments) says neither. Breaks 5cajqx, 8vc2p7. (From the contracts of kernel/work and this package; not run.)

V3 gap packages/slice/contradiction-acts/contract.ts:306-309 (and KeyReport, 266-283)
`pairsToCompare` promises "The same record and the same sight give the same pairs", and `nothing_to_join` "the record holds nothing of the kind to bring together". An assistant carries its member's sight and now gets fewer pairs, and `nothing_to_join` where the member gets a pair (the new case in test/workers/pairing.cases.ts shows it). Only the text told to a model (src/model-uses.ts:64) says so; the item other packages read does not. Breaks xh1y8s and that promise.

No fault found in: slice/find (about =, present, excluded, counted; people in "find in this"; tally, selections, positions, a member away); pairsStanding, pairs and counts; candidates by entity; the digits with ~; Workers safety.

# From the account

A1 gap packages/slice/contradiction-acts/src/recommendations.ts:114 (the account's decision 5, the page's third tradeoff)
Since `joined` is now null to the assistant for a candidate that only a kept text joins, `isTested` is asked with the key `null` where the candidate was raised by `same_entity`. `JudgeUntested` promises that nothing is held of an AI that has not passed "for this key": an AI that passed where no key joined and failed for `same_entity` has its recommendation held and shown to members, and one the other way round is refused. Latent while `RESPECTS_NAMED_MIN` is null, when none passes. Neither contract says it. Breaks that promise, nyh9e4 and 74sanv.
