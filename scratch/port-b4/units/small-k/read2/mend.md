# The mends of the second blind reading of flb2-k, written before the code

## 1. Nobody checks that the document is a letter the team sent - TRUE
Mend: `registerSentLetters(withholding, reader)`, one slot, `reader(document) => boolean`, asked in `judge`, so before anything is kept and again in the transaction; code `not_a_sent_letter`, after `document_unknown`, so that it tells nothing of a document not seen. Not registered: every document is refused. `app/plane` fills it once `slice/filings` is there (owed). `replaceFile` says that its caller has seen to it.
Like: `tellFileGone` and `replaceOriginal` keep no digest of what went, so need none. `asItCame` reads only what `replaceFile` left.

## 2. The digest of a copy in between stays - TRUE
Who asks for it again:
| Who | Needs it | Mend |
|---|---|---|
| `homesOf` of capture (the same bytes come again) | no: the canon asks it of the letter alone; a copy brought in is a new document, as an expunged one is | dropped |
| the register, its receipts, determinations, authority feed, notes of removals elsewhere (rows of the letter by that digest) | no | expunged by the act, in `replaceFile`, by a new `forgetFile` of provenance |
| `elsewhere` of `removePassage`; and telling the holders of a file that went on a confidence once something later goes on another ground | only while some other document holds that very file, whose own rows state the digest by right | noted in withholding (`COPY_WENT`, never exported) only while something else holds it, and cleared as what is kept beside a removal is |
So no digest of a copy stays anywhere that isn't the digest of a file held now by another document. No keyed mark is needed: nothing has to know the copy again once nothing holds it.
States of a letter's file:
| State | Moves on | What is kept of the file that goes |
|---|---|---|
| as it came | gives way | its digest and size: capture `gave_way`, the register, its receipts, the head of each copy (905) |
| copy | gives way; nothing else holds that copy | nothing |
| copy | gives way; another document, archive or waiting file holds it | its digest in `COPY_WENT`, with which giving way it was |
| copy noted | nothing holds it any more; or the letter is expunged or purged | nothing |
| any | the letter is expunged | nothing |
`filesUntold` of provenance rested on the register's rows of copies: it goes, and withholding, which has the archives too, works it out. A whole expunging tells of them by `tellFileGone` after `forgetCaptured`, so `expungeDocument` of provenance is as on main.
Like: the store's tombstone keeps the key, so a register row can't be expunged by its own key (it names the capture): all of the document's are, by the document, and the first is added again. FOUND on main, no part of this unit: the receipt of a redacted copy states the digest of its original after that is expunged (`Redacted`, contract of provenance), and so of a letter's copy redacted before it gave way. Its receipt is of another document, whose hold isn't asked here. Reported.

## 3. A hold is passed by - TRUE
Mend: a passage is named by the document whose words it is, however it came into the letter: `{ of }`. Words taken over from another letter are of the document they were first of. The act is that one's whole expunging and no other, so `read`, and the search for acts since, go; so do `went` and `follows` of `PASSAGE`. Whether the passage left the other letter too doesn't matter: `xr88q9` empties each blank filled with a passage of the expunged document. `slice/filings` must keep, with each blank, the documents that its words were first of, through letters: "Must act".
Of several passages in one call each keeps its own act; a hold that stops any stops the call; the one stated is still the first that no hold stops.
Like: `tellFileGone` takes the ground from the last change, which follows the act stated. `kernel/passages` follows the letter's own acts from the record, each by itself. Right.

## 4. Lesser
- `REMAINS` holds one digest: TRUE. A list.
- `despiteHold`, marks of a letter's files that go with the document: contract silent. Said.
- `FollowsFiles.stays`, rows added again stand last: contract silent. Said.
- Two givings way in one millisecond: TRUE, only through `read`; goes with 3.
Like of the first: nothing else keeps one digest for several files.
