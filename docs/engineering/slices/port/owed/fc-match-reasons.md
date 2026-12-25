# fc-match-reasons: the reason of a match, cut back with the address it is

## Met

- `intake/capture`, `intake/review`: the flaw `n41zqmz2g`. `cutEdgeWords` of `intake/capture` offers `cutEdgeNotes` of `kernel/record`, and `cutReviewed` cuts the reason of a match by it, in every version, whoever made the match and whichever side of it a document cut stands on. With it the first point of `fc-edge-notes.md`, "Owed by others".
- `intake/capture`, `intake/review`: the writes to a document's bundle are composed from what is held in their own transaction already (`setDocumentEdge` and `moveDocument` read it there, with nothing awaited), so none brings a longer note back.
- `intake/capture`, `intake/review`, `intake/withholding`, `slice/registers`: a reason that no cut reaches is refused only where it is a web address and nothing more (`isAddressAlone` of `kernel/provenance`, which was `beginsWithAddress`). One with other words is taken, whatever it begins with. The reason of a match is never refused for it.

## Owed by others

- `kernel/record` `cutEdgeNotes`: refuses a bundle that the caller doesn't see, so the reason of a match in a document cut that the member who cuts doesn't see stays, unless the posted copy is cut too (flaw `n07n6945f`). `intake/review` then drops its `isSeen` before `cutEdgeWords`, and two comments their "that the call sees".
- `kernel/record` `changeState` and the other items that keep a member's reason: nothing cuts what they keep, so an address typed with a space in its query, which reads as an address followed by words, stays there whole (flaw `n0bhe129h`). It blocks nothing.

## Must act

- `kernel/provenance` isAddressAlone, beginsWithAddress -> none: the one is the other, renamed and narrowed; its four users are in step here.
- `intake/capture` cutEdgeWords, withdrawLinks, WordsMalformed -> none: the first is new, and its one user is in step here; the second promises what it did, said in fewer words; the third is refused less often, and `edge/words` says so.
- `intake/review` cutReviewed, corroborateCopy -> none: `intake/withholding`, the one user of the first, calls it as before; the second takes a reason it refused.
- `intake/withholding` cutPaidAddress -> none: it reaches one place more, and is called as before.
- `slice/registers` removeRow, expungeRegisterWords -> none: a reason is refused less often, by the code they had; `edge/words` says so.
