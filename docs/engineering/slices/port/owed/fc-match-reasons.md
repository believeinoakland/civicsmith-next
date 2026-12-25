# fc-match-reasons: the reason of a match, cut back with the address it is

## Met

- `intake/capture`, `intake/review`: the flaw `n41zqmz2g`. `cutEdgeWords` of `intake/capture` offers `cutEdgeNotes` of `kernel/record`, and `cutReviewed` cuts the reason of a match by it, in every version, whoever made the match, whichever side of it a document cut stands on, and whoever sees it. With it the first point of `fc-edge-notes.md`, "Owed by others".
- `intake/capture`, `intake/review`: the writes to a document's bundle are composed from what is held in their own transaction already (`setDocumentEdge` and `moveDocument` read it there, with nothing awaited), so none brings a longer note back.
- `intake/capture`, `intake/review`, `intake/withholding`: a reason that no cut reaches is refused where it begins with a web address, as before (`beginsWithAddress` of `kernel/provenance`), and now also where spaces are typed in its scheme, beside the dots of its host or between the host and what follows. A space within a word of a host without its scheme ("See example.com/x") is read as a word before an address, which a reason may have. The reason of a match that is either document's own address and nothing more is taken, in any spelling, since the cut reaches it, but not with a `#` part, since no address is captured with one and no cut would find it; any other that begins with an address is refused as before.
- The same acts on a document refuse, too, a reason that is the address of a document the member sees in a spelling that doesn't read as one, as one with a space within a word of its host (`addressSaid` of `intake/capture`, new).
- `kernel/provenance`: `isCutBack` compares the two paths as they read, however their characters are encoded, as its contract says.
- `kernel/provenance`: `isSameAddress` sets aside spaces typed in the words, so the reason of a match, and all else that is cut by it, is cut back however the address was spaced.
- `intake/review`, `intake/withholding`: once an address was cut back, words given anew with the document that begin with what is left of it, in any spelling, and go on are refused, in every act but a signed account, since no later cut would reach them and what goes on can't be told from what was cut off. What is left of it, alone, is taken where words that are cut are kept; so are words that say something before the address.
- `kernel/record`: the flaw `n07n6945f`. `cutEdgeNotes` cuts by a bundle that the caller doesn't see, so a match in a document cut that its cutter doesn't see is cut too.
- `intake/review`: the flaw `nt62v39rm`. Words that members gave with any document are cut where they are the address cut back and nothing more, unless another's public capture keeps it whole, when only those given with a document cut are. A match is found by its two documents alone, so an address that is neither's own is refused as its reason. For that, `addressSaid` answers `elsewhere` for another document's address.
- `intake/withholding`: `cutOwn` finds the reasons it keeps also where a space was typed in the address's host, or where the address holds a login.

## Owed by others

- `kernel/record` `changeState` and the other items that keep a member's reason: nothing cuts what they keep (flaw `n0bhe129h`, which this doesn't widen and which stays open). It stays for the reasons of other bundles, which this unit doesn't judge, and because its item would let a document's reasons begin with an address again. For a captured document no reason that is an address and nothing more is taken any more, but where a space parts a word of its host and the member sees no document at it, which can't be told from a word before an address. The notice names the rule `isAddressAlone`, which was never merged: it is `beginsWithAddress`, and the spelling it tells of is refused. It says that no package calls the last three items it names; `slice/inquiry` calls one, `recordReevaluation`, for its own questions, and never for a captured document.

## Must act

- `kernel/record` cutEdgeNotes -> none: it refuses less, and its one user, `intake/capture`, is in step here.
- `kernel/provenance` isSameAddress, cutReceiptAddress, isCutBack, beginsWithAddress -> none: they hold to more spellings; their users call them as before. A reason that begins with an address so spaced is refused in `slice/registers` too, by the code and words it has.
- `intake/capture` cutEdgeWords, addressSaid, withdrawLinks, WordsMalformed -> none: the first two are new, and their users are in step here; the third promises what it did, said in fewer words; the fourth says when it is given, in words that `edge/words` has already.
- `intake/review` cutReviewed, corroborateCopy -> none: `intake/withholding`, the one user of the first, calls it as before; the second takes a reason it refused: an address alone that is either document's own.
- `intake/withholding` cutPaidAddress -> none: it reaches one place more, and is called as before.

## Asked of Bob

- Whether a reason may begin with a web address where nothing could take that address out later. `q4qrhvshn` asks it (as `qrfn5ddzx` did before), but says that its option 1 was decided. What was decided and built is its option 3: any reason that begins with an address is refused, as the program did before, but for the reason of a match that is the address of one of its two documents and nothing more, which the program can cut. Option 1 left two spellings of a searched name in the record for good; this leaves none that wasn't there. Its cost: an honest sentence that begins with a link is refused, and the member puts a word before it.
