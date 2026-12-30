# H2: slice/publication, slice/case-document, slice/case-facts, slice/case-judging (changed parts), tools/world-published, tools/world-docket

H2-1 | gap | packages/slice/case-document/src/words.ts:61-62 (`copy.covered.home_address`)
"A case does not publish where a person lives." was reworded here by cutting "unless it says that it does and why". What is left is not what the rule says, and it is part of signed text. Only the house number, unit and street are covered; the town, ZIP code and neighborhood stay visible in the very copy the sentence stands beside, and item 756 says a case that turns on where somebody lives shows those. It should deny only the house number and street.
Source: canon vdyj3p, vkn739; docs/harvest/rulings/756.md (tradeoff); HomeDetail in slice/case-facts/contract.ts:519-522.

H2-2 | gap | packages/slice/publication/contract.ts:28-29 with :957-965 (`casesResting`) and :1037-1046 (`publishedPlaces`)
The head used to list these two among the reads never shown to a reader as they stand. The list is replaced by "One whose comment says that it is internal", and neither comment says so, so both now read as public. `casesResting` tells of a document's id which cases' docket entries bring it or its bytes, which `whereStands` (:733) and public-docket's head say no reader is told; `publishedPlaces` gives what `placesCarrying`, marked Internal, gives. (The other names of the old list give only what is public.)
Source: xh1y8s; contract.ts:733; slice/public-docket/contract.ts head, "What no signature covers".

H2-3 | standard | packages/slice/public-docket/contract.ts:1003-1009, src/standing.ts:24 (`deletionsOf`)
publication was its only user (standing.ts, judge.ts on main) and calls it no more: what was taken is asked of TAKEN, stamps of `editionStanding`. No source calls it; only tests do. Its comment still promises "Every read of an edition asks this first", which no read does.
Source: the task ("a type or arm that nothing reads any longer"); 2nzkzj; the contract's own comment.

H2-4 | standard | packages/slice/publication/src/dropping.ts:27
"The ground on which something was deleted, as the store keeps it on each tombstone": publication left tombstones only by expunging an edition's texts, which is gone. The ground now goes to `deletePublishedFile` alone, whose contract keeps no tombstone. The comment speaks of what went.
Source: court-orders.md / the task (no comment of what went); 253mer.

Probes run: a case document with `leftVisible` ([] or filled), `previous.deletedBy`, or a `withheldBy` is refused case_malformed; a docket entry `court_order`, `deletion`, or a deletion on ground `court_order` is refused entry_malformed.
