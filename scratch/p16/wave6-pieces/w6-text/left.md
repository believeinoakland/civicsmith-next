# w6-text, after part 1 of 4 (branch claude/w6-text, worktree /home/user/w6-text)

Built: src/tables.ts (all tables, every part's), state.ts (tables of states, who answers each fact: read its head first), held.ts, missing.ts (document-wide), landing.ts, ending.ts, clearing.ts, start.ts. Bound: startText, registerTextIndex, registerReadingListener, landingReady, beginBody, mayLand, landPiece, bodyText, endBody, giveUpBody, openLandings, heldForReading. contract.ts: 88,889 bytes; bind by `land.x`, `end.x`, `start.x` (namespace imports, cheap in bytes). No word of it changed.
Tests: test/text.test.ts -> workers/landing.cases.ts (13 cases, 9 s, pass), world.ts (whole world; `alter`/`mend` make bytes altered and sound, `searched` is the stand-in index, `changes` the listener's), pieces.ts (ladder's pieces by hand; no lines, marks or pictures yet).
New dependency: found/runtime-limits (`limit.reading.batch_units`). devDependencies for the world.

## For part 2
- "isn't written yet" is thrown for `pages` in three places: beginBody, landPiece, `ended`.
- In place: LANDING.body is the held body; its account goes into READING.held at once with `n` NULL (openLandings needs build/asked after a copy; the waiting tables never travel), and gets its `n` with its first words: readers list only `n IS NOT NULL`. LANDING travels; textRebuild deletes its rows whose reads aren't `pages`.
- The feed's and the bodies' counts are in COUNT, unit numbers in NUMBERED: they travel, nothing to rebuild.
- leavePast(w, body, reading, stays) writes a past account and PAGE_PAST. PAGE_PAST: "a page not here was as in the reading held after it"; in place, write only the pages that change, before they do.
- Not done, the table's last page row: a whole reading beside that gives no word of a page half landed keeps the held words. The ladder may name such a page in `kept`, and then keepPages does it; where it speaks of it without words, nothing does. The chain must cover it (composeChain, a `held` part).
- A whole reading that takes the place: carry each picture's words (unit kind `picture-words`, at_seq > 0, `try`) and lines to the new text if it still shows it, else tell the listener in `pictures`. The place: `ended`, `takes`, before dropText(told); bodyText must give them too. clearHeld tells `pictures: []` today: add those whose words go.
- voidText: clearHeld for the held text, dropText for the others, delete the LANDING row, current(null). clearLeftOver does it for what altered bytes left once a new reading lands.
- start.ts has `forgetText` as `later`; the forgetter is registered already. State.registers is the slot of registerRegisterFiles, and told/landingOf/beginBody ask it already.
- PICTURE_TRY: `asked` is the packed ReadingAsked, unique by document and place; ENDED.asked says that a request for pictures ended.
## For part 3
- missingOf(state, body, ending) lists the UnreadItems; completeOf sums up. Extend it with a place and with pictures read since (PageRecord.unreadPictures and `picture-unread` parts are as the ladder left them). A page may give both a `page` and a `page_in_part` item.
- A held text is `refused` where its account has `why`. accountOf gives chain, counts, words, tier (null while landing). `says(state, body, what)`: profile, encoding, dialect, totals, facts (Maps kept), provenance, structureEnd, structureRefused.
## For part 4
- unitsOf / indexed / machineRead(chain, page) in held.ts; UNIT.spot is the canonical place without its run (indexed). `facts.pageImages` is kept null: take it from the page records. A text given up has no facts.
- LINES by `spot`, 200 lines a row. Nothing seals positions: within one document an order tells nothing.
- TEXT_READINGS makes itself from TABLES. Its app/plane start and edge/words are claude/w6-family's.

## For app/plane, tools/world-acquisition (claude/w6-family)
startText needs TextStart as the contract has it; TEXT_PACKAGE.name in capture's `forgetters`. Codes nobody meets so far: landing_over, text_index_absent, reading_listener_absent, text_index_registered, reading_listener_registered, registration_refused.

## Notices taken (close by the pull request's number; all of the split, none asks code beyond the contract)
nkjmwtz1a n29rdg0dz n3jc3t3vb nbs09pxrx nhr1jhs38 nm5sxraqa nmtf0g3gw nn21brz42 nnx6csvfh npfnty8qa ns1zftr11 nwjv0pbqz

## Decisions, with the tradeoff
- Twin tables, moved at the end: a table travels whole or not at all. Costs each unit's rows a second writing and a deleting (a free plan counts rows written).
- A page's account and lines are written with its last word, not with the piece's last batch, so a page is `read` as the second table says and never lacks its lines after a cut.
- The chain through a piece is written with its first batch: "every place has at every moment the chain its words were read by". It then also names pages of that piece still to land, which are told as not come to.
- May take the place: a page unread by a failure in both texts, for the same reason and with words in both, doesn't stand in the way; nor a part both state alike. Read by the letter, no copy without a PDF or an OCR worker could read such a document whole again. not-legible, nothing-read and below-floor are no failure. A part that names no place counts as standing where the held text has words.
- An attempt that ended without a cut has as its `why` the code of what it lacked (`reader-failed` with the page's or the part's code).
- `pages` told to the listener and in BodyEnded: those whose digest or whose reader differs.
- A refused reading answers took false, pages null, reading null; the listener isn't told, since nothing was cited.
- A `first` over a text already read, and any landing in a call for a member who is away, are defects and throw.

## Questions for Bob
None. To report with the unit: the reading of "may take the place" above (technical; recommendation: say it in the contract's words when it is next changed).
