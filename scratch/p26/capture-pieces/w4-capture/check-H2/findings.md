# H2, blind findings (HEAD ede66ce43; paths under packages/intake/capture)

H2-1 defect — src/grade.ts:80-83 (isReceiptSeen), used by gradeOf, observationsOf (src/ways.ts:95-97), transportOf (src/ways.ts:80), documentsSeen.
A document that is open to the team, one of whose arrivals was cut from an archive limited to a project kept away from the caller (Sight.keptAway), hides that arrival. kernel/provenance shows its receipt to that caller: `Unpacked` says "Opening the file's document to the team later opens those facts too, to every caller". Probe: F (own C, cut at B) opened; archive limited to [TIPS, MINE]; caller kept away from MINE: gradeOf C, observationsOf none, while receiptsOf answers both receipts. A caller in neither project with no keptAway gets B. So the grade is not the strongest of the receipts the call may see, and changes with keptAway where provenance's answer doesn't. The rule should hold only while the document itself is limited. (test/workers/removed.cases.ts:300 asserts the present behaviour.)
Source: contract gradeOf ("computed from the receipts the call may see"), observationsOf, transportOf; canon h8jsex; kernel/provenance Unpacked.

H2-2 defect — src/brought.ts:24-47 (documentCourse).
documentCourse applies seesDocument alone and gives every `graded` row, by an arrival that every other answer hides from the call too. Same probe: the kept-away caller gets grade C and no observation, and a course that says graded B by second_sighting with the hidden arrival's instant. The course so tells of the hidden arrival by a time and a letter, and contradicts the note. Goes with H2-1: whichever rule stands, both must follow it.
Source: contract documentCourse ("answered under the call's sight"); state.ts:44; canon m3nb22.

H2-3 defect — src/ways.ts:34-47 (untoldOf), src/forgetting.ts:47-58 (keepForOthers).
Archive E holds archive D holds file F, all open. D is expunged. Then a limited archive T brings E's bytes once more. arrivalsUntold(E) = [T]; arrivalsUntold(F) = []. The walk goes up by the rows of D, which are gone, and nothing kept that F was cut from E. T brought in an archive F was cut from, so F's untold ways must name it; whoever takes F's arrivals for all the ways its bytes came is misled. Only sources known before the expunging are carried over. Probed.
Source: contract arrivalsUntold ("an archive it was cut from, at any depth, is named as well").

H2-4 defect — src/filing.ts:170-181 (asOf), told by arrivalsOf (src/ways.ts:17-25), read by src/cutting.ts:59,116.
A register_part kept from a document of the record that was fetched signed in is stated signedIn false, since its own `fetch` is null. An unpacked file asks its source; this one doesn't. The part keeps the file's address. Probe: ann fetches filings.csv?q=smith signed in; bo keeps a part of that document; ann cuts her address back: the part's arrival keeps the whole address, and she is told wholeElsewhere true, as if a public capture kept it.
Source: contract Arrived.signedIn ("whether it came signed in, null where that cannot be told"); canon pv4be6 ("every place that kept the address for an arrival that was the member's own or came signed in").

H2-5 defect — src/filing.ts:411-414 (newestAt), src/ways.ts:120-122 (documentsAt).
A source cited and not captured (fileCitation with an address) stands in arrivalsAt, so Captured.earlier of the first real capture of that address names the citation, which holds no bytes, as the version before it; documentsAt lists it too, though heldAt, whose order and content it says it follows, answers only documents with a capture. addressServings leaves it out, and "by it alone are versions told". Probed.
Source: contract Captured.earlier, addressServings, documentsAt; canon 78jct7 ("the documents captured at one address are its versions").

H2-6 gap — src/filing.ts:491-514 (sightAgain), src/brought.ts:24-47.
A second sighting that betters an archive's letter betters that of each file cut from it, and the file's course has no `graded` row, nor is the file told as changed or due. Probe: archive C then B: file's grade is B, its course says captured C alone. The contract names only a paid mark as a change with no date.
Source: contract DocumentCourse (`graded`, "that its letter became another"); canon 5amcbs.

H2-7 gap — src/facts.ts:99-100 (useJudged).
whyOutOfUse is asked of the document's own capture; its contract is for a page's part or a waiting copy, and says "Of a document's own capture the record says it". The answer is the same only while the root registers one reader with both. Either intake/captured-files' comment must allow this use, or the record must offer it without a call.
Source: intake/captured-files whyOutOfUse, registerFileUse; contract useJudged ("asked of the record").

H2-8 gap (found by the earlier readings; the like is here) — src/arrivals.ts:187-191 (cutFromCopy), src/state.ts:18-19, src/tables.ts:48-49.
After a purge of one archive, Arrived.fromCopy of a file cut from it falls back to what it was at the filing: one that had turned false, since somebody had sent the archive too, reads true again. The contract says it "may turn to false and never back", and says nothing of a purge. arrivalsUntold likewise loses the ways that archive had. By reading; a purge of one bundle is made by the store alone (`purge`, form bundle).
Source: contract Arrived.fromCopy, arrivalsUntold.

---- from the builder's account ----

H2-A1 gap — src/filing.ts:213-222 (recordArrival, `said_unchanged`).
The account says fileUnchanged writes no receipt. The contract gives a second sighting a receipt of its own where something else was stated than before (another member, another directing act), and has fileUnchanged record "as fileDocument does". So who asked, under what act and what was observed stand in the arrival row alone: receiptsOf has no trace of the answer and transportOf leaves its fetch out. The reason given (an https answer would lift a copy that came unprotected) is a real cost, but the contract doesn't allow the exception. Settle it in the comments of observationsOf and fileUnchanged, or write the receipt.
Source: contract observationsOf, fileUnchanged, fileDocument; canon jv4qyf, tkead5.

The account's other points on this part: useJudged is H2-7. Nothing in the account or the page tells of H2-1 to H2-6.
