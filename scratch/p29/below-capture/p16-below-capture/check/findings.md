V1 defect packages/kernel/record/contract.ts:1149 (and src/withdraw.ts:88)
 The item is said to be only "for the package that registered the kind". `links_to` is registered by substrate/ties
 (packages/substrate/ties/src/start.ts:132; capture/review are handed it, intake/capture/contract.ts:310, intake/review/contract.ts:39),
 while the documents are intake/capture's, whose type the target must be. So no package satisfies both conditions, and the
 only intended caller breaks the contract. The code doesn't hold the rule or say so: withdraw.ts:88 asks only that the kind
 is registered by anybody. Probe: a kind registered by the terms package is withdrawn by the notes package, accepted.
 Breaks: task (a) "say who may call it"; ngswt7a4y; xh1y8s.
V2 gap packages/kernel/record/src/withdraw.ts:33-56
 Maker is judged for all edges of kind+target together, severed ones included. (i) member writes, member severs, system
 links anew: the live edge is the machine's, yet stays (probe). (ii) a machine's edge beside a member's stays too (probe).
 (i) is what intake/capture's setDocumentEdge writes (w4-capture src/record.ts:120-143). Limiting then refused
 restriction_cited by a link the system wrote. Breaks contract.ts:1140-1147, 72kdx3, ngswt7a4y.
V3 gap packages/kernel/record/contract.ts:988-990 (src/expunge.ts:56,85)
 EditionsStand now says unlawful_to_hold destroys "one document alone" there; expungeHistory accepts that ground for
 `versions: "every"` of a published bundle, and only the court order's extent is said to be the owner's to judge.
 Breaks mtb4xp, 7jqj2r. Also an item the task didn't name.
V4 standard packages/kernel/provenance/contract.ts:532 (Receipt)
 Still says a page's part has "its page's fetch"; chain.ts:315-319 now leaves out varied.
V5 standard packages/kernel/record/src/own-checks.ts:422
 OWN_WRITE's comment names a state change or re-evaluation alone; prepareOwnWrite now serves the withdrawal too.
(b): no broken promise found in cutReceiptAddress.
