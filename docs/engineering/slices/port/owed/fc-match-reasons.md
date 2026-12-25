# fc-match-reasons: the reason of a match, cut back with the address it is

## Met

- `intake/capture`, `intake/review`: the flaw `n41zqmz2g`. `cutEdgeWords` of `intake/capture` offers `cutEdgeNotes` of `kernel/record`, and `cutReviewed` cuts the reason of a match by it, in every version, whoever made the match, whichever side of it a document cut stands on, and whoever sees it. With it the first point of `fc-edge-notes.md`, "Owed by others".
- `intake/capture`, `intake/review`: the writes to a document's bundle are composed from what is held in their own transaction already (`setDocumentEdge` and `moveDocument` read it there, with nothing awaited), so none brings a longer note back.
- `intake/capture`, `intake/review`, `intake/withholding`, `slice/registers`: a reason that no cut reaches is refused only where it is a web address and nothing more, or can't be told from one (`isAddressAlone` of `kernel/provenance`, which was `beginsWithAddress`). It can't where a space stands in its query, or before it, and the text doesn't close as a sentence does (`.`, `?` or `!`): so "https://a.org/?id=4 shows the seal" is refused as "https://a.org/?q=Jane Doe" is, and the refusal says so and asks for the words before the address. Any other is taken, whatever it begins with. While the document's address stands whole, the reason of a match is never refused for it.
- The same acts on a document refuse, too, a reason that is that document's own address with a space typed in it, or that of another document the member sees, in any spelling that `isSameAddress` knows, which no form of words tells from a sentence but the address itself does (`addressSaid` of `intake/capture`, new).
- `kernel/provenance`: `isSameAddress` sets aside spaces typed in the words, so the reason of a match, and all else that is cut by it, is cut back however the address was spaced.
- `intake/review`, `intake/withholding`: once an address was cut back, words given anew with the document that are what was cut off it, or can't be told from it, are refused, a match's reason among them, since no later cut would reach them. That is so of a space in the path too, as the path itself may have been cut. Words that begin with the longer address and go on after a space are taken where they close as a sentence does, and refused where they don't; any that begin with other words are taken.
- `kernel/record`: the flaw `n07n6945f`. `cutEdgeNotes` cuts by a bundle that the caller doesn't see, so a match in a document cut that its cutter doesn't see is cut too.
- `intake/review`: the flaw `nt62v39rm`. Words that members gave with any document are cut where they are the address cut back and nothing more, unless another's public capture keeps it whole, when only those given with a document cut are. A match is found by its two documents alone, so an address that is neither's own is refused as its reason. For that, `addressSaid` answers `elsewhere` for another document's address.
- `intake/withholding`: `cutOwn` finds the reasons it keeps also where a space was typed in the address's host, or where the address holds a login.

## Owed by others

- `kernel/record` `changeState` and the other items that keep a member's reason: nothing cuts what they keep (flaw `n0bhe129h`, which stays open for what is left of it). Two spellings are still taken as sentences there: an address with a space in its *path*, where no document that the member sees stands at it and it goes on past no address of this document that was cut back (in `slice/registers`, which has no document to ask of, always); and one with a space in it whose last word closes with a full stop ("?q=Acme Inc."), after a cut too, a match's reason among them. The notice says that no package calls the last three items it names; `slice/inquiry` calls one, `recordReevaluation`, for its own questions, and never for a captured document.

## Must act

- `kernel/record` cutEdgeNotes -> none: it refuses less, and its one user, `intake/capture`, is in step here.
- `kernel/provenance` isSameAddress, cutReceiptAddress -> none: they hold to one spelling more; their users call them as before.
- `kernel/provenance` isAddressAlone, beginsWithAddress -> none: the one is the other, renamed and narrowed; its four users are in step here.
- `intake/capture` cutEdgeWords, addressSaid, withdrawLinks, WordsMalformed -> none: the first two are new, and their users are in step here; the third promises what it did, said in fewer words; the fourth is refused where a reason is an address and nothing more, and `edge/words` says so.
- `intake/review` cutReviewed, corroborateCopy -> none: `intake/withholding`, the one user of the first, calls it as before; the second takes a reason it refused, but for what was cut off the address of either document.
- `intake/withholding` cutPaidAddress -> none: it reaches one place more, and is called as before.
- `slice/registers` removeRow, expungeRegisterWords -> none: a reason is refused less often, by the code they had; `edge/words` says so.

## Asked of Bob

- `qrfn5ddzx` stands, and its first option, which was chosen, has changed since it was written: a reason that begins with an address *with a query* and goes on in words without closing as a sentence is refused too, and the member gives the words first. No rule on the words alone can both take each sentence and refuse each address, so which of the two gives way is his to say. The text in the viewer must say what is built; whoever lands this puts it there.
