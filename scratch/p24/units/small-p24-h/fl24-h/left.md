# fl24-h, second half: claude/six-filings at f86a96b2e (not pushed, no pull request; it lands after 935)
Commits after the first half: dea3ee3cb (merge of origin/main f3c23921f), 149e35b3f (merge of origin/claude/sm-b4-p2 2b7b4b04e), neither with a conflict; eb07cfa23 and the commit after it (this half). The blind checker reads 8ea548f00, fb3be57e3 and every non-merge commit after it. Page: docs/engineering/slices/port/owed/fl24-h.md. Design: design.md here.

Done
- Point 2: src/as-sent.ts (the one place of slice/filings that calls intake/withholding: removePassage, asItCame; its head has the table of states) and src/cutting.ts (pure: finds and cuts passages). Consumer `filings-sent` (phase 21); tables `passage`, `taken`, `leaving` (never exported), column `sending.document`. Reader `sentLetters`. `filings-expunged` states files: true (gaveWay, stays, readBefore in fillsHeld and for a determination's pieces; its feed has an entry over a document whose file gave way under a hold).
- Words are the document's own text cut where each passage stood (keyed digest between the letter's words around it); gone passages named again; a copy's head and notes left out; else the letter's own words, as left.
- Words out of another letter of the team's are of the document that letter had them from (whoseWords); worked out anew when a document is recorded as sent only later.
- Point 3: app/plane src/filings.ts `passagesRemoved` by asItCame, `registerSentLetters`; compose.ts gives both and `withholding`.
- Sending taken back after words went: forgetUnsent (src/expunge.ts), at the next firing.
- cited.ts gives `againstOffice`. Contract 95,963 bytes (94,300 before this half; under 99,000).
- Tests: one new case (letter sent, hold, release, second document, the entry's days); in the older case asApproved is now "undetermined" once the passage went from the document. The world registers sentLetters and asItCame.
- Tried once by scratch cases, not kept: a passage taken over from another letter (before and after that one was recorded as sent), a scan that reads otherwise, a sending recorded after the passage went, a sending taken back. All did as designed.
- NOT tried by any test: the entry of the feed for a file that gave way under a hold; the once-only following of letters emptied before; an in-between crash of removePassage and `taken`.

Contract changes (slice/filings) and users
- FilingsStart.withholding, new item sentLetters -> app/plane, done here. OutgoingShown.passageElsewhere -> no reader yet. Comments: rule "a document's passage in a text", startFilings, filingsExpungedUnderHold. Counsel-packets' and plans' branches: worlds give `withholding`, register sentLetters.

Checks, all passed: pnpm check of slice/filings, slice/action-keeping, slice/action, app/plane, edge/words; Biome; package-keys (22).

Notices to close at landing: n4fh9ga3g, nvq71ak2d, ncg7qyzzt; naxjzfdbt, n3tfw8vcm, ntgfk1rjj (xr88q9, ej45e4, 0c0fxw are built); the older open flaws on slice/filings (nycr84pmv and the like) by six-filings' own pr-body. The merge will raise contract notices on slice/filings and slice/action for removePassage, asItCame, whenExpunged: met here.

Decided (tradeoffs on the page)
- A document is a letter sent while the entry stands, and for good once something was taken from it; taken back before that, nothing is taken out of it.
- A passage that stays when another in its blank goes is kept in a slot nobody is shown, so that the letter can be made anew.
- Machine-read pages of the letter's file aren't given as its words: they are lost from the copy, as is a letterhead where the text can't be matched.
- Text still to be read: waits a day, once. Several passages at once; singly only where a hold stops them together.
- passageElsewhere is as told when the passage went, and only what the call may see; it doesn't say that there are others.
- No removedNotes: the blank says it itself.

If 935 changes: names and answers of removePassage/asItCame/registerSentLetters are used in src/as-sent.ts, app/plane src/filings.ts and the tests' family.ts/world.ts. A copy is told by two things of its text: the digest of what came ends its head, and a note is a bracket holding its day. Were either changed, the letter's own words would be given, and the new case would fail.

Questions for Bob: none.
