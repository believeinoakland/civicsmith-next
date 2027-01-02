## What it does

`slice/filings` is written whole from its contract: the team's templates and the starter ones of a profile; texts prepared for an action, with their blanks filled from the record; each sentence checked against what it cites, and what reads as an assertion pointed out; what a text rests on, must disclose and prints; its approval by the member who sends it, with the stamped file; its sending, a partner's signature, the notice of a hold; and the expunging of its words, those copied from other packages among them. `app/plane` starts it after `slice/action-dates` and fills its slots, and `edge/words` has its words. Nothing here sends anything.

The blank for what was done is filled with the passages of documents that show the act, where every reader of the letter may see their document, which it names (`0c0fxw`, item 899). From when that document is held no more, the passage is shown to nobody and no version with it is approved, before the consumer runs, under a hold and after a purge alike. Then `filings-expunged` removes it from every version and every approved file, sent ones too: the rest of the file stays, with a place that says a passage was removed there, and the day (`xr88q9`, item 905).

The document that holds a letter as it was sent loses the passage too, by `removePassage` of `intake/withholding` (`src/as-sent.ts`), asked again each day while a hold stops it. The passage is found wherever it stands there by marks that only this copy can read (`src/cutting.ts`); all else that was read stays, and what a machine read is told as such. A scan too poor to tell gives way to the letter's approved words without the passage (item 975). What is known only later to be of a document gone already goes in its turn. Where every sending is taken back, so that nothing was sent, the digest of what came is forgotten too (`forgetAsItCame`). The entry of a sending says when a passage was taken out of what was sent (`EntryShown.passageRemoved`).

Besides, a letter's venue goes by whom it speaks to (`kindForOffice`), and no plain digest of words that went unsent stays (item 925). `compareCopy` tells by a digest whether a copy somebody shows holds the letter approved, after the passage went too, and keeps nothing of the copy.

Mended on the way: a document or an observation that was expunged or purged counted as withheld from everybody, so no letter on a determination naming it could be approved; and the key of a sentence, a digest by which a short one could be guessed, stayed after its words were removed.

## Contract changes, and who must act

- `FilingsStart` takes `analysis`, `obligations` and `scheduler`; `PointedOut.by` has `machine`; `briefingOf` answers with a promise; `FaultShown` has `document_unread`; `act` is filled from the record (`BlankName`: a comment alone).
- New: `compareCopy`, `PassageRemoved`, `FileLeft`, `GivenSeen`. Changed: `BlankFilled` (`from` may be `changed`; a blank may be `passage_removed`), `Approval.left`, `TextAsked.given`, `beforePreparing` (answers `seen`), `prepareText` (refuses `text_moved` too). Comments alone: `TextMoved`, `OutgoingShown`, `UnsentCode`, `Exhibit`, `FILINGS_TEAM_TEXTS`, `filingsExpungedUnderHold`, `textsResting`, `startFilings`.
- Must act: nobody. `app/plane` and `edge/words` are brought into step here. `slice/counsel-packets` and `slice/plans`, contracts alone, take these as they are written. Not on `main`: the tests' worlds of `claude/six-counsel-packets` and `claude/six-plans` give `scheduler`, and those of `six-plans` that prepare a text state `given`.
- With the letters sent: `FilingsStart` takes `withholding`; `sentLetters` is new; `exhibitsFor` takes the action in place of its kind; `OutgoingShown.passageElsewhere` is new; `Approval` and `Signatory` may have no fingerprint; `compareCopy` answers `undetermined` too. `slice/action-keeping`: `ActionKeepingStart` takes `passagesRemoved`, and `EntryShown` tells it.
- `contract.ts` is 97,194 bytes, over the 90,000 at which a cut is looked at and below the 100,000 at which one is made.
- The pages that say it whole: `docs/engineering/slices/port/owed/six-filings.md`, `fl23-d.md`, `fl24-h.md`.

## Decided (for harvest map §6, under the next number)

**`slice/filings` has its code; what was decided as it was written** (26 December 2026, decided by the session under Bob's delegation, items 208 and 243). (1) A finding not yet published bears out what a calculation or an occurrence of a duty it rests on says, as a published one does; so the package is started with `analysis` and `obligations`. (2) What the act was is filled from a document's passages (Bob, items 899 and 905), but not from words a machine read in a picture, that a document hides or that aren't its own, nor from a member's account: those the member writes in. *Tradeoff:* more typing where the act is shown by a scan. (3) Each version of a text keeps its own copy of its words and of what filled its blanks, and what fills a blank goes when its words are expunged where they stand. *Tradeoff:* a value to be removed from two versions takes two acts. (4) An approved file is shown to a colleague whole or not at all, by what it prints and what it rested on when approved. *Tradeoff:* which exhibit came of which thing isn't kept, so one hidden thing among those keeps the whole file from them. (5) A document is read whole, however long; where its text isn't read, the check says so and never that a sentence is borne out. (6) A sentence is split by this package's own rule and not the platform's, whose version would lose the marks. *Tradeoff:* one that ends in an abbreviation reads as one with the next. (7) A day is filled in figures, since blanks are filled before the language is told. (8) *A reading of item 905:* what a member states in that blank is a change of the passage, and goes with its document, where the version before had one there, or where it holds three words in a row of one the record gives now, or all of a shorter one. Else it is their own and stays. *Tradeoff:* an account of their own that shares three words goes too; the page names the document beside it. (9) Only passages go: a day, a body and a norm's citation filled in stay. (10) A search finds a passage in its document and not in the letters, since no member acts when it has to go from a letter's bundle. (11) The day in the note is that of the removal from the letter; under a hold there is none yet, and the passage is shown to nobody. (12) In a letter sent, under 100 letters of a longer passage and under a third of it (half, where half of the passage is found in one place) stay where they stand away from its place, as a law's name or a page's foot, but only where the same words were found in that place too: so nothing tells that they were in what was removed. Else they may be what is left of the passage, and go. *Tradeoff:* where somebody took the passage out by hand, a line it shared with each page goes from each. The rest, each with its tradeoff: `docs/engineering/slices/port/owed/six-filings.md`, `fl23-d.md` and `fl24-h.md`, "Decided".

## Not registered yet

`app/plane` does NOT call `registerSentLetters` of `intake/withholding`: another pull request does that last of all, once every package hands on what goes with a letter's passage. Until then no document is known to be a letter sent, `removePassage` refuses each, and what is to go from one waits in `leaving` and is asked for again each day. So `nwx14fh45` and `n3127b7gv` on `app/plane` stay open.

## How it was checked

- Blind checks of the package and of its passages found 33 things; each was mended, or is stated in the contract or in the pages. What was built after them for the letters sent was read by a second session, commit by commit, up to 0ade4dea1.
- `pnpm check` of `slice/filings`, `app/plane`, `edge/words`, `slice/action`, `slice/action-dates`, `slice/action-keeping`, `slice/escalation`, `slice/litigation-holds` and `tools/world-stances` passed whole on f3ea50946, joined to `main` at 23dbbbe7b; Biome too. `ci` runs the rest.
- `canon package-keys --check --since origin/main` and `canon merged --dry-run` pass: the merge raises no contract notice.

## What no test tries

- A real scan that a machine read: what `removePassage` is given as `machineRead` stands for it.
- That a passage goes from a letter sent in the program as it is composed: nothing is registered there yet, so only the package's own tests register it.
- The week for which a letter's text is waited for; a file that can't be reached; a text over the length that is looked through; a copy put back without the secret.
- A run stopped once a passage had gone, whose sending is then taken back before the next. One stopped with another passage due is tried.
- The stamp's digest of an approved file, once a sending is taken back.
- A page's break of more than 400 letters and digits within a passage, more than a page's head, foot and number are taken to be.
- Of the passages here: that a hidden passage leaves the blank open; `compareCopy` answering `withheld`; the exhibits of a purged piece; a purge right after the expunging.
- A date that goes by an event hidden from the caller, and a calculation withheld from the reader of a finding. Nothing was measured on the phrasings by which sentences are pointed out.

## Left open

- For Bob: a question stands in the viewer on `xr88q9` about item 930, a letter brought in again; this is built on it as it is. He may overturn (8).
- Owed by `found/jurisdictions`: the comment of `needsLawyerReview` (`nw709wcjr`).

## Notices

- Met here, to be closed at the merge: nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h, ny5y1n583, n04wdshqh, nt6ptzn01, n0eydwcsg, ntgfk1rjj, naxjzfdbt, n3tfw8vcm, nvq71ak2d, np1zjfj2e, n7dqkpw8z, n792h6817 (`slice/filings`); n4fh9ga3g, n576e1czc, ncg7qyzzt (`slice/action`).
- Those that `canon notices --below` names on packages this doesn't write, or asks for something else of `app/plane`, stand as they are on `main`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
