w9-case-drafts-contracts: done, committed on claude/w9-case-drafts-contracts (/home/user/w9-case-drafts-contracts), not pushed, no pull request. Documents alone, nothing under packages/, nothing to check or test.

FILES
- /home/user/w9-case-drafts-contracts/docs/engineering/slices/splits/contracts/slice-case-drafts.ts: 71,839 bytes formatted, 73,870 bound
- /home/user/w9-case-drafts-contracts/docs/engineering/slices/splits/contracts/slice-review-copies.ts: 70,951 formatted, 72,625 bound. One checker each; no further cut.
- /home/user/w9-case-drafts-contracts/docs/engineering/slices/port/owed/w9-case-drafts-contracts.md: the unit's page (Met, Owed by others, Owes, For the canon, Must act).
- Scripts and source in /tmp/claude-0/s/952222146101/scratchpad/wave9-contracts/w9-case-drafts-contracts: build.mjs makes both papers from source.ts (main at b3c9136ff, after #592), head-*.txt, new-*.txt and its own list of edits; tsc.mjs type-checks. To mend a paper, change those and run `node build.mjs`.

SOURCE. 165 items on main, 165 in the drawing's list, none missing or twice; each in exactly one paper (93 and 72). 120 unchanged but for how a constant is declared, 45 changed (changed.txt, each with its reason). Type-checked with the papers of waves 4 to 8, case-preparation (its test of types too), case-signing, action, projects, filings, ui/published: no error in either paper or in these users. In edge/words link_unknown leaves the old package's codes, as the page says.

NEW, case-drafts (users: review-copies; the root for none): CopyKeeper, registerCopyKeeper, CopyKeeperRegistered, DraftAt, LinksEnd (the slot); DraftHeld, DraftChange, draftReached, draftHeld, draftNaming, draftsStating, JoinedCopy, copyJoined, WordsPlace, takeOutWords, textKept. EditRefused exported. NothingThere and ChangedFirst stay here, against the drawing. Consumer kept-versions.
NEW, review-copies: its declaration, readings, handle, start, reviewCopiesRebuild; WordsCovered, COVER_MARK, StatementCovered; copiesResting; DraftComposer.mayShow; MissingCheck not_publishable; GrantEnded copy_put_back; over in draftsExpungedUnderHold; file format /2.
CHANGED with users outside: readDraft answers `before` (item 606); ReviewCopy has `covered` (edge/words, ui/published); sendReading refuses statement_covered; draftFor, statementFacts, registerDraftComposer and draftsExpungedUnderHold take ReviewCopies.

NOTICES met in the words, closed by the code's pull request: np65r1p8t, ny036h6wr, ndgrh5hw6; shown to ask nothing: n85qy7cwj, nhaf189te. None raised: the two faults met are of this family and mended in the words: links shown as live in a copy put back; recording an acknowledgment of an earlier statement wasn't noted as work.

DECIDED, with tradeoffs
- The slot keeps the five questions; `links` also answers the name on the link by which the last change came, and `evidence` can ask without drawing. Else a reader's name would have two holders, and setDraftCase to the same case could not say whether evidence stands.
- Two promises down that the drawing lacked: draftNaming (one statement whatever the answer, for the reader's door) and draftsStating. The door's work becomes three statements in turn in place of two.
- One thing that may be shown no longer hides all of the evidence, as on main: simple and safe, but an editor must draw again. The draft's own words are covered sentence by sentence.
- takeOutWords doesn't call the slot to take evidence away: the caller holds the evidence and clears it. One commit, no circle.
- `over` is always the project, since kernel/store asks a hold of one bundle, and a hold on any case of it answers for it.
- draftsWorkedAfter and draftsResting stay on CaseDrafts, so the root's use of them doesn't change.

FOR WHOEVER MOVES THE CODE
- One pull request, main whole after it: slice/case-drafts, slice/review-copies, app/plane, edge/words, ui/published. No job for users before or after. It can't be parted: the 72 items go up.
- Beneath it first: wave 5's publication family (removedFrom, barsOver), intake/inbox, intake/withholding, and the worlds' jobs of waves 5 to 8.
- New handle at the landing: app/plane alone (startReviewCopies after startCaseDrafts). Later contracts: case-checks and case-evidence take ReviewCopies in wave 13; litigation-holds takes CaseDrafts in wave 14.
- Worlds: only the two packages' own. review-copies' world starts case-drafts for real; case-drafts' has a small keeper in place of the composer. No starter now, one with wave 13.
- By file and table, what goes where: the page, "Owes". `epoch` moves from the table draft to drawn.
- case-drafts is 1,130 bytes under the line for two checkers.

FOR THE COORDINATOR. Lines for ORDER.md, README.md and case-drafts.md: the page, "Owed by others". Canon words for tcxw1w and 4pg0fn, and the keys divided by script: "For the canon".

QUESTIONS FOR BOB, to be raised by whoever lands this (no open question on either entry asks it); full text with context, options and costs is in the page, "Owes":
1. On vkn739: what does a reader outside see of a telephone number or street address in a draft's sentence? (a) covered, an office's too, and members told; (b) shown, the publication check alone stops it; (c) the sentence refused as it is written. Costs: (a) the reader must ask for an office's number; (b) a home address may leave the team for good; (c) no office's address can stand in a draft. Chosen: (a). Do you agree, Bob?
2. On fef1ad: what does a reader see of sentences that cite something that may be shown no more (a court order, a source who withdrew, a limit)? (a) those sentences covered whole, members told which; (b) only the evidence hidden, as today; (c) the whole link stopped. Costs: (a) harmless sentences are covered too; (b) a sentence may repeat what the order names; (c) one document shuts out every reader. Chosen: (a). Do you agree, Bob?
