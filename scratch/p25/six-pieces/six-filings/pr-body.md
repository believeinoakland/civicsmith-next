## What it does

`slice/filings` is written whole from its contract: the team's templates and the starter ones of a profile; texts prepared for an action, with their blanks filled from the record; each sentence checked against what it cites, and what reads as an assertion pointed out; what a text rests on, must disclose and prints; its approval by the member who sends it, with the stamped file; its sending, a partner's signature, the notice of a hold; and the expunging of its words, those copied from other packages among them. `app/plane` starts it after `slice/action-dates` and fills its slots, and `edge/words` has its words. Nothing here sends anything.

The blank for what was done is filled with the passages of documents that show the act, where every reader of the letter may see their document, which it names (`0c0fxw`, item 899). From when that document is held no more, the passage is shown to nobody and no version with it is approved, before the consumer runs, under a hold and after a purge alike. Then `filings-expunged` removes it from every version and every approved file, sent ones too: the rest of the file stays, with a place that says a passage was removed there, and the day (`xr88q9`, item 905). `compareCopy` tells by a digest whether a copy somebody shows holds the letter approved, after the passage went too, and keeps nothing of the copy.

Mended on the way: a document or an observation that was expunged or purged counted as withheld from everybody, so no letter on a determination naming it could be approved; and the key of a sentence, a digest by which a short one could be guessed, stayed after its words were removed.

## How it was checked

- A blind check of the package found 21 things; all are fixed. One of the passages found 12: 11 are fixed or stated, and one is the known fault below. FILL: neither set of fixes was read by a second checker, as of 26 December.
- `pnpm check packages/slice/filings packages/app/plane packages/edge/words` passed whole on the last commit before `main` was merged in.
- Of the passages, no case shows: that a machine-read or hidden passage leaves the blank open; the feed under a hold; `compareCopy` answering `withheld`; the exhibits of a purged piece; a purge right after the expunging.
- `pnpm check packages/slice/filings packages/edge/words` passed whole after the fixes, and `packages/app/plane` and `packages/slice/restore` before them. After `claude/w14-action-dates` was merged in, what both sides changed was type-checked. FILL: what was run after `main` was merged in. `ci` runs the rest.
- Two paths have no case: a date that goes by an event hidden from the caller, and a calculation withheld from the reader of a finding. Nothing was measured on the phrasings by which sentences are pointed out.

## Contract changes, and who must act

- `FilingsStart` takes `analysis`, `obligations` and `scheduler`; `PointedOut.by` has `machine`; `briefingOf` answers with a promise; `FaultShown` has `document_unread`; `act` is filled from the record (`BlankName`: a comment alone).
- New: `compareCopy`, `PassageRemoved`, `FileLeft`, `GivenSeen`. Changed: `BlankFilled` (`from` may be `changed`; a blank may be `passage_removed`), `Approval.left`, `TextAsked.given`, `beforePreparing` (answers `seen`), `prepareText` (refuses `text_moved` too). Comments alone: `TextMoved`, `OutgoingShown`, `UnsentCode`, `Exhibit`, `FILINGS_TEAM_TEXTS`, `filingsExpungedUnderHold`, `textsResting`, `startFilings`.
- Must act: nobody. `app/plane` and `edge/words` are brought into step here. `slice/counsel-packets` and `slice/plans`, contracts alone, take these as they are written. Not on `main`: the tests' worlds of `claude/six-counsel-packets` and `claude/six-plans` give `scheduler`, and those of `six-plans` that prepare a text state `given`.
- `contract.ts` is 97,349 bytes, over the 90,000 at which a cut is looked at.

## Decided (for harvest map §6, under the next number)

**`slice/filings` has its code; what was decided as it was written** (26 December 2026, decided by the session under Bob's delegation, items 208 and 243). (1) A finding not yet published bears out what a calculation or an occurrence of a duty it rests on says, as a published one does; so the package is started with `analysis` and `obligations`. (2) What the act was is filled from a document's passages (Bob, items 899 and 905), but not from words a machine read in a picture, that a document hides or that aren't its own, nor from a member's account: those the member writes in. *Tradeoff:* more typing where the act is shown by a scan. (3) Each version of a text keeps its own copy of its words and of what filled its blanks, and what fills a blank goes when its words are expunged where they stand. *Tradeoff:* a value to be removed from two versions takes two acts. (4) An approved file is shown to a colleague whole or not at all, by what it prints and what it rested on when approved. *Tradeoff:* which exhibit came of which thing isn't kept, so one hidden thing among those keeps the whole file from them. (5) A document is read whole, however long; where its text isn't read, the check says so and never that a sentence is borne out. (6) A sentence is split by this package's own rule and not the platform's, whose version would lose the marks. *Tradeoff:* one that ends in an abbreviation reads as one with the next. (7) A day is filled in figures, since blanks are filled before the language is told. (8) *A reading of item 905:* what a member states in that blank is a change of the passage, and goes with its document, where the version before had one there, or where it holds three words in a row of one the record gives now, or all of a shorter one. Else it is their own and stays. *Tradeoff:* an account of their own that shares three words goes too; the page names the document beside it. (9) Only passages go: a day, a body and a norm's citation filled in stay. (10) A search finds a passage in its document and not in the letters, since no member acts when it has to go from a letter's bundle. (11) The day in the note is that of the removal from the letter; under a hold there is none yet, and the passage is shown to nobody. The rest, each with its tradeoff: `docs/engineering/slices/port/owed/six-filings.md` and `fl23-d.md`, "Decided".

## Not registered yet

`app/plane` does NOT call `registerSentLetters` of `intake/withholding`: another pull request does that last of all, once every package hands on what goes with a letter's passage. Until then no document is known to be a letter sent, `removePassage` refuses each, and what is to go from one waits in `leaving` and is asked for again each day.

## Left open

- For Bob: nothing. `qnje2dew5` and `q8f71a654` are answered (items 899 and 905). He may overturn (8).
- Owed by `found/jurisdictions`: the comment of `needsLawyerReview` (`nw709wcjr`).

## Known faults

- **The document that holds the bytes sent keeps the passage**, in its file, its text and every search of it, after the document it came from is expunged. So `xr88q9` and `ej45e4` fail for it. `intake/withholding` has no item by which a passage is taken out of one document because another was expunged (`nesz30c95`, on `giveWayToCopy`), and an entry of `slice/action` can't name the copy that takes its place, nor say that a passage was removed and when (`n4fh9ga3g`, on `EntryShown`). Once both are there, `filings-expunged` calls the first for each document sent; the letter keeps all it needs for that. FILL: this waits to merge until it is mended.

## Notices

- Met here, and closed by this pull request: nhhkz177h, ny5y1n583 (the part of `slice/filings`), n04wdshqh, nb42zqkk4, nd769mwqm, n4n4mt5xs, n0eydwcsg, ntgfk1rjj, nycr84pmv, npkrne1nr, nn26qb5gn, nt6ptzn01, naxjzfdbt, n3tfw8vcm (the last two for what `slice/filings` keeps; the document sent is the known fault above).
- On packages changed here, to be taken once `main` is merged in (FILL): `app/plane` n05sr445d, neghax7v9, nyadcsz8p, nskt0cra0; `edge/words` nh596912c.
- FILL: those still open beneath, on what this branch doesn't touch, by `canon notices --below` after the merge. On 26 December, 19:00 UTC, they stood on `found/jurisdictions`, `intake/withholding`, `intake/interpretation`, `slice/action`, `slice/action-dates`, `slice/action-keeping`, `slice/determinations`, `slice/case-facts` and others of the cases, of the registers, the docket and the dimensions beneath.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhceeJEABVR49faWuQ39m
