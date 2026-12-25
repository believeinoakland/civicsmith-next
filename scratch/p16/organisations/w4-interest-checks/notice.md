What goes wrong: when two events that both concern the same entity are merged, the kept event keeps one statement of that concern alone, its own. Where its own rests on a document limited to some projects and the absorbed event's was open, whoever is outside those projects read that the absorbed event concerned the entity, and reads after the merge that the kept one concerns nothing, though they see the attestation that said so among its attestations.

What it breaks: `p80hn5` (a fact is no more hidden than the document it was read from) and `Event`, whose `concerns` are what the call may see said.

How sure: seen by running it through the contract, in a case of `substrate/interest-checks`: an event held by a limited dated fact with `concerns: [firm]`, another held by a member's testimony with the same, `mergeEvents` keeping the first; `eventOf` as an outsider then answers `concerns: []`, with both attestations' event under it.

What it does above: an interest check that matched by that concern is no longer shown to the outsider. And since `Event` names no attestation for what it concerns, as it does for a participant, `substrate/interest-checks` can only tell the latest instant that a merged event's concern may have been read by what the reader sees (`Joined` in its `src/told.ts`). Were each concern answered with the attestations that state it, that would be exact.

Who mends it: whoever next changes `substrate/time`: keep each attestation's own statement of a concern through a merge, with a case for it.
