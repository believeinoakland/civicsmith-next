# `fl23-d`: what was done is filled into a letter from a document, and goes once the document is expunged

Bob's answers to `qnje2dew5`, "option 2" (item 899), and `q8f71a654`, "As recommended." (item 905): `xr88q9`, `0c0fxw`, `ej45e4`; on top of [`six-filings.md`](six-filings.md).

## Met

- `slice/filings`: the blank for what was done (`act`) is filled with the passages of documents that show the act, where everybody who reads the letter may see them, with the document as its source.
- `slice/filings`: from when the document is held no more, the passage is shown to nobody and no letter with it is approved. Then it is removed from every version of every letter, approved or sent, and from each approved file, by the same member's act and on its ground (`filings-expunged`, by `whenExpunged` of `kernel/passages`). The rest of the file stays (`Approval.left`), with a place where the passage was and the day it went.
- `slice/filings`: a copy that somebody shows is told to be the letter approved, or not, by a digest of its words, after the passage went too (`compareCopy`; `asApproved` goes by the same).
- `slice/filings`: a document or a member's observation that was expunged or purged is withheld from nobody. Before, its exhibit counted as withheld from everybody, so nobody could approve any letter on a determination that names it, and each was told that somebody else could.
- `slice/filings`: the key of a sentence whose words were removed, by any act, goes with them. It was a digest by which a short sentence could be guessed.

## Owed by others

- `intake/withholding`: the document that holds the bytes sent still has the passage in it, and in its text. Nothing takes a passage out of one document because another was expunged. It blocks `xr88q9` and `ej45e4` for that document. A flaw notice stands on `giveWayToCopy`.
- `slice/action`: the entry of a sending can't name the copy that then takes the place of the document sent, nor say that a passage was removed and when. A flaw notice stands on `EntryShown`.
- `kernel/record`: a document purged before `filings-expunged` first ran after its expunging has no ground told, so the passage is kept from everybody but stays in the tables. `main` has the mend (906, `wholeExpunging`): **`main` is merged into this branch before it lands.**

## Owes

- `slice/filings`: once `intake/withholding` has the item asked for, `filings-expunged` calls it for each document sent. Nothing needed for that is lost meanwhile: the letter says which version was sent, by which entry, and where the passage stood, and its digest finds the letter's words in the document.

## Decided

- `slice/filings`: what a member states in the blank is a change of a passage where the version before had one there, or where it holds three words in a row of one the record gives now, or all of a shorter one. Else it is the member's own and stays, as a passage does that they write anywhere else in the letter. *Tradeoff:* an account of their own that happens to share three words with the passage goes with the document; the page says beside it which.
- `slice/filings`: who states that blank gives back how the passages given read to them (`given`), so that a page read before an expunging writes nothing back.
- `slice/filings`: the day in the note is the day the passage was removed from the letter. Under a hold, which delays only the confidential ground, there is none yet; the passage is kept and shown to nobody.
- `slice/filings`: `compareCopy` keeps nothing of the copy, and never says that a copy is another letter, only that these words don't hold the one approved.
- `slice/filings`: only passages go. A day known by an event, a body known by a line and a norm's citation are no words of the document, and stay, as `substrate/norms` keeps the citation.
- `slice/filings`: words that a machine read in a picture, that a document hides, or that aren't the document's own, and a member's own account, don't fill the blank (`yours_to_fill`), since a letter would give them as the publisher's (`0xnnfv`). The points of an account show them. *Tradeoff:* what a scan shows the member writes in.
- `slice/filings`: several passages stand one after another, parted by a space.
- `slice/filings`: a letter's bundle, which a search reads, has the blank standing in place of the passage, since no member acts when it has to go and the record takes a new version of such a bundle from a member alone. *Tradeoff:* a search for the passage finds its document and not the letters.
- `slice/filings`: each letter's own hold is asked, and one that stops a removal is asked again a day later.
- `slice/filings`: the member who approved a letter not sent yet is told by their To-do, as `approved_basis_moved`; of one sent, its page says it, and nobody is told besides. Whoever placed a hold is told by the feed.
- `slice/filings`: the removal is kept with no reason of its own; the document's expunging has it.
- `slice/filings`: a letter with a passage of a source that a published case withholds is kept whole from whom that case alone lets in.

## Must act

- `slice/filings` `FilingsStart` -> none: it takes `analysis`, `obligations` and `scheduler`; `app/plane`, which alone starts it, gives each by this merge.
- `slice/filings` `startFilings` -> none: it registers a consumer, by the hold that `app/plane` gives it.
- `slice/filings` `BlankFilled`, `PassageRemoved` -> none: `from` may be `changed`, and a blank `passage_removed` with its day, neither of which `briefingOf` answers, so `slice/counsel-packets` reads it as before.
- `slice/filings` `TextAsked`, `prepareText`, `reviseText`, `beforePreparing`, `GivenSeen`, `TextMoved` -> none: a text states `given`, which `beforePreparing` answers as `seen`; no package on `main` prepares a text. The tests of `slice/plans` on `claude/six-plans` do, and state it.
- `slice/filings` `compareCopy` -> none: a new read, for a page.
- `slice/filings` `BlankName` -> none: the same names; `act` is filled from the record.
- `slice/filings` `Exhibit` -> none: a piece of a document or an observation that is held no more is left out, and isn't told as withheld; `slice/counsel-packets` shows its exhibits by `exhibitsFor`, whose words hold.
- `slice/filings` `Approval`, `FileLeft`, `OutgoingShown`, `UnsentCode`, `FILINGS_TEAM_TEXTS`, `filingsExpungedUnderHold`, `textsResting` -> none: an approval has `left`; the rest is said of a passage in their comments. No other package reads them.
