# ndy655zg6, and what a member is told where a fact went (before the code)

## (1) kernel/record: `until` beside `follows` (types in kernel/record-forms)
- `Revising.until?`, `HistoryExpunging { follows, until? }`: the instant at which a file of the document `follows` gave way (`originalsOf(...).gone[].at`), no other. The act is that one's ground and member. None at that instant: `fields_undeclared`, `expunging_unauthored`, as where nothing was expunged. Without `until` all is as it was.
- The write: only takes out, over a version that names the document. The record can't tell which passage came of which file; the package can, by its rows' time.
- The history. norms: a bundle is of one time, so all before the live one goes. contracts: a bundle grows, so a version written after the instant still holds the old words till the bundle is written anew, and must go; one that holds nothing but what the live one holds must stay, or its tombstone names an act that took nothing. So: of the versions naming the document, those up to the instant, and of the later ones each that says something the live one doesn't (`onlyRemoves` over every file but bundle.md, which every write changes).
- Tradeoff: a later version that differs from the live one for another reason goes too. Of a deleted bundle all that name it go.
- The caller writes anew first, then expunges, in one transaction (as both do).

## (2) kernel/passages: the note
Holder of when: record `originalsOf`. Of sight: record `heldAndVisible`. Of the note's day, shape and mark: passages alone.
- `RemovedNote = { went: "passage", document, day }`: names the letter, which the reader may see, and nothing else. `went` leaves room for an arm "document" (`nedtcxjvg`) with its ground.
- `removedNotes(keeps, ctx, place, { holds, rests })`: the package hands on the rows of the field as they are, old or new; each says the documents it is seen by, all of them, and when it was read. Answer: a list, empty for whoever is told nothing.
- `keepRemovedNote(tx, keeps, place, rests)`: called by the package as it removes the rows. The mark is a row in a fourth table `removed_note` (`ExpungedTables.notes`): of what (an id that stays), which field (a name in code), the documents, the instant of the giving way.

| Case | Settled |
|---|---|
| several letters | one note a letter |
| several days | the latest, a letter |
| a list | one note a letter, no count; goes once an entry read from the letter's present file stands there and the call sees it |
| a field of one value | goes once anything the call sees fills it |
| a fact resting on two documents | told only to who sees both; names the one whose file gave way first |
| row held by a hold | row and mark give the same instant, so the same note: a row's day is the first giving way after it was read, and the mark keeps that one, not the act that removed it |
| row that stays, emptied, with its time | needs no mark |
| document expunged since | seen by nobody: nothing told; the mark stays for the other unit |
| search | no field: nothing; read by its key the thing tells |
| copy put back | the table is exported (ids and an instant, no act), so the note is told there too |
| purge of what it is a note of | takes it (bundle column) |
