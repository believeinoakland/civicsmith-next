# `fl24-h`: a letter's venue is that of whom it speaks to, and what goes from a letter goes from what was sent too

Unit H. It stands on pull request 935 and lands after it. On top of [`six-filings.md`](six-filings.md) and [`fl23-d.md`](fl23-d.md).

## Met

- `slice/filings`: `nvq71ak2d`: the venue, how it takes filings, whether a text is a filing, whether its risk has to be stated and the profile's advice go by `kindForOffice`, in one place (`src/venue.ts`).
- `slice/filings`: item 925 (`qx9bnd`): once words go from a version that isn't sent, no plain digest of them stays: neither its fingerprint, nor a partner's, nor the stamp's digest of the file, nor that by which a copy is told.
- `slice/action-keeping`: `ncg7qyzzt`: a request whose day of receipt a document holds names that document.
- `slice/filings`: item 905 (`xr88q9`, `ej45e4`): once a document is expunged, its passage goes from the document that holds each letter as it was sent, by `removePassage`; asked again each day while a hold stops it (`src/as-sent.ts`).
- `slice/filings`: `files: true` of `whenExpunged`: a blank filled from a letter's old file is shown to nobody once the file gives way, and is emptied by the act it followed.
- `slice/filings`: where the entry of a sending is taken back after words went, the plain digests go too.
- `slice/action`, `app/plane`: `n4fh9ga3g`: the entry of a sending says when a passage was taken out of what was sent, by `asItCame`.

## Decided

- `slice/filings`: the venue is filled into a letter only where everybody who reads it may see the request by which it is told, as of a petition that follows one.
- `slice/filings`: a sending counts while its entry stands. *Tradeoff:* where that is taken back after the words went, the plain digests go at the scheduler's next firing; until then they are told to nobody.
- `slice/filings`: a document is a letter sent while the entry stands, and for good once a passage was taken out of it. Where the sending was taken back before that, nothing was sent, so nothing is taken out of its document. *Tradeoff:* that one goes whole or not at all, as any document that isn't a letter; and after a taking back that comes later, `intake/withholding` keeps the digest of what came.
- `slice/filings`: a sending recorded after the passage went here has it taken from its document too.
- `slice/filings`: each passage is kept by the document whose words it is, with its length and a digest under the team's secret. Words that came out of another letter are those of the document that letter had them from; where that can't be told, the blank is `undetermined`. A letter filled from a document that is recorded as sent only later is worked out anew then.
- `slice/filings`: what the member changed goes whole with the first document expunged of those it was made from.
- `slice/filings`: a passage that stays when another of its blank goes is kept here, shown to nobody, until its own document is expunged, since the letter sent has it still. So are the words that were a letter's own, once that letter's file gives way: they are known to be none of what went.
- `slice/filings`: where the document's text isn't read whole as its own, or doesn't have the letter's words, the letter's own words are given in its place. *Tradeoff:* what the file held besides them, as a letterhead, is lost; and of a file read in part by a machine, the pages it read.
- `slice/filings`: a letter whose text is still to be read waits a day for it, once.
- `slice/filings`: the page of a letter names the other documents that may hold the passage still, those alone that the call may see (`passageElsewhere`), and doesn't say that there are others. *Tradeoff:* they are those known as the passage went.
- `slice/filings`: no note of `removedNotes` is kept: the blank says itself that a passage was removed, and the day.
- `slice/filings`: what was read from a file that gave way, and went while a hold stood on its document, is one entry of this package's own feed, over that document.
- `slice/filings`: nothing is compared, and no fingerprint told, of a version not sent from when its words are shown to nobody, also while a hold keeps them.
- `slice/filings`: a fingerprint is let go and not kept under the secret, since only words are ever compared; a partner's signature stays, with none. *Tradeoff:* of a letter sent later, no fingerprint is shown, and a partner's signature of its words is recorded no more.
- `slice/filings`: the secret goes along in both kinds of a team's copy, for administrators alone (item 936). A print names its secret, so that a copy without it can't tell, and never says no.
- `slice/filings`: too many places to try in a copy is `undetermined`, and no longer `false`.
- `slice/filings`: the standard of evidence stays by the kind alone, so `exhibitsFor` is unchanged: a profile states it for every body that the kind's laws bind, and names no other's.

## Must act

- `slice/action-keeping` `EntryShown` -> none: a new field, which `slice/action` passes on; whoever shows an entry of a sending may show it.
- `slice/action-keeping` `ActionKeepingStart` -> none: it takes `passagesRemoved`, which `app/plane` and each test's world on `main` give by this merge. The worlds of claude/six-counsel-packets and claude/six-plans give it too, as `() => null`.
- `slice/action-keeping` `requestsSent` -> none: its items name a document where a receipt has one, as `substrate/obligations` asked.
- `slice/filings` `Approval`, `Signatory` -> none: `fingerprint`, and the stamp's `sha256`, may be `null`; no package on `main` reads them.
- `slice/filings` `compareCopy` -> none: it answers `undetermined` too, which `edge/words` has a word for.
- `slice/filings` `BlankFilled`, `TextListed`, `FILINGS_PACKAGE`, `FingerprintDiffers` and each item of which only a citation or a repeated sentence went -> none: they promise the same.
- `slice/filings` `FilingsStart` -> none: it takes `withholding`, which `app/plane` gives by this merge. The worlds of claude/six-counsel-packets and claude/six-plans give it too, and register `sentLetters`.
- `slice/filings` `sentLetters` -> none: new; `app/plane` registers it with `intake/withholding` by this merge.
- `slice/filings` `OutgoingShown` -> none: a new field, `passageElsewhere`, for a page; no package on `main` reads it.
- `slice/filings` `startFilings`, `filingsExpungedUnderHold` -> none: `slice/litigation-holds` takes `over` as any id a hold was asked of.
