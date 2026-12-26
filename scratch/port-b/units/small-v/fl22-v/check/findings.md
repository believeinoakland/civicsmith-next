# Findings of the blind check, fl22-v (HEAD f995c4203)

V1 defect. packages/intake/interpretation/src/states.ts:51 (dataOf), :105 (standingOfData), statesOfData, statesOfDocuments, laterAmong.
They answer `StandingTold` with `quote` and `place`, the document's own words, whatever the call; no `keptFrom`, and neither contract nor comments leave the asking to the user. It is the same stated reading that `statedReadings` now withholds. It reaches the assistant by search/browse/findInThis (slice/find/src/facts.ts:124,180: `documents[].data.standing` and `brought` with the later documents' words), by readCandidate/candidates of slice/contradiction (src/shown.ts:97,102 `standing.words`), and by requestCapture's `heldLater` (app/plane compose.ts:1166, asked as the member away, so even keptFrom with that context would not withhold). CLAUDE.md of the package says every read there asks `kept.ts`. No notice is open on it. Breaks 5cajqx, and the contract's own rule "what is kept inside the team". Of the same sort: `FactStanding.words` of substrate/money (readFact, moneyOf, factsFromPassage), also with no notice.

V2 defect. packages/intake/interpretation/src/saying.ts:77 and :191.
A thing is judged by `places` alone, which is where its KEY stood. The readers of agendas and minutes take the label, subject, from, item, outcome and movers from other lines (up to the next file number). Probe check/agenda-probe.mjs: subject on paragraph 2, key on paragraph 5: label "THE KEPT WORDS OF THE STANDARD", places [5]. With paragraph 2 kept, contentOf gives the assistant the kept words as label and fact, and documentsNaming finds the document by them. Breaks 5cajqx; contract: "leaves out what holds such words, by the place of the words it would give".

V3 defect. packages/slice/determinations/src/reading.ts:111 with norms.ts textKept / eyes.ts constructor.
A row is hidden from the assistant only where the norm the determination NAMES is itself a kept standard. Where the document of a row of a free norm (or of a piece of `did`) holds the text of another norm that is kept, the bundle leaves the note out, but readDetermination gives that same note to the assistant (the package's own case: "On the policy." once Harbour Code 3 is declared on free.document; it asserts only ann's page). Two rules on one note. Breaks 5cajqx and "one rule, in one place, that every reader asks".

V4 defect. packages/slice/determinations/src/bundles.ts:179.
Asks `keptTexts` of substrate/norms and not `keptFrom`, so it knows a document by its id alone. A row whose `did` piece or `requires` is in another document of the same bytes keeps its note in the bundle, and so in readBundle and search. keptTexts' contract: "another of the same bytes holds the same text, and keptFrom sets the two together". Breaks 5cajqx, keptFrom's contract, and the one-rule instruction.

V5 gap. packages/intake/interpretation/src/saying.ts:249.
A document whose only naming is kept adds to `passed`, so 2,000 such make an answer stop short with a `next` and no items. Contract of documentsNaming: what the call may not see never makes it stop short, and no answer says that a kept name stands there. Breaks m3nb22, 8vc2p7.

V6 gap. packages/intake/interpretation/src/proposals.ts:95,108.
isAsked matches request and document alone: neither the part nor what was sought, nor whether the request still waits. A run holding a request for names in a free part can send names, tables or cleaned text at any kept place and learn by each refusal whether guessed words stand there. Contract of proposeReading: only what answers the member's request.

V7 gap. packages/substrate/datasets/src/datasets.ts:462 (isTableKept) with said.ts dataOf.
readTable, tablesHeld and tableWhole answer `standing.words`, a quote from the passage's document, which may be another document than the table's (a covering letter). Only the table's own places are asked, so a quote from a kept text goes to the assistant. Breaks 5cajqx.

V8 gap. packages/substrate/datasets/src/handle.ts:44.
rosterSource passes over a kept roster in silence, so staffingAt answers the assistant as if there were no such roster; neither RosterAnswer nor the item's comment says so. Breaks "never by an answer that looks whole" (task), q12cj6 (an overlap read says so).

## From the account (read after the above was written)

V1, V3, V4, V6, V7 and V8 are named there as decisions (5, 8, "asks the holder beneath it", 2, 5) or as owed (V8: notice n6zrg9fhd); each still lets a promise fail. V2, V5 and the money standing words are not named.

A1 gap. account.md, "judged by reasoning, not by a rule in the code": compareVersions and portalEntries of slice/follow-readings, and the row reads of slice/registers, give the cells or words of captured documents to the assistant with no `keptFrom`, and no notice was raised. Nothing in substrate/norms stops a kept standard being declared from such a document. keptFrom's contract: every package that gives a call words of a document, by whatever read, asks it.
