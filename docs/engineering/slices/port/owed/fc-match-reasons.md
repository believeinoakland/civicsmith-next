# fc-match-reasons: the reason of a match, cut back with the address it is

## Met

- `intake/capture`, `intake/review`: the flaw `n41zqmz2g`. `cutEdgeWords` of `intake/capture` offers `cutEdgeNotes` of `kernel/record`, and `cutReviewed` cuts the reason of a match by it, in every version, whoever made the match and whichever side of it a document cut stands on. With it the first point of `fc-edge-notes.md`, "Owed by others".
- `intake/capture`, `intake/review`: the writes to a document's bundle are composed from what is held in their own transaction already (`setDocumentEdge` and `moveDocument` read it there, with nothing awaited), so none brings a longer note back.
- `intake/capture`, `intake/review`, `intake/withholding`, `slice/registers`: a reason that no cut reaches is refused only where it is a web address and nothing more (`isAddressAlone` of `kernel/provenance`, which was `beginsWithAddress`). One with other words is taken, whatever it begins with. The reason of a match is never refused for it.
- The same acts on a document refuse, too, a reason that is that document's own address with a space typed in it, which no form of words tells from a sentence but the address itself does (`addressSaid` of `intake/capture`, new).
- `intake/review`, `intake/withholding`: once an address was cut back, words given anew with the document that are what was cut off it are refused, a match's reason among them, since no later cut would reach them. A sentence that holds it is taken.

## Owed by others

- `kernel/record` `cutEdgeNotes`: refuses a bundle that the caller doesn't see, so the reason of a match in a document cut that the member who cuts doesn't see stays, unless the posted copy is cut too (flaw `n07n6945f`). `intake/review` then drops its `isSeen` before `cutEdgeWords`, and two comments their "that the call sees".
- `kernel/record` `changeState` and the other items that keep a member's reason: nothing cuts what they keep, so an address typed with a space in its query, which reads as an address followed by words, stays there whole where it is not the address of the document itself: another document's, or one already cut back (flaw `n0bhe129h`). The notice says that no package calls the last three items it names; `slice/inquiry` calls one, `recordReevaluation`, for its own questions, and never for a captured document.

## Must act

- `kernel/provenance` isAddressAlone, beginsWithAddress -> none: the one is the other, renamed and narrowed; its four users are in step here.
- `intake/capture` cutEdgeWords, addressSaid, withdrawLinks, WordsMalformed -> none: the first two are new, and their users are in step here; the third promises what it did, said in fewer words; the fourth is refused where a reason is an address and nothing more, and `edge/words` says so.
- `intake/review` cutReviewed, corroborateCopy -> none: `intake/withholding`, the one user of the first, calls it as before; the second takes a reason it refused, but for what was cut off the address of either document.
- `intake/withholding` cutPaidAddress -> none: it reaches one place more, and is called as before.
- `slice/registers` removeRow, expungeRegisterWords -> none: a reason is refused less often, by the code they had; `edge/words` says so.
