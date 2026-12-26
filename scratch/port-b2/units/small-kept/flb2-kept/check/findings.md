# Check of flb2-kept: findings from the sources alone

V1 (defect) packages/substrate/money/src/facts.ts:200, src/reads.ts:252 (sideLabel), src/find.ts:101,151,186-191. The words of a party as its source wrote them (Party.asWritten), what was bought (buys.what), the fiscal label and the figure as printed go to the assistant in readFact, moneyOf, factLabelsOf, openMoneyProposals and the search, for a fact read from a kept passage or a row of a kept table (written by writeFactsFromTable straight from the cells); nothing asks the keptFrom slot, which the same package now has and asks for the standing's words alone. A search matches on them too, so a guess can be tried. Breaks 5cajqx, keptFrom's contract ("whatever read"); the task names "a name as read, a figure as printed".

V2 (gap) packages/substrate/analysis/src/kept.ts:51-54. Of a table kept from the call, results.figures keeps `span` (first and last day read from the rows' period cells) and `unplaced`. The contract's rule says that only the result, how many and how settled are told, and "of a table so kept it gives nothing else".

V3 (gap) packages/substrate/analysis/src/kept.ts:44-49. Of a cited figure in a kept place `says` is null, but the same answer tells its period and standing in results.figures[].listed (inputs.ts:201-208), and span. Contract: "of a cited figure, not what else was read there (`says`)".

V4 (gap) packages/substrate/analysis/src/kept.ts:54. The recipe is left out "since it names the table's columns and may name what stands in them", but resultKey, the unsalted hash of recipe, input fingerprints and method (found/calc resultKey), is given with the fingerprints and method, so a guessed recipe with its column names and cell values can be confirmed.

V5 (defect) packages/slice/registers/src/reading.ts:69-72. readRow refuses as not_a_session when the latest and every version on this page is kept, though later pages hold versions that are not. Row with versions [kept, open], limit 1: refused, no `next`, so the open version can't be reached. Contract: a version kept "has none, and where each is so the row is refused".

V6 (gap) packages/substrate/people/contract.ts:361 (personFactsOf). PersonFact.value, "as the document states it", goes to the assistant with its passage and nothing asks keptFrom. A further reader beyond the six.

V7 (standard) packages/substrate/money/src/model-uses.ts:47-60,115; ties model-uses.ts asserted_connections. An answer may carry membersOnly with null words or references, and the assistant isn't told what that means, as it is for the other ops changed.

V8 (standard) CLAUDE.md of the changed packages no longer true: substrate/money and substrate/ties list their slots without registerKeptReader ("Three slots"); substrate/analysis names neither keptFrom nor the rule; slice/registers and slice/sweeps list their dependencies without intake/text, now a runtime dependency. tools/template/README.md, "CLAUDE.md of a package".

From the account:
A1 (gap) packages/substrate/ties/src/kept.ts:32-40, told as a tradeoff. connectionsOf gives the assistant a connection through an entity whose only mention in a document is in the kept text: that the text names the entity is told by document, entity and grade, though the reference is left out, and substrate/entities withholds exactly that on claude/sm-b2-x (concerns, namingDocuments; "or with whether or how many there are"). 5cajqx.
