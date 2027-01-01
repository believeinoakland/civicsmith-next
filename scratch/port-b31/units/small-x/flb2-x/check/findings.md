V1 defect packages/substrate/entities/src/reads.ts:106 (since = namedSince(read, reports, entity, documents)), :122-138.
`concerns` gives a non-member, for a document answered by a weaker free resolution, a `since` worked out over every resolution of the document to the entity, the kept ones included: namedSince's statement has no filter by keptOf. Kept reference resolved day 1, free one day 2: the assistant is answered strongest.at = day 2, since = day 1, the instant the kept reference was resolved. If the free one is reported wrong, a kept one that isn't also decides the instant. Read in the code, not run.
Breaks: contract head rule (a kept reference is given, "with its resolution", to nobody but a member); 8vc2p7; 5cajqx.

V2 gap packages/substrate/entities/src/reads.ts:186-222 (namingDocumentsRun), contract.ts namingDocuments.
`documents_naming`, open to the assistant, never asks keptIn. It matches an entity's aliases against text_fold/name_fold of every reference, kept ones too, and answers the document. So a call that may not read a kept text is told that the text prints one of the aliases it can read by readEntity, with no membersOnly; and a document wholly kept, which concerns leaves out "naming nothing", is named here. findInThis tells a non-member no match in such a text. The contract doesn't say it either way.
Breaks: 5cajqx, 8vc2p7; contract head rule.

A1 gap packages/substrate/entities/src/neighbours.ts (resolvesCount, resolves; from the account: "the walk of relationships still tells that a document names an entity").
The read for traversal gives a non-member the `resolves_to` hop, with its grade, of a document whose only resolution to the entity stands in a kept text, and that resolution's grade where a weaker free one is held. concerns withholds exactly those two facts. Neither the contract's head rule nor its comments says that the walk leaves nothing out.
Breaks: contract head rule, 8vc2p7.
