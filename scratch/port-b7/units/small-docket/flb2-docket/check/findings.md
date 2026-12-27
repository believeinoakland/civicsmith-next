V1 | defect | packages/slice/case-checks/src/unfree.ts:240-263 (class Texts), 206-227 (lastUnfree)
A member's word is held only against the standards still held. `lastUnfree` takes the newest `at` of the unfree standards that `normsOfKinds` lists, and an expunged one is not listed; where none is left it answers `declared: null` and any word holds, however old. Standard S1, a word "none" on a scan or e-mail, then sold standard S2 declared: the word lapses and the file is wanted. S2 is expunged: the old word holds again, though nobody has looked since S2 was declared. A file with a whole copy of S2 then goes out in a case and on a docket with no word. In a case the wish `sold_text_check` vanishes. With S2 the only standard, a word from before it answers for good.
Breaks: `Wanted.sold_text_check` of slice/case-checks ("where the team holds or held such a standard, and again once another is declared"); z2ae71, 86xy7f, 8ghvb1.

V2 | defect | packages/slice/case-checks/src/unfree.ts:178-187 (holdsFiles)
Every link with partition `undetermined` counts as a file held. Probes with the readers: a Word file with a link to a bookmark that is gone gives `undetermined/place-absent`; a PDF with a link to a missing named destination `named-dest-unresolved`; one with a link to another PDF `unsupported-action GoToR`. None of them has a file in it. `BesideItem.why` carries the reason and isn't asked. All such files, fully read, wait for a member in every case and docket of a team that holds a sold standard, and a plain response with one can't go as sent.
Breaks: `Wanted.sold_text_check` and `standard_not_looked_for` ("whose words aren't all read, or which has others in it"); 86xy7f ("goes as they sent it"; a member looks where it can't be told).

V3 | gap | packages/slice/case-checks/src/unfree.ts:165-187 (HOLDS_NO_FILE, holdsFiles)
Files within a file go with no word where the readers don't list them. Probed: a PDF whose embedded file is reached by the catalog's `/AF` alone, and a PDF with a ZIP joined to its end: readPdf gives no link, no active part and no note, and the format is `pdf`, so `holdsFiles` is false. A `rich-media` part is listed and not counted (FILES_WITHIN has two kinds). By reading only: a web page is taken to be able to hold no file, though a `data:` address may hold a PDF, and XML likewise (a flat office file has its objects within).
Breaks: 86xy7f ("in it, or attached"; "where Civicsmith can't tell ... a member looks"), 8ghvb1, and the comment "holds no other".

V4 | gap | packages/slice/renditions/src/tables.ts:54, src/readings.ts:11
`sold_text_word.capture` is the digest of a captured file and is exported, but its table's reading is SAYS_NOTHING, which kernel/store gives for "a table whose rows name no file, text or history". substrate/analysis and substrate/datasets name such a digest. An export's check is not told of it.
Breaks: `SAYS_NOTHING` of kernel/store; j69h1r.

V5 | standard | packages/slice/case-evidence/contract.ts:404
`materialBehind` still says it is for `heldToPassages` of slice/case-checks, "asked of a document in no case". That item was removed by this change; nothing of the name exists. The user is the reader of `registerSoldTexts`.
Breaks: xh1y8s (a contract item's comment is what a user relies on), 253mer.

V6 | standard | packages/substrate/norms/contract.ts (NormKind 185, RoleClaim 235, inForce 1250, versionInForce 1277, withdrawFact 1345, BesideHold 1623)
Promises of items the task doesn't name were cut: that a version or overriding norm the call may not see "is neither read, applied nor named" by `inForce` (stated nowhere else in the contract; `NormUnknown` speaks of the norm asked for); that only the claiming layer's acts write relations of a role; that BesideHold is held by that package alone; that a contracts source is no kind of norm.
Breaks: xh1y8s; the task's rule 3 (change only the items named, keep the words of the others).

From the account:

A1 | gap | packages/slice/case-checks/src/unfree.ts:267-272 (isSaidHeld), 310-330 (known); decided in port/owed/flb2-docket.md
A member's word `quoted` on a file whose words are all read is dropped. `untold` lists nothing then, and only `whole` counts beyond it. An outcome, a disclosure, an owner's own document or a case's document of which a member who opened it says that a part of a sold standard is in it goes out whole, and nothing tells the member that the word had no effect, though the act's words say that by it a case or a docket "holds it back". The norms' likeness misses anything under about two fifths of the standard's runs, so the machine's silence isn't knowledge that nothing is there.
Breaks: z2ae71 (no more than the passages a finding relies on).

The rest of the account's tradeoffs were judged and hold. Its saying that each sentence cut from norms' contract stands in another comment is not so of `inForce` (V6). The notice on `materialBehind` leaves V5 standing once this merges.
