# Third blind reading, 7ed30e8f4..764ca906b (packages/kernel, packages/intake, packages/slice/sweeps)

By weight. "Run" = seen in a throwaway test in the worktree, removed after.

## 1. The digest of a copy that gave way stays for good in intake/attestations, where the copy had been brought in again (run)
- Where: `packages/kernel/provenance/src/forget-file.ts` and `packages/intake/capture/src/giving-way.ts` (`replaceFile`, the `if (!isFirst) forgetFile(...)`). What owes it: `packages/intake/capture/src/filing.ts` `recordArrival` -> `oweAttestations(file.capture)`, since `hasGivenWay` is false for the copy that stands.
- Who does what: the lease is expunged and its passage goes from Bo's letter, giving copy 1. Bo or Ann, who sees the letter, uploads copy 1's bytes again: "already held", the letter's second arrival, and timestamps are owed over copy 1's digest. They are held a day later. A second document is expunged and copy 2 takes the place.
- What is seen: 40 days later nobody names copy 1 (`namingOf` 0), yet two rows of `attestation` and two of `wanted` hold its plain SHA-256, under the letter's id. Both tables are of the class `exported`, so every full copy carries them. The timestamp service has had the digest too. Where the timestamps were only owed yet as copy 2 came, the rows cleared themselves.
- Broken: `qx9bnd`; the contracts of `replaceFile` ("Of a copy that gives way in its turn nothing stays, its digest neither"), of `gave_way` and of `COPY_WENT` ("Of any other such copy nothing is kept anywhere").
- Smallest mend: in `replaceFile`, where the file that goes is not the first, have attestations forget what it holds by that document and that capture, in the same transaction (a `forgetDocument` narrowed to one capture). Or owe no attestation over a copy that Civicsmith made (`gaveWay(state, document)` in `recordArrival`), which also keeps its digest from the outside service. The second is smaller and mends no row already held; none exists on `main`.

## 2. A field is told as emptied though what stands in it was never read in the letter (run)
- Where: `packages/kernel/passages/src/notes.ts` `goneFirst`; `ReadThen` in `contract.ts`.
- `seenBy` is "every document it is seen by, all of them needed, the ones it was read in among them", but `goneFirst` takes each of them for one the thing was read in. So a fact read in D and also needing letter L to be seen counts as gone once L's file gives way.
- Run: a fact with `seenBy: [D, L]`, L gives way: `passageStands` for D's passage is true, and `removedNotes` answers `[L, day]` for `one` and for `several`. The member sees the value and beside it that it was removed from L; `isFilled` is never set. For `several` an entry that stands makes a note of its own.
- `keepRemovedNote` has the same fault: such a row, removed for D's file later, is marked with L and L's earlier day.
- Broken: `RemovedNote` ("that it was read in this document"), and `tnxf4b` told falsely.
- Smallest mend: `ReadThen` names which of `seenBy` it was read in (`readIn`), `goneFirst` looks at those alone, and the mark keeps both.

## 3. A mark tells of a thing that the call was kept from for another reason than its documents (read)
- Where: `packages/kernel/passages/contract.ts` `NotedField` ("What the call may not see for a reason other than its documents is left out") against `keepRemovedNote` and `notes.ts` (`marked`).
- While the row is held, the package leaves it out of `rests` for Bo (an entry of a project he isn't in, a join whose other side he can't see), and he is told nothing. Once it is removed, the mark holds only its documents; Bo sees the letter, so from then on he is told that something read in it went from that field.
- Broken: `m3nb22`; "A thing still held ... and one that is removed are told alike"; who may not see it can tell that something was there, and the change tells him when the row went, so also that a hold had kept it.
- Smallest mend: the mark also keeps the projects (or a second list of bundles) that the row needed, judged at each call; or the contract says that a row kept from anybody for another reason leaves no mark, or is noted on a place only those who saw it are shown.

## 4. Whoever brought the letter in while a copy stood loses their receipt, and gets none the next time either (run)
- Where: `packages/kernel/provenance/src/forget-file.ts` (receipts of the capture) against `packages/intake/capture/src/filing.ts` `recordArrival` (`latest?.said === said ? latest : null`).
- Ann uploads copy 1 again: her arrival with her receipt (`upload`, ann), stated over copy 1. Copy 2 takes the place: `forgetFile` removes that receipt, the arrival stays with `own_receipt` 1 and the instant of a receipt that is gone. Ann then uploads the file as it was sent, stating the same: `latest.said` is equal, so no receipt is written. Run: three arrivals (bo, ann, ann), one receipt over the digest that came, Bo's. Provenance has no trace that Ann ever brought it in; the arrival's letter still counts as one with a receipt of its own (`waysOf`, `bestOf`). A giver stated with it goes too.
- Broken: `replaceFile`: the document "keeps ... its arrivals"; that each arrival is stated by its own receipt or the one that stated the same before (`tables.ts`, `receipt_at`).
- Smallest mend: in `replaceFile`, as a copy goes, set `own_receipt = 0, receipt_at = NULL, said = ''` on the document's arrivals whose receipt went with it.

## 5. What a later version says in `bundle.md`, or in a large file, stays in the history (run for `bundle.md`; read for the rest)
- Where: `packages/kernel/record/src/expunge.ts` `goesWith`; contract `HistoryExpunging.until`.
- Run: a version written after the instant holds "old secret of <letter>" in `bundle.md`, its other files saying nothing more than the live one. The live version is clean. `expungeHistory(... until)` answers ok and that version stays, the words with it. So "a bundle that grew before it was written anew keeps none of the old words" doesn't hold.
- Read: a later version with a `large` file that differs from the live one stays likewise. And of a deleted bundle whose files are `bundle.md` and large ones alone, a later version stays, though the contract says "of a deleted bundle each that names the document" (`live` undefined, `some` finds nothing).
- Who is hit: neither `substrate/contracts` nor `substrate/norms` puts a document's words in `bundle.md` today, so this is a trap for the next caller and a contract that says too much.
- Smallest mend: `if (live === undefined) return true;`, a `large` file of another digest than the live one's goes, and for `bundle.md` compare the body and the front matter less `last_updated`; or else the contract says plainly that words in `bundle.md` are not looked at.

## 6. The digest an archive held is kept beside a removal and may tell of a file that came later (read; low, stood on `main` before)
- Where: `packages/intake/withholding/src/remains.ts` `keepBeside` (`entry.capture`), `waitingYet`, against the contract of `documentsGone`, reworded here: "waits outside the record yet and waited then".
- A document removed while only an archive held its bytes keeps that digest in `remains`. Should a stranger send the same file before it is cleared, `waits` answers it, though it didn't wait then; and once the archive goes, `clearIfDone` keeps the digest for as long as the stranger's file waits.
- Smallest mend: keep no digest for an `entry` (nothing else reads it), or word the contract as it was.

## Walked and found sound
`removePassage`: slot unfilled, an upload, an archive that was sent, passages of one source through two letters, a hold that ends between, several acts at once, a retry. `COPY_WENT`: the index against `originalsOf.gone`, a holder gone or added before the daily clearing, a crash in the round, the letter expunged, a copy put back. `removedNotes`: one and two letters, one letter twice, unlike sight, limited or released later, the letter expunged, order and number. History: before, at and after the instant, a retry, a hold, a version that holds what the live one holds.

# pr.md, read after the findings above
- Decision (10) and "Of a copy that gives way in its turn no digest stays": false as built, by finding 1.
- Decision (9), "stays plain in three places": it stands in a fourth, `intake/attestations` (`wanted`, `attestation`, exported), where the letter's own timestamps are kept by it. Item 905 allows that; the sentence should name it.
- Decision (11), "to everybody else the answer is as if the fact had never been entered": false for a fact that was hidden for another reason than its documents, by finding 3; and "something read in this letter" is false where the letter was only needed to see it, by finding 2. The "must act" for `removedNotes` and `keepRemovedNote` has to say what a package does with a row of narrower sight.
- Decision (12), "of the later ones those that say what the live one doesn't": not for `bundle.md` or large files, by finding 5.
- "Smaller tradeoffs" says that a determination goes with a copy, and not that the receipt and the giver of whoever brought that copy in go too (finding 4).
- "How it was checked" still says that no blind reader has seen `until` and the notes; they are read now, and findings 2, 3 and 5 are of them.
- The other tradeoffs and open points hold. The note on a list that goes once one entry is read again was not judged, being decided.
