V1 gap | packages/slice/inquiry/src/consumers.ts:236 (pair of staleAfter, isAffected :284); packages/slice/inquiry/src/earned.ts:215
 slice/content now puts every piece in staleAfter when a text is cleared (listening.ts:59, now===null). slice/inquiry was not brought into step: it pairs the leg with its own document at once; standsIn finds no text, so the holder is told "undetermined" with "read_again" ("Its document was read again. Take the new reading, or keep the one cited.", edge/words items.ts:333) and the leg carries the condition read_again with reading null, whose contract says "Its document was read again otherwise". Nothing was read again; adopting is refused text_waiting. The next reading comes with before null and marks the already stale piece no more, so the pairing is never compared with it: the holder who answered the notice is never told that the passage changed or is gone, and one whose reading gave the same chain was told for nothing. (By reading; reachable once intake/text clears.)
 Breaks: 0tm14p, 07z04q; LegConditionCode read_again and CitationMovedCode of slice/inquiry.
V2 gap | packages/slice/contradiction/src/deciding.ts:61-67
 evidenceRead now hands on outside and facts but for document_not_in_use tells no heldFor. eyes.thing() lets a visible document out of use through, so sayHowTheyDiffer answers the bare code; slice/inquiry (judge.ts:190-196) and slice/content's own ops tell why for the same refusal of cite. Older than the change, in the lines it rewrote.
 Breaks: b1pq6n, ktanx7; RefusedWhy.heldFor.
V3 gap | packages/slice/content/src/start.ts (op withdrawMark's guard) and src/marks.ts:236; contract.ts:204-208
 The contract says that without what makes copies each item of a copy, withdrawMark named, is a defect and throws; state.ts says each asks for it first. The op's guard whyNotUnmarked runs before copies(), and no mark can be made there, so withdrawMark answers mark_unknown; markPhoto likewise answers document_unknown for an unseen document, and the standing checks answer as if the act could be done.
 Breaks: ContentStart's promise.
V4 standard | packages/slice/content/contract.ts:438, 652
 `stale` of a piece and of an attestation is still said to mean "the document has been read otherwise since". A cleared text marks them stale with no reading since, and one read again with the same chain leaves them so. startContent's comment says the contrary.
 Breaks: xh1y8s (an item's comment states its promise, and stands on its own).
V5 standard | packages/slice/inquiry/src/tables.ts:162; src/citing.ts:114
 Comments still say that acquisition is asked to interpret and answers; the contract and the handle are intake/interpretation's now, and the package no longer depends on intake/acquisition.
 Breaks: 253mer.

After the account: none added. The worlds left with text: acquiring are one handle until the landing and type-check; the start code copies_given_in_part, the order in narrowLeg and the inner imports of the two listener cases break no promise.
