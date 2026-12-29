V1 defect meetings.ts:219-248 nameMeetings never arms the alarm (no `arm` anywhere in src); probe: alarm null after naming, consumer never wakes. 9pt351.
V2 defect acts.ts:96-108 unlink during an address/question answer being carried out: link taken, owner stops watch, answer lost, answerRun throws "a link just answered is not seen" (acts.ts:175). Probe B.
V3 defect acts.ts:134-169 / 96-105 answers read before the transaction, never re-read: two answers at once -> second throws statement_refused (PK of answer), probe H (follow keep), I (duty); unlink after answered succeeds, probe J: answered link taken back.
V4 defect marked.ts:119-127 source going back to a version held between (A,B,C,B) told as B's first entry, new change told to nobody; going back to the marked one itself: every item vanishes and nothing told. Probe C.
V5 defect marked.ts:166-169 named_in dated by strongest resolution's `at`; a document that named the entity before the mark raises "named_in" when a stronger resolution comes. Probe D.
V6 defect flags.ts:151-155 follow (any bundle) of no project: hold asked of the bundle alone; confidential expunging accepted under a hold elsewhere. Probe E. 5qbxm3, contract 539-541.
V7 gap links.ts askedOf/shownLink `asked` null for viewers who aren't administrators while administrators are asked (they see discoverable projects, cpep47); an administrator who linked and left the project is passed over for owners.
V8 gap watched.ts:44-58, links.ts:139-153 a duty or address hidden from the linker for its document: seenBy says seen; linker "asked", owners never, question stuck.
V9 gap told.ts:85 item key unsalted sha256(member, item): guessable, comment says it tells neither.
