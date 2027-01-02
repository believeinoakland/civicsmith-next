# nj72bxp31, paper read blind against the code: SOUND, to be built with the changes below (this file governs)

**The ground holds.** `tallyOf` asks `textStatesOf` and `textOf` for up to 1,000 papers; `textStatesOf` asks `heldDocuments` whole and uses only whether it is null; `kindReadersNewer` asks `textsHeld` again; `isShort` has up to 257 units read with their text for one number. The paper's counts were followed in their parts, not added up anew.

## Claims
1. **Nobody learns of a paper they can't see: true.** `heldDocuments` is null where the record shows the call no bundle (`heldFrom`) or capture has no row. `textsHeld` is null by `heldAndVisible`, and `useOf` (`askedFile` → `sees`) again by the same test, bundle included. What is left is a bundle that capture never filed: `textsHeld` says `no_capture` of it, so mend 1 needs `documentFacts` and can't drop the question altogether.
2. **What `heldDocuments` gives and `textStatesOf` left out: document, capture, bytes alone.** True for `textStatesOf`. But `standingOf` also serves `reread`, `transcribe` and the items, which the paper doesn't name. So the part without the file is its own function, and `standingOf` stays as it is for them.
3. **`soundSince` by the digest alone: true.** `asGiven` changes `alteredAt` only, which it never read. `rowOf` goes through the arrivals even when the row is found; that is what is saved. Not found: `rowOf`, as now.
4. **`whole` never where it isn't so: true, and better in two odd states.** A text told as `read` is `told()[0]`, the body whose units `unitsHeld` counted. (a) Where `unitsHeld` refused, `isShort` said "not short", so "whole". A reading that is gone meanwhile now says `null` and counts as being made, never whole. (b) `unitsHeld` asked `useReader` of the file read, `textsHeld` asks `useOf` of the document's own: were they ever to differ, the index is now still counted. A search runs to its end without waiting, so (a) is for a later caller.
5. **The paper's "field for field"** is so but for those two states.

## Changed from the paper
- `unitsCounted` answers `null` for a reading of which no text is held (not 0, as for an empty one).
- It goes to a text by the reading's key, then the document's index: `BODY` has no index by reading, and going by it alone would run through every text for each 200.
- The condition `text_state` in a query asks the same count paper by paper (`DocumentFacts.ready`): it goes by the 200 too (BUILDERS.md 10).
- `intake/interpretation`'s contract stands at 99,986 bytes, which the paper doesn't say: a text is shortened there too.
- `isShort` goes from `text-index.ts`; `textStands` stays as it is and asks `DocumentFacts`, which counts by the 200. "Find in this" goes the same way.
- By Arch's word after this was written, no trial follows: the notice closes on the count of reads.

## Smaller and as true?
- `kindReadersNewer` with a default argument: one line. Taken.
- Leaving mend 5 out by asking `unitsCounted` of documents: it would work out each one's text again (`told`, 6 reads or more). Refused.
- One statement joining both counts: two packages' tables. Refused.
