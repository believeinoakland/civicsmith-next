Unit K (flb2-k) is built and committed on claude/sm-b3-k (worktree /home/user/sm-b3-k, 4 commits on 798e8b591). Not pushed, no pull request.
Checks: `pnpm check` passed for all ten changed packages (kernel/record, passages, provenance; intake/capture, withholding; substrate/judgments, calendar, contracts, norms, time). app/plane and slice/looks were type-checked only. No blind check was made. design.md (the table of states) is beside this file.

DONE
1. kernel/record: `originalsOf(hold, bundle)` answers the digest that stands and each time an original gave way, with ground and member.
2. kernel/passages: `whenExpunged` follows files that gave way where a package states `files: true` (third table `gave_way`; `held`, `marks`, `elsewhere`, `remove` are given what went; `stays`). `readBefore` and `passageStands` are new. The five packages state `files: false`, one line each.
3. kernel/provenance: src/holding.ts alone works out whether a home holds its bytes; every reader in section 7's table asks it. Whether an emptied home refuses the bytes is one constant there (`true`), asked by `registerBytes` and `registerCheck`; no table or key rests on it.
4. 3d7khy: `tellFileGone` (provenance), called by withholding. Others that hold the same bytes are told ground and day on the three open grounds, nothing on a confidence, and never of the letter.
5. The two faults of 935, in withholding: the followed act is the first that no hold stops, else the first; and a passage taken over from a letter whose own file gave way goes by the same act.
intake/capture has no change in src, only one test expectation. withholding's three ways round provenance (remains.ts, items.ts) are taken out.

FOUND OTHERWISE THAN THE DESIGN (no change of shape)
- `REPLACED` isn't exempt from purge: RECORD_PACKAGE promises that ids a purge cleared never leave. It names no bundle column instead, as `cascades` does, so a purge of one bundle leaves it.
- `OnceExpunged` is a union on `files`, so that `false` keeps today's shapes and the five needn't bind the third table.
- `tellFileGone` is called by withholding, not by `replaceFile`: it has to keep the number, and capture's contract stays as it is.
- A letter may give way twice by different acts, so `PassageGoing` takes an optional `read` (when the passage was read there). `PASSAGE` keeps `went` and `follows`, is keyed by document, source and went, and no purge clears it. The table isn't on main, so it has no migration.

CONTRACT CHANGES, AND WHO MUST ACT (docs/engineering/slices/port/owed/flb2-k.md)
- record: `originalsOf` new; comments of `replaceOriginal`, `RECORD_PACKAGE`. Nobody.
- passages: `readBefore`, `passageStands`, `DocumentWent`, `FileWent`, `FollowsDocuments`, `FollowsFiles` new; `ExpungedTables`, `ExpungedDocument`, `OnceExpunged`, `whenExpunged` changed. The five; and slice/filings, entities, money, money-sums, norm-binding, obligations, organisations, people, ties, analysis, datasets, by name. Those eleven won't compile until each states `files`.
- provenance: `Homed.emptied` and `tellFileGone` new; comments of `Redacted`, `registerBytes`, `partsHeld`, `DocumentExpunged`, `removedElsewhere`, `removalHolders`. Nobody.
- withholding: `PassageGoing.read`, `NotExpunged`, `removePassage`. slice/filings: name `{ of, read }` for a letter filled from a letter, the same at every call.
- Sizes: record 73,021; passages about 32,800; provenance 87,355; capture 98,964; withholding 71,167.
fl23-g.md: the two rows met here are taken out, and its line on the followed act is corrected.

NOTICES: mended here nzqt6b68z, nxxtarr6c (raised while I worked; a comment). nyvvgkc2t is met in kernel/passages, but the five packages still keep what they read until unit P, so close it with P. Still open on packages this branch changes, from 935: nesz30c95, nd40xjwgh, npcgem4bx, nrpkym3q3 (met there), n66ak3ejb, njc48gssz (ask nothing).

TESTS ADDED: passages gave-way (the table of states), provenance gave-way (the table of readers), and two in withholding's passages.cases (one for each fault; the first also shows 3d7khy). record's `originalsOf` is tested through these.

FOR HARVEST MAP §6 (technical, items 208 and 243)
> **What was read out of a letter's old file goes, once a passage of an expunged document is taken from it** (`flb2-k`; `xr88q9`, `3d7khy`, `5qbxm3`). (1) All that was read from the old file goes, since nothing records which fact rests on which words; old and new are told apart by when each was made. *Tradeoff:* members read again from the copy what the old file gave. (2) It is hidden from the moment the file gives way, though a hold may keep the rows for long. (3) The letter stays a home by which its bytes are known, and counts nowhere as holding them. (4) *Reading* of `3d7khy`: whoever may act on another document that holds the same bytes is told the ground and the day, but for a confidence. (5) Of several acts in one call, the first that no hold stops is followed. (6) A passage taken over from a letter names when it was read there. *Tradeoff:* the caller keeps that time.
Other tradeoffs: a row that `stays` is added again, so it stands last in write order; the id of a purged letter stays in the record and in copies, as in the cascades.

LIMITS, FOR WHOEVER COMES NEXT
- Unit P must also compare the judged version with the live one at the write (design, section 5), or a row made during a replacement counts as read from the copy.
- A file that waits outside the record with the letter's old bytes isn't told of: 3d7khy speaks of documents.
- If a letter lost a passage by a confidence first, and later one by a court order, holders of the original bytes aren't told, since those bytes went on the confidence; `removePassage` still names them to its caller in `elsewhere`.
- Purging a letter that a passage was taken over from is why `PASSAGE` outlives a purge; no test shows that case.

QUESTIONS FOR BOB: none new. `qqwqxsgwr` had no answer when I looked. On "yes", change `EMPTIED_REFUSES` (provenance, src/holding.ts) and `homesOf` in intake/capture's src/filing.ts.
