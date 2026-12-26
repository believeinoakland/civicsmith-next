# w10-docket-contracts: account

**Done.** Three papers and the unit's page, committed on claude/w10-docket-contracts, not pushed; no package touched, no test run. Base main 6292a6ffb (slice/docket's contract there last changed by 9437adc68); sources b7a0c4d63 (docket) and 6dda75095 (signing), by their contracts alone. Files:
- /home/user/w10-docket-contracts/docs/engineering/slices/splits/contracts/slice-docket.ts, slice-docket-inbox.ts, slice-docket-signing.ts (same folder)
- /home/user/w10-docket-contracts/docs/engineering/slices/port/owed/w10-docket-contracts.md

**Sizes, formatted / bound (bound = really bound by script and formatted):** docket 87,766 / 89,655; inbox 31,544 / 32,950; signing 87,922 / 89,555. Docket and signing are within 500 bytes of the 90,000 line: a mend that adds has to take away, or cut. First cuts named in the page: signing, letting in again with the numbers (6 KB); docket, who has standing (3.4 KB). Two checkers each: docket parts at "a filing as members see it", signing at "placing it in public".
**Checks:** the script (build.mjs in the scratch folder /tmp/claude-0/s/952222146101/scratchpad/wave10-contracts/w10-docket-contracts) shows each source item in exactly one paper or listed as gone, and each edit found once; tsc over the three with every paper on main and the packages' contracts: no error in them.

**Items.** Docket: 87 kept from the source (one of them private), 12 new. Inbox: 22 moved, RegistrationRefused, 10 new. Signing: 70 kept, 5 new. 104 read as they did. Gone: FilingRests (divided), grantEnded (endOfGrant), signing's DeletionGround and AlreadyDeleted (slice/public-docket's).
- New in docket: FilingToMake, NotFiled, FilingForeseen, foreseeFiling, FilingOutline, judgeOutline, filingOfItem (user: docket-inbox; foreseeFiling also slice/action, slice/plans); FilingExpunged, FilingExpungedRegistered, registerFilingExpunged (docket-inbox); ResponseTold (docket-inbox, edge/words); pressureOf (slice/litigation-holds). fileFor changed: takes what was foreseen.
- New in inbox: fileSubmission, DocketInboxPlace, expungeFromDocketInbox, docketInboxExpungedUnderHold with its position, and package, readings, handle, start.
- New in signing: undisclosedOf (slice/reevaluation), settleCaseNumbers, settleFindingNumbers, NumbersSaid, numbersSaid. Rewritten: DeletedWhat, DeletionAsked, DeletionTold, deleteForCause, letMaterialIn, NotRefused, both starts, CopyNotFitting (docket).
- Renamed, since other contracts use the name for something else, and main has none of them: PrintedDetails to HomeDetailsPrinted, Weighed to WeighedToPublish, NotPublished to PublishBar, CopyTold to CarriedCopyTold.

**Notices taken on paper** (closed by the code's pull request): nrfdfpwrn n74nm8zmk naw8jef0m nv5nq3h98 ng6t9m0y6 nw64wzkr0 nc2c5ew9c nmkxs8sep n0hpsbvde nyfgf1s8y ng4reptpa n94a77hjq ng4vytzhb n6qvcnjc7 ngn8kckds nk6kedcxf ntsgh90b4 nc11kfe82 nvctm8q8h n5cqa3wqb nab5ntm9r ne7b6y98g nj9dh2yzk n5e0wt0r1. None raised.

**Technical decisions, with the tradeoff**
1. fileFor takes a filing foreseen, one way in for everybody. *Against:* a caller must ask before its transaction.
2. judgeOutline beside foreseeFiling, as a suggestion states too little to be judged whole. *Against:* one promise more.
3. A withdrawn response is a state of its own (withdrawal_listed) with its day; the day before that is asked, never kept. *Against:* an earlier withdrawal recorded between signing and placing means signing again.
4. What a sender takes back before anyone files it is filed all the same and the withdrawal recorded, since 39yen6 has the docket say so and an arrival exists only once there is a document. *Against:* two acts by a member.
5. An arrival of which it can't be told whether a copy's original came by it is taken as the member names it (intake/sources' later promise), where the branch refused it. *Against:* it rests on the member's word.
6. deleteForCause: attested, never undone (21ce86); an act has one rung.
7. Deletions under a hold are told by slice/publication's feed alone. *Against:* it names the key and not the member; placings has the member.
8. A case whose numbers aren't compared is owed in docketOwes and a To-do. *Against:* one item for each case after a copy is put back.
9. whole, quotedIn: for an edition what a later one could bring again is told as far as the order names no part of it; quotedIn became ownWords, for a document.
10. The docket has no consumer and no item. tools/world-docket holds what stands beneath the docket, so all three can use it. *Against:* one more package.

**What the code must know:** two pull requests. (1) Before it: docket-inbox passing on its items, slice/docket's world, ui/published, app/plane, tools/world-docket. (2) The three pieces, app/plane, edge/words. No user after it. Only slice/docket's own world starts the docket today. Second handles: none in a package with code; contracts alone: case-preparation (docketSigning), reevaluation (signing and docket), litigation-holds (docket and three feeds). Order after waves 5, 7, 8, 9. ORDER.md's "1 + 3 + 1" stays, but its last job comes first. By piece, and where the writing parts in two: the page, "Owes".

**For Bob:** nothing new. q7tgj9am9, q9v5vr4zg and qpbfggyy6 stand open and are followed as decided there. That the docket says nothing when somebody without standing takes a response back follows from 39yen6 ("owed to the docket"). For the coordinator: what changes in ORDER.md, README.md and docket.md stands in the page, "Owed by others".

**Not done, for the checker to weigh:** I did not read BUILDERS.md, the coding and test standards (8d8r8x, sb2bzx), tools/template's README, nor the papers of capture, review, withholding, content and contradiction whole, only the items used; of the docket's and signing's own papers I reread the changed parts after the last build and not every unchanged line. Whether the packages above are served by the new signatures was judged from the designs' lines on the docket, not by type-checking them.
