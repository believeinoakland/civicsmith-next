# `fl24-h`: a letter's venue is that of whom it speaks to, and what goes from a letter goes from what was sent too

Unit H. It stands on pull request 935 and lands after it. On top of [`six-filings.md`](six-filings.md) and [`fl23-d.md`](fl23-d.md).

## Met

- `slice/filings`: `nvq71ak2d`: the venue, how it takes filings, whether a text is a filing, whether its risk has to be stated and the profile's advice go by `kindForOffice`, in one place (`src/venue.ts`).
- `slice/filings`: item 925 (`qx9bnd`): once words go from a version that isn't sent, no plain digest of them stays: neither its fingerprint, nor a partner's, nor the stamp's digest of the file, nor that by which a copy is told.
- `slice/action-keeping`: `ncg7qyzzt`: a request whose day of receipt a document holds names that document.
- `slice/filings`: item 905 (`xr88q9`, `ej45e4`): once a document is expunged, its passage goes from the document that holds each letter as it was sent, by `removePassage`; asked again each day while a hold stops it (`src/as-sent.ts`). It goes from every place it has there, also where a page's head or number breaks it, and all else that was read of the document stays (`src/cutting.ts`).
- `slice/filings`: `files: true` of `whenExpunged`: a blank filled from a letter's old file is shown to nobody once the file gives way, and is emptied by the act it followed.
- `slice/filings`: where the entry of a sending is taken back after words went, the plain digests go too, that of the file that came among them (`forgetAsItCame`), asked for again each day while a hold stops it (`forgetting`).
- `slice/filings`: what is known only later to be of a document gone already, as words out of a letter recorded as sent only then, goes from what was sent in its turn, with a note of its own day (`again` of `PassageGoing`).
- `slice/filings`: what a machine read in a letter is given as such (`machineRead` of `PassageGoing`), and told again from the copy.
- `slice/action`, `app/plane`: `n4fh9ga3g`: the entry of a sending says when a passage was taken out of what was sent, by `asItCame`; one taken back tells no digest.
- `slice/filings`: whether a text is a filing, and the standard its exhibits stand beside, are told by the venue of the office it goes to, and tell nothing of a request the call can't see.

## Decided

- `slice/filings`: the venue is filled into a letter only where everybody who reads it may see the request by which it is told, as of a petition that follows one.
- `slice/filings`: a sending counts while its entry stands. *Tradeoff:* where that is taken back after the words went, the plain digests go at the scheduler's next firing; until then they are told to nobody.
- `slice/filings`: a document is a letter sent while the entry stands, and for good once a passage was taken out of it. Where the sending was taken back before that, nothing was sent, so nothing is taken out of its document: that one goes whole or not at all, as any document that isn't a letter. After a taking back that comes later the digest of what came is forgotten, for good: a sending recorded anew by that document tells none.
- `slice/filings`: a sending recorded after the passage went here has it taken from its document too.
- `slice/filings`: each passage is kept by the document whose words it is, with its length and digests of its stretches of 32 characters under the team's secret, by which it is found wherever it stands, with a page's head or its notes within it, however long: past 400 letters and digits, what is left of it is looked for before the letter's own words, or at the beginning of a line. *Tradeoff:* away from the letter's own words beside it, a passage of under 32 letters that a break of over 400 parts stays, and one of a few lines that isn't as it was, as misread there, may stay in part. Words that came out of another letter are those of the document that letter had them from; where that can't be told, the blank is `undetermined`. A letter filled from a document that is recorded as sent only later is worked out anew then; where it can't be told then, the words go with whichever of those documents is expunged first, as the blank here does.
- `slice/filings`: what the member changed goes whole with the first document expunged of those it was made from.
- `slice/filings`: a passage that stays when another of its blank goes is kept here, shown to nobody, until its own document is expunged, since the letter sent has it still. So are the words that were a letter's own, once that letter's file gives way: they are known to be none of what went.
- `slice/filings`: the document's own text is given, with what a machine read in it told apart. The letter's own words take its place only where it can't be read, is too long to be looked through (a thousand pages or so), where this copy lacks the secret that tells the passage, or where nobody read the letter in it, or a machine alone and the passage isn't found in that as it was, or not as far as its ends: nothing tells then whether it still stands there in other letters. What else a machine read is then left out too.
- `slice/filings`: where a text was read and has nothing of a passage, as where somebody took it out by hand before sending, all of it stays, with the note at its end.
- `slice/filings`: what a stretch is found by is kept under the secret whole, its sum masked: a bare sum would let who knows other words of the team's find what makes it, and then try by it what was removed.
- `slice/filings`: words that the letter says itself stay, though a passage says the same, or some of the same, as a law's name; so do under 100 letters of a longer passage, and under a third of it (half, where half of the passage is found in one place), that stand elsewhere, as a foot on each page, where the passage's place accounts for the same words, so that nothing tells that they were in what was removed. So does a line that stands there oftener than the letters have the passage, but for its numbers, as a foot on each page, also where somebody took the passage out by hand. Else a few words may be what is left of the passage, and go, with what stands close to them: a removal comes before what can't be told from it. *Tradeoff:* a passage of fewer than 16 letters is taken out only where the letter's words beside it, or nothing better, tell that it is the one.
- `slice/filings`: whatever is known to be of the expunged document in any text of the team's goes at once, since the same file may later be recorded as sent for another.
- `slice/filings`: a letter whose text is still to be read waits for it, a week at most, since all else it holds would be lost. *Tradeoff:* the passage stays there meanwhile.
- `slice/filings`: what a run is stopped with is marked before it is asked for (`leaving.asked`) and asked for again first, by itself, so that nothing is asked for that doesn't name it.
- `slice/filings`: the page of a letter names the other documents that may hold the passage still, those alone that the call may see (`passageElsewhere`), and doesn't say that there are others. *Tradeoff:* they are those known as the passage went.
- `slice/filings`: no note of `removedNotes` is kept: the blank says itself that a passage was removed, and the day.
- `slice/filings`: what was read from a file that gave way, and went while a hold stood on its document, is one entry of this package's own feed, over that document.
- `slice/filings`: nothing is compared, and no fingerprint told, of a version not sent from when its words are shown to nobody, also while a hold keeps them.
- `slice/filings`: the fingerprint of an approval, and of a partner's signature, is kept under the secret once words go unsent. While the letter isn't sent nobody is told whether one is right. Once it is recorded as sent, a partner's fingerprint that is the one is taken, and stands plain again, as that of a letter that was sent.
- `slice/filings`: the secret goes along in both kinds of a team's copy, for administrators alone (item 936). A print names its secret, so that a copy without it can't tell, and never says no.
- `slice/filings`: what goes from a letter is kept with the marks of all that was known then to be of that document (`known` of `taken`), but for words that the letter has from another document too: by it, what becomes known later is told from what is gone. It is what was known as the file was asked to give way, first if a run was stopped then (`known` of `leaving`): what became known while that went on goes in its turn too.
- `slice/filings`: too many places to try in a copy is `undetermined`, and no longer `false`.
- `slice/filings`: the standard of evidence is shown only where the letter goes to the venue whose standard the profile states (`kindForOffice`). Where it goes to none, or that can't be told, there is none, and each exhibit is `undetermined`.
- `slice/filings`: where an action that the call may not see tells the venue, a text reads as a `filing`, as it does where nobody knows whose records were asked for, and something is said to be withheld, whatever the venue is.

## Must act

- `slice/action-keeping` `EntryShown` -> none: a new field, which `slice/action` passes on; whoever shows an entry of a sending may show it. Its digest is `null` on an entry taken back.
- `slice/filings` `exhibitsFor` -> none: it takes the action in place of its kind. Only `slice/counsel-packets` uses it, on claude/six-counsel-packets: `src/show.ts` gives `action?.action ?? null` there.
- `slice/filings` `VenueStandard`, `Exhibit`, `TextListed`, `Signatory` -> none: a comment, by the two lines above and by the fingerprint kept.
- `slice/action-keeping` `ActionKeepingStart` -> none: it takes `passagesRemoved`, which `app/plane` and each test's world on `main` give by this merge. The worlds of claude/six-counsel-packets and claude/six-plans give it too, as `() => null`.
- `slice/action-keeping` `requestsSent` -> none: its items name a document where a receipt has one, as `substrate/obligations` asked.
- `slice/filings` `Approval`, `Signatory` -> none: `fingerprint`, and the stamp's `sha256`, may be `null`; no package on `main` reads them.
- `slice/filings` `compareCopy` -> none: it answers `undetermined` too, which `edge/words` has a word for.
- `slice/filings` `BlankFilled`, `TextListed`, `FILINGS_PACKAGE`, `FingerprintDiffers` and each item of which only a citation or a repeated sentence went -> none: they promise the same.
- `slice/filings` `FilingsStart` -> none: it takes `withholding`, which `app/plane` gives by this merge. The worlds of claude/six-counsel-packets and claude/six-plans give it too, and register `sentLetters`.
- `slice/filings` `sentLetters` -> none: new. `app/plane` doesn't register it with `intake/withholding` yet: that comes last of all, once every package hands on what goes with a letter's passage. Until then each passage waits in `leaving`, asked for again each day. `ntxpxn199` is settled before that call too: what a letter may still keep of a passage.
- `slice/filings` `OutgoingShown` -> none: a new field, `passageElsewhere`, for a page; no package on `main` reads it.
- `slice/filings` `startFilings`, `filingsExpungedUnderHold` -> none: `slice/litigation-holds` takes `over` as any id a hold was asked of.
