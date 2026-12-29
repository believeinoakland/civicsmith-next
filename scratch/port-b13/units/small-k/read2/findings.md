# Second blind reading of flb2-k (534183d01 and what is under it)

By weight. "Read" = followed through the code; nothing was run. Paths are under packages/.

## 1. Nobody checks that the document is a letter the team sent (question put by the coordinator) - read, sure
- `intake/withholding/src/passages.ts:109-112` (`judge`): asks only that the call sees the document (`seenOf`) and that it holds a file; line 149 asks only the class of the call. `intake/capture/src/giving-way.ts:47-54` (`replaceFile`): asks only that there is a file and the copy is another one. `kernel/record/src/replace.ts:57-67`: type owned, act real, captured original there. None asks what the document is.
- So a captured page, a member's upload, an archive or a redacted copy is taken like a letter, by any scheduler or interface call that sees it. `passages.ts:177` and the contract (`FILE ... within`) even provide for an archive. The package's own tests do it with plain uploads and an archive (`test/workers/passages.cases.ts`), and so does `slice/sweeps/test/workers/sweeping.cases.ts:215`. The only guard is prose: "For `slice/filings`" (`withholding/contract.ts:301`) and "such as the document that holds a letter as it was sent" (:252). No program calls it on this branch.
- Who sees what: ann's upload U quotes expunged S; a caller names U; U's plain digest then stays in `GAVE_WAY` (giving-way.ts:59-62), the register's row (append-only, nothing takes it), the receipts of U as it came, the copy's own receipt (`original: came`, :84-88), and in words at the head of the copy (passages.ts:28-29), and is answered by `asItCame`.
- Broken: qx9bnd. Its only fitting exception is the fingerprint of a letter that the team sent.
- Smallest mend: `removePassage` refuses by a code (say `not_a_sent_letter`), in `judge`, so that it is asked both times; the answer comes from a reader that `slice/filings`, the holder of the sending with its bytes (ej45e4), registers, and with none registered it refuses all. `replaceFile` needs none of its own while removePassage alone calls it.

## 2. The digest of every copy in between stays too, and that is no letter that was sent - read, sure
- Letter L came as A. Passage 1 goes: A -> copy B. B still holds passage 2. Passage 2 goes: B -> C. `giving-way.ts:59-62` writes B's plain digest into `GAVE_WAY`, `:79` had put it in the register, and B's receipt stays. Nothing takes them while L lives. `filesUntold` (provenance/src/removals.ts) now reads them.
- Broken: qx9bnd / 905: only "the fingerprint of the letter as it was sent" stays; B is a text of Civicsmith's own that held passage 2. Its form is fixed (head with the id and A's digest, words, day), so whoever has the letter and those can work it out and test it. Weight: that person has the letter already, whose own digest stays by right, so little more is shown. Unlike finding 1 it happens to a real letter each second time.
- Smallest mend: once a copy goes, keep it by a digest keyed by the team's own secret (or drop it where no other home or naming holds B then); or have it said by Bob/Arch that the exception covers the copies made of a sent letter. As it stands no contract states it.

## 3. A hold is passed by for a confidential passage, by an act on another passage - read, sure of the path; whether it is meant is for Arch
- `intake/withholding/src/passages.ts:90-105` (`actOn`) with `inTurn` (:84): for `{ of: L, read }` every act by which anything went from L since is a candidate, and the first that no hold stops wins, whether or not its words are in this document.
- Rows: letter L quotes S (later expunged as confidential) and T. Letter M was filled from L with S's words alone. A hold covers M. S goes from L; for M the answer is `hold_in_place`, rightly. Then T is expunged by a court order and goes from L. The same call for M, with the same words, now answers `now`: S's words are destroyed in M under the hold, on "court order", though M never held a word of T.
- Broken: 5qbxm3 (a confidence is refused while a hold covers the material); and the tombstones, the feed under a hold and the notice to holders of M's old bytes state a ground that isn't that passage's, so holders are told of what was a confidence only (3d7khy). It can't be undone.
- pr.md doesn't state it. Decision (5) speaks of several acts in one call and (6) only of the time read.
- Smallest mend: the caller, which knows what it filled, may name the source that stood in L beside `read`; then only that source's act counts. Or take the open act only where the passage's source can't be told, and have the tradeoff recorded.

## 4. Lesser
- `withholding/src/remains.ts:43-49`: `REMAINS` holds one digest, and now several files are kept beside one removal (the file that goes, or the document's last, and each untold before). Where two of them wait outside the record, the first alone is remembered: once it is gone, `clearIfDone` (:92) drops everything though the other waits yet. The whole expunging of a letter on an open ground is where it shows (`documentsGone.remains.waits`). Mend: a list. Read, sure; rare.
- `kernel/passages/src/expunged.ts:327-339`: when a document is expunged itself, the marks of its files still waiting go under the document's hold, so with `gaveWay` named to `despiteHold`, as the contract asks, the keeper of holds gets one entry more for each, over that document, for what the contract says "is told of with the document". No harm but a repeat. Mend: say so in the comment. Read.
- `kernel/passages/contract.ts` (`FollowsFiles.stays`): says the rows "are added again, in the order given", and not that they then stand last in an append-only table (new `write_order`, `expunged.ts:272-275`), behind rows of other documents. A package that takes the last written as the one that counts would let an older row win. pr.md has it, the contract that unit P and ten more read hasn't. Mend: one clause. Read; no user yet.
- `passages.ts:96` against `replace.ts:96-101`: the record moves the second of two givings way in one millisecond on by one, `PASSAGE.at` isn't moved. A passage read at exactly that later instant is "old" for `readBefore` and `not_expunged` for `removePassage`. Only with a clock that stands. Read.

# pr.md, point by point
- (1), (2), (4), (7): hold by the contracts and entries.
- (3) holds in the code: every reader of a home goes by `holdsBytes`.
- (5): see finding 3 for where it reaches past "one call".
- (6): the tradeoff stated is the lesser one; finding 3 is missing.
- (8): within 3d7khy as read: ground and day alone, no confidence told. One thing no code can mend: who sees both the letter and another document of the same bytes sees the note's day in the letter and hears nothing beside the other, so can tell that the ground was a confidence. That follows from 3d7khy itself.
- Smaller tradeoffs: hold, but the first belongs in the contract too (4). "Told both": also in the second point of 4.
- Left open, `qqwqxsgwr`: the two places named are enough; no key or table rules the "yes" out, and the new document's bytes go when it goes, the emptied home not counting (`provenance/src/expunge.ts` `stillHeld`).
- Left open, a file that waits outside: defensible by the words of 3d7khy; but a whole expunging does tell of it, so it is a difference between the two acts and should be put as one.
- MISSING: that the act takes any document (1), and that the copies' digests stay (2). With them qx9bnd isn't met, and the page nowhere claims or denies it.
- MISSING, a thing to know: once the letter itself is expunged its own digest goes from capture, the register and the receipts (`intake/capture/src/forgetting.ts`, `OF_A_DOCUMENT`; the first case of `passages.cases.ts` asserts it). qx9bnd allows that fingerprint to stay, 905 speaks only of a passage removed; if it is to stay then too, `slice/filings` must hold it.
- "No test shows the purge of a letter that a passage was taken over from": walked by the code, right: `REPLACED`, the tombstones and `PASSAGE` outlive the purge, so the act is still found.

# Walked and found right
Once, twice, both orders of two grounds in one call; hold on the letter, hold on the store, lifted later; crash between the steps and a retry; a copy put back; the letter expunged, or purged; the last real holder removed (bytes go); a document whose file never gave way; rows read from the copy never go with the old, save at the very instant; no answer of the gate tells of a limited home where an open one is.
