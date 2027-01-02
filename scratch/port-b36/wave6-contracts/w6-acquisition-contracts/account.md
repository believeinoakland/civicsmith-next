# w6-acquisition-contracts: account

Done: the three papers in docs/engineering/slices/splits/contracts/ and the page docs/engineering/slices/port/owed/w6-acquisition-contracts.md. Documents alone. Committed on claude/w6-acquisition-contracts, not pushed. Type-checked together in the scratch folder, over the papers of capture's family and `intake/file-safety` with its two new functions: no error in the papers.

**Sizes** (formatted / bound): `intake-text.ts` 87,444 / 89,522; `intake-interpretation.ts` 76,295 / 78,396; `intake-acquisition.ts` 64,869 / 66,310. The first two take two checkers. Text is under 500 bytes below 90,000. With `judgeBytes`, `intake/file-safety` stands at 98,955 of 100,000. By script: 206 items, each in one paper, 178 unchanged but for the handle and the package named; 53 new.

**The six conflicts:** `TextComplete`: main's words ("may be missing"; the rest is the same). `UnreadItem`, `unreadOf`: the branch's, which hold all of main's; "how its paragraphs are styled" added for `styles-untold`. `UnitShown`: the branch's, with main's pointer to `Unit.hidden` of `found/formats`. `PassagePart`, `UnitIndexed`: one sentence with both.

**What I read by accident of the old code:** none. `packages/intake/acquisition/CLAUDE.md`, which step 1 names, has a page on the old source ("The spine"); of it I took one fact, that a reading of some pages takes a new id with its first piece, and settled it anew from the contract. Beside the items looked up I read `intake/file-safety`'s contract whole; parts of `intake/captured-files`' contract; and, by `git grep`, single lines of the users' source and tests and one starter of tools/world.

**Changed items of the source** (users in brackets; the reasons stand by item in the scratch folder's changes.json):
- Moved to `intake/text`: `NothingReads` (find, words), `TextLookStands`. Divided: `TextLookDetail`. Written anew: `ACQUISITION_PACKAGE`, `acquisitionRebuild`, `AcquisitionStart`, `startAcquisition` (the root, twelve worlds, tools/world).
- `Named`, `interpretCited` (find, inquiry); `InterpretStands`: `links-unread` for any agenda whose link can't be placed, where the branch said `done` (words); `picturesOf`: a page nobody opened counts.
- `TextIndex`, `ReadingChanged` (find, content): pages read in place. `RegisterFiles`, `registerRegisterFiles` (registers): F6. `citedFacts`, `readingsOf`, `forgetText`, `TextComplete`, `UnreadItem`, `BesideItem`: words.
- `TextState`, `Stalled`, `textStatesOf`, `TextRepair`: file safety holds the bytes; what never comes. `Transcriber`, `transcriptionCost`: `TranscriptionQuote` (assistant, ui/document). `transcribePages`: words.

**Notices.** Taken in the words, closed by the code's pull request: `nr3kac6vw`, `ndm92jdry`, `nkjmwtz1a`, `nf9yehsb4`. Raised: `nc94tqyb9` (`found/reading` `PageUnread`; read in the contract, not run), `nwnserc6t` (`found/readers-civic` `readStaffRoster`; run once on main).

**Decided, each with its tradeoff:**
1. That bytes are altered is file safety's alone; acquisition tells it (`judgeBytes`) and everyone asks it (`soundSince`), at each read. *Against:* a job before the family, and that contract is nearly full. So `text` has no state "altered", as the drawing had.
2. A first reading begun again waits beside what had landed until it has come as far. The branch's table let the old text go with the first new piece and yet be what stood at the end. *Against:* after such a loss the new text is searched later.
3. A whole reading takes the place only if it costs no page its words through a failure. *Against:* a document with such a page keeps the older reading.
4. Pages read in place: chain and listener move with the batch that takes the old words. *Against:* the listener is called once a page or so.
5. `startText` and `startInterpretation` answer the landing's hold beside the handle, so nobody with the handle can get it. *Against:* two starts answer a pair.
6. The one slot answers two questions, the calibration and the order of work, since parts are ordered too. *Against:* wider than the drawing's.
7. An office's telephone number is left out of the lists with a person's, since nothing tells them apart (item 407 (a)). *Against:* it is found in the text alone.
8. No read of "when read again" is added: `readingsOf` and the listener have it.
9. Neither calibration nor the proposals are cut out; reasons on the page, under "Owes".
10. `TranscriptionQuote` rests on types of `slice/ai-catalog`. *Against:* one dependency more.

**For whoever writes the code.** First `intake/file-safety` alone; then four jobs that give the new handles, one starter (`tools/world-acquisition`) and the worlds; then the family as one pull request (three pieces, `app/plane`, `edge/words`); one job after it. ORDER.md counts one job for users; it is five. Who takes which handle, whose worlds start what, the start field by field, and the parts for writers and checkers are on the page. The least sure: how `slice/find`'s index keeps units under a new reading id, whose code I didn't open; the third job looks.

**Left open for others:** how altered bytes are put back (`intake/captured-files`); a letter for a calibrated model (`found/reading`), before the assistant fills the transcriber. Both under "Owed by others".

**Possible questions for Bob:** none. Items 596 and 407 settle what members would see. `q3nxh09s0` stays open, and `unreadOf` gives all notes meanwhile.
